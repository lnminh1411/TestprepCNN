import catalog from 'virtual:catalog';
import loaders from 'virtual:loaders';
import { play } from '../screens/play.js';
import { connect } from './link.js';
import { liveGame } from './game.js';
import { lobby } from './lobby.js';
import { browserId } from '../lib/store.js';
import { orderOf } from '../game/live.js';

/** #/live is the live game of the catalog, #/live/<key> its test room. Both have /play. */
export async function openLive(root, parts) {
  const live = catalog.find((s) => s.live)?.live;
  if (!live) { location.replace('#/'); return null; }
  const key = parts.find((p) => p?.startsWith('x-'));
  const room = key ?? live.test;
  const base = key ? `#/live/${key}` : '#/live';
  root.dataset.title = `Live Quiz: ${live.title} | Ôn thi CNN`;
  if (!parts.includes('play')) return lobby(root, live, room, base);

  const { default: test } = await loaders[live.test]();
  const byId = new Map(test.questions.map((q) => [q.id, q]));
  const order = orderOf(test.questions, room, browserId());
  const link = connect(room, (i) => byId.get(order[i]));
  await link.poll();
  if (!link.last()) { link.close(); throw new Error('live server unreachable'); }
  if (!link.last().open || !link.last().me || link.last().me.done) { link.close(); location.replace(base); return null; }
  return play(root, test, liveGame(link, test, room, base));
}
