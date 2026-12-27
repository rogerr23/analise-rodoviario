import type { IdTrecho } from "../api/trecho";
import { formatarTrecho } from "../formatos";

type BotaoTrechoProps = {
  trecho: IdTrecho & { km_final: number };
  aoAbrir: (trecho: IdTrecho) => void;
};

/** O nome do trecho, em qualquer lista, abre o painel dele. */
export function BotaoTrecho({ trecho, aoAbrir }: BotaoTrechoProps) {
  const { br, km_inicial, km_final } = trecho;
  return (
    <button type="button" className="link" onClick={() => aoAbrir({ br, km_inicial })}>
      {formatarTrecho(br, km_inicial, km_final)}
    </button>
  );
}
