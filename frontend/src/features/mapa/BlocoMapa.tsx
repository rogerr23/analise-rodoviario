import { lazy, Suspense, useState } from "react";

import { useMapa } from "../../api/mapa";
import { Bloco } from "../../componentes/Bloco";
import { Carregando, Erro, Vazio } from "../../componentes/Estados";
import { formatarNumero, formatarPeriodo } from "../../formatos";
import type { Tema } from "../../tema/useTema";
import { Legenda } from "./Legenda";
import type { Modo } from "./regras";

// O MapLibre é a maior biblioteca da tela; carregado à parte, não atrasa a situação atual.
const Mapa = lazy(() => import("./Mapa"));

const MODOS: { modo: Modo; nome: string }[] = [
  { modo: "pontos", nome: "Pontos" },
  { modo: "calor", nome: "Mancha de calor" },
];

type BlocoMapaProps = { tema: Tema; dataInicio: string; dataFim: string };

export function BlocoMapa({ tema, dataInicio, dataFim }: BlocoMapaProps) {
  const [modo, setModo] = useState<Modo>("pontos");
  const acidentes = useMapa();
  const total = acidentes.data?.features.length ?? 0;

  return (
    <Bloco
      titulo="Mapa do RJ"
      periodo={formatarPeriodo(dataInicio, dataFim)}
      className="area-mapa"
    >
      {acidentes.isPending && <Carregando texto="Carregando os acidentes…" />}
      {acidentes.isError && (
        <Erro
          erro={acidentes.error}
          tentarDeNovo={() => acidentes.refetch()}
          tentando={acidentes.isFetching}
        />
      )}
      {acidentes.data && total === 0 && <Vazio texto="Nenhum acidente com estes filtros." />}
      {acidentes.data && total > 0 && (
        <>
          <div className="mapa-barra">
            <fieldset className="alternador">
              <legend className="so-leitor">Como mostrar os acidentes</legend>
              {MODOS.map((m) => (
                <button
                  key={m.modo}
                  type="button"
                  aria-pressed={modo === m.modo}
                  onClick={() => setModo(m.modo)}
                >
                  {m.nome}
                </button>
              ))}
            </fieldset>
            <span className="suave">{formatarNumero(total)} acidentes</span>
          </div>
          <div className="mapa-area">
            <Suspense fallback={<Carregando texto="Carregando o mapa…" />}>
              <Mapa dados={acidentes.data} modo={modo} tema={tema} />
            </Suspense>
            <Legenda modo={modo} />
          </div>
        </>
      )}
    </Bloco>
  );
}
