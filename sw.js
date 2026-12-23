const C = 'kas-buket-v1';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c =>
  c.addAll(['./', 'index.html', 'app.js', 'manifest.json', 'icon-192.png', 'icon-512.png']))));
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
