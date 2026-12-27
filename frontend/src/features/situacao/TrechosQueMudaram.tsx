import type { TrechoVariacao, Variacao } from "../../api/variacao";
import { Mudanca } from "../../componentes/Mudanca";
import { formatarDiferenca, formatarTrecho } from "../../formatos";

const QUANTOS = 3;

export function TrechosQueMudaram({ variacao }: { variacao: Variacao }) {
  const total = variacao.comparados + variacao.fora_do_minimo;
  if (variacao.comparados === 0) {
    return (
      <p className="suave">
        Nenhum trecho soma {variacao.minimo} acidentes nos dois períodos com estes filtros. Não dá
        para comparar.
      </p>
    );
  }
  return (
    <>
      <Lista titulo="Maiores altas" trechos={variacao.altas} vazio="Nenhum trecho teve alta." />
      <Lista titulo="Maiores quedas" trechos={variacao.quedas} vazio="Nenhum trecho teve queda." />
      <p className="suave">
        {variacao.comparados} de {total} trechos comparados: só os que somam {variacao.minimo}{" "}
        acidentes ou mais nos dois períodos.
      </p>
    </>
  );
}

type ListaProps = { titulo: string; trechos: TrechoVariacao[]; vazio: string };

function Lista({ titulo, trechos, vazio }: ListaProps) {
  return (
    <>
      <h4>{titulo}</h4>
      {trechos.length === 0 && <p className="suave">{vazio}</p>}
      <ol className="lista-trechos">
        {trechos.slice(0, QUANTOS).map((t) => (
          <li key={`${t.br}-${t.km_inicial}`}>
            <span>{formatarTrecho(t.br, t.km_inicial, t.km_final)}</span>
            <span className="suave">
              {t.acidentes_antes} → {t.acidentes}
            </span>
            <Mudanca valor={t.diferenca}>
              <strong>{formatarDiferenca(t.diferenca)}</strong>
            </Mudanca>
          </li>
        ))}
      </ol>
    </>
  );
}
