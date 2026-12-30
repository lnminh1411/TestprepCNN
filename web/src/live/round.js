import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { play as sound } from '../lib/sound.js';
import { ROUND } from '../game/live.js';

/**
 * How far the class is with the running round, and the big "Vote Skip" once 2/3 have finished it.
 * For players who are done with the round it holds the vote button, for the host it shows the count.
 * Between two rounds the class rests here, and the host gets the button that starts the next one: onNext(round, button).
 */
export function roundCard(link, total, { host = false, onNext } = {}) {
  const title = h('h2');
  const text = h('p mt-1');
  const bar = h('div h-full rounded-full bg-current transition-[width] duration-500');
  const mark = h('div absolute inset-y-0 w-0.5 bg-current', { title: '2/3 lớp' });
  const track = h('div relative mx-auto mt-4 h-3 max-w-md overflow-hidden rounded-full', { 'aria-hidden': 'true' }, h('div absolute inset-0 bg-current opacity-20'), bar, mark);
  const button = h('button btn mx-auto mt-4 flex min-h-14 w-full max-w-sm text-xl font-bold', { type: 'button' });
  const el = h('section card p-5 text-center', { role: 'status' }, title, text, track, button);
  let loud = 0;

  button.onclick = async () => {
    if (host) return onNext(link.last().round.n, button);
    button.disabled = true;
    sound('click');
    await link.insist('vote', { round: link.last().round.n }, 3);
    update();
  };

  function update() {
    const last = link.last();
    if (!last) return;
    const { n, players, finished, need, votes, votesNeed, voting, rest } = last.round;
    el.hidden = !last.open || n * ROUND > total;
    track.hidden = rest;
    if (rest) {
      title.className = 'text-3xl font-black sm:text-4xl';
      title.textContent = 'Nghỉ giữa vòng';
      text.textContent = host ? `Cả lớp đã xong vòng ${n - 1}/${total / ROUND}. ${players} bạn đang chờ.` : `Host sẽ bắt đầu vòng ${n}/${total / ROUND}.`;
      text.classList.add('text-lg');
      el.classList.add('vote');
      if (host) for (const c of ['sticky', 'top-2', 'z-10']) el.classList.add(c);
      button.hidden = !host;
      button.disabled = false;
      button.replaceChildren(icon('play', 'filled'), `Bắt đầu vòng ${n}`);
      if (loud !== -n) { loud = -n; sound('streak'); }
      return;
    }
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
