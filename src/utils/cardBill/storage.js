const STORAGE_KEY = "dataSpark.cardBills.v1";

export function loadCardBills() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      bills: Array.isArray(value?.bills) ? value.bills.filter((bill) => bill?.month && Array.isArray(bill.items)) : [],
      overrides: value?.overrides || {},
    };
  } catch {
    return { bills: [], overrides: {} };
  }
}

export function saveCardBills(value) {
  try {
    if (value.bills.length || Object.keys(value.overrides).length) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
