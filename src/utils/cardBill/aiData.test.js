import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAiAnalysis, buildDiagnosis, compareDiagnosis, reorganize } from "../mobills/aiAnalysis.js";
import { loadAiStorage, saveAiStorage } from "../mobills/aiStorage.js";
import { buildBillAiInput, getContiguousBills, INSTALLMENTS_CATEGORY, isOpenBill } from "./aiData.js";
import { analyzeBill } from "./analysis.js";

const analyze = (month, rows) => analyzeBill({ month, items: rows.map(([title, amount]) => ({ date: "2026-10-05", title, amount })) });
const monthRows = (number) => [["Netflix", 50], ["Supermercado Bom", 300], ["Supermercado Bom", 200], [`Loja Grande - Parcela ${number}/10`, 100], ["Pagamento recebido", -900], ["Supermercado Bom", -20]];
const bills = ["2026-10", "2026-11", "2026-12", "2027-01"].map((month, index) => analyze(month, monthRows(index + 1)));

test("usa só as faturas seguidas até a escolhida", () => {
  const withGap = [bills[0], bills[2], bills[3]];
  assert.deepEqual(getContiguousBills(withGap, "2027-01").map((item) => item.month), ["2026-12", "2027-01"]);
  assert.deepEqual(getContiguousBills(bills, "2026-11").map((item) => item.month), ["2026-10", "2026-11"]);
});

test("reconhece a fatura ainda aberta pela data de vencimento", () => {
  const today = new Date(2026, 11, 29);
  assert.equal(isOpenBill("Nubank_2027-01-08.csv", today), true);
  assert.equal(isOpenBill("Nubank_2027-01-03.csv", today), false);
  assert.equal(isOpenBill("Nubank_2026-12-08.csv", today), false);
  assert.equal(isOpenBill("fatura.csv", today), false);
});

test("envia cada fatura como um mês, sem créditos e com as parcelas à parte", () => {
  const { transactions, today } = buildBillAiInput(bills, false);
  const { payload } = buildAiAnalysis(transactions, 12, { today });
  assert.deepEqual(payload.mensal, bills.map((item) => ({ mes: item.month, total: 650, parcial: false })));
  assert.equal(payload.categorias.find((item) => item.nome === INSTALLMENTS_CATEGORY).total, 400);
  assert.deepEqual(payload.recorrencias.map((item) => item.nome), ["Netflix"]);
  assert.ok(!payload.lugares.some((item) => item.nome === "Loja Grande"));
  assert.deepEqual(buildAiAnalysis(transactions, 3, { today }).payload.mensal.map((item) => item.mes), ["2026-11", "2026-12", "2027-01"]);
});

test("marca a fatura aberta como parcial e aceita uma fatura só", () => {
  const open = buildBillAiInput(bills, true);
  assert.deepEqual(buildAiAnalysis(open.transactions, 12, { today: open.today }).payload.mensal.map((item) => item.parcial), [false, false, false, true]);
  const single = buildBillAiInput([bills[3]], true);
  const { payload } = buildAiAnalysis(single.transactions, 3, { today: single.today });
  assert.equal(payload.mensal.length, 1);
  assert.equal(payload.categorias.find((item) => item.nome === "Mercado").mediaRecente, 500);
});

test("mover um lugar não muda as parcelas dele", () => {
  const { transactions, today } = buildBillAiInput([analyze("2027-01", [["Loja Mista", 30], ["Loja Mista", 40], ["Loja Mista - Parcela 1/2", 100]])], false);
  const { refs } = buildAiAnalysis(transactions, 3, { today });
  const analysis = {
    grupos: Object.fromEntries(Object.keys(refs).filter((id) => refs[id].kind === "category").map((id) => [id, { tipo: "escolha", novaCategoria: refs[id].name }])),
    pontuais: [],
    mover: [{ id: "l1", novaCategoria: "Casa", motivo: "Teste" }],
    dicas: [],
  };
  const result = reorganize(transactions, 3, analysis, refs, {}, today);
  assert.deepEqual(result.categories.map((item) => [item.name, item.total]), [[INSTALLMENTS_CATEGORY, 100], ["Casa", 70]]);
  assert.equal(result.moves[0].count, 2);
});

test("compara com o diagnóstico anterior quando chega uma fatura nova", () => {
  const before = buildBillAiInput(bills.slice(0, 3), false);
  const { refs } = buildAiAnalysis(before.transactions, 3, { today: before.today });
  const id = Object.keys(refs).find((key) => refs[key].name === "Netflix");
  const diagnosis = buildDiagnosis(before.transactions, 3, { dicas: [{ id, titulo: "Rever plano", gastoMensal: 40 }] }, refs, before.today);
  assert.equal(diagnosis.lastMonth, "2026-12");
  const after = buildBillAiInput(bills, false);
  assert.deepEqual(compareDiagnosis(after.transactions, diagnosis, after.today).items.map((item) => [item.name, item.change]), [["Netflix", 10]]);
  assert.equal(compareDiagnosis(before.transactions, diagnosis, before.today), null);
});

test("o diagnóstico da fatura não se mistura com o do Mobills", () => {
  const store = new Map();
  globalThis.localStorage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: (key) => store.delete(key) };
  saveAiStorage({ overrides: { Mercado: "fixo" }, diagnosis: null });
  saveAiStorage({ overrides: { Pets: "escolha" }, diagnosis: null }, "fatura");
  assert.deepEqual(loadAiStorage().overrides, { Mercado: "fixo" });
  assert.deepEqual(loadAiStorage("fatura").overrides, { Pets: "escolha" });
  saveAiStorage(null, "fatura");
  assert.deepEqual([...store.keys()], ["dataSpark.mobills.ai.v1"]);
  delete globalThis.localStorage;
});
