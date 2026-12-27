import { useState } from "react";

import type { PorValor } from "../../api/trecho";
import { formatarNumero } from "../../formatos";

const RESUMIDO = 5;

type BarrasProps = { titulo: string; itens: PorValor[]; todos?: boolean };

/** Barras em HTML: o número vem escrito, então nada depende só do desenho ou da cor. */
export function Barras({ titulo, itens, todos = false }: BarrasProps) {
  const [aberto, setAberto] = useState(todos);
  const maior = Math.max(...itens.map((i) => i.acidentes), 1);
  const largura = (n: number) => `${(100 * n) / maior}%`;

  return (
    <>
      <h4>{titulo}</h4>
      <ul className="barras">
        {(aberto ? itens : itens.slice(0, RESUMIDO)).map((i) => (
          <li key={i.valor}>
            <span>{i.valor}</span>
            <span>
              <strong>{formatarNumero(i.acidentes)}</strong>{" "}
              <span className="suave">
                ({formatarNumero(i.acidentes_graves)} {i.acidentes_graves === 1 ? "grave" : "graves"})
              </span>
            </span>
            <span className="barra" aria-hidden="true">
              <i className="chave-graves" style={{ width: largura(i.acidentes_graves) }} />
              <i
                className="chave-outros"
                style={{ width: largura(i.acidentes - i.acidentes_graves) }}
              />
            </span>
          </li>
        ))}
      </ul>
      {!todos && itens.length > RESUMIDO && (
        <button type="button" className="link" onClick={() => setAberto(!aberto)}>
          {aberto ? `Mostrar só ${RESUMIDO}` : `Mostrar todos (${itens.length})`}
        </button>
      )}
    </>
  );
}
