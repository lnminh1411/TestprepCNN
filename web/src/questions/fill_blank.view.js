import { h } from '../lib/dom.js';
import { rich } from '../lib/rich.js';
import { fillBlanks, markBlanks } from './_text.js';
import { accepted, isRight } from './fill_blank.logic.js';
import { verdict } from './multiple_choice.view.js';

/** Text with one control (input or select) per blank. right(i, value) checks, solution(i) is author text. */
export function mountBlanks(root, { text, controls, read = (v) => v, right, solution }, ctx) {
  root.append(text === undefined
    ? h('div', { class: 'mx-auto max-w-md text-center text-[18px]' }, controls)
    : h('div', { class: 'card overflow-x-auto p-4 text-[18px] leading-[52px]', html: rich(markBlanks(text)) }));
  if (text !== undefined) fillBlanks(root.lastChild, controls);
  controls.forEach((c) => c.addEventListener('input', () => ctx.changed()));

  const values = () => controls.map((c) => (c.value.trim() ? read(c.value) : null));
  const lock = () => controls.forEach((c) => { c.disabled = true; });
  return {
    answer: () => (values().includes(null) ? null : values()),
    partial: () => values(),
    lock,
    // Right blanks stay filled, wrong ones are emptied.
    retry() {
      values().forEach((v, i) => {
        if (!right(i, v)) controls[i].value = '';
        controls[i].disabled = false;
      });
      ctx.changed();
    },
    reveal({ answer }) {
      lock();
      controls.forEach((c, i) => {
        const ok = right(i, answer?.[i]);
        c.classList.add(ok ? 'is-right' : 'is-wrong');
        c.after(h('span', { class: `mx-1 inline-flex flex-wrap items-center gap-1 align-middle leading-7 ${ok ? 'text-ok' : 'text-bad'}` },
          verdict(ok),
          !ok && h('span', { class: 'font-semibold text-ok' }, 'Đáp án: ', h('span', { html: rich(solution(i)) }))));
      });
    },
    destroy() {},
  };
}

export function mount(root, q, ctx) {
  const controls = q.answers.map((_, i) => h('input field', {
    type: 'text',
    class: q.text === undefined ? 'text-center' : 'field-sizing-content w-auto min-w-28 max-w-full align-middle leading-7',
    'aria-label': q.text === undefined ? 'Câu trả lời' : `Ô trống ${i + 1}`,
    placeholder: q.text === undefined ? 'Nhập câu trả lời' : null,
    autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    enterkeyhint: i < q.answers.length - 1 ? 'next' : 'done',
    onkeydown(e) {
      if (e.key !== 'Enter' || e.isComposing || !controls[i + 1]) return;
      e.preventDefault();
      e.stopPropagation();
      controls[i + 1].focus();
    },
  }));
  return mountBlanks(root, { text: q.text, controls, right: (i, v) => isRight(q, i, v), solution: (i) => accepted(q, i)[0] }, ctx);
}
