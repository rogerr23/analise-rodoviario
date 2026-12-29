import type { Comparacao, Resumo, Totais } from "../../api/resumo";
import { Mudanca } from "../../componentes/Mudanca";
import {
  formatarDiferenca, formatarMesCurto, formatarNumero, MINIMO_PARA_PORCENTAGEM,
} from "../../formatos";
import { resumirMes } from "./frase";

const LINHAS: { campo: keyof Totais; nome: string }[] = [
  { campo: "acidentes", nome: "Acidentes" },
  { campo: "acidentes_graves", nome: "Acidentes graves" },
  { campo: "mortos", nome: "Mortos" },
  { campo: "feridos_graves", nome: "Feridos graves" },
];

type ResumoDoMesProps = { resumo: Resumo; soGraves: boolean };

export function ResumoDoMes({ resumo, soGraves }: ResumoDoMesProps) {
  const { totais, comparacoes } = resumo;
  const anterior = comparacoes[0];
  const colunas = [resumo, ...comparacoes];

  return (
    <div>
      <p className="numero-principal">
        {formatarNumero(totais.acidentes)} <span>{soGraves ? "acidentes graves" : "acidentes"}</span>
      </p>
      {anterior ? (
        <>
          <p>
            <Mudanca
              valor={totais.acidentes - anterior.totais.acidentes}
              destaque={anterior.destaque.acidentes}
            >
              <strong>{descreverMudanca(anterior, totais)}</strong> sobre{" "}
              {formatarMesCurto(anterior.data_inicio)}
            </Mudanca>
          </p>
          <p className="frase">{resumirMes(anterior, totais, soGraves)}</p>
        </>
      ) : (
        <p className="suave">Não há o mesmo mês de um ano anterior para comparar.</p>
      )}

      <table className="tabela">
        <thead>
          <tr>
            <th scope="col">
              <span className="so-leitor">Medida</span>
            </th>
            {colunas.map((c) => (
              <th scope="col" key={c.data_inicio}>
                {formatarMesCurto(c.data_inicio)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {LINHAS.map(({ campo, nome }) => (
            <tr key={campo}>
              <th scope="row">{nome}</th>
              {colunas.map((c) => (
                <td key={c.data_inicio}>{formatarNumero(c.totais[campo] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="suave">Acidente grave: com pelo menos um morto ou ferido grave.</p>
    </div>
  );
}

function descreverMudanca({ totais: antes, variacao }: Comparacao, agora: Totais): string {
  if (variacao.acidentes !== null && antes.acidentes >= MINIMO_PARA_PORCENTAGEM) {
    return `${formatarDiferenca(variacao.acidentes)}%`;
  }
  return formatarDiferenca(agora.acidentes - antes.acidentes);
}
