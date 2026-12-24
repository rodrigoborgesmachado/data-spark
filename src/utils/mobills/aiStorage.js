const STORAGE_KEY = "dataSpark.mobills.ai.v1";

export function loadAiStorage() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { overrides: value?.overrides || {}, diagnosis: Array.isArray(value?.diagnosis?.items) ? value.diagnosis : null };
  } catch {
    return { overrides: {}, diagnosis: null };
  }
}

export function saveAiStorage(value) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* Sem armazenamento, o diagnóstico vale só nesta visita. */ }
}
