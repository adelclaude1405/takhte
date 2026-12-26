// Service Worker تختهٔ هوشمند: صفحه و فونت‌ها را نگه می‌دارد تا بدون اینترنت هم باز شود.
// هر بار با اینترنت، نسخهٔ تازه در پس‌زمینه گرفته می‌شود و دفعهٔ بعد نمایش داده می‌شود.
const CACHE = 'takhte-v11';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // اول از حافظه، هم‌زمان به‌روزرسانی از اینترنت
    e.respondWith(caches.open(CACHE).then(async c => {
      const key = req.mode === 'navigate' ? './index.html' : req;
      const hit = await c.match(key, { ignoreSearch: true });
      const net = fetch(req).then(r => { if (r && r.ok) c.put(key, r.clone()); return r; }).catch(() => null);
      return hit || (await net) || new Response('آفلاین', { status: 503 });
    }));
  } else if (url.hostname === 'cdn.jsdelivr.net') {
    // فونت وزیرمتن
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      try { const r = await fetch(req); if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; } catch (_) { return new Response('', { status: 504 }); }
    }));
  }
});
