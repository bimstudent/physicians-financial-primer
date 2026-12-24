/* Service worker — lets the primer open offline after the first visit.
   Pages: network first (always fresh when online), cached copy when offline.
   Assets: served from cache, refreshed in the background.
   Bump VERSION whenever you add/rename a page or change assets/app.css or assets/app.js. */

const VERSION = 'fp-2026-12-20-v2';

const CORE = [
  './',
  'index.html',
  '1-money-before-med-school.html',
  '2-federal-loans.html',
  '3-private-loans-credit.html',
  '4-repayment-strategy.html',
  '5-budgeting.html',
  '6-investing.html',
  '7-wellness.html',
  '404.html',
  'manifest.webmanifest',
  'assets/app.css',
  'assets/app.js',
  'assets/vendor/chart.umd.min.js',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/maskable-512.png',
  'assets/icons/apple-touch-icon.png',
  'assets/icons/favicon-32.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function cacheable(response) {
  return response && (response.ok || response.type === 'opaque') && !response.redirected;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Page navigations: network first, fall back to cache, then to the home page.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (cacheable(res) && url.origin === self.location.origin) {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true })
            .then((hit) => hit || caches.match('index.html'))
        )
    );
    return;
  }

  // Same-origin assets and Google Fonts: stale-while-revalidate.
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin === self.location.origin || isFont) {
    event.respondWith(
      caches.open(VERSION).then((cache) =>
        cache.match(req, { ignoreSearch: url.origin === self.location.origin }).then((hit) => {
          const network = fetch(req)
            .then((res) => {
              if (cacheable(res)) cache.put(req, res.clone());
              return res;
            })
            .catch(() => hit || Response.error());
          return hit || network;
        })
      )
    );
  }
});
