const CACHE = 'quit-smoking-v2';
const ASSETS = [
  '/__openclaw__/canvas/quit-smoking-dashboard.html',
  '/__openclaw__/canvas/manifest.json',
  '/__openclaw__/canvas/icon-192.png',
  '/__openclaw__/canvas/icon-512.png',
  '/__openclaw__/canvas/apple-touch-icon.png'
];

// Install: cache core assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS).catch(err => {
      console.warn('[SW] Cache failed for some assets:', err);
    }))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

// Fetch: network-first, fallback to cache
self.addEventListener('fetch', e => {
  // Skip non-GET requests
  if (e.request.method !== 'GET') return;

  // Skip chrome-extension and other non-http(s) requests
  if (!e.request.url.startsWith('http')) return;

  e.respondWith(
    fetch(e.request)
      .then(res => {
        // Only cache same-origin resources
        if (res.ok && e.request.url.includes('/__openclaw__/canvas/')) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
