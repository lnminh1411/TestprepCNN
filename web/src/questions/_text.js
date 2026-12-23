/** Pure text helpers for question types. The math pattern is the one in lib/rich.js. */
const MATH = /\$\$[\s\S]+?\$\$|(?<!\\)\$(?:\\.|[^$\\])+\$/g;
const maskMath = (text) => text.replace(MATH, (m) => '\0'.repeat(m.length));

const BLANK = '\uE000';

/** Replaces each ___ outside $math$ with a marker character. rich() keeps the marker, so **bold ___ bold** works. */
export const markBlanks = (text) =>
  String(text).split(/(\$\$[\s\S]+?\$\$|(?<!\\)\$(?:\\.|[^$\\])+\$)/).map((p, i) => (i % 2 ? p : p.replace(/_{3,}/g, BLANK))).join('');

export const countBlanks = (text) => markBlanks(text).split(BLANK).length - 1;

/** Puts nodes[k] where the k-th marker is in el. */
export function fillBlanks(el, nodes) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  let k = 0;
  for (const t of texts) if (t.data.includes(BLANK)) t.replaceWith(...t.data.split(BLANK).flatMap((s, i) => (i ? [nodes[k++], s] : [s])));
}

/** 'a [[b]] c' to [{ text: 'a ' }, { text: 'b', index: 0 }, { text: ' c' }]. Ignores [[ ]] inside $math$. */
export function splitHot(text) {
  const parts = [];
  let at = 0;
  let index = 0;
  for (const m of maskMath(text).matchAll(/\[\[([\s\S]+?)\]\]/g)) {
    if (m.index > at) parts.push({ text: text.slice(at, m.index) });
    at = m.index + m[0].length;
    parts.push({ text: text.slice(m.index + 2, at - 2), index: index++ });
  }
  if (at < text.length) parts.push({ text: text.slice(at) });
  return parts;
}

/** Author text for places that cannot hold HTML: drops the math delimiters. */
export const plain = (text) => text.replace(MATH, (m) => m.replace(/^\$+|\$+$/g, '')).replaceAll('\\$', '$');

// Keyboards place the tone two ways: hóa or hoá, thủy or thuỷ. Both become the second one.
const oneTone = (s) => s.normalize('NFD').replace(/(o)([\u0300\u0301\u0303\u0309\u0323])([ae])(?![\p{L}\p{M}])|(u)([\u0300\u0301\u0303\u0309\u0323])(y)(?![\p{L}\p{M}])/giu, (_, a, t, b, c, u, d) => (a ? a + b + t : c + d + u));

const normal = (s, caseSensitive) => {
  const t = oneTone(String(s ?? '')).normalize('NFC').trim().replace(/\s+/g, ' ');
  return caseSensitive ? t : t.toLowerCase();
};
export const sameText = (a, b, caseSensitive = false) => normal(a, caseSensitive) === normal(b, caseSensitive);
