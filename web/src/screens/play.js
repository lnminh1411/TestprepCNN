import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { rich } from '../lib/rich.js';
import { sendAnswer } from '../lib/api.js';
import { mountSegment } from '../lib/segment.js';
import { play as sound } from '../lib/sound.js';
import { TYPES } from '../questions/types.js';
import { VIEWS } from '../questions/views.js';
import { scoreAnswer, SUPERSONIC_MS } from '../game/scoring.js';
import { POWERUPS, MAX_HELD, EARN_EVERY, draw } from '../game/powerups.js';
import { finalMood, finish, loadSession, saveSession, seeded, shuffled, summary } from '../game/session.js';
import { mountMusic } from '../fun/music.js';
import { burst } from '../fun/confetti.js';
import { preloadMeme, showMeme } from '../fun/memes.js';
import { soundToggles } from './chrome.js';

const DRAWS_OWN_IMAGE = new Set(['labeling', 'hotspot', 'drop_pin', 'slide']);
const ONE_TAP = new Set(['multiple_choice', 'true_false', 'quiz_audio']); // these submit on tap
const PRAISE = ['Chuẩn luôn!', 'Quá ghê!', 'Đỉnh!', 'Chính xác!', 'Không trượt phát nào!'];
const COMFORT = ['Chưa đúng rồi', 'Hụt mất tiêu', 'Sai mất rồi', 'Suýt thì đúng'];
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function play(root, test) {
  const s = loadSession(test);
  if (!s) { location.replace(`#/t/${test.slug}`); return null; }
  const byId = new Map(test.questions.map((q) => [q.id, q]));
  let view = null, segment = null, timer = null, onEnter = null, dead = false;

  const progress = h('div h-full bg-accent transition-[width]');
  const counter = h('span tabular-nums text-text-2');
  const score = h('span font-semibold tabular-nums');
  const streak = h('span inline-flex items-center gap-1 tabular-nums');
  const timeText = h('span w-8 text-right font-semibold tabular-nums');
  const timeFill = h('div h-full origin-left bg-accent');
  const timeBar = h('div h-1 5 bg-divider', { 'aria-hidden': 'true' }, timeFill);
  const stage = h('div flex min-w-0 grow flex-col');
  const side = h('aside shrink-0 empty:hidden');
  const dock = h('div sticky bottom-0 z-10 mt-auto border-t border-divider bg-bg pb-[env(safe-area-inset-bottom)]');
  root.append(
    h('header sticky top-0 z-10 bg-bg', null,
      h('div flex items-center gap-2 px-2 py-1 sm:gap-4 sm:px-4', null,
        h('a btn btn-subtle btn-icon', { href: `#/t/${test.slug}`, 'aria-label': 'Thoát, bài làm được lưu lại', title: 'Thoát, bài làm được lưu lại' }, icon('dismiss')),
        counter, h('div grow'), streak, score, soundToggles()),
      h('div h-1 bg-divider', { 'aria-hidden': 'true' }, progress)),
    h('main mx-auto flex w-full max-w-6xl grow flex-col gap-4 p-4 lg:flex-row', null, stage, side),
    dock);
  const music = mountMusic(side);
  music.start();
  // iPhones ignore volume changes from a page, so pause the music there.
  const hush = (on) => (IOS ? (on ? music.stop() : music.start()) : music.duck(on));

  // Everything that needs the music lower right now: players on the page, the microphone, a YouTube clip.
  const noisy = new Set();
  function quiet(source, on) {
    const was = noisy.size > 0;
    noisy[on ? 'add' : 'delete'](source);
    if (noisy.size > 0 !== was) hush(!was);
  }
  stage.addEventListener('play', (e) => quiet(e.target, true), true);
  for (const type of ['pause', 'ended', 'error']) stage.addEventListener(type, (e) => quiet(e.target, false), true);

  function drawHud() {
    counter.textContent = `${Math.min(s.i + 1, s.order.length)}/${s.order.length}`;
    progress.style.width = `${(100 * s.i) / s.order.length}%`;
    score.textContent = `${s.score.toLocaleString('vi')} điểm`;
    streak.replaceChildren(icon('fire', s.streak > 1 ? 'filled' : 'regular'), String(s.streak));
    streak.classList.toggle('text-warn', s.streak > 1);
    streak.setAttribute('aria-label', `Chuỗi đúng ${s.streak}`);
  }

  function clear() {
    clearInterval(timer);
    view?.destroy();
    segment?.destroy();
    [...noisy].forEach((source) => quiet(source, false));
    view = segment = onEnter = null;
  }

  function show() {
    clear();
    while (s.results[s.order[s.i]]) s.i++; // reload between answer and "next"
    if (s.i >= s.order.length) {
      finish(test, s);
      location.replace(`#/t/${test.slug}/result`);
      return;
    }
    drawHud();
    const q = byId.get(s.order[s.i]);
    const type = TYPES[q.type];
    const graded = type.kind === 'graded';
    const timed = graded;
    const total = q.time * 1000;
    let left = total, running = !q.clip, done = false, retried = false;

    const area = h('div mt-4');
    const note = h('p mt-3 font-semibold text-warn', { role: 'status' });
    const ctx = {
      quiet,
      asset: (p) => (/^https:\/\//.test(p) ? p : `${import.meta.env.BASE_URL}tests/${test.slug}/${p}`),
      order: (n, group = '', { force = false } = {}) => {
        const list = [...Array(n).keys()];
        const random = seeded(`${s.seed}:${q.id}:${group}`);
        let out = shuffled(list, random);
        for (let i = 0; force && n > 1 && i < 5 && out.every((x, j) => x === j); i++) out = shuffled(list, random);
        return out;
      },
      changed: () => { submit.disabled = done || !running || view?.answer() == null; },
      submit: () => answer(),
    };
    const submit = h('button btn btn-accent min-h-12 min-w-32 text-base', { type: 'button', disabled: true, onclick: () => answer() }, type.kind === 'content' ? 'Tiếp tục' : 'Trả lời');
    const tray = h('div flex min-w-0 grow flex-wrap gap-2');

    const media = [
      q.image && !DRAWS_OWN_IMAGE.has(q.type) && h('img mx-auto mt-4 max-h-72 rounded-lg object-contain', { src: ctx.asset(q.image), alt: q.image_alt ?? 'Hình của câu hỏi' }),
      q.audio && h('audio mx-auto mt-4 w-full max-w-md', { src: ctx.asset(q.audio), controls: true }),
      q.video && h('video mx-auto mt-4 max-h-80 rounded-lg', { src: ctx.asset(q.video), controls: true, playsInline: true }),
    ];
    const clipBox = q.clip && h('div mb-4');
    const card = h('section min-w-0 grow outline-none', { tabindex: '-1' }, clipBox,
      type.kind !== 'content' && h('h2 overflow-x-auto text-center text-xl leading-8 outline-none sm:text-2xl sm:leading-9', { tabindex: '-1', html: rich(q.prompt) }), media, area, note);
    stage.replaceChildren(h('div rise my-auto flex flex-col gap-6 lg:flex-row', null,
      q.passage && h('article card max-h-[45dvh] overflow-y-auto p-4 text-base leading-7 lg:max-h-[70dvh] lg:w-2/5 lg:shrink-0', { tabindex: '0', 'aria-label': 'Đoạn đọc' },
        q.passage.title && h('h3 mb-2', { html: rich(q.passage.title) }), q.passage.image && h('img mb-3 rounded', { src: ctx.asset(q.passage.image), alt: '' }), h('div', { html: rich(q.passage.text) })),
      card));
    dock.replaceChildren(timed ? timeBar : '', h('div mx-auto flex min-h-18 max-w-6xl items-center gap-3 p-3', null, timed && timeText, tray, type.kind === 'free' && h('button btn btn-subtle min-h-12', { type: 'button', onclick: () => { if (done) return; done = true; view.lock(); s.results[q.id] = { kind: 'skipped' }; next(null); } }, 'Bỏ qua'), !ONE_TAP.has(q.type) && submit));
    dock.className = dock.className.replace(/ (bg-ok-bg|bg-bad-bg)/g, '');
    dock.classList.add('bg-bg');

    view = VIEWS[q.type](area, q, ctx);
    if (s.power && POWERUPS[s.power].erases) view.erase(s.power === 'fifty' ? 'half' : 1); // same options as before a reload
    onEnter = () => !submit.disabled && answer();
    scrollTo(0, 0);
    const heading = card.querySelector('h2') ?? card;
    heading.focus({ preventScroll: true });
    let armed = false;
    const usePower = (id) => {
      if (done || !running || s.power) return;
      if (id === 'jeopardy' && !armed) {
        armed = true;
        note.textContent = `${POWERUPS[id].text}. Bấm lần nữa để dùng.`;
        return;
      }
      if (POWERUPS[id].erases && !view.erase(id === 'fifty' ? 'half' : 1)) return;
      s.held.splice(s.held.indexOf(id), 1);
      s.power = id;
      note.textContent = `${POWERUPS[id].name}: ${POWERUPS[id].text}`;
      if (id === 'supersonic') s.supersonicLeft = SUPERSONIC_MS;
      saveSession(s);
      sound('powerup');
      drawTray();
      heading.focus({ preventScroll: true });
      ctx.changed();
    };
    function drawTray() {
      if (!timed) return tray.replaceChildren();
      const active = [s.power, s.supersonicLeft > 0 && s.power !== 'supersonic' && 'supersonic'].filter(Boolean);
      tray.replaceChildren(
        ...active.map((id) => h('span chip is-selected pop', { title: POWERUPS[id].text }, icon(POWERUPS[id].icon, 'filled'), `${POWERUPS[id].name}`)),
        ...s.held.map((id) => h('button btn flex-col gap-0 px-2 py-1 sm:flex-row sm:gap-2 sm:px-3', { type: 'button', title: POWERUPS[id].text, 'aria-label': `${POWERUPS[id].name}: ${POWERUPS[id].text}`, disabled: Boolean(s.power) || !running || (POWERUPS[id].erases && !type.erases), onclick: () => usePower(id) },
          icon(POWERUPS[id].icon), h('span text-[11px] leading-4 sm:text-sm', null, POWERUPS[id].name))));
    }
    drawTray();
    ctx.changed();

    if (q.clip) {
      const unlock = () => { running = true; area.inert = false; area.classList.remove('opacity-40'); drawTray(); ctx.changed(); };
      area.inert = true;
      area.classList.add('opacity-40');
      segment = mountSegment(clipBox, q.clip, { asset: ctx.asset, onRunning: (on) => quiet(q.clip, on), onDone: unlock, onError: () => { note.textContent = 'Video không tải được. Bạn vẫn trả lời được câu này.'; unlock(); } });
    }

    if (timed) {
      let last = performance.now(), lastSecond = null;
      const tick = () => {
        const now = performance.now();
        const step = Math.min(250, now - last); // a hidden tab ticks slowly, so the clock nearly stops there
        last = now;
        if (done || !running) return;
        if (s.supersonicLeft > 0) { s.supersonicLeft = Math.max(0, s.supersonicLeft - step); if (!s.supersonicLeft) drawTray(); }
        if (s.power !== 'freeze') left -= step;
        const sec = Math.max(0, Math.ceil(left / 1000));
        timeFill.style.transform = `scaleX(${Math.max(0, left / total)})`;
        timeFill.classList.toggle('bg-bad', sec <= 5);
        timeFill.classList.toggle('bg-accent', sec > 5);
        if (sec !== lastSecond) { timeText.textContent = sec; if (sec <= 5 && sec > 0 && lastSecond != null && s.power !== 'freeze') sound('tick'); lastSecond = sec; }
        if (left <= 0) answer(true);
      };
      tick();
      timer = setInterval(tick, 100);
    }

    async function answer(timeout = false) {
      if (done || (!running && !timeout)) return;
      const value = view.answer() ?? (timeout ? view.partial?.() ?? null : null);
      if (value == null && !timeout) return;
      const share = graded ? type.grade(q, value) : null;
      if (graded && share < 1 && s.power === 'immunity' && !retried && !timeout) {
        retried = true;
        note.textContent = 'Miễn nhiễm! Chọn lại một lần nữa.';
        area.classList.remove('shake'); void area.offsetWidth; area.classList.add('shake');
        sound('wrong');
        view.retry();
        ctx.changed();
        return;
      }
      done = true;
      clearInterval(timer);
      note.textContent = '';
      submit.disabled = true;
      view.lock();
      if (type.kind === 'content') { s.results[q.id] = { kind: 'content' }; return next(null); }
      if (type.kind === 'opinion') {
        submit.textContent = 'Đang gửi...';
        const res = await sendAnswer(test.slug, q.id, { opinion: value });
        if (dead || view === null) return;
        if (res?.error === 'blocked') {
          show();
          stage.querySelector('[role=status]').textContent = 'Câu trả lời có từ không phù hợp. Bạn viết lại nhé.';
          return;
        }
        s.results[q.id] = { kind: 'opinion' };
        saveSession(s);
        view.reveal({ answer: value, stats: res?.tally ?? null });
        return feedback({ title: 'Cảm ơn bạn!', extra: res?.tally ? null : 'Chưa xem được kết quả của các bạn khác.' });
      }
      view.reveal({ answer: value, share });
      if (type.kind === 'free') {
        submit.remove();
        const rate = (v) => { s.results[q.id] = { kind: 'free', share: v }; saveSession(s); feedback({ title: 'Đã ghi lại', explain: q.explanation }); };
        dock.replaceChildren(h('div mx-auto flex max-w-6xl flex-wrap items-center gap-2 p-3', null, h('span grow font-semibold outline-none', { tabindex: '-1' }, 'So với đáp án mẫu, bạn làm được chưa?'),
          h('button btn min-h-12', { type: 'button', onclick: () => rate(0) }, 'Chưa đúng'), h('button btn min-h-12', { type: 'button', onclick: () => rate(0.5) }, 'Gần đúng'), h('button btn btn-accent min-h-12', { type: 'button', onclick: () => rate(1) }, 'Đúng rồi')));
        dock.querySelector('span').focus({ preventScroll: true });
        return;
      }

      const full = share >= 1;
      let gained = null;
      const power = s.power;
      const before = { streak: s.streak, misses: s.misses ?? 0 };
      const r = scoreAnswer({ share, timeLeft: left / total, streak: s.streak, score: s.score, power, supersonic: s.supersonicLeft > 0 });
      Object.assign(s, { score: r.score, streak: r.streak, bestStreak: Math.max(s.bestStreak, r.streak) });
      const { points } = r;
      if (full && ++s.rights % EARN_EVERY === 0 && s.held.length < MAX_HELD) s.held.push((gained = draw(s.held)));
      s.power = null;
      s.misses = full ? 0 : before.misses + 1;
      s.results[q.id] = { kind: 'graded', share };
      saveSession(s);
      drawHud();
      const onStreak = full && s.streak >= 3 && s.streak % 3 === 0;
      const used = 1 - Math.max(0, left) / total;
      const lastOne = s.i + 1 >= s.order.length;
      const pct = lastOne ? summary(test, s).pct : Math.round(share * 100);
      let mood = null;
      if (lastOne) mood = finalMood(pct);
      else {
        mood = full
          ? onStreak ? 'streak' : power ? 'powerup' : before.misses >= 2 ? 'comeback' : used < 0.3 ? 'right_fast' : used > 0.75 ? 'right_slow' : 'right'
          : timeout && !share ? 'timeout' : power === 'jeopardy' ? 'jeopardy_lost' : before.streak >= 3 && !s.streak ? 'streak_lost' : share > 0 ? 'partial' : used < 0.3 ? 'wrong_fast' : used > 0.75 ? 'wrong_slow' : 'wrong';
      }
      if (mood) preloadMeme(mood, { sec: Math.max(1, Math.round((used * total) / 1000)), left: Math.max(0, Math.floor(left / 1000)), streak: s.streak || before.streak, pct });
      sound(full ? (onStreak ? 'streak' : 'right') : 'wrong');
      if (full) burst(onStreak ? 'streak' : 'right');
      const stats = h('span');
      sendAnswer(test.slug, q.id, { correct: full && !retried }).then((res) => { if (res?.total > 1) stats.textContent = `${res.correctPct}% các bạn trả lời đúng ngay lần đầu.`; });
      feedback({
        timeout,
        tone: full ? 'ok' : 'bad', points, stats, explain: q.explanation,
        title: full ? pick(PRAISE) : timeout && !share ? 'Hết giờ!' : share > 0 ? `Đúng ${Math.round(share * 100)}%` : pick(COMFORT),
        extra: gained && `Nhận powerup: ${POWERUPS[gained].name}`,
        mood: lastOne ? null : mood,
      });
    }

    function feedback({ timeout = false, tone, title, points, explain, extra, stats, mood = null }) {
      const go = h('button btn btn-accent min-h-12 min-w-32 text-base', { type: 'button', onclick: () => next(mood) }, s.i + 1 < s.order.length ? 'Câu tiếp' : 'Xem kết quả', icon('chevron_right'));
      dock.classList.remove('bg-bg');
      dock.classList.add(tone === 'ok' ? 'bg-ok-bg' : tone === 'bad' ? 'bg-bad-bg' : 'bg-bg');
      dock.replaceChildren(h('div rise mx-auto flex max-w-6xl flex-wrap items-end gap-3 p-4 outline-none', { role: 'status', tabindex: '-1' },
        h('div min-w-0 grow basis-64', null,
          h('p', { class: `flex items-center gap-2 text-lg font-semibold ${tone === 'ok' ? 'text-ok' : tone === 'bad' ? 'text-bad' : ''}` }, tone && icon(tone === 'ok' ? 'checkmark_circle' : 'dismiss_circle', 'filled'), title,
            points != null && h('span pop tabular-nums', null, `${points >= 0 ? '+' : ''}${points}`)),
          explain && h('div mt-1 max-h-[30dvh] overflow-y-auto text-base leading-6', { html: rich(explain) }),
          h('p caption mt-1 empty:hidden', null, extra, extra && stats && ' ', stats)), go));
      // Out of time in the middle of typing: the next key must not skip the explanation.
      onEnter = null;
      (timeout ? dock.lastChild : go).focus({ preventScroll: true });
      setTimeout(() => { if (go.isConnected) onEnter = () => go.click(); }, timeout ? 1000 : 0);
    }

    let leaving = false;
    async function next(mood) {
      if (leaving) return;
      leaving = true;
      onEnter = null;
      s.i++;
      saveSession(s);
      if (mood) await showMeme(mood);
      if (!dead) show();
    }
  }

  const onKey = (e) => {
    if (e.key !== 'Enter' || e.repeat || e.isComposing || e.target.closest('button, a, textarea, summary, select, [role=button]')) return;
    if (onEnter) { e.preventDefault(); onEnter(); }
  };
  document.addEventListener('keydown', onKey);
  show();
  return () => {
    dead = true;
    if (!s.results[s.order.at(-1)]) saveSession(s);
    clear();
    music.destroy();
    document.removeEventListener('keydown', onKey);
  };
}
