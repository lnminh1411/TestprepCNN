import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'smol-toml';
import { normalizeTest } from '../src/lib/test-schema.js';

/** Reads every <dir>/<slug>/test.toml plus <dir>/catalog.toml. Returns { catalog, tests, errors }. */
export function readTests(dir) {
  const errors = [];
  const tests = {};
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name, 'test.toml');
    if (!entry.isDirectory()) continue;
    if (!readdirSync(join(dir, entry.name)).includes('test.toml')) {
      errors.push(`${entry.name}: no test.toml (check the exact name, all lower case)`);
      continue;
    }
    if (!/^[a-z0-9-]+$/.test(entry.name)) errors.push(`${entry.name}: folder name may only use a-z, 0-9 and -`);
    try {
      const { test, errors: found } = normalizeTest(parse(readFileSync(file, 'utf8')), entry.name, (p) => existsSync(join(dir, entry.name, p)));
      tests[entry.name] = test;
      errors.push(...found);
    } catch (e) {
      errors.push(`${entry.name}/test.toml: ${e.message}`);
    }
  }
  const { sections = [] } = parse(readFileSync(join(dir, 'catalog.toml'), 'utf8'));
  const catalog = sections.map((s) => ({
    title: s.title,
    tests: Object.values(tests).filter((t) => t.section === s.title)
      .map((t) => ({ slug: t.slug, title: t.title, subject: t.subject, count: t.questions.filter((q) => q.kind !== 'content').length })),
    subjects: s.subjects ?? [],
    comingSoon: s.coming_soon ?? [],
    live: s.live ? { ...s.live, opens: new Date(s.live.opens).getTime() } : null,
  }));
  for (const s of sections) if (s.subjects !== undefined && !Array.isArray(s.subjects)) errors.push(`catalog.toml: "subjects" of section "${s.title}" must be a list, like ["Hóa học 12"]`);
  for (const { live } of catalog) if (live && !(live.test in tests && live.opens && live.questions === tests[live.test].questions.length)) errors.push(`catalog.toml: live game "${live.title}" needs "opens", a "test" folder that exists and its number of "questions"`);
  for (const t of Object.values(tests)) {
    const section = sections.find((s) => s.title === t.section);
    if (!section) errors.push(`${t.slug}: section "${t.section}" is not in catalog.toml`);
    else if (t.subject !== null && !section.subjects?.includes(t.subject)) errors.push(`${t.slug}: subject "${t.subject}" is not in "subjects" of section "${t.section}" in catalog.toml`);
  }
  return { catalog, tests, errors };
}
