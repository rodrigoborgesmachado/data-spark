function columnsOf(rows) {
  return [...new Set(rows.flatMap((row) => Object.keys(row)))];
}

const cell = (value) => (value !== null && typeof value === "object" ? JSON.stringify(value) : value ?? "");

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(text, fileName) {
  download(new Blob([text], { type: "text/plain;charset=utf-8" }), fileName);
}

export function downloadJson(rows, name) {
  download(new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }), `${name}.json`);
}

export function downloadCsv(rows, name) {
  const columns = columnsOf(rows);
  const escape = (value) => `"${String(cell(value)).replaceAll('"', '""')}"`;
  const lines = [columns.map(escape).join(";"), ...rows.map((row) => columns.map((column) => escape(row[column])).join(";"))];
  download(new Blob([`\uFEFF${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" }), `${name}.csv`);
}

export async function downloadXlsx(rows, name) {
  const { default: ExcelJS } = await import("exceljs/dist/exceljs.min.js");
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Dados");
  const columns = columnsOf(rows);
  sheet.columns = columns.map((column) => ({ header: column, key: column, width: 20 }));
  rows.forEach((row) => sheet.addRow(Object.fromEntries(columns.map((column) => [column, String(cell(row[column]))]))));
  sheet.getRow(1).font = { bold: true };
  download(new Blob([await workbook.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${name}.xlsx`);
}
