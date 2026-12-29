import { useMemo } from "react";
import { compareCategories, findRecurring } from "../../utils/cardBill/analysis.js";
import { formatMoney, formatMonthKey } from "../../utils/mobills/formatters.js";

const signed = (value) => `${value > 0 ? "+" : ""}${formatMoney(value)}`;

export default function BillComparison({ analyses, bill }) {
  const previous = analyses[analyses.indexOf(bill) - 1];
  const categories = useMemo(() => (previous ? compareCategories(bill, previous) : []), [bill, previous]);
  const recurring = useMemo(() => findRecurring(analyses, bill.month), [analyses, bill]);
  if (!previous) return null;
  const expensive = recurring.filter((item) => item.isMoreExpensive);

  return (
    <>
      <section className="panel">
        <div>
          <p className="eyebrow">Comparação</p>
          <h2 className="panel__title">{formatMonthKey(bill.month)} e {formatMonthKey(previous.month)}</h2>
          <p className="muted">Diferença no total de compras: {signed(bill.total - previous.total)}.</p>
        </div>
        <div className="mobills-ai-table">
          <table>
            <thead><tr><th>Categoria</th><th className="is-number">{formatMonthKey(previous.month)}</th><th className="is-number">{formatMonthKey(bill.month)}</th><th className="is-number">Diferença</th></tr></thead>
            <tbody>
              {categories.map((item) => (
                <tr key={item.category}><td>{item.category}</td><td className="is-number">{formatMoney(item.previousTotal)}</td><td className="is-number">{formatMoney(item.currentTotal)}</td><td className="is-number">{signed(item.difference)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {recurring.length ? (
        <section className="panel">
          <div>
            <p className="eyebrow">Recorrências</p>
            <h2 className="panel__title">Assinaturas e cobranças que se repetem</h2>
            <p className="muted">Cobranças desta fatura que também apareceram no mês anterior com valor parecido, além de assinaturas e seguros.</p>
          </div>
          {expensive.length ? (
            <div className="mobills-recurrences">
              <h3>Ficaram mais caras</h3>
              <div className="mobills-mini-table">
                {expensive.map((item) => <span key={item.key}>{item.merchant}: de {formatMoney(item.previousTotal)} para {formatMoney(item.total)}</span>)}
              </div>
            </div>
          ) : null}
          <div className="mobills-recurrences">
            <h3>Todas</h3>
            <div className="mobills-mini-table">
              {recurring.map((item) => <span key={item.key}>{item.merchant} ({item.category}): {formatMoney(item.total)}, em {item.bills} faturas</span>)}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
