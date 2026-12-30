import { readTests } from '../../web/plugins/read-tests.js';
import { maxScore } from '../../web/src/game/scoring.js';

// A plain relative path: with join(process.cwd(), ...) Vercel would bundle every media file too. Only the TOML files are
// deployed (includeFiles), so "file not found" errors for media are expected here. CI checks the tests.
const { tests, catalog } = readTests('web/public/tests');
const questions = new Map(Object.values(tests).flatMap((t) => t.questions.map((q) => [`${t.slug}/${q.id}`, q])));

export const findQuestion = (test, id) => questions.get(`${test}/${id}`);

/** Null for an unknown test. */
export const topScore = (slug) => (Object.hasOwn(tests, slug) ? maxScore(tests[slug].questions.filter((q) => q.kind === 'graded').length) : null);

/** The live games: { title, test, questions, opens, preview }, see catalog.toml. */
export const lives = catalog.map((s) => s.live).filter(Boolean);
export const questionsOf = (slug) => tests[slug].questions;
