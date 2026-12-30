import { leave } from '../lib/motion.js';
import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { getSettings, onSettings } from '../lib/store.js';
import { createPlayer } from '../lib/youtube.js';
import { SONGS } from './songs.js';

const MAX_FAILURES = 3;

function shuffled(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Songs in a visible YouTube player: YouTube forbids hidden, covered or tiny (under 200x200) players. */
export function mountMusic(root, songs = SONGS) {
  let queue = shuffled(songs);
  let song = queue.pop();
  let player = null;
  let creating = false;
  let started = false;
  let playing = false; // what we last asked for, so a volume change does not undo the student's own pause
  let ducked = false;
  let failures = 0;
  let destroyed = false;
  let fading = null; // stops the fade-out of the card

  const screen = h('div', { class: 'h-[200px] w-full overflow-hidden rounded-md bg-black' });
  const title = h('div', { class: 'truncate font-semibold' });
  const artist = h('div', { class: 'truncate text-sm text-text-2' });
  const nextButton = h('button btn btn-subtle btn-icon', { type: 'button', disabled: true, 'aria-label': 'Chuyển bài khác', title: 'Chuyển bài khác', onclick: next }, icon('chevron_right'));
  const card = h('section card rise', { class: 'flex w-full min-w-[218px] max-w-[320px] flex-col gap-2 p-2', hidden: true, 'aria-label': 'Nhạc nền' },
    screen,
    h('div', { class: 'flex items-center gap-2' }, icon('music_note_2'), h('div', { class: 'min-w-0 flex-1' }, title, artist), nextButton));
  root.append(card);
  showSong();

  function showSong() {
    title.textContent = title.title = song.title;
    artist.textContent = artist.title = song.artist;
  }
  function next() {
    if (!queue.length) queue = shuffled(songs.filter((s) => s !== song));
    song = queue.pop();
    showSong();
    player?.[playing ? 'loadVideoById' : 'cueVideoById'](song.id);
  }
  function setVolume() {
    player?.setVolume(getSettings().volume * 100 * (ducked ? 0.2 : 1));
  }
  function sync() {
    const want = !destroyed && started && getSettings().music && failures < MAX_FAILURES;
    if (want) {
      card.hidden = false;
      fading?.();
    } else if (!card.hidden && !fading) {
      const stop = () => { fading = null; card.getAnimations().forEach((a) => a.cancel()); };
      fading = stop;
      leave(card).then(() => { if (fading === stop) { card.hidden = true; stop(); } });
    }
    if (want && !player) return create();
    if (want === playing) return;
    playing = want;
    if (want) player.playVideo();
    else player?.pauseVideo();
  }
  async function create() {
    if (creating) return;
    creating = true;
    const first = song;
    try {
      const made = await createPlayer(screen, { videoId: song.id, onState, onError });
      if (destroyed) return made.destroy();
      player = made;
      nextButton.disabled = false;
      setVolume();
      if (song !== first) player.cueVideoById(song.id); // the first one failed while the player was starting
    } catch {
      failures = MAX_FAILURES;
    } finally {
      creating = false;
    }
    sync();
  }
  function onState(state) {
    if (state === 1) failures = 0;
    if (state === 0 && playing) next();
  }
  function onError() {
    failures++;
    if (failures < MAX_FAILURES) next();
    else sync();
  }
  const unsubscribe = onSettings(() => {
    setVolume();
    sync();
  });

  return {
    start() {
      started = true;
      failures = 0;
      sync();
    },
    stop() {
      started = false;
      sync();
    },
    /** Goes on with songs from another list. */
    use(list) {
      if (list === songs) return;
      songs = list;
      queue = [];
      next();
    },
    duck(on) {
      ducked = on;
      setVolume();
    },
    destroy() {
      destroyed = true;
      unsubscribe();
      player?.destroy();
      card.remove();
    },
  };
}
