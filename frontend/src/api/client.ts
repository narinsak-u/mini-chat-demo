/**
 * Base HTTP client for all API calls.
 * - Automatically attaches JWT Bearer token from localStorage
 * - Parses JSON responses
 * - Throws on non-2xx with the server's error message
 */

const BASE_URL = import.meta.env.VITE_API_URL || '';

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('accessToken');
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || 'Request failed');
  }
  return res.json();
}
