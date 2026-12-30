import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { points } from '../lib/format.js';
import { leave, reducedMotion, roll } from '../lib/motion.js';
import { hush, play as sound } from '../lib/sound.js';
import { burst } from '../fun/confetti.js';

const LEAD = 4000; // after the host ends the game: every page has heard of it by then and starts at the same time
const PLACES = { 1: { height: 100, color: '#ffc933' }, 2: { height: 74, color: '#cfd8e3' }, 3: { height: 54, color: '#e39a63' } };

/** When each place shows up, in ms. The same on every page, because it only depends on how many players there are. */
export function script(players) {
  const steps = [];
  let at = 1200;
  for (const place of [5, 4, 3, 2, 1]) {
    if (place > players) continue;
    const drums = place > 3 ? 0 : place === 1 ? 3000 : 2000;
    if (drums) steps.push({ at, drums: place === 1 ? 'drumsLong' : 'drums' });
    at += drums;
    steps.push({ at, place });
    at += place > 3 ? 1500 : 2200;
  }
  return { steps, end: at };
}

/** Still worth opening by itself: the show is running or has just finished. */
export const isFresh = (last, now) => last.rows.length > 0 && now - last.ended < LEAD + script(last.rows.length).end + 60_000;

/**
 * Places 5 and 4, then the podium from third to first. rows: the final ranking. startAt and now() in server time, so that
 * the whole class sees it together. Someone who comes late gets the missed part without the show.
 * tunes: plays the drum rolls and the victory tune, on the host's page only, not on 35 phones at once.
 * Returns close().
 */
export function finale(root, { rows, total, ended, now, replay = false, tunes, onClose }) {
  const startAt = replay ? now() + 600 : ended + LEAD;
  const { steps, end } = script(rows.length);
  const timers = [];
  let closed = false;

  const columns = {}, runners = {};
  const who = (r) => (r.me ? `${r.name} (bạn)` : r.name);
  const column = (place) => {
    const r = rows[place - 1];
    const name = h('p line-clamp-2 font-bold break-words sm:text-2xl', null, r && who(r)), score = h('p text-sm tabular-nums sm:text-lg', null, r && points(r.score));
    const label = h('div invisible relative z-1 px-1 pb-2 text-center', null, place === 1 && h('div mb-4 text-[#ffc933]', null, h('span inline-flex scale-[2.2]', null, icon('crown', 'filled'))), name, score);
    const bar = h('div relative z-1 flex w-full justify-center overflow-hidden rounded-t-md text-4xl font-black text-[#1b1b1b] sm:text-6xl', { style: `height:0;background:${PLACES[place].color}` }, h('span mt-3', null, place));
    columns[place] = { r, label, bar, score };
    return h('div flex h-full min-w-0 flex-col justify-end', null, label, bar);
  };
  const runner = (place) => {
    const r = rows[place - 1];
    runners[place] = h('div invisible flex min-w-0 items-center gap-3 rounded-md bg-white/15 px-4 py-3', null, h('span text-2xl font-black', null, place), h('span min-w-0 grow truncate font-semibold', null, r && who(r)), h('span shrink-0 tabular-nums', null, r && points(r.score)));
    return runners[place];
  };
  const spoken = h('p sr-only', { role: 'status' });
  const mine = rows.find((r) => r.me);
  const ending = h('div invisible flex flex-col items-center gap-4', null,
    mine && h('p text-lg font-semibold', null, mine.rank <= 3 ? `Bạn đứng hạng ${mine.rank}. Quá đỉnh!` : `Bạn đứng hạng ${mine.rank}/${total}, ${points(mine.score)} điểm`),
    h('button btn min-h-12 text-base', { type: 'button', onclick: () => close() }, 'Xem bảng xếp hạng'));
  const rays = h('div fixed inset-0 overflow-hidden', { hidden: true, 'aria-hidden': 'true' }, h('div rays'));
  const el = h('div finale fade fixed inset-0 z-[90] overflow-y-auto', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Kết quả chung cuộc', tabindex: '-1' },
    h('button btn btn-subtle btn-icon absolute top-3 right-3 z-2', { type: 'button', 'aria-label': 'Đóng', title: 'Đóng', onclick: () => close() }, icon('dismiss')),
    rays,
    h('div relative mx-auto flex min-h-full w-full max-w-4xl flex-col justify-center gap-6 px-4 py-10', null,
      h('h1 rise text-center text-4xl font-black sm:text-6xl', null, 'Kết quả chung cuộc'),
      h('div grid h-[52dvh] min-h-80 grid-cols-3 gap-2 sm:gap-4', null, column(2), column(1), column(3)),
      rows.length > 3 && h('div grid gap-3 sm:grid-cols-2', null, runner(4), rows.length > 4 && runner(5)),
      ending, spoken));

  function reveal(place, quiet) {
    const r = rows[place - 1];
    if (!quiet) spoken.textContent = `Hạng ${place}: ${who(r)}, ${points(r.score)} điểm`;
    if (place > 3) {
      runners[place].classList.remove('invisible');
      if (!quiet) { runners[place].classList.add('pop'); if (tunes) sound('right'); }
      return;
    }
    const { bar, label, score } = columns[place];
    bar.style.height = `${PLACES[place].height * 0.62}%`;
    label.classList.remove('invisible');
    if (place === 1) rays.hidden = false;
    if (quiet) return;
    if (!reducedMotion()) {
      bar.animate([{ height: 0 }, {}], { duration: 700, easing: 'cubic-bezier(.2, 1.3, .4, 1)' });
      label.animate([{ opacity: 0, scale: 0.4 }, { opacity: 0, scale: 0.4, offset: 0.4 }, { opacity: 1, scale: 1 }], { duration: 1000, easing: 'cubic-bezier(.2, 1.4, .4, 1)' });
    }
    roll(0, r.score, (n) => { score.textContent = points(n); }, 1200);
    if (tunes) sound(place === 1 ? 'victory' : 'reveal');
    burst(place === 1 ? 'finish' : 'streak');
    if (place === 1) for (const ms of [1500, 3000, 4500]) timers.push(setTimeout(() => burst('finish'), ms));
  }
  function plan(at, run) {
    const left = startAt + at - now();
    if (left < -500) run(true);
    else timers.push(setTimeout(run, Math.max(0, left), false));
  }

  const onKey = (e) => { if (e.key === 'Escape') close(); };
  async function close() {
    if (closed) return;
    closed = true;
    timers.forEach(clearTimeout);
    hush();
    document.removeEventListener('keydown', onKey);
    root.inert = false;
    document.documentElement.style.overflow = '';
    onClose?.();
    await leave(el, {}, 200);
    el.remove();
  }

  document.body.append(el);
  root.inert = true;
  document.documentElement.style.overflow = 'hidden';
  document.addEventListener('keydown', onKey);
  el.focus({ preventScroll: true });
  for (const { at, place, drums } of steps) plan(at, (quiet) => { if (place) reveal(place, quiet); else if (!quiet && tunes) sound(drums); });
  plan(end, (quiet) => { ending.classList.remove('invisible'); if (!quiet) ending.classList.add('rise'); });
  return close;
}
