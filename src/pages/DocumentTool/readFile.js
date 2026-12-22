import { parseCsv } from "../../utils/documents";

const MAX_FILE_MB = 5;

function cellValue(value) {
  if (value === null || typeof value !== "object") return value ?? "";
  if (Array.isArray(value.richText)) return value.richText.map((item) => item.text).join("");
  return cellValue(value.result ?? value.text ?? "");
}

export async function readRows(file) {
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`O arquivo deve ter até ${MAX_FILE_MB} MB.`);
  const extension = file.name.split(".").pop().toLowerCase();
  if (extension === "csv" || extension === "txt") return parseCsv(await file.text());
  if (extension !== "xlsx") throw new Error("Escolha um arquivo CSV ou Excel (.xlsx).");
  const { default: ExcelJS } = await import("exceljs/dist/exceljs.min.js");
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(await file.arrayBuffer());
  } catch {
    throw new Error("Não foi possível ler a planilha. Confira se o arquivo abre no Excel.");
  }
  const rows = [];
  workbook.worksheets[0]?.eachRow((row) => rows.push(Array.from(row.values.slice(1), cellValue)));
  return rows;
}
