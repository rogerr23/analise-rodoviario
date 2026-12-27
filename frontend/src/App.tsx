import { useState } from "react";

import { type FiltrosDisponiveis, useFiltrosDisponiveis } from "./api/filtros";
import { Bloco } from "./componentes/Bloco";
import { Cabecalho } from "./componentes/Cabecalho";
import { Carregando, Erro, Vazio } from "./componentes/Estados";
import { ComparacaoPeriodos } from "./features/comparacao/ComparacaoPeriodos";
import { BarraFiltros } from "./features/filtros/BarraFiltros";
import { BlocoMapa } from "./features/mapa/BlocoMapa";
import { SituacaoAtual } from "./features/situacao/SituacaoAtual";
import { type Filtros, SEM_FILTROS } from "./filtros";
import { formatarMeses } from "./formatos";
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

  return <Painel tema={tema} disponiveis={filtros.data} />;
}

function Painel({ tema, disponiveis }: { tema: Tema; disponiveis: FiltrosDisponiveis }) {
  const [filtros, setFiltros] = useState<Filtros>(SEM_FILTROS);
  const periodo = formatarMeses(
    filtros.periodo ?? { inicio: disponiveis.data_inicio, fim: disponiveis.data_fim },
  );

  // Parte sempre do valor mais novo: dois cliques seguidos não se anulam.
  const mudar = (parte: Partial<Filtros>) => setFiltros((atuais) => ({ ...atuais, ...parte }));

  return (
    <>
      <BarraFiltros filtros={filtros} aoMudar={mudar} disponiveis={disponiveis} />
      <div className="grade">
        <SituacaoAtual filtros={filtros} />
        <BlocoMapa tema={tema} filtros={filtros} periodo={periodo} />
        <ComparacaoPeriodos filtros={filtros} />
        <Bloco titulo="Evolução mensal" className="area-evolucao">
          <Vazio texto="Em construção: parte 5." />
        </Bloco>
        <Bloco titulo="Ranking de trechos" className="area-ranking">
          <Vazio texto="Em construção: parte 5." />
        </Bloco>
      </div>
    </>
  );
}
