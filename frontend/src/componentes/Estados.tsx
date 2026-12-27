/** Os três estados que todo bloco com dados precisa ter. */

export function Carregando({ texto = "Carregando…" }: { texto?: string }) {
  return (
    <p className="estado" role="status">
      {texto}
    </p>
  );
}

export function Vazio({ texto }: { texto: string }) {
  return <p className="estado">{texto}</p>;
}

type ErroProps = { erro: Error; tentarDeNovo: () => void; tentando?: boolean };

export function Erro({ erro, tentarDeNovo, tentando = false }: ErroProps) {
  return (
    <div className="estado estado-erro" role="alert">
      <p>{erro.message}</p>
      <button type="button" onClick={tentarDeNovo} disabled={tentando}>
        {tentando ? "Tentando…" : "Tentar de novo"}
      </button>
    </div>
  );
}
