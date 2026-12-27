import { useState } from "react";

import { useResumoDoUltimoMes } from "../../api/resumo";
import { MESES, type Meses, useVariacao } from "../../api/variacao";
import { Bloco } from "../../componentes/Bloco";
import { Carregando, Erro } from "../../componentes/Estados";
import { formatarPeriodo } from "../../formatos";
import { ResumoDoMes } from "./ResumoDoMes";
import { TrechosQueMudaram } from "./TrechosQueMudaram";

/** Sempre o período mais recente: o filtro de datas da tela não muda este bloco (D15). */
export function SituacaoAtual() {
  const resumo = useResumoDoUltimoMes();
  const { data } = resumo;

  return (
    <Bloco
      titulo="Situação atual"
      periodo={data && formatarPeriodo(data.data_inicio, data.data_fim)}
      className="area-situacao"
    >
      {resumo.isPending && <Carregando />}
      {resumo.isError && (
        <Erro
          erro={resumo.error}
          tentarDeNovo={() => resumo.refetch()}
          tentando={resumo.isFetching}
        />
      )}
      {data && <ResumoDoMes resumo={data} />}
      <TrechosDoMes />
      <Tendencia />
    </Bloco>
  );
}

function TrechosDoMes() {
  return (
    <section className="secao">
      <h3>Trechos que mais mudaram no mês</h3>
      <p className="aviso">Em um mês só, parte da mudança é acaso. Compare com a tendência abaixo.</p>
      <ConteudoVariacao meses={1} />
    </section>
  );
}

function Tendencia() {
  const [meses, setMeses] = useState<Meses>(6);
  return (
    <section className="secao">
      <div className="secao-topo">
        <h3>Tendência por trecho</h3>
        <label>
          <span className="so-leitor">Período da tendência</span>
          <select value={meses} onChange={(e) => setMeses(Number(e.target.value) as Meses)}>
            {MESES.map((m) => (
              <option key={m} value={m}>
                {m === 1 ? "Último mês" : `Últimos ${m} meses`}
              </option>
            ))}
          </select>
        </label>
      </div>
      {meses <= 3 && (
        <p className="aviso">Em períodos curtos, poucos trechos podem ser comparados.</p>
      )}
      <ConteudoVariacao meses={meses} />
    </section>
  );
}

function ConteudoVariacao({ meses }: { meses: Meses }) {
  const variacao = useVariacao(meses);
  if (variacao.isPending) return <Carregando />;
  if (variacao.isError) {
    return (
      <Erro
        erro={variacao.error}
        tentarDeNovo={() => variacao.refetch()}
        tentando={variacao.isFetching}
      />
    );
  }
  const v = variacao.data;
  return (
    <div className={variacao.isPlaceholderData ? "atualizando" : undefined}>
      <p className="suave">
        {formatarPeriodo(v.data_inicio_anterior, v.data_fim_anterior)} →{" "}
        {formatarPeriodo(v.data_inicio, v.data_fim)}
      </p>
      <TrechosQueMudaram variacao={v} />
    </div>
  );
}
