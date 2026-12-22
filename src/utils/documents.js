import { cnpjCheckDigit, isValidCnpj } from "./cnpj.js";

const DIGITS = "0123456789";
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function randomChars(length, alphabet) {
  const limit = 256 - (256 % alphabet.length);
  let text = "";
  while (text.length < length) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    if (byte < limit) text += alphabet[byte % alphabet.length];
  }
  return text;
}

function cpfCheckDigit(base) {
  const rest = ([...base].reduce((sum, digit, index) => sum + Number(digit) * (base.length + 1 - index), 0) * 10) % 11;
  return rest === 10 ? 0 : rest;
}

function withCheckDigits(base, checkDigit) {
  const first = checkDigit(base);
  return `${base}${first}${checkDigit(`${base}${first}`)}`;
}

export function isValidCpf(cpf) {
  return /^\d{11}$/.test(cpf) && !/^(\d)\1+$/.test(cpf) && withCheckDigits(cpf.slice(0, 9), cpfCheckDigit) === cpf;
}

function generateCpf() {
  const cpf = withCheckDigits(randomChars(9, DIGITS), cpfCheckDigit);
  return isValidCpf(cpf) ? cpf : generateCpf();
}

function generateCnpj(alphanumeric) {
  const base = alphanumeric ? randomChars(12, DIGITS + LETTERS) : `${randomChars(8, DIGITS)}0001`;
  const cnpj = withCheckDigits(base, cnpjCheckDigit);
  return isValidCnpj(cnpj) && (!alphanumeric || /[A-Z]/.test(base)) ? cnpj : generateCnpj(alphanumeric);
}

export const DOCUMENTS = {
  cpf: {
    label: "CPF",
    length: 11,
    allowed: /^\d*$/,
    placeholder: "000.000.000-00",
    isValid: isValidCpf,
    generate: generateCpf,
    format: (value) => value.replace(/^(.{3})(.{3})(.{3})(.{2})$/, "$1.$2.$3-$4"),
  },
  cnpj: {
    label: "CNPJ",
    length: 14,
    allowed: /^[0-9A-Z]*$/,
    placeholder: "00.000.000/0000-00",
    isValid: isValidCnpj,
    generate: generateCnpj,
    format: (value) => value.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, "$1.$2.$3/$4-$5"),
  },
};

export function generateDocuments(type, quantity, { punctuation = true, alphanumeric = false } = {}) {
  const { generate, format } = DOCUMENTS[type];
  const values = new Set();
  while (values.size < quantity) values.add(generate(alphanumeric));
  return [...values].map((value) => (punctuation ? format(value) : value));
}

export function checkDocument(type, input) {
  const { label, length, allowed, isValid, format } = DOCUMENTS[type];
  const value = String(input ?? "").replace(/[\s./-]/g, "").toUpperCase();
  const invalid = (reason) => ({ value: String(input ?? "").trim(), valid: false, reason });
  if (!value) return invalid(`Informe um ${label}.`);
  if (!allowed.test(value)) return invalid(type === "cpf" ? "O CPF deve ter apenas números." : "O CNPJ deve ter apenas letras sem acento e números.");
  if (value.length !== length) return invalid(`O ${label} deve ter ${length} caracteres, e este tem ${value.length}.`);
  if (!/\d{2}$/.test(value)) return invalid("Os dois últimos caracteres devem ser números.");
  if (/^(.)\1+$/.test(value)) return invalid("Todos os caracteres são iguais.");
  if (!isValid(value)) return invalid("O dígito verificador não confere.");
  return { value: format(value), valid: true, reason: "" };
}

export function parseCsv(text) {
  const content = text.replace(/^\uFEFF/, "");
  const firstLine = content.split(/\r?\n/, 1)[0];
  const delimiter = [";", "\t", ","].reduce((best, item) => (firstLine.split(item).length > firstLine.split(best).length ? item : best));
  const rows = [[""]];
  let quoted = false;
  for (let index = 0; index < content.length; index++) {
    const char = content[index];
    const row = rows.at(-1);
    if (char === '"') {
      if (quoted && content[index + 1] === '"') row[row.length - 1] += content[++index];
      else quoted = !quoted;
    } else if (!quoted && char === delimiter) row.push("");
    else if (!quoted && char === "\n") rows.push([""]);
    else if (quoted || char !== "\r") row[row.length - 1] += char;
  }
  return rows;
}

export function pickDocuments(type, rows) {
  const { length } = DOCUMENTS[type];
  const text = (cell) => (typeof cell === "number" ? String(cell).padStart(length, "0") : String(cell ?? "").trim());
  const table = rows.map((row) => Array.from(row, text)).filter((row) => row.some(Boolean));
  if (!table.length) return [];
  const width = Math.max(...table.map((row) => row.length));
  const columns = Array.from({ length: width }, (_, column) => table.map((row) => row[column] ?? ""));
  const isHeader = (cell) => cell.toLowerCase().includes(type);
  const score = (column) => column.filter((cell) => checkDocument(type, cell).valid).length;
  const chosen = columns.find((column) => isHeader(column[0])) ?? columns.reduce((best, column) => (score(column) > score(best) ? column : best));
  const values = /\d/.test(chosen[0]) ? chosen : chosen.slice(1);
  return values.filter(Boolean);
}
