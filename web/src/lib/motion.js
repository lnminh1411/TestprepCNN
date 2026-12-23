// Motion for things that close, move or change size. Things that only appear use the CSS classes rise, pop and fade.
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const EASE = 'cubic-bezier(0, 0, 0, 1)';
const wait = (ms) => new Promise((done) => setTimeout(done, ms)); // `finished` never settles in a hidden tab
const running = new WeakMap(); // the move or resize of an element that is still going on

/** Fades an element out. It stays invisible, so remove or replace it afterwards. */
export async function leave(el, to = {}, ms = 120) {
  if (reducedMotion() || !el?.isConnected) return;
  el.animate({ opacity: 0, ...to }, { duration: ms, easing: 'ease-in', fill: 'forwards' });
  await wait(ms);
}

/** Runs change() and lets the element glide from its old height to the new one. */
export async function resize(el, change, ms = 200) {
  const before = el.offsetHeight;
  running.get(el)?.cancel();
  change();
  const after = el.offsetHeight;
  if (reducedMotion() || !el.isConnected || before === after) return;
  running.set(el, el.animate([{ height: `${before}px`, overflow: 'clip' }, { height: `${after}px`, overflow: 'clip' }], { duration: ms, easing: EASE }));
  await wait(ms);
}

/** Closes an element, so what is below it glides up, then removes it. */
export async function collapse(el, ms = 180) {
  el.inert = true;
  if (!reducedMotion() && el.offsetHeight) {
    const { height, marginTop, paddingTop, paddingBottom } = getComputedStyle(el);
    el.animate([{ height, marginTop, paddingTop, paddingBottom, opacity: 1, overflow: 'clip' }, { height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0, opacity: 0, overflow: 'clip' }], { duration: ms, easing: EASE, fill: 'forwards' });
    await wait(ms);
  }
  el.remove();
}

/** Runs change() and lets every element glide from its old place to its new one. */
export function glide(els, change, ms = 200) {
  const before = els.map((el) => el.getBoundingClientRect());
  els.forEach((el) => running.get(el)?.cancel());
  change();
  if (reducedMotion()) return;
  els.forEach((el, i) => {
    const now = el.getBoundingClientRect();
    const x = before[i].left - now.left, y = before[i].top - now.top;
    if (!before[i].width || !now.width || (Math.abs(x) < 1 && Math.abs(y) < 1)) return;
    running.set(el, el.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: ms, easing: EASE }));
  });
}

/** Counts from one number to another. write(n) draws it. */
export function roll(from, to, write, ms = 500) {
  if (reducedMotion() || document.hidden || from === to) return write(to);
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / ms));
    write(Math.round(from + (to - from) * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
