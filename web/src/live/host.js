import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { points } from '../lib/format.js';
import { resize } from '../lib/motion.js';
import { ALL_POWERUPS } from '../game/powerups.js';
import { BOXES, DROPS, ROUND } from '../game/live.js';
import { roundCard } from './round.js';

const SAVED = 'tpc:host'; // for this tab only, so a reload does not ask again
const clock = new Intl.DateTimeFormat('vi', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const power = (id) => ALL_POWERUPS[id]?.name ?? id;

/** One line of the log: [icon, text]. */
function describe({ name, kind, data }) {
  if (kind === 'join') return ['play', `${name} vào phòng`];
  if (kind === 'done') return ['checkmark_circle', `${name} đã làm xong`];
  if (kind === 'power') return [ALL_POWERUPS[data.power]?.icon ?? 'wand', `${name} dùng ${power(data.power)}, trả lời ${data.right ? 'đúng' : 'sai'}`];
  if (kind === 'steal') return ['money', `${name} cướp ${data.percent}% của ${data.to}: ${points(data.amount)} điểm`];
  if (kind === 'shake') return ['phone_vibrate', `${name} rung màn hình của ${data.to}`];
  if (kind === 'shield') return ['shield_checkmark', `${name} bật khiên 45 giây`];
  if (kind === 'round') return ['fast_forward', `Hết vòng ${data.round}${data.skipped ? `, ${data.skipped} bạn bị bỏ qua phần còn lại` : ''}`];
  if (kind === 'next') return ['play', `Host bắt đầu vòng ${data.round}`];
  if (kind === 'box') return ['gift', `${name} mở hộp: ${data.result === 'power' ? `thêm ${power(data.gained)}` : data.result === 'x1' ? 'không đổi gì' : `×${BOXES[data.result].times.toLocaleString('vi')}`}`];
  if (kind === 'start') return ['live', 'Host bắt đầu game'];
  if (kind === 'end') return ['flag', 'Host kết thúc game'];
  if (kind === 'pause') return ['clock', 'Host tạm dừng game'];
  return [DROPS[kind]?.icon ?? 'live', `Host: ${DROPS[kind]?.name ?? kind}, ${data.people} người`];
}

/** Host button, then the controls and the event log. onOpen(true) once the password is right. */
export function hostDesk(link, total, onOpen) {
  const el = h('div mt-6');
  const note = h('p mt-2 text-bad empty:hidden', { role: 'status' });
  const log = h('ol max-h-[50dvh] divide-y divide-divider overflow-y-auto');
  const title = h('p mb-3 font-semibold');
  const start = h('button btn min-h-12 w-full text-base', { type: 'button' });
  const drops = Object.entries(DROPS).map(([id, d]) => h('button btn h-auto min-h-12 justify-start py-2 text-left whitespace-normal', { type: 'button', title: d.text, onclick: (e) => send({ drop: id }, e.currentTarget) },
    icon(d.icon), h('span min-w-0', null, h('span block font-semibold', null, d.name), h('span caption block', null, d.text))));
  const card = roundCard(link, total, { host: true, onNext: (next, button) => send({ next }, button) });
  const skip = h('button btn mt-3 min-h-12 w-full', { type: 'button', onclick: () => send({ skip: link.last().round.n }, skip) }, icon('fast_forward'), 'Kết thúc vòng này ngay');
  const end = h('button btn mt-3 min-h-12 w-full', { type: 'button' });
  let sure = null; // timer while the end button waits for the second press
  const askAgain = (on) => { clearTimeout(sure); sure = on ? setTimeout(() => { askAgain(false); update(); }, 5000) : null; };
  end.onclick = () => {
    if (!sure) { askAgain(true); return update(); }
    askAgain(false);
    send({ end: true }, end);
  };
  let shown = false, newest = 0;

  async function send(body, button) {
    button.disabled = true;
    note.textContent = '';
    const reply = await link.call('host', { password: link.password, ...body });
    if (!reply?.rows) note.textContent = 'Chưa gửi được. Thử lại nhé.';
    button.disabled = false;
    update();
  }
  start.onclick = () => send({ open: !link.last().open }, start);

  function update() {
    if (!shown) return;
    const { open, ended, round, log: lines = [] } = link.last();
    const over = round.n * ROUND > total;
    title.textContent = open ? 'Host: game đang chạy' : ended ? 'Host: game đã kết thúc' : round.n > 1 ? 'Host: game đang tạm dừng' : 'Host: game chưa chạy';
    start.textContent = open ? 'Tạm dừng game' : ended ? 'Mở lại game' : round.n > 1 ? 'Chạy tiếp' : 'Bắt đầu cho cả phòng';
    start.classList.toggle('btn-accent', !open && !ended);
    end.hidden = Boolean(ended) || (!open && round.n === 1);
    end.replaceChildren(icon('flag'), sure ? 'Bấm lần nữa để kết thúc' : 'Kết thúc game, công bố top 5');
    end.classList.toggle('btn-accent', open && (over || Boolean(sure)));
    for (const b of drops) b.hidden = !open;
    skip.hidden = !open || over || round.rest;
    card.update();
    const fresh = lines.filter((l) => l.id > newest).reverse();
    for (const line of fresh) {
      const [name, text] = describe(line);
      log.prepend(h('li rise flex items-start gap-3 px-3 py-2', null, icon(name), h('span min-w-0 grow break-words', null, text), h('time caption shrink-0 tabular-nums', null, clock.format(line.at))));
      newest = line.id;
    }
    while (log.children.length > 200) log.lastChild.remove();
  }

  /** Tries the password. Returns an error text or null. */
  async function enter(password) {
    const reply = await link.call('host', { password });
    if (!reply?.rows) return reply?.error === 'password' ? 'Sai mật khẩu.' : 'Chưa kết nối được. Thử lại nhé.';
    link.password = password;
    try { sessionStorage.setItem(SAVED, password); } catch { /* asks again after a reload */ }
    shown = true;
    onOpen(true);
    resize(el, () => el.replaceChildren(
      card.el, h('div card mt-4 p-4', null, title, start, skip, end, h('div mt-3 grid gap-2 sm:grid-cols-2', null, drops), note),
      h('h2 mt-6 mb-3', null, 'Nhật ký'), h('div card overflow-hidden', null, log)));
    update();
    return null;
  }

  function ask() {
    const input = h('input field', { type: 'password', id: 'host-password', autocomplete: 'off' });
    const wrong = h('p mt-2 text-bad empty:hidden', { role: 'status' });
    resize(el, () => el.replaceChildren(h('form card rise p-4', { onsubmit: async (e) => { e.preventDefault(); wrong.textContent = (await enter(input.value)) ?? ''; } },
      h('label mb-2 block font-semibold', { for: 'host-password' }, 'Mật khẩu host'), h('div flex gap-2', null, input, h('button btn btn-accent min-h-12', { type: 'submit' }, 'Mở')), wrong)));
    input.focus();
  }

  el.append(h('button btn btn-subtle', { type: 'button', onclick: ask }, 'Host'));
  let saved = null;
  try { saved = sessionStorage.getItem(SAVED); } catch { /* not allowed here */ }
  if (saved) enter(saved);
  return { el, update };
}
