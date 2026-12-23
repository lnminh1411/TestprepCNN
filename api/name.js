import { isBlocked } from './_lib/blocklist.js';
import { handler } from './_lib/body.js';
import { db } from './_lib/db.js';
import { preflight } from './_lib/http.js';
import { hit, LIMIT, underLimit } from './_lib/rate.js';

// Latin letters only, so a name cannot be faked with look-alike letters from another alphabet.
const NAME = /^[\p{Script=Latin}\d ._-]{2,20}$/u;

export const OPTIONS = preflight;

/** Claims or changes the name of this browser. Names are unique, ignoring case, spaces, dots, dashes and underscores. */
export const POST = handler(async ({ browser, name }, { ok, fail }) => {
  if (typeof name !== 'string') return fail(400, 'invalid');
  const clean = name.normalize('NFKC').trim().replace(/\s+/g, ' ').replace(/[ÐƉ]/g, 'Đ').replace(/[ðɖ]/g, 'đ');
  if (!NAME.test(clean)) return fail(400, 'invalid');
  const key = clean.toLowerCase().replace(/[ ._-]/g, '');
  if (!key) return fail(400, 'invalid');
  if (isBlocked(clean)) return fail(422, 'blocked');
  const sql = db();
  try {
    const [[{ n }]] = await sql.transaction([
      hit(sql, browser),
      sql`INSERT INTO players (browser, name, name_key) SELECT ${browser}::uuid, ${clean}::text, ${key}::text WHERE ${underLimit(sql, browser)}
        ON CONFLICT (browser) DO UPDATE SET name = excluded.name, name_key = excluded.name_key, updated_at = now()`,
    ]);
    return n > LIMIT ? fail(429, 'rate') : ok({ name: clean });
  } catch (e) {
    if (e.code === '23505') return fail(409, 'taken');
    throw e;
  }
});
