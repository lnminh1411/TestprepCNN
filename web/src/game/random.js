/** Small seeded random generator (mulberry32), so shuffles survive a reload. */
export function seeded(text) {
  let a = 0;
  for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 0x5bd1e995) + 0x9e3779b9 | 0;
  return () => {
    a = a + 0x6d2b79f5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export function shuffled(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Things that stay together: a passage or video with its questions, a slide with the question after it. */
function units(questions) {
  const out = [];
  let slides = [];
  for (const q of questions) {
    const last = out.at(-1);
    if (q.group && last?.group === q.group) { last.items.push(...slides, q); slides = []; }
    else if (q.kind === 'content') slides.push(q);
    else { out.push({ group: q.group, items: [...slides, q] }); slides = []; }
  }
  if (slides.length) out.push({ items: slides });
  return out;
}

/** Question ids in play order: pinned ones first as written, the rest shuffled behind them. */
export function pickOrder(questions, random) {
  const all = units(questions);
  const pinned = (u) => u.items.some((q) => q.pinned);
  return [...all.filter(pinned), ...shuffled(all.filter((u) => !pinned(u)), random)].flatMap((u) => u.items.map((q) => q.id));
}
