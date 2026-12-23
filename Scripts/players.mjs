// Who is playing: people active in the last 5 minutes, then everyone with their tests. Only reads.
// node --env-file=.env.local Scripts/players.mjs
import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);
const [people, tests] = await sql.transaction([
  sql`WITH seen AS (
        SELECT browser, updated_at AS at FROM answers UNION ALL SELECT browser, minute FROM rate
        UNION ALL SELECT browser, updated_at FROM players UNION ALL SELECT browser, updated_at FROM scores)
      SELECT s.browser, p.name, max(s.at) AS last, max(s.at) > now() - interval '5 minutes' AS active
      FROM seen s LEFT JOIN players p USING (browser) GROUP BY s.browser, p.name ORDER BY last DESC`,
  sql`SELECT browser, test, a.answered, a.correct, s.score, s.pct
      FROM (SELECT browser, test, count(*)::int AS answered, count(*) FILTER (WHERE correct)::int AS correct FROM answers GROUP BY browser, test) a
      FULL JOIN scores s USING (browser, test) ORDER BY test`,
], { readOnly: true });

const time = (d) => new Date(d).toLocaleString('vi', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' });
console.log(`Active in the last 5 minutes: ${people.filter((p) => p.active).length}. All: ${people.length}, with a name: ${people.filter((p) => p.name).length}.\n`);
for (const p of people) {
  console.log(`${p.active ? '* ' : '  '}${p.name ?? '(no name)'}, last seen ${time(p.last)}`);
  for (const t of tests.filter((x) => x.browser === p.browser)) {
    console.log(`      ${t.test}: ${t.answered ?? 0} answered, ${t.correct ?? 0} right first time${t.score == null ? '' : `, best ${t.score} points (${t.pct}%)`}`);
  }
}
