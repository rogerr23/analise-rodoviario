import type { Ordem, Trecho } from "../../api/ranking";
import { chaveDoTrecho, type IdTrecho } from "../../api/trecho";
import { BotaoTrecho } from "../../componentes/BotaoTrecho";
import { formatarNumero, formatarPercentual } from "../../formatos";

type TabelaRankingProps = {
  trechos: Trecho[];
  ordem: Ordem;
  /** Posição de cada trecho na outra ordem; nulo quando ela não se aplica. */
  posicoesNoOutro: Map<string, number> | null;
  trechoAberto: IdTrecho | null;
  aoAbrir: (trecho: IdTrecho) => void;
};

export function TabelaRanking({
  trechos, ordem, posicoesNoOutro, trechoAberto, aoAbrir,
}: TabelaRankingProps) {
  const aberta = trechoAberto && chaveDoTrecho(trechoAberto);
  return (
    <div className="rolagem">
      <table className="tabela tabela-ranking">
        <thead>
          <tr>
            <th scope="col">Posição</th>
            <th scope="col">Trecho</th>
            <th scope="col">Acidentes</th>
            <th scope="col">Graves</th>
            <th scope="col">% de graves</th>
            <th scope="col">Mortos</th>
            {posicoesNoOutro && (
              <th scope="col">
                {ordem === "acidentes" ? "Posição em gravidade" : "Posição em acidentes"}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {trechos.map((t, i) => {
            const chave = chaveDoTrecho(t);
            const outra = posicoesNoOutro?.get(chave);
            return (
              <tr key={chave} aria-current={chave === aberta || undefined}>
                <td>{i + 1}º</td>
                <th scope="row">
                  <BotaoTrecho trecho={t} aoAbrir={aoAbrir} />
                </th>
                <td className={ordem === "acidentes" ? "forte" : undefined}>
                  {formatarNumero(t.acidentes)}
                </td>
                <td>{formatarNumero(t.acidentes_graves)}</td>
                <td className={ordem === "gravidade" ? "forte" : undefined}>
                  {t.percentual_graves === null ? "–" : formatarPercentual(t.percentual_graves)}
                </td>
                <td>{formatarNumero(t.mortos)}</td>
                {posicoesNoOutro && <td>{outra ? `${outra}º de ${posicoesNoOutro.size}` : "Abaixo do mínimo"}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
