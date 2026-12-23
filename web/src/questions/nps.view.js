import { mountSteps } from './scale.view.js';

export const mount = (root, q, ctx) =>
  mountSteps(root, ctx, {
    min: 0,
    max: 10,
    minLabel: 'Chắc chắn không',
    maxLabel: 'Chắc chắn có',
    summary: (s) => `Điểm NPS ${s.score > 0 ? '+' : ''}${s.score}, trên thang từ -100 đến 100`,
  });
