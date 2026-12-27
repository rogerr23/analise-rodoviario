/** Os filtros da tela e como eles viram parâmetros da API. */

/** Meses inteiros, no formato AAAA-MM: a comparação usa sempre os mesmos meses. */
export type Periodo = { inicio: string; fim: string };

export type Filtros = {
  br: number | null;
  /** Nulo é todo o período do banco. */
  periodo: Periodo | null;
  soGraves: boolean;
  noite: boolean;
  pedestre: boolean;
  moto: boolean;
  ocultarSuspeitos: boolean;
};

export const SEM_FILTROS: Filtros = {
  br: null,
  periodo: null,
  soGraves: false,
  noite: false,
  pedestre: false,
  moto: false,
  ocultarSuspeitos: false,
};

export function contarAtivos(filtros: Filtros): number {
  return Object.values(filtros).filter((valor) => valor !== null && valor !== false).length;
}

function ultimoDia(mes: string): string {
  const [ano, numero] = mes.split("-").map(Number) as [number, number];
  // O dia 0 do mês seguinte é o último deste mês.
  return `${mes}-${new Date(Date.UTC(ano, numero, 0)).getUTCDate()}`;
}

/** Tudo menos as datas. É o que a situação atual e a tendência recebem (D15). */
export function parametrosSemData(filtros: Filtros): URLSearchParams {
  const parametros = new URLSearchParams();
  if (filtros.br !== null) parametros.set("br", String(filtros.br));
  if (filtros.soGraves) parametros.set("grave", "true");
  if (filtros.noite) parametros.set("fase_dia", "Plena Noite");
  if (filtros.pedestre) parametros.set("tipo_acidente", "Atropelamento de Pedestre");
  if (filtros.moto) parametros.set("moto", "true");
  if (filtros.ocultarSuspeitos) parametros.set("ocultar_suspeitos", "true");
  return parametros;
}

export function parametrosComData(filtros: Filtros): URLSearchParams {
  const parametros = parametrosSemData(filtros);
  if (filtros.periodo) {
    parametros.set("data_inicio", `${filtros.periodo.inicio}-01`);
    parametros.set("data_fim", ultimoDia(filtros.periodo.fim));
  }
  return parametros;
}

/** Todos os meses com dados, do mais antigo ao mais recente. */
export function listarMeses(dataInicio: string, dataFim: string): string[] {
  const numero = (data: string) => Number(data.slice(0, 4)) * 12 + Number(data.slice(5, 7)) - 1;
  const [primeiro, ultimo] = [numero(dataInicio), numero(dataFim)];
  return Array.from({ length: ultimo - primeiro + 1 }, (_, i) => {
    const n = primeiro + i;
    return `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}`;
  });
}
