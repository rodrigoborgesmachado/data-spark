import { aggregateByCategory, detectRecurrences, getExpenses, getTopExpenses, getTransactionPeriod } from "./analytics.js";
import { getMonthKey } from "./formatters.js";

export const AI_PERIODS = [3, 6, 12];
const MAX_NAME = 80;

const round = (value) => Math.round(value * 100) / 100;
const sum = (items) => items.reduce((total, item) => total + item.expenseAmount, 0);
const shortName = (value) => String(value || "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME) || "Sem informação";

function monthKeys(start, end) {
  const keys = [];
  for (let date = new Date(start.getFullYear(), start.getMonth(), 1); date <= end; date = new Date(date.getFullYear(), date.getMonth() + 1, 1)) {
    keys.push(getMonthKey(date));
  }
  return keys;
}

export function buildAiAnalysis(transactions, months, today = new Date()) {
  if (!AI_PERIODS.includes(months)) throw new Error("Escolha 3, 6 ou 12 meses.");

  const past = getExpenses(transactions).filter((item) => item.date <= today);
  const period = getTransactionPeriod(past);
  if (!period.end) return null;

  const windowStart = new Date(period.end.getFullYear(), period.end.getMonth() - months + 1, 1);
  const expenses = past.filter((item) => item.date >= windowStart);
  const start = getTransactionPeriod(expenses).start;
  const keys = monthKeys(start, period.end);
  const currentMonth = getMonthKey(today);
  const partialMonth = keys.at(-1) === currentMonth ? currentMonth : "";
  const complete = keys.length > 1 ? keys.filter((key) => key !== partialMonth) : keys;
  const recentCount = complete.length >= 6 ? 3 : 1;
  const recent = complete.slice(-recentCount);
  const previous = complete.slice(0, -recentCount);

  const average = (items, monthList) => {
    const included = new Set(monthList);
    return round(sum(items.filter((item) => included.has(getMonthKey(item.date)))) / monthList.length);
  };

  return {
    meses: months,
    mensal: keys.map((mes) => ({
      mes,
      total: round(sum(expenses.filter((item) => getMonthKey(item.date) === mes))),
      parcial: mes === partialMonth,
    })),
    categorias: aggregateByCategory(expenses, "12").map(({ category, total }, index) => {
      const items = expenses.filter((item) => (item.category || "Sem informacao") === category);
      return {
        id: `c${index + 1}`,
        nome: shortName(category),
        total: round(total),
        mediaMensal: average(items, complete),
        mediaRecente: average(items, recent),
        mediaAnterior: previous.length ? average(items, previous) : null,
      };
    }),
    recorrencias: detectRecurrences(expenses).map((item, index) => ({
      id: `r${index + 1}`,
      nome: shortName(item.description),
      mediaMensal: round((item.average * item.count) / item.months),
      meses: item.months,
    })),
    maioresGastos: getTopExpenses(expenses, 8).map((item, index) => ({
      id: `g${index + 1}`,
      nome: shortName(item.description),
      categoria: shortName(item.category),
      mes: getMonthKey(item.date),
      valor: round(item.expenseAmount),
    })),
  };
}

export function findAiItem(data, id) {
  return [...data.categorias, ...data.recorrencias, ...data.maioresGastos].find((item) => item.id === id);
}
