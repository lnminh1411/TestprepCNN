const KEY = 'tpc:reloaded';
const mainScript = (doc) => doc.querySelector('script[type="module"][src]')?.getAttribute('src');

/**
 * True when a newer version of the site is out, once per version. Browsers keep the page for 10 minutes,
 * and an old page asks for files the last deploy removed. Fetching with 'reload' also replaces the kept copy.
 */
export async function outdated() {
  try {
    const res = await fetch(import.meta.env.BASE_URL, { cache: 'reload', signal: AbortSignal.timeout(6000) });
    if (!res.ok) return false;
    const next = mainScript(new DOMParser().parseFromString(await res.text(), 'text/html'));
    if (!next || next === mainScript(document) || sessionStorage.getItem(KEY) === next) return false;
    sessionStorage.setItem(KEY, next); // never reload twice for the same version
    return true;
  } catch {
    return false; // offline, or storage is blocked
  }
}
