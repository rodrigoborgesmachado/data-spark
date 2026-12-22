import { fetchUserData, saveUserData } from "../services/auth";

export const CLOUD_EVENT = "dataspark:cloud";
const KEYS = { favorites: "dataSpark.favorites.v1", shoppingList: "dataSpark.shoppingList.v1", dataTemplates: "dataSpark.dataTemplates.v1" };
let sync = { token: "", version: 0, data: {}, timer: null };

function readLocal(name) {
  try {
    return JSON.parse(localStorage.getItem(KEYS[name]) || "null");
  } catch {
    return null;
  }
}

function writeLocal(name, value) {
  try {
    localStorage.setItem(KEYS[name], JSON.stringify(value));
  } catch { /* The value stays in the cloud. */ }
  window.dispatchEvent(new CustomEvent(CLOUD_EVENT, { detail: name }));
}

async function flush() {
  const { token } = sync;
  if (!token) return;
  try {
    sync.version = (await saveUserData(token, sync.data, sync.version)).version;
  } catch (error) {
    if (error.status !== 409 || sync.token !== token) return;
    sync.version = (await fetchUserData(token)).version;
    sync.version = (await saveUserData(token, sync.data, sync.version)).version;
  }
}

export async function startCloud(token) {
  const remote = await fetchUserData(token);
  sync = { token, version: remote.version, data: remote.data, timer: null };
  let changed = false;
  for (const name of Object.keys(KEYS)) {
    if (remote.data[name] != null) writeLocal(name, remote.data[name]);
    else {
      const local = readLocal(name);
      if (local != null) {
        sync.data = { ...sync.data, [name]: local };
        changed = true;
      }
    }
  }
  if (changed) await flush();
}

export function stopCloud() {
  clearTimeout(sync.timer);
  sync = { token: "", version: 0, data: {}, timer: null };
}

export function pushCloud(name, value) {
  if (!sync.token || JSON.stringify(sync.data[name]) === JSON.stringify(value)) return;
  sync.data = { ...sync.data, [name]: value };
  clearTimeout(sync.timer);
  sync.timer = setTimeout(() => flush().catch(() => {}), 1500);
}

export function onCloudChange(name, callback) {
  const listener = (event) => { if (event.detail === name) callback(); };
  window.addEventListener(CLOUD_EVENT, listener);
  return () => window.removeEventListener(CLOUD_EVENT, listener);
}
