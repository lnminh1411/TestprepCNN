import { handler } from './_lib/body.js';
import { db } from './_lib/db.js';
import { preflight } from './_lib/http.js';
import { topScore } from './_lib/questions.js';
import { hit, LIMIT, underLimit } from './_lib/rate.js';

const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;

export const OPTIONS = preflight;

/**
 * Body { browser, test, score?, pct? }. With a score: keeps the best one, for browsers that have a name.
 * Returns { name, total, rows: [{ rank, name, score, pct, me }] }: the top 20, plus this browser when it is lower.
 * It is a POST because the browser id is the player's only proof of who they are and must stay out of URLs.
 */
export const POST = handler(async ({ browser, test, score, pct }, { ok, fail }) => {
  const max = typeof test === 'string' ? topScore(test) : null;
  if (max == null) return fail(404, 'not_found');
  const sql = db();
  const queries = [hit(sql, browser)];
  if (score !== undefined) {
    if (!int(score, 2 ** 31 - 1) || !int(pct, 100)) return fail(400, 'invalid');
    // Above the maximum: a best from a longer version of this test. Still show the board.
    if (score <= max) queries.push(sql`INSERT INTO scores (browser, test, score, pct) SELECT browser, ${test}::text, ${score}::int, ${pct}::int FROM players
      WHERE browser = ${browser} AND ${underLimit(sql, browser)}
      ON CONFLICT (browser, test) DO UPDATE SET score = excluded.score, pct = excluded.pct, updated_at = now() WHERE excluded.score > scores.score OR scores.score > ${max}`);
  }
  queries.push(sql`SELECT name FROM players WHERE browser = ${browser}`, sql`
    WITH board AS (
      SELECT p.name, s.score, s.pct, s.browser = ${browser} AS me,
        row_number() OVER (ORDER BY s.score DESC, s.pct DESC, s.updated_at)::int AS rank, count(*) OVER ()::int AS total
      FROM scores s JOIN players p USING (browser) WHERE s.test = ${test} AND s.score <= ${max}
    ) SELECT * FROM board WHERE rank <= 20 OR me ORDER BY rank`);
  const results = await sql.transaction(queries);
  if (results[0][0].n > LIMIT) return fail(429, 'rate');
  const board = results.at(-1);
  return ok({ name: results.at(-2)[0]?.name ?? null, total: board[0]?.total ?? 0, rows: board.map(({ total, ...row }) => row) });
});
