import {
  type GeoJSONSource, type LngLatBoundsLike, Map, type MapGeoJSONFeature, NavigationControl,
  Popup, setWorkerUrl,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import enderecoWorker from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { useEffect, useRef, useState } from "react";

import type { DadosDoPonto, PontosDoMapa } from "../../api/mapa";
import { chaveDoTrecho, type IdTrecho } from "../../api/trecho";
import type { Tema } from "../../tema/useTema";
import { montarBalao } from "./balao";
import {
  adicionarCamadas, atualizarDados, CAMADA_GRUPOS, CAMADA_PONTOS, destacarTrecho,
  lerCores, limitesDoTrecho, mostrarModo,
} from "./camadas";
import { buscarFundo } from "./fundo";
import type { Modo } from "./regras";

setWorkerUrl(enderecoWorker);

const RJ: LngLatBoundsLike = [[-44.95, -23.42], [-40.9, -20.72]];
/** Até onde dá para arrastar: o RJ com uma folga ao redor. */
const LIMITES: LngLatBoundsLike = [[-48.5, -25.5], [-37.5, -18.8]];

const TEXTOS = {
  "AttributionControl.ToggleAttribution": "Mostrar ou ocultar os créditos",
  "Map.Title": "Mapa dos acidentes no RJ",
  "NavigationControl.ZoomIn": "Aproximar",
  "NavigationControl.ZoomOut": "Afastar",
  "Popup.Close": "Fechar",
  "CooperativeGesturesHandler.MobileHelpText": "Use dois dedos para mover o mapa",
  "CooperativeGesturesHandler.WindowsHelpText": "Use Ctrl e a roda do mouse para aproximar",
  "CooperativeGesturesHandler.MacHelpText": "Use ⌘ e a rolagem para aproximar",
};

type MapaProps = { dados: PontosDoMapa; modo: Modo; tema: Tema; trecho: IdTrecho | null };

export default function Mapa({ dados, modo, tema, trecho }: MapaProps) {
  const caixa = useRef<HTMLDivElement>(null);
  const [mapa, setMapa] = useState<Map | null>(null);
  const [semFundo, setSemFundo] = useState(false);
  // Guarda o enquadramento para a troca de tema não devolver o analista ao estado inteiro.
  const camera = useRef<{ center: [number, number]; zoom: number } | null>(null);
  const enquadrado = useRef<string | null>(null);
  const dadosAtuais = useRef(dados);
  dadosAtuais.current = dados;

  // Trocar o tema troca o fundo e todas as cores, então o mapa é refeito.
  useEffect(() => {
    const cancelar = new AbortController();
    const cores = lerCores();
    let novo: Map | undefined;

    buscarFundo(tema, cores.fundo, cancelar.signal).then(({ estilo, disponivel }) => {
      if (cancelar.signal.aborted || !caixa.current) return;
      setSemFundo(!disponivel);
      const instancia = new Map({
        container: caixa.current,
        style: estilo,
        maxBounds: LIMITES,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        locale: TEXTOS,
        // No celular, um dedo rola a página; no computador, a roda do mouse aproxima o mapa.
        cooperativeGestures: matchMedia("(pointer: coarse)").matches,
        ...(camera.current ?? { bounds: RJ, fitBoundsOptions: { padding: 24 } }),
      });
      novo = instancia;
      instancia.touchZoomRotate.disableRotation();
      instancia.addControl(new NavigationControl({ showCompass: false }), "top-right");
      instancia.on("error", (e) => {
        // O estilo pode chegar e as imagens do fundo falharem depois.
        if ("sourceId" in e && e.sourceId === "openmaptiles") setSemFundo(true);
      });
      instancia.on("moveend", () => {
        const { lng, lat } = instancia.getCenter();
        camera.current = { center: [lng, lat], zoom: instancia.getZoom() };
      });
      // "load" esperaria o fundo inteiro; assim os acidentes aparecem primeiro.
      instancia.once("style.load", () => {
        adicionarCamadas(instancia, dadosAtuais.current, cores, disponivel);
        responderAoMouse(instancia);
        setMapa(instancia);
      });
    });

    return () => {
      cancelar.abort();
      setMapa(null);
      novo?.remove();
    };
  }, [tema]);

  useEffect(() => {
    if (mapa) atualizarDados(mapa, dados);
  }, [mapa, dados]);

  useEffect(() => {
    if (mapa) mostrarModo(mapa, modo);
  }, [mapa, modo]);

  useEffect(() => {
    if (!mapa) return;
    destacarTrecho(mapa, trecho);
    // Só move ao abrir ou fechar um trecho; trocar tema ou filtro mantém o lugar.
    const chave = trecho && chaveDoTrecho(trecho);
    if (chave === enquadrado.current) return;
    const limites = trecho ? limitesDoTrecho(dadosAtuais.current, trecho) : RJ;
    if (!limites) return;
    // No computador a legenda cobre o canto esquerdo, então o trecho fica à direita dela.
    const esquerda = mapa.getContainer().clientWidth > 600 && trecho ? 250 : 24;
    // Vale só quando o movimento termina: se o tema mudar no meio, o mapa novo refaz o caminho.
    mapa.once("moveend", () => (enquadrado.current = chave));
    mapa.fitBounds(limites, {
      padding: { top: 40, right: 40, bottom: 40, left: esquerda },
      maxZoom: 13,
    });
  }, [mapa, trecho]);

  return (
    <>
      <div ref={caixa} className="mapa" />
      {semFundo && (
        <p className="mapa-aviso" role="status">
          O fundo do mapa não carregou. Os acidentes continuam corretos.
        </p>
      )}
    </>
  );
}

function responderAoMouse(mapa: Map) {
  mapa.on("click", CAMADA_GRUPOS, async (e) => {
    const grupo = e.features?.[0];
    if (!grupo) return;
    const fonte = mapa.getSource<GeoJSONSource>("acidentes");
    const zoom = await fonte?.getClusterExpansionZoom(Number(grupo.properties.cluster_id));
    if (zoom !== undefined) mapa.easeTo({ center: coordenadas(grupo), zoom });
  });

  mapa.on("click", CAMADA_PONTOS, (e) => {
    const [primeiro] = e.features ?? [];
    if (!primeiro) return;
    // O mesmo acidente pode vir repetido quando está na divisa de dois quadros do mapa.
    const unicos = new globalThis.Map(
      (e.features ?? []).map((f) => [f.properties.id, f.properties as DadosDoPonto]),
    );
    new Popup({ maxWidth: "280px" })
      .setLngLat(coordenadas(primeiro))
      .setDOMContent(montarBalao([...unicos.values()]))
      .addTo(mapa);
  });

  for (const camada of [CAMADA_GRUPOS, CAMADA_PONTOS]) {
    mapa.on("mouseenter", camada, () => (mapa.getCanvas().style.cursor = "pointer"));
    mapa.on("mouseleave", camada, () => (mapa.getCanvas().style.cursor = ""));
  }
}

function coordenadas(f: MapGeoJSONFeature): [number, number] {
  if (f.geometry.type !== "Point") throw new Error("Esperava um ponto");
  return f.geometry.coordinates as [number, number];
}
