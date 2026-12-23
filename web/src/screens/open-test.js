import loaders from 'virtual:loaders';
import { start } from './start.js';
import { play } from './play.js';
import { result } from './result.js';

export async function openTest(root, slug, screen) {
  const { default: test } = await loaders[slug]();
  root.dataset.title = `${test.subject ? `${test.subject}, ` : ''}${test.title} | Ôn thi CNN`;
  return ({ play, result }[screen] ?? start)(root, test);
}
