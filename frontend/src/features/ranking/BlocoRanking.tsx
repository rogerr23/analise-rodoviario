import { useId, useState } from "react";

import {
  type Ordem, type Ranking, type Trecho, useRankingPorAcidentes,
  useRankingPorGravidade,
} from "../../api/ranking";
import { chaveDoTrecho, type IdTrecho } from "../../api/trecho";
import { Bloco } from "../../componentes/Bloco";
import { Carregando, Erro, Vazio } from "../../componentes/Estados";
import type { Filtros } from "../../filtros";
import { formatarNumero } from "../../formatos";
import { TabelaRanking } from "./TabelaRanking";

const MINIMO_PADRAO = 30;
const RESUMIDO = 10;

type BlocoRankingProps = {
  filtros: Filtros;
  periodo: string;
  trechoAberto: IdTrecho | null;
  aoAbrir: (trecho: IdTrecho) => void;
};

export function BlocoRanking({
  filtros, periodo, trechoAberto, aoAbrir,
}: BlocoRankingProps) {
  const [escolhida, setEscolhida] = useState<Ordem>("acidentes");
  const [minimo, setMinimo] = useState(MINIMO_PADRAO);
  const [todos, setTodos] = useState(false);
  const ordem = filtros.soGraves ? "acidentes" : escolhida;

  // Os dois são carregados porque cada tabela mostra também a posição do trecho na outra.
  const porAcidentes = useRankingPorAcidentes(filtros);
  const porGravidade = useRankingPorGravidade(filtros, minimo);
  const [atual, outro] =
    ordem === "acidentes" ? [porAcidentes, porGravidade] : [porGravidade, porAcidentes];
  const trechos = atual.data?.trechos ?? [];

  return (
    <Bloco titulo="Ranking de trechos" periodo={periodo} className="area-ranking">
      <div className="ranking-barra">
        <fieldset className="alternador">
          <legend className="so-leitor">Ordem do ranking</legend>
          <button
            type="button"
            aria-pressed={ordem === "acidentes"}
            onClick={() => setEscolhida("acidentes")}
          >
            Mais acidentes
          </button>
          <button
            type="button"
            aria-pressed={ordem === "gravidade"}
            disabled={filtros.soGraves}
            onClick={() => setEscolhida("gravidade")}
          >
            Mais graves
          </button>
        </fieldset>
        {!filtros.soGraves && <CampoMinimo minimo={minimo} aoMudar={setMinimo} />}
      </div>

      <p className="ranking-nota">{explicar(ordem, filtros.soGraves)}</p>

      {atual.isPending && <Carregando />}
      {atual.isError && (
        <Erro
          erro={atual.error}
          tentarDeNovo={() => atual.refetch()}
          tentando={atual.isFetching}
        />
      )}
      {atual.data && trechos.length === 0 && <Vazio texto={explicarVazio(atual.data)} />}
      {atual.data && trechos.length > 0 && (
        <div className={atual.isPlaceholderData ? "atualizando" : undefined}>
          <TabelaRanking
            trechos={todos ? trechos : trechos.slice(0, RESUMIDO)}
            ordem={ordem}
            trechoAberto={trechoAberto}
            aoAbrir={aoAbrir}
            posicoesNoOutro={
              filtros.soGraves || !outro.data ? null : montarPosicoes(outro.data.trechos)
            }
          />
          <div className="ranking-pe">
            {trechos.length > RESUMIDO && (
              <button type="button" onClick={() => setTodos(!todos)}>
                {todos ? `Mostrar só ${RESUMIDO}` : `Mostrar os ${trechos.length} trechos`}
              </button>
            )}
            {!filtros.soGraves && porGravidade.data && (
              <span className="suave">
                {formatarNumero(porGravidade.data.fora_do_minimo)} trechos ficaram fora da ordem de
                gravidade por ter menos de {porGravidade.data.minimo} acidentes.
              </span>
            )}
          </div>
        </div>
      )}
    </Bloco>
  );
}

function montarPosicoes(trechos: Trecho[]): Map<string, number> {
  return new Map(trechos.map((t, i) => [chaveDoTrecho(t), i + 1]));
}

function explicar(ordem: Ordem, soGraves: boolean): string {
  if (soGraves) {
    return "Com o filtro “Só graves”, a ordem de gravidade não se aplica: todo trecho teria 100%.";
  }
  if (ordem === "acidentes") {
    return "Mais acidentes não significa mais risco: uma via com mais tráfego tende a ter mais acidentes.";
  }
  return "Ordenado pelo percentual de acidentes com pelo menos um morto ou ferido grave.";
}

function explicarVazio({ minimo, fora_do_minimo }: Ranking): string {
  return fora_do_minimo > 0
    ? `Nenhum trecho tem ${formatarNumero(minimo ?? 0)} acidentes ou mais com estes filtros. Tente um mínimo menor.`
    : "Nenhum acidente com estes filtros.";
}

type CampoMinimoProps = { minimo: number; aoMudar: (minimo: number) => void };

function CampoMinimo({ minimo, aoMudar }: CampoMinimoProps) {
  const id = useId();
  // O texto fica à parte para o campo poder ser apagado enquanto se digita outro número.
  const [texto, setTexto] = useState(String(minimo));

  function mudar(novo: string) {
    setTexto(novo);
    const numero = Number(novo);
    if (Number.isInteger(numero) && numero >= 1) aoMudar(numero);
  }

  return (
    <label htmlFor={id} className="campo-minimo">
      Mínimo de acidentes para a gravidade
      <input
        id={id}
        type="number"
        min={1}
        step={1}
        inputMode="numeric"
        value={texto}
        onChange={(e) => mudar(e.target.value)}
        onBlur={() => setTexto(String(minimo))}
      />
    </label>
  );
}
