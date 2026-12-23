import { h } from './dom.js';
import { icon } from './icons.js';
import { createPlayer } from './youtube.js';

const STALL = 20000;

/** Plays clip.start to clip.end. Calls onDone or onError once, whichever comes first. */
export function mountSegment(root, clip, { asset, onDone, onError, onRunning }) {
  const { start, end } = clip;
  let media = null; // { time, seek, play, pause, destroy }
  let running = false;
  let held = false; // paused from outside before the player was ready
  let settled = false;
  let destroyed = false;
  let seekedAt = 0;
  let lastTime = -1;
  let movedAt = Date.now();

  const screen = h('div', { class: 'aspect-video min-h-[200px] w-full overflow-hidden rounded-lg bg-black' });
  const playIcon = icon('play', 'filled');
  const playText = h('span', {}, 'Phát video');
  const playButton = h('button btn btn-accent', { type: 'button', disabled: true, onclick: () => (running ? pause() : play()) }, playIcon, playText);
  const replayButton = h('button btn', { type: 'button', disabled: true, onclick: replay }, icon('arrow_repeat_all'), 'Xem lại');
  const note = h('p', { class: 'text-text-2', role: 'status' });
  const el = h('div', { class: 'flex flex-col gap-3' }, screen, h('div', { class: 'flex flex-wrap items-center gap-2' }, playButton, replayButton), note);
  root.append(el);

  function setRunning(on) {
    if (running !== on) onRunning?.(on);
    running = on;
    movedAt = Date.now();
    playIcon.hidden = on;
    playText.textContent = on ? 'Tạm dừng' : 'Phát video';
  }
  function settle(callback, ...args) {
    if (settled || destroyed) return;
    settled = true;
    callback?.(...args);
  }
  function fail(error) {
    if (destroyed) return;
    setRunning(false);
    note.textContent = settled ? 'Không phát được video.' : 'Không phát được video. Bạn cứ trả lời câu hỏi nhé.';
    settle(onError, error);
  }
  function pause() {
    held = true;
    setRunning(false);
    media?.pause();
  }
  function play() {
    if (media.time() >= end - 0.1) return replay();
    setRunning(true);
    media.play();
  }
  function replay() {
    seekedAt = Date.now();
    media.seek(start);
    setRunning(true);
    media.play();
  }
  function finish() {
    pause();
    settle(onDone);
  }
  function ready(adapter) {
    media = adapter;
    playButton.disabled = replayButton.disabled = false;
    media.seek(start);
    if (!held) media.play(); // may be refused, then the button starts it
  }

  const timer = setInterval(() => {
    if (!media || !running) return;
    const time = media.time();
    // Right after a seek YouTube can still report the old position.
    if (time >= end && Date.now() - seekedAt > 1000) return finish();
    if (time !== lastTime) movedAt = Date.now();
    else if (Date.now() - movedAt > STALL) fail(new Error('Video stalled'));
    lastTime = time;
  }, 100);

  if (clip.youtube) {
    createPlayer(screen, {
      videoId: clip.youtube,
      playerVars: { controls: 0, disablekb: 1, fs: 0, start: Math.floor(start) },
      onState(state) {
        if (state === 1) setRunning(true);
        else if (state === 2) setRunning(false);
        else if (state === 0) finish(); // video shorter than clip.end
      },
      onError: (code) => fail(new Error(`YouTube error ${code}`)),
    }).then((player) => {
      if (destroyed) return player.destroy();
      ready({
        time: () => player.getCurrentTime(),
        seek: (t) => player.seekTo(t, true),
        play: () => player.playVideo(),
        pause: () => player.pauseVideo(),
        destroy: () => player.destroy(),
      });
    }).catch(fail);
  } else {
    const video = h('video', {
      class: 'h-full w-full object-contain',
      src: asset(clip.video),
      preload: 'auto',
      playsinline: true,
      onplaying: () => setRunning(true),
      onpause: () => setRunning(false),
      onended: finish,
      onerror: () => fail(new Error('Video file failed')),
    });
    screen.append(video);
    setRunning(true); // counts a load that never starts as a stall
    ready({
      time: () => video.currentTime,
      seek: (t) => { video.currentTime = t; },
      play: () => video.play().catch(() => setRunning(false)),
      pause: () => video.pause(),
      destroy() {
        video.pause();
        video.removeAttribute('src');
        video.load();
      },
    });
  }

  return {
    pause,
    destroy() {
      destroyed = true;
      clearInterval(timer);
      media?.destroy();
      el.remove();
    },
  };
}
