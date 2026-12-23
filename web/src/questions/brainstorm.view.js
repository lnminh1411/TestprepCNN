import { h } from '../lib/dom.js';
import logic from './brainstorm.logic.js';
import { shortInput } from './word_cloud.view.js';
import { OFFLINE } from './poll.view.js';

export function mount(root, q, ctx) {
  const input = shortInput(ctx, { clean: (v) => logic.clean(q, v), label: 'Ý tưởng của bạn' });
  root.append(input.el);

  return {
    answer: input.answer,
    lock: input.lock,
    reveal({ answer, stats }) {
      const others = stats && Math.max(0, stats.total - (answer ? 1 : 0)); // total counts this student too
      root.replaceChildren(
        answer && h('div card pop', { class: 'mx-auto max-w-md p-4 text-center' },
          h('p caption', null, 'Ý tưởng của bạn'),
          h('p', { class: 'mt-1 text-lg font-semibold wrap-anywhere' }, answer)) || '',
        h('p', { class: 'mt-4 text-center text-text-2', 'aria-live': 'polite' },
          !stats ? OFFLINE : others ? `${others} ý tưởng từ các bạn khác` : 'Chưa có ý tưởng nào từ các bạn khác.'),
      );
    },
    destroy() {},
  };
}
