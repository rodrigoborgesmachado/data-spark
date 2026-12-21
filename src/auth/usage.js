import { useState } from "react";
import { LIMITS } from "../routes/plans";
import { useAuth } from "./AuthContext";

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

export function useDailyLimit(key) {
  const { premium } = useAuth();
  const [blocked, setBlocked] = useState(false);
  function allow() {
    if (premium) return true;
    const usage = readUsage();
    const used = usage.counts[key] || 0;
    if (used >= LIMITS[key].max) {
      setBlocked(true);
      return false;
    }
    usage.counts[key] = used + 1;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
    } catch { /* Count only for this visit. */ }
    return true;
  }
  return { allow, blocked: blocked && !premium, limit: LIMITS[key] };
}
