// Each test guards a fixed bug or a behaviour checked by hand. The message says which, so a failure explains itself.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parse } from 'smol-toml';
import { isBlocked } from '../api/_lib/blocklist.js';
import { checkMath } from '../web/plugins/check-math.js';
import { readTests } from '../web/plugins/read-tests.js';
import { memeUrl } from '../web/src/fun/meme-url.js';
import { pickOrder, seeded } from '../web/src/game/session.js';
import { maxScore, scoreAnswer, speedLeft } from '../web/src/game/scoring.js';
import { rich } from '../web/src/lib/rich.js';
import { normalizeTest } from '../web/src/lib/test-schema.js';
import { equivalent, parse as readMath, toTex } from '../web/src/questions/_math.js';
import { TYPES } from '../web/src/questions/types.js';

const errorsOf = (questions) => normalizeTest({ title: 't', section: 's', questions }, 't').errors;
const math = (a, b, positive) => equivalent(readMath(a), readMath(b), positive);

test('published tests are valid', () => {
  const { tests, errors } = readTests('web/public/tests');
  assert.deepEqual([...errors, ...checkMath(tests)], [], 'every test.toml must pass, or the site build fails');
});

test('scoring matches the agreed rules', () => {
  const base = { share: 1, speed: 1, streak: 0, score: 5000 };
  const points = (o) => scoreAnswer({ ...base, ...o }).points;
  assert.equal(points({}), 1000, 'agreed: 600 + 400 for speed');
  assert.equal(points({ speed: 0, streak: 9 }), 850, 'agreed: streak bonus stops at 250');
  assert.equal(points({ share: 0.5, streak: 3 }), 500, 'agreed: part of the answer gives part of the points, no streak bonus');
  assert.equal(points({ share: 0, power: 'jeopardy' }), -600, 'agreed: wrong with double or nothing loses 600');
  assert.equal(points({ share: 0, power: 'jeopardy', score: 200 }), -200, 'agreed: the score never drops below 0');
  assert.equal(scoreAnswer({ ...base, share: 0, streak: 4, power: 'streak_saver' }).streak, 4, 'agreed: streak saver keeps the streak');
  assert.equal(points({ streak: 99, power: 'double', supersonic: true }), maxScore(1), 'API rejects scores above maxScore, so it must be the real maximum');
});

test('pinned questions come first, in file order', () => {
  const list = [...Array(50)].map((_, i) => ({ id: `q${i}`, kind: 'graded', pinned: i % 5 === 0 || undefined }));
  const orders = ['a', 'b', 'c'].map((seed) => pickOrder(list, seeded(seed)));
  const pinned = list.filter((q) => q.pinned).map((q) => q.id);
  for (const o of orders) {
    assert.deepEqual(o.slice(0, 10), pinned, 'agreed: the 10 fundamental questions are always asked first, in the same order');
    assert.equal(new Set(o).size, 50, 'no question may be lost or repeated');
  }
  assert.notDeepEqual(orders[0].slice(10), orders[1].slice(10), 'agreed: the questions behind them are shuffled');
});

test('fill_blank accepts both Vietnamese tone placements', () => {
  const grade = (answer, typed) => TYPES.fill_blank.grade({ answers: [answer] }, [typed]);
  for (const [a, b] of [['hóa học', 'hoá học'], ['thủy phân', 'thuỷ phân'], ['Khỏe', 'khoẻ']]) assert.equal(grade(a, b), 1, `bug: "${b}" was wrong for "${a}", it depends on the keyboard`);
  assert.equal(grade('của', 'cua'), 0, 'tones must still count');
  assert.equal(grade('quý', 'quy'), 0, 'tones must still count');
});

test('author mistakes are reported', () => {
  const ask = { id: 'q', type: 'true_false', answer: true };
  assert.match(errorsOf(parse('questions = [{ id = "q", type = "true_false", answer = true, prompt = "$3 \\times 4$" }]').questions).join(), /broken backslash/, 'bug: "\\times" in a normal TOML string became a tab and the build passed');
  assert.match(errorsOf({ ...ask, prompt: 'x' }).join(), /needs at least one \[\[questions\]\]/, 'bug: [questions] instead of [[questions]] crashed with an unclear message');
  assert.match(errorsOf([{ id: 'v', type: 'interactive_video', youtube: 'https://youtu.be/abcdefghijk', questions: [{ ...ask, prompt: 'x', at: 5 }] }]).join(), /11-character/, 'bug: a YouTube link passed the build and the video never played');
  assert.match(errorsOf([{ id: 'm', type: 'multiple_choice', prompt: 'x', options: ['a', 'a'], answer: 0 }]).join(), /same as an earlier/, 'bug: a student could pick the right text and be marked wrong');
});

test('markup may wrap a formula, and student or author HTML stays text', () => {
  assert.match(rich('**Cho $x$ và**'), /^<strong>Cho .*<\/strong>$/s, 'bug: ** around a formula was shown literally');
  assert.ok(!rich('<img src=x onerror=alert(1)>').includes('<img'), 'author text must never become HTML');
});

test('math answers', () => {
  assert.ok(math('3x(x-2)', '3x^2-6x'), 'equal expressions in another form are right');
  assert.ok(!math('3x^2-6', '3x^2-6x'));
  assert.ok(math('sqrt(ab)', 'sqrt(a)sqrt(b)', true), 'bug: right answers for positive variables were marked wrong');
  assert.equal(toTex(readMath('x(-2y)')), 'x \\left(-2 y\\right)', 'bug: the preview dropped the brackets and showed x - 2y');
});

test('blocklist', () => {
  for (const bad of ['địt mẹ', 'đ.ị.t', 'fuuuck', 'vcl']) assert.ok(isBlocked(bad), `${bad} must be blocked`);
  for (const good of ['các bạn', 'lớn', 'đèo', 'lon nước', 'class', 'buổi sáng']) assert.ok(!isBlocked(good), `ordinary word blocked: ${good}`);
});

test('Vietnamese meme captions do not wrap', () => {
  const url = memeUrl({ lang: 'vi', t: 'drake', text: ['Đọc kỹ đề', 'Bấm trong {sec} giây'] }, { sec: 7 });
  assert.ok(url.includes('font=notosans') && url.includes('%C2%A07%C2%A0'), 'bug: memegen.link cuts off the second line of wrapped Noto Sans text');
});

test('a half-finished test keeps its place when questions are replaced', async () => {
  const { newSession, loadSession, saveSession } = await import('../web/src/game/session.js');
  const make = (...ids) => ({ slug: 'why-session', questions: ids.map((id) => ({ id, kind: 'graded', pinned: true })) });
  const s = newSession(make('a', 'b', 'c', 'd'));
  saveSession({ ...s, i: 2, score: 900 });
  const r = loadSession(make('a', 'c', 'd', 'e'));
  assert.deepEqual([r?.order, r?.i, r?.score], [['a', 'c', 'd', 'e'], 1, 900],
    'Why: replacing 2 GDQP-AN questions (2026-12-28) would have sent every student who was partway through back to question 1. Removed questions drop out, new ones come last.');
});

test('live game: boxes come every 10 questions, extras stay, fresh powerups are replaced', async () => {
  const why = 'verified 2026-12-30 with 35 simulated players: round rules of the live quiz the class plays on 31/12';
  const { answerQuestion, boxDue, BOXES, held, newState, openBox } = await import('../web/src/game/live.js');
  const seen = new Set();
  for (let game = 0; game < 1000; game++) {
    let state = newState(), score = 1000;
    assert.equal(held(state).length, 3, why);
    for (let i = 0; i < 10; i++) {
      assert.equal(boxDue(state), false, why);
      ({ state, score } = answerQuestion(state, score, { time: 20 }, { share: 1, ms: 0 }));
    }
    assert.equal(boxDue(state), true, why);
    const next = openBox(state, score, game % 3, 150);
    const result = next.opened.boxes[next.opened.choice];
    seen.add(result);
    assert.equal(next.score, Math.round(score * BOXES[result].times), why);
    assert.equal(held(next.state).length, result === 'power' ? 4 : 3, why);
    assert.equal(boxDue(next.state), false, why);
    assert.equal(held(openBox({ ...next.state, i: 20 }, 0, 0, 20).state).length, next.state.extra.length, `${why}: no new powerups after the last question`);
  }
  assert.equal(seen.size, Object.keys(BOXES).length, `${why}: every result must be possible`);
});

test('live game: the class moves from round to round together', async () => {
  const why = 'verified 2026-12-30 with 35 simulated players: 2/3 of the class must finish a round, then 1/3 of those can skip the rest';
  const { lateState, mayAnswer, orderOf, playable, raiseShield, shielded, tally } = await import('../web/src/game/live.js');
  assert.deepEqual([tally(35, 23, 0).voting, tally(35, 24, 0).voting, tally(35, 24, 7).over, tally(35, 24, 8).over, tally(35, 35, 0).over, tally(35, 23, 35).over, tally(0, 0, 0).over], [false, true, false, true, true, false, false], why);
  assert.deepEqual([mayAnswer({ i: 9 }, 1), mayAnswer({ i: 10 }, 1), mayAnswer({ i: 10 }, 2)], [true, false, true], why);
  assert.deepEqual([mayAnswer({ i: 10 }, playable({ n: 2, rest: true })), mayAnswer({ i: 10 }, playable({ n: 2, rest: false }))], [false, true], 'verified 2026-12-31 with 35 simulated players: between two rounds nobody can answer until the host goes on');
  assert.deepEqual([lateState(4).i, lateState(4).box], [30, 3], `${why}: who comes late starts in the running round`);
  const questions = Array.from({ length: 40 }, (_, i) => ({ id: `q${i}`, pinned: i < 20 || undefined }));
  const a = orderOf(questions, 'room', 'a'), b = orderOf(questions, 'room', 'b');
  assert.deepEqual(a.slice(0, 20).map((id) => +id.slice(1) < 20).includes(false), false, `${why}: the basics fill the first rounds`);
  for (let r = 0; r < 4; r++) assert.deepEqual(a.slice(r * 10, r * 10 + 10).sort(), b.slice(r * 10, r * 10 + 10).sort(), `${why}: a round has the same questions for everyone`);
  assert.deepEqual([shielded(raiseShield({}, 1000), 45_999), shielded(raiseShield({}, 1000), 46_000)], [true, false], 'the shield holds for 45 seconds');
});
