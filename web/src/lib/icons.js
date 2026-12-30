import { h } from './dom.js';
const files = import.meta.glob(
  '../../../node_modules/@fluentui/svg-icons/icons/{speaker_2,speaker_mute,music_note_2,music_note_off_2,emoji_laugh,weather_moon,weather_sunny,desktop,home,timer,fire,chevron_down,chevron_right,arrow_left,checkmark_circle,dismiss_circle,play,flash,eraser,shield,scales,rocket,heart,arrow_trending_lines,multiplier_2x,question_circle,settings,arrow_repeat_all,clock,lightbulb,target,dual_screen_group,shield_checkmark,arrow_up,arrow_down,re_order_dots_vertical,dismiss,book_open,games,live,lock_closed,lock_open,gift,trophy,money,wand,phone_vibrate,fast_forward,people,crown,flag,replay}_24_{regular,filled}.svg',
  { query: '?raw', import: 'default', eager: true },
);
const byName = Object.fromEntries(Object.entries(files).map(([p, svg]) => [p.match(/\/icons\/(.+)_24_(regular|filled)/).slice(1).join(':'), svg]));

/** icon('timer') or icon('timer', 'filled'). Decorative: name the control with aria-label. */
export const icon = (name, style = 'regular') => h('span icon', { html: byName[`${name}:${style}`] ?? '', 'aria-hidden': 'true' });
