import { h } from '../lib/dom.js';
import { claimName, leaderboard } from '../lib/api.js';
import { resize } from '../lib/motion.js';
import { load, save } from '../lib/store.js';

const ERRORS = {
  taken: 'Tên này có người dùng rồi. Chọn tên khác nhé.',
  invalid: 'Tên dài 2 đến 20 ký tự, chỉ gồm chữ, số, dấu cách và . _ -',
  blocked: 'Tên có từ không phù hợp.',
  rate: 'Bạn thử nhanh quá. Đợi một phút rồi thử lại.',
};

/** Username form. onDone runs after the name is claimed. onOffline, when given, runs if the server is unreachable. */
export function nameForm({ label = 'Lưu tên', onDone, onOffline }) {
  const input = h('input field', { id: 'username', maxLength: 20, autocomplete: 'off', spellcheck: false, value: load('name') ?? '', 'aria-describedby': 'username-note' });
  const note = h('p caption mt-2', { id: 'username-note', role: 'status' }, 'Tên hiện công khai trên bảng xếp hạng, nên dùng biệt danh. Tên gắn với trình duyệt này.');
  const button = h('button btn btn-accent min-h-12', { type: 'submit' }, label);
  return h('form', {
    onsubmit: async (e) => {
      e.preventDefault();
      button.disabled = true;
      const res = await claimName(input.value);
      button.disabled = false;
      if (res?.name) {
        save('name', res.name);
        return onDone();
      }
      const down = !res || res.error === 'server';
      if (down && onOffline) return onOffline();
      note.textContent = down ? 'Chưa kết nối được máy chủ. Thử lại sau nhé.' : ERRORS[res.error] ?? ERRORS.invalid;
      note.classList.add('text-bad');
      input.focus();
    },
  }, h('label mb-2 block font-semibold', { for: 'username' }, 'Tên của bạn trên bảng xếp hạng'),
  h('div flex gap-2', null, input, button), note);
}

/** Leaderboard of one test. Sends this browser's best score first. The element has refresh(). */
export function board(test, { askName = true } = {}) {
  const body = h('div', { 'aria-live': 'polite' }, h('p p-4 text-text-2', null, 'Đang tải...'));
  const fill = async () => {
    const res = await leaderboard(test.slug, load(`best:${test.slug}`));
    if (!res?.rows) {
      resize(body, () => body.replaceChildren(h('div rise flex items-center justify-between gap-3 p-4', null, h('p', null, 'Chưa tải được bảng xếp hạng.'), h('button btn', { type: 'button', onclick: fill }, 'Thử lại'))));
      return;
    }
    if (res.name) save('name', res.name);
    resize(body, () => body.replaceChildren(
      res.rows.length
        ? h('ol rise divide-y divide-divider', null, res.rows.map((r) => h('li', { class: `flex min-h-11 items-center gap-3 px-4 py-2 ${r.me ? 'bg-ok-bg font-semibold' : ''}` },
          h('span w-8 shrink-0 text-right tabular-nums', null, r.rank), h('span min-w-0 grow truncate', null, r.name, r.me && ' (bạn)'),
          h('span caption shrink-0', null, `${r.pct}%`), h('span shrink-0 tabular-nums', null, r.score.toLocaleString('vi')))))
        : h('p rise p-4 text-text-2', null, 'Chưa có ai. Làm xong đề để đứng đầu bảng.'),
      res.name || !askName ? '' : h('div border-t border-divider p-4', null, nameForm({ onDone: fill }))));
  };
  fill();
  return Object.assign(h('section mt-8', null, h('h2 mb-3', null, 'Bảng xếp hạng'), h('div card overflow-hidden', null, body)), { refresh: fill });
}
