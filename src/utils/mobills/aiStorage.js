const STORAGE_KEY = "dataSpark.mobills.ai.v1";

export function loadAiStorage(storageKey = STORAGE_KEY) {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return { overrides: value?.overrides || {}, diagnosis: Array.isArray(value?.diagnosis?.items) ? value.diagnosis : null };
  } catch {
    return { overrides: {}, diagnosis: null };
  }
}

export function saveAiStorage(value, storageKey = STORAGE_KEY) {
  try {
    if (value) localStorage.setItem(storageKey, JSON.stringify(value));
    else localStorage.removeItem(storageKey);
  } catch { /* Sem armazenamento, o diagnóstico vale só nesta visita. */ }
}
