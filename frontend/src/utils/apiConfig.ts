/**
 * Normalizes `VITE_API_URL` into consistent API and Socket.IO base URLs
 * without trailing slashes or duplicate `/api` segments.
 */
const normalizeBaseUrl = (url?: string): string =>
  (url ?? '').trim().replace(/\/+$/, '');

const rawApiUrl = normalizeBaseUrl(import.meta.env.VITE_API_URL);

if (!rawApiUrl) {
  console.warn('[Config] VITE_API_URL is not defined. Falling back to relative /api path.');
}

export const API_BASE_URL = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';

export const SOCKET_URL = rawApiUrl
  ? rawApiUrl.replace(/\/api$/, '')
  : '';
