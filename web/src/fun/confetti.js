import confetti from 'canvas-confetti';

const base = {
  disableForReducedMotion: true,
  colors: ['#ff4d6d', '#ffb703', '#2ec4b6', '#3a86ff', '#9b5de5', '#80d819'],
};

const bursts = {
  right: () => confetti({ ...base, particleCount: 50, spread: 60, startVelocity: 35, ticks: 120, origin: { y: 0.7 } }),
  streak: () => confetti({ ...base, particleCount: 110, spread: 100, startVelocity: 45, scalar: 1.1, origin: { y: 0.65 } }),
  finish: () => {
    for (const [x, angle] of [[0, 60], [1, 120]]) confetti({ ...base, particleCount: 120, angle, spread: 70, startVelocity: 60, ticks: 250, origin: { x, y: 0.8 } });
    setTimeout(() => confetti({ ...base, particleCount: 120, spread: 140, startVelocity: 40, origin: { y: 0.4 } }), 350);
  },
};

/** kind: 'right' | 'streak' | 'finish' */
export const burst = (kind) => { bursts[kind]?.(); };
