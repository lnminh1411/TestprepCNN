const day = new Intl.DateTimeFormat('vi', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
const two = (n) => String(n).padStart(2, '0');

/** '13:00 ngày 31/12', always in Vietnam time. */
export function openingTime(ms) {
  const p = Object.fromEntries(day.formatToParts(ms).map((x) => [x.type, x.value]));
  return `${p.hour}:${p.minute} ngày ${p.day}/${p.month}`;
}
export function countdown(ms) {
  const left = Math.max(0, Math.ceil(ms / 1000));
  return `${two(Math.floor(left / 3600))}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`;
}
