import type {
  ExpressionSpecification, FilterSpecification, GeoJSONSource, Map,
} from "maplibre-gl";

import type { PontosDoMapa } from "../../api/mapa";
import type { IdTrecho } from "../../api/trecho";
import contorno from "./contorno-rj.json";
import { FAIXAS_GRAVES, MINIMO_PERCENTUAL, type Modo } from "./regras";

export const CAMADA_GRUPOS = "grupos";
export const CAMADA_PONTOS = "pontos";
const CAMADA_TRECHO = "trecho";

const CAMADAS_POR_MODO: Record<Modo, string[]> = {
  pontos: [CAMADA_GRUPOS, "grupos-total", CAMADA_PONTOS],
  calor: ["calor"],
};

/** O MapLibre não entende variáveis do CSS, então os valores são lidos do tema atual. */
export function lerCores() {
  const estilo = getComputedStyle(document.documentElement);
  const cor = (nome: string) => estilo.getPropertyValue(nome).trim();
  return {
    fundo: cor("--fundo"),
    texto: cor("--texto"),
    destaqueTrecho: cor("--mapa-trecho"),
    borda: cor("--mapa-borda"),
    neutro: cor("--mapa-neutro"),
    neutroTexto: cor("--mapa-neutro-texto"),
    baixa: cor("--mapa-baixa"),
    media: cor("--mapa-media"),
    alta: cor("--mapa-alta"),
    calor: [1, 2, 3, 4].map((n) => cor(`--mapa-calor-${n}`)),
  };
}

type Cores = ReturnType<typeof lerCores>;

/** Um retângulo com o RJ recortado: cobre tudo o que está fora do estado. */
const FORA_DO_RJ = {
  type: "Feature" as const,
  properties: {},
  geometry: {
    type: "Polygon" as const,
    coordinates: [
      [[-80, -45], [-20, -45], [-20, 5], [-80, 5], [-80, -45]],
      ...contorno.coordinates.flatMap((poligono) => poligono.slice(0, 1)),
    ],
  },
};

/**
 * A mancha compara lugares entre si, então a força de cada acidente depende do total mostrado.
 * Com um valor fixo, o estado inteiro ficaria no máximo, e um filtro estreito sumiria.
 */
function intensidadeDoCalor(total: number): ExpressionSpecification {
  const fator = Math.min(19_000 / Math.max(total, 1), 50);
  return [
    "interpolate", ["exponential", 2], ["zoom"],
    6, 0.012 * fator, 8, 0.022 * fator, 11, 0.1 * fator, 14, 0.5 * fator,
  ];
}

export function atualizarDados(mapa: Map, dados: PontosDoMapa) {
  for (const fonte of ["acidentes", "acidentes-soltos"]) {
    mapa.getSource<GeoJSONSource>(fonte)?.setData(dados);
  }
  mapa.setPaintProperty("calor", "heatmap-intensity", intensidadeDoCalor(dados.features.length));
}

export function adicionarCamadas(mapa: Map, dados: PontosDoMapa, cores: Cores, comTexto: boolean) {
  mapa.addSource("fora", { type: "geojson", data: FORA_DO_RJ });
  mapa.addLayer({
    id: "fora",
    type: "fill",
    source: "fora",
    paint: { "fill-color": cores.fundo, "fill-opacity": 0.65 },
  });
  mapa.addSource("contorno", {
    type: "geojson",
    data: { type: "MultiPolygon", coordinates: contorno.coordinates },
  });
  mapa.addLayer({
    id: "contorno",
    type: "line",
    source: "contorno",
    paint: { "line-color": cores.texto, "line-width": 1.5 },
  });

  // A mancha de calor precisa dos pontos soltos, por isso há duas fontes com os mesmos dados.
  mapa.addSource("acidentes-soltos", { type: "geojson", data: dados });
  mapa.addSource("acidentes", {
    type: "geojson",
    data: dados,
    cluster: true,
    clusterRadius: 34,
    clusterMaxZoom: 13,
    clusterProperties: { graves: ["+", ["case", ["get", "grave"], 1, 0]] },
  });

  const [c1, c2, c3, c4] = cores.calor as [string, string, string, string];
  mapa.addLayer({
    id: "calor",
    type: "heatmap",
    source: "acidentes-soltos",
    paint: {
      "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 6, 7, 10, 18, 14, 30],
      "heatmap-intensity": intensidadeDoCalor(dados.features.length),
      "heatmap-color": [
        "interpolate", ["linear"], ["heatmap-density"],
        0, `${c1}00`, 0.1, c1, 0.4, c2, 0.7, c3, 1, c4,
      ],
      "heatmap-opacity": 0.85,
    },
  });

  // Os acidentes do trecho aberto, lado a lado, desenham uma faixa sobre a rodovia.
  mapa.addLayer({
    id: CAMADA_TRECHO,
    type: "circle",
    source: "acidentes-soltos",
    layout: { visibility: "none" },
    paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 7, 5, 12, 12],
      "circle-color": cores.destaqueTrecho,
    },
  });

  const percentual: ExpressionSpecification = [
    "*", 100, ["/", ["get", "graves"], ["get", "point_count"]],
  ];
  const poucos: ExpressionSpecification = ["<", ["get", "point_count"], MINIMO_PERCENTUAL];
  const [f1, f2] = FAIXAS_GRAVES;

  mapa.addLayer({
    id: CAMADA_GRUPOS,
    type: "circle",
    source: "acidentes",
    filter: ["has", "point_count"],
    paint: {
      "circle-color": [
        "case", poucos, cores.neutro,
        ["step", percentual, cores.baixa, f1, cores.media, f2, cores.alta],
      ],
      // A raiz faz a área do círculo, e não o raio, crescer com o número de acidentes.
      "circle-radius": ["interpolate", ["linear"], ["sqrt", ["get", "point_count"]], 1, 9, 70, 32],
      "circle-stroke-color": cores.borda,
      "circle-stroke-width": 1.5,
    },
  });
  mapa.addLayer({
    id: CAMADA_PONTOS,
    type: "circle",
    source: "acidentes",
    filter: ["!", ["has", "point_count"]],
    paint: {
      "circle-radius": 6,
      // Local suspeito: só o anel, sem preenchimento.
      "circle-color": ["case", ["get", "grave"], cores.alta, cores.neutro],
      "circle-opacity": ["case", ["get", "local_suspeito"], 0, 1],
      "circle-stroke-color": [
        "case", ["get", "local_suspeito"],
        ["case", ["get", "grave"], cores.alta, cores.neutro],
        cores.borda,
      ],
      "circle-stroke-width": ["case", ["get", "local_suspeito"], 3, 1.5],
    },
  });

  // Os números usam a fonte do serviço do fundo; sem ele, o tamanho do círculo continua valendo.
  if (!comTexto) return;
  mapa.addLayer(
    {
      id: "grupos-total",
      type: "symbol",
      source: "acidentes",
      filter: ["has", "point_count"],
      layout: {
        "text-field": ["number-format", ["get", "point_count"], { locale: "pt-BR" }],
        "text-font": ["Noto Sans Regular"],
        "text-size": 11,
        "text-allow-overlap": true,
      },
      paint: {
        "text-color": [
          "case", poucos, cores.neutroTexto,
          ["step", percentual, "#262b31", f1, "#262b31", f2, "#ffffff"],
        ],
      },
    },
    CAMADA_PONTOS,
  );
}

function pertenceAoTrecho({ br, km_inicial }: IdTrecho): FilterSpecification {
  return [
    "all",
    ["==", ["get", "br"], br],
    [">=", ["get", "km"], km_inicial],
    ["<", ["get", "km"], km_inicial + 10],
    ["!", ["get", "local_suspeito"]],
  ];
}

export function destacarTrecho(mapa: Map, trecho: IdTrecho | null) {
  mapa.setLayoutProperty(CAMADA_TRECHO, "visibility", trecho ? "visible" : "none");
  if (trecho) mapa.setFilter(CAMADA_TRECHO, pertenceAoTrecho(trecho));
}

/** Sem os locais suspeitos: um só ponto fora do lugar afastaria o mapa até o outro lado do estado. */
export function limitesDoTrecho(
  dados: PontosDoMapa,
  { br, km_inicial }: IdTrecho,
): [[number, number], [number, number]] | null {
  const pontos = dados.features
    .filter(({ properties: p }) =>
      p.br === br && p.km >= km_inicial && p.km < km_inicial + 10 && !p.local_suspeito)
    .map((f) => f.geometry.coordinates);
  if (pontos.length === 0) return null;
  const longitudes = pontos.map(([longitude]) => longitude);
  const latitudes = pontos.map(([, latitude]) => latitude);
  return [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ];
}

export function mostrarModo(mapa: Map, modo: Modo) {
  for (const [nome, camadas] of Object.entries(CAMADAS_POR_MODO)) {
    for (const camada of camadas) {
      if (!mapa.getLayer(camada)) continue;
      mapa.setLayoutProperty(camada, "visibility", nome === modo ? "visible" : "none");
    }
  }
}
