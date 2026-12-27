import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, type TooltipContentProps, XAxis,
  YAxis,
} from "recharts";

import type { Mes } from "../../api/serie";
import { formatarMesCurto, formatarNumero } from "../../formatos";

export type Medida = "acidentes" | "mortos" | "feridos_graves";

type GraficoProps = { meses: Mes[]; campo: Medida; nome: string };

/** Com muitos meses, só janeiro e julho aparecem no eixo; com poucos, todos. */
function marcasDoEixo(meses: Mes[]): string[] {
  const todos = meses.map((m) => m.mes);
  if (todos.length <= 6) return todos;
  const passo = todos.length <= 12 ? 3 : 6;
  return todos.filter((mes) => (Number(mes.slice(5, 7)) - 1) % passo === 0);
}

export default function Grafico({ meses, campo, nome }: GraficoProps) {
  const marca = { r: 4, fill: "var(--serie)", stroke: "var(--painel)", strokeWidth: 2 };
  return (
    <figure className="grafico">
      <figcaption>{nome} por mês</figcaption>
      <ResponsiveContainer width="100%" height={200}>
        {/* O mesmo syncId faz os três gráficos apontarem o mesmo mês. */}
        <LineChart
          data={meses}
          syncId="evolucao"
          margin={{ top: 8, right: 16, bottom: 0, left: 0 }}
          title={`${nome} por mês`}
        >
          <CartesianGrid vertical={false} stroke="var(--linha)" />
          <XAxis
            dataKey="mes"
            ticks={marcasDoEixo(meses)}
            interval={0}
            tickFormatter={formatarMesCurto}
            tick={{ fill: "var(--suave)", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "var(--linha)" }}
            padding={{ left: 12, right: 12 }}
          />
          <YAxis
            domain={[0, "auto"]}
            niceTicks="snap125"
            allowDecimals={false}
            width={40}
            tickFormatter={formatarNumero}
            tick={{ fill: "var(--suave)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            content={(props) => <Dica {...props} nome={nome} />}
            cursor={{ stroke: "var(--suave)", strokeWidth: 1 }}
            isAnimationActive={false}
          />
          <Line
            dataKey={campo}
            name={nome}
            stroke="var(--serie)"
            strokeWidth={2}
            // Um mês sozinho não forma linha, então com poucos meses os pontos ficam visíveis.
            dot={meses.length <= 12 ? marca : false}
            activeDot={marca}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}

type DicaProps = TooltipContentProps & { nome: string };

function Dica({ active, payload, label, nome }: DicaProps) {
  const valor = payload?.[0]?.value;
  if (!active || typeof valor !== "number") return null;
  return (
    <div className="dica">
      <strong>{formatarNumero(valor)}</strong> {nome.toLowerCase()}
      <div className="suave">{formatarMesCurto(String(label))}</div>
    </div>
  );
}
