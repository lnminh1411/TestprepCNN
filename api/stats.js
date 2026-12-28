import { db } from './_lib/db.js';
import { topScore } from './_lib/questions.js';

/** Public totals of everyone on the leaderboards: { <test>: { top, pct } }, pct is the average. No names, no ids, so any site may read it. */
export async function GET() {
  const reply = (status, body, cache) => Response.json(body, { status, headers: { 'access-control-allow-origin': '*', 'cache-control': cache } });
  try {
    const sql = db();
    const slugs = (await sql`SELECT DISTINCT test FROM scores`).map((r) => r.test).filter((t) => topScore(t) != null);
    // Scores above the maximum come from a longer version of the test, the leaderboard hides them too
    const rows = await sql`SELECT s.test, max(s.score)::int AS top, round(avg(s.pct))::int AS pct
      FROM scores s JOIN players p USING (browser) JOIN unnest(${slugs}::text[], ${slugs.map(topScore)}::int[]) AS m(test, max) ON m.test = s.test AND s.score <= m.max
      GROUP BY s.test`;
    return reply(200, Object.fromEntries(rows.map(({ test, ...r }) => [test, r])), 'public, max-age=0, s-maxage=30, stale-while-revalidate=300');
  } catch (e) {
    console.error(e);
    return reply(503, { error: 'server' }, 'no-store');
  }
}
