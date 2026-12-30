import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { points } from '../lib/format.js';
import { load, save } from '../lib/store.js';
import { resize } from '../lib/motion.js';
import { play as sound } from '../lib/sound.js';
import { burst } from '../fun/confetti.js';
import { nameForm } from '../screens/board.js';
import { footer, header, soundToggles } from '../screens/chrome.js';
import { ALL_POWERUPS } from '../game/powerups.js';
import { connect } from './link.js';
import { suffer } from './game.js';
import { ranking } from './ranking.js';

/** Waiting room, start button, live ranking and final result in one page. Works on a projector too: open it and leave it. */
export function lobby(root, live, room, base) {
  const link = connect(room, () => null);
  const top = ranking({ total: live.questions });
  const actions = h('div mt-5');
  const count = h('span caption');
  let shown = null, result = null, waited = false;

  const start = async (button) => {
    button.disabled = true;
    const error = await link.join();
    if (!error) { if (link.last().open) location.hash = `${base}/play`; else update(); return; }
    button.disabled = false;
    if (error === 'no_name') return draw('name');
    actions.querySelector('[role=status]').textContent = 'Chưa vào được. Kiểm tra mạng rồi bấm lại.';
  };
  const startButton = (label) => {
    const b = h('button btn btn-accent min-h-12 w-full text-base', { type: 'button', onclick: () => start(b) }, icon('play', 'filled'), label);
    return b;
  };
  const askName = () => h('div card rise p-4', null, nameForm({ label: 'Tiếp tục', onDone: () => { shown = null; update(); } }));

  /** view: name | ready | waiting | playing | done | wait. waiting: joined, the host has not started yet. */
  function draw(view) {
    if (view === shown) return;
    shown = view;
    const name = link.last()?.me?.name ?? load('name');
    const me = link.last()?.me;
    const row = link.last()?.rows.find((r) => r.me);
    resize(actions, () => {
      if (view === 'waiting') {
        actions.replaceChildren(h('div card rise p-6 text-center', { role: 'status' }, h('h2', null, 'Chờ host bắt đầu'), h('p mt-2', null, 'Bạn đã vào phòng với tên ', h('strong', null, name), '.'),
          h('p mt-1 text-text-2', null, 'Để nguyên trang này, game sẽ tự bắt đầu.')));
      } else if (view === 'name') actions.replaceChildren(askName());
      else if (view === 'done') {
        const pct = Math.round((100 * me.state.shares) / live.questions);
        actions.replaceChildren(h('div card rise p-6 text-center', null, h('p text-text-2', null, 'Bạn đã làm xong'), h('p my-2 text-4xl font-bold tabular-nums', null, `${points(me.score)} điểm`),
          h('p font-semibold', null, `Hạng ${row.rank}/${link.last().total}, đúng ${pct}%`), h('p mt-2 text-text-2', null, 'Các bạn khác vẫn cướp được điểm của bạn, nên hạng còn thay đổi.')));
        if (!load(`cheered:${room}`)) { save(`cheered:${room}`, true); sound('finish'); burst('streak'); }
      } else if (view === 'wait') actions.replaceChildren(h('p card p-4 text-text-2', { role: 'status' }, 'Đang kết nối...'));
      else {
        actions.replaceChildren(
          h('p fade mb-3 flex flex-wrap items-center gap-2', null, h('span', null, 'Chơi với tên ', h('strong', null, name)),
            view === 'ready' && h('button btn btn-subtle', { type: 'button', onclick: () => draw('name') }, 'Đổi tên')),
          startButton(view === 'playing' ? `Chơi tiếp từ câu ${me.state.i + 1}/${live.questions}` : 'Vào phòng'), h('p mt-2 text-bad empty:hidden', { role: 'status' }));
      }
    });
  }

  function update() {
    const last = link.last();
    if (!last) return draw('wait');
    top.update(last.rows);
    count.textContent = last.total ? `${last.total} người` : '';
    drawHost();
    if (last.open && waited && last.me && !last.me.done) { location.hash = `${base}/play`; return; }
    waited = !last.open && Boolean(last.me);
    if (shown === 'name' && load('name') && !last.me) return; // the player is changing the name
    if (last.me?.done) { // drawn again only for a new score or place
      const now = `${last.me.score}/${last.rows.find((r) => r.me).rank}/${last.total}`;
      if (now !== result) shown = null;
      result = now;
      return draw('done');
    }
    draw(!load('name') && !last.me ? 'name' : !last.me ? 'ready' : last.open ? 'playing' : 'waiting');
  }

  // Host controls. The password stays in this page's memory only.
  const host = h('div mt-6');
  let password = null;
  const command = async (open, note) => {
    const reply = await link.call('host', { password, open });
    if (!reply?.rows && note) note.textContent = reply?.error === 'password' ? 'Sai mật khẩu.' : 'Chưa kết nối được. Thử lại nhé.';
    return Boolean(reply?.rows);
  };
  const askPassword = () => {
    const input = h('input field', { type: 'password', id: 'host-password', autocomplete: 'off' });
    const note = h('p mt-2 text-bad empty:hidden', { role: 'status' });
    resize(host, () => host.replaceChildren(h('form card rise p-4', { onsubmit: async (e) => {
      e.preventDefault();
      password = input.value;
      if (await command(undefined, note)) { hostShown = null; drawHost(); } else password = null;
    } }, h('label mb-2 block font-semibold', { for: 'host-password' }, 'Mật khẩu host'), h('div flex gap-2', null, input, h('button btn btn-accent min-h-12', { type: 'submit' }, 'Mở')), note)));
    input.focus();
  };
  let hostShown = null;
  function drawHost() {
    const open = link.last()?.open;
    if (password === null ? hostShown === 'button' : hostShown === open) return;
    if (password === null) {
      hostShown = 'button';
      return host.replaceChildren(h('button btn btn-subtle', { type: 'button', onclick: askPassword }, 'Host'));
    }
    hostShown = open;
    const note = h('p mt-2 text-bad empty:hidden', { role: 'status' });
    const b = h('button', { type: 'button', class: `btn ${open ? '' : 'btn-accent'} min-h-12 w-full text-base`, onclick: async () => { b.disabled = true; await command(!open, note); b.disabled = false; } }, open ? 'Tạm dừng game' : 'Bắt đầu cho cả phòng');
    resize(host, () => host.replaceChildren(h('div card p-4', null, h('p mb-3 font-semibold', null, open ? 'Host: game đang chạy' : 'Host: game chưa chạy'), b, note)));
  }
  link.on.change = update;
  link.on.event = suffer;
  draw('wait');
  link.poll();

  const rule = (name, title, text) => h('li flex gap-3', null, icon(name), h('span', null, h('strong', null, title), h('br'), h('span text-text-2', null, text)));
  root.append(
    header(),
    h('main mx-auto w-full max-w-5xl px-4 py-6', null,
      h('a btn btn-subtle -ml-4 mb-2', { href: '#/' }, icon('arrow_left'), 'Trang chủ'),
      h('p caption', null, 'Live Quiz'), h('h1', null, live.title),
      h('div grid gap-x-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr]', null,
        h('div min-w-0', null, actions,
          h('div mt-4 flex items-center gap-1', null, h('span mr-2', null, 'Nhạc, âm thanh:'), soundToggles({ memes: false })), host),
        h('section mt-6 min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-5', null, h('div mb-3 flex items-baseline gap-3', null, h('h2', null, 'Bảng xếp hạng'), count), top.el),
        h('section card mt-6 min-w-0 self-start p-4', null, h('h2 mb-3', null, 'Luật chơi'), h('ul flex flex-col gap-3', null,
          rule('book_open', `${live.questions} câu, chia ${live.questions / 10} vòng`, 'Mỗi người có thứ tự câu riêng. Trả lời càng nhanh điểm càng cao.'),
          rule('wand', '3 powerup mới mỗi vòng', 'Sau 10 câu powerup được đổi mới, cái chưa dùng sẽ mất.'),
          rule('gift', 'Sau mỗi vòng chọn 1 trong 3 hộp', 'Tổng điểm có thể ×3, ×2, ×1,75, ×1,5, ×1,25, giữ nguyên, ×0,75 hoặc ×0,5. Hộp cũng có thể thêm 1 powerup, cái này giữ được qua các vòng sau.'),
          rule('money', ALL_POWERUPS.steal.name, `${ALL_POWERUPS.steal.text}. Vòng quay chọn nạn nhân, lúc quay không tính giờ.`),
          rule('phone_vibrate', ALL_POWERUPS.shake.name, ALL_POWERUPS.shake.text))))),
    footer());
  return () => link.close();
}
