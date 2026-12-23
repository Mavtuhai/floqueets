const C = 'kas-buket-v8';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c =>
  c.addAll(['./', 'index.html', 'app.js', 'pesanan.js', 'toko.js', 'gerak.js', 'kartu.js', 'gulir.js', 'lenis.min.js', 'motion.js', 'gsap.min.js', 'ScrollTrigger.min.js', 'manifest.json', 'icon-192.png', 'icon-512.png'].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n))))));
// Pakai simpanan dulu, perbarui di belakang layar
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(C).then(async c => {
    const ada = await c.match(e.request);
    const baru = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (ada) { e.waitUntil(baru.catch(() => {})); return ada; }
    return baru;
  }));
});
