import type { IdTrecho } from "../../api/trecho";
import type { TrechoVariacao, Variacao } from "../../api/variacao";
import { BotaoTrecho } from "../../componentes/BotaoTrecho";
import { Mudanca } from "../../componentes/Mudanca";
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
  return (
    <>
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
      <p className="suave">
        {variacao.comparados} de {total} trechos comparados: só os que somam {variacao.minimo}{" "}
        acidentes ou mais nos dois períodos.
      </p>
    </>
  );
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
            <Mudanca valor={t.diferenca}>
              <strong>{formatarDiferenca(t.diferenca)}</strong>
            </Mudanca>
          </li>
        ))}
      </ol>
    </>
  );
}
