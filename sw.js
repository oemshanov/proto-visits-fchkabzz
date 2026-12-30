/* Сервис-воркер: нужен, чтобы прототип ставился на экран «Домой» и открывался
   без сети. Версию CACHE менять при каждой выкатке — иначе у проверяющего
   останется старая сборка, и он найдёт уже исправленные баги. */

const CACHE = 'demo-FcHkABzZ-visits-v53';
const SHELL = [ 'icons/sec-care.svg','icons/calendar-24.svg','icons/calendar-add.svg','icons/srv-history.svg',
  'icons/map-pin-vet247.svg','icons/map-pin-grooming.svg',
  './', 'icons/phone-call.svg', 'index.html', 'styles.css','booking.css','places.js','leaflet/leaflet.css','leaflet/leaflet.js','img/yc-clinic.png','img/vetsy-start.png','img/vetsy-pay.png','img/vetsy-choose.png','img/vetsy-clinic.png','img/empty-pet.png','img/visit-error.png', 'fonts.css', 'tokens.css', 'app.js', 'visits.js', 'manage.js', 'data.js', 'pets.js', 'treat.js', 'tab-icons.js',
  'icons/visit-pdf.svg','scenarios.html', 'manifest.webmanifest', 'img/drug-search-empty.png',
  'fonts/SuisseIntl-Regular.woff2', 'fonts/SuisseIntl-Book.woff2',
  'fonts/SuisseIntl-Medium.woff2', 'fonts/SuisseIntl-SemiBold.woff2',
  'fonts/SuisseIntl-Bold.woff2',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('demo-FcHkABzZ-visits-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Сеть вперёд, кэш — запасной аэродром. Так проверяющий всегда видит свежее,
   а без сети прототип всё равно открывается. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  /* no-cache: браузер перепроверяет файл у сервера (GitHub Pages отдаёт max-age 10 минут),
     иначе после выкатки проверяющий ещё 10 минут видит старую сборку */
  const same = new URL(e.request.url).origin === location.origin;
  if(!same)return;
  e.respondWith(
    fetch(same ? new Request(e.request, { cache: 'no-cache' }) : e.request)
      .then(r => {
        const copy = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return r;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
