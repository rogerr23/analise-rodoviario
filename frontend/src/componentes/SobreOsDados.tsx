import { formatarData } from "../formatos";

const FONTE =
  "https://www.gov.br/prf/pt-br/acesso-a-informacao/dados-abertos/dados-abertos-da-prf";

type SobreOsDadosProps = { dataInicio: string; dataFim: string };

export function SobreOsDados({ dataInicio, dataFim }: SobreOsDadosProps) {
  return (
    <footer className="sobre">
      <h2>Cuidados ao ler os números</h2>
      <ul>
        <li>
          Só entram acidentes em <strong>rodovias federais</strong> registrados pela PRF. Ruas,
          avenidas e rodovias estaduais ficam de fora.
        </li>
        <li>
          Os dados vão de {formatarData(dataInicio)} a {formatarData(dataFim)}. Não é tempo real, e
          o último ano pode estar incompleto.
        </li>
        <li>
          Não há ajuste pelo volume de tráfego: <strong>mais acidentes não significa mais risco</strong>.
        </li>
        <li>
          Alguns registros têm rodovia, km ou coordenada que não combinam. Eles contam nos totais,
          aparecem no mapa como “local suspeito” e podem ser ocultados nos filtros.
        </li>
        <li>As causas são as informadas pela PRF, não uma conclusão deste projeto.</li>
        <li>
          Com o filtro “Com moto”, mortos e feridos são de todo o acidente, e não só de quem estava
          na moto.
        </li>
      </ul>
      <p>
        Fonte:{" "}
        <a href={FONTE} target="_blank" rel="noreferrer">
          Dados Abertos da PRF
        </a>
      </p>
    </footer>
  );
}
