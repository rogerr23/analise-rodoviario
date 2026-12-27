import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { type Filtros, parametrosComData } from "../filtros";
import { buscar, montarEndereco } from "./cliente";

export type DadosDoPonto = {
  id: number;
  data: string;
  /** 0 é rodovia não identificada. */
  br: number;
  km: number;
  tipo_acidente: string | null;
  mortos: number;
  feridos_graves: number;
  grave: boolean;
  local_suspeito: boolean;
};

/** GeoJSON, que o MapLibre lê direto. */
export type PontosDoMapa = {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    geometry: { type: "Point"; coordinates: [number, number] };
    properties: DadosDoPonto;
  }[];
};

export function useMapa(filtros: Filtros) {
  const parametros = parametrosComData(filtros);
  return useQuery({
    queryKey: ["mapa", parametros.toString()],
    queryFn: ({ signal }) => buscar<PontosDoMapa>("/acidentes/mapa", parametros, signal),
    // Sem isto o mapa sumiria a cada filtro e perderia o lugar em que o analista estava.
    placeholderData: keepPreviousData,
  });
}

/** O CSV traz os mesmos acidentes do mapa. */
export function enderecoDoCsv(filtros: Filtros): string {
  return montarEndereco("/acidentes/exportar", parametrosComData(filtros));
}
