/** Único lugar que fala com a API. */

export class ErroApi extends Error {
  /** `respondeu` separa um erro explicado pela API de uma falha para chegar até ela. */
  constructor(
    mensagem: string,
    readonly respondeu: boolean,
  ) {
    super(mensagem);
  }
}

const SEM_CONEXAO = "Não foi possível falar com a API. Confira se ela está ligada.";

type CorpoDeErro = { detail?: string; campos?: { campo: string; mensagem: string }[] };

export async function buscar<T>(rota: string, sinal?: AbortSignal): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(`/api${rota}`, { signal: sinal });
  } catch (erro) {
    if (sinal?.aborted) throw erro; // pedido cancelado pela própria tela
    throw new ErroApi(SEM_CONEXAO, false);
  }

  // Com a API desligada, quem responde é o Vite, e sem JSON.
  const ehJson = resposta.headers.get("content-type")?.includes("json") ?? false;
  if (!ehJson) throw new ErroApi(SEM_CONEXAO, false);

  const corpo: unknown = await resposta.json();
  if (!resposta.ok) {
    const { detail, campos } = corpo as CorpoDeErro;
    const mensagens = campos?.map((c) => c.mensagem).join(" ");
    throw new ErroApi(mensagens || detail || "A API não conseguiu responder.", true);
  }
  return corpo as T;
}
