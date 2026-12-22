const STORAGE_KEY = "dataSpark.usage.v1";
const today = () => new Date().toLocaleDateString("sv-SE");

function readUsage() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return value?.date === today() && value.counts ? value : { date: today(), counts: {} };
  } catch {
    return { date: today(), counts: {} };
  }
}

export function getUsed(key) {
  return readUsage().counts[key] || 0;
}

export function saveUsed(key, value) {
  const usage = readUsage();
  usage.counts[key] = value;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
  } catch { /* Count only for this visit. */ }
}
