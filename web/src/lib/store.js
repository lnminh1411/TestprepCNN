const PREFIX = 'tpc:';
const memory = new Map(); // private windows and full disks: keep working for this visit

export function load(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? (memory.get(key) ?? fallback) : JSON.parse(raw);
  } catch {
    return memory.get(key) ?? fallback;
  }
}

export function save(key, value) {
  memory.set(key, value);
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch { /* kept in memory */ }
}

export function remove(key) {
  memory.delete(key);
  try {
    localStorage.removeItem(PREFIX + key);
  } catch { /* nothing stored */ }
}

const defaults = { theme: 'system', music: false, sound: true, memes: true, volume: 0.3 };
let settings = { ...defaults, ...load('settings', {}) };
const listeners = new Set();
export const getSettings = () => settings;
export function setSettings(patch) {
  settings = { ...settings, ...patch };
  save('settings', { ...load('settings', {}), ...patch }); // only what the student changed, so new defaults reach everyone else
  listeners.forEach((fn) => fn(settings));
}
/** Returns an unsubscribe function. */
export function onSettings(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// The id behind the username. The cookie is the main copy, localStorage restores it if the cookie is gone.
export function browserId() {
  const id = document.cookie.match(/(?:^|; )tpc_id=([0-9a-f-]{36})/)?.[1] ?? load('browser') ?? crypto.randomUUID();
  save('browser', id);
  document.cookie = `tpc_id=${id}; path=${import.meta.env.BASE_URL}; max-age=${400 * 86400}; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
  return id;
}
