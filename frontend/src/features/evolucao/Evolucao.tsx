import { lazy, Suspense } from "react";

import { type SerieMensal, useSerieMensal } from "../../api/serie";
import { Bloco } from "../../componentes/Bloco";
import { Carregando, Erro, Vazio } from "../../componentes/Estados";
import type { Filtros } from "../../filtros";
import { formatarMesCurto, formatarNumero } from "../../formatos";
import type { Medida } from "./Grafico";

// O Recharts também é grande e fica abaixo da primeira tela, então carrega à parte.
const Grafico = lazy(() => import("./Grafico"));

const MEDIDAS: { campo: Medida; nome: string }[] = [
  { campo: "acidentes", nome: "Acidentes" },
  { campo: "mortos", nome: "Mortos" },
  { campo: "feridos_graves", nome: "Feridos graves" },
];

type EvolucaoProps = { filtros: Filtros; periodo: string };

export function Evolucao({ filtros, periodo }: EvolucaoProps) {
  const serie = useSerieMensal(filtros);
  const semAcidentes = serie.data?.meses.every((m) => m.acidentes === 0);

  return (
    <Bloco titulo="Evolução mensal" periodo={periodo} className="area-evolucao">
      {serie.isPending && <Carregando />}
      {serie.isError && (
        <Erro
          erro={serie.error}
          tentarDeNovo={() => serie.refetch()}
          tentando={serie.isFetching}
        />
      )}
      {semAcidentes && <Vazio texto="Nenhum acidente com estes filtros." />}
      {serie.data && !semAcidentes && (
        <div className={serie.isPlaceholderData ? "atualizando" : undefined}>
          {/* Um gráfico por medida: juntas, as mortes virariam uma linha rente ao zero. */}
          <div className="graficos">
            <Suspense fallback={<Carregando texto="Carregando os gráficos…" />}>
              {MEDIDAS.map(({ campo, nome }) => (
                <Grafico key={campo} meses={serie.data.meses} campo={campo} nome={nome} />
              ))}
            </Suspense>
          </div>
          <p className="suave">Cada gráfico tem a sua própria escala, sempre a partir do zero.</p>
          <TabelaMensal serie={serie.data} />
        </div>
      )}
    </Bloco>
  );
}

function TabelaMensal({ serie }: { serie: SerieMensal }) {
  return (
    <details>
      <summary>Ver os números em tabela</summary>
      <div className="rolagem tabela-alta">
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Mês</th>
              {MEDIDAS.map(({ campo, nome }) => (
                <th scope="col" key={campo}>
                  {nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {serie.meses.map((m) => (
              <tr key={m.mes}>
                <th scope="row">{formatarMesCurto(m.mes)}</th>
                {MEDIDAS.map(({ campo }) => (
                  <td key={campo}>{formatarNumero(m[campo])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
