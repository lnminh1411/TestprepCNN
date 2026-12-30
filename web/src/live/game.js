import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { points } from '../lib/format.js';
import { browserId } from '../lib/store.js';
import { leave, resize, roll } from '../lib/motion.js';
import { play as sound } from '../lib/sound.js';
import { burst } from '../fun/confetti.js';
import { ALL_POWERUPS } from '../game/powerups.js';
import { answerQuestion, boxDue, BOXES, DROPS, held, orderOf, ROUND } from '../game/live.js';
import { quake, stealWheel, toast, twist } from './fx.js';
import { ranking } from './ranking.js';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const times = (id) => `×${BOXES[id].times.toLocaleString('vi')}`;
const boxFace = (id, gained) => (id === 'power'
  ? [gained ? icon(ALL_POWERUPS[gained].icon, 'filled') : icon('wand', 'filled'), h('span text-lg', null, gained ? `+1 ${ALL_POWERUPS[gained].name}` : '+1 powerup')]
  : id === 'x1' ? h('span text-lg', null, 'Không đổi gì') : h('span text-3xl font-bold', null, times(id)));

/** What happens to a player who is stolen from or shaken. Returns when the shaking is over. */
export async function suffer({ kind, data }) {
  if (kind === 'steal') {
    toast('money', 'bad', `${data.from} vừa cướp ${data.percent}% điểm của bạn: −${points(data.amount)}`);
    sound('wrong');
  } else if (kind === 'shake') {
    toast('phone_vibrate', 'bad', `${data.from} rung màn hình của bạn!`);
    await quake();
  } else if (DROPS[kind]) {
    const name = ALL_POWERUPS[data.power]?.name;
    toast(DROPS[kind].icon, DROPS[kind].good ? 'ok' : 'bad', {
      gift: `Host tặng bạn powerup ${name}`, strip: `Host lấy mất powerup ${name} của bạn`, tax: `Host thu thuế 10%: −${points(data.amount ?? 0)} điểm`,
      quake: 'Host cho cả phòng động đất!', flip: 'Host lật ngược màn hình!', blur: 'Host giấu kính của bạn rồi!',
    }[kind]);
    if (kind === 'quake') await quake();
    else if (kind === 'flip' || kind === 'blur') await twist(kind);
    else sound(DROPS[kind].good ? 'powerup' : 'wrong');
  }
}

/** Everything screens/play.js needs to run a question set as a live game. */
export function liveGame(link, test, room, lobby) {
  const order = orderOf(test.questions, room, browserId());
  const total = order.length;
  const mine = link.me();
  const { kept } = link;
  const same = kept.at === mine.state.i; // the powerup in use belongs to this question
  const s = {
    seed: `${room}:${browserId()}`, order, results: {}, bestStreak: 0, rights: 0,
    power: same ? kept.power ?? null : null, supersonicLeft: kept.supersonicLeft ?? 0,
  };
  const rank = h('span inline-flex items-center gap-1 tabular-nums text-text-2', { title: 'Hạng của bạn' });
  const top = ranking({ total, limit: 8 });
  let redraw = () => {}, pauses = 0, busy = false, table = null;

  function hand(state) {
    const mine = held(state);
    if (s.power && mine.includes(s.power)) mine.splice(mine.indexOf(s.power), 1);
    return mine;
  }
  function sync() {
    const { score, state } = link.me();
    Object.assign(s, { i: state.i, score, streak: state.streak, held: hand(state) });
  }
  sync();

  const paused = async (run) => {
    pauses++;
    try { return await run(); } finally { pauses--; }
  };

  link.on.change = () => {
    const last = link.last();
    const row = last.rows.find((r) => r.me);
    rank.replaceChildren(icon('trophy'), row ? `${row.rank}/${last.total}` : '');
    top.update(last.rows);
    table?.update(last.rows);
    pause(!last.open);
    const me = link.me();
    if (!me) return;
    const mine = hand(me.state);
    if (me.score !== s.score || mine.join() !== s.held.join()) { Object.assign(s, { score: me.score, held: mine }); redraw(); }
  };
  link.on.event = (e) => paused(() => suffer(e));
  let cover = null;
  function pause(yes) {
    if (yes && !cover) {
      pauses++;
      document.body.append(cover = h('div fade fixed inset-0 z-[95] flex flex-col items-center justify-center gap-3 bg-solid p-4 text-center', { role: 'status' }, h('h1', null, 'Host đang tạm dừng'), h('p text-text-2', null, 'Bài được giữ nguyên, thời gian không tính.')));
    } else if (!yes && cover) {
      pauses--;
      cover.remove();
      cover = null;
    }
  }
  let offline = null;
  link.on.offline = (yes) => {
    if (yes && !offline) document.body.append(offline = h('p fixed inset-x-0 top-14 z-[90] mx-auto w-fit rounded bg-bad-bg px-3 py-1 text-bad', { role: 'status' }, 'Mất mạng, đang kết nối lại. Bài vẫn được lưu.'));
    if (!yes && offline) { offline.remove(); offline = null; }
  };

  return {
    session: s, lobby, rank, sync,
    panel: h('div mt-4 hidden w-72 lg:block', null, h('h3 mb-2', null, 'Bảng xếp hạng'), top.el),
    get paused() { return pauses > 0; },
    watch(draw) { redraw = draw; link.on.change(); },
    keep() {
      Object.assign(kept, { at: s.i, power: s.power, supersonicLeft: s.supersonicLeft });
      link.store();
    },
    answer(q, { share, ms, supersonic }) {
      const { score, state } = link.me();
      const body = { i: state.i, share, ms: Math.round(ms), power: s.power, supersonic };
      const r = answerQuestion(state, score, q, body);
      link.answer(body);
      return { points: r.points, score: r.score, streak: r.state.streak };
    },
    boxNext: (i) => i % ROUND === 0,
    boxDue: () => boxDue(link.me().state),

    /** Steal or shake. Resolves with a line to show, or nothing. */
    async instant(id, stage) {
      if (busy) return null;
      busy = stage.inert = true;
      try {
        return await paused(async () => {
          await link.idle();
          sound('powerup');
          const reply = await link.insist(id, { rid: crypto.randomUUID() }, 4);
          sync();
          redraw();
          if (!reply) return 'Mất mạng nên chưa dùng được. Thử lại sau nhé.';
          if (!reply.act) return null;
          if (reply.act.none) return id === 'steal' ? 'Chưa ai có điểm để cướp. Bạn vẫn giữ powerup này.' : 'Chưa có ai khác đang chơi. Bạn vẫn giữ powerup này.';
          if (id === 'steal') { await stealWheel(reply.act); return `Đã cướp ${reply.act.percent}% điểm của ${reply.act.to}.`; }
          return `Màn hình của ${reply.act.to} đang rung.`;
        });
      } finally {
        busy = stage.inert = false;
      }
    },

    /** The three boxes after every 10 questions. Resolves when the player goes on. */
    async checkpoint(stage, dock) {
      const { state, score } = link.me();
      const round = state.box + 1, rounds = total / ROUND;
      const title = h('h1 text-center outline-none', { tabindex: '-1' }, 'Chọn 1 trong 3 hộp');
      const number = h('p text-center text-3xl font-bold tabular-nums', null, `${points(score)} điểm`);
      const line = h('p min-h-6 text-center text-text-2', { role: 'status' }, 'Hộp có thể nhân điểm, giảm điểm hoặc thêm powerup.');
      const news = h('div empty:hidden');
      table = ranking({ total, limit: 5 });
      table.update(link.last().rows);
      let picked;
      const chosen = new Promise((done) => { picked = done; });
      const boxes = [0, 1, 2].map((n) => h('button tile min-h-36 flex-col gap-2 text-white', { type: 'button', class: `tile-${[0, 3, 4][n]}`, 'aria-label': `Hộp ${n + 1}`, onclick: () => picked(n) }, h('span inline-flex scale-[2]', null, icon('gift', 'filled')), h('span mt-3 font-semibold', null, `Hộp ${n + 1}`)));
      stage.replaceChildren(h('div rise mx-auto my-auto flex w-full max-w-2xl flex-col gap-5', null,
        h('p caption text-center', null, `Trạm ${round}/${rounds}`), title, number, h('div grid grid-cols-3 gap-3', null, boxes), line, news, table.el));
      resize(dock, () => dock.replaceChildren());
      dock.classList.remove('bg-ok-bg', 'bg-bad-bg');
      dock.classList.add('bg-bg');
      scrollTo(0, 0);
      title.focus({ preventScroll: true });

      const choice = await chosen;
      boxes.forEach((b) => { b.disabled = true; });
      const wobble = boxes[choice].animate([{ rotate: '-4deg' }, { rotate: '4deg' }], { duration: 120, iterations: Infinity, direction: 'alternate' });
      sound('click');
      const [reply] = await Promise.all([link.idle().then(() => link.insist('box', { round, choice })), wait(700)]);
      wobble.cancel();
      if (!reply?.me) return;
      sync();
      const { opened } = link.last().me.state;
      const result = opened.boxes[opened.choice];
      const good = BOXES[result].times > 1 || result === 'power';
      const show = (n) => {
        boxes[n].replaceChildren(h('span pop flex flex-col items-center gap-2 text-center', null, boxFace(opened.boxes[n], n === opened.choice ? opened.gained : null)));
        boxes[n].classList.add(n !== opened.choice ? 'is-dim' : good ? 'is-right' : BOXES[result].times < 1 ? 'is-wrong' : 'is-selected');
      };
      show(opened.choice);
      sound(good ? 'streak' : BOXES[result].times < 1 ? 'wrong' : 'click');
      if (good) burst('streak');
      line.textContent = result === 'power' ? `Thêm powerup ${ALL_POWERUPS[opened.gained].name}, giữ được qua các vòng sau.` : result === 'x1' ? 'Hộp này không có gì.' : `Tổng điểm ${times(result)}.`;
      roll(opened.before, opened.after, (n) => { number.textContent = `${points(n)} điểm`; }, 900);
      redraw();
      await wait(900);
      [0, 1, 2].filter((n) => n !== opened.choice).forEach(show);
      if (s.held.length) resize(news, () => news.replaceChildren(h('div rise card p-4', null, h('p mb-3 font-semibold', null, `${s.held.length} powerup cho vòng sau`),
        h('ul grid gap-2 sm:grid-cols-2', null, s.held.map((id) => h('li flex items-center gap-3', null, icon(ALL_POWERUPS[id].icon), h('span', null, h('strong', null, ALL_POWERUPS[id].name), h('br'), h('span caption', null, ALL_POWERUPS[id].text))))))));
      await new Promise((go) => {
        const next = h('button btn btn-accent min-h-12 min-w-32 text-base', { type: 'button', onclick: go }, round < rounds ? `Vòng ${round + 1}` : 'Xem kết quả', icon('chevron_right'));
        resize(dock, () => dock.replaceChildren(h('div fade mx-auto flex max-w-6xl justify-end p-3', null, next)));
        next.focus({ preventScroll: true });
      });
      table = null;
      await leave(stage.firstChild, { translate: '-24px 0' });
    },
    close() {
      this.keep();
      offline?.remove();
      cover?.remove();
      link.close();
    },
  };
}
