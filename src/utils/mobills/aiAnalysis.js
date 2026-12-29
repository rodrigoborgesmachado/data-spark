import { aggregateByCategory, detectRecurrences, getExpenses, getTopExpenses, getTransactionPeriod } from "./analytics.js";
import { getMonthKey, normalizeText } from "./formatters.js";
import { cleanMerchant, isRefused, placeKey } from "./places.js";

export const AI_PERIODS = [3, 6, 12];
export const SPENDING_TYPES = {
  pontual: "Gasto único",
  fixo: "Fixo",
  essencial: "Essencial",
  escolha: "Escolha",
};
const VARIABLE_CATEGORIES = /mercado|feira|acougue|restaurante|lanche|pizza|hamburg|burger|\bbar\b|churrasc|delivery|ifood|padaria|cafe|sorvet|chocolate|doce|transporte|combustivel|pedagio|estacionamento|uber/;
const SMALL_PURCHASE = 30;
const LIMITS = { categories: 80, recurrences: 20, places: 40, largest: 25 };

const round = (value) => Math.round(value * 100) / 100;
const sum = (items) => items.reduce((total, item) => total + item.expenseAmount, 0);
const shortName = (value, max = 80) => String(value || "").replace(/\s+/g, " ").trim().slice(0, max) || "Sem informação";
const categoryOf = (item) => item.category || "Sem informacao";

function groupBy(items, selector) {
  const groups = new Map();
  items.forEach((item) => {
    const key = selector(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });
  return groups;
}

function monthKeys(start, end) {
  const keys = [];
  for (let date = new Date(start.getFullYear(), start.getMonth(), 1); date <= end; date = new Date(date.getFullYear(), date.getMonth() + 1, 1)) {
    keys.push(getMonthKey(date));
  }
  return keys;
}

function monthlyAverage(items, months) {
  if (!months.length) return 0;
  const included = new Set(months);
  return round(sum(items.filter((item) => included.has(getMonthKey(item.date)))) / months.length);
}

export function getPeriod(transactions, months, today = new Date()) {
  const past = getExpenses(transactions).filter((item) => item.date <= today);
  const { end } = getTransactionPeriod(past);
  if (!end) return null;

  const windowStart = new Date(end.getFullYear(), end.getMonth() - months + 1, 1);
  const expenses = past.filter((item) => item.date >= windowStart);
  const keys = monthKeys(getTransactionPeriod(expenses).start, end);
  const partialMonth = keys.at(-1) === getMonthKey(today) ? keys.at(-1) : "";
  const complete = keys.length > 1 ? keys.filter((key) => key !== partialMonth) : keys;
  return { expenses, keys, partialMonth, complete };
}

export function summarizePlaces(expenses, complete) {
  return [...groupBy(expenses, (item) => placeKey(item.description))]
    .map(([key, items]) => ({
      key,
      name: cleanMerchant(items[0].description),
      categories: [...groupBy(items, categoryOf)].sort((a, b) => b[1].length - a[1].length).map(([category]) => category),
      total: round(sum(items)),
      monthly: monthlyAverage(items, complete),
      count: items.length,
    }))
    .sort((a, b) => b.total - a.total);
}

/** Dados enviados à IA (payload) e a ligação de cada ID com a planilha, que fica só no navegador (refs). */
export function buildAiAnalysis(transactions, months, { today = new Date(), omitted = new Set() } = {}) {
  if (!AI_PERIODS.includes(months)) throw new Error("Escolha 3, 6 ou 12 meses.");

  const period = getPeriod(transactions, months, today);
  if (!period) return null;

  const { expenses, keys, partialMonth, complete } = period;
  const recentCount = complete.length >= 6 ? 3 : 1;
  const recent = complete.slice(-recentCount);
  const previous = complete.slice(0, -recentCount);
  const loose = expenses.filter((item) => !item.isInstallment);
  const refs = {};
  const register = (prefix, items, toRef) => items.map((item, index) => {
    const id = `${prefix}${index + 1}`;
    refs[id] = toRef(item);
    return [id, item];
  });

  const categories = register("c", aggregateByCategory(expenses, LIMITS.categories), (item) => ({ kind: "category", key: item.category, name: shortName(item.category) }));
  const recurrences = register(
    "r",
    detectRecurrences(loose, 50)
      .filter((item) => !omitted.has(item.key) && item.lastMonth >= (complete.at(-2) ?? complete[0]))
      .slice(0, LIMITS.recurrences),
    (item) => ({ kind: "place", key: item.key, name: shortName(item.description) }),
  );
  const places = register(
    "l",
    summarizePlaces(loose, complete).filter((item) => !omitted.has(item.key) && item.count >= 2).slice(0, LIMITS.places),
    (item) => ({ kind: "place", key: item.key, name: shortName(item.name) }),
  );
  const activeMonths = new Map([...groupBy(expenses, (item) => placeKey(item.description))].map(([key, items]) => [key, new Set(items.map((item) => getMonthKey(item.date))).size]));
  const largest = register(
    "g",
    getTopExpenses(expenses.filter((item) => !omitted.has(placeKey(item.description)) && activeMonths.get(placeKey(item.description)) < 4), LIMITS.largest),
    (item) => ({ kind: "expense", key: placeKey(item.description), expenseId: item.id, name: shortName(cleanMerchant(item.description)) }),
  );
  const byCategory = groupBy(expenses, categoryOf);

  return {
    refs,
    payload: {
      meses: months,
      mensal: keys.map((mes) => ({
        mes,
        total: round(sum(expenses.filter((item) => getMonthKey(item.date) === mes))),
        parcial: mes === partialMonth,
      })),
      categorias: categories.map(([id, { category, total, count }]) => {
        const items = byCategory.get(category);
        return {
          id,
          nome: refs[id].name,
          total: round(total),
          mediaMensal: monthlyAverage(items, complete),
          mediaRecente: monthlyAverage(items, recent),
          mediaAnterior: previous.length ? monthlyAverage(items, previous) : null,
          lancamentos: count,
          mesesComGasto: new Set(items.map((item) => getMonthKey(item.date))).size,
        };
      }),
      recorrencias: recurrences.map(([id, item]) => ({
        id,
        nome: refs[id].name,
        mediaMensal: round(item.monthly),
        meses: item.months,
        primeiroValor: round(item.firstValue),
        ultimoValor: round(item.lastValue),
      })),
      lugares: places.map(([id, item]) => ({
        id,
        nome: refs[id].name,
        categorias: shortName(item.categories.join(", "), 200),
        total: item.total,
        mediaMensal: item.monthly,
        lancamentos: item.count,
      })),
      maioresGastos: largest.map(([id, item]) => ({
        id,
        nome: refs[id].name,
        categoria: shortName(item.category),
        mes: getMonthKey(item.date),
        valor: round(item.expenseAmount),
      })),
    },
  };
}

/** Refaz o período na organização sugerida. Todos os valores saem da planilha, não da IA. */
export function reorganize(transactions, months, analysis, refs, overrides = {}, today = new Date()) {
  const { expenses, complete } = getPeriod(transactions, months, today);
  const groups = new Map(Object.entries(analysis.grupos).map(([id, group]) => [refs[id].key, group]));
  const moved = new Map(analysis.mover.map((item) => [refs[item.id].key, item.novaCategoria]));
  const single = new Set(analysis.pontuais.map((id) => refs[id].expenseId));

  const rows = expenses.map((item) => {
    const category = categoryOf(item);
    const group = groups.get(category);
    return {
      item,
      type: single.has(item.id) ? "pontual" : overrides[category] ?? group?.tipo ?? "essencial",
      category: (item.isInstallment ? undefined : moved.get(placeKey(item.description))) ?? group?.novaCategoria ?? category,
      original: category,
    };
  });
  const summarize = (list) => ({
    total: round(sum(list.map((row) => row.item))),
    monthly: monthlyAverage(list.map((row) => row.item), complete),
    count: list.length,
  });
  const daily = rows.filter((row) => row.type !== "pontual");

  return {
    total: round(sum(expenses)),
    daily: summarize(daily),
    types: Object.keys(SPENDING_TYPES).map((type) => ({ type, ...summarize(rows.filter((row) => row.type === type)) })),
    categories: [...groupBy(daily, (row) => row.category)]
      .map(([name, list]) => ({
        name,
        ...summarize(list),
        types: Object.keys(SPENDING_TYPES).filter((type) => list.some((row) => row.type === type)),
        originals: [...groupBy(list, (row) => row.original).keys()],
      }))
      .sort((a, b) => b.total - a.total),
    moves: analysis.mover
      .map((move) => {
        const list = rows.filter((row) => row.type !== "pontual" && !row.item.isInstallment && placeKey(row.item.description) === refs[move.id].key && groups.get(row.original)?.novaCategoria !== move.novaCategoria);
        return { ...move, name: refs[move.id].name, from: [...groupBy(list, (row) => row.original).keys()], count: list.length };
      })
      .filter((move) => move.count > 0),
    originals: [...groupBy(rows, (row) => row.original)]
      .map(([name, list]) => ({ name, total: round(sum(list.map((row) => row.item))), type: overrides[name] ?? groups.get(name)?.tipo ?? "essencial" }))
      .sort((a, b) => b.total - a.total),
  };
}

export function findLeaks(transactions) {
  const expenses = getExpenses(transactions);
  const months = new Set(expenses.map((item) => getMonthKey(item.date))).size || 1;
  const small = expenses.filter((item) => item.expenseAmount <= SMALL_PURCHASE);

  return {
    small: { limit: SMALL_PURCHASE, count: small.length, total: round(sum(small)), monthly: round(sum(small) / months) },
    increases: detectRecurrences(expenses, 100)
      .filter((item) => !VARIABLE_CATEGORIES.test(normalizeText(item.category)) && item.lastValue - item.firstValue >= Math.max(1, item.firstValue * 0.05))
      .map((item) => ({ ...item, yearly: round((item.lastValue - item.firstValue) * (item.count / item.months) * 12) }))
      .sort((a, b) => b.yearly - a.yearly)
      .slice(0, 8),
    frequent: summarizePlaces(expenses, []).filter((item) => item.count >= 5).sort((a, b) => b.count - a.count).slice(0, 8),
    refused: expenses.filter((item) => isRefused(item.description)),
  };
}

export function buildDiagnosis(transactions, months, analysis, refs, today = new Date()) {
  const { complete } = getPeriod(transactions, months, today);
  return {
    savedAt: today.toISOString(),
    lastMonth: complete.at(-1),
    items: analysis.dicas.map((tip) => ({
      kind: refs[tip.id].kind,
      key: refs[tip.id].key,
      name: refs[tip.id].name,
      title: tip.titulo,
      monthly: tip.gastoMensal,
    })),
  };
}

export function compareDiagnosis(transactions, diagnosis, today = new Date()) {
  const period = diagnosis?.items?.length ? getPeriod(transactions, 12, today) : null;
  const months = period?.complete.filter((key) => key > diagnosis.lastMonth && key !== period.partialMonth) ?? [];
  if (!months.length) return null;

  return {
    months: months.length,
    items: diagnosis.items.map((item) => {
      const current = monthlyAverage(
        period.expenses.filter((expense) => (item.kind === "category" ? categoryOf(expense) : placeKey(expense.description)) === item.key),
        months,
      );
      return { ...item, current, change: round(current - item.monthly) };
    }),
  };
}
