export const BASE = 600, SPEED = 400, CALC_SLOWER = 3, STREAK_STEP = 50, STREAK_MAX = 250, JEOPARDY_LOSS = 600, SUPERSONIC_MS = 20_000;

/** Highest possible score: full speed and streak bonus with 2X and Supersonic on every graded question. */
export const maxScore = (graded) => graded * (BASE + SPEED + STREAK_MAX) * 3;

/** Share of the speed points left after thinking for `ms`: 1 at the start, 0 after `time` seconds, or 3 times that for a calculation. */
export const speedLeft = (ms, { time, calc }) => Math.max(0, 1 - ms / (time * 1000 * (calc ? CALC_SLOWER : 1)));

/** Pure. share: 0..1 correct. speed: 0..1 from speedLeft(). power: powerup id used on this question or null. */
export function scoreAnswer({ share, speed, streak, score, power = null, supersonic = false }) {
  const full = share >= 1;
  let next = full ? streak + 1 : power === 'streak_saver' ? streak : 0;
  if (full && power === 'streak_booster') next += 3;
  let points = Math.round(share * (BASE + SPEED * speed));
  if (full) points += Math.min(STREAK_MAX, STREAK_STEP * (next - 1));
  if (power === 'double' || (power === 'jeopardy' && full)) points *= 2;
  if (supersonic) points = Math.round(points * 1.5);
  if (power === 'jeopardy' && !full) points = -Math.min(score, JEOPARDY_LOSS);
  return { points, streak: next, score: score + points, full };
}
