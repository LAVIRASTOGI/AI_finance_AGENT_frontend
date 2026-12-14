function isLoopback(hostname: string) {
  return ['localhost', '127.0.0.1', '[::1]', '10.0.2.2'].includes(hostname);
}

function isPrivateHost(hostname: string) {
  if (isLoopback(hostname)) return true;
  if (hostname.endsWith('.local')) return true;
  const parts = hostname.split('.').map(Number);
  if (parts.length !== 4 || parts.some(part => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b] = parts;
  return a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
}

/** True for old local-dev URLs that should not override a remote config default */
export function isLocalDevUrl(value: string) {
  try {
    return isLoopback(new URL(value).hostname);
  } catch {
    return false;
  }
}

/** Saved addresses that must not override the current config default. */
export function isStaleSavedUrl(saved: string, configured: string) {
  try {
    const previous = new URL(saved);
    const current = new URL(configured);
    if (isLocalDevUrl(saved) && !isLocalDevUrl(configured)) return true;
    return previous.hostname.endsWith('.trycloudflare.com') && previous.origin !== current.origin;
  } catch {
    return true;
  }
}

export function normalizeUrl(value: string) {
  console.log('normalizeUrl', value);
  let url: URL;
  try { url = new URL(value.trim()); }
  catch { throw new Error('Enter a valid API address, such as http://192.168.1.10:5000/api.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('Enter an HTTP or HTTPS API URL without credentials, query parameters, or a fragment.');
  }
  if (url.protocol === 'http:' && !isPrivateHost(url.hostname)) {
    throw new Error('Use HTTPS for a public backend, or your PC LAN IP for Expo Go (e.g. http://192.168.x.x:5000/api).');
  }
  const path = url.pathname.replace(/\/+$/, '');
  url.pathname = path.endsWith('/api') ? path : `${path}/api`;
  return url.toString();
}
