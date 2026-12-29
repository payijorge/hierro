// Guarda la app en el móvil para que abra al instante y sin internet.
// IMPORTANTE: subir VERSION en cada cambio; si no, el móvil sigue con la versión vieja.
const VERSION = 'hierro-31';
const ARCHIVOS = [
  './',
  './index.html',
  './estilos.css',
  './manifest.webmanifest',
  './js/app.js',
  './js/vistas.js',
  './js/logica.js',
  './js/datos.js',
  './js/catalogo.js',
  './js/cuerpo.js',
  './js/figura.js',
  './js/posturas.js',
  './iconos/vulcano-192.png',
  './iconos/vulcano-512.png',
  './iconos/vulcano-maskable.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('hierro-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});
