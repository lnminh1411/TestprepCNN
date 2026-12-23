import { TYPES } from '../questions/types.js';

/**
 * Checks a parsed test.toml and flattens containers. Pure: used by the Vite build, the API and the checker script.
 * hasAsset(path) says if a media file exists in the test folder.
 * Returns { test, errors }. A flat question has `kind`, `time`, and for container children `passage` or `clip` plus `group`.
 */
export function normalizeTest(raw, slug, hasAsset = () => true) {
  const errors = [];
  const questions = [];
  const seen = new Set();
  const list = (v) => (Array.isArray(v) ? v : []);
  const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  for (const s of strings(raw)) {
    if (/[\x00-\x09\x0b-\x1f]/.test(s)) errors.push(`${slug}: broken backslash in "${s.slice(0, 60)}". Write \\\\ for each LaTeX backslash, or use a '...' string`);
  }
  if (!raw.title) errors.push(`${slug}: missing "title"`);
  if (!raw.section) errors.push(`${slug}: missing "section"`);
  if (!Array.isArray(raw.questions) || !raw.questions.length) errors.push(`${slug}: needs at least one [[questions]]`);

  const HELP = ['hint', 'guide', 'example_image', 'example_alt'];

  const add = (q, id, extra = {}) => {
    const fail = (msg) => errors.push(`${slug} > question "${id}" (${q.type ?? 'no type'}): ${msg}`);
    const asset = (path, field = 'media') => {
      if (typeof path !== 'string' || !path) fail(`"${field}" must be a file name`);
      else if (!/^https:\/\//.test(path) && !hasAsset(path)) fail(`"${field}" file not found: ${path}`);
    };
    if (!/^[\w.-]{1,64}$/.test(id)) fail('"id" may only use letters, digits, - _ . and at most 64 characters');
    if (seen.has(id)) fail('"id" is used twice');
    seen.add(id);
    const type = TYPES[q.type];
    if (!type) return fail(`unknown "type". Known: ${Object.keys(TYPES).join(', ')}, passage, interactive_video`);
    if (type.kind !== 'content' && !q.prompt) fail('missing "prompt"');
    if (q.calc !== undefined && (typeof q.calc !== 'boolean' || type.kind !== 'graded')) fail('"calc" must be true or false, on a graded question');
    if (q.time !== undefined && !(Number(q.time) > 0)) fail('"time" must be seconds above 0');
    for (const field of ['image', 'audio', 'video']) if (q[field] !== undefined) asset(q[field], field);
    for (const field of ['hint', 'guide', 'example_alt']) if (q[field] !== undefined && !(typeof q[field] === 'string' && q[field].trim())) fail(`"${field}" must be a text`);
    if (q.explanation !== undefined) fail('"explanation" is now called "guide"');
    if (q.example_image !== undefined) {
      asset(q.example_image, 'example_image');
      if (!q.example_alt) fail('"example_image" needs "example_alt", a text that says what the image shows');
    }
    if (type.kind === 'content') for (const field of HELP) if (q[field] !== undefined) fail(`a slide cannot have "${field}"`);
    if (q.pinned && type.kind === 'content') fail('"pinned" goes on the question after the slide, the slide moves with it');
    if (q.pinned !== undefined && extra.group) fail('"pinned" goes on the passage or video, not on a question inside it');
    try {
      type.validate(q, fail, asset);
    } catch (e) {
      fail(`cannot be checked: ${e.message}`);
    }
    questions.push({ ...q, id, kind: type.kind, time: q.time ?? type.time ?? 30, ...extra });
  };

  list(raw.questions).forEach((q, i) => {
    const id = String(q.id ?? '');
    if (!id) return errors.push(`${slug} > question ${i + 1}: missing "id"`);
    const bad = (msg) => errors.push(`${slug} > question "${id}" (${q.type}): ${msg}`);
    if (q.pinned !== undefined && typeof q.pinned !== 'boolean') bad('"pinned" must be true or false');
    const group = { group: id, pinned: q.pinned };
    if (Array.isArray(q.questions)) for (const field of HELP) if (q[field] !== undefined) bad(`"${field}" goes on the questions inside, not on the ${q.type}`);
    if (q.type === 'passage') {
      if (!q.text) bad('missing "text"');
      if (q.image && !hasAsset(q.image)) bad(`"image" file not found: ${q.image}`);
      if (!list(q.questions).length) bad('needs [[questions.questions]]');
      const passage = { title: q.title ?? '', text: q.text ?? '', image: q.image ?? null };
      list(q.questions).forEach((c, j) => add(c, `${id}.${c.id ?? j + 1}`, { ...group, passage }));
    } else if (q.type === 'interactive_video') {
      if (!q.video === !q.youtube) bad('needs exactly one of "video" (file) or "youtube" (video id)');
      if (q.youtube && !/^[\w-]{11}$/.test(q.youtube)) bad('"youtube" must be the 11-character video id, not a link');
      if (q.video && !hasAsset(q.video)) bad(`"video" file not found: ${q.video}`);
      if (!list(q.questions).length) bad('needs [[questions.questions]], each with "at" in seconds');
      let start = 0;
      list(q.questions).forEach((c, j) => {
        if (!(c.at > start)) bad(`child ${j + 1}: "at" must be above ${start} seconds`);
        add(c, `${id}.${c.id ?? j + 1}`, { ...group, clip: { video: q.video ?? null, youtube: q.youtube ?? null, start, end: c.at } });
        start = c.at;
      });
    } else add(q, id);
  });
  return { test: { slug, title: raw.title, section: raw.section, subject: raw.subject ?? null, description: raw.description ?? '', questions }, errors };
}
