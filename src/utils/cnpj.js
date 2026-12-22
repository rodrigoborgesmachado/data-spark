const WEIGHTS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

export function cnpjCheckDigit(base) {
  const weights = WEIGHTS.slice(-base.length);
  const rest = [...base].reduce((sum, char, index) => sum + (char.charCodeAt(0) - 48) * weights[index], 0) % 11;
  return rest < 2 ? 0 : 11 - rest;
}

export function normalizeCnpj(value) {
  return String(value ?? "").replace(/[^0-9a-z]/gi, "").toUpperCase();
}

export function isValidCnpj(cnpj) {
  if (!/^[0-9A-Z]{12}\d{2}$/.test(cnpj) || /^(\d)\1+$/.test(cnpj)) return false;
  const base = cnpj.slice(0, 12);
  const first = cnpjCheckDigit(base);
  return cnpj.endsWith(`${first}${cnpjCheckDigit(base + first)}`);
}
