const RENEWAL_INTERVAL = 24 * 60 * 60 * 1000;

export async function renewStoredSession(token, load, renew) {
  const current = load();
  if (current?.token !== token || Date.now() - (current.renewedAt || 0) < RENEWAL_INTERVAL) return null;
  try {
    const next = await renew(token);
    return load()?.token === token ? { ...next, renewedAt: Date.now() } : null;
  } catch {
    return null;
  }
}
