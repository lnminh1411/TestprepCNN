import { json } from './http.js';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Wraps a POST handler: size limit, JSON, browser id check, and a plain 500 when something throws. */
export const handler = (run) => async (request) => {
  const fail = (status, error) => json(request, status, { error });
  try {
    const text = await request.text();
    if (Buffer.byteLength(text) > 4096) return fail(413, 'too_large');
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return fail(400, 'invalid');
    }
    if (typeof body?.browser !== 'string' || !UUID.test(body.browser)) return fail(400, 'invalid');
    return await run(body, { fail, ok: (data) => json(request, 200, data) });
  } catch (e) {
    console.error(e);
    return fail(500, 'server');
  }
};
