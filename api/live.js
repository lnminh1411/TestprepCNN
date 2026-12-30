import { createHash, timingSafeEqual } from 'node:crypto';
import { answerQuestion, boxDue, openBox, newState, orderOf, spend, stealFrom } from '../web/src/game/live.js';
import { handler } from './_lib/body.js';
import { db } from './_lib/db.js';
import { preflight } from './_lib/http.js';
import { findQuestion, lives, questionsOf } from './_lib/questions.js';

// One live game per catalog entry. Its room is the test's slug. The test room has a secret key as its name.
// Players may join at any time, but only the host's password (LIVE_HOST_PASSWORD) starts or pauses the game.
const digest = (text) => createHash('sha256').update(text).digest();
const sha = (text) => digest(text).toString('hex');
const isHost = (password) => Boolean(process.env.LIVE_HOST_PASSWORD) && typeof password === 'string' && timingSafeEqual(digest(password), digest(process.env.LIVE_HOST_PASSWORD));
function findRoom(room) {
  for (const live of lives) {
    if (room === live.test || (live.preview && sha(room) === live.preview)) return live;
  }
  return null;
}

const TRIES = 8;
const num = (v, max) => (Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : null);

const readMe = (sql, room, browser) => sql`SELECT name, score::float8 AS score, state, v, done FROM live_players WHERE room = ${room} AND browser = ${browser}`;

/** Runs step(me) on the newest row and saves what it returns, unless someone changed the row in between. Then it tries again. */
async function change(sql, room, browser, total, step) {
  for (let n = 0; n < TRIES; n++) {
    const [me] = await readMe(sql, room, browser);
    if (!me) return { error: 'not_joined' };
    const next = step(me);
    if (!next.state) return next;
    const done = next.state.i >= total && !boxDue(next.state);
    const rows = await sql`UPDATE live_players SET score = ${next.score}, state = ${JSON.stringify(next.state)}::jsonb, done = ${done}, v = v + 1, seen_at = now(), scored_at = now()
      WHERE room = ${room} AND browser = ${browser} AND v = ${me.v} RETURNING v`;
    if (rows.length) return next;
  }
  throw new Error('live: too many changes at once');
}

/** Everything the page needs. Marks the player as present. `since`: last event the page has shown. */
async function snapshot(sql, room, browser, since) {
  const [, [me], rows, events, [game]] = await sql.transaction([
    sql`UPDATE live_players SET seen_at = now() WHERE room = ${room} AND browser = ${browser} AND seen_at < now() - interval '8 seconds'`,
    readMe(sql, room, browser),
    sql`SELECT name, score::float8 AS score, (state->>'i')::int AS i, done, browser = ${browser} AS me, rank() OVER (ORDER BY score DESC)::int AS rank, count(*) OVER ()::int AS total
      FROM live_players WHERE room = ${room} ORDER BY score DESC, scored_at LIMIT 100`,
    since === null
      ? sql`SELECT coalesce(max(id), 0)::float8 AS id, NULL AS kind, NULL AS data FROM live_events WHERE room = ${room}`
      : sql`SELECT id::float8 AS id, kind, data FROM live_events WHERE room = ${room} AND browser = ${browser} AND id > ${since} ORDER BY id LIMIT 20`,
    sql`SELECT open FROM live_rooms WHERE room = ${room}`,
  ]);
  return {
    open: game?.open ?? false, me: me ?? null, total: rows[0]?.total ?? 0, rows: rows.map(({ total, ...r }) => r),
    last: events.at(-1)?.id ?? since, events: events.filter((e) => e.kind),
  };
}

/** Steal and shake. rid is the page's id for this use, so a repeated request does not act twice. */
async function act(sql, room, browser, kind, rid) {
  for (let n = 0; n < TRIES; n++) {
    const [me] = await readMe(sql, room, browser);
    if (!me) return { error: 'not_joined' };
    if (me.state.act?.rid === rid) return { act: me.state.act };
    const state = spend(me.state, kind);
    if (!state) return { error: 'not_held' };
    // Someone who left for good is no target, someone who finished still has points to lose.
    const others = await sql`SELECT browser, name, score::float8 AS score, v FROM live_players
      WHERE room = ${room} AND browser <> ${browser} AND (seen_at > now() - interval '40 seconds' ${kind === 'steal' ? sql`OR done` : sql`AND NOT done`}) ${kind === 'steal' ? sql`AND score > 0` : sql``}
      ORDER BY random() LIMIT 10`;
    if (!others.length) return { act: { rid, kind, none: true } };
    const target = others[0];
    const { percent, amount } = kind === 'steal' ? stealFrom(target.score) : { percent: 0, amount: 0 };
    const result = { rid, kind, to: target.name, names: others.map((o) => o.name).sort(), percent, amount };
    // One lock per room, or two players who steal from each other would wait for each other.
    const [, [{ changed }]] = await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(hashtext(${room}))`,
      sql`WITH pair AS (
          SELECT a.browser AS a, b.browser AS b FROM live_players a JOIN live_players b ON b.room = a.room
          WHERE a.room = ${room} AND a.browser = ${browser} AND a.v = ${me.v} AND b.browser = ${target.browser} AND (b.v = ${target.v} OR ${kind} = 'shake') FOR UPDATE
        ), saved AS (
          UPDATE live_players p SET
            score = p.score + CASE WHEN p.browser = pair.a THEN ${amount}::bigint ELSE -${amount}::bigint END,
            state = CASE WHEN p.browser = pair.a THEN ${JSON.stringify({ ...state, act: result })}::jsonb ELSE p.state END,
            v = p.v + 1, scored_at = now(), seen_at = CASE WHEN p.browser = pair.a THEN now() ELSE p.seen_at END
          FROM pair WHERE p.room = ${room} AND p.browser IN (pair.a, pair.b) RETURNING 1
        ), told AS (
          INSERT INTO live_events (room, browser, kind, data)
          SELECT ${room}, pair.b, ${kind}, ${JSON.stringify({ from: me.name, percent, amount })}::jsonb FROM pair
        ) SELECT count(*)::int AS changed FROM saved`,
    ]);
    if (changed === 2) return { act: result };
  }
  throw new Error('live: too many changes at once');
}

export const OPTIONS = preflight;

/**
 * Body { browser, room, action, since? }. Every reply is a snapshot: { open, me, total, rows, last, events }.
 * join | state | host { password, open? } | answer { i, share, ms, power, supersonic } | box { round, choice } | steal { rid } | shake { rid }
 * All actions may be sent again after a lost reply, they count once.
 */
export const POST = handler(async ({ browser, room, action, since, ...body }, { ok, fail }) => {
  const live = typeof room === 'string' && room.length <= 64 ? findRoom(room) : null;
  if (!live) return fail(404, 'not_found');
  const sql = db();
  const total = questionsOf(live.test).length;
  let extra = {};

  if (['answer', 'box', 'steal', 'shake'].includes(action)) {
    const [game] = await sql`SELECT open FROM live_rooms WHERE room = ${room}`;
    if (!game?.open) return fail(423, 'paused');
  }

  if (action === 'join') {
    const rows = await sql`INSERT INTO live_players (room, browser, name, state) SELECT ${room}, browser, name, ${JSON.stringify(newState())}::jsonb FROM players WHERE browser = ${browser}
      ON CONFLICT (room, browser) DO UPDATE SET name = excluded.name, seen_at = now() RETURNING 1`;
    if (!rows.length) return fail(409, 'no_name');
  } else if (action === 'host') {
    if (!isHost(body.password)) {
      await new Promise((done) => setTimeout(done, 700)); // slows down guessing
      return fail(403, 'password');
    }
    if (typeof body.open === 'boolean') await sql`INSERT INTO live_rooms (room, open) VALUES (${room}, ${body.open}) ON CONFLICT (room) DO UPDATE SET open = excluded.open, changed_at = now()`;
  } else if (action === 'answer') {
    const i = body.i, share = num(body.share, 1), ms = num(body.ms, 1e7);
    if (!Number.isInteger(i) || share === null || ms === null || (body.power != null && typeof body.power !== 'string')) return fail(400, 'invalid');
    const order = orderOf(questionsOf(live.test), room, browser);
    extra = await change(sql, room, browser, total, (me) => {
      if (i < me.state.i) return {}; // counted before
      if (i > me.state.i || i >= total || boxDue(me.state)) return { error: 'out_of_step' };
      const { state, score } = answerQuestion(me.state, me.score, findQuestion(live.test, order[i]), { share, ms, power: body.power ?? null, supersonic: body.supersonic === true });
      return { state, score };
    });
  } else if (action === 'box') {
    const { round, choice } = body;
    if (!Number.isInteger(round) || ![0, 1, 2].includes(choice)) return fail(400, 'invalid');
    extra = await change(sql, room, browser, total, (me) => {
      if (round === me.state.box) return {};
      if (round !== me.state.box + 1 || !boxDue(me.state)) return { error: 'out_of_step' };
      const { state, score } = openBox(me.state, me.score, choice, total);
      return { state, score };
    });
  } else if (action === 'steal' || action === 'shake') {
    if (typeof body.rid !== 'string' || body.rid.length > 40) return fail(400, 'invalid');
    extra = await act(sql, room, browser, action, body.rid);
  } else if (action !== 'state') return fail(400, 'invalid');

  if (extra.error === 'not_joined') return fail(409, 'not_joined');
  const reply = await snapshot(sql, room, browser, Number.isFinite(since) ? since : null);
  return ok({ ...reply, ...(extra.error && { error: extra.error }), ...(extra.act && { act: extra.act }) });
});
