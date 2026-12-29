import { useMemo } from "react";
import { addMonths, findChargesToCheck, forecastInstallments, sumAmounts } from "../../utils/cardBill/analysis.js";
import { formatDate, formatMoney, formatMonthKey, formatNumber } from "../../utils/mobills/formatters.js";

export default function BillSummary({ analyses, bill }) {
  const forecast = useMemo(() => forecastInstallments(analyses, bill.month), [analyses, bill]);
  const { equal, similar } = useMemo(() => findChargesToCheck(bill), [bill]);
  const cards = [
    ["Total de compras", formatMoney(bill.total)],
    ["Quantidade de compras", formatNumber(bill.purchases.length)],
    ["Parcelas nesta fatura", formatMoney(bill.installmentsTotal)],
    ["Já comprometido na próxima", formatMoney(forecast.find((item) => item.month === addMonths(bill.month, 1))?.total ?? 0)],
    ["Pagamentos", formatMoney(bill.payments)],
    ["Estornos e descontos", formatMoney(bill.refunds + bill.discounts)],
  ];

  return (
    <>
      <section className="panel">
        <div>
          <p className="eyebrow">Fatura de {formatMonthKey(bill.month)}</p>
          <h2 className="panel__title">Resumo</h2>
          <p className="muted">Pagamentos, estornos e descontos não entram no total de compras.</p>
        </div>
        <div className="stats-grid mobills-metrics">
          {cards.map(([label, value]) => (
            <div className="stat-card" key={label}>
              <div className="stat-card__value mobills-stat-small">{value}</div>
              <div className="stat-card__label">{label}</div>
            </div>
          ))}
        </div>
        {bill.anticipated.length ? <p className="mobills-summary-text">Esta fatura parece ter {formatNumber(bill.anticipated.length)} parcelas antecipadas, que somam {formatMoney(sumAmounts(bill.anticipated))}. Elas aumentam o total deste mês e não entram na previsão.</p> : null}
      </section>

      <section className="panel">
        <div>
          <p className="eyebrow">Parcelas</p>
          <h2 className="panel__title">O que já está comprometido</h2>
          <p className="muted">Parcelas das compras desta fatura que ainda vão vencer.</p>
        </div>
        {forecast.length ? (
          <div className="mobills-details">
            {forecast.map((month) => (
              <details key={month.month}>
                <summary>{formatMonthKey(month.month)}: <strong>{formatMoney(month.total)}</strong></summary>
                <ul>{month.items.map((item, index) => <li key={index}>{item.merchant}, parcela {item.number} de {item.total}{item.count > 1 ? ` (${item.count} compras)` : ""}: {formatMoney(item.amount)}</li>)}</ul>
              </details>
            ))}
          </div>
        ) : <p className="muted">Nenhuma parcela para os próximos meses.</p>}
      </section>

      {equal.length || similar.length ? (
        <section className="panel">
          <div>
            <p className="eyebrow">Para conferir</p>
            <h2 className="panel__title">Cobranças iguais ou parecidas</h2>
            <p className="muted">Podem ser compras legítimas. Nada foi removido do total.</p>
          </div>
          <div className="mobills-mini-table">
            {equal.map((items) => <span key={items[0].id}>{items[0].merchant}: {formatNumber(items.length)} cobranças de {formatMoney(items[0].amount)} em {formatDate(items[0].date)}</span>)}
            {similar.map(([first, second]) => <span key={first.id}>{first.merchant === second.merchant ? first.merchant : `${first.merchant} e ${second.merchant}`}: {formatMoney(first.amount)} em {formatDate(first.date)} e em {formatDate(second.date)}</span>)}
          </div>
        </section>
      ) : null}
    </>
  );
}
