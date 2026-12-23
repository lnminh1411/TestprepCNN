import catalog from 'virtual:catalog';
import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { load } from '../lib/store.js';
import { header, footer } from './chrome.js';

const card = 'card flex min-h-36 flex-col gap-1 overflow-hidden p-4 border-l-4';

function testCard(t, i) {
  const best = load(`best:${t.slug}`);
  const session = load(`session:${t.slug}`);
  return h('a', { href: `#/t/${t.slug}`, class: `${card} transition-colors hover:bg-control`, style: { 'border-left-color': `var(--tile-${i % 6})` } },
    h('h4 font-semibold', null, t.title),
    h('p text-text-2', null, t.description),
    h('div mt-auto flex flex-wrap items-center justify-between gap-2 pt-3', null,
      h('span caption', null, `${t.count} câu`, best ? ` · Cao nhất ${best.score.toLocaleString('vi')} điểm, đúng ${best.pct}%` : ''),
      h('span inline-flex items-center gap-1 font-semibold text-accent-text', null, session ? 'Làm tiếp' : 'Vào ôn', icon('chevron_right'))));
}

const soonCard = (title) => h('div', { class: `${card} border-dashed text-text-2`, 'aria-disabled': 'true' }, h('h4 font-semibold', null, title), h('p mt-auto', null, 'Sắp có'));

const group = (title, cards) => cards.length > 0 && h('section', null, title && h('h3 mb-2', null, title), h('div grid gap-3 sm:grid-cols-2 lg:grid-cols-3', null, cards));

export function home(root) {
  document.title = 'Ôn thi CNN';
  root.append(
    header(),
    h('main mx-auto w-full max-w-5xl px-4 py-6 sm:px-6', null,
      h('h1 mb-6', null, 'Hôm nay ôn đề nào?'),
      catalog.map((s, n) => h('details group card mb-3', { open: n === 0 },
        h('summary flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-lg px-4 hover:bg-control', null,
          icon('book_open'), h('h2 grow', null, s.title),
          h('span caption', null, `${s.tests.length} đề`),
          h('span transition-transform group-open:rotate-180', null, icon('chevron_down'))),
        h('div flex flex-col gap-5 border-t border-divider p-4', null,
          [null, ...s.subjects].map((subject) => group(subject, s.tests.filter((t) => t.subject === subject).map(testCard))),
          group(s.comingSoon.length && s.tests.some((t) => t.subject) ? 'Sắp có' : null, s.comingSoon.map(soonCard)))))),
    footer());
  return null;
}
