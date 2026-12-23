import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { sampleCard } from './open_ended.view.js';

const COLORS = [['Đen', 'bg-black'], ['Đỏ', 'bg-red-600'], ['Xanh dương', 'bg-blue-600'], ['Xanh lá', 'bg-green-700']];
// Lengths are shares of the canvas width, so a drawing scales with the screen
const WIDTHS = [['Nét mảnh', 0.004, 'size-1'], ['Nét vừa', 0.01, 'size-2.5'], ['Nét đậm', 0.022, 'size-4']];
const ERASER = 0.05;

export function mount(root, q, ctx) {
  let marks = []; // strokes { color (null = eraser), width, points } or 'clear'
  let stroke = null;
  let color = 0;
  let width = 1;
  let erasing = false;
  let drawn = false;
  let locked = false;

  const canvas = h('canvas', { class: 'mx-auto block aspect-4/3 w-full max-w-2xl touch-none rounded-lg border border-strong-stroke bg-white cursor-crosshair', role: 'img', 'aria-label': 'Khung vẽ' });
  const pen = canvas.getContext('2d');

  const tool = (label, content, onclick) => h('button chip', { type: 'button', class: 'min-w-10 px-2.5', title: label, 'aria-label': label, onclick }, content);
  const dots = COLORS.map(([, bg]) => h('span', { class: `size-5 rounded-full border-2 border-white ${bg}` }));
  const colorButtons = COLORS.map(([name], i) => tool(`Màu ${name.toLowerCase()}`, dots[i], () => { color = i; erasing = false; mark(); }));
  const widthButtons = WIDTHS.map(([name, , size], i) => tool(name, h('span', { class: `rounded-full bg-current ${size}` }), () => { width = i; erasing = false; mark(); }));
  const eraser = tool('Tẩy', icon('eraser'), () => { erasing = true; mark(); });
  const undo = h('button btn', { type: 'button', onclick: () => { marks.pop(); redraw(); changed(); } }, 'Hoàn tác');
  const clear = h('button btn', { type: 'button', onclick: () => { marks.push('clear'); redraw(); changed(); } }, 'Xóa hết');
  const buttons = [...colorButtons, ...widthButtons, eraser, undo, clear];

  const press = (button, on) => {
    button.classList.toggle('is-selected', on);
    button.setAttribute('aria-pressed', String(on));
  };
  const mark = () => {
    colorButtons.forEach((b, i) => press(b, !erasing && i === color));
    widthButtons.forEach((b, i) => press(b, !erasing && i === width));
    press(eraser, erasing);
  };
  const changed = () => {
    undo.disabled = !marks.length;
    clear.disabled = !(drawn = hasInk());
    ctx.changed();
  };
  const hasInk = () => canvas.width > 0 && new Uint32Array(pen.getImageData(0, 0, canvas.width, canvas.height).data.buffer).some(Boolean);

  const paint = ({ color, width, points }, from = 0) => {
    pen.globalCompositeOperation = color ? 'source-over' : 'destination-out';
    pen.strokeStyle = color ?? 'black';
    pen.lineWidth = width;
    pen.lineCap = pen.lineJoin = 'round';
    pen.beginPath();
    pen.moveTo(...points[from]);
    for (const p of points.slice(from)) pen.lineTo(...p);
    pen.stroke();
  };
  const redraw = () => {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.scale(canvas.width, canvas.width);
    for (const m of marks.slice(marks.lastIndexOf('clear') + 1)) paint(m);
  };

  const resize = new ResizeObserver(() => {
    if (!canvas.clientWidth) return;
    canvas.width = Math.round(canvas.clientWidth * devicePixelRatio);
    canvas.height = Math.round(canvas.clientHeight * devicePixelRatio);
    redraw();
  });
  resize.observe(canvas);

  const point = (e) => {
    const box = canvas.getBoundingClientRect();
    return [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.width];
  };
  const end = () => {
    if (!stroke) return;
    stroke = null;
    changed();
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (locked || stroke || !e.isPrimary || e.button) return;
    canvas.setPointerCapture(e.pointerId);
    stroke = {
      color: erasing ? null : getComputedStyle(dots[color]).backgroundColor,
      width: erasing ? ERASER : WIDTHS[width][1],
      points: [point(e)],
    };
    marks.push(stroke);
    paint(stroke);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!stroke || !e.isPrimary) return;
    const from = stroke.points.length - 1;
    const events = e.getCoalescedEvents?.() ?? [];
    stroke.points.push(...(events.length ? events : [e]).map(point));
    paint(stroke, from);
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, (e) => e.isPrimary && end());

  root.append(h('div', { class: 'mb-3 flex flex-wrap justify-center gap-2' }, buttons), canvas);
  mark();
  undo.disabled = clear.disabled = true;

  return {
    answer: () => (drawn ? true : null),
    lock() {
      end();
      locked = true;
      buttons.forEach((b) => { b.disabled = true; });
    },
    reveal: () => root.append(sampleCard(q, ctx)),
    destroy: () => resize.disconnect(),
  };
}
