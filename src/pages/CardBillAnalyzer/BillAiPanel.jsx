import { useMemo } from "react";
import { AI_ANALYSES_PER_MONTH } from "../../routes/plans";
import { AI_STORAGE_KEY, buildBillAiInput, getContiguousBills, isOpenBill } from "../../utils/cardBill/aiData.js";
import { formatMonthKey } from "../../utils/mobills/formatters.js";
import AiAnalysisPanel from "../MobillsAnalyzer/AiAnalysisPanel";

const TEXTS = {
  description: `Separa os gastos únicos do dia a dia, sugere categorias mais claras e mostra onde dá para economizar. Conta a partir da fatura escolhida e deixa as compras parceladas em uma categoria própria. São até ${AI_ANALYSES_PER_MONTH} análises por mês, somadas às do analisador do Mobills.`,
  period: (value) => `Últimas ${value} faturas`,
  privacy: "O arquivo da fatura não é enviado.",
  saved: "As dicas ficam salvas só neste navegador, para mostrar o que mudou quando você enviar uma fatura mais nova.",
  emptyTitle: "Sem compras para analisar",
  empty: "Esta fatura não tem compras.",
};

export default function BillAiPanel({ analyses, bill, fileName }) {
  const bills = useMemo(() => getContiguousBills(analyses, bill.month), [analyses, bill]);
  const isOpen = isOpenBill(fileName);
  const { transactions, today } = useMemo(() => buildBillAiInput(bills, isOpen), [bills, isOpen]);
  const hasGap = analyses.some((item) => item.month < bills[0].month);

  return (
    <AiAnalysisPanel transactions={transactions} today={today} storageKey={AI_STORAGE_KEY} texts={TEXTS}>
      <p className="hint">Corrija as categorias antes de analisar: mudar uma categoria ou a fatura escolhida limpa o resultado.</p>
      {isOpen ? <p className="hint">A fatura de {formatMonthKey(bill.month)} parece ainda aberta e será tratada como mês em andamento.</p> : null}
      {hasGap ? <p className="hint">Falta uma fatura antes de {formatMonthKey(bills[0].month)}. A análise usa só as faturas a partir desse mês.</p> : null}
    </AiAnalysisPanel>
  );
}
