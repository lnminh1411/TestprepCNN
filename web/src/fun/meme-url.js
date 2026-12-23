const CODES = { _: '__', '-': '--', ' ': '_', '?': '~q', '&': '~a', '%': '~p', '#': '~h', '/': '~s', '\\': '~b', '<': '~l', '>': '~g', '"': "''" };

// These draw text in boxes and need it to wrap.
const BOXED = new Set(['pooh', 'woman-cat', 'bongo', 'same', 'touch', 'both']);

/** Image URL on memegen.link, a free meme API that renders and hosts the picture.
 * Noto Sans is its only font with full Vietnamese, but it cuts off a wrapped second line, so Vietnamese and mixed captions use no-break spaces. */
export function memeUrl(entry, values = {}) {
  const vi = entry.lang !== 'en';
  const oneLine = vi && entry.text.length === 2 && !BOXED.has(entry.t);
  const lines = entry.text.map((line) => {
    const filled = line.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '?');
    return encodeURIComponent(filled.replace(/[_\- ?&%#/\\<>"]/g, (c) => (oneLine && c === ' ' ? '\u00a0' : CODES[c]))) || '_';
  });
  return `https://api.memegen.link/images/${entry.t}/${lines.join('/')}.jpg?width=600&font=${vi ? 'notosans' : 'thick'}`;
}
