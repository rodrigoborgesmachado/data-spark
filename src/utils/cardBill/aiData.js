import { addMonths } from "./analysis.js";

export const AI_STORAGE_KEY = "dataSpark.cardBills.ai.v1";
export const INSTALLMENTS_CATEGORY = "Compras parceladas";
const CLOSING_DAYS = 7;

/** Faturas seguidas que terminam na fatura escolhida. Um mês sem fatura contaria como gasto zero. */
export function getContiguousBills(analyses, month) {
  const byMonth = new Map(analyses.map((item) => [item.month, item]));
  const bills = [];
  for (let key = month; byMonth.has(key); key = addMonths(key, -1)) bills.unshift(byMonth.get(key));
  return bills;
}

export function isOpenBill(fileName, today = new Date()) {
  const match = String(fileName ?? "").match(/(20\d{2})-(\d{2})-(\d{2})/);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  return today < new Date(year, month - 1, day - CLOSING_DAYS);
}

/** Converte as faturas para o formato do diagnóstico, com cada compra no mês de vencimento. */
export function buildBillAiInput(bills, isOpen) {
  const toDate = (month) => new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1);
  const last = bills.at(-1).month;
  return {
    today: toDate(isOpen ? last : addMonths(last, 1)),
    transactions: bills.flatMap((bill) => bill.purchases.map((item) => ({
      id: item.id,
      date: toDate(bill.month),
      type: "expense",
      expenseAmount: item.amount,
      absoluteValue: item.amount,
      category: item.installment ? INSTALLMENTS_CATEGORY : item.category,
      description: item.merchant,
      isInstallment: Boolean(item.installment),
    }))),
  };
}
