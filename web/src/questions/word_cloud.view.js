import { h } from '../lib/dom.js';
import logic, { MAX_CHARS, tidy } from './word_cloud.logic.js';
import { OFFLINE } from './poll.view.js';

/** One-line input with a character counter. Also used by brainstorm. */
export function shortInput(ctx, { clean, label }) {
  const counter = h('span caption', { class: 'mt-1 block text-right' });
  const count = () => {
    const n = [...tidy(input.value)].length;
    counter.textContent = n > MAX_CHARS ? `${n}/${MAX_CHARS}, dài quá rồi` : `${n}/${MAX_CHARS}`;
    counter.classList.toggle('text-bad', n > MAX_CHARS);
  };
  const input = h('input field', { type: 'text', placeholder: label, 'aria-label': label, autocomplete: 'off', oninput: () => { count(); ctx.changed(); } });
  count();
  return {
    el: h('div', { class: 'mx-auto max-w-md' }, input, counter),
    answer: () => clean(input.value),
    lock: () => { input.disabled = true; },
  };
}

export function mount(root, q, ctx) {
  const input = shortInput(ctx, { clean: (v) => logic.clean(q, v), label: 'Gõ một từ hoặc cụm từ ngắn' });
  root.append(input.el);

  return {
    answer: input.answer,
    lock: input.lock,
    reveal({ answer, stats }) {
      const words = [...(stats?.words ?? [])];
      if (answer && !words.some((w) => w.text === answer)) words.push({ text: answer, n: 1 });
      const top = Math.max(2, ...words.map((w) => w.n));
      const hidden = stats ? stats.total - words.reduce((sum, w) => sum + w.n, 0) : 0;
      const note = !stats ? OFFLINE
        : hidden > 0 ? `Còn ${hidden} câu trả lời của các bạn khác đang ẩn. Một từ chỉ hiện khi có ít nhất 2 bạn cùng gõ, tối đa 40 từ.`
        : words.length ? `${stats.total} câu trả lời` : 'Chưa có câu trả lời nào.';
      root.replaceChildren(
        h('div', { class: 'flex flex-wrap items-center justify-center gap-3' }, words.map(({ text, n }) =>
          h('span chip pop', { class: `max-w-full${text === answer ? ' is-selected' : ''}`, style: { 'font-size': `${16 + (20 * (n - 1)) / (top - 1)}px`, 'line-height': '1.25' } },
            h('span', { class: 'min-w-0' }, text),
            n > 1 && h('span', { class: 'text-sm', 'aria-label': `${n} bạn` }, `×${n}`),
            text === answer && h('span', { class: 'text-sm' }, '(của bạn)')))),
        h('p', { class: 'mt-4 text-center text-text-2', 'aria-live': 'polite' }, note),
      );
    },
    destroy() {},
  };
}
