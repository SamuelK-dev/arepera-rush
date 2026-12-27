const CACHE_NAME = 'arepera-rush-cache-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './src/game.js',
  './src/data.js',
  './src/audio.js',
  './src/storage.js',
  './src/renderers.js',
  './src/daily.js',
  './src/leaderboard.js',
  './src/monetization.js',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/hero-arepas.webp',
  './assets/bg-clasica.webp',
  './assets/budare.webp',
  './assets/arepa-raw.webp',
  './assets/arepa-dorada.webp',
  './assets/arepa-burned.webp',
  './assets/arepa-abierta.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Imágenes/assets estáticos: Cache-First (ultra rápido en móvil y offline)
  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // HTML, CSS, JS: Network-First con fallback a caché para recibir updates rápido y jugar sin señal
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
