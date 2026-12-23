import { h } from '../lib/dom.js';
import { defines, key, samePoint, setup } from './graphing.logic.js';

const W = 360;
const PAD = 26;
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
const HINT = {
  points: 'Chạm vào lưới để đặt điểm, chạm lại để xóa. Kéo điểm để dời.',
  line: 'Đặt 2 điểm để vẽ đường thẳng. Kéo điểm để chỉnh.',
  parabola: 'Đặt đỉnh trước, rồi đặt thêm 1 điểm thuộc parabol. Kéo điểm để chỉnh.',
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const tidy = (v) => +v.toFixed(10) + 0;
const num = (v) => String(tidy(v)).replace('-', '−').replace('.', ',');

/** Smallest 1, 2 or 5 times a power of ten that cuts span into at most max parts. */
function niceStep(span, max) {
  const ten = 10 ** Math.floor(Math.log10(span / max));
  return [1, 2, 5, 10].map((m) => m * ten).find((s) => span / s <= max + 1e-9);
}
const ticks = ([lo, hi], step) => {
  const first = Math.ceil(lo / step - 1e-9);
  return Array.from({ length: Math.floor(hi / step + 1e-9) - first + 1 }, (_, i) => tidy((first + i) * step));
};

export function mount(root, q, ctx) {
  const { xr, yr, mode, snap } = setup(q);
  const spanX = xr[1] - xr[0];
  const spanY = yr[1] - yr[0];
  const w = W - 2 * PAD;
  const ht = clamp((w * spanY) / spanX, 220, 400);
  const X = (x) => PAD + ((x - xr[0]) / spanX) * w;
  const Y = (y) => PAD + ((yr[1] - y) / spanY) * ht;

  let pts = [];
  let cursor = null; // keyboard position
  let press = null;
  let locked = false;
  let result = null;

  const board = h('div', {
    class: 'card relative mx-auto w-full max-w-xl touch-manipulation bg-solid select-none cursor-crosshair', tabindex: '0', role: 'application',
    'aria-label': 'Mặt phẳng tọa độ. Dùng phím mũi tên để di chuyển, phím cách để đặt hoặc xóa điểm.',
    onpointerdown(e) {
      if (locked || press || e.button) return;
      cursor = null;
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, index: nearest(e, 24), drag: false };
      board.setPointerCapture(e.pointerId);
    },
    onpointermove(e) {
      if (press?.id !== e.pointerId || press.index < 0) return;
      press.drag ||= Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6;
      if (press.drag) moveTo(press.index, snapped(e));
    },
    onpointerup(e) {
      if (press?.id !== e.pointerId) return;
      const still = Math.hypot(e.clientX - press.x, e.clientY - press.y) <= 10;
      if (!press.drag && still) tap(snapped(e));
      press = null;
    },
    onpointercancel: () => (press = null),
    // Keeps the page still while a point is dragged by finger. Elsewhere the page scrolls as usual.
    ontouchstart: (e) => !locked && nearest(e.touches[0], 24) >= 0 && e.preventDefault(),
    onkeydown(e) {
      if (locked) return;
      if (e.key === ' ') {
        e.preventDefault();
        cursor ??= start();
        tap(cursor);
      } else if (ARROWS[e.key]) {
        e.preventDefault();
        const [dx, dy] = ARROWS[e.key];
        cursor = cursor ? toGrid(cursor[0] + dx * snap, cursor[1] + dy * snap) : start();
        render();
      }
    },
  });
  const status = h('p', { class: 'min-h-5 text-center tabular-nums', 'aria-live': 'polite' });
  const note = h('p', { class: 'text-center text-text-2' }, HINT[mode]);
  root.append(h('div', { class: 'grid gap-2' }, board, status, note));

  const axisX = X(clamp(0, ...xr));
  const axisY = Y(clamp(0, ...yr));
  const line = (x1, y1, x2, y2, cls) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`;
  const text = (x, y, s, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="fill-text-2 stroke-solid text-[11px]" stroke-width="3" paint-order="stroke">${s}</text>`;
  const gridStep = (span) => (span / snap <= 24 ? snap : niceStep(span, 20));
  const plane = [
    ...ticks(xr, gridStep(spanX)).map((x) => line(X(x), PAD, X(x), PAD + ht, 'stroke-divider')),
    ...ticks(yr, gridStep(spanY)).map((y) => line(PAD, Y(y), PAD + w, Y(y), 'stroke-divider')),
    line(PAD - 8, axisY, W - 10, axisY, 'stroke-text-2 stroke-[1.5]'),
    line(axisX, PAD + ht + 8, axisX, 10, 'stroke-text-2 stroke-[1.5]'),
    `<path d="M${W - 4} ${axisY}l-9-4v8zM${axisX} 4l-4 9h8z" class="fill-text-2"/>`,
    ...ticks(xr, niceStep(spanX, 10)).filter(Boolean).map((x) => text(X(x), axisY + 14, num(x))),
    ...ticks(yr, niceStep(spanY, 10)).filter(Boolean).map((y) => text(axisX - 5, Y(y) + 4, num(y), 'end')),
    text(axisX - 5, axisY + 14, 'O', 'end'),
    text(W - 8, axisY - 8, 'x'),
    text(axisX + 12, 12, 'y'),
  ].join('');

  const toGrid = (x, y) => [[x, xr], [y, yr]].map(([v, [lo, hi]]) => tidy(clamp(Math.round(v / snap), Math.ceil(lo / snap - 1e-9), Math.floor(hi / snap + 1e-9)) * snap));
  const start = () => pts.at(-1) ?? toGrid((xr[0] + xr[1]) / 2, (yr[0] + yr[1]) / 2);
  function snapped(e) {
    const r = board.firstChild.getBoundingClientRect();
    const k = W / r.width;
    return toGrid(xr[0] + (((e.clientX - r.left) * k - PAD) / w) * spanX, yr[1] - (((e.clientY - r.top) * k - PAD) / ht) * spanY);
  }
  function nearest(e, within = Infinity) {
    const r = board.firstChild.getBoundingClientRect();
    const k = r.width / W;
    const far = pts.map(([x, y]) => Math.hypot(r.left + X(x) * k - e.clientX, r.top + Y(y) * k - e.clientY));
    const best = Math.min(...far);
    return best <= within ? far.indexOf(best) : -1;
  }
  function moveTo(index, p) {
    if (pts.some((o) => samePoint(o, p))) return;
    pts[index] = p;
    update();
  }
  function tap(p) {
    const found = pts.findIndex((o) => samePoint(o, p));
    if (found >= 0) {
      if (mode !== 'points') return;
      pts.splice(found, 1);
    } else if (mode === 'points' || pts.length < 2) pts.push(p);
    else {
      const gap = pts.map(([x, y]) => Math.hypot(X(x) - X(p[0]), Y(y) - Y(p[1])));
      pts[gap[0] <= gap[1] ? 0 : 1] = p;
    }
    update();
  }
  function update() {
    render();
    ctx.changed();
  }

  function curve(points, cls) {
    if (mode === 'points' || points.length < 2 || !defines(mode, points)) return '';
    const [[x1, y1], [x2, y2]] = points;
    if (mode === 'line') {
      const dx = X(x2) - X(x1);
      const dy = Y(y2) - Y(y1);
      const k = 2000 / Math.hypot(dx, dy);
      return line(X(x1) - dx * k, Y(y1) - dy * k, X(x1) + dx * k, Y(y1) + dy * k, cls);
    }
    // One quadratic Bezier is exactly the parabola between both edges.
    const a = (y2 - y1) / (x2 - x1) ** 2;
    const f = (x) => y1 + a * (x - x1) ** 2;
    const mid = f(xr[0]) + a * (xr[0] - x1) * spanX;
    return `<path d="M${X(xr[0])} ${Y(f(xr[0]))}Q${X((xr[0] + xr[1]) / 2)} ${Y(mid)} ${X(xr[1])} ${Y(f(xr[1]))}" class="${cls}"/>`;
  }
  const dot = ([x, y], cls, mark = '', markCls = 'fill-solid') => `<circle cx="${X(x)}" cy="${Y(y)}" r="8" class="${cls}" stroke-width="2"/>
    <text x="${X(x)}" y="${Y(y) + 4}" text-anchor="middle" class="${markCls} text-[12px] font-bold">${mark}</text>`;

  function render() {
    const right = result && key(q);
    const isRight = (p) => (mode === 'points' ? right.some((o) => samePoint(o, p)) : result.share === 1);
    const color = !result ? 'accent' : result.share === 1 ? 'ok' : 'bad';
    const stroke = { accent: 'stroke-accent', ok: 'stroke-ok', bad: 'stroke-bad' }[color];
    const curves = (result && result.share !== 1 ? curve(right, 'fill-none stroke-ok stroke-[3] [stroke-dasharray:8_5]') : '') + curve(pts, `fill-none stroke-[3] ${stroke}`);
    const dots = [
      ...(result && result.share !== 1 ? right.filter((p) => !pts.some((o) => samePoint(o, p))).map((p) => dot(p, 'fill-solid stroke-ok [stroke-dasharray:4_2]')) : []),
      ...pts.map((p, i) => {
        if (result) return isRight(p) ? dot(p, 'fill-ok stroke-solid', '✓') : dot(p, 'fill-bad stroke-solid', '×');
        return dot(p, 'fill-accent stroke-solid', mode === 'parabola' && !i ? 'I' : '', 'fill-on-accent');
      }),
    ].join('');
    const ring = cursor && !locked ? `<circle cx="${X(cursor[0])}" cy="${Y(cursor[1])}" r="13" class="fill-none stroke-text" stroke-width="2"/>` : '';
    // Numbers and fixed text only, no author text.
    board.innerHTML = `<svg viewBox="0 0 ${W} ${ht + 2 * PAD}" class="block w-full" aria-hidden="true">${plane}
      <svg x="${PAD}" y="${PAD}" width="${w}" height="${ht}" viewBox="${PAD} ${PAD} ${w} ${ht}">${curves}</svg>${dots}${ring}</svg>`;

    const list = pts.map((p) => `(${num(p[0])}; ${num(p[1])})`);
    if (mode === 'parabola' && list.length) list[0] = `đỉnh I${list[0]}`;
    status.textContent = cursor && !locked ? `Con trỏ (${num(cursor[0])}; ${num(cursor[1])})${list.length ? `. Đã đặt: ${list.join(', ')}` : ''}` : list.length ? `Đã đặt: ${list.join(', ')}` : 'Chưa đặt điểm nào';
    if (!result && mode === 'parabola') note.textContent = pts.length === 2 && !defines(mode, pts) ? 'Điểm thứ hai phải khác đỉnh cả về hoành độ và tung độ.' : HINT.parabola;
  }
  render();

  return {
    answer: () => (mode === 'points' ? pts.length > 0 : pts.length === 2 && defines(mode, pts)) ? pts.map((p) => [...p]) : null,
    lock() {
      locked = true;
      press = null;
      board.classList.remove('cursor-crosshair');
      render();
    },
    retry() {
      locked = false;
      pts = [];
      board.classList.add('cursor-crosshair');
      render();
      note.textContent = `Chưa đúng, bạn thử lại nhé. ${HINT[mode]}`;
    },
    reveal({ answer, share }) {
      locked = true;
      board.classList.remove('cursor-crosshair');
      pts = answer ?? [];
      result = { share };
      render();
      note.textContent = share === 1 ? 'Chính xác.' : mode === 'points' ? 'Dấu × là điểm sai. Vòng tròn viền xanh nét đứt là điểm còn thiếu.' : 'Đường xanh nét đứt là đáp án đúng.';
    },
    destroy() {},
  };
}
