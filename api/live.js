import { createHash, timingSafeEqual } from 'node:crypto';
import { ALL_POWERUPS } from '../web/src/game/powerups.js';
import { answerQuestion, boxDue, DROPS, TAX, lateState, mayAnswer, openBox, orderOf, playable, raiseShield, ROUND, spend, stealFrom, tally } from '../web/src/game/live.js';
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
const HERE = '40 seconds'; // someone who was not seen for this long does not hold up the round
const num = (v, max) => (Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : null);

const readMe = (sql, room, browser) => sql`SELECT name, score::float8 AS score, state, v, done, vote FROM live_players WHERE room = ${room} AND browser = ${browser}`;

/** Runs step(me) on the newest row and saves what it returns, with an optional line { kind, ...data } for the host's log, unless someone changed the row in between. Then it tries again. */
async function change(sql, room, browser, total, step) {
  for (let n = 0; n < TRIES; n++) {
    const [me] = await readMe(sql, room, browser);
    if (!me) return { error: 'not_joined' };
    const next = step(me);
    if (!next.state) return next;
    const done = next.state.i >= total && !boxDue(next.state);
    const { kind = null, ...data } = next.log ?? {};
    const rows = await sql`WITH saved AS (
        UPDATE live_players SET score = ${next.score}, state = ${JSON.stringify(next.state)}::jsonb, done = ${done}, v = v + 1, seen_at = now(), scored_at = now()
        WHERE room = ${room} AND browser = ${browser} AND v = ${me.v} RETURNING name
      ), logged AS (
        INSERT INTO live_log (room, name, kind, data) SELECT ${room}, name, l.kind, l.data FROM saved, (VALUES (${kind}::text, ${JSON.stringify(data)}::jsonb), (CASE WHEN ${done} THEN 'done' END, '{}'::jsonb)) AS l (kind, data) WHERE l.kind IS NOT NULL
      ) SELECT 1 FROM saved`;
    if (rows.length) return next;
  }
  throw new Error('live: too many changes at once');
}

/**
 * Ends the round when tally() says so or `force`: everyone who is not done with it skips the rest. A skipped question gives
 * no points. Then the class rests until the host starts the next round. The same request from many players ends it once.
 */
async function endRound(sql, room, round, total, force) {
  const end = round * ROUND;
  const [, [{ ended }]] = await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(hashtext(${room}))`, // same lock as steals
    sql`WITH next AS (
        UPDATE live_rooms SET round = round + 1, rest = ${end < total}::boolean WHERE room = ${room} AND round = ${round} AND open AND NOT rest RETURNING room
      ), skipped AS (
        UPDATE live_players p SET state = p.state || jsonb_build_object('i', ${end}::int, 'box', greatest((p.state->>'box')::int, ${round - 1}::int)), v = p.v + 1
        FROM next WHERE p.room = next.room AND (p.state->>'i')::int < ${end}::int RETURNING p.browser, p.seen_at
      ), told AS (INSERT INTO live_events (room, browser, kind, data) SELECT ${room}, browser, 'skip', '{}'::jsonb FROM skipped
      ), logged AS (INSERT INTO live_log (room, name, kind, data)
        SELECT ${room}, 'Host', 'round', jsonb_build_object('round', ${round}::int, 'last', ${end >= total}::boolean, 'force', ${force}::boolean, 'skipped', (SELECT count(*) FROM skipped WHERE seen_at > now() - ${HERE}::interval)) FROM next
      ) SELECT count(*)::int AS ended FROM next`,
  ]);
  return ended > 0;
}

/** Players who finished the round against all who are here. Someone who finished the whole game counts as both. */
const countRound = (sql, room) => sql`SELECT g.open, g.round, g.rest, extract(epoch FROM g.ended_at)::float8 * 1000 AS ended, count(p.browser)::int AS players, count(*) FILTER (WHERE (p.state->>'i')::int >= g.round * ${ROUND}::int)::int AS finished,
    count(*) FILTER (WHERE p.vote = g.round AND (p.state->>'i')::int >= g.round * ${ROUND}::int)::int AS votes
  FROM live_rooms g LEFT JOIN live_players p ON p.room = g.room AND p.seen_at > now() - ${HERE}::interval WHERE g.room = ${room} GROUP BY g.open, g.round, g.rest, g.ended_at`;

/** Everything the page needs. Marks the player as present, but not the host, who only watches. `since`: last event the page has shown. */
async function snapshot(sql, room, browser, since, total, watching) {
  const reply = await look(sql, room, browser, since, watching);
  if (reply.open && reply.round.over && !reply.round.rest && reply.round.n * ROUND <= total && await endRound(sql, room, reply.round.n, total, false)) return look(sql, room, browser, since, watching);
  return reply;
}
async function look(sql, room, browser, since, watching) {
  const [, [me], rows, events, [game]] = await sql.transaction([
    sql`UPDATE live_players SET seen_at = now() WHERE room = ${room} AND browser = ${browser} AND seen_at < now() - interval '8 seconds' AND NOT ${watching}::boolean`,
    readMe(sql, room, browser),
    sql`SELECT name, score::float8 AS score, (state->>'i')::int AS i, done, browser = ${browser} AS me, rank() OVER (ORDER BY score DESC)::int AS rank, count(*) OVER ()::int AS total
      FROM live_players WHERE room = ${room} ORDER BY score DESC, scored_at LIMIT 100`,
    since === null
      ? sql`SELECT coalesce(max(id), 0)::float8 AS id, NULL AS kind, NULL AS data FROM live_events WHERE room = ${room}`
      : sql`SELECT id::float8 AS id, kind, data FROM live_events WHERE room = ${room} AND browser = ${browser} AND id > ${since} ORDER BY id LIMIT 20`,
    countRound(sql, room),
  ]);
  return {
    open: game?.open ?? false, ended: game?.ended ?? null, now: Date.now(), round: { n: game?.round ?? 1, rest: game?.rest ?? false, ...tally(game?.players ?? 0, game?.finished ?? 0, game?.votes ?? 0) }, me: me ?? null, total: rows[0]?.total ?? 0, rows: rows.map(({ total, ...r }) => r),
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
        AND coalesce((state->>'shield')::float8, 0) < ${Date.now()}::float8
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
        ), logged AS (
          INSERT INTO live_log (room, name, kind, data) SELECT ${room}, ${me.name}, ${kind}, ${JSON.stringify({ to: target.name, percent, amount })}::jsonb FROM pair
        ) SELECT count(*)::int AS changed FROM saved`,
    ]);
    if (changed === 2) return { act: result };
  }
  throw new Error('live: too many changes at once');
}

/** The host does something to everyone who is still playing. */
async function dropOn(sql, room, kind) {
  const ids = Object.keys(ALL_POWERUPS);
  const data = {
    gift: sql`jsonb_build_object('power', p.state->'extra'->-1)`, strip: sql`jsonb_build_object('power', o.first)`,
    tax: sql`jsonb_build_object('amount', o.score - p.score)`,
  }[kind];
  const set = {
    gift: sql`state = jsonb_set(p.state, '{extra}', (p.state->'extra') || to_jsonb((${ids}::text[])[1 + floor(random() * ${ids.length}::int)::int]))`,
    strip: sql`state = CASE WHEN p.state#>'{base,0}' IS NOT NULL THEN p.state #- '{base,0}' ELSE p.state #- '{extra,0}' END`,
    tax: sql`score = p.score - round(p.score * ${TAX}::numeric)::bigint`,
  }[kind];
  const safe = DROPS[kind].good ? sql`false` : sql`coalesce((state->>'shield')::float8, 0) > ${Date.now()}::float8`;
  const players = sql`SELECT browser, score, coalesce(state#>'{base,0}', state#>'{extra,0}') AS first FROM live_players WHERE room = ${room} AND NOT done AND NOT ${safe}`;
  const blocked = sql`INSERT INTO live_events (room, browser, kind, data) SELECT ${room}, browser, 'blocked', ${JSON.stringify({ kind })}::jsonb FROM live_players WHERE room = ${room} AND NOT done AND ${safe}`;
  const told = set
    ? sql`WITH o AS (${players} FOR UPDATE), hit AS (
        UPDATE live_players p SET ${set}, v = p.v + 1 FROM o WHERE p.room = ${room} AND p.browser = o.browser ${kind === 'strip' ? sql`AND o.first IS NOT NULL` : sql``} RETURNING p.browser, ${data} AS data
      ), told AS (INSERT INTO live_events (room, browser, kind, data) SELECT ${room}, browser, ${kind}, data FROM hit)
      INSERT INTO live_log (room, name, kind, data) SELECT ${room}, 'Host', ${kind}, jsonb_build_object('people', count(*)) FROM hit`
    : sql`WITH o AS (${players} AND seen_at > now() - interval '40 seconds'), told AS (INSERT INTO live_events (room, browser, kind, data) SELECT ${room}, browser, ${kind}, '{}'::jsonb FROM o)
      INSERT INTO live_log (room, name, kind, data) SELECT ${room}, 'Host', ${kind}, jsonb_build_object('people', count(*)) FROM o`;
  await sql.transaction([sql`SELECT pg_advisory_xact_lock(hashtext(${room}))`, blocked, told]); // same lock as steals
}

export const OPTIONS = preflight;

/**
 * Body { browser, room, action, since? }. Every reply is a snapshot: { open, ended, now, round, me, total, rows, last, events }, for the host also log.
 * join | state | host { password, open?, end?, drop?, skip?, next? } | answer { i, share, ms, power, supersonic } | box { round, choice } | steal { rid } | shake { rid } | shield { rid } | vote { round }
 * All actions may be sent again after a lost reply, they count once.
 */
export const POST = handler(async ({ browser, room, action, since, ...body }, { ok, fail }) => {
  const live = typeof room === 'string' && room.length <= 64 ? findRoom(room) : null;
  if (!live) return fail(404, 'not_found');
  const sql = db();
  const total = questionsOf(live.test).length;
  let extra = {};

  let round = 1, rest = false;
  if (['answer', 'box', 'steal', 'shake', 'shield', 'vote', 'join'].includes(action)) {
    const [game] = await sql`SELECT open, round, rest FROM live_rooms WHERE room = ${room}`;
    if (!game?.open && action !== 'join') return fail(423, 'paused');
    round = Math.min(game?.round ?? 1, total / ROUND);
    rest = game?.rest ?? false;
  }

  if (action === 'join') {
    const rows = await sql`INSERT INTO live_players (room, browser, name, state) SELECT ${room}, browser, name, ${JSON.stringify(lateState(round))}::jsonb FROM players WHERE browser = ${browser}
      ON CONFLICT (room, browser) DO UPDATE SET name = excluded.name, seen_at = now() RETURNING name, xmax = 0 AS fresh`;
    if (!rows.length) return fail(409, 'no_name');
    if (rows[0].fresh) await sql`INSERT INTO live_log (room, name, kind, data) VALUES (${room}, ${rows[0].name}, 'join', '{}')`;
  } else if (action === 'host') {
    if (!isHost(body.password)) {
      await new Promise((done) => setTimeout(done, 700)); // slows down guessing
      return fail(403, 'password');
    }
    if (typeof body.open === 'boolean') await sql`INSERT INTO live_rooms (room, open) VALUES (${room}, ${body.open}) ON CONFLICT (room) DO UPDATE SET open = excluded.open, changed_at = now(), ended_at = CASE WHEN excluded.open THEN NULL ELSE live_rooms.ended_at END`;
    if (typeof body.open === 'boolean') await sql`INSERT INTO live_log (room, name, kind, data) VALUES (${room}, 'Host', ${body.open ? 'start' : 'pause'}, '{}')`;
    // Closes the game for good, so scores no longer change, and every page shows the podium. Starting again undoes it.
    if (body.end === true) await sql`WITH ended AS (UPDATE live_rooms SET open = false, changed_at = now(), ended_at = now() WHERE room = ${room} AND ended_at IS NULL RETURNING room)
      INSERT INTO live_log (room, name, kind, data) SELECT room, 'Host', 'end', '{}'::jsonb FROM ended`;
    if (Object.hasOwn(DROPS, body.drop ?? '')) await dropOn(sql, room, body.drop);
    if (Number.isInteger(body.skip) && body.skip * ROUND <= total) await endRound(sql, room, body.skip, total, true);
    if (Number.isInteger(body.next)) await sql`WITH going AS (UPDATE live_rooms SET rest = false WHERE room = ${room} AND round = ${body.next}::int AND rest AND open RETURNING round)
      INSERT INTO live_log (room, name, kind, data) SELECT ${room}, 'Host', 'next', jsonb_build_object('round', round) FROM going`;
    extra.log = await sql`SELECT id::float8 AS id, name, kind, data, extract(epoch FROM created_at)::float8 * 1000 AS at FROM live_log WHERE room = ${room} ORDER BY id DESC LIMIT 100`;
  } else if (action === 'answer') {
    const i = body.i, share = num(body.share, 1), ms = num(body.ms, 1e7);
    if (!Number.isInteger(i) || share === null || ms === null || (body.power != null && typeof body.power !== 'string')) return fail(400, 'invalid');
    const order = orderOf(questionsOf(live.test), room, browser);
    extra = await change(sql, room, browser, total, (me) => {
      if (i < me.state.i) return {}; // counted before
      if (i > me.state.i || i >= total || boxDue(me.state) || !mayAnswer(me.state, playable({ n: round, rest }))) return { error: 'out_of_step' };
      const { state, score } = answerQuestion(me.state, me.score, findQuestion(live.test, order[i]), { share, ms, power: body.power ?? null, supersonic: body.supersonic === true });
      const used = body.power != null && spend(me.state, body.power);
      return { state, score, log: used && { kind: 'power', power: body.power, right: share >= 1 } };
    });
  } else if (action === 'box') {
    const { round, choice } = body;
    if (!Number.isInteger(round) || ![0, 1, 2].includes(choice)) return fail(400, 'invalid');
    extra = await change(sql, room, browser, total, (me) => {
      if (round === me.state.box) return {};
      if (round !== me.state.box + 1 || !boxDue(me.state)) return { error: 'out_of_step' };
      const { state, score } = openBox(me.state, me.score, choice, total);
      return { state, score, log: { kind: 'box', result: state.opened.boxes[choice], gained: state.opened.gained } };
    });
  } else if (action === 'shield') {
    if (typeof body.rid !== 'string' || body.rid.length > 40) return fail(400, 'invalid');
    extra = await change(sql, room, browser, total, (me) => {
      if (me.state.act?.rid === body.rid) return { act: me.state.act };
      const state = spend(me.state, 'shield');
      if (!state) return { error: 'not_held' };
      const act = { rid: body.rid, kind: 'shield' };
      return { state: { ...raiseShield(state, Date.now()), act }, score: me.score, act, log: { kind: 'shield' } };
    });
  } else if (action === 'vote') {
    // Only who finished the round may vote, and only once it is open for votes. tally() ignores an early vote until then.
    if (!Number.isInteger(body.round)) return fail(400, 'invalid');
    await sql`UPDATE live_players SET vote = ${body.round}, seen_at = now() WHERE room = ${room} AND browser = ${browser} AND ${body.round}::int = ${round}::int AND (state->>'i')::int >= ${round * ROUND}::int`;
  } else if (action === 'steal' || action === 'shake') {
    if (typeof body.rid !== 'string' || body.rid.length > 40) return fail(400, 'invalid');
    extra = await act(sql, room, browser, action, body.rid);
  } else if (action !== 'state') return fail(400, 'invalid');

  if (extra.error === 'not_joined') return fail(409, 'not_joined');
  const reply = await snapshot(sql, room, browser, Number.isFinite(since) ? since : null, total, action === 'host');
  return ok({ ...reply, ...(extra.error && { error: extra.error }), ...(extra.act && { act: extra.act }), ...(extra.log && { log: extra.log }) });
});
