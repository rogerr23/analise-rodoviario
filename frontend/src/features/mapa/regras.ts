/** O que o mapa e a legenda precisam ter igual. */

export type Modo = "pontos" | "calor";

/** Percentual de graves que separa as cores dos grupos. A média do RJ é perto de 20%. */
export const FAIXAS_GRAVES = [20, 30] as const;
/** Abaixo disto o percentual de um grupo oscila demais, como no ranking (D7). */
export const MINIMO_PERCENTUAL = 30;
