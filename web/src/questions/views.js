const modules = import.meta.glob('./*.view.js', { eager: true });
export const VIEWS = Object.fromEntries(Object.entries(modules).map(([path, m]) => [path.slice(2, -8), m.mount]));
