import { useFiltrosDisponiveis } from "./api/filtros";
import { Bloco } from "./componentes/Bloco";
import { Cabecalho } from "./componentes/Cabecalho";
import { Carregando, Erro, Vazio } from "./componentes/Estados";
import { BlocoMapa } from "./features/mapa/BlocoMapa";
import { SituacaoAtual } from "./features/situacao/SituacaoAtual";
import { type Tema, useTema } from "./tema/useTema";

export function App() {
  const { tema, alternar } = useTema();
  return (
    <>
      <Cabecalho tema={tema} alternarTema={alternar} />
      <main>
        <Conteudo tema={tema} />
      </main>
    </>
  );
}

/** Sem o período dos dados nada pode ser mostrado, então ele é carregado primeiro. */
function Conteudo({ tema }: { tema: Tema }) {
  const filtros = useFiltrosDisponiveis();

  if (filtros.isPending) return <Carregando texto="Carregando os dados…" />;
  if (filtros.isError) {
    return (
      <Erro
        erro={filtros.error}
        tentarDeNovo={() => filtros.refetch()}
        tentando={filtros.isFetching}
      />
    );
  }

  return (
    <div className="grade">
      <SituacaoAtual />
      <BlocoMapa
        tema={tema}
        dataInicio={filtros.data.data_inicio}
        dataFim={filtros.data.data_fim}
      />
      <Bloco titulo="Evolução mensal" className="area-evolucao">
        <Vazio texto="Em construção: parte 5." />
      </Bloco>
      <Bloco titulo="Ranking de trechos" className="area-ranking">
        <Vazio texto="Em construção: parte 5." />
      </Bloco>
    </div>
  );
}
