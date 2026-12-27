import { useState } from "react";

import type { Periodo } from "../../filtros";
import { formatarMesCurto, formatarMeses } from "../../formatos";

type EscolhaPeriodoProps = {
  periodo: Periodo | null;
  aoMudar: (periodo: Periodo | null) => void;
  /** Todos os meses com dados, em ordem. */
  meses: string[];
};

function montarAtalhos(meses: string[]) {
  const daLista = (lista: string[]): Periodo => ({ inicio: lista[0]!, fim: lista.at(-1)! });
  const anos = [...new Set(meses.map((mes) => mes.slice(0, 4)))].reverse();
  return [
    { id: "ultimos-12", nome: "Últimos 12 meses", periodo: daLista(meses.slice(-12)) },
    ...anos.map((ano) => {
      const periodo = daLista(meses.filter((mes) => mes.startsWith(ano)));
      const completo = periodo.inicio.endsWith("-01") && periodo.fim.endsWith("-12");
      return { id: ano, nome: completo ? ano : formatarMeses(periodo), periodo };
    }),
  ];
}

export function EscolhaPeriodo({ periodo, aoMudar, meses }: EscolhaPeriodoProps) {
  const [escolhendo, setEscolhendo] = useState(false);
  const atalhos = montarAtalhos(meses);
  const atalho = atalhos.find(
    (a) => a.periodo.inicio === periodo?.inicio && a.periodo.fim === periodo.fim,
  );
  // "Limpar filtros" zera o período por fora, e então os dois campos de mês também somem.
  const aberto = periodo !== null && (escolhendo || !atalho);

  function escolher(id: string) {
    setEscolhendo(id === "escolher");
    if (id === "tudo") aoMudar(null);
    else if (id === "escolher") aoMudar(periodo ?? atalhos[0]!.periodo);
    else aoMudar(atalhos.find((a) => a.id === id)!.periodo);
  }

  const opcoes = meses.map((mes) => (
    <option key={mes} value={mes}>
      {formatarMesCurto(mes)}
    </option>
  ));

  return (
    <>
      <label>
        Período
        <select
          value={aberto ? "escolher" : (atalho?.id ?? "tudo")}
          onChange={(e) => escolher(e.target.value)}
        >
          <option value="tudo">Todo o período</option>
          {atalhos.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nome}
            </option>
          ))}
          <option value="escolher">Escolher meses…</option>
        </select>
      </label>
      {aberto && (
        <>
          <label>
            De
            <select
              value={periodo.inicio}
              // Se o início passar do fim, o fim acompanha: o período nunca fica invertido.
              onChange={({ target: { value } }) =>
                aoMudar({ inicio: value, fim: value > periodo.fim ? value : periodo.fim })
              }
            >
              {opcoes}
            </select>
          </label>
          <label>
            até
            <select
              value={periodo.fim}
              onChange={({ target: { value } }) =>
                aoMudar({ inicio: value < periodo.inicio ? value : periodo.inicio, fim: value })
              }
            >
              {opcoes}
            </select>
          </label>
        </>
      )}
    </>
  );
}
