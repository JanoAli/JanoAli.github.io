// Copiloto: guarda la app para abrirla sin cobertura. Las rutas guardadas viven en el móvil.
const C = 'copiloto-v3';
const SHELL = ['./', './index.html', 'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js', 'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.css'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const shell = u.origin === location.origin || u.host === 'unpkg.com' || u.host.endsWith('fonts.googleapis.com') || u.host.endsWith('fonts.gstatic.com');
  if (!shell) return; // rutas, mapas y desniveles: siempre de la red
  // la página y sus archivos se piden siempre frescos al servidor (así se ve la última versión); sin red, la copia guardada
  const req = u.origin === location.origin ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request);
  e.respondWith(req.then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
