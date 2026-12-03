/**
 * Low-level HTTP helper used by all API services.
 *
 * Auth modes:
 * - Same-site web (localhost:8081 page + localhost:5000 API) → cookies
 * - Cross-site web (page and API on different hosts) → Bearer token
 * - Native Expo Go / apps → Bearer token
 */
import { Platform } from 'react-native';
import { ApiError } from '../utils/errors';

export type RequestFields = Record<string, string | number | boolean | null>;

export type SessionOptions = { web?: boolean; token?: string; onUnauthorized?: () => void };

/**
 * Cookies are stored for a host, not a port. localhost:8081 and localhost:5000
 * are one site, so the browser can keep the HttpOnly session.
 * A different host (or http vs https) is another site and the cookie will not stick.
 */
function isCrossSiteApi(baseUrl: string) {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  try {
    const api = new URL(baseUrl);
    const page = new URL(window.location.href);
    return api.protocol !== page.protocol || api.hostname !== page.hostname;
  } catch {
    return true;
  }
}

export function createRequest(baseUrl: string, { web, token, onUnauthorized }: SessionOptions = {}) {
  const cookieSession = !!web && !token && !isCrossSiteApi(baseUrl);
  const client = cookieSession ? 'web' : 'native';

  async function send<T>(path: string, method = 'GET', fields?: RequestFields, timeout = 12000): Promise<T> {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), timeout);
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        method,
        signal: abort.signal,
        credentials: cookieSession ? 'include' : 'omit',
        redirect: 'error',
        headers: {
          Accept: 'application/json',
          ...(method !== 'GET' ? { 'X-FinAgent-Client': client } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(fields ? { 'Content-Type': 'application/json' } : {}),
        },
        body: fields ? JSON.stringify(fields) : undefined,
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || payload?.success !== true) {
        if (response.status === 401) onUnauthorized?.();
        throw new ApiError(payload?.message ?? `The API returned HTTP ${response.status}.`, response.status);
      }
      return path === '/health' ? payload : payload.data;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (method !== 'GET' && !path.startsWith('/auth/')) {
        throw new Error('The request ended before the server confirmed the result. Check your records before sending it again.');
      }
      throw new Error(abort.signal.aborted ? 'The server took too long to respond.' : 'Could not reach the backend. Check the server and API address.');
    } finally {
      clearTimeout(timer);
    }
  }

  return send;
}

export type ApiRequest = ReturnType<typeof createRequest>;
