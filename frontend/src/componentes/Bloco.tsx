import { type ReactNode, useId } from "react";

type BlocoProps = {
  titulo: string;
  /** Cada bloco mostra o período que usa (D15). */
  periodo?: string;
  className?: string;
  children: ReactNode;
};

export function Bloco({ titulo, periodo, className = "", children }: BlocoProps) {
  const id = useId();
  return (
    <section className={`bloco ${className}`} aria-labelledby={id}>
      <div className="bloco-topo">
        <h2 id={id}>{titulo}</h2>
        {periodo && <span className="suave">{periodo}</span>}
      </div>
      {children}
    </section>
  );
}
