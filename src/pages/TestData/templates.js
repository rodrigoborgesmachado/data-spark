const STORAGE_KEY = "dataSpark.dataTemplates.v1";
export const TEMPLATES_MAX = 30;

export function readTemplates() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter((item) => item?.id && typeof item.name === "string" && item.config) : [];
  } catch {
    return [];
  }
}

export function saveTemplates(templates) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  } catch { /* Keep the templates for this session. */ }
}
