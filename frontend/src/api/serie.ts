import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { type Filtros, parametrosComData } from "../filtros";
import { buscar } from "./cliente";
import type { Totais } from "./resumo";

/** `mes` é o primeiro dia do mês. Meses sem acidentes vêm com zero. */
export type Mes = Totais & { mes: string };

export type SerieMensal = { data_inicio: string; data_fim: string; meses: Mes[] };

export function useSerieMensal(filtros: Filtros) {
  const parametros = parametrosComData(filtros);
  return useQuery({
    queryKey: ["serie-mensal", parametros.toString()],
    queryFn: ({ signal }) => buscar<SerieMensal>("/serie-mensal", parametros, signal),
    placeholderData: keepPreviousData,
  });
}
