// Small wrapper around localStorage with a key prefix and JSON values.
import { STORAGE_PREFIX } from './config.js';

function safe(fn, fallback) {
  try { return fn(); } catch (e) { return fallback; }
}

export const storage = {
  get(key, fallback = null) {
    const raw = safe(() => localStorage.getItem(STORAGE_PREFIX + key), null);
    if (raw === null || raw === undefined) return fallback;
    return safe(() => JSON.parse(raw), fallback);
  },
  set(key, value) {
    safe(() => localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value)));
  },
  remove(key) {
    safe(() => localStorage.removeItem(STORAGE_PREFIX + key));
  },
  getRaw(key) {
    return safe(() => localStorage.getItem(STORAGE_PREFIX + key), null);
  },
  setRaw(key, value) {
    safe(() => localStorage.setItem(STORAGE_PREFIX + key, value));
  },
};

export function getSettings() {
  return Object.assign({ lang: 'en', muted: false }, storage.get('settings', {}));
}
export function saveSettings(patch) {
  storage.set('settings', Object.assign(getSettings(), patch));
}
export function getUnlocked() { return storage.get('unlocked', {}); }
export function unlock(fighterId) {
  const u = getUnlocked();
  if (u[fighterId]) return false;
  u[fighterId] = true;
  storage.set('unlocked', u);
  return true;
}
