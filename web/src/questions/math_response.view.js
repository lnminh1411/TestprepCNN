import { h } from '../lib/dom.js';
import { rich } from '../lib/rich.js';
import { icon } from '../lib/icons.js';
import { parse, toTex } from './_math.js';

const math = (tree) => h('span', { html: rich(`$\\displaystyle ${toTex(tree)}$`) });
const HINT = 'Ví dụ: 2x^2 + 3/4 hoặc sqrt(2). Dấu phẩy và dấu chấm đều là dấu thập phân.';

export function mount(root, q, ctx) {
  let tree = null;
  let missed = null; // text of the last wrong try

  const preview = h('div', { class: 'card flex min-h-20 items-center justify-center overflow-x-auto p-4 text-2xl', 'aria-live': 'polite' });
  const input = h('input field', {
    type: 'text', maxlength: '200', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
    placeholder: 'Nhập đáp án', 'aria-label': 'Đáp án', oninput: update,
  });
  const note = h('p', { class: 'text-center text-text-2' }, HINT);

  function insert(before, after = '') {
    const { selectionStart: from, selectionEnd: to, value } = input;
    const text = before + value.slice(from, to) + after;
    if (value.length - (to - from) + text.length > 200) return;
    input.setRangeText(text, from, to, 'end');
    if (after && from === to) move(-1);
    update();
  }
  function move(by) {
    const at = Math.max(0, (by < 0 ? input.selectionStart : input.selectionEnd) + by);
    input.setSelectionRange(at, at);
  }
  function erase() {
    if (input.selectionStart === input.selectionEnd) input.setSelectionRange(Math.max(0, input.selectionStart - 1), input.selectionEnd);
    input.setRangeText('');
    update();
  }
  const pad = [
    ['(', 'Mở ngoặc', () => insert('(')],
    [')', 'Đóng ngoặc', () => insert(')')],
    ['xⁿ', 'Lũy thừa', () => insert('^')],
    ['a/b', 'Phân số', () => insert('/')],
    ['√', 'Căn bậc hai', () => insert('sqrt(', ')')],
    ['π', 'Số pi', () => insert('pi')],
    ['=', 'Dấu bằng', () => insert('=')],
    [icon('arrow_left'), 'Con trỏ sang trái', () => move(-1)],
    [h('span', { class: 'flex rotate-180' }, icon('arrow_left')), 'Con trỏ sang phải', () => move(1)],
    [icon('eraser'), 'Xóa một ký tự', erase],
  ].map(([label, name, act]) => h('button btn text-lg', {
    type: 'button', 'aria-label': name, class: 'min-w-0 px-0',
    onpointerdown: (e) => e.preventDefault(), // keeps focus and the phone keyboard in the input
    onmousedown: (e) => e.preventDefault(),
    onclick() {
      act();
      input.focus();
    },
  }, label));

  root.append(h('div', { class: 'mx-auto grid w-full max-w-xl gap-3' }, preview, input, h('div', { class: 'grid grid-cols-5 gap-2' }, pad), note));

  function draw() {
    tree = null;
    if (!input.value.trim()) return preview.replaceChildren(h('span', { class: 'text-base text-text-2' }, 'Biểu thức của bạn hiện ở đây'));
    try {
      tree = parse(input.value);
      preview.replaceChildren(math(tree));
    } catch (e) {
      preview.replaceChildren(h('span', { class: 'text-base text-text-2' }, e.message));
    }
  }
  function update() {
    input.classList.remove('is-wrong');
    draw();
    ctx.changed();
  }
  const lock = (on = true) => [input, ...pad].forEach((el) => (el.disabled = on));
  draw();

  return {
    answer: () => (tree && input.value !== missed ? input.value.trim() : null),
    lock: () => lock(),
    retry() {
      missed = input.value;
      input.classList.add('is-wrong');
      note.textContent = 'Chưa đúng. Bạn sửa lại đáp án nhé.';
      lock(false);
    },
    reveal({ answer, share }) {
      lock();
      input.value = answer ?? '';
      draw();
      const right = share === 1;
      preview.classList.add(right ? 'is-right' : 'is-wrong', 'gap-3');
      preview.prepend(icon(right ? 'checkmark_circle' : 'dismiss_circle', 'filled'));
      if (!answer) preview.lastChild.textContent = 'Chưa trả lời';
      note.replaceChildren('Đáp án đúng: ', h('span', { class: 'text-lg text-text' }, math(parse([q.answer].flat()[0]))));
    },
    destroy() {},
  };
}
