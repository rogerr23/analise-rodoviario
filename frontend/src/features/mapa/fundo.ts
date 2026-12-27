import type { StyleSpecification } from "maplibre-gl";

import type { Tema } from "../../tema/useTema";

/** Trocar de fornecedor é mexer só aqui (D14). */
const ESTILOS: Record<Tema, string> = {
  claro: "https://tiles.openfreemap.org/styles/positron",
  escuro: "https://tiles.openfreemap.org/styles/fiord",
};

const LIMITE_MS = 8000;

/** O estilo pronto traz nomes em inglês, como "New Fribourg" para Nova Friburgo. */
function usarNomesLocais(estilo: StyleSpecification): StyleSpecification {
  const layers = estilo.layers.map((camada) => {
    if (camada.type !== "symbol") return camada;
    const texto = camada.layout?.["text-field"];
    if (!JSON.stringify(texto ?? "").includes("name_en")) return camada;
    const nome = ["coalesce", ["get", "name:pt"], ["get", "name"]];
    return { ...camada, layout: { ...camada.layout, "text-field": nome } } as typeof camada;
  });
  return { ...estilo, layers };
}

function fundoLiso(cor: string): StyleSpecification {
  return {
    version: 8,
    sources: {},
    layers: [{ id: "liso", type: "background", paint: { "background-color": cor } }],
  };
}

/** Se o serviço não responder, o mapa abre sobre um fundo liso, e os acidentes continuam nele. */
export async function buscarFundo(tema: Tema, corLisa: string, sinal: AbortSignal) {
  try {
    const resposta = await fetch(ESTILOS[tema], {
      signal: AbortSignal.any([sinal, AbortSignal.timeout(LIMITE_MS)]),
    });
    if (!resposta.ok) throw new Error(`Fundo do mapa: ${resposta.status}`);
    return { estilo: usarNomesLocais(await resposta.json()), disponivel: true };
  } catch {
    return { estilo: fundoLiso(corLisa), disponivel: false };
  }
}
