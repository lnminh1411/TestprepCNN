import { h } from '../lib/dom.js';
import { rich } from '../lib/rich.js';
import { range } from './scale.logic.js';
import { OFFLINE } from './poll.view.js';

/** Row of numbers with a histogram on reveal. Also used by nps. */
export function mountSteps(root, ctx, { min, max, minLabel, maxLabel, summary }) {
  let picked = null;
  const pick = (value) => {
    picked = value;
    steps.forEach((s) => {
      s.button.classList.toggle('is-selected', s.value === value);
      s.button.setAttribute('aria-pressed', String(s.value === value));
    });
  };
  const steps = Array.from({ length: max - min + 1 }, (_, i) => {
    const value = min + i;
    const button = h('button chip', { type: 'button', class: 'w-full px-0 text-lg font-semibold', 'aria-pressed': 'false', onclick: () => { pick(value); ctx.changed(); } }, value);
    const chart = h('div', { class: 'flex h-20 flex-col items-center justify-end', hidden: true });
    return { value, button, chart, cell: h('div', null, chart, button) };
  });
  const label = (value, text) => text && h('span', { class: 'min-w-0' }, `${value}: `, h('span', { html: rich(text) }));
  const note = h('p', { class: 'mt-4 text-center text-text-2', 'aria-live': 'polite' });
  root.append(
    h('div', { class: 'mb-3 flex justify-between gap-6 text-text-2' }, label(min, minLabel), label(max, maxLabel)),
    h('div', { class: `grid gap-2 sm:grid-cols-(--steps) ${steps.length > 6 ? 'grid-cols-6' : 'grid-cols-(--steps)'}`, style: { '--steps': `repeat(${steps.length}, minmax(0, 1fr))` } }, steps.map((s) => s.cell)),
    note,
  );

  return {
    answer: () => picked,
    lock: () => steps.forEach((s) => { s.button.disabled = true; }),
    reveal({ answer, stats }) {
      if (answer != null) pick(answer);
      note.textContent = !stats ? OFFLINE : stats.total ? `${summary(stats)} (${stats.total} câu trả lời)` : 'Chưa có câu trả lời nào.';
      if (!stats?.total) return;
      const top = Math.max(...stats.counts);
      steps.forEach(({ chart }, i) => {
        const n = stats.counts[i];
        chart.append(
          h('span caption', { class: 'tabular-nums' }, `${Math.round((n / stats.total) * 100)}%`),
          h('div', { class: 'grow-y w-full rounded-t bg-accent', style: { height: `${(n / top) * 56}px` } }),
        );
        chart.hidden = false;
      });
    },
    destroy() {},
  };
}

export function mount(root, q, ctx) {
  return mountSteps(root, ctx, {
    ...range(q),
    minLabel: q.min_label,
    maxLabel: q.max_label,
    summary: (s) => `Trung bình ${s.average.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}`,
  });
}
