import { browserId } from './store.js';
const BASE = import.meta.env.VITE_API_URL ?? 'https://testprep-cnn.vercel.app';

/** Parsed reply, { error } when the backend refuses, null when it is unreachable. */
async function post(path, body) {
  try {
    const res = await fetch(`${BASE}/api/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ browser: browserId(), ...body }),
      signal: AbortSignal.timeout(6000),
    });
    return await res.json();
  } catch {
    return null;
  }
}

/** graded: { correct: boolean }, opinion: { opinion: any }. Reply: { total, correctPct } or { total, tally } */
export const sendAnswer = (test, question, body) => post('answer', { test, question, ...body });
/** Reply: { name } or error 'taken' | 'invalid' | 'blocked' | 'rate' */
export const claimName = (name) => post('name', { name });
/** best: { score, pct } or nothing to only read. Reply: { name, total, rows: [{ rank, name, score, pct, me }] } */
export const leaderboard = (test, best) => post('leaderboard', { test, ...(best && { score: best.score, pct: best.pct }) });
/** One step of a live game, see api/live.js. The reply also has `error` when the step was refused. */
export const liveCall = (room, action, body) => post('live', { room, action, ...body });
/** Everyone's results together. Reply: { <test>: { top, pct } }, pct is the average. Null when unreachable. */
export async function stats() {
  try {
    const res = await fetch(`${BASE}/api/stats`, { signal: AbortSignal.timeout(6000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}
