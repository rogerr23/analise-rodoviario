import type { ReactNode } from "react";

/** A seta indica a direção junto com o sinal do número: a cor nunca é a única pista. */
export function Mudanca({ valor, children }: { valor: number; children: ReactNode }) {
  const direcao = valor > 0 ? "alta" : valor < 0 ? "queda" : "igual";
  const seta = { alta: "▲", queda: "▼", igual: "=" }[direcao];
  return (
    <span className="mudanca">
      <span className={`seta-${direcao}`} aria-hidden="true">
        {seta}
      </span>{" "}
      {children}
    </span>
  );
}
