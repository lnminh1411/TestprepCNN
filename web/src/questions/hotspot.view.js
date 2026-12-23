import { pinBoard } from './_pin.js';

function outline(a, ratio) {
  const shape = {
    circle: () => `<ellipse cx="${a.x}" cy="${a.y}" rx="${a.r}" ry="${a.r / ratio}"`,
    rect: () => `<rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}"`,
    polygon: () => `<polygon points="${a.points.join(' ')}"`,
  }[a.shape]();
  // light line under the green one so it shows on any photo
  return `${shape} class="fill-ok/25 stroke-solid" stroke-width="7" vector-effect="non-scaling-stroke"/>
    ${shape} class="fill-none stroke-ok" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
}

export function mount(root, q, ctx) {
  const board = pinBoard(root, ctx.asset(q.image), 'Chạm vào ảnh để đặt ghim. Kéo ghim hoặc dùng phím mũi tên để chỉnh.', ctx.changed);
  return {
    answer: () => board.pin && { ...board.pin, ratio: board.ratio() },
    lock: () => board.lock(),
    retry() {
      board.miss();
      board.lock(false);
      board.say('Chưa đúng vị trí. Bạn đặt ghim lại nhé.');
    },
    reveal({ answer, share }) {
      board.lock();
      board.show(answer);
      if (answer) board.judge(share === 1);
      board.say(share === 1 ? 'Ghim nằm trong vùng đúng.' : 'Vùng đúng được khoanh trên ảnh.');
      board.ready.then(() => board.overlay.insertAdjacentHTML('afterbegin',
        `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full">${q.areas.map((a) => outline(a, board.ratio())).join('')}</svg>`));
    },
    destroy() {},
  };
}
