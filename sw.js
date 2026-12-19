// Service worker: ưu tiên mạng (luôn nhận bản mới nhất), có bản lưu để mở khi mất mạng. Không bao giờ lưu /api/.
const C = 'vai-v3';
const A = ['/', '/manifest.webmanifest', '/icon-192.png.PNG', '/icon-512.png.PNG', '/apple-touch-icon.png.PNG'];
self.addEventListener('install', e => {
  // Từng tệp riêng: một tệp lỗi (404) không làm hỏng việc cài đặt
  e.waitUntil(caches.open(C).then(c => Promise.all(A.map(u => c.add(u).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { if (r.status === 200) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request).then(m => m || caches.match('/')))
  );
});
