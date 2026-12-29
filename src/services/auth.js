export const PEDIDOS_URL = (import.meta.env.VITE_PEDIDOS_API_URL || "https://api-pedido.sunsalesystem.com.br").replace(/\/$/, "");
export const PROJECT_KEY = import.meta.env.VITE_PEDIDOS_PROJECT_KEY || "data-spark";
export const PREMIUM_OFFER = "data-spark-anual";

const STORAGE_KEY = "dataSpark.session.v1";
const projectUrl = () => `${PEDIDOS_URL}/public/${encodeURIComponent(PROJECT_KEY)}`;
const normalizeEmail = (email) => email.trim().toLowerCase();
const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));

export function loadSession() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return value?.token && value?.email ? value : null;
  } catch {
    return null;
  }
}

export function storeSession(session) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* Keep the session only in memory. */ }
}

async function call(path, init, fallback) {
  let response;
  try {
    response = await fetch(`${projectUrl()}${path}`, { ...init, headers: { "Content-Type": "application/json", ...init.headers } });
  } catch {
    throw new Error("Não foi possível conectar ao servidor de contas. Tente novamente.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.Message || fallback);
    error.status = response.status;
    throw error;
  }
  return data;
}

const authorized = (token, init = {}) => ({ ...init, headers: { Authorization: `Bearer ${token}`, ...init.headers } });

function toSession(data) {
  if (!data?.Token || !data.User?.Email) throw new Error("O servidor retornou uma sessão inválida.");
  return { token: data.Token, email: normalizeEmail(data.User.Email), name: data.User.Name || "" };
}

export async function login(email, password) {
  if (!validEmail(email)) throw new Error("Informe um e-mail válido.");
  if (!password) throw new Error("Informe sua senha.");
  return toSession(await call("/auth/login", { method: "POST", body: JSON.stringify({ UserName: normalizeEmail(email), Password: password }) }, "Não foi possível entrar."));
}

export async function register(name, email, password) {
  if (!name.trim()) throw new Error("Informe seu nome.");
  if (!validEmail(email)) throw new Error("Informe um e-mail válido.");
  if (password.length < 6) throw new Error("A senha deve ter ao menos 6 caracteres.");
  return toSession(await call("/auth/register", { method: "POST", body: JSON.stringify({ Name: name.trim(), Email: normalizeEmail(email), Password: password }) }, "Não foi possível criar a conta."));
}

export async function renewSession(token) {
  return toSession(await call("/auth/renew", authorized(token, { method: "POST", signal: AbortSignal.timeout(10000) }), "Não foi possível renovar a sessão."));
}

export async function recoverPassword(email) {
  if (!validEmail(email)) throw new Error("Informe um e-mail válido.");
  await call("/auth/recover", { method: "POST", body: JSON.stringify({ Email: normalizeEmail(email), Returnurl: `${location.origin}/conta` }) }, "Não foi possível solicitar a recuperação de senha.");
}

export async function fetchProfile(token, signal) {
  try {
    const data = await call("/me", authorized(token, { signal }), "Não foi possível conferir sua conta.");
    return {
      email: normalizeEmail(data?.Email || ""),
      name: data?.Name || "",
      premium: data?.Subscription?.Active === true,
      expiresAt: data?.Subscription?.Expiresat || null,
    };
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export async function fetchPremiumOffer() {
  const data = await call("/offers", {}, "Não foi possível carregar o plano.");
  const offer = (Array.isArray(data) ? data : []).find((item) => item.Key === PREMIUM_OFFER);
  return offer ? { name: offer.Name, amount: Number(offer.Amount), durationDays: offer.Durationdays || 365 } : null;
}

export async function startCheckout(token, coupon = "") {
  const data = await call("/me/orders", authorized(token, {
    method: "POST",
    body: JSON.stringify({ Offerkey: PREMIUM_OFFER, Returnurl: `${location.origin}/conta?retorno=1`, ...(coupon.trim() && { Couponcode: coupon.trim().toUpperCase() }) }),
  }), "Não foi possível iniciar o pagamento.");
  if (!data?.Checkouturl) throw new Error("O servidor não retornou o link de pagamento.");
  return data.Checkouturl;
}

export async function fetchUserData(token) {
  const data = await call("/me/data", authorized(token), "Não foi possível carregar seus dados.");
  return { data: data?.Data && typeof data.Data === "object" ? data.Data : {}, version: data?.Dataversion || 0 };
}

export async function saveUserData(token, data, version) {
  const result = await call("/me/data", authorized(token, { method: "PUT", body: JSON.stringify({ Data: data, Dataversion: version }) }), "Não foi possível salvar seus dados.");
  return { data: result?.Data || data, version: result?.Dataversion ?? version + 1 };
}
