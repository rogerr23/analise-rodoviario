import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App";
import { ErroApi } from "./api/cliente";
import "./estilos.css";

const consultas = new QueryClient({
  defaultOptions: {
    queries: {
      // Os dados só mudam quando alguém roda a carga; não há por que buscar de novo a toda hora.
      staleTime: Infinity,
      refetchOnWindowFocus: false,
      // Se a API respondeu com um erro claro, repetir o pedido daria a mesma resposta.
      retry: (tentativas, erro) => !(erro instanceof ErroApi && erro.respondeu) && tentativas < 1,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={consultas}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
