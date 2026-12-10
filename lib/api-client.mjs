import { resolveTargets } from './targets.mjs';

// Only these public GET routes are used. Redirects are returned as observations,
// never followed to another origin. There are no retries or mutation methods.
export function apiUrl(route, env = process.env) {
  const { api } = resolveTargets(env);
  const url = new URL(route, `${api}/`);
  if (url.origin !== api || url.username || url.password || url.hash || !/^\/(?:products(?:\/search|\/[1-9]\d*)?|brands|categories)$/.test(url.pathname)) throw new Error(`Disallowed API route: ${route}`);
  return url.href;
}

export async function getApi(route, { fetchImpl = fetch, env = process.env, observe = () => {} } = {}) {
  const url = apiUrl(route, env);
  const started = new Date();
  const observation = { request: { method: 'GET', url, headers: { Accept: 'application/json' } }, started_at: started.toISOString() };
  try {
    const response = await fetchImpl(url, { method: 'GET', headers: observation.request.headers, redirect: 'manual', signal: AbortSignal.timeout(20_000) });
    observation.status = response.status;
    observation.headers = Object.fromEntries(['content-type', 'date', 'etag', 'location'].map((h) => [h, response.headers.get(h)]));
    observation.body = await response.text();
  } catch (error) {
    observation.error = { name: error.name, message: error.message, code: error.cause?.code ?? null };
    throw new Error(`BLOCKED: API transport: ${error.message}`, { cause: error });
  } finally {
    observation.ended_at = new Date().toISOString();
    await observe(observation);
  }
  return observation;
}
