/** Boxes multiply the total in live games, so it can grow far beyond what fits in the header. */
export const points = (n) => (n >= 1e9 ? `${(n / 1e9).toLocaleString('vi', { maximumFractionDigits: 2 })} tỷ` : n.toLocaleString('vi'));
