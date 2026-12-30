// Builds web/public/tests/live-tu-vung-6/ (test.toml and its pictures) from vocab-test-6.mjs and words-test-6.txt.
// node Scripts/live/build.mjs <folder that holds @iconify-json/fluent-emoji-flat/icons.json>
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { stringify } from 'smol-toml';
import { seeded, shuffled } from '../../web/src/game/random.js';
import { draw, scenes } from './scenes.mjs';
import { basics, games, hints, title } from './vocab-test-6.mjs';

const here = new URL('.', import.meta.url);
const questions = [...basics.map((q) => ({ ...q, pinned: true })), ...games];
const media = (file) => new URL(`media/${file}`, here);
const credits = JSON.parse(readFileSync(media('credits.json'), 'utf8')); // file: 'author, license'
const speech = (text) => `say-${text.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}.mp3`; // same rule in speak.py
const out = 'web/public/tests/live-tu-vung-6';
const { icons } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const words = new Map(readFileSync(new URL('words-test-6.txt', here), 'utf8').trim().split('\n').map((l) => l.trim().split(' | ')).map(([w, ipa, vi]) => [w, { w, ipa, vi }]));
const word = (w) => words.get(w) ?? (() => { throw new Error(`"${w}" is not in words-test-6.txt`); })();

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const TINTS = [['#dbeafe', '#e0e7ff'], ['#dcfce7', '#cffafe'], ['#fef3c7', '#ffedd5'], ['#fce7f3', '#ede9fe'], ['#e0f2fe', '#d1fae5'], ['#ffe4e6', '#fef9c3']];
let uses = 0;
function emoji(name, x, y, size) {
  if (!icons[name]) throw new Error(`no emoji "${name}"`);
  const n = `e${uses++}`; // ids inside one emoji must not clash with the next
  const body = icons[name].body.replace(/id="([^"]+)"/g, `id="${n}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${n}$1)`).replace(/href="#([^"]+)"/g, `href="#${n}$1"`);
  return `<g transform="translate(${x} ${y}) scale(${size / 32})">${body}</g>`;
}
const svg = (w, h, i, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${TINTS[i % 6][0]}"/><stop offset="1" stop-color="${TINTS[i % 6][1]}"/></linearGradient></defs><rect width="${w}" height="${h}" rx="16" fill="url(#bg)"/>${body}</svg>\n`;

function picture(names, i) {
  const size = 150, gap = 40, w = names.length * size + (names.length - 1) * gap;
  return svg(560, 220, i, names.map((n, k) => emoji(n, 280 - w / 2 + k * (size + gap), 35, size)).join(''));
}
function card(names, list, i) {
  const font = "font-family=\"'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif\"";
  const row = 82, h = Math.max(200, 40 + list.length * row);
  const text = list.map(({ w, ipa, vi }, k) => {
    const y = h / 2 - (list.length * row) / 2 + k * row;
    const big = Math.min(26, 760 / (w.length + 4)), small = Math.min(18, 760 / Math.max(vi.length, 1));
    return `<text x="180" y="${y + 28}" ${font} font-size="${big.toFixed(1)}" font-weight="700" fill="#111827">${esc(w)}</text>`
      + `<text x="180" y="${y + 50}" ${font} font-size="${Math.min(18, 700 / ipa.length).toFixed(1)}" fill="#4b5563">${esc(ipa)}</text>`
      + `<text x="180" y="${y + 73}" ${font} font-size="${small.toFixed(1)}" fill="#1e3a8a">${esc(vi)}</text>`;
  }).join('');
  return svg(560, h, i, emoji(names[0], 30, h / 2 - 60, 120) + text);
}

const vietnamese = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
const meaning = (w) => `**${w}** = ${word(w).vi}.`;

function hint(q) {
  const own = q.hint ?? hints[q.w[0]]?.[q.hinted ?? q.type];
  if (own) return own;
  const first = typeof q.options?.[0] === 'string' ? q.options[0] : '';
  if (q.type === 'multiple_choice' || q.type === 'quiz_audio') {
    if (vietnamese.test(first)) throw new Error(`needs a hint: ${q.prompt}`);
    if (Array.isArray(q.options[0])) return meaning(q.w[0]);
    return words.has(first) || q.prompt.includes('___') ? `Từ cần tìm nghĩa là: ${word(q.w[0]).vi}.` : meaning(q.w[0]);
  }
  if (q.type === 'fill_blank') return `Cụm hoặc từ trong bài: ${word(q.w[0]).vi}.`;
  if (q.type === 'dropdown' || q.type === 'drag_drop') return `Câu này nói về: ${word(q.w[0]).vi}.`;
  if (q.type === 'match') return q.pairs ? meaning(q.w[0]) : 'Nối những cặp bạn chắc chắn trước, các cặp còn lại sẽ dễ hơn.';
  if (q.type === 'reorder') return `Bắt đầu bằng: **${q.items[0]}**`;
  if (q.type === 'hot_text') return `Từ liên quan: ${meaning(q.w[0])}`;
  return meaning(q.w[0]);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const put = (name, text) => writeFileSync(join(out, name), text);
const done = questions.map(({ e, w, note, photo, video, scene, say, hinted, pinned, ...q }, i) => {
  const id = `q${String(i + 1).padStart(3, '0')}`;
  const names = e.split(' ');
  const list = w.map(word);
  const pictured = Array.isArray(q.options?.[0]);
  const file = photo ?? video;
  if (file) copyFileSync(media(file), join(out, file));
  if (say) copyFileSync(media(speech(say)), join(out, speech(say)));
  const image = photo ?? (video || pictured ? null : `${id}.svg`);
  if (image && !photo && !say) put(image, scene ? svg(560, 260, i, draw(scenes[scene], emoji)) : picture(names, i));
  put(`${id}-card.svg`, card(names, list, i));
  const common = {
    id, type: q.type, prompt: q.prompt, time: q.time,
    ...(pinned && { pinned }), ...(image && !say && { image, image_alt: 'Hình minh họa' }), ...(video && { video }), ...(say && { audio: speech(say) }),
    hint: hint({ ...q, w, hinted }),
    guide: [...list.map(({ w: en, ipa, vi }) => `**${en}** ${ipa}: ${vi}`), note, ...(file ? [`${photo ? 'Ảnh' : 'Video'}: ${credits[file]}, Wikimedia Commons.`] : [])].join('\n'),
    example_image: `${id}-card.svg`, example_alt: list.map(({ w: en, vi }) => `${en}: ${vi}`).join('; '),
  };
  const random = seeded(id);
  switch (q.type) {
    case 'quiz_audio': return { ...common, options: q.options, answer: 0 };
    case 'multiple_choice':
      if (!pictured) return { ...common, options: q.options, answer: 0 };
      for (const [, n] of q.options) put(`o-${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="160" height="160">${emoji(n, 0, 0, 32)}</svg>\n`);
      return { ...common, options: q.options.map(([, n]) => ({ image: `o-${n}.svg` })), answer: 0 };
    case 'true_false': return { ...common, answer: q.answer };
    case 'fill_blank': return { ...common, text: q.text, answers: q.answers };
    case 'dropdown': return { ...common, text: q.text, blanks: q.blanks.map((b) => { const options = shuffled(b, random); return { options, answer: options.indexOf(b[0]) }; }) };
    case 'match': return { ...common, pairs: (q.pairs ?? list.map((x) => [x.w, x.vi])).map(([left, right]) => ({ left, right })) };
    case 'drag_drop': return { ...common, text: q.text, answers: q.answers, distractors: q.distractors };
    case 'categorize': return { ...common, categories: q.categories, items: q.groups.flatMap((g, category) => g.map((text) => ({ text, category }))) };
    case 'hot_text': return { ...common, text: q.text, answer: q.answer };
    case 'multi_select': return { ...common, options: [...q.right, ...q.wrong], answer: q.right.map((_, k) => k) };
    case 'reorder': return { ...common, items: q.items };
    default: throw new Error(q.type);
  }
});
put('test.toml', `# Built by Scripts/live/build.mjs. Change Scripts/live/vocab-test-6.mjs, not this file.\n# Pictures: Fluent Emoji by Microsoft, MIT license. Photos and videos: see each guide.\n${stringify({ title, section: 'Live Quiz', questions: done })}`);
const used = new Set(questions.flatMap((q) => q.w));
console.log(`${done.length} questions. Words without a question of their own: ${[...words.keys()].filter((w) => !used.has(w)).join(', ') || 'none'}`);
