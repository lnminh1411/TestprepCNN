import { mount as mountChoice } from './multiple_choice.view.js';

const toIndex = (answer) => (answer == null ? null : answer ? 0 : 1);

export function mount(root, q, ctx) {
  const { erase, ...view } = mountChoice(root, { options: ['Đúng', 'Sai'], answer: toIndex(q.answer) }, { ...ctx, order: () => [0, 1] });
  return {
    ...view,
    answer: () => (view.answer() === null ? null : view.answer() === 0),
    reveal: ({ answer }) => view.reveal({ answer: toIndex(answer) }),
  };
}
