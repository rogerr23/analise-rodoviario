import { useEffect, useState } from "react";

export type Tema = "claro" | "escuro";

/** O tema inicial é definido no index.html: o salvo pelo analista ou, sem ele, o do sistema. */
export function useTema() {
  const [tema, setTema] = useState<Tema>(() =>
    document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro",
  );

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
  }, [tema]);

  function alternar() {
    const novo = tema === "claro" ? "escuro" : "claro";
    setTema(novo);
    try {
      localStorage.setItem("tema", novo);
    } catch {
      // Sem armazenamento, a escolha vale só até fechar a página.
    }
  }

  return { tema, alternar };
}
