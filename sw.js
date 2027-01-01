// Dijana oleh bina.mjs. Halaman terbaru diutamakan; salinan simpanan digunakan bila tiada internet.
const CACHE = 'livescore-d3c999e883';
const FILES = ['./', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('livescore-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
    return res;
  });
  const saved = () => caches.match(key);
  const slow = new Promise((done) => setTimeout(done, 3000)).then(saved).then((hit) => hit || fresh);
  e.respondWith(Promise.race([fresh, slow]).catch(() => saved().then((hit) => hit || Response.error())));
});
