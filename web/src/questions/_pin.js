import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';

const PIN = '<svg viewBox="0 0 24 24" class="size-full overflow-visible fill-current stroke-solid"><path d="M12 24s8-9.2 8-15A8 8 0 0 0 4 9c0 5.8 8 15 8 15Z"/></svg>';
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const percent = (v) => Math.min(100, Math.max(0, Math.round(v * 10) / 10));
const place = (el, { x, y }) => {
  el.style.left = `${x}%`;
  el.style.top = `${y}%`;
};

/** Image with one movable pin, used by hotspot and drop_pin. Positions are percent of image width and height. */
export function pinBoard(root, src, hint, changed) {
  let pin = null;
  let locked = false;
  let grab = null;

  const img = h('img', {
    src, alt: 'Ảnh của câu hỏi', draggable: 'false', class: 'block w-full rounded-md select-none cursor-crosshair touch-manipulation',
    onclick: (e) => !locked && set(at(e)),
  });
  const ready = new Promise((resolve) => img.addEventListener('load', () => {
    stage.style.width = `min(100%, calc(65dvh * ${img.naturalWidth / img.naturalHeight || 1}))`;
    resolve();
  }));
  img.addEventListener('error', () => stage.replaceWith(h('p', { class: 'card p-4', role: 'alert' }, 'Không tải được ảnh. Bạn kiểm tra mạng rồi tải lại trang nhé.')));

  const overlay = h('div', { class: 'absolute inset-0 pointer-events-none' });
  const mine = h('div', {
    html: PIN, hidden: true, class: 'absolute size-10 -translate-x-1/2 -translate-y-full cursor-grab touch-none text-accent',
    onpointerdown(e) {
      if (locked) return;
      const p = at(e);
      grab = { x: p.x - pin.x, y: p.y - pin.y, cx: e.clientX, cy: e.clientY };
      mine.setPointerCapture(e.pointerId);
    },
    onpointermove(e) {
      if (!grab || locked) return;
      const p = at(e);
      set({ x: p.x - grab.x, y: p.y - grab.y });
    },
    onpointerup(e) {
      // A tap on the pin moves it to the tapped point
      if (grab && !locked && Math.hypot(e.clientX - grab.cx, e.clientY - grab.cy) < 6) set(at(e));
      grab = null;
    },
    onpointercancel: () => (grab = null),
  });
  const status = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  const note = h('p', { class: 'mt-3 text-center text-text-2' }, hint);
  const stage = h('div', {
    class: 'relative mx-auto w-full rounded-md', tabindex: '0', role: 'application',
    'aria-label': 'Ảnh để đặt ghim. Dùng phím mũi tên để dời ghim, giữ Shift để dời nhanh.',
    onkeydown(e) {
      const d = ARROWS[e.key];
      if (!d || locked) return;
      e.preventDefault();
      const by = e.shiftKey ? 5 : 1;
      set(pin ? { x: pin.x + d[0] * by, y: pin.y + d[1] * by } : { x: 50, y: 50 });
    },
  }, img, overlay, mine);
  root.append(h('div', { class: 'overflow-x-clip px-2' }, stage, status, note));

  function at(e) {
    const r = img.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  }
  function show(p) {
    pin = p && { x: percent(p.x), y: percent(p.y) };
    mine.hidden = !pin;
    if (pin) place(mine, pin);
  }
  function set(p) {
    show(p);
    status.textContent = `Ghim ở ${Math.round(pin.x)}% từ trái, ${Math.round(pin.y)}% từ trên.`;
    changed();
  }
  const lock = (on = true) => {
    locked = on;
    grab = null;
    img.classList.toggle('cursor-crosshair', !on);
    mine.classList.toggle('cursor-grab', !on);
  };

  return {
    ready,
    overlay,
    place,
    show,
    lock,
    get pin() { return pin; },
    ratio: () => img.clientHeight / img.clientWidth || 1,
    say: (...text) => note.replaceChildren(...text),
    /** Colours the student's pin as right or wrong. */
    judge(right) {
      mine.classList.replace('text-accent', right ? 'text-ok' : 'text-bad');
      mine.append(h('span', { class: 'absolute left-2.5 top-[5px] text-solid' }, icon(right ? 'checkmark_circle' : 'dismiss_circle', 'filled')));
    },
    /** Leaves a faded copy of a wrong pin and frees the real one. */
    miss() {
      if (!pin) return;
      const old = h('div', { class: 'absolute size-10 -translate-x-1/2 -translate-y-full text-bad opacity-60', html: PIN });
      old.append(h('span', { class: 'absolute left-2.5 top-[5px] text-solid' }, icon('dismiss_circle', 'filled')));
      place(old, pin);
      overlay.append(old);
      show(null);
    },
  };
}
