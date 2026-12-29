import type { Comparacao, Totais } from "../../api/resumo";

/**
 * Responde se o mês piorou. Quantidade e gravidade podem ir para lados opostos,
 * então a frase traz as duas em vez de um único "piorou" ou "melhorou".
 * Só diz "mais" ou "menos" quando a diferença passa da oscilação normal (D16).
 */
export function resumirMes(
  { totais: antes, destaque }: Comparacao,
  agora: Totais,
  soGraves: boolean,
): string {
  if (antes.acidentes === 0 && agora.acidentes === 0) {
    return "Nenhum acidente nos dois meses comparados.";
  }
  const quantidade = agora.acidentes > antes.acidentes ? "mais" : "menos";
  // Com o filtro de graves, as duas contas são a mesma.
  if (soGraves) {
    return destaque.acidentes
      ? `Houve ${quantidade} acidentes graves.`
      : "Acidentes graves dentro da oscilação normal.";
  }
  const gravidade = agora.acidentes_graves > antes.acidentes_graves ? "mais" : "menos";
  if (destaque.acidentes && destaque.acidentes_graves) {
    return quantidade === gravidade
      ? `Houve ${quantidade} acidentes, no total e entre os graves.`
      : `Houve ${quantidade} acidentes, mas ${gravidade} acidentes graves.`;
  }
  if (destaque.acidentes) {
    return `Houve ${quantidade} acidentes. Os graves ficaram dentro da oscilação normal.`;
  }
  if (destaque.acidentes_graves) {
    return `Houve ${gravidade} acidentes graves. O total ficou dentro da oscilação normal.`;
  }
  return "Dentro da oscilação normal, no total e entre os graves.";
}
