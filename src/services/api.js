import { loadSession } from "./auth";
import { isValidCnpj, normalizeCnpj } from "../utils/cnpj";

const BASE_URL = "https://apisunsale.azurewebsites.net";
const LIMIT_STATUS = [402, 429];

function withSession(headers) {
  const session = loadSession();
  return session ? { ...headers, Authorization: `Bearer ${session.token}` } : headers;
}

async function limitError(res, fallback) {
  const data = LIMIT_STATUS.includes(res.status) ? await res.json().catch(() => null) : null;
  return Object.assign(new Error(data?.message || fallback), { limitReached: data?.success === false });
}

/**
 * Fetches JSON and returns the *first* meaningful object.
 * Works for payloads like { object: [...] } or just objects.
 */
export async function getFirstObject(path, params = {}) {
  const qs = new URLSearchParams(params);
  const url = `${BASE_URL}${path}${qs.toString() ? `?${qs}` : ""}`;

  const res = await fetch(url, { headers: withSession({ accept: "text/plain" }) });
  if (!res.ok) throw await limitError(res, `API error: ${res.status}`);

  const data = await res.json();
  if (Array.isArray(data?.object)) return data.object[0] ?? null;
  if (data?.object && typeof data.object === "object") return data.object;
  return data;
}

export async function getList(path, params = {}) {
  const qs = new URLSearchParams(params);
  const res = await fetch(`${BASE_URL}${path}?${qs}`, { headers: withSession({ accept: "text/plain" }) });
  if (!res.ok) throw await limitError(res, `API error: ${res.status}`);
  const data = await res.json();
  return Array.isArray(data?.object) ? data.object : [];
}

/**
 * Fetch company data by CNPJ using backend proxy (ReceitaWS).
 * Accepts formatted CNPJ, numeric or alphanumeric, and strips punctuation before querying.
 */
export async function fetchCompanyByCnpj(rawCnpj) {
  const cnpj = normalizeCnpj(rawCnpj);

  if (!cnpj) throw new Error("Informe um CNPJ.");
  if (cnpj.length !== 14) throw new Error("CNPJ deve ter 14 caracteres.");
  if (!isValidCnpj(cnpj)) throw new Error("CNPJ inválido. Confira os caracteres digitados.");

  const url = `${BASE_URL}/api/ReceitaCnpj/${cnpj}`;
  const res = await fetch(url, { headers: withSession({ accept: "application/json" }) });

  if (!res.ok) {
    throw await limitError(res, `Erro na consulta (${res.status}).`);
  }

  const data = await res.json();
  if (data?.status && data.status !== "OK") {
    throw new Error(data?.message || "Consulta nao autorizada.");
  }

  return data;
}

/**
 * Resumo e dicas de economia com IA a partir dos totais do Mobills.
 */
export async function fetchSpendingAnalysis(payload) {
  let res;
  try {
    res = await fetch(`${BASE_URL}/api/AnaliseGastos`, {
      method: "POST",
      headers: withSession({ accept: "application/json", "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Tente novamente.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || (res.status === 429 ? "Muitas tentativas seguidas. Aguarde um minuto e tente de novo." : "Não foi possível gerar a análise. Tente novamente."));
  }
  return data;
}

/**
 * Fetch national ranking of names (IBGE).
 */
export async function fetchNameRanking() {
  const url = "https://servicodados.ibge.gov.br/api/v2/censos/nomes/ranking";
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar ranking (${res.status}).`);
  return res.json();
}

/**
 * Fetch historical frequencies of a given name (IBGE).
 */
export async function fetchNameHistory(rawName) {
  const name = String(rawName ?? "").trim();
  if (!name) throw new Error("Informe um nome.");
  const url = `https://servicodados.ibge.gov.br/api/v2/censos/nomes/${encodeURIComponent(
    name
  )}`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar nome (${res.status}).`);
  return res.json();
}

/**
 * Fetch Brazilian holidays for a given year.
 */
export async function fetchHolidays(year) {
  const y = Number(year);
  if (!y || Number.isNaN(y)) throw new Error("Informe um ano valido.");
  const url = `https://brasilapi.com.br/api/feriados/v1/${y}`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar feriados (${res.status}).`);
  return res.json();
}

/**
 * Fetch list of banks (BrasilAPI).
 */
export async function fetchBanks() {
  const url = "https://brasilapi.com.br/api/banks/v1";
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar bancos (${res.status}).`);
  return res.json();
}

/**
 * Fetch a single bank by code (BrasilAPI).
 */
export async function fetchBankByCode(code) {
  const c = String(code ?? "").trim();
  if (!c) throw new Error("Informe o codigo do banco.");
  const url = `https://brasilapi.com.br/api/banks/v1/${encodeURIComponent(c)}`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Banco nao encontrado (${res.status}).`);
  return res.json();
}

/**
 * Fetch CEP info using backend proxy (ViaCep).
 */
export async function fetchCep(rawCep) {
  const cep = String(rawCep ?? "").replace(/\D/g, "");
  if (!cep) throw new Error("Informe um CEP.");
  if (cep.length !== 8) throw new Error("CEP deve ter 8 digitos.");

  const url = `${BASE_URL}/api/ViaCep/${cep}`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar CEP (${res.status}).`);
  return res.json();
}

/**
 * FIPE: brands by vehicle type (carros, motos, caminhoes).
 */
export async function fetchFipeBrands(type = "carros") {
  const url = `https://parallelum.com.br/fipe/api/v1/${type}/marcas`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar marcas (${res.status}).`);
  return res.json();
}

/**
 * FIPE: models for a brand.
 */
export async function fetchFipeModels(brandCode, type = "carros") {
  const b = String(brandCode || "").trim();
  if (!b) throw new Error("Informe a marca.");
  const url = `https://parallelum.com.br/fipe/api/v1/${type}/marcas/${encodeURIComponent(
    b
  )}/modelos`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar modelos (${res.status}).`);
  return res.json();
}

/**
 * FIPE: years for a model.
 */
export async function fetchFipeYears(brandCode, modelCode, type = "carros") {
  const b = String(brandCode || "").trim();
  const m = String(modelCode || "").trim();
  if (!b || !m) throw new Error("Informe marca e modelo.");
  const url = `https://parallelum.com.br/fipe/api/v1/${type}/marcas/${encodeURIComponent(
    b
  )}/modelos/${encodeURIComponent(m)}/anos`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar anos (${res.status}).`);
  return res.json();
}

/**
 * FIPE: price for a specific year.
 */
export async function fetchFipePrice(brandCode, modelCode, yearCode, type = "carros") {
  const b = String(brandCode || "").trim();
  const m = String(modelCode || "").trim();
  const y = String(yearCode || "").trim();
  if (!b || !m || !y) throw new Error("Informe marca, modelo e ano.");
  const url = `https://parallelum.com.br/fipe/api/v1/${type}/marcas/${encodeURIComponent(
    b
  )}/modelos/${encodeURIComponent(m)}/anos/${encodeURIComponent(y)}`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar preco (${res.status}).`);
  const data = await res.json();
  // Normalize keys to keep UI simple
  return {
    marca: data?.Marca,
    modelo: data?.Modelo,
    valor: data?.Valor,
    anoModelo: data?.AnoModelo,
    combustivel: data?.Combustivel,
    mesReferencia: data?.MesReferencia,
    codigoFipe: data?.CodigoFipe,
  };
}

/**
 * Tribunais da API de comunicacoes do CNJ, agrupados por estado.
 */
export async function fetchCnjCourts() {
  const res = await fetch("https://comunicaapi.pje.jus.br/api/v1/comunicacao/tribunal", { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`Erro ao buscar tribunais (${res.status}).`);
  const data = await res.json();
  return data
    .map((state) => ({ name: state.nomeEstado, courts: state.instituicoes.map(({ sigla, nome }) => ({ code: sigla, name: nome })) }))
    .sort((a, b) => (b.name === "Nacional") - (a.name === "Nacional") || a.name.localeCompare(b.name, "pt-BR"));
}

/**
 * Consulta comunicacoes CNJ por numero da OAB e intervalo de datas.
 */
export async function fetchCnjCommunications({
  numeroOab,
  dataInicio,
  dataFim,
  ufOab,
  siglaTribunal,
  pagina = 1,
  itensPorPagina = 10,
}) {
  const oab = String(numeroOab ?? "").replace(/\D/g, "");
  if (!oab) throw new Error("Informe o numero da OAB.");
  if (!ufOab) throw new Error("Informe a UF da OAB.");
  if (!dataInicio || !dataFim) {
    throw new Error("Informe data inicial e final.");
  }

  const params = new URLSearchParams({
    numeroOab: oab,
    dataDisponibilizacaoInicio: dataInicio,
    dataDisponibilizacaoFim: dataFim,
    ufOab,
    pagina: String(pagina),
    itensPorPagina: String(itensPorPagina),
  });

  const proxyParams = new URLSearchParams({ dataInicio, dataFim, ufOab, pagina: String(pagina), itensPorPagina: String(itensPorPagina) });
  if (siglaTribunal) [params, proxyParams].forEach((item) => item.set("siglaTribunal", siglaTribunal));
  let res = await fetch(`${BASE_URL}/api/Cnj/${oab}?${proxyParams}`, { headers: withSession({ accept: "application/json" }) }).catch(() => null);
  if (res && LIMIT_STATUS.includes(res.status)) {
    const error = await limitError(res, `Erro na consulta (${res.status}).`);
    if (error.limitReached) throw error;
  }
  if (!res?.ok) res = await fetch(`https://comunicaapi.pje.jus.br/api/v1/comunicacao?${params.toString()}`, { headers: { accept: "application/json" } });
  if (!res.ok) {
    throw new Error(`Erro na consulta (${res.status}).`);
  }

  const data = await res.json();
  if (data?.status && data.status !== "success") {
    throw new Error(data?.message || "Consulta nao autorizada.");
  }

  return data;
}
