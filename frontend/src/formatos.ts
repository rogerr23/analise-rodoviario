/** Troca AAAA-MM-DD por DD/MM/AAAA sem usar `Date`, que poderia mudar o dia pelo fuso. */
export function formatarData(data: string): string {
  return data.split("-").reverse().join("/");
}
