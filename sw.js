// Offline cache for Set Builder. Bump VERSION on every release (keep in step with APP_VERSION in app.js).
// Each version has its own cache, filled in one go at install, so the app never mixes old and new files.
const VERSION = 'sb-0.06.2';
const FILES = ['./', './index.html', './style.css', './app.js', './lib.js', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', (e) => {
  // cache: 'reload' skips the browser's HTTP cache (GitHub Pages keeps files for 10 minutes),
  // so a new version is never filled with old files.
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => Promise.all(FILES.map((f) => fetch(new Request(f, { cache: 'reload' })).then((r) => {
        if (!r.ok) throw new Error(f + ' ' + r.status);
        return c.put(f, r);
      }))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Serve this version's files from its cache (instant, works with no Wi-Fi). New versions arrive as a new sw.js.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok) cache.put(e.request, r.clone());
      return r;
    })
  );
});
