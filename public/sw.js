// VIVORA V7.0 safe service worker:
// NEVER caches /api/, authentication, health/wellness, loyalty, bookings, orders, or payment endpoints.
const CACHE_NAME = 'vivora-static-v7';
const STATIC_ASSETS = ['/offline.html', '/manifest.json', '/icon.svg', '/favicon.svg', '/pwa-192x192.png'];

const NEVER_CACHE_PATTERNS = [
  '/api/',
  'auth',
  'login',
  'logout',
  'session',
  'care',
  'wellness',
  'health',
  'skin-journal',
  'mylife',
  'loyalty',
  'payment',
  'payos',
  'checkout',
  'order',
  'booking',
  'appointment',
  'admin',
  'demo',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }
  const lowerPath = url.pathname.toLowerCase();
  if (NEVER_CACHE_PATTERNS.some((segment) => lowerPath.includes(segment))) {
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request).then((cached) => cached || caches.match('/offline.html'))
    )
  );
});
