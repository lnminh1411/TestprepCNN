import { h } from '../lib/dom.js';
import { points } from '../lib/format.js';
import { glide } from '../lib/motion.js';

/** Live leaderboard. update(rows) moves people to their new place. limit: how many to show, plus the player. */
export function ranking({ total, limit = Infinity }) {
  const list = h('ol divide-y divide-divider');
  const empty = h('p p-4 text-text-2', null, 'Chưa có ai vào. Bạn vào đầu tiên nhé.');
  const items = new Map();
  const make = () => {
    const rank = h('span w-8 shrink-0 text-right tabular-nums'), name = h('span min-w-0 grow truncate'), step = h('span caption shrink-0 tabular-nums'), score = h('span shrink-0 tabular-nums');
    return { el: h('li flex min-h-11 items-center gap-3 px-3 py-2', null, rank, name, step, score), rank, name, step, score };
  };
  return {
    el: h('div card overflow-hidden', null, list, empty),
    update(rows) {
      const shown = rows.filter((r, i) => i < limit || r.me);
      const names = new Set(shown.map((r) => r.name));
      for (const [name, item] of items) if (!names.has(name)) { item.el.remove(); items.delete(name); }
      for (const r of shown) {
        const item = items.get(r.name) ?? items.set(r.name, make()).get(r.name);
        item.rank.textContent = r.rank;
        item.name.textContent = r.me ? `${r.name} (bạn)` : r.name;
        item.step.textContent = r.done ? 'Xong' : `${r.i}/${total}`;
        item.score.textContent = points(r.score);
        item.el.classList.toggle('bg-ok-bg', r.me);
        item.el.classList.toggle('font-semibold', r.me);
      }
      const els = shown.map((r) => items.get(r.name).el);
      if (els.some((el, i) => list.children[i] !== el)) glide(els.filter((el) => el.isConnected), () => list.replaceChildren(...els), 400);
      empty.hidden = shown.length > 0;
    },
  };
}
