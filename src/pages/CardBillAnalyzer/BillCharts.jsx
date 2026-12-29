import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { rankMerchants, sumByCategory } from "../../utils/cardBill/analysis.js";
import { formatMoney, formatMonthKey, formatNumber, formatPercent } from "../../utils/mobills/formatters.js";

const AXIS = { stroke: "var(--text-secondary)", tickLine: false, axisLine: false };

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="mobills-tooltip"><strong>{label}</strong><span>{formatMoney(payload[0].value)}</span></div>;
}

function RankChart({ title, data, nameKey, color, children }) {
  return (
    <section className="panel mobills-chart-card">
      <h2 className="panel__title">{title}</h2>
      <ResponsiveContainer width="100%" height={Math.max(260, data.length * 36)}>
        <BarChart data={data} layout="vertical" margin={{ left: 16, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis {...AXIS} type="number" tickFormatter={formatNumber} />
          <YAxis {...AXIS} type="category" dataKey={nameKey} width={130} />
          <Tooltip cursor={{ fill: "var(--surface-hover)" }} content={<ChartTooltip />} />
          <Bar isAnimationActive={false} dataKey="total" fill={color} />
        </BarChart>
      </ResponsiveContainer>
      <div className="mobills-mini-table">{children}</div>
    </section>
  );
}

export default function BillCharts({ analyses, bill }) {
  const categories = useMemo(() => sumByCategory(bill.purchases), [bill]);
  const merchants = useMemo(() => rankMerchants(bill.purchases), [bill]);
  const months = analyses.map((item) => ({ label: formatMonthKey(item.month), total: item.total }));

  return (
    <section className="mobills-chart-grid">
      {months.length > 1 ? (
        <section className="panel mobills-chart-card">
          <h2 className="panel__title">Total de compras por fatura</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={months}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis {...AXIS} dataKey="label" />
              <YAxis {...AXIS} tickFormatter={formatNumber} width={72} />
              <Tooltip cursor={{ fill: "var(--surface-hover)" }} content={<ChartTooltip />} />
              <Bar isAnimationActive={false} dataKey="total" fill="var(--chart-1)" />
            </BarChart>
          </ResponsiveContainer>
        </section>
      ) : null}
      <RankChart title="Gastos por categoria" data={categories} nameKey="category" color="var(--chart-1)">
        {categories.map((item) => <span key={item.category}>{item.category}: {formatMoney(item.total)} ({formatPercent(item.percent)}, {formatNumber(item.count)})</span>)}
      </RankChart>
      <RankChart title="Onde você mais gastou" data={merchants} nameKey="merchant" color="var(--chart-7)">
        {merchants.map((item) => <span key={item.key}>{item.merchant}: {formatMoney(item.total)} em {formatNumber(item.count)} {item.count === 1 ? "compra" : "compras"}</span>)}
      </RankChart>
    </section>
  );
}
