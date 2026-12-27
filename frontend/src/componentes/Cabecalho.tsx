import { useFiltrosDisponiveis } from "../api/filtros";
import { formatarData } from "../formatos";
import type { Tema } from "../tema/useTema";

type CabecalhoProps = { tema: Tema; alternarTema: () => void };

export function Cabecalho({ tema, alternarTema }: CabecalhoProps) {
  const { data } = useFiltrosDisponiveis();
  const acao = tema === "claro" ? "Usar tema escuro" : "Usar tema claro";

  return (
    <header className="cabecalho">
      <div>
        <h1>Análise Rodoviária</h1>
        <p className="suave">Acidentes nas rodovias federais do RJ, registrados pela PRF</p>
      </div>
      <div className="cabecalho-lado">
        {data && (
          <p className="dados-ate">
            Dados até <strong>{formatarData(data.data_fim)}</strong>
          </p>
        )}
        <button
          type="button"
          className="botao-tema"
          onClick={alternarTema}
          aria-label={acao}
          title={acao}
        >
          {tema === "claro" ? <Lua /> : <Sol />}
        </button>
      </div>
    </header>
  );
}

// O ícone mostra o tema que o clique vai ligar.
function Lua() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

function Sol() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </svg>
  );
}
