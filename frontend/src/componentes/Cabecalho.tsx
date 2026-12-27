import { useFiltrosDisponiveis } from "../api/filtros";
import { formatarData } from "../formatos";
import { useTema } from "../tema/useTema";

export function Cabecalho() {
  const { data } = useFiltrosDisponiveis();
  const { tema, alternar } = useTema();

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
        <button type="button" onClick={alternar}>
          {tema === "claro" ? "Usar tema escuro" : "Usar tema claro"}
        </button>
      </div>
    </header>
  );
}
