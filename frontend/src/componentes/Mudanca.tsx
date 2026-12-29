import type { ReactNode } from "react";

type MudancaProps = { valor: number; destaque: boolean; children: ReactNode };

/**
 * A seta indica a direção junto com o sinal do número: a cor nunca é a única pista.
 * Sem destaque, a diferença está dentro da oscilação normal (D16) e a seta é neutra.
 */
export function Mudanca({ valor, destaque, children }: MudancaProps) {
  const direcao = !destaque ? "neutra" : valor > 0 ? "alta" : "queda";
  const seta = { alta: "▲", queda: "▼", neutra: "↔" }[direcao];
  return (
    <span className="mudanca">
      <span className={`seta-${direcao}`} aria-hidden="true">
        {seta}
      </span>{" "}
      {children}
      {!destaque && <span className="so-leitor"> (dentro da oscilação normal)</span>}
    </span>
  );
}

/** Explica a seta neutra onde não cabe o texto ao lado de cada número. */
export function LegendaOscilacao() {
  return (
    <p className="suave">
      <span className="seta-neutra" aria-hidden="true">
        ↔
      </span>{" "}
      Dentro da oscilação normal: a diferença é pequena e pode ser só acaso.
    </p>
  );
}
