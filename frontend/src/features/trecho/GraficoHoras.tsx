import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, type TooltipContentProps, XAxis,
  YAxis,
} from "recharts";

import type { PorHora } from "../../api/trecho";
import { formatarNumero } from "../../formatos";

export default function GraficoHoras({ horas }: { horas: PorHora[] }) {
  const dados = horas.map((h) => ({ ...h, outros: h.acidentes - h.acidentes_graves }));
  const texto = { fill: "var(--suave)", fontSize: 12 };
  return (
    <>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart
          data={dados}
          barCategoryGap={2}
          margin={{ top: 6, right: 10, bottom: 0, left: 0 }}
          title="Acidentes por hora do dia"
        >
          <CartesianGrid vertical={false} stroke="var(--linha)" />
          <XAxis
            dataKey="hora"
            ticks={[0, 6, 12, 18, 23]}
            interval={0}
            tickFormatter={(h) => `${h}h`}
            tick={texto}
            tickLine={false}
            axisLine={{ stroke: "var(--linha)" }}
          />
          <YAxis
            allowDecimals={false}
            width={32}
            niceTicks="snap125"
            tick={texto}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            content={(props) => <Dica {...props} />}
            cursor={{ fill: "var(--linha)", opacity: 0.4 }}
            isAnimationActive={false}
          />
          <Bar
            dataKey="acidentes_graves"
            stackId="hora"
            fill="var(--grave)"
            isAnimationActive={false}
          />
          <Bar dataKey="outros" stackId="hora" fill="var(--outros)" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
      <details>
        <summary>Ver as horas em tabela</summary>
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Hora</th>
              <th scope="col">Acidentes</th>
              <th scope="col">Graves</th>
            </tr>
          </thead>
          <tbody>
            {horas.map((h) => (
              <tr key={h.hora}>
                <th scope="row">{h.hora}h</th>
                <td>{formatarNumero(h.acidentes)}</td>
                <td>{formatarNumero(h.acidentes_graves)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

function Dica({ active, payload }: TooltipContentProps) {
  const hora = payload?.[0]?.payload as PorHora | undefined;
  if (!active || !hora) return null;
  return (
    <div className="dica">
      <strong>{formatarNumero(hora.acidentes)}</strong> acidentes
      <div>
        <strong>{formatarNumero(hora.acidentes_graves)}</strong> graves
      </div>
      <div className="suave">
        Das {hora.hora}h às {hora.hora}h59
      </div>
    </div>
  );
}
