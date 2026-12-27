import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { buscar } from "./cliente";

/** Períodos que o analista pode escolher (D12). */
export const MESES = [1, 3, 6, 9, 12] as const;
export type Meses = (typeof MESES)[number];

export type TrechoVariacao = {
  br: number;
  km_inicial: number;
  km_final: number;
  acidentes_antes: number;
  acidentes: number;
  diferenca: number;
  variacao: number | null;
};

export type Variacao = {
  data_inicio: string;
  data_fim: string;
  data_inicio_anterior: string;
  data_fim_anterior: string;
  minimo: number;
  comparados: number;
  fora_do_minimo: number;
  altas: TrechoVariacao[];
  quedas: TrechoVariacao[];
};

export function useVariacao(meses: Meses) {
  return useQuery({
    queryKey: ["variacao", meses],
    queryFn: ({ signal }) => buscar<Variacao>(`/trechos/variacao?meses=${meses}`, signal),
    // Ao trocar o período, a lista antiga fica na tela até a nova chegar.
    placeholderData: keepPreviousData,
  });
}
