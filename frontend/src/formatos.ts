/** Datas chegam como AAAA-MM-DD e são lidas como texto: `Date` poderia mudar o dia pelo fuso. */

const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

function partes(data: string) {
  const ano = data.slice(0, 4);
  const mes = MESES[Number(data.slice(5, 7)) - 1] ?? "";
  return { ano, mes, abreviado: mes.slice(0, 3) };
}

/** 2026-11-30 vira 30/11/2026. */
export function formatarData(data: string): string {
  return data.split("-").reverse().join("/");
}

/** 2026-11-01 vira nov/2026. */
export function formatarMesCurto(data: string): string {
  const { ano, abreviado } = partes(data);
  return `${abreviado}/${ano}`;
}

/** "novembro de 2026", "jun a nov de 2026" ou "dez de 2025 a nov de 2026". */
export function formatarPeriodo(inicio: string, fim: string): string {
  const [a, b] = [partes(inicio), partes(fim)];
  if (a.ano !== b.ano) return `${a.abreviado} de ${a.ano} a ${b.abreviado} de ${b.ano}`;
  if (a.mes !== b.mes) return `${a.abreviado} a ${b.abreviado} de ${b.ano}`;
  return `${b.mes} de ${b.ano}`;
}

/** Um período da tela, em AAAA-MM, ou todo o período do banco. */
export function formatarMeses(periodo: { inicio: string; fim: string }): string {
  return formatarPeriodo(periodo.inicio, periodo.fim);
}

export function formatarNumero(numero: number): string {
  return numero.toLocaleString("pt-BR");
}

/** Sempre com uma casa: 20,0%. */
export function formatarPercentual(numero: number): string {
  return `${numero.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

/** Com sinal: +13, −8 ou 0. */
export function formatarDiferenca(numero: number): string {
  return numero.toLocaleString("pt-BR", { signDisplay: "exceptZero" });
}

export function formatarTrecho(br: number, kmInicial: number, kmFinal: number): string {
  return `BR-${String(br).padStart(3, "0")}, km ${kmInicial} a ${kmFinal}`;
}

/** Com números pequenos, a porcentagem exagera: de 2 para 3 mortes seria +50%. */
export const MINIMO_PARA_PORCENTAGEM = 30;
