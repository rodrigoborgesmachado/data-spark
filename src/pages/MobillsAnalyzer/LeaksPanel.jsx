import { useMemo } from "react";
import { findLeaks } from "../../utils/mobills/aiAnalysis.js";
import { formatDate, formatMoney, formatNumber } from "../../utils/mobills/formatters.js";
import { cleanMerchant } from "../../utils/mobills/places.js";

export default function LeaksPanel({ transactions }) {
  const leaks = useMemo(() => findLeaks(transactions), [transactions]);
  if (!leaks.small.count && !leaks.increases.length && !leaks.frequent.length && !leaks.refused.length) return null;

  return (
    <section className="panel">
      <div className="panel__head">
        <div>
          <p className="eyebrow">Vazamentos</p>
          <h2 className="panel__title">Gastos que passam despercebidos</h2>
          <p className="muted">Calculado no seu navegador, com os filtros da página.</p>
        </div>
      </div>
      {leaks.small.count ? (
        <p className="mobills-summary-text">
          Você fez {formatNumber(leaks.small.count)} compras de até {formatMoney(leaks.small.limit)}, que somam {formatMoney(leaks.small.total)}: cerca de {formatMoney(leaks.small.monthly)} por mês.
        </p>
      ) : null}
      {leaks.increases.length ? (
        <div className="mobills-recurrences">
          <h3>Cobranças que ficaram mais caras</h3>
          <div className="mobills-mini-table">
            {leaks.increases.map((item) => (
              <span key={item.key}>{item.description}: de {formatMoney(item.firstValue)} para {formatMoney(item.lastValue)}, cerca de {formatMoney(item.yearly)} a mais por ano</span>
            ))}
          </div>
        </div>
      ) : null}
      {leaks.frequent.length ? (
        <div className="mobills-recurrences">
          <h3>Onde você mais compra</h3>
          <div className="mobills-mini-table">
            {leaks.frequent.map((item) => (
              <span key={item.key}>{item.name}: {formatNumber(item.count)} vezes, {formatMoney(item.total)} no total ({formatMoney(item.total / item.count)} por vez)</span>
            ))}
          </div>
        </div>
      ) : null}
      {leaks.refused.length ? (
        <div className="mobills-recurrences">
          <h3>Compras que parecem recusadas</h3>
          <p className="hint">A descrição fala em senha ou código incorreto, mas elas contam como gasto. Confira na fatura se foram mesmo cobradas.</p>
          <div className="mobills-mini-table">
            {leaks.refused.map((item) => <span key={item.id}>{formatDate(item.date)}: {cleanMerchant(item.description)}, {formatMoney(item.expenseAmount)}</span>)}
          </div>
        </div>
      ) : null}
    </section>
  );
}
