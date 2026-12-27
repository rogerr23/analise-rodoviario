import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { type Filtros, parametrosComData } from "../filtros";
import { buscar } from "./cliente";
import type { Totais } from "./resumo";

export type Ordem = "acidentes" | "gravidade";

export type Trecho = Totais & { br: number; km_inicial: number; km_final: number };

export type Ranking = {
  data_inicio: string;
  data_fim: string;
  ordem: Ordem;
  /** Nulo no ranking por acidentes, que não tem mínimo. */
  minimo: number | null;
  fora_do_minimo: number;
  /** Do primeiro ao último colocado. */
  trechos: Trecho[];
};

export function chaveDoTrecho({ br, km_inicial }: Pick<Trecho, "br" | "km_inicial">): string {
  return `${br}-${km_inicial}`;
}

export function useRankingPorAcidentes(filtros: Filtros) {
  return useRanking(filtros, "acidentes");
}

export function useRankingPorGravidade(filtros: Filtros, minimo: number) {
  // Só com acidentes graves, todo trecho teria 100%, e a ordem não diria nada.
  return useRanking(filtros, "gravidade", minimo, !filtros.soGraves);
}

function useRanking(filtros: Filtros, ordem: Ordem, minimo?: number, ligado = true) {
  const parametros = parametrosComData(filtros);
  parametros.set("ordem", ordem);
  if (minimo !== undefined) parametros.set("minimo", String(minimo));
  return useQuery({
    queryKey: ["ranking", parametros.toString()],
    queryFn: ({ signal }) => buscar<Ranking>("/trechos", parametros, signal),
    placeholderData: keepPreviousData,
    enabled: ligado,
  });
}
