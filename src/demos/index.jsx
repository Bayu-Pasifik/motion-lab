import { lazy } from 'react';
import ids from './ids.json';

// Each group is a separate chunk, loaded only when one of its demos is opened.
const loaders = {
  basic: () => import('./basic.jsx'),
  transitions: () => import('./transitions.jsx'),
  scroll: () => import('./scroll.jsx'),
  text: () => import('./text.jsx'),
  cursor: () => import('./cursor.jsx'),
  fx: () => import('./fx.jsx'),
  webgl: () => import('./webgl.jsx'),
  cssfx: () => import('./cssfx.jsx'),
};

const groupOf = {};
for (const [group, list] of Object.entries(ids)) for (const id of list) groupOf[id] = group;

const cache = {};
export const hasDemo = (id) => id in groupOf;
export const demoFor = (id) => {
  if (!hasDemo(id)) return undefined;
  cache[id] ??= lazy(() => loaders[groupOf[id]]().then((m) => ({ default: m.default[id] })));
  return cache[id];
};
