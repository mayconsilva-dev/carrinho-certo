// Guarda o app no aparelho para abrir sem internet (cache primeiro).
// Ao mudar algum arquivo, troque a versão: o app mostra "Nova versão disponível".
const CACHE = 'carrinho-certo-v9';
const FILES = ['./', './index.html', './CarrinhoCerto.html', './logica.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-192.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  // sem skipWaiting aqui: a versão nova espera a pessoa tocar em "Atualizar"
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});

self.addEventListener('message', e => {
  if (e.data === 'atualizar') self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('carrinho-certo-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
