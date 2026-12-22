import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidCnpj, normalizeCnpj } from "./cnpj.js";

test("aceita CNPJ com dígitos verificadores corretos", () => {
  assert.ok(isValidCnpj("03007331000141"));
  assert.ok(isValidCnpj("11222333000181"));
});

test("aceita CNPJ alfanumérico", () => {
  assert.ok(isValidCnpj("12ABC34501DE35"));
  assert.ok(isValidCnpj("00000000E08G12"));
  assert.ok(!isValidCnpj("12ABC34501DE36"));
  assert.ok(!isValidCnpj("12ABC34501DEA5"));
});

test("normaliza pontuação e letras minúsculas", () => {
  assert.equal(normalizeCnpj(" 12.abc.345/01de-35 "), "12ABC34501DE35");
  assert.equal(normalizeCnpj("03.007.331/0001-41"), "03007331000141");
  assert.equal(normalizeCnpj(null), "");
});

test("recusa dígito errado, tamanho errado e números repetidos", () => {
  assert.ok(!isValidCnpj("03007331000142"));
  assert.ok(!isValidCnpj("0300733100014"));
  assert.ok(!isValidCnpj("00000000000000"));
});
