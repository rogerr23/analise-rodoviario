import { useQuery } from "@tanstack/react-query";

import { buscar } from "./cliente";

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

export function useMapa() {
  return useQuery({
    queryKey: ["mapa"],
    queryFn: ({ signal }) => buscar<PontosDoMapa>("/acidentes/mapa", signal),
  });
}
