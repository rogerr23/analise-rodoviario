import { useEffect, useRef, useState } from "react";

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

/** As opções abrem por cima da página: mudar o período não tira os outros filtros do lugar. */
export function EscolhaPeriodo({ periodo, aoMudar, meses }: EscolhaPeriodoProps) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);

  const tudo: Periodo = { inicio: meses[0]!, fim: meses.at(-1)! };
  const atual = periodo ?? tudo;
  const igual = (outro: Periodo) => outro.inicio === atual.inicio && outro.fim === atual.fim;
  const atalhos = [{ id: "tudo", nome: "Todo o período", periodo: tudo }, ...montarAtalhos(meses)];
  const nome = atalhos.find((a) => igual(a.periodo))?.nome ?? formatarMeses(atual);

  useEffect(() => {
    if (!aberto) return;
    const fecharFora = (e: PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("pointerdown", fecharFora);
    return () => document.removeEventListener("pointerdown", fecharFora);
  }, [aberto]);

  function mudar(novo: Periodo) {
    // O período inteiro é o mesmo que não filtrar.
    aoMudar(novo.inicio === tudo.inicio && novo.fim === tudo.fim ? null : novo);
  }

  function fechar() {
    setAberto(false);
    botao.current?.focus();
  }

  const opcoes = meses.map((mes) => (
    <option key={mes} value={mes}>
      {formatarMesCurto(mes)}
    </option>
  ));

  return (
    <div
      className="campo"
      ref={caixa}
      onKeyDown={(e) => {
        if (e.key === "Escape" && aberto) fechar();
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setAberto(false);
      }}
    >
      <span aria-hidden="true">Período</span>
      <div className="periodo">
        <button
          type="button"
          ref={botao}
          className="periodo-botao"
          aria-expanded={aberto}
          aria-label={`Período: ${nome}`}
          onClick={() => setAberto(!aberto)}
        >
          {nome}
        </button>
        {aberto && (
          <div className="periodo-opcoes" role="group" aria-label="Escolher o período">
            {atalhos.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={igual(a.periodo)}
                onClick={() => {
                  mudar(a.periodo);
                  fechar();
                }}
              >
                {a.nome}
              </button>
            ))}
            <p className="suave">Ou escolha os meses</p>
            <div className="periodo-meses">
              <label>
                De
                <select
                  value={atual.inicio}
                  // Se o início passar do fim, o fim acompanha: o período nunca fica invertido.
                  onChange={({ target: { value } }) =>
                    mudar({ inicio: value, fim: value > atual.fim ? value : atual.fim })
                  }
                >
                  {opcoes}
                </select>
              </label>
              <label>
                Até
                <select
                  value={atual.fim}
                  onChange={({ target: { value } }) =>
                    mudar({ inicio: value < atual.inicio ? value : atual.inicio, fim: value })
                  }
                >
                  {opcoes}
                </select>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
