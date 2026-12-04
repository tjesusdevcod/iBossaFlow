"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatBRL } from "@/lib/format";
import type { FunnelRow, MonthlyBilling } from "@/lib/metrics";

const INK = "#000000";
const GREY = "#9a9a9a";
const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

const tooltipStyle = {
  contentStyle: { border: `2px solid ${INK}`, borderRadius: 0, fontFamily: "Archivo, sans-serif" },
  cursor: { fill: "#ececec" },
};

export function FunnelChart({ data }: { data: FunnelRow[] }) {
  const rows = data.map((r) => ({ ...r, label: r.label.toLowerCase() }));
  return (
    <div className="mt-4 h-[340px]" role="img" aria-label="gráfico do funil de vendas">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 48, top: 8, bottom: 8 }}>
          <CartesianGrid horizontal={false} stroke="#d0d0d0" />
          <XAxis type="number" allowDecimals={false} stroke={INK} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="label" width={150} stroke={INK} tick={{ fontSize: 12 }} />
          <Tooltip
            {...tooltipStyle}
            formatter={(v, _n, item) => [`${v} negócios · ${formatBRL((item.payload as FunnelRow).value)}`, "fase"]}
          />
          <Bar dataKey="count" fill={INK} barSize={26} isAnimationActive={false}>
            <LabelList dataKey="count" position="right" style={{ fontWeight: 800, fontSize: 13 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BillingChart({ data }: { data: MonthlyBilling[] }) {
  return (
    <div className="mt-4 h-[340px]" role="img" aria-label="gráfico de faturamento mensal">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 8 }} barGap={4}>
          <CartesianGrid vertical={false} stroke="#d0d0d0" />
          <XAxis dataKey="label" stroke={INK} tick={{ fontSize: 12 }} />
          <YAxis stroke={INK} tick={{ fontSize: 12 }} tickFormatter={(v: number) => compact.format(v)} width={56} />
          <Tooltip {...tooltipStyle} formatter={(v, name) => [formatBRL(Number(v)), String(name)]} />
          <Legend iconType="square" wrapperStyle={{ fontSize: 13 }} />
          <Bar dataKey="faturado" name="faturado" fill={INK} isAnimationActive={false} />
          <Bar dataKey="recebido" name="recebido" fill={GREY} stroke={INK} strokeWidth={2} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
