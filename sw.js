// ページ本体を端末に保存し、通信できない・遅いときに表示する（通信できるときは最新を取得）
const C = 'chikaku-page-v1';
const FILES = ['./', 'manifest.json', 'favicon-32.png', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('chikaku-page-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    const key = e.request.mode === 'navigate' ? './' : e.request;
    const net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()).catch(() => {}); return r; });
    net.catch(() => {});
    const saved = await c.match(key);
    if (!saved) return net;
    return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 4000))]);
  })());
});
