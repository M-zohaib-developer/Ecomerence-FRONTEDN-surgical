import { clearApiCache } from './api';
import { compressFormDataImages } from './imageCompress';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  const token = localStorage.getItem('auth-token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  // Admin edits change storefront data: drop the storefront's memory cache
  if (options.method && options.method !== 'GET') clearApiCache();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...options.headers as Record<string, string> },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(body.message || res.statusText);
  }
  return res.json();
}

async function jsonRequest<T>(path: string, method: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function formRequest<T>(path: string, method: string, formData: FormData): Promise<T> {
  // Resize/compress images in the browser first: faster uploads, lighter pages
  return request<T>(path, { method, body: await compressFormDataImages(formData) });
}

export const adminApi = {
  get: <T>(path: string) => request<T>(`/admin${path}`),
  post: <T>(path: string, body?: unknown) => jsonRequest<T>(`/admin${path}`, 'POST', body),
  put: <T>(path: string, body?: unknown) => jsonRequest<T>(`/admin${path}`, 'PUT', body),
  del: <T>(path: string) => request<T>(`/admin${path}`, { method: 'DELETE' }),
  upload: <T>(path: string, formData: FormData, method = 'POST') =>
    formRequest<T>(`/admin${path}`, method, formData),
};

export { API_BASE };
