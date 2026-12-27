// Работа без интернета: файлы приложения и памятки хранятся на телефоне.
// При наличии сети всегда берётся свежая версия, без сети — сохранённая.

const VERSION = 'batonchik-v57';
const SDK = 'https://www.gstatic.com/firebasejs/12.19.0/';
const APP_FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/app.js', 'js/md.js', 'js/store.js', 'js/editor.js', 'js/diary.js', 'js/ideas.js', 'js/notes.js', 'js/passport.js', 'js/photo.js', 'js/growth.js', 'js/library.js', 'js/search.js', 'js/care.js', 'js/game.js', 'js/alone.js', 'js/ask.js', 'js/firebase-config.js',
  'fonts/manrope-cyrillic.woff2', 'fonts/manrope-latin.woff2', 'fonts/lora-cyrillic.woff2', 'fonts/lora-latin.woff2',
  'content/komandy.md', 'content/igry.md', 'content/sovety.md', 'content/rasporyadok.md', 'content/kanaly.md', 'content/biblioteka.md', 'content/igra.md',
  'js/training-places.js', 'js/week-plan.js', 'content/illustrations/prohodim.png', 'content/illustrations/stoy.png', 'content/illustrations/mozhno.png', 'content/illustrations/nelzya.png',
  'content/illustrations/spokoynye-vstrechi-s-sobakami.webp',
  'content/priuchenie-k-kletke-14-dney.pdf',
  'content/quiz/barks.webp', 'content/quiz/fixed-gaze.webp', 'content/quiz/jumps-up.webp', 'content/quiz/licks-face.webp',
  'content/quiz/play-bow.webp', 'content/quiz/restless-indoors.webp', 'content/quiz/tugs-clothes.webp', 'content/quiz/yawns.webp',
  'content/quiz/tail-arched.webp', 'content/quiz/tail-fast-high-wag.webp', 'content/quiz/tail-high.webp', 'content/quiz/tail-low-slow-wag.webp',
  'content/quiz/tail-neutral.webp', 'content/quiz/tail-soft-wag.webp', 'content/quiz/tail-stiff-straight.webp', 'content/quiz/tucked-tail.webp',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'img/merle.svg',
];
const SDK_FILES = ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map((f) => SDK + f);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // По одному файлу: если что-то не скачалось, остальное всё равно сохранится
    await Promise.all([...APP_FILES, ...SDK_FILES].map((url) => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(request) {
  const cache = await caches.open(VERSION);
  try {
    // Мимо HTTP-кэша браузера: GitHub Pages разрешает держать старую копию до 10 минут
    const fresh = request.mode === 'navigate' ? request : new Request(request.url, { cache: 'no-cache', credentials: 'same-origin' });
    const response = await fetchWithTimeout(fresh, 5000);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const shell = await cache.match('index.html');
      if (shell) return shell;
    }
    return new Response('Нет сети', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

function fetchWithTimeout(request, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(request).then((r) => { clearTimeout(timer); resolve(r); }, (e) => { clearTimeout(timer); reject(e); });
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin) event.respondWith(networkFirst(request));
  else if (request.url.startsWith(SDK)) event.respondWith(cacheFirst(request));
});

// ---------- Уведомления ----------
// Их присылает сервер «Батончика» через Firebase Cloud Messaging. Показываем сами: заголовок, текст,
// а по нажатию открываем приложение на нужном экране (data.link, например «#/pass»)
self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = { data: { body: event.data ? event.data.text() : '' } }; }
  const n = payload.notification || {};
  const d = payload.data || {};
  const tag = d.tag || n.tag || '';
  event.waitUntil(self.registration.showNotification(n.title || d.title || 'Батончик', {
    body: n.body || d.body || '',
    icon: 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    tag: tag || undefined,
    renotify: !!tag,
    data: { link: d.link || '' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || '';
  const url = new URL(link, self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = windows.find((w) => w.url.startsWith(self.registration.scope));
    if (open) {
      await open.focus();
      if (link && 'navigate' in open) await open.navigate(url).catch(() => {});
      return;
    }
    await self.clients.openWindow(url);
  })());
});
