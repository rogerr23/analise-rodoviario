import type { DadosDoPonto } from "../../api/mapa";
import { formatarData, formatarNumero } from "../../formatos";

const QUANTOS = 4;

function linha(texto: string, classe = ""): HTMLElement {
  const p = document.createElement("p");
  p.textContent = texto; // texto puro: um valor do banco nunca vira HTML
  p.className = classe;
  return p;
}

function plural(n: number, um: string, varios: string): string {
  return `${formatarNumero(n)} ${n === 1 ? um : varios}`;
}

/** Vários acidentes podem ter exatamente a mesma coordenada; o balão lista os primeiros. */
export function montarBalao(acidentes: DadosDoPonto[]): HTMLElement {
  const caixa = document.createElement("div");
  caixa.className = "balao";
  if (acidentes.length > 1) {
    caixa.append(linha(`${acidentes.length} acidentes neste ponto`, "balao-titulo"));
  }
  for (const a of acidentes.slice(0, QUANTOS)) {
    const item = document.createElement("div");
    const rodovia = a.br === 0 ? "Rodovia não identificada" : `BR-${String(a.br).padStart(3, "0")}`;
    const km = a.km.toLocaleString("pt-BR");
    item.append(
      linha(`${rodovia}, km ${km} · ${formatarData(a.data)}`, "balao-titulo"),
      linha(a.tipo_acidente ?? "Tipo não informado"),
      linha(
        `${plural(a.mortos, "morto", "mortos")}, ` +
          plural(a.feridos_graves, "ferido grave", "feridos graves"),
      ),
    );
    if (a.local_suspeito) {
      item.append(linha("Local suspeito: a rodovia, o km e a coordenada não combinam.", "aviso"));
    }
    caixa.append(item);
  }
  if (acidentes.length > QUANTOS) {
    caixa.append(linha(`E mais ${acidentes.length - QUANTOS}.`, "suave"));
  }
  return caixa;
}
