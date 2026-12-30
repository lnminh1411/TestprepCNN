import { leave, reducedMotion } from '../lib/motion.js';
import userFiles from 'virtual:memes';
import { h } from '../lib/dom.js';
import { play } from '../lib/sound.js';
import { getSettings } from '../lib/store.js';
import builtIn from './meme-data.js';
import { memeUrl } from './meme-url.js';
import a from './pack/a.js';
import b from './pack/b.js';
import c from './pack/c.js';
import d from './pack/d.js';
import e from './pack/e.js';

const SHOW_MS = 2000;
const WAIT_MS = 700; // extra time for a picture that is still loading
const MIX_SHARE = 0.25; // Vietnamese and English in one caption
const VI_SHARE = 0.3; // of the others
// The pack knows exact situations. Emoji, GIPHY and dropped files only know the broad mood.
const MOOD = {
  right_fast: 'right', right: 'right', right_slow: 'right', comeback: 'right', streak: 'streak', powerup: 'powerup',
  wrong_fast: 'wrong', wrong: 'wrong', wrong_slow: 'wrong', partial: 'wrong', streak_lost: 'wrong', jeopardy_lost: 'wrong',
  final_high: 'final', final_mid: 'final', final_low: 'final',
};
const memes = [
  ...[...a, ...b, ...c, ...d, ...e].map((m) => ({ ...m, art: { kind: 'template' } })),
  ...builtIn,
  ...userFiles.map(({ lang, file, caption, moods }) => ({ lang, moods, caption, art: { kind: 'file', file } })),
];
const seen = new Map(); // 'mood:lang' -> memes already used from that pool
const prepared = new Map(); // mood -> hidden slide waiting for its turn

function draw(mood, lang, random, usable = () => true) {
  const pool = memes.filter((m) => m.lang === lang && (m.on ? m.on === mood : !m.moods || m.moods.includes(MOOD[mood])) && usable(m));
  if (!pool.length) return null;
  const key = `${mood}:${lang}`;
  const used = seen.get(key) ?? seen.set(key, new Set()).get(key);
  let fresh = pool.filter((m) => !used.has(m));
  if (!fresh.length) {
    pool.forEach((m) => used.delete(m));
    fresh = pool;
  }
  const meme = fresh[Math.floor(random() * fresh.length)];
  used.add(meme);
  return meme;
}

export function pickMeme(mood, random = Math.random) {
  if (random() < MIX_SHARE) return draw(mood, 'mix', random);
  const [first, second] = random() < VI_SHARE ? ['vi', 'en'] : ['en', 'vi'];
  return draw(mood, first, random) ?? draw(mood, second, random);
}

// No opacity flicker here: the only flash is the glow, at 2 per second.
const MOVES = {
  spin: [[{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 1000 }],
  zoom: [[{ scale: 0.6 }, { scale: 1.2 }], { duration: 500, direction: 'alternate', easing: 'ease-in-out' }],
  bounce: [[{ translate: '0 12%', scale: '1.15 .85' }, { translate: '0 -8%', scale: '.95 1.08' }], { duration: 330, direction: 'alternate', easing: 'ease-out' }],
  slide: [[{ translate: '-60vw', rotate: '-12deg' }, { translate: '0', rotate: '8deg', offset: 0.4 }, { translate: '0', rotate: '-8deg', offset: 0.7 }, { translate: '60vw', rotate: '12deg' }], { duration: SHOW_MS }],
  wobble: [[{ rotate: '-16deg' }, { rotate: '16deg' }], { duration: 350, direction: 'alternate', easing: 'ease-in-out' }],
  glitch: [[{ transform: 'none' }, { transform: 'translate(-6%, 3%) skewX(12deg)' }, { transform: 'translate(5%, -4%) scale(1.15)' }, { transform: 'translate(-3%, -2%) skewX(-14deg)' }, { transform: 'none' }].map((f) => ({ ...f, easing: 'step-end' })), { duration: 700 }],
};

function emojiArt({ text, animation }) {
  const rows = animation === 'stack' ? 3 : 1;
  const count = [...new Intl.Segmenter().segment(text)].length;
  const height = animation === 'spin' ? 40 / count : 36; // a wide row needs room to turn
  const el = h('div', { class: 'flex flex-col items-center whitespace-nowrap', style: { 'font-size': `min(${height / rows}dvh, ${60 / count}vw)`, 'line-height': '1.2' } },
    Array.from({ length: rows }, () => h('div', null, text)));
  const start = () => {
    if (rows === 1) {
      const [frames, timing] = MOVES[animation];
      el.animate(frames, { iterations: Infinity, ...timing });
    } else [...el.children].forEach((row, i) => row.animate([{ translate: '0 -100vh' }, { translate: '0' }], { duration: 450, delay: (rows - 1 - i) * 350, fill: 'backwards', easing: 'cubic-bezier(.2, 1.4, .4, 1)' }));
  };
  return { el, start, ready: true };
}

function giphyArt({ id }) {
  const art = { ready: false };
  let loads = 0;
  const onload = () => { art.ready = ++loads === 2; };
  // A blocked iframe still fires load, so also wait for a small still from GIPHY.
  h('img', { onload, src: `https://media.giphy.com/media/${id}/100_s.gif` });
  const frame = h('iframe', {
    class: 'h-[42dvh] w-[min(88vw,56dvh)] rounded-lg border-0', src: `https://giphy.com/embed/${id}`, title: 'GIPHY', tabindex: '-1',
    onload,
  });
  art.el = h('div', { class: 'flex flex-col items-center gap-1' }, frame, h('small text-text-2', null, 'Powered by GIPHY'));
  return art;
}

function fileArt({ file }) {
  const src = import.meta.env.BASE_URL + file.split('/').map(encodeURIComponent).join('/');
  const size = 'max-h-[46dvh] max-w-[88vw] rounded-lg object-contain';
  const art = { ready: false };
  if (/\.(mp4|webm)$/i.test(file)) {
    art.el = h('video', { class: size, src, muted: true, loop: true, playsInline: true, preload: 'auto', onloadeddata: () => { art.ready = true; } });
    art.start = () => art.el.play().catch(() => {});
    return art;
  }
  const img = h('img', { class: size, src, alt: '' });
  art.el = h('div', null, img);
  img.onload = () => {
    art.ready = true;
    if (!reducedMotion()) return;
    const still = h('canvas', { class: size, width: img.naturalWidth, height: img.naturalHeight }); // first frame of an animated file
    still.getContext('2d').drawImage(img, 0, 0);
    img.replaceWith(still);
  };
  return art;
}

function templateArt(_, meme, values) {
  const art = { ready: false };
  art.el = h('img', { class: 'max-h-[82dvh] w-[min(92vw,82dvh)] rounded-lg object-contain', alt: '', onload: () => { art.ready = true; }, src: memeUrl(meme, values) });
  art.start = () => {
    art.el.animate([{ scale: 0.3, rotate: '-14deg' }, { scale: 1.08, rotate: '3deg', offset: 0.7 }, { scale: 1, rotate: '0deg' }], { duration: 300, easing: 'ease-out' });
    art.el.animate([{ translate: '0 0' }, { translate: '0 -2%', scale: 1.03 }], { delay: 300, duration: 400, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  };
  return art;
}

const ART = { template: templateArt, emoji: emojiArt, giphy: giphyArt, file: fileArt };

// Stays hidden in the page while media loads. Moving a loaded iframe would reload it.
function build(meme, values) {
  const art = ART[meme.art.kind](meme.art, meme, values);
  const glow = h('div', { class: 'absolute size-[min(70vw,50dvh)] rounded-full bg-accent opacity-20 blur-3xl' });
  const el = h('div', {
    class: 'fixed inset-0 z-[100] flex flex-col items-center justify-center gap-[4dvh] overflow-hidden bg-solid p-4 text-center pointer-events-none select-none',
    style: { visibility: 'hidden' }, 'aria-hidden': 'true', inert: true,
  },
  meme.caption && h('p', { class: 'relative z-10 font-display font-black text-balance', style: { 'font-size': 'clamp(2rem, min(9vw, 11dvh), 6rem)', 'line-height': '1.1' } }, meme.caption),
  h('div', { class: 'relative grid place-items-center' }, glow, h('div relative', null, art.el)));
  document.body.append(el);
  return { meme, art, el, glow };
}

/** mood: a key of MOOD. values: { sec, streak, pct } for the captions. always: also when the student turned memes off. */
export function preloadMeme(mood, values, always = false) {
  if (!(always || getSettings().memes) || prepared.has(mood)) return;
  const meme = pickMeme(mood);
  if (!meme) return;
  const still = meme.art.kind === 'giphy' && reducedMotion(); // a GIPHY iframe cannot be paused
  prepared.set(mood, build(still ? emojiFor(mood, meme.lang) : meme, values));
}

const emojiFor = (mood, lang) => // a mixed one has no emoji pool and falls back to English
  draw(mood, lang, Math.random, (m) => m.art.kind === 'emoji') ?? draw(mood, 'en', Math.random, (m) => m.art.kind === 'emoji');

/** Full-screen meme for 2 seconds. Call preloadMeme earlier, or media has no time to load and an emoji meme is used. */
export async function showMeme(mood, values, always = false) {
  preloadMeme(mood, values, always);
  let slide = prepared.get(mood);
  prepared.delete(mood);
  if (!slide) return;
  if (!always && !getSettings().memes) return slide.el.remove();
  for (let waited = 0; !slide.art.ready && waited < WAIT_MS; waited += 50) await new Promise((done) => setTimeout(done, 50));
  if (!slide.art.ready) {
    slide.el.remove();
    slide = build(emojiFor(mood, slide.meme.lang));
  }
  slide.el.style.visibility = '';
  if (!reducedMotion()) {
    slide.el.animate({ opacity: [0, 1] }, 120);
    slide.art.start?.();
    slide.glow.animate([{ opacity: 0.15 }, { opacity: 0.6 }], { duration: 250, iterations: Infinity, direction: 'alternate' });
  }
  play('meme');
  await new Promise((done) => setTimeout(done, SHOW_MS));
  leave(slide.el, { scale: 1.05 }, 180).then(() => slide.el.remove()); // not awaited: the next question is drawn behind it
}
