export const DIALECTS = {
  sqlserver: { label: "SQL Server", quote: (name) => `[${name.replaceAll("]", "]]")}]`, text: (value) => `N'${value.replaceAll("'", "''")}'` },
  postgresql: { label: "PostgreSQL", quote: (name) => `"${name.replaceAll('"', '""')}"`, text: (value) => `'${value.replaceAll("'", "''")}'` },
  mysql: { label: "MySQL", quote: (name) => `\`${name.replaceAll("`", "``")}\``, text: (value) => `'${value.replaceAll("\\", "\\\\").replaceAll("'", "''")}'` },
};

function literal(value, dialect) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return String(value);
  const text = String(value);
  const date = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return date ? `'${date[3]}-${date[2]}-${date[1]}'` : DIALECTS[dialect].text(text);
}

export function toSqlInsert(rows, table, dialect) {
  if (!rows.length) return "";
  const { quote } = DIALECTS[dialect];
  const columns = Object.keys(rows[0]);
  const target = table.split(".").map((part) => quote(part.trim())).join(".");
  const values = rows.map((row) => `  (${columns.map((column) => literal(row[column], dialect)).join(", ")})`);
  return `INSERT INTO ${target} (${columns.map(quote).join(", ")}) VALUES\n${values.join(",\n")};\n`;
}

export function pickFields(rows, fields) {
  const selected = fields.filter((field) => field.selected);
  return rows.map((row) => Object.fromEntries(selected.map((field) => [field.name.trim(), row[field.key]])));
}

export function moveField(fields, index, step) {
  const next = [...fields];
  const [field] = next.splice(index, 1);
  next.splice(index + step, 0, field);
  return next;
}

export function restoreFields(keys, saved) {
  const list = Array.isArray(saved) ? saved : [];
  const known = list.filter((field, index) => keys.includes(field?.key) && list.findIndex((item) => item?.key === field.key) === index)
    .map((field) => ({ key: field.key, name: typeof field.name === "string" ? field.name : field.key, selected: Boolean(field.selected) }));
  const missing = keys.filter((key) => !known.some((field) => field.key === key));
  return [...known, ...missing.map((key) => ({ key, name: key, selected: !list.length }))];
}

export function configError({ fields, format, table }) {
  const names = fields.filter((field) => field.selected).map((field) => field.name.trim());
  if (!names.length) return "Marque ao menos um campo.";
  if (names.some((name) => !name)) return "Informe o nome de todas as colunas marcadas.";
  if (names.some((name) => /^\d+$/.test(name))) return "O nome da coluna não pode ter só números.";
  if (new Set(names.map((name) => name.toLowerCase())).size < names.length) return "Há colunas com o mesmo nome.";
  if (format === "sql" && table.split(".").some((part) => !part.trim())) return "Informe o nome da tabela.";
  return "";
}
