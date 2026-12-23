import { h } from '../lib/dom.js';
import { pinBoard } from './_pin.js';

export function mount(root, q, ctx) {
  const board = pinBoard(root, ctx.asset(q.image), 'Chạm vào ảnh để đặt ghim của bạn. Kéo ghim hoặc dùng phím mũi tên để chỉnh.', ctx.changed);
  return {
    answer: () => board.pin,
    lock: () => board.lock(),
    reveal({ answer, stats }) {
      board.lock();
      board.show(answer);
      if (!stats) return board.say('Chưa xem được ghim của các bạn khác vì không có mạng.');
      for (const p of stats.pins) {
        const size = `${Math.min(44, 12 + 6 * Math.sqrt(p.n))}px`;
        const dot = h('span', {
          class: 'absolute grid -translate-1/2 place-items-center rounded-full border-2 border-solid bg-accent text-xs font-semibold text-on-accent opacity-85',
          style: { width: size, height: size },
        }, p.n > 1 && p.n);
        board.place(dot, p);
        board.overlay.append(dot);
      }
      board.say(`Đã có ${stats.total} lượt ghim. Chấm càng to là càng nhiều bạn chọn chỗ đó.`);
    },
    destroy() {},
  };
}
