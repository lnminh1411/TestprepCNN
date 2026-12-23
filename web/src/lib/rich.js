import katex from 'katex';

const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const MATH = /\$\$[\s\S]+?\$\$|(?<!\\)\$(?:\\.|[^$\\])+\$/g;
const HOLE = '\uE001';

export function math(part, throwOnError = false) {
  const display = part.startsWith('$$');
  return katex.renderToString(part.slice(display ? 2 : 1, display ? -2 : -1), { displayMode: display, throwOnError, strict: 'ignore' });
}

/** Test text to safe HTML: $math$, $$display math$$, **bold**, *italic*, <u>underline</u>, newlines. `\$` is a plain dollar sign. */
export function rich(text) {
  const formulas = [];
  const rest = String(text ?? '').replace(MATH, (m) => { formulas.push(math(m)); return HOLE; });
  return escape(rest.replaceAll('\\$', '$'))
    .replace(/\*\*(.+?)\*\*/gs, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/gs, '<em>$1</em>')
    .replace(/&lt;u&gt;(.+?)&lt;\/u&gt;/gs, '<u class="underline-offset-4">$1</u>')
    .replaceAll('\n', '<br>')
    .replaceAll(HOLE, () => formulas.shift());
}
