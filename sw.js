const CACHE_NAME = 'antler-house-v2.8.3';
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './bg_pan.webp',
  './dog_idle_v2.webp',
  './dog_run_strip.webp',
  './dog_poke_v2.webp',
  './dog_rest_v2.webp',
  './dog_pet_v2.webp',
  './dog_climb_up_sheet.webp?v=2.8.3',
  './dog_settle_sleep_sheet.webp?v=2.8.3',
  './dog_wake_sheet.webp?v=2.8.3',
  './dog_climb_down_sheet.webp?v=2.8.3',
  './dog_bed_back_empty.webp?v=2.8.3',
  './dog_bed_pillow.webp?v=2.8.3',
  './dog_bed_front.webp?v=2.8.3',
  './hand_pet.webp',
  './xmas_sleigh_rider.webp',
  './xmas_rider_hands.webp',
  './icon-192.webp',
  './icon-512.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(c => Promise.allSettled(CORE.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const put200 = (req, res) => {
  if (res && res.status === 200) {
    const cp = res.clone();
    caches.open(CACHE_NAME).then(c => c.put(req, cp)).catch(() => {});
  }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isShell = req.mode === 'navigate' || /\.(html|json|js)$/i.test(url.pathname) || url.pathname.endsWith('/');
  if (isShell) {
    e.respondWith(
      fetch(req)
        .then(r => put200(req, r))
        .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req).then(r => put200(req, r)).catch(() => cached);
      if (cached) {
        e.waitUntil(net);
        return cached;
      }
      return net;
    })
  );
});
