/**
 * Small maths parser. No eval. Errors are Vietnamese because students see them.
 * "," and "." are both decimal marks, never thousands separators: "1,5" = "1.5", "1.000" = 1.
 * "log" is base 10, "ln" is natural, "e" is Euler's number, ":" divides. "1/2x" means (1/2)x.
 */
const FUNCTIONS = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, abs: Math.abs };
const SYMBOLS = { '√': 'sqrt', 'π': 'pi', '×': '*', '·': '*', '÷': '/', ':': '/', '−': '-', '–': '-', '²': '^2', '³': '^3' };
const TOKEN = /\s*(?:(\d+(?:[.,]\d+)?|[.,]\d+)|(sqrt|sin|cos|tan|ln|log|abs|pi|[a-zA-Z])|([-+*/^()=]))/y;

function tokenize(source) {
  if (source.length > 200) throw new Error('Biểu thức quá dài');
  const s = source.normalize('NFC').replace(/[√π×·÷:−–²³]/g, (c) => SYMBOLS[c]).trim();
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < s.length) {
    const from = TOKEN.lastIndex;
    const m = TOKEN.exec(s);
    if (!m) throw new Error(`Không hiểu ký tự "${[...s.slice(from).trim()][0]}"`);
    tokens.push(m[1] ? { type: 'num', text: m[1] } : m[2] ? { type: 'name', text: m[2] } : { type: m[3], text: m[3] });
  }
  return tokens;
}

/** Tree nodes: {op:'num',text} {op:'name',text} {op:'fn',name,a} {op:'neg',a} {op:'+ - * / ^ =',a,b} */
export function parse(source) {
  const tokens = tokenize(String(source));
  let i = 0;
  const is = (...types) => types.includes(tokens[i]?.type);
  const expect = (type, message) => {
    if (!is(type)) throw new Error(message);
    i++;
  };

  function sum() {
    let left = product();
    while (is('+', '-')) left = { op: tokens[i++].type, a: left, b: product() };
    return left;
  }
  function product() {
    let left = signed();
    for (;;) {
      if (is('*', '/')) left = { op: tokens[i++].type, a: left, b: signed() };
      else if (is('num') && tokens[i - 1].type === 'num') throw new Error('Thiếu dấu giữa hai số');
      else if (is('num', 'name', '(')) left = { op: '*', a: left, b: power() };
      else return left;
    }
  }
  function signed() {
    if (is('-')) return i++, { op: 'neg', a: signed() };
    if (is('+')) return i++, signed();
    return power();
  }
  function power() {
    const base = atom();
    return is('^') ? (i++, { op: '^', a: base, b: signed() }) : base;
  }
  function group() {
    const inside = sum();
    expect(')', 'Thiếu dấu )');
    return inside;
  }
  function atom() {
    const t = tokens[i++];
    if (t?.type === '(') return group();
    if (t?.type === 'num') return { op: 'num', text: t.text };
    if (t?.type === 'name') {
      if (!FUNCTIONS[t.text]) return { op: 'name', text: t.text };
      expect('(', `Cần ngoặc sau ${t.text}, ví dụ ${t.text}(x)`);
      return { op: 'fn', name: t.text, a: group() };
    }
    throw new Error(t ? `Dấu ${t.text} đặt chưa đúng chỗ` : 'Biểu thức chưa viết xong');
  }

  let tree = sum();
  if (is('=')) tree = (i++, { op: '=', a: tree, b: sum() });
  if (i < tokens.length) throw new Error(is('=') ? 'Chỉ dùng một dấu =' : `Thừa dấu ${tokens[i].text}`);
  return tree;
}

export function toTex(t) {
  const wrap = (s) => `\\left(${s}\\right)`;
  const loose = (n) => ['+', '-', 'neg'].includes(n.op);
  const tight = (n) => {
    const s = toTex(n);
    return loose(n) || s.startsWith('-') ? wrap(s) : s;
  };
  switch (t.op) {
    case 'num': return t.text.replace(/[.,]/, '{,}');
    case 'name': return t.text === 'pi' ? '\\pi ' : t.text;
    case 'neg': return `-${tight(t.a)}`;
    case 'fn':
      if (t.name === 'sqrt') return `\\sqrt{${toTex(t.a)}}`;
      if (t.name === 'abs') return `\\left|${toTex(t.a)}\\right|`;
      return `\\${t.name}${wrap(toTex(t.a))}`;
    case '^': return `${t.a.op === 'name' || t.a.op === 'num' ? toTex(t.a) : wrap(toTex(t.a))}^{${toTex(t.b)}}`;
    case '/': return `\\frac{${toTex(t.a)}}{${toTex(t.b)}}`;
    case '*': {
      const b = tight(t.b);
      return `${t.a.op === 'neg' ? toTex(t.a) : tight(t.a)}${/^(\d|\{|\\frac)/.test(b) ? ' \\cdot ' : ' '}${b}`;
    }
    case '-': return `${toTex(t.a)}-${tight(t.b)}`;
    case '+': return `${toTex(t.a)}+${tight(t.b)}`;
    default: return `${toTex(t.a)}=${toTex(t.b)}`;
  }
}

// A result this small next to its inputs is rounding noise, e.g. sin(pi) or sin(x)^2 + cos(x)^2 - 1.
const settle = (v, size) => (Math.abs(v) <= 1e-13 * size ? 0 : v);

function value(t, vars) {
  if (t.op === 'num') return Number(t.text.replace(',', '.'));
  if (t.op === 'name') return t.text === 'pi' ? Math.PI : t.text === 'e' ? Math.E : vars[t.text];
  const a = value(t.a, vars);
  if (t.op === 'neg') return -a;
  if (t.op === 'fn') {
    const trig = (f) => settle(f(a), Math.max(1, Math.abs(a)));
    if (t.name === 'tan') return trig(Math.sin) / trig(Math.cos);
    return t.name === 'sin' || t.name === 'cos' ? trig(FUNCTIONS[t.name]) : FUNCTIONS[t.name](a);
  }
  const b = value(t.b, vars);
  switch (t.op) {
    case '*': return a * b;
    case '/': return a / b;
    case '^': return a ** b;
    case '+': return settle(a + b, Math.abs(a) + Math.abs(b));
    default: return settle(a - b, Math.abs(a) + Math.abs(b)); // "-", and "=" as left minus right
  }
}

function names(t, found = new Set()) {
  if (t.op === 'name' && t.text !== 'pi' && t.text !== 'e') found.add(t.text);
  if (t.a) names(t.a, found);
  if (t.b) names(t.b, found);
  return found;
}

// Far points serve only expressions undefined near 0, such as sqrt(x-20). Near ones lose less precision.
const NEAR = [0.37, 1.31, 2.23, 3.71, -0.61, -1.47, -2.83, 3.19, 0.83, -3.07];
const FAR = [26.7, 48.9, 104.3, 17.1, -31.3, -63.7, -118.9];
const sample = (i, j) => (i < NEAR.length ? NEAR[(i + 3 * j) % NEAR.length] : FAR[(i + j) % FAR.length]) * (1 + 0.07 * j);
const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b));

/**
 * Same value at every sample point, and defined at the same points. Equations match up to a nonzero constant factor.
 * positive: every variable is above 0, so sqrt(ab) equals sqrt(a)sqrt(b).
 */
export function equivalent(p, q, positive = false) {
  if ((p.op === '=') !== (q.op === '=')) return false;
  const vars = [...names(q, names(p))].sort();
  const enough = vars.length ? 3 : 1;
  const count = vars.length ? NEAR.length + FAR.length : 1;
  let shared = 0;
  let factor = null;
  for (let i = 0; i < count && (i < NEAR.length || shared < enough); i++) {
    const at = Object.fromEntries(vars.map((v, j) => [v, positive ? Math.abs(sample(i, j)) : sample(i, j)]));
    const a = value(p, at);
    const b = value(q, at);
    if (Number.isFinite(a) !== Number.isFinite(b)) return false;
    if (!Number.isFinite(a)) continue;
    if (p.op !== '=') {
      if (!close(a, b)) return false;
    } else {
      if ((a === 0) !== (b === 0)) return false;
      if (a === 0) continue;
      factor ??= a / b;
      if (!close(a / b, factor)) return false;
    }
    shared++;
  }
  return shared >= enough;
}
