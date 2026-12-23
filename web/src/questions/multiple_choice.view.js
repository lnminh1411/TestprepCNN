import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { rich } from '../lib/rich.js';

/** Icon plus text for a right or wrong piece. `note` is visible, otherwise the text is for screen readers. */
export const verdict = (ok, note) => h('span inline-flex items-center gap-1', null,
  icon(ok ? 'checkmark_circle' : 'dismiss_circle', 'filled'),
  note ? h('span', { class: 'text-[12px] leading-4 font-semibold' }, note) : h('span sr-only', null, ok ? 'Đúng' : 'Sai'));

/** Answer tiles in `order`, with number keys. All indexes in and out are original ones. */
export function tiles(root, options, order, ctx, onPick) {
  const items = options.map((o) => (typeof o === 'string' ? { text: o } : o));
  const dead = new Set(); // erased or already tried
  const els = [];
  order.forEach((i, pos) => {
    const { text, image } = items[i];
    els[i] = h('button tile', { type: 'button', class: `tile-${pos} min-w-0 flex-col px-3 sm:px-9`, onclick: () => onPick(i) },
      h('span', { class: 'absolute left-3 top-2 hidden text-[12px] leading-4 sm:block', 'aria-hidden': 'true' }, pos + 1),
      image && h('img', { src: ctx.asset(image), alt: text ? '' : `Hình ${pos + 1}`, class: 'max-h-40 max-w-full rounded bg-white object-contain p-1' }),
      text && h('span', { html: rich(text) }));
  });

  const short = items.every((o) => (o.text ?? '').length <= 24);
  const wide = !short || items.length < 3 ? '' : items.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';
  const tall = items.length < 3 || items.length === 4 && short ? 'sm:auto-rows-[minmax(18dvh,auto)] lg:auto-rows-[minmax(38dvh,auto)]' : 'sm:auto-rows-[minmax(18dvh,auto)]';
  root.append(h('div', { class: `grid gap-3 ${short && items.length > 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'} ${wide} ${tall}`, role: 'group', 'aria-label': 'Các lựa chọn' }, order.map((i) => els[i])));

  // `code`, not `key`: the Windows Vietnamese layout types letters on the number row.
  const onKey = (e) => {
    const n = /^(?:Digit|Numpad)([1-6])$/.exec(e.code)?.[1];
    if (!n || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('input, textarea, select, dialog')) return;
    els[order[n - 1]]?.click();
  };
  document.addEventListener('keydown', onKey);

  return {
    els,
    lock: () => els.forEach((el) => { el.disabled = true; }),
    unlock: () => els.forEach((el, i) => { el.disabled = dead.has(i); }),
    kill(i) {
      dead.add(i);
      els[i].disabled = true;
    },
    mark(i, ok, note) {
      if (els[i].querySelector('[data-mark]')) return;
      els[i].classList.add(ok ? 'is-right' : 'is-wrong');
      els[i].append(h('span', { class: note ? 'pop' : 'pop absolute right-2 top-2', 'data-mark': '' }, verdict(ok, note)));
    },
    /** Hides n random live wrong tiles and returns their indexes. */
    erase(n, isRight) {
      const wrong = ctx.order(options.length, 'erase').filter((i) => !isRight(i) && !dead.has(i));
      const count = Math.max(0, Math.min(n === 'half' ? Math.ceil(wrong.length / 2) : n, wrong.length - 1));
      return Array.from({ length: count }, () => {
        const i = wrong.shift();
        this.kill(i);
        els[i].classList.add('is-erased');
        return i;
      });
    },
    destroy: () => document.removeEventListener('keydown', onKey),
  };
}

export function mount(root, q, ctx) {
  let picked = null;
  const t = tiles(root, q.options, ctx.order(q.options.length), ctx, (i) => {
    picked = i;
    t.els.forEach((el, j) => el.classList.toggle('is-selected', j === i));
    ctx.changed();
    ctx.submit();
  });
  return {
    answer: () => picked,
    lock: t.lock,
    retry() {
      if (picked !== null) {
        t.els[picked].classList.remove('is-selected');
        t.mark(picked, false);
        t.kill(picked);
      }
      picked = null;
      t.unlock();
      ctx.changed();
    },
    reveal({ answer }) {
      t.lock();
      t.els.forEach((el, i) => {
        if (i === q.answer) t.mark(i, true);
        else if (i === answer) t.mark(i, false);
        else el.classList.add('is-dim');
      });
    },
    erase: (n) => t.erase(n, (i) => i === q.answer).length,
    destroy: t.destroy,
  };
}
