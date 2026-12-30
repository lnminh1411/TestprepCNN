import catalog from 'virtual:catalog';
import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { load, save } from '../lib/store.js';
import { stats } from '../lib/api.js';
import { header, footer } from './chrome.js';

const card = 'card flex min-h-24 flex-col gap-1 overflow-hidden p-4 border-l-4';

function testCard(t, i) {
  const session = load(`session:${t.slug}`);
  return h('a', { href: `#/t/${t.slug}`, class: `${card} transition-colors hover:bg-control`, style: { 'border-left-color': `var(--tile-${i % 6})` } },
    h('h4 font-semibold', null, t.title),
    h('div mt-auto flex items-center justify-between gap-2 pt-3', null,
      h('span caption', null, `${t.count} câu`),
      h('span inline-flex items-center gap-1 font-semibold text-accent-text', null, session ? 'Làm tiếp' : 'Vào ôn', icon('chevron_right'))),
    h('p caption min-h-[16px]', { 'data-stats': t.slug })); // keeps its height while empty, so nothing jumps when the numbers arrive
}

/** Best score and average of everyone, not of this student. */
function showStats(root, all) {
  for (const el of root.querySelectorAll('[data-stats]')) {
    const s = all?.[el.dataset.stats];
    el.textContent = s ? `Cao nhất ${s.top.toLocaleString('vi')} điểm · TB đúng ${s.pct}%` : all ? 'Chưa ai làm xong' : '';
  }
}

const day = new Intl.DateTimeFormat('vi', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
const two = (n) => String(n).padStart(2, '0');

/** Locked until live.opens, with a countdown. The server checks the time again. */
function liveCard(live) {
  const line = h('p tabular-nums text-text-2');
  const label = h('span inline-flex items-center gap-2 font-semibold');
  const el = h('div', { class: `${card} max-w-xl`, style: { 'border-left-color': 'var(--tile-3)' } },
    h('h3', null, live.title), h('p caption', null, `${live.questions} câu, chơi cùng lúc cả lớp`),
    h('div mt-auto flex flex-wrap items-center justify-between gap-2 pt-3', null, line, label));
  const draw = () => {
    const left = Math.max(0, Math.ceil((live.opens - Date.now()) / 1000));
    const p = Object.fromEntries(day.formatToParts(live.opens).map((x) => [x.type, x.value]));
    line.textContent = left ? `Còn ${two(Math.floor(left / 3600))}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}` : 'Sắp mở, tải lại trang sau ít phút.';
    label.replaceChildren(icon('lock_closed'), `Mở lúc ${p.hour}:${p.minute} ngày ${p.day}/${p.month}`);
  };
  draw();
  const timer = setInterval(() => (el.isConnected || !el.dataset.shown ? (el.dataset.shown = '1', draw()) : clearInterval(timer)), 1000);
  return el;
}

const soonCard = (title) => h('div', { class: `${card} border-dashed text-text-2`, 'aria-disabled': 'true' }, h('h4 font-semibold', null, title), h('p mt-auto', null, 'Sắp có'));

const group = (title, cards) => cards.length > 0 && h('section', null, title && h('h3 mb-2', null, title), h('div grid gap-3 sm:grid-cols-2 lg:grid-cols-3', null, cards));

export function home(root) {
  root.append(
    header(),
    h('main mx-auto w-full max-w-5xl px-4 py-6 sm:px-6', null,
      h('h1 mb-6', null, 'Hôm nay ôn đề nào?'),
      catalog.map((s, n) => h('details group card mb-3', { open: n === 0 },
        h('summary flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-lg px-4 hover:bg-control', null,
          icon(s.live ? 'live' : 'book_open'), h('h2 grow', null, s.title),
          h('span caption', null, s.live ? 'Đang khóa' : `${s.tests.length} đề`),
          h('span transition-transform group-open:rotate-180', null, icon('chevron_down'))),
        h('div flex flex-col gap-5 border-t border-divider p-4', null,
          s.live && liveCard(s.live),
          [null, ...s.subjects].map((subject) => group(subject, s.tests.filter((t) => t.subject === subject).map(testCard))),
          group(s.comingSoon.length && s.tests.some((t) => t.subject) ? 'Sắp có' : null, s.comingSoon.map(soonCard)))))),
    footer());
  showStats(root, load('stats')); // the last known numbers until the new ones arrive
  stats().then((all) => all && (save('stats', all), showStats(root, all)));
  return null;
}
