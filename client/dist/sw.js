const CACHE_NAME = 'hifztracker-pwa-v4';
const DATA_CACHE = 'hifztracker-offline-data-v4';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.svg',
  '/icon-512.svg',
  '/assets/audio/azan.mp3',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== DATA_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.url.includes('/api/v1/')) return;

  // Never intercept cross-origin MP3 audio streams so <audio> plays Qari & Urdu translation MP3s natively without CORS failure
  if (request.url.includes('cdn.islamic.network') || request.url.endsWith('.mp3')) {
    return;
  }

  // Cache Quran & Hadith JSON APIs for instant offline text reading
  const isIslamicJsonData =
    request.url.includes('api.alquran.cloud') ||
    request.url.includes('cdn.jsdelivr.net/gh/fawazahmed0/hadith-api');

  if (isIslamicJsonData) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        try {
          const netRes = await fetch(request);
          if (netRes && netRes.status === 200) {
            cache.put(request, netRes.clone()).catch(() => {});
          }
          return netRes;
        } catch {
          const cached = await cache.match(request);
          return cached || Response.error();
        }
      })
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match('/index.html')))
  );
});
