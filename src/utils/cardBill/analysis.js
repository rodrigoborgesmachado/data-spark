import { normalizeText } from "../mobills/formatters.js";
import { cleanMerchant, merchantKey } from "../mobills/places.js";
import { suggestCategory } from "./categories.js";
import { splitInstallment } from "./reader.js";

const VARIABLE = new Set(["Mercado", "Restaurantes", "Delivery", "Combustível", "Transporte"]);
const FREQUENT = new Set(["Mercado", "Restaurantes", "Delivery", "Transporte"]);
const SIMILAR_MINIMUM = 10;

const round = (value) => Math.round(value * 100) / 100;
export const sumAmounts = (items) => round(items.reduce((total, item) => total + item.amount, 0));

export function addMonths(month, count) {
  const [year, number] = month.split("-").map(Number);
  const index = year * 12 + number - 1 + count;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;
}

function monthsApart(from, to) {
  const [fromYear, fromMonth] = from.split("-").map(Number);
  const [toYear, toMonth] = to.split("-").map(Number);
  return (toYear - fromYear) * 12 + toMonth - fromMonth;
}

function groupBy(items, selector) {
  const groups = new Map();
  items.forEach((item) => {
    const key = selector(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });
  return groups;
}

function creditKind(title) {
  const text = normalizeText(title);
  if (/^pagamento\b/.test(text)) return "payment";
  return /^desconto\b/.test(text) ? "discount" : "refund";
}

export function mergeBill(bills, bill) {
  return [...bills.filter((item) => item.month !== bill.month), bill].sort((a, b) => a.month.localeCompare(b.month));
}

export function analyzeBill(bill, overrides = {}) {
  const items = bill.items.map((item, index) => {
    const { name, installment } = splitInstallment(item.title);
    const merchant = cleanMerchant(name);
    const key = merchantKey(merchant);
    const [year, month, day] = item.date.split("-").map(Number);
    return {
      id: `${bill.month}-${index}`,
      date: new Date(year, month - 1, day),
      dateIso: item.date,
      title: item.title,
      merchant,
      key,
      installment,
      kind: item.amount < 0 ? creditKind(item.title) : "purchase",
      amount: Math.abs(item.amount),
      category: Object.hasOwn(overrides, key) ? overrides[key] : suggestCategory(item.title),
    };
  });
  const byKind = (kind) => items.filter((item) => item.kind === kind);
  const purchases = byKind("purchase").filter((item) => item.amount > 0);
  const installments = purchases.filter((item) => item.installment);
  return {
    month: bill.month,
    items,
    purchases,
    installments,
    total: sumAmounts(purchases),
    installmentsTotal: sumAmounts(installments),
    payments: sumAmounts(byKind("payment")),
    discounts: sumAmounts(byKind("discount")),
    refunds: sumAmounts(byKind("refund")),
    anticipated: groupInstallments(installments).flatMap((group) => group.items.filter((item) => item.installment.number > group.current)),
  };
}

const sameAmount = (a, b, total) => Math.abs(a - b) <= total * 0.01 + 0.001;

function groupInstallments(installments) {
  return [...groupBy(installments, (item) => `${item.key}|${item.installment.total}`).values()].flatMap((items) => {
    const total = items[0].installment.total;
    const clusters = [];
    [...items].sort((a, b) => a.amount - b.amount).forEach((item) => {
      const cluster = clusters.find((entry) => sameAmount(entry[0].amount, item.amount, total));
      if (cluster) cluster.push(item);
      else clusters.push([item]);
    });
    return clusters.map((cluster) => {
      const counts = {};
      cluster.forEach(({ installment }) => { counts[installment.number] = (counts[installment.number] || 0) + 1; });
      const current = Math.min(...cluster.map((item) => item.installment.number));
      return { key: items[0].key, merchant: items[0].merchant, total, current, counts, copies: counts[current], amount: Math.max(...cluster.map((item) => item.amount)), items: cluster };
    });
  });
}

export function forecastInstallments(analyses, month) {
  const selected = analyses.find((item) => item.month === month);
  if (!selected) return [];
  const previous = analyses
    .filter((item) => item.month < month)
    .map((item) => ({ month: item.month, groups: groupInstallments(item.installments) }));
  const months = new Map();

  groupInstallments(selected.installments).forEach((group) => {
    const paid = { ...group.counts };
    previous.forEach((bill) => {
      const expected = group.current - monthsApart(bill.month, month);
      const match = bill.groups.find((item) => item.key === group.key && item.total === group.total && item.current === expected && sameAmount(item.amount, group.amount, group.total));
      if (!match) return;
      Object.entries(match.counts).forEach(([number, count]) => {
        if (Number(number) > group.current) paid[number] = (paid[number] || 0) + count;
      });
    });
    for (let number = group.current + 1; number <= group.total; number += 1) {
      const pending = Math.max(0, group.copies - (paid[number] || 0));
      if (!pending) continue;
      const target = addMonths(month, number - group.current);
      if (!months.has(target)) months.set(target, []);
      months.get(target).push({ merchant: group.merchant, number, total: group.total, count: pending, amount: round(group.amount * pending) });
    }
  });

  return [...months.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([target, items]) => ({ month: target, total: sumAmounts(items), items: items.sort((a, b) => b.amount - a.amount) }));
}

export function findChargesToCheck(analysis) {
  const single = analysis.purchases.filter((item) => !item.installment);
  const equal = [...groupBy(single, (item) => `${item.dateIso}|${item.key}|${item.amount}`).values()].filter((items) => items.length > 1);
  const similar = [...groupBy(single.filter((item) => item.amount >= SIMILAR_MINIMUM && !FREQUENT.has(item.category)), (item) => `${item.key.slice(0, 6)}|${item.amount}`).values()]
    .filter((items) => items.length === 2 && items[0].dateIso !== items[1].dateIso)
    .map((items) => [...items].sort((a, b) => a.date - b.date));
  return { equal, similar };
}

export function rankMerchants(purchases, limit = 10) {
  return [...groupBy(purchases, (item) => item.key).values()]
    .map((items) => ({ key: items[0].key, merchant: items[0].merchant, count: items.length, total: sumAmounts(items) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

export function sumByCategory(purchases) {
  const total = sumAmounts(purchases);
  return [...groupBy(purchases, (item) => item.category).entries()]
    .map(([category, items]) => ({ category, count: items.length, total: sumAmounts(items), percent: total ? sumAmounts(items) / total : 0 }))
    .sort((a, b) => b.total - a.total);
}

export function compareCategories(current, previous) {
  const before = new Map(sumByCategory(previous.purchases).map((item) => [item.category, item.total]));
  const now = new Map(sumByCategory(current.purchases).map((item) => [item.category, item.total]));
  return [...new Set([...now.keys(), ...before.keys()])]
    .map((category) => {
      const currentTotal = now.get(category) ?? 0;
      const previousTotal = before.get(category) ?? 0;
      return { category, currentTotal, previousTotal, difference: round(currentTotal - previousTotal) };
    })
    .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));
}

export function findRecurring(analyses, month) {
  const bills = analyses.filter((item) => item.month <= month);
  const current = bills.find((item) => item.month === month);
  if (!current || bills.length < 2) return [];
  const single = bills.flatMap((bill) => bill.purchases.filter((item) => !item.installment).map((item) => ({ ...item, bill: bill.month })));

  return [...groupBy(single, (item) => item.key).values()]
    .map((items) => {
      const charges = [...groupBy(items, (item) => item.bill).entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([bill, group]) => ({ bill, count: group.length, total: sumAmounts(group) }));
      const last = charges.at(-1);
      const before = charges.at(-2);
      return { key: items[0].key, merchant: items[0].merchant, category: items[0].category, bills: charges.length, last, before };
    })
    .filter(({ category, last, before }) => {
      if (!before || last.bill !== month || monthsApart(before.bill, last.bill) !== 1 || VARIABLE.has(category)) return false;
      if (category === "Assinaturas" || category === "Seguros") return true;
      return last.count === before.count && last.count <= 2 && Math.abs(last.total - before.total) <= Math.max(2, before.total * 0.1);
    })
    .map(({ last, before, ...item }) => {
      const difference = round(last.total - before.total);
      return { ...item, total: last.total, previousTotal: before.total, difference, isMoreExpensive: last.count === before.count && difference >= Math.max(1, before.total * 0.05) };
    })
    .sort((a, b) => b.total - a.total);
}
