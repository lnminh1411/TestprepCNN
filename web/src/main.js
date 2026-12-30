import './styles.css';
import { h } from './lib/dom.js';
import { leave } from './lib/motion.js';
import { initTheme } from './lib/theme.js';
import { home } from './screens/home.js';
import { outdated } from './lib/outdated.js';

initTheme();
const app = document.getElementById('app');
let cleanup = null;
let turn = 0;

/** #/ | #/live[/<test room>][/play] | #/t/<slug> | #/t/<slug>/play | #/t/<slug>/result */
async function route() {
  const mine = ++turn;
  cleanup?.();
  cleanup = null;
  const gone = leave(app.firstElementChild);
  const [area, slug, screen] = location.hash.replace(/^#\/?/, '').split('/');
  const root = document.createElement('div');
  root.className = 'fade flex min-h-dvh flex-col';
  let done = null;
  if (slug || area === 'live') {
    try {
      if (area === 'live') {
        const { openLive } = await import('./live/open.js');
        if (mine !== turn) return;
        done = await openLive(root, [slug, screen]);
      } else {
        const { openTest } = await import('./screens/open-test.js');
        if (mine !== turn) return;
        done = await openTest(root, slug, screen);
      }
    } catch (e) {
      console.error(e);
      if (await outdated()) return location.reload();
      if (mine !== turn) return;
      root.append(h('main m-auto p-6 text-center', null, h('h1', null, 'Không mở được đề này'), h('p my-4', null, 'Kiểm tra mạng rồi tải lại trang.'),
        h('div flex justify-center gap-2', null, h('button btn btn-accent', { type: 'button', onclick: () => location.reload() }, 'Tải lại'), h('a btn', { href: '#/' }, 'Về trang chủ'))));
    }
  } else done = home(root);
  await gone;
  if (mine !== turn) return done?.();
  cleanup = done;
  document.title = root.dataset.title ?? 'Ôn thi CNN'; // only here: a slower page that was left must not set it
  app.replaceChildren(root);
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();
