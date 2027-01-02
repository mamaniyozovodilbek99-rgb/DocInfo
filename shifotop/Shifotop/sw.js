const CACHE_NAME = 'shifotop-shell-v46';
const APP_SHELL = [
  './free-home.html', './manifest.json', './icon.svg',
  './assets/shifo-all-section-headers-v45.css?v=45',
  './assets/shifo-unified-v32.css?v=44', './assets/shifo-unified-v32.js?v=44',
  './assets/shifo-app-v41.js', './assets/clinic-ad-v41.webp',
  './assets/shifo-news-v41.css?v=44', './assets/shifo-news-v41.js?v=44',
  './assets/shifo-steps-v41.css?v=44', './assets/shifo-steps-v41.js?v=44',
  './assets/shifo-body-v41.css?v=46', './assets/shifo-body-v41.js?v=46',
  './assets/vendor/three-0.170.0.module.min.mjs',
  './assets/shifo-local-v41.css', './assets/shifo-local-v41.js',
  './assets/shifo-sos-v41.css?v=44', './assets/shifo-sos-v41.js?v=44', './assets/about.webp'
];
const scope = new URL(self.registration.scope);
const shellURLs = new Set(APP_SHELL.map(path => new URL(path, scope).href));
const homeURL = new URL('./free-home.html', scope).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('shifotop-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin) return;
  const isHome = url.pathname === scope.pathname || url.pathname === new URL(homeURL).pathname;
  if (request.mode === 'navigate' && isHome) {
    const network = fetch(request);
    // Refresh only the static document already in APP_SHELL, never the router or query URLs.
    if (url.href === homeURL) {
      event.waitUntil(network.then(response => {
        if (response.status !== 200 || response.redirected ||
            !/^text\/html(?:\s*;|$)/i.test(response.headers.get('Content-Type') || '') ||
            /\bprivate\b/i.test(response.headers.get('Cache-Control') || '') ||
            /\b(cookie|authorization)\b/i.test(response.headers.get('Vary') || '')) return;
        const snapshot = response.clone();
        return caches.open(CACHE_NAME).then(cache => cache.put(homeURL, snapshot));
      }).catch(() => {})); // Storage failure must not replace a successful online response.
    }
    event.respondWith(network.catch(async () => {
      const cache = await caches.open(CACHE_NAME);
      return (await cache.match(homeURL)) || new Response('ShifoTop: internetga qayta ulaning.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }));
    return;
  }
  // Cache only the public application assets. Account/API responses are excluded.
  if (!shellURLs.has(url.href)) return;
  event.respondWith(caches.open(CACHE_NAME).then(async cache => {
    const cached = await cache.match(url.href);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(url.href, response.clone());
    return response;
  }));
});
