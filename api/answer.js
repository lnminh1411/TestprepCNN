import { TYPES } from '../web/src/questions/types.js';
import { isBlocked } from './_lib/blocklist.js';
import { handler } from './_lib/body.js';
import { preflight } from './_lib/http.js';
import { findQuestion } from './_lib/questions.js';
import { saveAnswer } from './_lib/save.js';

const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

export const OPTIONS = preflight;

export const POST = handler(async ({ browser, test, question, ...body }, { ok, fail }) => {
  if (typeof test !== 'string' || typeof question !== 'string') return fail(400, 'invalid');
  const q = findQuestion(test, question);
  if (!q) return fail(404, 'not_found');
  const key = { browser, test, question };

  if (q.kind === 'graded') {
    if (typeof body.correct !== 'boolean') return fail(400, 'invalid');
    const rows = await saveAnswer({ ...key, correct: body.correct });
    return rows ? ok(rows[0]) : fail(429, 'rate');
  }
  if (q.kind !== 'opinion') return fail(400, 'invalid');

  const type = TYPES[q.type];
  const opinion = type.clean(q, body.opinion) ?? null;
  const texts = strings(opinion);
  // Postgres jsonb rejects NUL and broken surrogate pairs
  if (opinion === null || texts.some((s) => s.includes('\0') || !s.isWellFormed())) return fail(400, 'invalid');
  if (texts.some(isBlocked)) return fail(422, 'blocked');
  const rows = await saveAnswer({ ...key, opinion });
  if (!rows) return fail(429, 'rate');
  return ok({ total: rows.reduce((sum, r) => sum + r.n, 0), tally: type.tally(q, rows) });
});
