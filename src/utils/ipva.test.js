import { test } from "node:test";
import assert from "node:assert/strict";
import { estimateIpva, IPVA_RULES, parseFipeValue, vehicleAge } from "./ipva.js";

const rule = (uf) => IPVA_RULES.find((r) => r.uf === uf);
const car = { type: "carros", propulsion: "combustao", power: "ate100", motoCc: 150, value: 100000, modelYear: 2022 };

test("tem as 27 UFs, cada uma com fonte e alíquotas", () => {
  assert.equal(IPVA_RULES.length, 27);
  assert.equal(new Set(IPVA_RULES.map((r) => r.uf)).size, 27);
  for (const r of IPVA_RULES) {
    assert.ok(r.source.startsWith("https://"), r.uf);
    assert.ok(r.carros !== undefined && r.motos !== undefined && r.caminhoes !== undefined, r.uf);
    assert.ok(r.exemptAge > 0, r.uf);
  }
});

test("lê o valor da FIPE", () => {
  assert.equal(parseFipeValue("R$ 85.432,50"), 85432.5);
  assert.equal(parseFipeValue(""), 0);
});

test("trata o ano zero km da FIPE como idade zero", () => {
  assert.equal(vehicleAge(32000), 0);
  assert.equal(vehicleAge(2017), 10);
});

test("aplica alíquota, desconto à vista e parcelas", () => {
  const r = estimateIpva(rule("SP"), car);
  assert.equal(r.rate, 4);
  assert.equal(r.total, 4000);
  assert.equal(r.cash, 3880);
  assert.equal(r.installment, 800);
});

test("escolhe a alíquota pela potência", () => {
  assert.equal(estimateIpva(rule("GO"), car).rate, 3);
  assert.equal(estimateIpva(rule("GO"), { ...car, power: "ate160" }).rate, 3.75);
  assert.equal(estimateIpva(rule("CE"), { ...car, power: "ate180" }).rate, 3);
  assert.equal(estimateIpva(rule("AL"), { ...car, power: "ate1000" }).rate, 2.75);
});

test("escolhe a alíquota pelo valor", () => {
  assert.equal(estimateIpva(rule("SE"), car).rate, 2.5);
  assert.equal(estimateIpva(rule("SE"), { ...car, value: 130000 }).rate, 3);
});

test("usa a alíquota de combustível ou propulsão quando o estado tem", () => {
  assert.equal(estimateIpva(rule("BA"), { ...car, propulsion: "diesel" }).rate, 3);
  assert.equal(estimateIpva(rule("RJ"), { ...car, propulsion: "hibrido" }).rate, 1.5);
  assert.equal(estimateIpva(rule("MG"), { ...car, propulsion: "eletrico" }).rate, 4);
  assert.equal(estimateIpva(rule("SP"), { ...car, propulsion: "hibrido", value: 300000 }).rate, 4);
});

test("isenta elétricos conforme o estado e a faixa de valor", () => {
  assert.equal(estimateIpva(rule("RS"), { ...car, propulsion: "eletrico" }).exempt, true);
  assert.equal(estimateIpva(rule("BA"), { ...car, propulsion: "eletrico" }).exempt, true);
  assert.equal(estimateIpva(rule("BA"), { ...car, propulsion: "eletrico", value: 350000 }).rate, 2.5);
});

test("isenta pela idade do veículo", () => {
  assert.equal(estimateIpva(rule("SP"), { ...car, modelYear: 2007 }).exempt, true);
  assert.equal(estimateIpva(rule("SP"), { ...car, modelYear: 2008 }).exempt, false);
  assert.equal(estimateIpva(rule("RJ"), { ...car, modelYear: 2011 }).exempt, true);
});

test("isenta motos de baixa cilindrada", () => {
  const moto = { ...car, type: "motos", value: 15000 };
  assert.equal(estimateIpva(rule("PR"), moto).exempt, true);
  assert.equal(estimateIpva(rule("PR"), { ...moto, motoCc: 9999 }).rate, 1.9);
  assert.equal(estimateIpva(rule("GO"), { ...moto, modelYear: 2024 }).exempt, false);
  assert.equal(estimateIpva(rule("GO"), { ...moto, modelYear: 2021 }).exempt, true);
});

test("sem desconto e sem parcelas quando o estado não informa", () => {
  const sc = estimateIpva(rule("SC"), car);
  assert.equal(sc.cash, sc.total);
  assert.equal(estimateIpva(rule("RS"), car).installment, null);
});
