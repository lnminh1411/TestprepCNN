import { h } from '../lib/dom.js';
import { rich } from '../lib/rich.js';

export const OFFLINE = 'Chưa tải được câu trả lời của các bạn khác.';

export function mount(root, q, ctx) {
  let picked = null;
  const pick = (i) => {
    picked = i;
    tiles.forEach((t, j) => {
      t.classList.toggle('is-selected', i === j);
      t.setAttribute('aria-pressed', String(i === j));
    });
  };
  const tiles = q.options.map((text, i) =>
    h(`button tile tile-${i}`, { type: 'button', class: 'overflow-hidden', 'aria-pressed': 'false', onclick: () => { pick(i); ctx.changed(); } },
      h('span', { class: 'relative min-w-0', html: rich(text) })));
  const note = h('p', { class: 'mt-3 text-center text-text-2', 'aria-live': 'polite' });
  root.append(h('div', { class: 'grid gap-4 sm:grid-cols-2' }, tiles), note);

  return {
    answer: () => picked,
    lock: () => tiles.forEach((t) => { t.disabled = true; }),
    reveal({ answer, stats }) {
      if (answer != null) pick(answer);
      note.textContent = !stats ? OFFLINE : stats.total ? `${stats.total} lượt bình chọn` : 'Chưa có lượt bình chọn nào.';
      if (!stats?.total) return;
      tiles.forEach((tile, i) => {
        const percent = Math.round((stats.counts[i] / stats.total) * 100);
        tile.prepend(h('span', { class: 'grow-x absolute inset-y-0 left-0 bg-black/20', style: { width: `${percent}%` } }));
        tile.append(h('span', { class: 'fade relative ml-auto tabular-nums' }, `${percent}%`));
      });
    },
    destroy() {},
  };
}
