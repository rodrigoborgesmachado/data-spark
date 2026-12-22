import { test } from "node:test";
import assert from "node:assert/strict";
import { configError, moveField, pickFields, restoreFields, toSqlInsert } from "./testData.js";

const field = (key, name = key, selected = true) => ({ key, name, selected });

test("gera o INSERT com os nomes no formato de cada banco", () => {
  const rows = [{ nome: "Ana", idade: 30 }, { nome: "Bia", idade: null }];
  assert.equal(toSqlInsert(rows, "dbo.Pessoas", "sqlserver"), "INSERT INTO [dbo].[Pessoas] ([nome], [idade]) VALUES\n  (N'Ana', 30),\n  (N'Bia', NULL);\n");
  assert.match(toSqlInsert(rows, "pessoas", "postgresql"), /^INSERT INTO "pessoas" \("nome", "idade"\) VALUES\n {2}\('Ana', 30\)/);
  assert.match(toSqlInsert(rows, "pessoas", "mysql"), /^INSERT INTO `pessoas` \(`nome`, `idade`\)/);
});

test("escapa apóstrofo, barra invertida e nomes de coluna", () => {
  const rows = [{ "a]b\"c`d": "D'Ávila \\ x" }];
  assert.match(toSqlInsert(rows, "t", "sqlserver"), /\[a\]\]b"c`d\].*N'D''Ávila \\ x'/s);
  assert.match(toSqlInsert(rows, "t", "postgresql"), /"a\]b""c`d".*'D''Ávila \\ x'/s);
  assert.match(toSqlInsert(rows, "t", "mysql"), /`a\]b"c``d`.*'D''Ávila \\\\ x'/s);
});

test("converte datas e preserva zeros à esquerda", () => {
  assert.match(toSqlInsert([{ nascimento: "01/02/1990", cpf: "00000225193" }], "t", "postgresql"), /\('1990-02-01', '00000225193'\)/);
  assert.equal(toSqlInsert([], "t", "mysql"), "");
});

test("aplica seleção, ordem e nome das colunas", () => {
  const fields = moveField([field("nome", "name"), field("cpf", " document "), field("rg", "rg", false)], 0, 1);
  const [row] = pickFields([{ nome: "Ana", cpf: "1", rg: "2" }], fields);
  assert.deepEqual(Object.entries(row), [["document", "1"], ["name", "Ana"]]);
});

test("restaura um modelo salvo com os campos atuais", () => {
  assert.deepEqual(restoreFields(["a", "b"], undefined), [field("a"), field("b")]);
  assert.deepEqual(restoreFields(["a", "b"], [field("b", "x"), field("b"), field("antigo"), null]), [field("b", "x"), field("a", "a", false)]);
});

test("valida a configuração", () => {
  const config = { fields: [field("a"), field("b")], format: "sql", table: "dbo.t" };
  assert.equal(configError(config), "");
  assert.match(configError({ ...config, fields: [field("a", "a", false)] }), /ao menos um/);
  assert.match(configError({ ...config, fields: [field("a", " ")] }), /nome de todas/);
  assert.match(configError({ ...config, fields: [field("a", "1")] }), /só números/);
  assert.match(configError({ ...config, fields: [field("a", "X"), field("b", "x ")] }), /mesmo nome/);
  assert.match(configError({ ...config, table: "dbo." }), /nome da tabela/);
  assert.equal(configError({ ...config, table: "", format: "csv" }), "");
});
