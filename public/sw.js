// Verkko ensin, välimuisti varalla: uusi versio näkyy heti, ja peli toimii myös ilman verkkoa
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.delete('glow-v1').then(() => self.clients.claim()))); // vanhan Glow’n välimuisti pois
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open('glow-2').then((c) => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
