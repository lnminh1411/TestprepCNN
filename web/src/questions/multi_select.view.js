import { h } from '../lib/dom.js';
import { tiles } from './multiple_choice.view.js';

export function mount(root, q, ctx) {
  const picked = new Set();
  const set = (i, on) => {
    picked[on ? 'add' : 'delete'](i);
    t.els[i].classList.toggle('is-selected', on);
    t.els[i].setAttribute('aria-pressed', on);
  };
  root.append(h('p', { class: 'mb-3 text-center text-text-2' }, 'Chọn tất cả đáp án đúng'));
  const t = tiles(root, q.options, ctx.order(q.options.length), ctx, (i) => {
    set(i, !picked.has(i));
    ctx.changed();
  });
  t.els.forEach((el) => el.setAttribute('aria-pressed', 'false'));
  return {
    answer: () => (picked.size ? [...picked].sort((a, b) => a - b) : null),
    lock: t.lock,
    retry() {
      t.els.forEach((_, i) => set(i, false));
      t.unlock();
      ctx.changed();
    },
    reveal({ answer }) {
      t.lock();
      t.els.forEach((el, i) => {
        const chosen = answer?.includes(i);
        if (q.answer.includes(i)) t.mark(i, true, chosen ? '' : 'Bỏ sót');
        else if (chosen) t.mark(i, false);
        else el.classList.add('is-dim');
      });
    },
    erase(n) {
      const gone = t.erase(n, (i) => q.answer.includes(i));
      gone.forEach((i) => set(i, false));
      ctx.changed();
      return gone.length;
    },
    destroy: t.destroy,
  };
}
