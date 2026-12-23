import { getSettings, onSettings } from './store.js';
const dark = matchMedia('(prefers-color-scheme: dark)');
function apply() {
  const { theme } = getSettings();
  document.documentElement.dataset.theme = theme === 'system' ? (dark.matches ? 'dark' : 'light') : theme;
}
export function initTheme() {
  apply();
  dark.addEventListener('change', apply);
  onSettings(apply);
}
