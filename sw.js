// Service worker sederhana: membuat aplikasi bisa dipasang di layar utama
// dan tetap terbuka (tampilan saja) saat sinyal hilang.
// Strategi "jaringan dulu": selalu ambil versi terbaru dari GitHub Pages,
// cadangan dari cache hanya dipakai saat offline. Data keuangan (Apps Script)
// TIDAK pernah disimpan di cache.
const CACHE = 'mencatat-uang-v21';
const SHELL = ['./', './index.html', './css/app.css', './js/app.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // cache: 'no-cache' = selalu tanya server apakah ada versi baru (tidak memakai salinan lama
  // dari cache browser/GitHub Pages yang bisa bertahan sampai 10 menit).
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});

// Notifikasi pengingat (dikirim Cloudflare Worker setiap pagi & malam).
self.addEventListener('push', (event) => {
  let m = {};
  try { m = event.data ? event.data.json() : {}; } catch (e) { m = { title: 'Mencatat Uang', body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(m.title || 'Mencatat Uang', {
    body: m.body || '', tag: m.tag || 'mencatat-uang', renotify: true,
    icon: './icons/icon-192.png', badge: './icons/icon-192.png', data: { url: m.url || './' }
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  // Buka aplikasi dari alamat tempat ia dipasang (Cloudflare atau GitHub Pages).
  const url = self.registration.scope;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.startsWith(self.registration.scope));
    if (open) return open.focus();
    return self.clients.openWindow(url);
  }));
});
