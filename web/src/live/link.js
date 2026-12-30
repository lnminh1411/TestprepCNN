import { liveCall } from '../lib/api.js';
import { load, save } from '../lib/store.js';
import { answerQuestion } from '../game/live.js';

const POLL_MS = 2000, HIDDEN_MS = 12_000, RETRY_MS = 1500;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/**
 * Connection to one live room. The server has the real state. Answers wait in a queue that survives a reload and a lost
 * connection, and me() shows the server's state with the waiting answers already counted.
 * on.change(): new numbers. on.event({ kind, data }): someone did something to this player. on.offline(yes)
 */
export function connect(room, questionAt) {
  const key = `live:${room}`;
  const kept = { queue: [], since: null, ...load(key, {}) };
  const store = () => save(key, kept);
  const on = { change() {}, event() {}, offline() {} };
  let skew = 0; // server clock minus this one
  let last = null, closed = false, timer = null, pumping = null;

  function take(reply) {
    if (!reply?.rows) return;
    skew = reply.now - Date.now();
    const old = last?.me && reply.me && reply.me.v < last.me.v; // overtaken by a later reply
    last = { ...reply, me: old ? last.me : reply.me, log: reply.log ?? last?.log };
    const since = kept.since;
    if (reply.last != null) kept.since = Math.max(since ?? 0, reply.last);
    store();
    if (since != null) for (const e of reply.events) if (e.id > since) on.event(e);
    on.change();
  }

  async function call(action, body) {
    const reply = await liveCall(room, action, { since: kept.since ?? undefined, ...body });
    if (!closed) take(reply);
    return reply;
  }
  /** Repeats until the server answers. Every action is safe to repeat. */
  async function insist(action, body, tries = Infinity) {
    for (let n = 1; !closed; n++) {
      const reply = await call(action, body);
      if (reply?.error === 'paused') { // nothing is lost, it goes on when the host does
        on.offline(false);
        if (last.open) { last.open = false; on.change(); }
      } else if (reply && reply.error !== 'server') { on.offline(false); return reply; }
      if (n >= tries) return null;
      if (n > 1 && reply?.error !== 'paused') on.offline(true);
      await wait(RETRY_MS);
    }
    return null;
  }

  async function pump() {
    while (kept.queue.length && !closed) {
      const reply = await insist('answer', kept.queue[0]);
      if (!reply) return;
      kept.queue.shift();
      if (reply.error) kept.queue = []; // played on in another tab: go on from the server's state
      store();
      on.change();
    }
  }
  const idle = () => (pumping ??= pump().finally(() => { pumping = null; }));

  async function poll() {
    clearTimeout(timer);
    if (!kept.queue.length) on.offline(!(await (link.password ? call('host', { password: link.password }) : call('state'))) && last !== null);
    if (closed) return;
    clearTimeout(timer);
    timer = setTimeout(poll, document.hidden ? HIDDEN_MS : POLL_MS);
  }
  const wake = () => { if (!document.hidden && !closed) poll(); };
  document.addEventListener('visibilitychange', wake);

  /** password: set by the host, then every poll also brings the event log. */
  const link = {
    password: null, on, kept, call, store, idle, insist, poll,
    last: () => last,
    now: () => Date.now() + skew,
    /** { name, score, state } with the waiting answers counted, or null before joining. */
    me() {
      if (!last?.me) return null;
      let { score, state } = last.me;
      for (const a of kept.queue) if (a.i === state.i) ({ score, state } = answerQuestion(state, score, questionAt(a.i), a));
      return { ...last.me, score, state };
    },
    answer(body) {
      kept.queue.push(body);
      store();
      idle();
    },
    async join() {
      const reply = await insist('join', {}, 3);
      return reply?.me ? null : reply?.error ?? 'offline';
    },
    close() {
      closed = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', wake);
    },
  };
  return link;
}
