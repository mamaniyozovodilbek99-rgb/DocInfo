// ShifoTop PWA: never serve a stale application shell.
// All navigations and same-origin assets use the network so a previous
// deployment cannot reappear from the service worker's Cache Storage.
const LEGACY_CACHE_PREFIX = 'shifotop-';

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names.filter(name => name.startsWith(LEGACY_CACHE_PREFIX))
        .map(name => caches.delete(name))
    );
    await self.clients.claim();
  })());
});

// No fetch interception: the browser uses HTTP caching rules and the
// current deployment. This intentionally gives up offline page fallback
// rather than displaying an outdated medical application.
