import { test } from "node:test";
import assert from "node:assert/strict";
import { addMonths, analyzeBill, compareCategories, findChargesToCheck, findRecurring, forecastInstallments, mergeBill } from "./analysis.js";
import { CATEGORIES, suggestCategory, UNCATEGORIZED } from "./categories.js";
import { monthFromFileName, parseAmount, parseBill, readBillFile } from "./reader.js";
import { loadCardBills, saveCardBills } from "./storage.js";

const bill = (month, rows) => ({ month, items: rows.map(([title, amount, day = "05"]) => ({ date: `${month}-${day}`, title, amount })) });
const analyze = (month, rows, overrides) => analyzeBill(bill(month, rows), overrides);
const totals = (forecast) => forecast.map((item) => [item.month, item.total]);

test("lê o CSV do Nubank com valores brasileiros e negativos com espaço", () => {
  const result = parseBill('\uFEFFdate,title,amount\r\n2026-12-01,Loja Teste,"1.312,50"\r\n2026-12-02,Pagamento recebido,"- 1.380,00"\r\n2026-13-02,Data ruim,"1,00"\r\n', "Nubank_2027-01-08.csv");
  assert.equal(result.month, "2027-01");
  assert.equal(result.ignored, 1);
  assert.deepEqual(result.items.map((item) => item.amount), [1312.5, -1380]);
});

test("aceita valor com ponto decimal e recusa texto", () => {
  assert.equal(parseAmount("25.90"), 25.9);
  assert.equal(parseAmount("-10.00"), -10);
  assert.equal(parseAmount("1.380"), 1380);
  assert.equal(parseAmount("R$ 7,5"), 7.5);
  assert.equal(parseAmount("abc"), null);
  assert.equal(parseAmount(""), null);
});

test("recusa arquivo de outro formato, sem lançamentos ou que não é CSV", async () => {
  assert.throws(() => parseBill("Data,Valor,Identificador,Descrição\n01/12/2026,10,1,Pix", "extrato.csv"), /colunas/);
  assert.throws(() => parseBill("", "vazio.csv"), /colunas/);
  assert.throws(() => parseBill("date,title,amount\n", "Nubank_2027-01-08.csv"), /nenhum lançamento/);
  await assert.rejects(readBillFile({ name: "fatura.pdf" }), /csv/);
});

test("identifica o mês pelo nome do arquivo", () => {
  assert.equal(monthFromFileName("Nubank_2027-01-08 (1).csv"), "2027-01");
  assert.equal(monthFromFileName("nubank-2026-12.csv"), "2026-12");
  assert.equal(monthFromFileName("fatura.csv"), "");
  assert.equal(monthFromFileName("Nubank_2027-13-08.csv"), "");
});

test("reenviar o mês substitui a fatura e mantém a ordem", () => {
  const first = bill("2027-01", [["A", 10]]);
  const again = bill("2027-01", [["A", 10], ["B", 20]]);
  const result = mergeBill(mergeBill([first], bill("2026-12", [["C", 5]])), again);
  assert.deepEqual(result.map((item) => [item.month, item.items.length]), [["2026-12", 1], ["2027-01", 2]]);
});

test("pagamento, desconto e estorno ficam fora do gasto", () => {
  const result = analyze("2027-01", [["Loja", 100], ["Pagamento recebido", -900], ["Desconto Antecipação", -5], ["Loja", -30]]);
  assert.deepEqual([result.total, result.payments, result.discounts, result.refunds], [100, 900, 5, 30]);
  assert.equal(result.purchases.length, 1);
});

test("sugere categoria e aplica a correção em todo o estabelecimento", () => {
  assert.equal(suggestCategory("Ifd*Restaurante Exemplo"), "Delivery");
  assert.equal(suggestCategory("Restaurante Exemplo"), "Restaurantes");
  assert.equal(suggestCategory("Auto Posto Exemplo"), "Combustível");
  assert.equal(suggestCategory("Exemplo Supermercados"), "Mercado");
  assert.equal(suggestCategory("Uber *Trip"), "Transporte");
  assert.equal(suggestCategory("Dl *Uberrides"), "Transporte");
  assert.equal(suggestCategory("Petz Uberlandia"), "Pets");
  assert.equal(suggestCategory("Imposto Exemplo"), UNCATEGORIZED);
  assert.equal(suggestCategory("Xyz Qualquer"), UNCATEGORIZED);
  assert.ok(CATEGORIES.includes(UNCATEGORIZED));

  const rows = [["Xyz Qualquer", 10], ["XYZ QUALQUER - Parcela 1/2", 20], ["Constructor", 5]];
  const { key } = analyze("2027-01", rows).purchases[0];
  assert.deepEqual(analyze("2027-02", rows, { [key]: "Casa" }).purchases.map((item) => item.category), ["Casa", "Casa", UNCATEGORIZED]);
});

test("prevê as parcelas dos próximos meses e vira o ano", () => {
  assert.equal(addMonths("2026-11", 2), "2027-01");
  const result = analyze("2026-12", [["Loja A - Parcela 2/4", 100], ["Loja B - Parcela 1/2", 50], ["Loja C - Parcela 3/3", 70]]);
  assert.deepEqual(totals(forecastInstallments([result], "2026-12")), [["2027-01", 150], ["2027-02", 100]]);
});

test("antecipação total não entra na previsão", () => {
  const rows = Array.from({ length: 10 }, (_, index) => [`Loja - Parcela ${index + 1}/10`, index ? 138 : 138.05]);
  const result = analyze("2027-01", rows);
  assert.deepEqual(forecastInstallments([result], "2027-01"), []);
  assert.equal(result.anticipated.length, 9);
});

test("antecipação parcial continua descontada na fatura seguinte", () => {
  const january = analyze("2027-01", [["Loja - Parcela 1/5", 10], ["Loja - Parcela 4/5", 10], ["Loja - Parcela 5/5", 10]]);
  const february = analyze("2027-02", [["Loja - Parcela 2/5", 10]]);
  assert.deepEqual(totals(forecastInstallments([january], "2027-01")), [["2027-02", 10], ["2027-03", 10]]);
  assert.deepEqual(totals(forecastInstallments([january, february], "2027-02")), [["2027-03", 10]]);
});

test("compras parceladas iguais são contadas separadamente", () => {
  const result = analyze("2027-01", [["Loja - Parcela 1/2", 10], ["Loja - Parcela 1/2", 10]]);
  assert.deepEqual(totals(forecastInstallments([result], "2027-01")), [["2027-02", 20]]);
  assert.equal(result.anticipated.length, 0);
});

test("sinaliza cobranças repetidas sem alterar o total", () => {
  const result = analyze("2027-01", [["Academia X", 119.9, "09"], ["Academia X", 119.9, "23"], ["Loja", 12, "03"], ["Loja", 12, "03"], ["Restaurante Y", 30, "01"], ["Restaurante Y", 30, "02"]]);
  const { equal, similar } = findChargesToCheck(result);
  assert.deepEqual(equal.map((items) => items[0].merchant), ["Loja"]);
  assert.deepEqual(similar.map((items) => items[0].merchant), ["Academia X"]);
  assert.equal(result.total, 323.8);
});

test("compara categorias e encontra recorrências que ficaram mais caras", () => {
  const december = analyze("2026-12", [["Netflix", 50], ["Clube Xyz", 40], ["Loja Avulsa", 40], ["Restaurante Y", 30]]);
  const january = analyze("2027-01", [["Netflix", 66.8], ["Clube Xyz", 40], ["Loja Avulsa", 400], ["Restaurante Y", 30]]);
  assert.deepEqual(findRecurring([december, january], "2027-01").map((item) => [item.merchant, item.isMoreExpensive]), [["Netflix", true], ["Clube Xyz", false]]);
  assert.deepEqual(findRecurring([january], "2027-01"), []);
  assert.deepEqual(compareCategories(january, december)[0], { category: UNCATEGORIZED, currentTotal: 440, previousTotal: 80, difference: 360 });
});

test("faturas e correções sobrevivem ao recarregar e somem ao apagar", () => {
  const store = new Map();
  globalThis.localStorage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: (key) => store.delete(key) };
  const value = { bills: [bill("2027-01", [["A", 10]])], overrides: { a: "Casa" } };
  assert.equal(saveCardBills(value), true);
  assert.deepEqual(loadCardBills(), value);
  saveCardBills({ bills: [], overrides: {} });
  assert.equal(store.size, 0);
  delete globalThis.localStorage;
  assert.equal(saveCardBills(value), false);
});
