import { h } from '../lib/dom.js';
import { rich } from '../lib/rich.js';

/** Sample answer card, or '' when the author gave none. Used by all "free" types. */
export function sampleCard(q, ctx) {
  if (!q.sample_answer && !q.sample_image && !q.sample_audio) return '';
  return h('div card rise', { class: 'mt-4 p-4' },
    h('h3', { class: 'mb-2' }, 'Đáp án mẫu'),
    q.sample_image && h('img', { src: ctx.asset(q.sample_image), alt: 'Hình đáp án mẫu', class: 'mx-auto mb-2 max-h-96 max-w-full rounded' }),
    q.sample_audio && h('audio', { src: ctx.asset(q.sample_audio), controls: true, class: 'mb-2 w-full', 'aria-label': 'Bài nói mẫu' }),
    q.sample_answer && h('div', { class: 'overflow-x-auto text-base wrap-anywhere', html: rich(q.sample_answer) }));
}

export function mount(root, q, ctx) {
  const need = q.min_words ?? 1;
  const words = () => area.value.trim().split(/\s+/).filter(Boolean).length;
  const count = () => { counter.textContent = q.min_words ? `${words()} từ, cần ít nhất ${need} từ` : `${words()} từ`; };
  const area = h('textarea field', { rows: 6, class: 'block resize-y', placeholder: 'Viết câu trả lời của bạn', 'aria-label': 'Câu trả lời của bạn', oninput: () => { count(); ctx.changed(); } });
  const counter = h('p caption', { class: 'mt-1 text-right' });
  count();
  root.append(area, counter);

  return {
    answer: () => (words() >= need ? area.value.trim() : null),
    lock: () => { area.readOnly = true; },
    reveal({ answer }) {
      if (answer && !area.value) { area.value = answer; count(); }
      root.append(sampleCard(q, ctx));
    },
    destroy() {},
  };
}
