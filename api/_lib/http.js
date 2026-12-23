const ORIGINS = ['https://lnminh1411.is-a.dev', 'https://lnminh1411.github.io', 'http://localhost:5199', 'http://127.0.0.1:5199'];

function cors(request) {
  const origin = request.headers.get('origin');
  return {
    vary: 'Origin',
    ...(ORIGINS.includes(origin) && {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
      'access-control-max-age': '86400',
    }),
  };
}

export const json = (request, status, body) =>
  Response.json(body, { status, headers: { ...cors(request), 'cache-control': 'no-store' } });

export const preflight = (request) => new Response(null, { status: 204, headers: cors(request) });
