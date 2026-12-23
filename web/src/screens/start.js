import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { resize } from '../lib/motion.js';
import { load } from '../lib/store.js';
import { loadSession, newSession } from '../game/session.js';
import { POWERUPS } from '../game/powerups.js';
import { board, nameForm } from './board.js';
import { header, footer, soundToggles } from './chrome.js';

export function start(root, test) {
  const total = test.questions.filter((q) => q.kind !== 'content').length;
  const pinned = test.questions.filter((q) => q.pinned && q.kind !== 'content').length;
  const saved = loadSession(test);
  const history = load(`history:${test.slug}`, []);
  const begin = () => {
    newSession(test);
    location.hash = `#/t/${test.slug}/play`;
  };

  const ranking = board(test, { askName: false });
  const renamed = () => { drawActions(); ranking.refresh(); };

  const actions = h('div mt-5');
  const drawActions = () => resize(actions, () => {
    const name = load('name');
    // The server may be down: a missing name must not stop anyone from practising.
    if (!name) return actions.replaceChildren(h('div card p-4', null, nameForm({ label: saved ? 'Lưu tên' : 'Bắt đầu', ...(saved ? { onDone: renamed } : { onDone: begin, onOffline: begin }) })), saved ? resume() : '');
    actions.replaceChildren(
      h('p fade mb-3 flex flex-wrap items-center gap-2', null, h('span', null, 'Chơi với tên ', h('strong', null, name)),
        h('button btn btn-subtle', { type: 'button', onclick: () => resize(actions, () => actions.replaceChildren(h('div card rise p-4', null, nameForm({ onDone: renamed })))) }, 'Đổi tên')),
      saved ? resume() : '',
      h('button', { type: 'button', class: `btn ${saved ? '' : 'btn-accent'} min-h-12 w-full text-base`, onclick: begin }, icon('play', 'filled'), saved ? 'Làm lại từ đầu' : 'Bắt đầu'));
  });
  const resume = () => h('a btn btn-accent my-3 min-h-12 w-full text-base', { href: `#/t/${test.slug}/play` }, `Làm tiếp từ câu ${Math.min(saved.i + 1, saved.order.length)}/${saved.order.length}`);
  drawActions();

  root.append(
    header(),
    h('main mx-auto w-full max-w-2xl px-4 py-6', null,
      h('a btn btn-subtle -ml-4 mb-2', { href: '#/' }, icon('arrow_left'), 'Chọn đề khác'),
      test.subject && h('p caption', null, test.subject), h('h1', null, test.title), h('p mt-1 text-text-2', null, test.description),
      h('p mt-3', null, `${total} câu${pinned ? `: ${pinned} câu cơ bản hỏi trước, các câu sau` : ','} trộn ngẫu nhiên. Không giới hạn thời gian, nhưng nghĩ càng lâu điểm càng giảm. Câu tính toán giảm chậm hơn. Đúng liên tiếp được cộng thêm.`),
      actions,
      h('div mt-4 flex items-center gap-1', null, h('span mr-2', null, 'Nhạc, âm thanh, meme:'), soundToggles()),
      h('details card mt-6', null, h('summary flex min-h-12 cursor-pointer items-center px-4 font-semibold', null, 'Powerup dùng thế nào?'),
        h('div border-t border-divider p-4', null, h('p mb-3 text-text-2', null, 'Bắt đầu với 2 cái, đúng 3 câu được thêm 1, giữ tối đa 3. Mỗi câu dùng 1.'),
          h('ul grid gap-2 sm:grid-cols-2', null, Object.values(POWERUPS).map((p) => h('li flex items-center gap-3', null, icon(p.icon), h('span', null, h('strong', null, p.name), h('br'), h('span text-text-2', null, p.text))))))),
      ranking,
      history.length > 0 && h('section mt-8', null, h('h2 mb-3', null, 'Các lần trước của bạn'),
        h('ul card divide-y divide-divider', null, history.map((x) => h('li flex justify-between gap-3 px-4 py-2', null,
          h('span text-text-2', null, new Date(x.at).toLocaleString('vi', { dateStyle: 'short', timeStyle: 'short' }), x.redo && ' · Làm lại câu sai'),
          h('span tabular-nums', null, `${x.score.toLocaleString('vi')} điểm · ${x.pct}%`)))))),
    footer());
  return null;
}
