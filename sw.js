// Dijana oleh bina.mjs. Halaman terbaru diutamakan; salinan simpanan digunakan bila tiada internet.
const CACHE = 'livescore-443b2aaf1f';
const FILES = ['./', 'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const old = (await caches.keys()).filter((k) => k.startsWith('livescore-') && k !== CACHE);
  await Promise.all(old.map((k) => caches.delete(k)));
  await self.clients.claim();
  if (!old.length) return;
  // Versi baru: muat semula apps yang sedang terbuka. Jangan tunggu navigate di sini, ia menunggu activate selesai.
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = fetch(e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache' }) : e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
    return res;
  });
  const saved = () => caches.match(key);
  const slow = new Promise((done) => setTimeout(done, 3000)).then(saved).then((hit) => hit || fresh);
  e.respondWith(Promise.race([fresh, slow]).catch(() => saved().then((hit) => hit || Response.error())));
});
