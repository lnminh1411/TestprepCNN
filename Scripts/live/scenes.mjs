// Small animated pictures for "guess the word". A scene is a list of parts on a 560 x 260 stage, played in a loop.
// Part: { e: emoji name or t: text or raw: svg, x, y: centre, size, and what it does over the loop }.
// move, scale, fade and turn are [[time 0 to 1, value], ...]. Between two times the value changes evenly.
const LOOP = 5;
const spread = (steps) => {
  const all = [...steps];
  if (all[0][0] > 0) all.unshift([0, all[0][1]]);
  if (all.at(-1)[0] < 1) all.push([1, all.at(-1)[1]]);
  return `keyTimes="${all.map(([t]) => t).join(';')}" values="${all.map(([, v]) => [v].flat().join(' ')).join(';')}" dur="${LOOP}s" repeatCount="indefinite"`;
};
const motion = (type, steps) => (steps ? `<animateTransform attributeName="transform" type="${type}" ${spread(steps)}/>` : '');

export function draw(parts, emoji) {
  return parts.map(({ e, t, raw, x, y, size = 90, color = '#111827', move, scale, fade, turn, flip }) => {
    const body = e ? emoji(e, -size / 2, -size / 2, size) : t ? `<text text-anchor="middle" dominant-baseline="central" font-family="'Segoe UI', Roboto, Arial, sans-serif" font-weight="700" font-size="${size}" fill="${color}">${t}</text>` : raw;
    const first = (steps, name) => (steps && steps[0] ? ` transform="${name}(${[steps[0][1]].flat().join(' ')})"` : '');
    return `<g transform="translate(${x} ${y})"${fade ? ` opacity="${fade[0][1]}"` : ''}>${fade ? `<animate attributeName="opacity" ${spread(fade)}/>` : ''}`
      + `<g${first(move, 'translate')}>${motion('translate', move)}<g${first(turn, 'rotate')}>${motion('rotate', turn)}<g${first(scale, 'scale')}>${motion('scale', scale)}${flip ? `<g transform="scale(-1 1)">${body}</g>` : body}</g></g></g></g>`;
  }).join('');
}

const box = (w, h, fill, more = '') => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="12" fill="${fill}" ${more}/>`;
const line = (w, color = '#6b7280') => `<rect x="${-w / 2}" y="-4" width="${w}" height="8" rx="4" fill="${color}"/>`;

export const scenes = {
  outshine: [
    { e: 'star', x: 90, y: 150, size: 60 }, { e: 'star', x: 185, y: 150, size: 60 }, { e: 'star', x: 375, y: 150, size: 60 }, { e: 'star', x: 470, y: 150, size: 60 },
    { e: 'glowing-star', x: 280, y: 130, size: 60, scale: [[0, 1], [0.4, 3], [0.85, 3], [1, 1]], turn: [[0, 0], [1, 72]] },
  ],
  'wipe out': [
    { e: 't-rex', x: 330, y: 185, size: 90, fade: [[0, 1], [0.44, 1], [0.5, 0], [0.96, 0], [1, 1]] }, { e: 'sauropod', x: 440, y: 180, size: 100, fade: [[0, 1], [0.44, 1], [0.5, 0], [0.96, 0], [1, 1]] },
    { e: 't-rex', x: 210, y: 190, size: 75, fade: [[0, 1], [0.44, 1], [0.5, 0], [0.96, 0], [1, 1]] },
    { e: 'comet', x: 60, y: 30, size: 80, flip: true, move: [[0, '0 0'], [0.44, '270 130'], [1, '270 130']], fade: [[0, 1], [0.44, 1], [0.47, 0], [1, 0]] },
    { e: 'collision', x: 330, y: 160, size: 90, fade: [[0, 0], [0.43, 0], [0.46, 1], [0.6, 1], [0.7, 0], [1, 0]], scale: [[0, 0.3], [0.43, 0.3], [0.6, 2.8], [1, 2.8]] },
  ],
  'job displacement': [
    { raw: box(120, 16, '#92400e'), x: 280, y: 205 }, { e: 'laptop', x: 280, y: 165, size: 70 },
    { e: 'man-office-worker', x: 280, y: 100, size: 90, move: [[0, '0 0'], [0.35, '0 0'], [0.6, '-210 60'], [0.9, '-210 60'], [1, '0 0']] },
    { e: 'robot', x: 500, y: 100, size: 90, move: [[0, '0 0'], [0.15, '0 0'], [0.35, '-120 0'], [0.6, '-220 0'], [0.9, '-220 0'], [1, '0 0']] },
    { e: 'crying-face', x: 70, y: 70, size: 45, fade: [[0, 0], [0.6, 0], [0.65, 1], [0.9, 1], [0.95, 0], [1, 0]] },
  ],
  replicate: [
    { e: 'ewe', x: 280, y: 130, size: 110 },
    { e: 'ewe', x: 280, y: 130, size: 110, move: [[0, '0 0'], [0.2, '0 0'], [0.45, '-180 0'], [0.92, '-180 0'], [1, '0 0']], fade: [[0, 0], [0.2, 0.4], [0.45, 1], [0.92, 1], [1, 0]] },
    { e: 'ewe', x: 280, y: 130, size: 110, move: [[0, '0 0'], [0.5, '0 0'], [0.75, '180 0'], [0.92, '180 0'], [1, '0 0']], fade: [[0, 0], [0.5, 0], [0.75, 1], [0.92, 1], [1, 0]] },
  ],
  transparency: [
    { e: 'money-bag', x: 220, y: 130, size: 80 }, { e: 'page-facing-up', x: 340, y: 130, size: 80 },
    { raw: box(280, 170, '#334155', 'stroke="#0f172a" stroke-width="6"'), x: 280, y: 130, fade: [[0, 1], [0.25, 1], [0.6, 0.12], [0.9, 0.12], [1, 1]] },
    { e: 'eyes', x: 490, y: 130, size: 70 }, { e: 'thumbs-up', x: 490, y: 60, size: 45, fade: [[0, 0], [0.55, 0], [0.65, 1], [0.9, 1], [1, 0]] },
  ],
  detection: [
    ...[80, 180, 280, 380, 480].map((x, i) => (i === 3 ? { e: 'microbe', x, y: 130, size: 60, scale: [[0, 1], [0.5, 1], [0.6, 1.6], [0.9, 1.6], [1, 1]] } : { raw: '<circle r="28" fill="#93c5fd"/><circle r="10" fill="#1d4ed8"/>', x, y: 130 })),
    { e: 'magnifying-glass-tilted-left', x: 90, y: 150, size: 120, move: [[0, '0 0'], [0.5, '305 0'], [0.9, '305 0'], [1, '0 0']] },
    { e: 'police-car-light', x: 380, y: 45, size: 55, fade: [[0, 0], [0.55, 0], [0.57, 1], [0.65, 0.2], [0.72, 1], [0.8, 0.2], [0.87, 1], [0.9, 0], [1, 0]] },
  ],
  'economic inequality': [
    { e: 'person', x: 130, y: 190, size: 80 }, { e: 'person', x: 430, y: 190, size: 80 }, { e: 'coin', x: 430, y: 110, size: 40 },
    ...[0, 1, 2, 3, 4].map((i) => ({ e: 'money-bag', x: 60 + (i % 3) * 70, y: i < 3 ? 110 : 50, size: 60, fade: [[0, 0], [0.1 + i * 0.12, 0], [0.16 + i * 0.12, 1], [0.95, 1], [1, 0]] })),
    { e: 'smiling-face-with-sunglasses', x: 210, y: 190, size: 50 }, { e: 'pleading-face', x: 510, y: 190, size: 50 },
  ],
  extravagant: [
    { e: 'man-in-tuxedo', x: 280, y: 150, size: 120 },
    ...['gem-stone', 'racing-car', 'crown', 'handbag', 'ring', 'sailboat'].map((e, i) => ({ e, x: [80, 480, 280, 170, 400, 70][i], y: [70, 180, 45, 190, 70, 190][i], size: 60, scale: [[0, 0.01], [0.08 + i * 0.12, 0.01], [0.16 + i * 0.12, 1], [0.95, 1], [1, 0.01]] })),
    ...[0, 1, 2].map((i) => ({ e: 'money-with-wings', x: 280, y: 140, size: 50, move: [[0, '0 0'], [i * 0.25, '0 0'], [i * 0.25 + 0.4, `${[-230, 240, -80][i]} -150`], [1, `${[-230, 240, -80][i]} -150`]] })),
  ],
  privacy: [
    { e: 'mobile-phone', x: 240, y: 130, size: 140 }, { e: 'love-letter', x: 240, y: 120, size: 45 },
    { e: 'eyes', x: 470, y: 130, size: 80, flip: true, move: [[0, '80 0'], [0.3, '-60 0'], [0.55, '-60 0'], [0.7, '90 0'], [1, '80 0']] },
    { raw: box(90, 140, '#1e293b'), x: 240, y: 130, fade: [[0, 0], [0.38, 0], [0.45, 1], [0.95, 1], [1, 0]] },
    { e: 'locked', x: 240, y: 130, size: 65, scale: [[0, 0.01], [0.42, 0.01], [0.52, 1.2], [0.58, 1], [0.95, 1], [1, 0.01]] },
  ],
  intervention: [
    { e: 'pouting-face', x: 90, y: 130, size: 90, move: [[0, '0 0'], [0.3, '105 0'], [0.5, '105 0'], [0.65, '-10 0'], [1, '0 0']] },
    { e: 'angry-face', x: 470, y: 130, size: 90, move: [[0, '0 0'], [0.3, '-105 0'], [0.5, '-105 0'], [0.65, '10 0'], [1, '0 0']] },
    { e: 'police-officer', x: 280, y: -70, size: 130, move: [[0, '0 0'], [0.42, '0 0'], [0.56, '0 200'], [0.92, '0 200'], [1, '0 0']] },
    { e: 'stop-sign', x: 280, y: 225, size: 50, fade: [[0, 0], [0.55, 0], [0.6, 1], [0.92, 1], [1, 0]] },
  ],
  disruption: [
    { raw: line(250), x: 125, y: 180 }, { raw: line(250), x: 435, y: 180 },
    { e: 'locomotive', x: -60, y: 135, size: 90, flip: true, move: [[0, '0 0'], [0.4, '225 0'], [0.95, '225 0'], [1, '225 0']] },
    { e: 'high-voltage', x: 280, y: 60, size: 110, fade: [[0, 0], [0.3, 0], [0.33, 1], [0.38, 0.2], [0.42, 1], [0.55, 0], [1, 0]] },
    { e: 'construction', x: 280, y: 165, size: 60, fade: [[0, 0], [0.42, 0], [0.46, 1], [1, 1]] },
    { e: 'hourglass-not-done', x: 470, y: 110, size: 70, turn: [[0, 0], [0.5, 0], [0.7, 180], [0.9, 180], [1, 360]] },
  ],
  mimic: [
    { e: 'woman-raising-hand', x: 120, y: 150, size: 110 }, { e: 'parrot', x: 440, y: 150, size: 110 },
    { t: 'Hello!', x: 215, y: 60, size: 34, color: '#1d4ed8', fade: [[0, 0], [0.08, 1], [0.4, 1], [0.45, 0], [1, 0]] },
    { t: 'Hello!', x: 370, y: 60, size: 34, color: '#b91c1c', fade: [[0, 0], [0.48, 0], [0.54, 1], [0.92, 1], [1, 0]] },
  ],
  generate: [
    { raw: '<rect x="-6" y="0" width="12" height="130" fill="#94a3b8"/>', x: 140, y: 110 },
    { raw: [0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M-7 0 L0 -90 L7 0 Z" fill="#475569"/>`).join('') + '<circle r="10" fill="#1e293b"/>', x: 140, y: 110, turn: [[0, 0], [1, 720]] },
    { e: 'wind-face', x: 45, y: 90, size: 60 },
    ...[0, 1, 2].map((i) => ({ e: 'high-voltage', x: 190, y: 150, size: 45, move: [[0, '0 0'], [i * 0.2, '0 0'], [i * 0.2 + 0.4, '220 0'], [1, '220 0']], fade: [[0, 0], [i * 0.2, 0], [i * 0.2 + 0.02, 1], [i * 0.2 + 0.38, 1], [i * 0.2 + 0.4, 0], [1, 0]] })),
    { e: 'house', x: 470, y: 140, size: 110 }, { e: 'light-bulb', x: 470, y: 50, size: 60, fade: [[0, 0.15], [0.38, 0.15], [0.42, 1], [0.95, 1], [1, 0.15]] },
  ],
  bias: [
    { e: 'judge', x: 280, y: 70, size: 100 }, { e: 'person-running', x: 110, y: 200, size: 75 }, { e: 'person-running', x: 450, y: 200, size: 75 },
    { e: 'trophy', x: 280, y: 110, size: 55, move: [[0, '0 0'], [0.2, '0 0'], [0.45, '-170 10'], [0.95, '-170 10'], [1, '0 0']] },
    { t: '10 : 10', x: 280, y: 225, size: 36 }, { e: 'red-heart', x: 200, y: 50, size: 40, fade: [[0, 0], [0.4, 0], [0.48, 1], [0.95, 1], [1, 0]] },
    { e: 'crying-face', x: 510, y: 150, size: 45, fade: [[0, 0], [0.48, 0], [0.55, 1], [0.95, 1], [1, 0]] },
  ],
};
