import { mountRecorder } from './_recorder.js';

export const mount = (root, q, ctx) => mountRecorder(root, q, ctx, { video: true, maxSeconds: 30 });
