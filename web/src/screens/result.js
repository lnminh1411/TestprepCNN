import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { rich } from '../lib/rich.js';
import { load, save } from '../lib/store.js';
import { finalMood, newSession, summary } from '../game/session.js';
import { showMeme } from '../fun/memes.js';
import { burst } from '../fun/confetti.js';
import { play as sound } from '../lib/sound.js';
import { helpView } from './help.js';
import { board } from './board.js';
import { header, footer } from './chrome.js';

const stat = (value, label) => h('div card min-w-28 grow p-4 text-center', null, h('div text-2xl font-semibold tabular-nums', null, value), h('div caption', null, label));

export function result(root, test) {
  const s = load(`last:${test.slug}`);
  if (!s) { location.replace(`#/t/${test.slug}`); return null; }
  const sum = summary(test, s);
  const again = (only) => { newSession(test, only); location.hash = `#/t/${test.slug}/play`; };
  const title = !sum.total ? 'Xong rồi!' : sum.pct >= 90 ? 'Quá đỉnh!' : sum.pct >= 70 ? 'Ổn áp đấy!' : sum.pct >= 50 ? 'Qua môn, còn cải thiện được' : 'Ôn thêm chút nữa nhé';
  const questions = s.order.map((id) => test.questions.find((q) => q.id === id)).filter((q) => q && ['graded', 'free'].includes(s.results[q.id]?.kind));
  root.append(
    header(),
    h('main mx-auto w-full max-w-3xl px-4 py-6', null,
      h('h1 text-center', null, title), h('p text-center text-text-2', null, test.subject && `${test.subject} · `, test.title, s.redo ? ' · Làm lại câu sai' : ''),
      s.isBest && h('p mt-2 text-center font-semibold text-ok', null, 'Kỷ lục mới!'),
      h('div mt-5 flex flex-wrap gap-3', null,
        stat(sum.score.toLocaleString('vi'), 'Điểm'), stat(`${sum.pct}%`, 'Chính xác'), stat(`${sum.correct}/${sum.total}`, 'Câu đúng'), stat(sum.bestStreak, 'Chuỗi dài nhất')),
      h('div mt-5 flex flex-wrap gap-3', null,
        sum.wrong.length > 0 && h('button btn btn-accent min-h-12 grow', { type: 'button', onclick: () => again(sum.wrong) }, icon('arrow_repeat_all'), `Làm lại ${sum.wrong.length} câu sai`),
        h('a btn min-h-12 grow', { href: `#/t/${test.slug}` }, 'Chơi lại'), h('a btn min-h-12 grow', { href: '#/' }, 'Trang chủ')),
      board(test),
      questions.length > 0 && h('section mt-8', null, h('h2 mb-3', null, 'Xem lại'),
        questions.map((q) => {
          const r = s.results[q.id];
          const ok = r.share >= 1;
          return h('details card mb-2', null,
            h('summary flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2', null,
              h('span', { class: ok ? 'text-ok' : 'text-bad' }, icon(ok ? 'checkmark_circle' : 'dismiss_circle', 'filled')),
              h('span min-w-0 grow', { html: rich(q.prompt) }), h('span caption shrink-0', null, ok ? 'Đúng' : r.share > 0 ? `Đúng ${Math.round(r.share * 100)}%` : 'Sai')),
            h('div border-t border-divider p-4 sm:pl-12', null, helpView(test.slug, q, ['guide', 'image']) ?? 'Câu này chưa có giải thích.'));
        }))),
    footer());
  if (!s.celebrated) {
    let left = false;
    save(`last:${test.slug}`, { ...s, celebrated: true });
    (sum.total ? showMeme(finalMood(sum.pct), { pct: sum.pct }) : Promise.resolve()).then(() => { if (left) return; sound('finish'); if (sum.pct >= 50) burst('finish'); });
    return () => { left = true; };
  }
  return null;
}
