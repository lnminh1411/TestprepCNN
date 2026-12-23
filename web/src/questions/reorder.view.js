import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { glide } from '../lib/motion.js';
import { rich } from '../lib/rich.js';
import { enableDrag } from './_drag.js';
import { isRight } from './reorder.logic.js';

export function mount(root, q, ctx) {
  const order = [...ctx.order(q.items.length, 'items', { force: true })];
  if (order.every((i, pos) => isRight(q, pos, i))) order.push(order.shift()); // never start solved
  let locked = false;
  let touched = false;
  let before = null;

  const rows = q.items.map((text, i) => {
    const number = h('span', { class: 'w-5 text-center text-text-2 font-semibold' });
    const arrow = (name, step) => h('button', { class: 'btn btn-subtle btn-icon shrink-0', type: 'button', onclick: () => shift(i, step) }, icon(name));
    const up = arrow('arrow_up', -1);
    const down = arrow('arrow_down', 1);
    const grip = h('span', { class: 'grid place-items-center w-10 h-10 shrink-0 touch-none text-text-2', 'data-grip': true }, icon('re_order_dots_vertical'));
    const el = h('li chip w-full cursor-grab', { 'data-row': i, style: { padding: '6px 4px' } },
      grip, number, h('span', { class: 'flex-1 min-w-0 text-left', html: rich(text) }), up, down);
    return { el, number, grip, up, down };
  });
  const list = h('ol', { class: 'flex flex-col gap-2 w-full max-w-2xl mx-auto' });
  root.append(h('p', { class: 'caption text-center mb-3' }, 'Kéo các dòng hoặc bấm mũi tên để xếp đúng thứ tự, từ trên xuống dưới.'), list);

  function paint() {
    list.append(...order.map((i) => rows[i].el));
    order.forEach((i, pos) => {
      const { el, number, up, down } = rows[i];
      el.classList.remove('is-wrong');
      number.textContent = pos + 1;
      up.setAttribute('aria-label', `Chuyển lên, đang ở vị trí ${pos + 1}`);
      down.setAttribute('aria-label', `Chuyển xuống, đang ở vị trí ${pos + 1}`);
      up.disabled = locked || pos === 0;
      down.disabled = locked || pos === order.length - 1;
    });
  }

  function moveTo(i, pos) {
    if (order[pos] === i) return;
    touched = true;
    order.splice(order.indexOf(i), 1);
    order.splice(pos, 0, i);
    // The dragged row hangs on the pointer, only the others glide.
    glide(rows.map((r) => r.el), paint);
  }

  function shift(i, step) {
    moveTo(i, order.indexOf(i) + step);
    const { up, down } = rows[i];
    const same = step < 0 ? up : down;
    (same.disabled ? (step < 0 ? down : up) : same).focus();
    ctx.changed();
  }

  const drag = enableDrag(root, {
    // Fingers drag by the grip only, so the rows still scroll the page.
    pick: (e) => (locked || e.target.closest('button') || (e.pointerType !== 'mouse' && !e.target.closest('[data-grip]')) ? null : e.target.closest('[data-row]')),
    start: () => (before = [...order]),
    move(el, hit, y) {
      const i = Number(el.dataset.row);
      const middle = (j) => {
        const { offsetTop, offsetHeight } = rows[j].el; // where the row will be, also while it glides
        return list.getBoundingClientRect().top + offsetTop - list.offsetTop + offsetHeight / 2;
      };
      moveTo(i, order.filter((j) => j !== i && middle(j) < y).length);
    },
    drop: () => ctx.changed(),
    cancel() {
      order.splice(0, order.length, ...before);
      paint();
    },
  });
  paint();

  function lock() {
    locked = true;
    before = [...order]; // time ran out in the middle of a drag: keep what the student sees
    drag.abort();
    paint();
  }

  return {
    answer: () => (touched ? [...order] : null),
    lock,
    retry() {
      locked = false;
      paint();
      order.forEach((i, pos) => rows[i].el.classList.toggle('is-wrong', !isRight(q, pos, i)));
    },
    reveal() {
      lock();
      order.forEach((i, pos) => {
        const ok = isRight(q, pos, i);
        const { el, number, grip, up, down } = rows[i];
        for (const x of [grip, up, down]) x.remove();
        number.classList.remove('text-text-2');
        el.classList.add(ok ? 'is-right' : 'is-wrong');
        el.append(h('span', { class: 'caption shrink-0', style: { color: 'inherit' } }, ok ? 'Đúng' : `Đúng ra: vị trí ${i + 1}`), icon(ok ? 'checkmark_circle' : 'dismiss_circle', 'filled'));
        el.style.padding = '6px 12px';
      });
    },
    destroy: drag.destroy,
  };
}
