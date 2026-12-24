import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAiAnalysis, buildDiagnosis, compareDiagnosis, findLeaks, reorganize } from "./aiAnalysis.js";
import { detectRecurrences } from "./analytics.js";
import { cleanMerchant, isAdjustment, isRefused } from "./places.js";

const today = new Date(2026, 11, 24);
let sequence = 0;
const expense = (year, month, day, expenseAmount, category, description) => ({
  id: `e${sequence += 1}`,
  date: new Date(year, month - 1, day),
  type: "expense",
  expenseAmount,
  absoluteValue: expenseAmount,
  category,
  description,
  account: "Conta Secreta",
});

function year() {
  const items = [];
  for (let index = 0; index < 14; index += 1) {
    const date = new Date(2025, 10 + index, 5);
    const at = [date.getFullYear(), date.getMonth() + 1, 5];
    items.push(expense(...at, index >= 10 ? 520 : 310, "Delivery", "IFD*RESTAURANTE BOM para o cartão com final 1234"));
    items.push(expense(...at, index >= 8 ? 49.9 : 39.9, "Assinaturas", `Streaming(${index + 1}/99)`));
    items.push(expense(...at, 12, "Padaria", "PADARIA CENTRAL"));
  }
  items.push(expense(2026, 5, 8, 30000, "Casamento", "Buffet"));
  items.push(expense(2026, 6, 8, 5000, "Assinaturas", "Multa única"));
  return items;
}

const idOf = (refs, name) => Object.keys(refs).find((id) => refs[id].name === name);

function analysisFor(refs) {
  const groups = { Delivery: ["escolha", "Comer fora"], Padaria: ["escolha", "Comer fora"], Assinaturas: ["fixo", "Assinaturas"], Casamento: ["pontual", "Eventos"] };
  return {
    grupos: Object.fromEntries(Object.entries(refs).filter(([, ref]) => ref.kind === "category").map(([id, ref]) => [id, { tipo: groups[ref.key][0], novaCategoria: groups[ref.key][1] }])),
    pontuais: Object.keys(refs).filter((id) => refs[id].kind === "expense" && refs[id].name === "Multa única"),
    mover: [],
    dicas: [{ id: idOf(refs, "Delivery"), titulo: "Volte ao ritmo anterior", gastoMensal: 520, economiaMensal: 210 }],
  };
}

test("limita o período aos meses escolhidos e nunca passa de 12", () => {
  for (const months of [3, 6, 12]) {
    const { payload } = buildAiAnalysis(year(), months, { today });
    assert.equal(payload.mensal.length, months);
    assert.equal(payload.mensal.at(-1).mes, "2026-12");
  }
  assert.throws(() => buildAiAnalysis(year(), 24, { today }));
});

test("ignora lançamentos futuros e o mês atual fica fora das médias", () => {
  const { payload } = buildAiAnalysis([...year(), expense(2027, 3, 5, 9999, "Viagem", "Parcela futura")], 12, { today });
  assert.equal(payload.mensal.at(-1).parcial, true);
  assert.equal(payload.categorias.some((item) => item.nome === "Viagem"), false);
  const delivery = payload.categorias.find((item) => item.nome === "Delivery");
  assert.equal(delivery.mediaRecente, 520);
  assert.equal(delivery.mediaAnterior, 310);
});

test("não envia contas e respeita os nomes retirados", () => {
  const { payload } = buildAiAnalysis(year(), 12, { today });
  assert.deepEqual(Object.keys(payload), ["meses", "mensal", "categorias", "recorrencias", "lugares", "maioresGastos"]);
  assert.equal(JSON.stringify(payload).includes("Conta Secreta"), false);
  assert.ok(JSON.stringify(payload).includes("Restaurante Bom"));
  const hidden = buildAiAnalysis(year(), 12, { today, omitted: new Set(["restaurantebom"]) });
  assert.equal(JSON.stringify(hidden.payload).includes("Restaurante Bom"), false);
});

test("planilha com um mês só ou sem despesas", () => {
  const { payload } = buildAiAnalysis([expense(2026, 12, 2, 100, "Mercado", "Compra")], 3, { today });
  assert.equal(payload.categorias[0].mediaRecente, 100);
  assert.equal(payload.categorias[0].mediaAnterior, null);
  assert.equal(buildAiAnalysis([], 12, { today }), null);
});

test("junta a mesma cobrança com número de parcela diferente e mostra o aumento", () => {
  const streaming = detectRecurrences(year()).find((item) => item.description === "Streaming");
  assert.equal(streaming.months, 14);
  assert.equal(streaming.firstValue, 39.9);
  assert.equal(streaming.lastValue, 49.9);
  const leaks = findLeaks(year());
  assert.equal(leaks.increases.find((item) => item.description === "Streaming").yearly, 120);
  assert.equal(leaks.small.count, 14);
});

test("refaz o período separando gastos únicos, sem perder dinheiro no caminho", () => {
  const items = year();
  const { refs, payload } = buildAiAnalysis(items, 12, { today });
  const result = reorganize(items, 12, analysisFor(refs), refs, {}, today);
  const byType = Object.fromEntries(result.types.map((item) => [item.type, item.total]));
  const total = payload.mensal.reduce((sum, item) => sum + item.total, 0);
  assert.equal(byType.pontual, 35000);
  assert.ok(Math.abs(Object.values(byType).reduce((sum, value) => sum + value, 0) - total) < 0.01);
  assert.ok(Math.abs(result.categories.reduce((sum, item) => sum + item.total, 0) - result.daily.total) < 0.01);
  assert.deepEqual(result.categories.find((item) => item.name === "Comer fora").originals.sort(), ["Delivery", "Padaria"]);

  const corrected = reorganize(items, 12, analysisFor(refs), refs, { Casamento: "escolha" }, today);
  assert.equal(corrected.types.find((item) => item.type === "pontual").total, 5000);
});

test("move um lugar para a categoria sugerida", () => {
  const items = year();
  const { refs } = buildAiAnalysis(items, 12, { today });
  const analysis = { ...analysisFor(refs), mover: [{ id: Object.keys(refs).find((id) => id.startsWith("l") && refs[id].key === "padariacentral"), novaCategoria: "Mercado" }] };
  const result = reorganize(items, 12, analysis, refs, {}, today);
  assert.deepEqual(result.categories.find((item) => item.name === "Mercado").originals, ["Padaria"]);
  assert.deepEqual(result.moves[0].from, ["Padaria"]);

  const useless = { ...analysis, mover: [{ ...analysis.mover[0], novaCategoria: "Comer fora" }] };
  assert.deepEqual(reorganize(items, 12, useless, refs, {}, today).moves, []);
});

test("compara com o diagnóstico anterior só quando há mês completo novo", () => {
  const items = year();
  const { refs } = buildAiAnalysis(items, 12, { today });
  const diagnosis = JSON.parse(JSON.stringify(buildDiagnosis(items, 12, analysisFor(refs), refs, today)));
  assert.equal(diagnosis.lastMonth, "2026-11");
  assert.equal(compareDiagnosis(items, diagnosis, today), null);

  const later = [...items, expense(2027, 1, 5, 200, "Delivery", "IFD*RESTAURANTE BOM"), expense(2027, 2, 3, 50, "Delivery", "IFD*RESTAURANTE BOM")];
  const result = compareDiagnosis(later, diagnosis, new Date(2027, 1, 10));
  assert.equal(result.months, 2);
  assert.equal(result.items[0].current, 360);
  assert.equal(result.items[0].change, -160);
});

test("reconhece ajustes, compras recusadas e limpa o nome do lugar", () => {
  assert.equal(isAdjustment("Reajuste de Fatura", "Outros"), true);
  assert.equal(isAdjustment("Qualquer", "Reajuste*"), true);
  assert.equal(isAdjustment("Reajuste do aluguel", "Moradia"), false);
  assert.equal(isRefused("LOJA para o cartão com final 1, pois a senha informada está incorreta"), true);
  assert.equal(cleanMerchant("Seu pagamento de RS 574,74 para CONDOMINIO MONTE"), "Condominio Monte");
  assert.equal(cleanMerchant("Diarista(35/99)"), "Diarista");
});
