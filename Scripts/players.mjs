// Who is playing now, who played earlier, and who joined but left early. Only reads.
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
const MIN_ANSWERS = 3; // fewer means someone who joined and left, or only just started
const groups = { playing: [], played: [], brief: [] };
let visits = 0;
for (const p of people) {
  p.tests = tests.filter((t) => t.browser === p.browser);
  const answered = p.tests.reduce((n, t) => n + (t.answered ?? 0), 0);
  if (!answered && !p.name) visits++;
  else groups[answered < MIN_ANSWERS ? 'brief' : p.active ? 'playing' : 'played'].push(p);
}
const list = (title, group) => {
  console.log(`${title}: ${group.length}`);
  for (const p of group) {
    console.log(`  ${p.name ?? '(no name)'}, last seen ${time(p.last)}`);
    for (const t of p.tests) console.log(`      ${t.test}: ${t.answered ?? 0} answered, ${t.correct ?? 0} right first time${t.score == null ? '' : `, best ${t.score} points (${t.pct}%)`}`);
  }
  console.log();
};
list('Playing now (seen in the last 5 minutes)', groups.playing);
list('Played earlier', groups.played);
list(`Left early or just started (under ${MIN_ANSWERS} answers)`, groups.brief);
console.log(`Opened a test page only: ${visits}`);
