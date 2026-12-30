import { h } from '../lib/dom.js';
import { icon } from '../lib/icons.js';
import { getSettings, setSettings } from '../lib/store.js';

const THEMES = { system: ['desktop', 'Theo máy'], light: ['weather_sunny', 'Sáng'], dark: ['weather_moon', 'Tối'] };

function themeButton() {
  const btn = h('button btn btn-subtle', { type: 'button' });
  const draw = (cls = '') => {
    const [name, label] = THEMES[getSettings().theme];
    btn.replaceChildren(h('span inline-flex', { class: cls }, icon(name)), h('span hidden sm:inline', null, label));
    btn.setAttribute('aria-label', `Giao diện: ${label}. Bấm để đổi`);
  };
  btn.onclick = () => {
    const keys = Object.keys(THEMES);
    setSettings({ theme: keys[(keys.indexOf(getSettings().theme) + 1) % keys.length] });
    draw('pop');
  };
  draw();
  return btn;
}

/** Icon toggle bound to one boolean setting. */
export function toggle(key, on, off, label) {
  const btn = h('button btn btn-subtle btn-icon', { type: 'button', title: label });
  const draw = (cls = '') => {
    const value = getSettings()[key];
    btn.replaceChildren(h('span inline-flex', { class: cls }, icon(value ? on : off)));
    btn.classList.toggle('text-text-3', !value);
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', String(value));
  };
  btn.onclick = () => { setSettings({ [key]: !getSettings()[key] }); draw('pop'); };
  draw();
  return btn;
}
export const soundToggles = ({ music = true, sound = true, memes = true } = {}) => [
  music && toggle('music', 'music_note_2', 'music_note_off_2', 'Nhạc'),
  sound && toggle('sound', 'speaker_2', 'speaker_mute', 'Hiệu ứng âm thanh'),
  memes && toggle('memes', 'emoji_laugh', 'dismiss_circle', 'Meme'),
];

export const header = () => h('header flex items-center justify-between px-4 py-3 sm:px-6', null,
  h('a', { href: '#/', 'aria-label': 'Trang chủ' }, h('img size-12', { src: `${import.meta.env.BASE_URL}logo.png`, alt: 'CNN', width: 48, height: 48 })),
  themeButton());

export const footer = () => h('footer mt-auto px-4 py-3 sm:px-6', null,
  h('a caption inline-flex min-h-10 items-center hover:underline', { href: 'https://lnminh1411.is-a.dev', target: '_blank', rel: 'noopener' }, 'Made by lnminh1411 - A3K56 CNN'));
