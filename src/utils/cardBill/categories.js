import { normalizeText } from "../mobills/formatters.js";

export const UNCATEGORIZED = "Sem categoria";

const RULES = [
  ["Taxas e juros", /^iof\b|\bjuros\b|\bmulta\b|\banuidade\b|encargo/],
  ["Delivery", /^ifd\s*\*|ifood|\buber\s*\*?\s*eats|rappi|ze delivery|aiqfome/],
  ["Assinaturas", /netflix|spotify|youtube|hbo|disney|globoplay|premiere|deezer|paramount|crunchyroll|amazon\s*prime|amazon ad free|amazon aws|apple\.com|icloud|google one|linkedin|chatgpt|openai|\bclaude\b|anthropic|\bcanva\b|microsoft|adobe|assinatura/],
  ["Seguros", /seguro|mongeral|porto seg/],
  ["Viagem", /localiza|movida|\bunidas\b|hotel|pousada|airbnb|booking|decolar|\blatam\b|gol linhas|azul linhas|thermas|passagen/],
  ["Transporte", /\buber(?!l|a)|^99\b|99app|cabify|estacionamento|estapar|sem parar|conectcar|veloe|nutag|pedagio|patinete/],
  ["Pets", /petz|cobasi|petlove|pet\s?shop|veterinari/],
  ["Saúde", /droga|\bfarm(acia)?\b|pharma|\braia\b|clinica|hospital|laboratorio|odonto|dentista|bluefit|smart\s?fit|academia|gympass|wellhub/],
  ["Combustível", /\bposto\b|combustive|shell\b|ipiranga|petrobras/],
  ["Mercado", /supermercad|hipermercad|mercearia|minimercado|atacad|acougue|hortifruti|sacolao|carrefour|\bassai\b|pao de acucar|quitand/],
  ["Restaurantes", /restaurante|churrascaria|pizz|burg|lanch|padaria|panific|cafe\b|cafeteria|\bbar\b|bistro|\bsorv|gelato|confeitaria|doces|pamonha|sushi|\bacai\b|mc\s?donald|subway|conveniencia/],
  ["Educação", /escola|faculdade|universidade|colegio|\bcursos?\b|udemy|alura|livraria/],
  ["Vestuário", /renner|riachuelo|c&a|\bzara\b|calcado|vivara|centauro|netshoes|artigos esport/],
  ["Casa", /leroy|telhanorte|material de constru|moveis|colcho|tok\s?stok|madeira\s?madeira/],
  ["Compras online", /mercado\s*\*?\s*livre|mercadol|amazon|shopee|aliexpress|magalu|magazine luiza|shein|americanas/],
  ["Lazer", /cinema|cinemark|ingresso|teatro|steam|playstation|xbox|nintendo/],
];

export const CATEGORIES = [...RULES.map(([name]) => name).sort((a, b) => a.localeCompare(b, "pt-BR")), "Outros", UNCATEGORIZED];

export function suggestCategory(title) {
  const text = normalizeText(title);
  return RULES.find(([, pattern]) => pattern.test(text))?.[0] ?? UNCATEGORIZED;
}
