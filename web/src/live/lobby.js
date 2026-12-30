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
import { hostDesk } from './host.js';
import { connect } from './link.js';
import { suffer } from './game.js';
import { ranking } from './ranking.js';
import { roundCard } from './round.js';

/** Waiting room, start button, live ranking and final result in one page. Works on a projector too: open it and leave it. */
export function lobby(root, live, room, base) {
  const link = connect(room, () => null);
  const top = ranking({ total: live.questions });
  const actions = h('div mt-5');
  const card = roundCard(link, live.questions); // who has finished the game still votes in the last round
  const vote = h('div mt-5', { hidden: true }, card.el);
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
    host.update();
    vote.hidden = !last.me?.done || Boolean(link.password);
    card.update();
    if (last.open && waited && !link.password && last.me && !last.me.done) { location.hash = `${base}/play`; return; }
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

  const rule = (name, title, text) => h('li flex gap-3', null, icon(name), h('span', null, h('strong', null, title), h('br'), h('span text-text-2', null, text)));
  const rules = h('section card mt-6 min-w-0 self-start p-4', null, h('h2 mb-3', null, 'Luật chơi'), h('ul flex flex-col gap-3', null,
          rule('book_open', `${live.questions} câu, chia ${live.questions / 10} vòng`, 'Cả lớp làm cùng một vòng, thứ tự câu mỗi người một khác. 50 câu đầu là nghĩa của từ. Trả lời càng nhanh điểm càng cao.'),
          rule('fast_forward', 'Vote Skip', 'Xong vòng thì đợi cả lớp. Khi 2/3 lớp đã xong, các bạn đó được vote. Đủ 1/3 số phiếu thì ai chưa xong bị bỏ qua các câu còn lại, không có điểm.'),
          rule('wand', '3 powerup mới mỗi vòng', 'Sau 10 câu powerup được đổi mới, cái chưa dùng sẽ mất.'),
          rule('gift', 'Sau mỗi vòng chọn 1 trong 3 hộp', 'Tổng điểm có thể ×3, ×2, ×1,75, ×1,5, ×1,25, giữ nguyên, ×0,75 hoặc ×0,5. Hộp cũng có thể thêm 1 powerup, cái này giữ được qua các vòng sau.'),
          rule('money', ALL_POWERUPS.steal.name, `${ALL_POWERUPS.steal.text}. Vòng quay chọn nạn nhân, lúc quay không tính giờ.`),
          rule('phone_vibrate', ALL_POWERUPS.shake.name, ALL_POWERUPS.shake.text),
          rule('shield_checkmark', ALL_POWERUPS.shield.name, ALL_POWERUPS.shield.text)));
  const host = hostDesk(link, live.questions, (on) => { rules.hidden = on; });
  link.on.change = update;
  link.on.event = suffer;
  draw('wait');
  link.poll();

  root.append(
    header(),
    h('main mx-auto w-full max-w-5xl px-4 py-6', null,
      h('a btn btn-subtle -ml-4 mb-2', { href: '#/' }, icon('arrow_left'), 'Trang chủ'),
      h('p caption', null, 'Live Quiz'), h('h1', null, live.title),
      h('div grid gap-x-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr]', null,
        h('div min-w-0', null, vote, actions,
          h('div mt-4 flex items-center gap-1', null, h('span mr-2', null, 'Nhạc, âm thanh:'), soundToggles({ memes: false })), host.el),
        h('section mt-6 min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-5', null, h('div mb-3 flex items-baseline gap-3', null, h('h2', null, 'Bảng xếp hạng'), count), top.el),
        rules)),
    footer());
  return () => link.close();
}
