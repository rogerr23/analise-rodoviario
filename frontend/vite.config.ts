import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // A tela chama /api e o Vite repassa à API. Para o navegador é tudo o mesmo endereço.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        rewrite: (caminho) => caminho.replace(/^\/api/, ""),
      },
    },
  },
});
