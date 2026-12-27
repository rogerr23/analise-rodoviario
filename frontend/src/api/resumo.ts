import { useQuery } from "@tanstack/react-query";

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
};

export type Resumo = {
  data_inicio: string;
  data_fim: string;
  totais: Totais;
  /** Do ano mais recente ao mais antigo; vazia se não houver ano anterior completo. */
  comparacoes: Comparacao[];
};

/** Sem datas, a API usa o último mês com dados. */
export function useResumoDoUltimoMes() {
  return useQuery({
    queryKey: ["resumo", "ultimo-mes"],
    queryFn: ({ signal }) => buscar<Resumo>("/resumo", signal),
  });
}
