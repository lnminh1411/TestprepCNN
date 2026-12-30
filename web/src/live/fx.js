import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { points } from '../lib/format.js';
import { leave, reducedMotion } from '../lib/motion.js';
import { play as sound } from '../lib/sound.js';
import { burst } from '../fun/confetti.js';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const SPIN_MS = 4200, SHAKE_MS = 4500, TWIST_MS = 8000;
const COLORS = ['var(--tile-0)', 'var(--tile-1)', 'var(--tile-3)', 'var(--tile-4)', 'var(--tile-5)'];

let stack = null;
/** Short message at the top, above everything. */
export function toast(name, tone, ...text) {
  stack ??= h('div pointer-events-none fixed inset-x-0 top-14 z-[120] flex flex-col items-center gap-2 px-4', { role: 'alert' });
  if (!stack.isConnected) document.body.append(stack);
  const el = h('div', { class: `card rise flex max-w-md items-center gap-3 px-4 py-3 font-semibold shadow-lg ${tone === 'bad' ? 'bg-bad-bg text-bad' : 'bg-ok-bg text-ok'}` }, icon(name, 'filled'), h('span', null, ...text));
  stack.append(el);
  setTimeout(() => leave(el, { translate: '0 -16px' }).then(() => el.remove()), 5000);
}

/** Wheel of names that stops at the victim, then shows the loot. Resolves when it is gone. */
export async function stealWheel({ to, names, percent, amount }) {
  const list = names.length < 2 ? [...names, ...names] : names; // one name still needs a wheel to spin
  const size = 360 / list.length;
  const at = list.indexOf(to);
  const slices = list.map((_, i) => `${COLORS[(i === list.length - 1 && i % COLORS.length === 0 ? i + 1 : i) % COLORS.length]} ${i * size}deg ${(i + 1) * size}deg`);
  const wheel = h('div relative size-full rounded-full border-4 border-solid', { style: { background: `conic-gradient(${slices.join(', ')})` } },
    list.map((n, i) => h('span absolute left-1/2 top-0 h-1/2 origin-bottom', { style: { rotate: `${(i + 0.5) * size}deg`, translate: '-50%' } },
      h('span block max-h-[30vmin] overflow-hidden pt-3 text-base font-semibold sm:text-lg text-ellipsis whitespace-nowrap text-white [writing-mode:vertical-rl]', null, n))));
  const line = h('p min-h-20 text-center text-2xl leading-9 font-semibold', { role: 'status' }, 'Cướp của ai đây?');
  const el = h('div fade fixed inset-0 z-[110] flex flex-col items-center justify-center gap-6 bg-solid p-4 outline-none', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Cướp điểm', tabindex: '-1' },
    h('h2', null, 'Cướp điểm'),
    h('div relative size-[min(80vw,52dvh)]', null, wheel,
      h('div absolute left-1/2 -top-3 z-10 -translate-x-1/2 border-x-[14px] border-t-[24px] border-x-transparent border-t-[var(--text)]', { 'aria-hidden': 'true' })),
    line);
  document.body.append(el);
  el.focus();
  const stop = 360 * 6 - (at + 0.5) * size - (Math.random() - 0.5) * size * 0.7;
  if (reducedMotion()) wheel.style.rotate = `${stop}deg`;
  else {
    const turn = wheel.animate([{ rotate: '0deg' }, { rotate: `${stop}deg` }], { duration: SPIN_MS, easing: 'cubic-bezier(.12, .7, .1, 1)', fill: 'forwards' });
    let gap = 60; // clicks that slow down with the wheel
    for (let t = 0; t < SPIN_MS - 300; t += gap, gap *= 1.13) setTimeout(() => sound('click'), t);
    await Promise.race([turn.finished, wait(SPIN_MS + 1500)]); // a slow phone draws late: name the victim when the wheel has stopped
  }
  line.replaceChildren(h('span pop inline-block', null, `Cướp ${percent}% của ${to}`), h('br'), h('span pop inline-block text-ok', null, `+${points(amount)} điểm`));
  sound('streak');
  burst('streak');
  await wait(2200);
  await leave(el);
  el.remove();
}

/** Turns the page over or blurs it for a while. The answers still work. */
export async function twist(kind) {
  const page = document.getElementById('app');
  sound('wrong');
  if (kind === 'flip') page.style.transformOrigin = `50% ${scrollY + innerHeight / 2}px`;
  const on = kind === 'flip' ? { rotate: '180deg' } : { filter: 'blur(7px)' };
  const off = kind === 'flip' ? { rotate: '0deg' } : { filter: 'blur(0)' };
  page.animate([off, { ...on, offset: 0.06 }, { ...on, offset: 0.94 }, off], { duration: TWIST_MS });
  await wait(TWIST_MS);
  page.style.transformOrigin = '';
}

/** Shakes the whole page. The answers still work. */
export async function quake() {
  navigator.vibrate?.([300, 80, 300, 80, 500, 80, 700]);
  sound('wrong');
  if (reducedMotion()) return wait(1000);
  const page = document.getElementById('app');
  const frames = Array.from({ length: 46 }, (_, i) => {
    const power = 1 - (i / 46) ** 3;
    return { transform: `translate(${(Math.random() - 0.5) * 44 * power}px, ${(Math.random() - 0.5) * 34 * power}px) rotate(${(Math.random() - 0.5) * 5 * power}deg)` };
  });
  document.documentElement.style.overflowX = 'clip';
  page.animate([...frames, { transform: 'none' }], { duration: SHAKE_MS });
  await wait(SHAKE_MS);
  document.documentElement.style.overflowX = '';
}
