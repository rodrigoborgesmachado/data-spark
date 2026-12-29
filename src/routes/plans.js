export const CONTACT_EMAIL = "rodrigomachado@sunsalesystem.com";
export const LEGAL_UPDATED_AT = "29 de dezembro de 2026";

export const PREMIUM = { price: "R$ 10", days: 365 };

export const LIMITS = {
  generators: { max: 10, label: "10 gerações por dia" },
  cnpj: { max: 5, label: "5 consultas de CNPJ por dia" },
  cnj: { max: 5, label: "5 consultas ao CNJ por dia" },
  imageCompressor: { max: 5, label: "5 imagens comprimidas por dia" },
  imageToSvg: { max: 3, label: "3 conversões para SVG por dia" },
  listImage: { max: 3, label: "3 listas em imagem por dia" },
};
export const FREE_VIDEO_MAX_MB = 50;
export const BATCH_MAX = 500;
export const FREE_DOCUMENTS_MAX = 10;
export const AI_ANALYSES_PER_MONTH = 5;

export const FREE_LIMITS = [
  ["Geradores de dados e Massa de teste", "1 registro por vez, até 10 por dia"],
  ["Gerador de CPF e CNPJ", `até ${FREE_DOCUMENTS_MAX} por vez, sem limite diário`],
  ["Consulta de CNPJ e Consulta CNJ", "até 5 consultas por dia"],
  ["Compressor de imagens", "até 5 imagens por dia"],
  ["Compressor de vídeos", "vídeos de até 50 MB"],
  ["Imagem para SVG e Lista em imagem", "até 3 por dia"],
];

export const PREMIUM_FEATURES = [
  "Todas as ferramentas sem limite diário",
  "Geração de dados em lote, com exportação em CSV, JSON e Excel",
  `Até ${BATCH_MAX} CPFs ou CNPJs por vez e validação de listas e planilhas`,
  "Massa de teste com escolha de campos e exportação em SQL",
  "Lista de compras, favoritos, histórico e modelos salvos na nuvem, em qualquer dispositivo",
  `Analisador de relatórios do Mobills, com gráficos e diagnóstico com IA`,
  "Analisador de fatura do cartão Nubank, com parcelas futuras, comparação entre meses e diagnóstico com IA",
  `Até ${AI_ANALYSES_PER_MONTH} análises com IA por mês, somando o Mobills e a fatura`,
];
