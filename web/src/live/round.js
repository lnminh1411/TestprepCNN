import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { play as sound } from '../lib/sound.js';
import { ROUND } from '../game/live.js';

/**
 * How far the class is with the running round, and the big "Vote Skip" once 2/3 have finished it.
 * For players who are done with the round it holds the vote button, for the host it only shows the count.
 */
export function roundCard(link, total, { host = false } = {}) {
  const title = h('h2');
  const text = h('p mt-1');
  const bar = h('div h-full rounded-full bg-current transition-[width] duration-500');
  const mark = h('div absolute inset-y-0 w-0.5 bg-current', { title: '2/3 lớp' });
  const button = h('button btn mx-auto mt-4 flex min-h-14 w-full max-w-sm text-xl font-bold', { type: 'button' });
  const el = h('section card p-5 text-center', { role: 'status' }, title, text,
    h('div relative mx-auto mt-4 h-3 max-w-md overflow-hidden rounded-full', { 'aria-hidden': 'true' }, h('div absolute inset-0 bg-current opacity-20'), bar, mark), button);
  let loud = 0;

  button.onclick = async () => {
    button.disabled = true;
    sound('click');
    await link.insist('vote', { round: link.last().round.n }, 3);
    update();
  };

  function update() {
    const last = link.last();
    if (!last) return;
    const { n, players, finished, need, votes, votesNeed, voting } = last.round;
    el.hidden = !last.open || n * ROUND > total;
    const mine = last.me?.state.i >= n * ROUND, voted = last.me?.vote === n;
    title.className = voting ? 'text-5xl font-black sm:text-6xl' : '';
    title.replaceChildren(voting ? 'VOTE SKIP' : mine ? 'Đợi cả lớp làm xong' : `Vòng ${n}/${total / ROUND}`);
    text.textContent = voting ? `${finished}/${players} bạn đã xong vòng ${n}. ${votes}/${votesNeed} phiếu để bỏ qua phần còn lại.`
      : `${finished}/${players} bạn đã xong vòng ${n}. Đủ ${need} bạn thì được vote skip.`;
    text.classList.toggle('text-lg', voting);
    bar.style.width = `${players ? (100 * finished) / players : 0}%`;
    mark.style.left = `${players ? (100 * need) / players : 100}%`;
    el.classList.toggle('vote', voting);
    if (host) for (const c of ['sticky', 'top-2', 'z-10']) el.classList.toggle(c, voting); // stays in view above the log
    button.hidden = host || !voting || !mine;
    button.disabled = voted;
    button.replaceChildren(icon(voted ? 'checkmark_circle' : 'fast_forward', 'filled'), voted ? 'Đã vote' : 'Bỏ qua, sang vòng mới');
    if (voting && loud !== n) { loud = n; sound('streak'); }
  }
  return { el, update };
}
