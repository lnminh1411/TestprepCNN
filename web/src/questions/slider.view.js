import { h } from '../lib/dom.js';
import { rich } from '../lib/rich.js';
import { icon } from '../lib/icons.js';

const num = (v) => String(+v.toFixed(10)).replace('-', '−').replace('.', ',');

export function mount(root, q, ctx) {
  let moved = false;
  const { step = 1, tolerance = 0, unit = '' } = q;
  const withUnit = (v) => h('span', { html: `${num(v)} ${rich(unit)}` });

  const readout = h('output', { class: 'card mx-auto flex min-h-20 min-w-40 items-center justify-center gap-2 px-6 text-4xl font-semibold tabular-nums' }, '?');
  const range = h('input', {
    type: 'range', min: String(q.min), max: String(q.max), step: String(step), 'aria-label': 'Chọn giá trị',
    class: 'h-10 min-w-0 flex-1 cursor-pointer accent-accent', oninput: update, onpointerup: update,
  });
  const nudge = (label, sign, dir) => h('button btn btn-icon text-xl', {
    type: 'button', 'aria-label': label,
    onclick() {
      range[dir]();
      update();
    },
  }, sign);
  const buttons = [nudge('Giảm một nấc', '−', 'stepDown'), nudge('Tăng một nấc', '+', 'stepUp')];
  const note = h('p', { class: 'text-center text-text-2' }, 'Kéo thanh trượt để chọn giá trị.');
  root.append(h('div', { class: 'mx-auto grid w-full max-w-2xl gap-4' },
    readout,
    h('div', { class: 'flex items-center gap-2' }, buttons[0], range, buttons[1]),
    h('div', { class: 'flex justify-between px-12 text-text-2' }, withUnit(q.min), withUnit(q.max)),
    note));

  function update() {
    if (range.disabled) return;
    moved = true;
    show();
    ctx.changed();
  }
  function show() {
    readout.classList.remove('is-wrong');
    readout.replaceChildren(withUnit(range.valueAsNumber));
    range.setAttribute('aria-valuetext', `${num(range.valueAsNumber)} ${unit}`);
  }
  const lock = (on = true) => [range, ...buttons].forEach((el) => (el.disabled = on));

  return {
    answer: () => (moved ? range.valueAsNumber : null),
    lock: () => lock(),
    retry() {
      moved = false;
      readout.classList.add('is-wrong');
      note.textContent = 'Chưa đúng. Bạn chọn giá trị khác nhé.';
      lock(false);
    },
    reveal({ answer, share }) {
      lock();
      if (answer !== null) {
        range.value = answer;
        show();
      }
      readout.classList.add(share === 1 ? 'is-right' : 'is-wrong');
      readout.prepend(icon(share === 1 ? 'checkmark_circle' : 'dismiss_circle', 'filled'));
      note.replaceChildren('Đáp án đúng: ', h('strong', { class: 'text-text' }, withUnit(q.answer)));
      if (tolerance) note.append(' (chấp nhận từ ', withUnit(q.answer - tolerance), ' đến ', withUnit(q.answer + tolerance), ')');
    },
    destroy() {},
  };
}
