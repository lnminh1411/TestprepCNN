import { ALL_POWERUPS, SHIELD_MS } from './powerups.js';
import { seeded, shuffled } from './random.js';
import { scoreAnswer, speedLeft } from './scoring.js';

// The rules of a live game. Pure: the server keeps the real state, the page uses the same code to show points at once.
export const ROUND = 10, FRESH = 3, STEAL_MIN = 15, STEAL_MAX = 30, TOP_SCORE = 1e15;

/** `times` works on the total score. `weight` is the chance in percent, highest at x1.25. */
export const BOXES = {
  x3: { times: 3, weight: 2 }, x275: { times: 2.75, weight: 3 }, x25: { times: 2.5, weight: 4 }, x225: { times: 2.25, weight: 5 },
  x2: { times: 2, weight: 8 }, x175: { times: 1.75, weight: 11 }, x15: { times: 1.5, weight: 15 }, x125: { times: 1.25, weight: 20 },
  x1: { times: 1, weight: 10 }, x075: { times: 0.75, weight: 7 }, x05: { times: 0.5, weight: 4 }, power: { times: 1, weight: 11 },
};

const pick = (list, random) => list[Math.floor(random() * list.length)];

/** A random powerup, one that is not held yet as long as there is one. */
function drawOne(held, random) {
  const all = Object.keys(ALL_POWERUPS);
  const fresh = all.filter((id) => !held.includes(id));
  return pick(fresh.length ? fresh : all, random);
}
function drawRound(extra, random) {
  const base = [];
  while (base.length < FRESH) base.push(drawOne([...extra, ...base], random));
  return base;
}

/** i: answered questions. base: powerups of this round. extra: powerups from boxes, kept until used. box: rounds whose box is open. */
export const newState = (random = Math.random) => ({ i: 0, streak: 0, rights: 0, shares: 0, box: 0, base: drawRound([], random), extra: [] });

/** Everyone gets the same 10 questions in a round, each in their own order. The pinned ones (the basics) fill the first rounds. */
export function orderOf(questions, room, browser) {
  const random = seeded(room), mine = seeded(`${room}:${browser}`);
  const ids = [true, false].flatMap((first) => shuffled(questions.filter((q) => Boolean(q.pinned) === first), random)).map((q) => q.id);
  return Array.from({ length: Math.ceil(ids.length / ROUND) }, (_, r) => shuffled(ids.slice(r * ROUND, (r + 1) * ROUND), mine)).flat();
}

/** A round opens for everyone at once. When 2/3 of the players have finished it, those may vote to skip the rest. */
export const mayAnswer = (state, round) => state.i < round * ROUND;
/** The last round that may be played. During the break before round n that is n - 1. */
export const playable = ({ n, rest }) => (rest ? n - 1 : n);
export function tally(players, finished, votes) {
  const need = Math.ceil((players * 2) / 3), votesNeed = Math.ceil(need / 3);
  const voting = players > 0 && finished >= need && finished < players;
  return { players, finished, need, votes, votesNeed, voting, over: players > 0 && (finished >= players || (voting && votes >= votesNeed)) };
}
/** Someone who comes in later starts with the round that is running. */
export const lateState = (round, random = Math.random) => ({ ...newState(random), i: (round - 1) * ROUND, box: round - 1 });

export const shielded = (state, now) => (state.shield ?? 0) > now;
/** The time that is left on a running shield is kept. */
export const raiseShield = (state, now) => ({ ...state, shield: Math.max(now, state.shield ?? 0) + SHIELD_MS });

export const boxDue = (state) => state.i > 0 && state.i % ROUND === 0 && state.box < state.i / ROUND;
export const held = (state) => [...state.base, ...state.extra];

/** Without the powerup, or null when the player does not hold it. */
export function spend(state, id) {
  for (const from of ['base', 'extra']) {
    const at = state[from].indexOf(id);
    if (at >= 0) return { ...state, [from]: state[from].toSpliced(at, 1) };
  }
  return null;
}

/** share: 0 to 1. ms: thinking time. power: used on this question. supersonic: still active when answered. */
export function answerQuestion(state, score, q, { share, ms, power = null, supersonic = false }) {
  const after = (power && spend(state, power)) || state;
  const used = after === state ? null : power;
  const r = scoreAnswer({ share, speed: speedLeft(ms, q), streak: state.streak, score, power: used, supersonic: supersonic || used === 'supersonic' });
  return { points: r.points, score: Math.min(TOP_SCORE, r.score), state: { ...after, i: state.i + 1, streak: r.streak, rights: state.rights + (r.full ? 1 : 0), shares: state.shares + share } };
}

/** Takes one result out of the pool, by weight. */
function drawBox(pool, random) {
  let left = random() * pool.reduce((sum, id) => sum + BOXES[id].weight, 0);
  const at = pool.findIndex((id) => (left -= BOXES[id].weight) < 0);
  return pool.splice(at, 1)[0];
}

/** Three different results, the player gets boxes[choice]. The last box has no powerup, there is no question left to use it on. */
export function openBox(state, score, choice, total, random = Math.random) {
  const last = state.i >= total;
  const pool = Object.keys(BOXES).filter((id) => !last || id !== 'power');
  const result = drawBox(pool, random); // first, so its chance is exactly its weight
  const boxes = [drawBox(pool, random), drawBox(pool, random)].toSpliced(choice, 0, result);
  const extra = [...state.extra];
  const gained = result === 'power' ? drawOne(extra, random) : null;
  if (gained) extra.push(gained);
  const box = state.box + 1;
  const opened = { round: box, choice, boxes, gained, before: score, after: Math.min(TOP_SCORE, Math.round(score * BOXES[result].times)) };
  return { score: opened.after, opened, state: { ...state, box, extra, base: last ? [] : drawRound(extra, random), opened } };
}

/** What the host can drop on everyone. Handled in api/live.js, shown by live/game.js. */
export const DROPS = {
  gift: { name: 'Thả powerup', icon: 'gift', text: 'Mỗi người thêm 1 powerup ngẫu nhiên', good: true },
  strip: { name: 'Mất powerup', icon: 'dismiss_circle', text: 'Mỗi người mất 1 powerup' },
  tax: { name: 'Thu thuế', icon: 'money', text: 'Mỗi người mất 10% điểm' },
  quake: { name: 'Động đất', icon: 'phone_vibrate', text: 'Rung màn hình cả phòng' },
  flip: { name: 'Lật ngược', icon: 'arrow_repeat_all', text: 'Màn hình lộn ngược 8 giây' },
  blur: { name: 'Mất kính', icon: 'weather_moon', text: 'Màn hình mờ 8 giây' },
};
export const TAX = 0.1;

/** Whole percent of the victim's score. The power of 1.5 makes low values a bit more likely. */
export function stealFrom(score, random = Math.random) {
  const percent = STEAL_MIN + Math.floor(random() ** 1.5 * (STEAL_MAX - STEAL_MIN + 1));
  return { percent, amount: Math.max(1, Math.round((score * percent) / 100)) };
}
