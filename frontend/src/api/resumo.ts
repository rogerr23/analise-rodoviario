import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { type Filtros, parametrosComData, parametrosSemData } from "../filtros";
import { buscar } from "./cliente";

export type Totais = {
  acidentes: number;
  mortos: number;
  feridos_graves: number;
  acidentes_graves: number;
  percentual_graves: number | null;
};

/** Os mesmos meses de um ano anterior. A variação é em %, e nula se antes era zero. */
export type Comparacao = {
  data_inicio: string;
  data_fim: string;
  totais: Totais;
  variacao: { acidentes: number | null; mortos: number | null; feridos_graves: number | null };
  /** Se a diferença passa da oscilação normal (D16). Não existe para mortos e feridos. */
  destaque: { acidentes: boolean; acidentes_graves: boolean };
};

export type Resumo = {
  data_inicio: string;
  data_fim: string;
  totais: Totais;
  /** Do ano mais recente ao mais antigo; vazia se não houver ano anterior completo. */
  comparacoes: Comparacao[];
};

/** Sem datas, a API usa o último mês com dados. */
export function useResumoDoUltimoMes(filtros: Filtros) {
  return useResumo(parametrosSemData(filtros));
}

export function useResumoDoPeriodo(filtros: Filtros) {
  return useResumo(parametrosComData(filtros), filtros.periodo !== null);
}

function useResumo(parametros: URLSearchParams, ligado = true) {
  return useQuery({
    queryKey: ["resumo", parametros.toString()],
    queryFn: ({ signal }) => buscar<Resumo>("/resumo", parametros, signal),
    placeholderData: keepPreviousData,
    enabled: ligado,
  });
}
