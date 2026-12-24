import { normalizeText } from "./formatters.js";

const PAYMENT_PREFIX = /^(mp|ifd|pg|pb|dl|ctk|ckt|paygo|ebw|ebn|pag|asaas|htm|zp|sumup|picpay|mercadopago)\s*\*+\s*/i;
const INSTALLMENT = /\s*\((\d{1,3})\/(\d{1,3})\)\s*$/;
const ADJUSTMENT = /^(reajuste|ajuste) de (saldo|fatura)/;
const REFUSED = /(senha|codigo de seguranca).*incorret|nao autorizad|recusad|compra negada/;

const ALIASES = [
  [/mercado\s*livre|mercadol(i|$)/, "Mercado Livre"],
  [/uber\s*\*?\s*eats/, "Uber Eats"],
  [/^uber\b|uberrides|uber\s*\*/, "Uber"],
  [/^ifood|ifood\s*\*/, "iFood"],
  [/spotify/, "Spotify"],
  [/netflix/, "Netflix"],
  [/youtube/, "YouTube"],
  [/amazon\s*prime/, "Amazon Prime"],
];

const ACRONYMS = /\b(ipva|itbi|iptu|gps|inss|fgts|pix|tv)\b/gi;
const titleCase = (value) => value.toLowerCase()
  .replace(/(^|[\s*./-])(\p{L})/gu, (match, before, letter) => before + letter.toUpperCase())
  .replace(ACRONYMS, (match) => match.toUpperCase());
const isTransactionCode = (token) => (token.match(/\d/g) || []).length >= 3 && /[a-z]/i.test(token);

export const isAdjustment = (description, category) => /\*\s*$/.test(category) || ADJUSTMENT.test(normalizeText(description));
export const isRefused = (description) => REFUSED.test(normalizeText(description));

export const cleanMerchant = (description) => {
  const original = String(description ?? "").replace(/\s+/g, " ").trim();
  const cleaned = original
    .replace(INSTALLMENT, "")
    .replace(/^seu pagamento de .*? para\s+/i, "")
    .replace(/^em\s+(?=[A-Z]{2})/, "")
    .replace(/^.*\bAPROVADO \[\s*/, "")
    .replace(/\s+para o cartão com final.*$/i, "")
    .replace(/\s+no seu cartão.*$/i, "")
    .replace(/\s+foi realizado com sucesso.*$/i, "")
    .replace(/[\]\s.]+$/, "")
    .replace(PAYMENT_PREFIX, "")
    .replace(/^0\s+(?=\D)/, "")
    .replace(/([\s*-]+)(\w{5,})/g, (match, separator, token) => (isTransactionCode(token) ? "" : match))
    .replace(/[\s*-]+$/, "")
    .trim();
  const name = cleaned || original;
  const alias = ALIASES.find(([pattern]) => pattern.test(normalizeText(name)));
  if (alias) return alias[1];
  return name === name.toUpperCase() ? titleCase(name) : name;
};

export const merchantKey = (merchant) => normalizeText(merchant).replace(/[^a-z0-9]/g, "") || normalizeText(merchant);
export const placeKey = (description) => merchantKey(cleanMerchant(description));
