import { useFiltrosDisponiveis } from "./api/filtros";
import { Bloco } from "./componentes/Bloco";
import { Cabecalho } from "./componentes/Cabecalho";
import { Carregando, Erro, Vazio } from "./componentes/Estados";

export function App() {
  return (
    <>
      <Cabecalho />
      <main>
        <Conteudo />
      </main>
    </>
  );
}

/** Sem o período dos dados nada pode ser mostrado, então ele é carregado primeiro. */
function Conteudo() {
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
      <Bloco titulo="Situação atual" className="area-situacao">
        <Vazio texto="Em construção: parte 2." />
      </Bloco>
      <Bloco titulo="Mapa do RJ" className="area-mapa">
        <Vazio texto="Em construção: parte 3." />
      </Bloco>
      <Bloco titulo="Evolução mensal" className="area-evolucao">
        <Vazio texto="Em construção: parte 5." />
      </Bloco>
      <Bloco titulo="Ranking de trechos" className="area-ranking">
        <Vazio texto="Em construção: parte 5." />
      </Bloco>
    </div>
  );
}
