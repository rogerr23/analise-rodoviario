import { lazy, Suspense, useEffect, useRef } from "react";

import { type DadosTrecho, type IdTrecho, useTrecho } from "../../api/trecho";
import { Carregando, Erro, Vazio } from "../../componentes/Estados";
import type { Filtros } from "../../filtros";
import { formatarNumero, formatarPercentual, formatarTrecho } from "../../formatos";
import { Barras } from "./Barras";

const GraficoHoras = lazy(() => import("./GraficoHoras"));

type PainelTrechoProps = {
  trecho: IdTrecho;
  filtros: Filtros;
  periodo: string;
  aoFechar: () => void;
};

/** Ocupa o lugar da situação atual enquanto um trecho está aberto (D9). */
export function PainelTrecho({ trecho, filtros, periodo, aoFechar }: PainelTrechoProps) {
  const dados = useTrecho(trecho, filtros);
  const titulo = useRef<HTMLHeadingElement>(null);
  const { br, km_inicial } = trecho;

  // Quem clicou no ranking está mais abaixo na página: leva a pessoa, e o leitor de tela, ao painel.
  useEffect(() => {
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    titulo.current?.focus({ preventScroll: true });
    titulo.current
      ?.closest("section")
      ?.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
  }, [br, km_inicial]);

  return (
    <section className="bloco area-situacao" aria-labelledby="titulo-trecho">
      <button type="button" className="voltar" onClick={aoFechar}>
        ← Voltar à situação atual
      </button>
      <div className="bloco-topo">
        <h2 id="titulo-trecho" ref={titulo} tabIndex={-1}>
          {formatarTrecho(br, km_inicial, km_inicial + 10)}
        </h2>
        <span className="suave">{periodo}</span>
      </div>
      {dados.isPending && <Carregando />}
      {dados.isError && (
        <Erro
          erro={dados.error}
          tentarDeNovo={() => dados.refetch()}
          tentando={dados.isFetching}
        />
      )}
      {dados.data?.totais.acidentes === 0 && (
        <Vazio texto="Nenhum acidente neste trecho com estes filtros." />
      )}
      {dados.data && dados.data.totais.acidentes > 0 && (
        <div className={dados.isPlaceholderData ? "atualizando" : undefined}>
          <Detalhes dados={dados.data} soGraves={filtros.soGraves} />
        </div>
      )}
    </section>
  );
}

function Detalhes({ dados, soGraves }: { dados: DadosTrecho; soGraves: boolean }) {
  const { totais } = dados;
  return (
    <>
      <p className="numero-principal">
        {formatarNumero(totais.acidentes)}{" "}
        <span>{totais.acidentes === 1 ? "acidente" : "acidentes"}</span>
      </p>
      <dl className="fatos">
        <dt>Acidentes graves</dt>
        <dd>
          {formatarNumero(totais.acidentes_graves)}
          {totais.percentual_graves !== null && !soGraves && (
            <> ({formatarPercentual(totais.percentual_graves)})</>
          )}
        </dd>
        <dt>Mortos</dt>
        <dd>{formatarNumero(totais.mortos)}</dd>
        <dt>Feridos graves</dt>
        <dd>{formatarNumero(totais.feridos_graves)}</dd>
      </dl>
      {dados.locais_suspeitos > 0 && (
        <p className="aviso">
          {dados.locais_suspeitos === 1
            ? "1 acidente desta conta tem local suspeito"
            : `${formatarNumero(dados.locais_suspeitos)} acidentes desta conta têm local suspeito`}
          : a rodovia, o km e a coordenada não combinam.
        </p>
      )}

      <PosicaoNoBrasil posicao={dados.posicao_brasil} soGraves={soGraves} />

      <div className="secao">
        <h3>Quando e como acontecem</h3>
        {!soGraves && (
          <p className="chave">
            <i className="chave-graves" aria-hidden="true" /> Graves
            <i className="chave-outros" aria-hidden="true" /> Outros
          </p>
        )}
        <h4>Por hora do dia</h4>
        <Suspense fallback={<Carregando />}>
          <GraficoHoras horas={dados.por_hora} />
        </Suspense>
        <Barras titulo="Por dia da semana" itens={dados.por_dia_semana} todos />
        <Barras titulo="Por causa informada pela PRF" itens={dados.por_causa} />
        <Barras titulo="Por tipo de acidente" itens={dados.por_tipo_acidente} />
        <Barras titulo="Por tipo de pista" itens={dados.por_tipo_pista} />
        <Barras titulo="Por clima" itens={dados.por_clima} />
      </div>
    </>
  );
}

type PosicaoProps = { posicao: DadosTrecho["posicao_brasil"]; soGraves: boolean };

function PosicaoNoBrasil({ posicao, soGraves }: PosicaoProps) {
  const semGravidade = soGraves
    ? "Não se aplica com “Só graves”"
    : `Sem posição: menos de ${posicao.minimo} acidentes`;
  return (
    <div className="secao">
      <h3>Posição entre os trechos do Brasil</h3>
      <dl className="fatos">
        <dt>Em acidentes</dt>
        <dd>
          {posicao.acidentes === null ? "–" : colocar(posicao.acidentes, posicao.trechos)}
        </dd>
        <dt>Em gravidade</dt>
        <dd>
          {posicao.gravidade === null
            ? semGravidade
            : colocar(posicao.gravidade, posicao.trechos_no_minimo)}
        </dd>
      </dl>
      <p className="suave">
        Trechos de 10 km em rodovias federais, com o mesmo período e os mesmos filtros. Em
        gravidade, só os que têm {posicao.minimo} acidentes ou mais.
      </p>
    </div>
  );
}

function colocar(posicao: number, total: number): string {
  return `${formatarNumero(posicao)}º de ${formatarNumero(total)}`;
}
