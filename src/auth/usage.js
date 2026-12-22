import { useState } from "react";
import { LIMITS } from "../routes/plans";
import { useAuth } from "./AuthContext";
import { getUsed, saveUsed } from "./dailyUsage";

export function useDailyLimit(key) {
  const { profile, premium } = useAuth();
  const limit = LIMITS[key];
  const [used, setUsed] = useState(() => getUsed(key));
  const [blocked, setBlocked] = useState(false);
  function save(value) {
    saveUsed(key, value);
    setUsed(value);
  }
  function allow() {
    if (premium) return true;
    const current = getUsed(key);
    setUsed(current);
    setBlocked(current >= limit.max);
    return current < limit.max;
  }
  function count() {
    if (!premium) save(getUsed(key) + 1);
  }
  function fail(error) {
    if (!premium && error?.limitReached) save(limit.max);
  }
  return {
    allow,
    count,
    fail,
    limit,
    blocked: blocked && !premium,
    remaining: premium || profile === undefined ? null : Math.max(0, limit.max - used),
  };
}
