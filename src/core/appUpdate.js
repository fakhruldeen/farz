/**
 * Extract the build version from `<meta name="farz-app-version" content="...">`.
 */
export function extractAppVersionFromHtml(html) {
  if (typeof html !== 'string') return '';
  const m = html.match(/<meta\s+name=["']farz-app-version["']\s+content=["']([^"']+)["']/i)
    || html.match(/<meta\s+content=["']([^"']+)["']\s+name=["']farz-app-version["']/i);
  return m ? m[1].trim() : '';
}

/**
 * Determine whether a remote version represents a different build than the local version.
 */
export function isVersionDifferent(localVersion, remoteVersion) {
  const local = String(localVersion || '').trim();
  const remote = String(remoteVersion || '').trim();
  if (!local || !remote) return false;
  if (local === 'dev' || local === '__FARZ_APP_VERSION__') return false;
  if (remote === '__FARZ_APP_VERSION__') return false;
  return local !== remote;
}

/**
 * Fetch the remote HTML entrypoint bypassing HTTP cache and return its farz-app-version.
 */
export async function fetchRemoteAppVersion(entryUrl = './index.html') {
  if (typeof globalThis.fetch !== 'function') return '';
  const sep = entryUrl.includes('?') ? '&' : '?';
  const url = `${entryUrl}${sep}_vercheck=${Date.now()}`;
  const res = await globalThis.fetch(url, { cache: 'no-store' });
  if (!res.ok) return '';
  const html = await res.text();
  return extractAppVersionFromHtml(html);
}

/**
 * Clear Service Worker caches and reload so the newest version loads cleanly.
 */
export async function applyLocalAppUpdate() {
  try {
    if (typeof globalThis.caches !== 'undefined') {
      const keys = await globalThis.caches.keys();
      await Promise.all(keys.map((k) => globalThis.caches.delete(k)));
    }
    if (typeof globalThis.navigator !== 'undefined' && globalThis.navigator.serviceWorker) {
      const regs = await globalThis.navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => {})));
    }
  } catch {
    // Ignore SW/Cache errors and proceed with reload
  }
  if (typeof globalThis.window !== 'undefined' && globalThis.window.location) {
    globalThis.window.location.reload();
  }
}
