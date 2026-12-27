// Guarda os arquivos para o app abrir sem internet. Tenta sempre a versão nova primeiro.
// Troque o nome do CACHE a cada versão, mantendo o começo: os outros apps dividem este mesmo endereço.
const CACHE = 'glab-galera-v1';
const ARQUIVOS = ['./', 'index.html', 'styles.css', 'config.js', 'palavras.js', 'regras.js', 'app.js', 'manifest.webmanifest', 'fonts/jost-latin.woff2', 'icons/icon.svg', 'icons/icon-180.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('glab-galera-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia))); }
      return r;
    }).catch(() => caches.match(e.request, { cacheName: CACHE, ignoreSearch: true }))
  );
});
