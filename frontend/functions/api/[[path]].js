// Cloudflare Pages Function: forwards /api/* to the Flask backend, so the
// static frontend and the API share one origin (no CORS, no hardcoded URLs).
// Set BACKEND_URL in the Pages project (e.g. https://she-wise-api.onrender.com).
export async function onRequest({ request, env }) {
  if (!env.BACKEND_URL) {
    return new Response(JSON.stringify({ error: 'BACKEND_URL is not configured' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  const url = new URL(request.url);
  const target = env.BACKEND_URL.replace(/\/$/, '') + url.pathname + url.search;
  const init = {
    method: request.method,
    headers: request.headers,
    body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.arrayBuffer(),
    redirect: 'manual',
  };
  try {
    return await fetch(target, init);
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Backend unreachable. It may be waking up; try again in a minute.' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
