import { Fragment } from "react";

import { type Resumo, type Totais, useResumoDoPeriodo } from "../../api/resumo";
import { Bloco } from "../../componentes/Bloco";
import { Carregando, Erro, Vazio } from "../../componentes/Estados";
import { Mudanca } from "../../componentes/Mudanca";
import { type Filtros, listarMeses } from "../../filtros";
import {
  formatarDiferenca, formatarMeses, formatarNumero, formatarPercentual,
  formatarPeriodo,
} from "../../formatos";

const LINHAS: { campo: keyof Totais; nome: string }[] = [
  { campo: "acidentes", nome: "Acidentes" },
  { campo: "acidentes_graves", nome: "Acidentes graves" },
  { campo: "mortos", nome: "Mortos" },
  { campo: "feridos_graves", nome: "Feridos graves" },
];

/** Com números pequenos, a porcentagem exagera: de 2 para 3 mortes seria +50%. */
const MINIMO_PARA_PORCENTAGEM = 30;

export function ComparacaoPeriodos({ filtros }: { filtros: Filtros }) {
  const { periodo } = filtros;
  return (
    <Bloco
      titulo="Comparação com os mesmos meses de outros anos"
      periodo={periodo ? formatarMeses(periodo) : undefined}
      className="area-comparacao"
    >
      <Conteudo filtros={filtros} />
    </Bloco>
  );
}

function Conteudo({ filtros }: { filtros: Filtros }) {
  const { periodo } = filtros;
  const resumo = useResumoDoPeriodo(filtros);

  if (!periodo) {
    return <Vazio texto="Escolha nos filtros um período de até 12 meses para comparar." />;
  }
  if (listarMeses(periodo.inicio, periodo.fim).length > 12) {
    return (
      <Vazio texto="O período tem mais de 12 meses e se sobrepõe ao ano anterior. Escolha até 12 meses para comparar." />
    );
  }
  if (resumo.isPending) return <Carregando />;
  if (resumo.isError) {
    return (
      <Erro
        erro={resumo.error}
        tentarDeNovo={() => resumo.refetch()}
        tentando={resumo.isFetching}
      />
    );
  }
  if (resumo.data.comparacoes.length === 0) {
    return <Vazio texto="Não há dados dos mesmos meses de um ano anterior." />;
  }
  return (
    <div className={`rolagem ${resumo.isPlaceholderData ? "atualizando" : ""}`}>
      <Tabela resumo={resumo.data} />
    </div>
  );
}

function Tabela({ resumo }: { resumo: Resumo }) {
  const { totais, comparacoes } = resumo;
  return (
    <table className="tabela tabela-comparacao">
      <thead>
        <tr>
          <th scope="col">
            <span className="so-leitor">Medida</span>
          </th>
          <th scope="col">{formatarPeriodo(resumo.data_inicio, resumo.data_fim)}</th>
          {comparacoes.map((c) => (
            <Fragment key={c.data_inicio}>
              <th scope="col">{formatarPeriodo(c.data_inicio, c.data_fim)}</th>
              <th scope="col">Diferença</th>
            </Fragment>
          ))}
        </tr>
      </thead>
      <tbody>
        {LINHAS.map(({ campo, nome }) => (
          <tr key={campo}>
            <th scope="row">{nome}</th>
            <td>{formatarNumero(totais[campo] ?? 0)}</td>
            {comparacoes.map((c) => (
              <Fragment key={c.data_inicio}>
                <td>{formatarNumero(c.totais[campo] ?? 0)}</td>
                <td>
                  <Diferenca antes={c.totais[campo] ?? 0} agora={totais[campo] ?? 0} />
                </td>
              </Fragment>
            ))}
          </tr>
        ))}
        <tr>
          <th scope="row">Percentual de graves</th>
          <td>{percentualGraves(totais)}</td>
          {comparacoes.map((c) => (
            <Fragment key={c.data_inicio}>
              <td>{percentualGraves(c.totais)}</td>
              <td />
            </Fragment>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

function percentualGraves({ percentual_graves }: Totais): string {
  return percentual_graves === null ? "–" : formatarPercentual(percentual_graves);
}

function Diferenca({ antes, agora }: { antes: number; agora: number }) {
  const porcentagem = Math.round((1000 * (agora - antes)) / antes) / 10;
  return (
    <Mudanca valor={agora - antes}>
      {formatarDiferenca(agora - antes)}
      {antes >= MINIMO_PARA_PORCENTAGEM && ` (${formatarDiferenca(porcentagem)}%)`}
    </Mudanca>
  );
}
