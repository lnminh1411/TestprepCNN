import { db } from './_lib/db.js';
import { json, preflight } from './_lib/http.js';

export const OPTIONS = preflight;

export async function GET(request) {
  try {
    await db()`SELECT 1`;
    return json(request, 200, { ok: true });
  } catch (e) {
    console.error(e);
    return json(request, 503, { ok: false });
  }
}
