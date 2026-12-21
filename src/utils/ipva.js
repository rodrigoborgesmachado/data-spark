export const IPVA_YEAR = 2027;

export const VEHICLE_TYPES = [
  { key: "carros", label: "Carro, caminhonete ou utilitário" },
  { key: "motos", label: "Moto" },
  { key: "caminhoes", label: "Caminhão ou ônibus" },
];

export const PROPULSIONS = [
  { key: "combustao", label: "Gasolina, flex ou etanol" },
  { key: "diesel", label: "Diesel" },
  { key: "hibrido", label: "Híbrido" },
  { key: "eletrico", label: "100% elétrico" },
];

export const POWERS = [
  { key: "ate1000", label: "Motor 1.0 (até 1.000 cc ou 80 cv)" },
  { key: "ate100", label: "Até 100 cv" },
  { key: "ate160", label: "De 101 a 160 cv" },
  { key: "ate180", label: "De 161 a 180 cv" },
  { key: "acima180", label: "Acima de 180 cv" },
];

export const MOTO_CCS = [
  { key: 150, label: "Até 150 cc" },
  { key: 170, label: "De 151 a 170 cc" },
  { key: 9999, label: "Acima de 170 cc" },
];

export const IPVA_RULES = [
  { uf: "AC", name: "Acre", year: 2026, source: "https://sefaz.ac.gov.br/", carros: 2, motos: 1, caminhoes: 1, exemptAge: 20, discount: 10, installments: 5 },
  { uf: "AL", name: "Alagoas", year: 2026, source: "https://www.sefaz.al.gov.br/ipva", carros: [{ power: "ate1000", rate: 2.75 }, { power: "ate160", rate: 3 }, { rate: 3.25 }], motos: 2, caminhoes: 1, eletrico: 0, exemptAge: 20, discount: 5, installments: null },
  { uf: "AM", name: "Amazonas", year: 2026, source: "https://online.sefaz.am.gov.br/", carros: [{ power: "ate1000", rate: 1.5 }, { rate: 2 }], motos: 1.5, caminhoes: 1, eletrico: 1.5, hibrido: 1.5, motoExemptCc: 165, exemptAge: 16, discount: 10, installments: null, note: "A Assembleia aprovou alíquotas de 3% e 4% para carros e 2% para elétricos e híbridos, que valem 90 dias após a publicação da lei. Até lá seguem as alíquotas de 2026." },
  { uf: "AP", name: "Amapá", year: 2026, source: "https://www.sefaz.ap.gov.br/", carros: [{ power: "ate1000", rate: 1.5 }, { rate: 3 }], motos: 1.5, caminhoes: 1.5, eletrico: 0, exemptAge: 11, discount: 20, installments: 6, note: "A isenção de elétricos vale para veículos adquiridos até 31/12/2026." },
  { uf: "BA", name: "Bahia", year: 2027, source: "https://www.sefaz.ba.gov.br/", carros: 2.5, diesel: 3, motos: 1, caminhoes: 1, eletrico: [{ value: 300000, rate: 0 }, { rate: 2.5 }], exemptAge: 16, discount: 15, installments: 5, note: "Desconto de 15% na cota única até 12/02/2027 ou de 8% até o vencimento da primeira cota." },
  { uf: "CE", name: "Ceará", year: 2027, source: "https://www.sefaz.ce.gov.br/ipva/", carros: [{ power: "ate100", rate: 2.5 }, { power: "ate180", rate: 3 }, { rate: 3.5 }], motos: 2, caminhoes: 1, exemptAge: 16, discount: 5, installments: null, note: "Participantes do programa Sua Nota Tem Valor podem ter mais 5% de desconto." },
  { uf: "DF", name: "Distrito Federal", year: 2027, source: "https://www.economia.df.gov.br/", carros: 3, motos: 2, caminhoes: 1, eletrico: 0, exemptAge: 16, discount: 10, installments: 6, note: "A isenção de elétricos vale para veículos comprados no DF." },
  { uf: "ES", name: "Espírito Santo", year: 2027, source: "https://sefaz.es.gov.br/", carros: 2, motos: 1, caminhoes: 1, exemptAge: 16, discount: 15, installments: 6 },
  { uf: "GO", name: "Goiás", year: 2027, source: "https://goias.gov.br/economia/calendario-de-vencimentos/", carros: [{ power: "ate100", rate: 3 }, { rate: 3.75 }], motos: 3, caminhoes: 1.25, motoExemptCc: 150, motoExemptAge: 6, exemptAge: 15, discount: 8, installments: null, note: "Contribuintes da Nota Fiscal Goiana podem ter até 10% a mais de desconto." },
  { uf: "MA", name: "Maranhão", year: 2027, source: "https://www.sefaz.ma.gov.br/", carros: [{ value: 150000, rate: 2.5 }, { rate: 3 }], motos: [{ value: 10000, rate: 1 }, { rate: 2 }], caminhoes: 1, eletrico: 0, exemptAge: 16, discount: 10, installments: 3 },
  { uf: "MG", name: "Minas Gerais", year: 2027, source: "https://www.fazenda.mg.gov.br/", carros: 4, motos: 2, caminhoes: 1, exemptAge: 20, discount: 3, installments: 3 },
  { uf: "MS", name: "Mato Grosso do Sul", year: 2027, source: "https://www.sefaz.ms.gov.br/ipva/", carros: 3, motos: 2, caminhoes: 1.5, exemptAge: 16, discount: 15, installments: 5, note: "O desconto de 15% vale para a cota única paga até 28/12/2026." },
  { uf: "MT", name: "Mato Grosso", year: 2026, source: "https://www.sefaz.mt.gov.br/", carros: [{ power: "ate1000", rate: 2 }, { rate: 3 }], motos: 1, caminhoes: 1, exemptAge: 19, discount: 5, installments: 8 },
  { uf: "PA", name: "Pará", year: 2027, source: "https://www.sefa.pa.gov.br/", carros: 2.5, motos: 1, caminhoes: 1, eletrico: [{ value: 150000, rate: 0 }, { rate: 2.5 }], exemptAge: 16, discount: 5, installments: 3, note: "Quem não tem multas nos últimos dois anos pode ter até 15% de desconto no pagamento antecipado." },
  { uf: "PB", name: "Paraíba", year: 2027, source: "https://www.sefaz.pb.gov.br/", carros: 2.5, motos: 1.5, caminhoes: 1, eletrico: 0, motoExemptCc: 170, exemptAge: 16, discount: 10, installments: 3 },
  { uf: "PE", name: "Pernambuco", year: 2026, source: "https://www.sefaz.pe.gov.br/", carros: 2.4, motos: 2.4, caminhoes: 1, eletrico: [{ value: 150000, rate: 0 }, { rate: 2.4 }], exemptAge: 20, discount: 7, installments: 10 },
  { uf: "PI", name: "Piauí", year: 2026, source: "https://portal.sefaz.pi.gov.br/", carros: [{ value: 150000, rate: 2.5 }, { rate: 3 }], motos: 2, caminhoes: 1, eletrico: 0, exemptAge: 16, discount: 15, installments: 3, note: "Em 2026 o desconto foi de 15% até 30/01 ou 10% até 27/02." },
  { uf: "PR", name: "Paraná", year: 2027, source: "https://www.fazenda.pr.gov.br/", carros: 1.9, motos: 1.9, caminhoes: 1, motoExemptCc: 170, exemptAge: 20, discount: 6, installments: 5 },
  { uf: "RJ", name: "Rio de Janeiro", year: 2027, source: "https://portal.fazenda.rj.gov.br/ipva/", carros: 4, motos: 2, caminhoes: 1, eletrico: 0.5, hibrido: 1.5, exemptAge: 16, discount: 3, installments: 3 },
  { uf: "RN", name: "Rio Grande do Norte", year: 2026, source: "https://www.set.rn.gov.br/", carros: 3, motos: 2, caminhoes: 1, eletrico: 1.5, exemptAge: 11, discount: 5, installments: 7 },
  { uf: "RO", name: "Rondônia", year: 2026, source: "https://www.sefin.ro.gov.br/", carros: [{ power: "ate1000", rate: 2 }, { rate: 3 }], motos: 2, caminhoes: 1, exemptAge: 16, discount: 10, installments: null },
  { uf: "RR", name: "Roraima", year: 2026, source: "https://www.sefaz.rr.gov.br/", carros: 3, motos: 2, caminhoes: 1, exemptAge: 11, discount: 10, installments: 10 },
  { uf: "RS", name: "Rio Grande do Sul", year: 2027, source: "https://estado.rs.gov.br/upload/arquivos/202612/apresentacao-ipva-2027.pdf", carros: 3, motos: 2, caminhoes: 1, eletrico: 0, exemptAge: 21, discount: 3, installments: null, note: "O desconto de antecipação cai mês a mês até março. Os programas Bom Motorista e Bom Cidadão somam até 26,21% de desconto." },
  { uf: "SC", name: "Santa Catarina", year: 2027, source: "https://www.sef.sc.gov.br/", carros: 2, motos: 1, caminhoes: 1, exemptAge: 30, discount: 0, installments: 3 },
  { uf: "SE", name: "Sergipe", year: 2027, source: "https://www.sefaz.se.gov.br/", carros: [{ value: 120000, rate: 2.5 }, { rate: 3 }], motos: 2, caminhoes: 1, eletrico: 0, exemptAge: 16, discount: 10, installments: null, note: "O desconto de 10% vale para pagamentos até 31/03/2027." },
  { uf: "SP", name: "São Paulo", year: 2027, source: "https://portal.fazenda.sp.gov.br/servicos/ipva", carros: 4, motos: 2, caminhoes: 1.5, hibrido: [{ value: 250000, rate: 1 }, { rate: 4 }], exemptAge: 20, discount: 3, installments: 5, note: "A alíquota de 1% vale para híbridos flex ou a etanol que atendem à Lei 18.065/2024 e sobe até 4% em 2030." },
  { uf: "TO", name: "Tocantins", year: 2026, source: "https://ipva.to.gov.br/", carros: [{ power: "ate100", rate: 2.5 }, { rate: 3.5 }], motos: 2.5, caminhoes: 1.25, eletrico: 0, exemptAge: 30, discount: 10, installments: null, note: "A isenção de elétricos vale para veículos comprados no estado, mediante pedido." },
];

export function parseFipeValue(text) {
  const digits = String(text || "").replace(/[^\d,]/g, "").replace(",", ".");
  const value = Number(digits);
  return Number.isFinite(value) ? value : 0;
}

export function vehicleAge(modelYear, year = IPVA_YEAR) {
  const y = Number(modelYear);
  if (!y || y > year) return 0;
  return year - y;
}

function pickRate(tiers, { power, value }) {
  if (typeof tiers === "number") return tiers;
  const powerIndex = POWERS.findIndex((p) => p.key === power);
  const tier = tiers.find((t) => {
    if (t.power) return powerIndex <= POWERS.findIndex((p) => p.key === t.power);
    if (t.value) return value <= t.value;
    return true;
  });
  return tier.rate;
}

export function estimateIpva(rule, { type, propulsion, power, motoCc, value, modelYear }) {
  const age = vehicleAge(modelYear);
  if (age >= rule.exemptAge) {
    return { exempt: true, reason: `Veículos com ${rule.exemptAge} anos ou mais são isentos em ${rule.uf}.` };
  }
  if (type === "motos" && rule.motoExemptCc && motoCc <= rule.motoExemptCc && age >= (rule.motoExemptAge || 0)) {
    return { exempt: true, reason: `Motos de até ${rule.motoExemptCc} cc${rule.motoExemptAge ? ` com ${rule.motoExemptAge} anos ou mais` : ""} são isentas em ${rule.uf}.` };
  }

  let tiers = rule[type];
  if (type === "carros" && rule[propulsion] !== undefined) tiers = rule[propulsion];
  const rate = pickRate(tiers, { power, value });
  if (rate === 0) {
    return { exempt: true, reason: `Veículos 100% elétricos ${typeof rule.eletrico === "number" ? "" : "nesta faixa de valor "}são isentos em ${rule.uf}.` };
  }

  const total = Math.round(value * rate) / 100;
  const cash = Math.round(total * (100 - rule.discount)) / 100;
  return {
    exempt: false,
    rate,
    total,
    cash,
    installment: rule.installments ? Math.round((total / rule.installments) * 100) / 100 : null,
  };
}
