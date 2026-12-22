import { test } from "node:test";
import assert from "node:assert/strict";
import { checkDocument, generateDocuments, isValidCpf, parseCsv, pickDocuments } from "./documents.js";

test("valida CPF pelo dígito verificador", () => {
  assert.ok(isValidCpf("52998224725"));
  assert.ok(isValidCpf("12187710700"));
  assert.ok(!isValidCpf("52998224724"));
  assert.ok(!isValidCpf("11111111111"));
});

test("gera documentos únicos que passam na validação", () => {
  for (const [type, options] of [["cpf", {}], ["cnpj", {}], ["cnpj", { alphanumeric: true }]]) {
    const values = generateDocuments(type, 500, options);
    assert.equal(new Set(values).size, 500);
    for (const value of values) assert.ok(checkDocument(type, value).valid, value);
  }
});

test("respeita pontuação e formato do CNPJ", () => {
  assert.match(generateDocuments("cpf", 1)[0], /^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
  assert.match(generateDocuments("cpf", 1, { punctuation: false })[0], /^\d{11}$/);
  assert.match(generateDocuments("cnpj", 1)[0], /^\d{2}\.\d{3}\.\d{3}\/0001-\d{2}$/);
  for (const value of generateDocuments("cnpj", 50, { punctuation: false, alphanumeric: true })) assert.match(value, /^(?=.*[A-Z])[0-9A-Z]{12}\d{2}$/);
});

test("aceita com e sem pontuação e devolve formatado", () => {
  assert.deepEqual(checkDocument("cpf", "52998224725"), { value: "529.982.247-25", valid: true, reason: "" });
  assert.equal(checkDocument("cnpj", "12.abc.345/01de-35").value, "12.ABC.345/01DE-35");
});

test("informa o motivo do documento inválido", () => {
  assert.match(checkDocument("cpf", "").reason, /Informe/);
  assert.match(checkDocument("cpf", "5299822472A").reason, /apenas números/);
  assert.match(checkDocument("cpf", "5299822472").reason, /11 caracteres, e este tem 10/);
  assert.match(checkDocument("cpf", "00000000000").reason, /iguais/);
  assert.match(checkDocument("cpf", "52998224724").reason, /dígito verificador/);
  assert.match(checkDocument("cnpj", "12ABC34501DEA5").reason, /dois últimos/);
});

test("lê CSV com aspas e separadores diferentes", () => {
  assert.deepEqual(parseCsv('\uFEFFnome;cpf\r\n"Silva; Ana";529'), [["nome", "cpf"], ["Silva; Ana", "529"]]);
  assert.deepEqual(parseCsv('a,b\n"x ""y""",2'), [["a", "b"], ['x "y"', "2"]]);
});

test("escolhe a coluna do documento na planilha", () => {
  assert.deepEqual(pickDocuments("cpf", [["Nome", "CPF"], ["Ana", "529.982.247-25"], ["Bia", ""], ["Caio", "123"]]), ["529.982.247-25", "123"]);
  assert.deepEqual(pickDocuments("cpf", [["1", "52998224725"], ["2", "12187710700"]]), ["52998224725", "12187710700"]);
  assert.deepEqual(pickDocuments("cnpj", [["cnpj"], [191]]), ["00000000000191"]);
  assert.deepEqual(pickDocuments("cpf", [[""]]), []);
});
