// SMART KAAM - Progressive Web App Service Worker (Section 20)
// Network-First with Cache Fallback for offline construction site resilience

const CACHE_NAME = 'smart-kaam-v3';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // CRITICAL FIX: Only GET requests are supported by Cache.put
  // Ignore chrome-extension, non-HTTP, and non-GET requests (POST, PUT, DELETE, OPTIONS)
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
    return;
  }

  // Bypass Firebase Auth, Firestore streams, and external APIs from SW caching
  const url = event.request.url;
  if (
    url.includes('identitytoolkit.googleapis.com') ||
    url.includes('securetoken.googleapis.com') ||
    url.includes('firestore.googleapis.com') ||
    url.includes('firebaseinstallations.googleapis.com') ||
    url.includes('apis.google.com')
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // Only cache successful GET responses
        if (event.request.method === 'GET' && networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache).catch(() => {
              // Silently handle any caching edge cases
            });
          }).catch(() => {});
        }
        return networkResponse;
      })
      .catch(() => {
        // Fallback to offline cached version
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
          return new Response('Offline - No cached version available', {
            status: 503,
            statusText: 'Service Unavailable'
          });
        });
      })
  );
});
