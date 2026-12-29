import { normalizeText } from "../mobills/formatters.js";

const INVALID_FILE = "Não encontramos as colunas date, title e amount. Envie o CSV da fatura do cartão, exportado pelo app do Nubank.";
const INSTALLMENT = /\s*-\s*Parcela\s+(\d{1,3})\/(\d{1,3})\s*$/i;

function parseCsv(text) {
  const firstLine = text.split(/\r?\n/, 1)[0];
  const delimiter = firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') {
        value += '"';
        index += 1;
      } else quoted = !quoted;
    } else if (!quoted && char === delimiter) {
      row.push(value);
      value = "";
    } else if (!quoted && (char === "\n" || char === "\r")) {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      rows.push([...row, value]);
      row = [];
      value = "";
    } else value += char;
  }
  rows.push([...row, value]);
  return rows.filter((item) => item.some((cell) => cell.trim()));
}

export function parseAmount(value) {
  let text = String(value ?? "").replace(/R\$|\s/gi, "").replace(/^[−–]/, "-");
  if (!/^[+-]?[\d.,]*\d$/.test(text)) return null;
  if (text.lastIndexOf(",") > text.lastIndexOf(".")) text = text.replace(/\./g, "").replace(",", ".");
  else if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(text)) text = text.replace(/\./g, "");
  else text = text.replace(/,/g, "");
  const amount = Number(text);
  return Number.isFinite(amount) ? amount : null;
}

export function parseDate(value) {
  const text = String(value ?? "").trim();
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const br = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const parts = iso ? iso.slice(1) : br ? [br[3], br[2], br[1]] : null;
  if (!parts) return "";
  const [year, month, day] = parts.map(Number);
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day ? parts.join("-") : "";
}

export function monthFromFileName(fileName) {
  const match = String(fileName).match(/(20\d{2})-(0[1-9]|1[0-2])(?!\d)/);
  return match ? `${match[1]}-${match[2]}` : "";
}

export function splitInstallment(title) {
  const match = title.match(INSTALLMENT);
  if (!match) return { name: title, installment: null };
  const number = Number(match[1]);
  const total = Number(match[2]);
  return { name: title.replace(INSTALLMENT, ""), installment: number >= 1 && number <= total ? { number, total } : null };
}

export function parseBill(text, fileName) {
  const [header = [], ...rows] = parseCsv(String(text ?? "").replace(/^\uFEFF/, ""));
  const columns = header.map(normalizeText);
  const [date, title, amount] = ["date", "title", "amount"].map((name) => columns.indexOf(name));
  if (date < 0 || title < 0 || amount < 0) throw new Error(INVALID_FILE);

  const items = [];
  let ignored = 0;
  rows.forEach((row) => {
    const item = { date: parseDate(row[date]), title: (row[title] ?? "").replace(/\s+/g, " ").trim(), amount: parseAmount(row[amount]) };
    if (item.date && item.title && item.amount !== null) items.push(item);
    else ignored += 1;
  });
  if (!items.length) throw new Error("O arquivo não tem nenhum lançamento válido.");
  return { month: monthFromFileName(fileName), fileName, ignored, items };
}

export async function readBillFile(file) {
  if (!/\.csv$/i.test(file.name)) throw new Error("Formato não aceito. Envie o arquivo .csv da fatura.");
  return parseBill(await file.text(), file.name);
}
