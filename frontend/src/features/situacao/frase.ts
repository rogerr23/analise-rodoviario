import type { Totais } from "../../api/resumo";

function comparar(antes: number, agora: number): "mais" | "menos" | "o mesmo número de" {
  if (agora === antes) return "o mesmo número de";
  return agora > antes ? "mais" : "menos";
}

/**
 * Responde se o mês piorou. Quantidade e gravidade podem ir para lados opostos,
 * então a frase traz as duas em vez de um único "piorou" ou "melhorou".
 */
export function resumirMes(antes: Totais, agora: Totais): string {
  const quantidade = comparar(antes.acidentes, agora.acidentes);
  const gravidade = comparar(antes.acidentes_graves, agora.acidentes_graves);
  if (quantidade === gravidade) return `Houve ${quantidade} acidentes, no total e entre os graves.`;
  const opostos = quantidade !== "o mesmo número de" && gravidade !== "o mesmo número de";
  return `Houve ${quantidade} acidentes${opostos ? ", mas" : " e"} ${gravidade} acidentes graves.`;
}
