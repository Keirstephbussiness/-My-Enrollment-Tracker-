/* Keir Enrollment Tracker — service worker
   App-shell caching for offline use. Bump CACHE on any asset change. */
const CACHE = 'keir-tracker-v2';

// Local app shell (same-origin). CDN libs are cached lazily on first fetch.
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './enhancements.css',
  './enroll.js',
  './manifest.json',
  './exam.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      // Cache individually so one missing file doesn't abort the whole install.
      .then(cache => Promise.allSettled(SHELL.map(url => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Network-first: always try the live file so edits show immediately;
  // fall back to cache only when offline. Refresh the cache on every hit.
  event.respondWith(
    fetch(req).then(res => {
      if (res && (res.type === 'basic' || res.type === 'cors') && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
