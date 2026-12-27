import { useQuery } from "@tanstack/react-query";

import { buscar } from "./cliente";

/** Resposta de `GET /filtros`. As datas vêm como AAAA-MM-DD. */
export type FiltrosDisponiveis = {
  rodovias: number[];
  data_inicio: string;
  data_fim: string;
};

export function useFiltrosDisponiveis() {
  return useQuery({
    queryKey: ["filtros"],
    queryFn: ({ signal }) => buscar<FiltrosDisponiveis>("/filtros", undefined, signal),
  });
}
