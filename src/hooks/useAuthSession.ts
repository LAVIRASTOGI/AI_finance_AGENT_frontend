import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { defaultNativeApiUrl, defaultWebApiUrl } from '../constants/config';
import { createApi } from '../services/api';
import { clearNativeToken, readNativeToken, readServer, saveNativeToken, saveServer } from '../services/sessionStorage';
import type { Credentials, Session } from '../types/auth';
import { isStaleSavedUrl, normalizeUrl } from '../utils/apiUrl';
import { ApiError } from '../utils/errors';

const web = Platform.OS === 'web';
const configuredUrl = web ? defaultWebApiUrl : defaultNativeApiUrl;
type Screen = 'opening' | 'auth' | 'preview' | 'account';

/** Config default, unless the phone saved a still-valid custom address. */
function resolveServer(saved: string | null) {
  console.log('resolveServer', saved, configuredUrl);
  const configured = normalizeUrl(configuredUrl);
  if (!saved || isStaleSavedUrl(saved, configured)) return configured;
  return normalizeUrl(saved);
}

function initialUrl() {
  try { return normalizeUrl(configuredUrl); }
  catch { return configuredUrl; }
}

export function useAuthSession() {
  const [screen, setScreen] = useState<Screen>('opening');
  const [url, setUrl] = useState(initialUrl);
  const [session, setSession] = useState<Session | null>(null);
  const activeSession = useRef<Session | null>(null);
  const [message, setMessage] = useState('');

  const api = useMemo(() => session ? createApi(session.url, {
    web, token: session.token, onUnauthorized: () => {
      if (activeSession.current !== session) return;
      activeSession.current = null;
      if (!web) void clearNativeToken().catch(() => undefined);
      setSession(null);
      setMessage('Your session has expired. Sign in again to continue.');
      setScreen('auth');
    },
  }) : null, [session]);

  useEffect(() => {
    let alive = true;
    async function restore() {
      try {
        const saved = await readServer();
        const server = resolveServer(saved);
        if (saved && saved !== server) await saveServer(server);
        if (alive) setUrl(server);
        const token = web ? undefined : await readNativeToken(server);
        if (!web && !token) return;
        const account = await createApi(server, { web, token }).me();
        if (!alive) return;
        const restored = { account, url: server, token };
        activeSession.current = restored;
        setSession(restored);
        setScreen('account');
      } catch (cause) {
        if (cause instanceof ApiError && cause.status === 401 && !web) {
          await clearNativeToken().catch(() => undefined);
        }
      } finally {
        if (alive) setScreen(current => current === 'opening' ? 'auth' : current);
      }
    }
    void restore();
    return () => { alive = false; };
  }, []);

  async function authenticate(credentials: Credentials) {
    const server = normalizeUrl(credentials.server);
    const client = createApi(server, { web });
    const result = credentials.name === undefined
      ? await client.login(credentials.email, credentials.password)
      : await client.register(credentials.name, credentials.email, credentials.password);
    const authenticated = { account: result.user, url: server, token: result.token };
    if (!web && !authenticated.token) throw new Error('The backend did not return a mobile session.');
    try {
      if (web) authenticated.account = await client.me();
      else if (authenticated.token) await saveNativeToken(server, authenticated.token);
      await saveServer(server);
    } catch (cause) {
      await createApi(server, { web, token: result.token }).logout().catch(() => undefined);
      if (!web) await clearNativeToken().catch(() => undefined);
      if (web && cause instanceof ApiError && cause.status === 401) throw new Error('Open the web app and API on the same site so the browser can save your session.');
      throw new Error('Your session could not be saved. Sign in to try again.');
    }
    activeSession.current = authenticated;
    setUrl(server);
    setMessage('');
    setSession(authenticated);
    setScreen('account');
  }

  async function exit() {
    if (api) {
      await api.logout();
      if (!web) await clearNativeToken().catch(() => undefined);
    }
    activeSession.current = null;
    setSession(null);
    setMessage('');
    setScreen('auth');
  }

  return { screen, url, message, api, account: session?.account ?? null, authenticate, exit, showPreview: () => setScreen('preview') };
}
