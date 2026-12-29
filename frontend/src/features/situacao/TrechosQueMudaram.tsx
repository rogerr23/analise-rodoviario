import type { IdTrecho } from "../../api/trecho";
import type { TrechoVariacao, Variacao } from "../../api/variacao";
import { BotaoTrecho } from "../../componentes/BotaoTrecho";
import { LegendaOscilacao, Mudanca } from "../../componentes/Mudanca";
import { formatarDiferenca } from "../../formatos";

const QUANTOS = 3;

type TrechosQueMudaramProps = { variacao: Variacao; aoAbrir: (trecho: IdTrecho) => void };

export function TrechosQueMudaram({ variacao, aoAbrir }: TrechosQueMudaramProps) {
  const total = variacao.comparados + variacao.fora_do_minimo;
  if (variacao.comparados === 0) {
    return (
      <p className="suave">
        Nenhum trecho soma {variacao.minimo} acidentes nos dois períodos com estes filtros. Não dá
        para comparar.
      </p>
    );
  }
  // Conta todos, não só os 3 de cada lista: um trecho destacado pode ficar fora delas.
  const destacados = [...variacao.altas, ...variacao.quedas].filter((t) => t.destaque).length;
  return (
    <>
      <p>{descreverDestacados(destacados, variacao.comparados)}</p>
      <Lista
        titulo="Maiores altas"
        trechos={variacao.altas}
        vazio="Nenhum trecho teve alta."
        aoAbrir={aoAbrir}
      />
      <Lista
        titulo="Maiores quedas"
        trechos={variacao.quedas}
        vazio="Nenhum trecho teve queda."
        aoAbrir={aoAbrir}
      />
      <LegendaOscilacao />
      <p className="suave">
        {variacao.comparados} de {total} trechos comparados: só os que somam {variacao.minimo}{" "}
        acidentes ou mais nos dois períodos.
      </p>
    </>
  );
}

function descreverDestacados(destacados: number, comparados: number): string {
  if (destacados === 0) return "Nenhum trecho passou da oscilação normal.";
  const verbo = destacados === 1 ? "passou" : "passaram";
  return `${destacados} de ${comparados} trechos comparados ${verbo} da oscilação normal.`;
}

type ListaProps = {
  titulo: string;
  trechos: TrechoVariacao[];
  vazio: string;
  aoAbrir: (trecho: IdTrecho) => void;
};

function Lista({ titulo, trechos, vazio, aoAbrir }: ListaProps) {
  return (
    <>
      <h4>{titulo}</h4>
      {trechos.length === 0 && <p className="suave">{vazio}</p>}
      <ol className="lista-trechos">
        {trechos.slice(0, QUANTOS).map((t) => (
          <li key={`${t.br}-${t.km_inicial}`}>
            <BotaoTrecho trecho={t} aoAbrir={aoAbrir} />
            <span className="suave">
              {t.acidentes_antes} → {t.acidentes}
            </span>
            <Mudanca valor={t.diferenca} destaque={t.destaque}>
              <strong>{formatarDiferenca(t.diferenca)}</strong>
            </Mudanca>
          </li>
        ))}
      </ol>
    </>
  );
}
