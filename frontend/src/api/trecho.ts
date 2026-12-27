import { useQuery } from "@tanstack/react-query";

import { type Filtros, parametrosComData } from "../filtros";
import { buscar } from "./cliente";
import type { Totais } from "./resumo";

/** Uma faixa de 10 km: `km_inicial` 180 vale do km 180 ao 190. */
export type IdTrecho = { br: number; km_inicial: number };

export type Contagem = { acidentes: number; acidentes_graves: number };
export type PorValor = Contagem & { valor: string };
export type PorHora = Contagem & { hora: number };

export type DadosTrecho = {
  br: number;
  km_inicial: number;
  km_final: number;
  data_inicio: string;
  data_fim: string;
  totais: Totais;
  locais_suspeitos: number;
  posicao_brasil: {
    acidentes: number | null;
    trechos: number;
    /** Nula abaixo do mínimo ou com o filtro de graves. */
    gravidade: number | null;
    trechos_no_minimo: number;
    minimo: number;
  };
  por_hora: PorHora[];
  por_dia_semana: PorValor[];
  por_causa: PorValor[];
  por_tipo_acidente: PorValor[];
  por_tipo_pista: PorValor[];
  por_clima: PorValor[];
};

export function chaveDoTrecho({ br, km_inicial }: IdTrecho): string {
  return `${br}-${km_inicial}`;
}

export function useTrecho(trecho: IdTrecho, filtros: Filtros) {
  const chave = chaveDoTrecho(trecho);
  // A rodovia já está no endereço, e a API recusa o filtro repetido.
  const parametros = parametrosComData({ ...filtros, br: null });
  return useQuery({
    queryKey: ["trecho", chave, parametros.toString()],
    queryFn: ({ signal }) =>
      buscar<DadosTrecho>(`/trechos/${trecho.br}/${trecho.km_inicial}`, parametros, signal),
    // Mantém os números ao trocar um filtro, mas nunca mostra os de um trecho com o nome de outro.
    placeholderData: (anterior, consulta) =>
      consulta?.queryKey[1] === chave ? anterior : undefined,
  });
}
