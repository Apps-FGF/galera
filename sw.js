// Guarda os arquivos para o app abrir sem internet. Tenta sempre a versão nova primeiro.
// Troque o nome do CACHE a cada versão, mantendo o começo: os outros apps dividem este mesmo endereço.
const CACHE = 'glab-galera-v7';
const ARQUIVOS = ['./', 'index.html', 'styles.css', 'config.js', 'app.js', 'manifest.webmanifest', 'fonts/jost-400.ttf', 'fonts/jost-500.ttf', 'icons/icon.svg', 'icons/icon-180.png',
  'gatilho/', 'gatilho/estilo.css', 'gatilho/config.js', 'gatilho/palavras.js', 'gatilho/regras.js', 'gatilho/qrcode.js', 'gatilho/sala.js', 'gatilho/online.js', 'gatilho/avatares.js', 'gatilho/telas-online.js', 'gatilho/app.js', 'gatilho/cena.svg',
  'gatilho/fonts/rye.woff2', 'gatilho/fonts/zilla-400.woff2', 'gatilho/fonts/zilla-700.woff2'];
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
