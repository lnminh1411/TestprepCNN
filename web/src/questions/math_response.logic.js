import { equivalent, parse, toTex } from './_math.js';

/** answer = the text the student typed. Syntax: see _math.js. */
export default {
  type: 'math_response',
  kind: 'graded',
  time: 90,
  validate(q, fail) {
    const accepted = [q.answer].flat();
    if (!accepted.length || !accepted.every((a) => typeof a === 'string' && a.trim())) return fail('"answer" must be text or a list of texts, like "2x^2 + 3/4"');
    if (q.equivalent !== undefined && typeof q.equivalent !== 'boolean') fail('"equivalent" must be true or false');
    if (q.positive !== undefined && typeof q.positive !== 'boolean') fail('"positive" must be true or false');
    for (const a of accepted) {
      try {
        const tree = parse(a);
        if (q.equivalent !== false && !equivalent(tree, tree, q.positive)) fail(`"answer" ${a} has no value to compare. Set equivalent = false`);
      } catch (e) {
        fail(`"answer" ${a} cannot be read: ${e.message}`);
      }
    }
  },
  grade(q, answer) {
    if (typeof answer !== 'string') return 0;
    let tree;
    try {
      tree = parse(answer);
    } catch {
      return 0;
    }
    // equivalent = false wants the same written form. Spaces, "2*x" or "2x", and spare brackets do not matter.
    return [q.answer].flat().map(parse).some((right) => toTex(right) === toTex(tree) || (q.equivalent !== false && equivalent(right, tree, q.positive))) ? 1 : 0;
  },
};
