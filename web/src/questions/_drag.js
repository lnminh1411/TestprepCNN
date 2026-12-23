/** Drag code shared by reorder, match, categorize, drag_drop and labeling. Safe to import without a DOM. */
import { h } from '../lib/dom.js';
import { collapse, glide } from '../lib/motion.js';

export { countBlanks, fillBlanks, markBlanks } from './_text.js';

const THRESHOLD = 6;
const EDGE = 56;
const HOLD_MS = 180;

/** Same author text? Case counts: "$A$" and "$a$" are different chips. */
export const norm = (s) => String(s).normalize('NFC').trim().replace(/\s+/g, ' ');

/** Share of the n places where ok(place, value) holds. */
export const share = (answer, n, ok) =>
  Array.isArray(answer) ? answer.slice(0, n).filter((v, i) => v != null && ok(i, v)).length / n : 0;

function scrollParent(el) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p;
  }
  return document.scrollingElement;
}

/**
 * Pointer drag with a ghost. A press that does not move stays a normal click.
 * pick(event) returns the element to drag or null. The start area needs the class touch-none, or with scrolls: true
 * touch-pan-y: then a finger swiping up or down scrolls the page, and a sideways move or a short hold drags.
 * start(el), move(el, hit, y) every frame, drop(el, hit), cancel(el). hit = element under the pointer or null.
 */
export function enableDrag(root, { pick, start, move, drop, cancel, scrolls = false }) {
  let drag = null;
  let quietUntil = 0;

  const hit = () => document.elementFromPoint(drag.x, drag.y);

  function begin() {
    const { el } = drag;
    const box = el.getBoundingClientRect();
    const ghost = el.cloneNode(true);
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    Object.assign(ghost.style, {
      position: 'fixed', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`,
      margin: 0, zIndex: 1000, pointerEvents: 'none', boxShadow: 'var(--shadow)',
    });
    document.body.append(ghost);
    el.style.opacity = '.4';
    root.setPointerCapture(drag.id); // root stays in the page when el moves to another parent
    Object.assign(drag, { ghost, scroller: scrollParent(root) });
    start?.(el);
    tick();
  }

  function tick() {
    const { ghost, scroller, el, x, y, x0, y0 } = drag;
    ghost.style.transform = `translate(${x - x0}px, ${y - y0}px) rotate(1.5deg)`;
    const past = y < EDGE ? y - EDGE : Math.max(0, y - innerHeight + EDGE);
    if (past) scroller.scrollTop += Math.round(Math.max(-EDGE, Math.min(EDGE, past)) / 4);
    move(el, hit(), y);
    drag.frame = requestAnimationFrame(tick);
  }

  function stop() {
    if (!drag) return;
    listen('removeEventListener');
    clearTimeout(drag.hold);
    cancelAnimationFrame(drag.frame);
    drag.ghost?.remove();
    drag.el.style.opacity = '';
    drag = null;
  }

  function abort() {
    const el = drag?.ghost && drag.el;
    stop();
    if (el) cancel?.(el);
  }

  function onDown(e) {
    if (drag || !e.isPrimary || e.button) return;
    const el = pick(e);
    if (!el) return;
    drag = { el, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY };
    if (scrolls && e.pointerType === 'touch') drag.hold = setTimeout(begin, HOLD_MS);
    listen('addEventListener');
  }

  function onMove(e) {
    if (e.pointerId !== drag.id) return;
    if (!e.buttons) return abort(); // the release happened where we could not see it
    drag.x = e.clientX;
    drag.y = e.clientY;
    const dx = Math.abs(drag.x - drag.x0);
    const dy = Math.abs(drag.y - drag.y0);
    if (drag.ghost || Math.hypot(dx, dy) <= THRESHOLD) return;
    clearTimeout(drag.hold);
    if (drag.hold && dy > dx) return stop(); // the page scrolls
    begin();
  }

  function onUp(e) {
    if (e.pointerId !== drag.id) return;
    if (!drag.ghost) return stop();
    drag.x = e.clientX;
    drag.y = e.clientY;
    const { el } = drag;
    const target = hit();
    quietUntil = e.timeStamp + 50;
    stop();
    drop(el, target);
  }

  const onCancel = (e) => e.pointerId === drag.id && abort();

  // No click right after a drop, and none from a second finger during a drag.
  const onClick = (e) => {
    if (drag?.ghost || (e.detail && e.timeStamp < quietUntil)) {
      e.stopPropagation();
      e.preventDefault();
    }
  };

  function listen(how) {
    window[how]('pointermove', onMove);
    window[how]('pointerup', onUp);
    window[how]('pointercancel', onCancel);
  }

  const keep = (e) => drag?.ghost && e.cancelable && e.preventDefault(); // no scrolling or long-press menu during a drag

  root.addEventListener('pointerdown', onDown);
  root.addEventListener('touchmove', keep, { passive: false });
  root.addEventListener('contextmenu', keep);
  root.addEventListener('click', onClick, true);
  return {
    abort,
    destroy() {
      stop();
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('touchmove', keep);
      root.removeEventListener('contextmenu', keep);
      root.removeEventListener('click', onClick, true);
    },
  };
}

/** A movable piece. */
export const chip = (...content) => h('button chip touch-pan-y cursor-grab max-w-full', { type: 'button' }, content);

export const picture = (src, alt) =>
  h('img', { class: 'max-h-24 max-w-full rounded object-contain pointer-events-none', src, alt, draggable: false });

/** A place for one chip. The button makes it reachable by keyboard while it is empty. */
export function slot(label, cls = '') {
  const button = h('button', { class: 'absolute inset-0 rounded-md', type: 'button', 'aria-label': label });
  return { hold: h('span', { class: `slot relative flex-wrap gap-1 max-w-full ${cls}` }, button), button };
}

/**
 * Chips that go from a tray into slots, by drag, by tap or by keyboard.
 * chips: elements by original index. order: tray order. slots: [{ hold, button }].
 * The view puts data-slot="s" on every area that counts as slot s, then adds board.tray to the page.
 * many: a slot takes any number of chips.
 */
export function board(root, { chips, order, slots, many = false, changed }) {
  const at = chips.map(() => null);
  let picked = null;
  let pickedSlot = null;
  let locked = false;

  const pieces = h('div', { class: 'flex flex-wrap items-center justify-center gap-3 min-h-10' });
  const tray = h('div', { class: 'card p-3' },
    h('p', { class: 'caption text-center mb-3' }, 'Kéo thẻ vào ô, hoặc chạm thẻ rồi chạm ô. Chạm thẻ đã đặt để lấy lại.'), pieces);
  chips.forEach((el, i) => el.setAttribute('data-chip', i));

  const chipOf = (el) => el?.closest('[data-chip]');
  const slotOf = (el) => {
    const zone = el?.closest('[data-slot]');
    return zone && root.contains(zone) ? Number(zone.dataset.slot) : null;
  };

  function paint(over = pickedSlot) {
    chips.forEach((el, i) => {
      el.classList.toggle('is-selected', i === picked);
      el.setAttribute('aria-pressed', i === picked);
      el.disabled = locked;
    });
    slots.forEach(({ hold, button }, s) => {
      hold.classList.toggle('is-over', s === over);
      button.setAttribute('aria-pressed', s === pickedSlot);
      button.disabled = locked;
      button.hidden = !many && at.includes(s);
    });
  }

  function arrange() {
    chips.forEach((el, i) => {
      const hold = slots[at[i]]?.hold;
      if (hold && el.parentNode !== hold) hold.append(el);
    });
    pieces.append(...order.filter((i) => at[i] == null).map((i) => chips[i]));
    paint();
  }

  function put(i, s, dropped = false) {
    if (!many && s != null) {
      const other = at.indexOf(s);
      if (other >= 0) at[other] = at[i];
    }
    at[i] = s;
    picked = pickedSlot = null;
    glide(dropped ? chips.filter((el, j) => j !== i) : chips, arrange); // a dropped chip is already where the finger is
    chips[i].focus({ preventScroll: true });
    changed();
  }

  function onClick(e) {
    if (locked) return;
    const el = chipOf(e.target);
    const s = slotOf(e.target);
    if (el) {
      const i = Number(el.dataset.chip);
      if (pickedSlot != null && at[i] !== pickedSlot) return put(i, pickedSlot);
      if (picked != null && at[i] != null) return put(picked, at[i]);
      if (at[i] != null) return put(i, null);
      picked = picked === i ? null : i;
    } else if (s == null) return;
    else if (picked != null) return put(picked, s);
    else pickedSlot = pickedSlot === s ? null : s;
    paint();
  }

  const drag = enableDrag(root, {
    scrolls: true,
    pick: (e) => (locked ? null : chipOf(e.target)),
    start() {
      picked = pickedSlot = null;
      paint();
    },
    move: (el, hit) => paint(slotOf(hit)),
    drop(el, hit) {
      const i = Number(el.dataset.chip);
      const s = slotOf(hit);
      if (at[i] === s || (s == null && !tray.contains(hit))) paint(); // dropped nowhere: stays where it was
      else put(i, s, true);
    },
    cancel: () => paint(),
  });
  root.addEventListener('click', onClick);
  arrange();

  const bySlot = () => slots.map((_, s) => (at.includes(s) ? at.indexOf(s) : null));

  return {
    tray,
    at,
    bySlot,
    lock() {
      locked = true;
      picked = pickedSlot = null;
      drag.abort();
      paint();
    },
    /** Sends wrong chips back to the tray, keeps the right ones. right(s, i): chip i belongs in slot s. */
    retry(right) {
      locked = false;
      chips.forEach((el, i) => {
        if (at[i] == null || right(at[i], i)) return;
        at[i] = null;
        el.classList.add('shake');
        el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
      });
      glide(chips, arrange);
      changed();
    },
    /** Marks placed chips. fixes = [[chip, slot]] to show as the right answer, by default chip s for each slot s without a right chip. */
    reveal(right, icon, fixes) {
      this.lock();
      const mark = (ok, text) => [icon(ok ? 'checkmark_circle' : 'dismiss_circle', 'filled'), h('span sr-only', {}, text)];
      fixes ??= bySlot().flatMap((i, s) => (i != null && right(s, i) ? [] : [[s, s]]));
      const copies = fixes.map(([i, s]) => [s, h('span chip is-right pop max-w-full', {}, [...chips[i].cloneNode(true).childNodes], mark(true, 'Đáp án đúng'))]);
      chips.forEach((el, i) => {
        if (at[i] == null) return;
        const ok = right(at[i], i);
        el.classList.add(ok ? 'is-right' : 'is-wrong');
        el.append(...mark(ok, ok ? 'Đúng' : 'Sai'));
      });
      for (const [s, el] of copies) {
        slots[s].button.hidden = !many;
        slots[s].hold.append(el);
      }
      collapse(tray);
    },
    destroy() {
      drag.destroy();
      root.removeEventListener('click', onClick);
    },
  };
}
