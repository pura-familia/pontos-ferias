// Usa a rede quando há, para apanhar alterações aos ficheiros; sem rede (ou lenta), usa a cópia guardada.
const CACHE = 'pontos-ferias-11';
const FICHEIROS = [
  './', 'index.html', 'css/estilo.css', 'js/armario.js', 'js/jogos.js', 'js/descobrir.js', 'js/animal.js', 'js/tempo.js', 'js/plano.js', 'js/sinc.js', 'js/app.js', 'manifest.webmanifest',
  'dados/tarefas.json', 'dados/premios.json', 'dados/dias.json',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png',
];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHEIROS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys()
    .then(nomes => Promise.all(nomes.filter(n => n.startsWith('pontos-ferias-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', ev => {
  const pedido = ev.request;
  if (pedido.method !== 'GET' || new URL(pedido.url).origin !== location.origin) return;
  const rede = fetch(pedido, { cache: 'no-cache' }).then(async r => {
    if (r.ok) { const c = await caches.open(CACHE); await c.put(pedido, r.clone()); }
    return r;
  });
  ev.waitUntil(rede.catch(() => {}));
  ev.respondWith((async () => {
    const guardado = await caches.match(pedido, { ignoreSearch: true });
    if (!guardado) return rede;
    const lenta = new Promise(ok => setTimeout(ok, 3000, guardado));
    return Promise.race([rede.then(r => (r.ok ? r : guardado), () => guardado), lenta]);
  })());
});
