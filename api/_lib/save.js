import { db } from './db.js';
import { hit, LIMIT, underLimit } from './rate.js';

/** Stores one answer and reads the class stats in one round trip. Returns null when the browser is over the limit. */
export async function saveAnswer({ browser, test, question, correct = null, opinion = null }) {
  const sql = db();
  const graded = correct !== null;
  const value = graded ? null : JSON.stringify(opinion);
  // A graded answer keeps the first try, an opinion keeps the latest
  const allowed = sql`
    SELECT ${browser}::uuid, ${test}::text, ${question}::text, ${correct}::boolean, ${value}::jsonb WHERE ${underLimit(sql, browser)}`;
  const save = graded
    ? sql`INSERT INTO answers (browser, test, question, correct, opinion) ${allowed} ON CONFLICT DO NOTHING`
    : sql`INSERT INTO answers (browser, test, question, correct, opinion) ${allowed}
        ON CONFLICT (browser, test, question) DO UPDATE SET correct = NULL, opinion = excluded.opinion, updated_at = now()`;
  const stats = graded
    ? sql`SELECT count(*)::int AS total, coalesce(round(100.0 * count(*) FILTER (WHERE correct) / nullif(count(*), 0)), 0)::int AS "correctPct"
        FROM answers WHERE test = ${test} AND question = ${question} AND correct IS NOT NULL`
    : sql`SELECT opinion AS value, count(*)::int AS n
        FROM answers WHERE test = ${test} AND question = ${question} AND opinion IS NOT NULL GROUP BY opinion`;
  const queries = [hit(sql, browser), save, stats];
  if (Math.random() < 0.01) queries.push(sql`DELETE FROM rate WHERE minute < now() - interval '1 hour'`);

  const [[{ n }], , rows] = await sql.transaction(queries);
  return n > LIMIT ? null : rows;
}
