// PRANCHEX: guarda a tela do app e os projetos já abertos para funcionar sem internet
const CACHE = 'pranchex-v5';
const TELA = ['./', 'index.html', 'manifest.webmanifest', 'icone.svg', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(TELA)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'pranchex-arquivos').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/api/arquivo/')) {
    // projeto aberto: tenta a rede; sem rede, usa a cópia guardada
    const chave = url.pathname;
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok && !url.searchParams.get('baixar')) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(chave, copia)); }
      return r;
    }).catch(() => caches.match(chave).then(r => r || new Response('Sem conexão e este projeto não foi aberto antes.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))));
    return;
  }
  if (url.pathname.includes('/api/') || url.pathname.endsWith('versao.txt')) return;
  e.respondWith(fetch(e.request).then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; }).catch(() => caches.match(e.request)));
});
