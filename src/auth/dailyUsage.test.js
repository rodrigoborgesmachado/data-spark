import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { getUsed, saveUsed } from "./dailyUsage.js";

const KEY = "dataSpark.usage.v1";
const store = new Map();
beforeEach(() => {
  store.clear();
  globalThis.localStorage = { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) };
});

test("consultar o saldo não consome uso", () => {
  assert.equal(getUsed("cnpj"), 0);
  assert.equal(getUsed("cnpj"), 0);
  assert.equal(store.size, 0);
});

test("conta cada ferramenta separadamente", () => {
  saveUsed("cnpj", 2);
  saveUsed("cnj", 1);
  assert.equal(getUsed("cnpj"), 2);
  assert.equal(getUsed("cnj"), 1);
});

test("zera a contagem em outro dia ou com dado inválido", () => {
  store.set(KEY, JSON.stringify({ date: "2020-01-01", counts: { cnpj: 5 } }));
  assert.equal(getUsed("cnpj"), 0);
  store.set(KEY, "{");
  assert.equal(getUsed("cnpj"), 0);
});
