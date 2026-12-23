import { h } from '../lib/dom.js';
import { rich } from '../lib/rich.js';
import { splitHot } from './_text.js';
import { verdict } from './multiple_choice.view.js';

export function mount(root, q, ctx) {
  const picked = new Set();
  const els = [];
  const set = (i, on) => {
    picked[on ? 'add' : 'delete'](i);
    els[i].classList.toggle('is-selected', on);
    els[i].setAttribute('aria-pressed', on);
  };
  const nodes = splitHot(q.text).map(({ text, index: i }) => {
    const label = h('span', { html: rich(text) });
    if (i === undefined) return label;
    els[i] = h('button chip', {
      type: 'button', class: 'max-w-full align-middle', 'aria-pressed': 'false',
      onclick() {
        set(i, !picked.has(i));
        ctx.changed();
      },
    }, label);
    return els[i];
  });
  root.append(
    h('p', { class: 'mb-3 text-center text-text-2' }, 'Chạm vào những phần bạn chọn'),
    h('div', { class: 'card p-4 text-[18px] leading-[52px]' }, nodes),
  );
  const lock = () => els.forEach((el) => { el.disabled = true; });
  return {
    answer: () => (picked.size ? [...picked].sort((a, b) => a - b) : null),
    lock,
    retry() {
      els.forEach((el, i) => {
        set(i, false);
        el.disabled = false;
      });
      ctx.changed();
    },
    reveal({ answer }) {
      lock();
      els.forEach((el, i) => {
        const chosen = answer?.includes(i);
        const ok = q.answer.includes(i);
        if (!ok && !chosen) return;
        el.classList.remove('is-selected');
        el.classList.add(ok ? 'is-right' : 'is-wrong');
        el.append(verdict(ok, ok && !chosen ? 'Bỏ sót' : ''));
      });
    },
    destroy() {},
  };
}
