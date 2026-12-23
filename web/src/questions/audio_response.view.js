import { mountRecorder } from './_recorder.js';

export const mount = (root, q, ctx) => mountRecorder(root, q, ctx, { video: false, maxSeconds: 60 });
