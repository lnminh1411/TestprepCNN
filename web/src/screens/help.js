import { h } from '../lib/dom.js';
import { rich } from '../lib/rich.js';

export const assetUrl = (slug, path) => (/^https:\/\//.test(path) ? path : `${import.meta.env.BASE_URL}tests/${slug}/${path}`);

/** The wanted parts ('hint', 'guide', 'image') of a question's help, or null when it has none of them. */
export function helpView(slug, q, parts, titles = false) {
  const text = (title, value) => value && h('div', null, titles && h('p caption font-semibold', null, title), h('div overflow-x-auto overflow-y-hidden text-base leading-6', { 'data-fit': '', html: rich(value) }));
  const left = [parts.includes('hint') && text('Gợi ý', q.hint), parts.includes('guide') && text('Cách giải', q.guide)].filter(Boolean);
  const image = parts.includes('image') && q.example_image && h('figure shrink-0 sm:max-w-[45%]', null,
    titles && h('figcaption caption font-semibold', null, 'Hình minh họa'),
    h('img mt-1 max-h-60 max-w-full rounded-lg object-contain', { src: assetUrl(slug, q.example_image), alt: q.example_alt }));
  if (!left.length && !image) return null;
  return h('div mt-1 flex flex-col gap-3 sm:flex-row sm:gap-6', null, left.length > 0 && h('div flex min-w-0 grow flex-col gap-3', null, left), image);
}
