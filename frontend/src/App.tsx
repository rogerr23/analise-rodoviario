import { useState } from "react";

import { type FiltrosDisponiveis, useFiltrosDisponiveis } from "./api/filtros";
import type { IdTrecho } from "./api/trecho";
import { Cabecalho } from "./componentes/Cabecalho";
import { Carregando, Erro } from "./componentes/Estados";
import { SobreOsDados } from "./componentes/SobreOsDados";
import { ComparacaoPeriodos } from "./features/comparacao/ComparacaoPeriodos";
import { Evolucao } from "./features/evolucao/Evolucao";
import { BarraFiltros } from "./features/filtros/BarraFiltros";
import { BlocoMapa } from "./features/mapa/BlocoMapa";
import { BlocoRanking } from "./features/ranking/BlocoRanking";
import { SituacaoAtual } from "./features/situacao/SituacaoAtual";
import { PainelTrecho } from "./features/trecho/PainelTrecho";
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
  const [trecho, setTrecho] = useState<IdTrecho | null>(null);
  const periodo = formatarMeses(
    filtros.periodo ?? { inicio: disponiveis.data_inicio, fim: disponiveis.data_fim },
  );

  // Parte sempre do valor mais novo: dois cliques seguidos não se anulam.
  function mudar(parte: Partial<Filtros>) {
    setFiltros((atuais) => ({ ...atuais, ...parte }));
    // Com outra rodovia no filtro, o trecho aberto sumiria do mapa e do ranking.
    if (parte.br) setTrecho((aberto) => (aberto && aberto.br !== parte.br ? null : aberto));
  }

  return (
    <>
      <BarraFiltros filtros={filtros} aoMudar={mudar} disponiveis={disponiveis} />
      <div className="grade">
        {trecho ? (
          <PainelTrecho
            trecho={trecho}
            filtros={filtros}
            periodo={periodo}
            aoFechar={() => setTrecho(null)}
          />
        ) : (
          <SituacaoAtual filtros={filtros} aoAbrir={setTrecho} />
        )}
        <BlocoMapa tema={tema} filtros={filtros} periodo={periodo} trecho={trecho} />
        <ComparacaoPeriodos filtros={filtros} />
        <Evolucao filtros={filtros} periodo={periodo} />
        <BlocoRanking
          filtros={filtros}
          periodo={periodo}
          trechoAberto={trecho}
          aoAbrir={setTrecho}
        />
      </div>
      <SobreOsDados dataInicio={disponiveis.data_inicio} dataFim={disponiveis.data_fim} />
    </>
  );
}
