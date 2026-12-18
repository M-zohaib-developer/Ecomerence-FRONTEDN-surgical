const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

import { getDeviceId } from './device';

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-device-id': getDeviceId(),
  };
  const token = localStorage.getItem('auth-token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...options.headers as Record<string, string> },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw Object.assign(new Error(body.message || res.statusText), { status: res.status });
  }
  return res.json();
}

/* ── In-memory GET cache for public catalogue data ──
   Many components request the same URL on one page (e.g. /content/home is used by
   ~12 home sections). Share one in-flight request per URL and keep the result for
   a short time so each page load hits the network once per URL. */
const CACHEABLE = /^\/(products|categories|collections|content|store-settings|homepage-sections)(\/|\?|$)/;
const TTL_MS = 60_000;
const cache = new Map<string, { at: number; promise: Promise<unknown> }>();

export function clearApiCache() { cache.clear(); }

function cachedGet<T>(path: string): Promise<T> {
  if (!CACHEABLE.test(path)) return request<T>(path);
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise as Promise<T>;
  const promise = request<T>(path).catch((err) => { cache.delete(path); throw err; });
  cache.set(path, { at: Date.now(), promise });
  return promise;
}

const mutate = <T>(p: Promise<T>) => p.finally(clearApiCache);

export const api = {
  get: <T>(path: string) => cachedGet<T>(path),
  post: <T>(path: string, body?: unknown) =>
    mutate(request<T>(path, { method: 'POST', body: JSON.stringify(body) })),
  put: <T>(path: string, body?: unknown) =>
    mutate(request<T>(path, { method: 'PUT', body: JSON.stringify(body) })),
  delete: <T>(path: string) => mutate(request<T>(path, { method: 'DELETE' })),
};

export { API_BASE };
