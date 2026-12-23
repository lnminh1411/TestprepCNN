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

function shrink(root) {
  for (const box of root.querySelectorAll('h2, .tile, [data-fit]')) {
    const css = getComputedStyle(box);
    const room = box.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    for (const m of box.querySelectorAll('.katex')) {
      m.style.fontSize = '';
      const widest = Math.max(...[...m.querySelectorAll('.katex-html > *')].map((part) => part.getBoundingClientRect().width));
      if (room > 0 && widest > room) m.style.fontSize = `${Math.max(0.6, room / widest) * 1.19}em`; // KaTeX draws at 1.21em
    }
  }
}

/**
 * Shrinks formulas that are wider than their box, such as structural formulas on a phone.
 * Waits because screens are built before they are on the page, and for the formula font because it changes the width.
 */
export const fitMath = (root, tries = 60) => requestAnimationFrame(() => {
  if (!root.isConnected) return tries && fitMath(root, tries - 1);
  shrink(root);
  document.fonts.ready.then(() => shrink(root));
});
