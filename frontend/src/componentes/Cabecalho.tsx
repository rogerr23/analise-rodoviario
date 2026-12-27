import { useFiltrosDisponiveis } from "../api/filtros";
import { formatarData } from "../formatos";
import type { Tema } from "../tema/useTema";

type CabecalhoProps = { tema: Tema; alternarTema: () => void };

export function Cabecalho({ tema, alternarTema }: CabecalhoProps) {
  const { data } = useFiltrosDisponiveis();

  return (
    <header className="cabecalho">
      <div>
        <h1>Análise Rodoviária</h1>
        <p className="suave">Acidentes nas rodovias federais do RJ, registrados pela PRF</p>
      </div>
      <div className="cabecalho-lado">
        {data && (
          <p>
            Dados até <strong>{formatarData(data.data_fim)}</strong>
          </p>
        )}
        <button type="button" onClick={alternarTema}>
          {tema === "claro" ? "Usar tema escuro" : "Usar tema claro"}
        </button>
      </div>
    </header>
  );
}
