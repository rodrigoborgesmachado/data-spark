import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAiAnalysis, findAiItem } from "./aiAnalysis.js";

const today = new Date(2026, 11, 24);
const expense = (year, month, day, expenseAmount, category, description, account = "Conta Secreta") => ({
  id: `${year}-${month}-${day}-${description}`,
  date: new Date(year, month - 1, day),
  type: "expense",
  expenseAmount,
  absoluteValue: expenseAmount,
  category,
  description,
  account,
});

function year() {
  const items = [];
  for (let index = 0; index < 14; index += 1) {
    const date = new Date(2025, 10 + index, 5);
    const at = [date.getFullYear(), date.getMonth() + 1, 5];
    items.push(expense(...at, index >= 10 ? 520 : 310, "Delivery", `Pedido ${index}`));
    items.push(expense(...at, 39.9, "Assinaturas", "Streaming"));
  }
  return items;
}

test("limita o período aos meses escolhidos e nunca passa de 12", () => {
  for (const months of [3, 6, 12]) {
    const data = buildAiAnalysis(year(), months, today);
    assert.equal(data.mensal.length, months);
    assert.equal(data.mensal.at(-1).mes, "2026-12");
  }
  assert.throws(() => buildAiAnalysis(year(), 24, today));
});

test("ignora lançamentos futuros e o mês atual fica fora das médias", () => {
  const data = buildAiAnalysis([...year(), expense(2027, 3, 5, 9999, "Viagem", "Parcela futura")], 12, today);
  assert.equal(data.mensal.at(-1).mes, "2026-12");
  assert.equal(data.mensal.at(-1).parcial, true);
  assert.equal(data.categorias.some((item) => item.nome === "Viagem"), false);
  const delivery = data.categorias.find((item) => item.nome === "Delivery");
  assert.equal(delivery.mediaRecente, 520);
  assert.equal(delivery.mediaAnterior, 310);
});

test("envia só totais, sem contas nem a lista de lançamentos", () => {
  const data = buildAiAnalysis(year(), 12, today);
  assert.deepEqual(Object.keys(data), ["meses", "mensal", "categorias", "recorrencias", "maioresGastos"]);
  assert.equal(JSON.stringify(data).includes("Conta Secreta"), false);
  assert.ok(data.maioresGastos.length <= 8);
  const streaming = data.recorrencias.find((item) => item.nome === "Streaming");
  assert.equal(streaming.mediaMensal, 39.9);
  assert.equal(findAiItem(data, streaming.id), streaming);
});

test("planilha com um mês só ou sem despesas", () => {
  const data = buildAiAnalysis([expense(2026, 12, 2, 100, "Mercado", "Compra")], 3, today);
  assert.equal(data.categorias[0].mediaRecente, 100);
  assert.equal(data.categorias[0].mediaAnterior, null);
  assert.equal(buildAiAnalysis([], 12, today), null);
});
