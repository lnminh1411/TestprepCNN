export const MAX_CHARS = 40;

/** NFC, single-spaced, without control or invisible characters. */
export const tidy = (s) => s.replace(/\s+/g, ' ').replace(/\p{C}/gu, '').normalize('NFC').replace(/ +/g, ' ').trim();

/** Tidied text, or null when empty or too long. */
export function cleanShort(value) {
  if (typeof value !== 'string' || value.length > 500) return null;
  const text = tidy(value);
  return text && [...text].length <= MAX_CHARS ? text : null;
}

export default {
  type: 'word_cloud',
  kind: 'opinion',
  time: 45,
  validate() {},
  clean: (q, value) => (typeof value === 'string' ? cleanShort(value.toLowerCase()) : null),
  /** Words from a single browser stay private: only n >= 2 leaves the server. */
  tally(q, rows) {
    return {
      words: rows.filter((r) => r.n >= 2).sort((a, b) => b.n - a.n).slice(0, 40).map((r) => ({ text: r.value, n: r.n })),
      total: rows.reduce((sum, r) => sum + r.n, 0),
    };
  },
};
