// 讓 CharB本島 可以安裝成 App，沒網路時也能打開島嶼畫面。資料庫的連線不經過這裡。
const CACHE = 'charb-v17';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // 先拿最新版，沒網路才用快取
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});

// 手機通知：GitHub Actions 透過 Firebase Cloud Messaging 送來的推播
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { data: { body: e.data && e.data.text() } }; }
  const x = d.data || {}, n = d.notification || {};
  const title = x.title || n.title || 'CharB本島', body = x.body || n.body || '有新內容，打開看看吧';
  e.waitUntil(self.registration.showNotification(title, {
    body, icon: './icon-192.png', badge: './icon-192.png', tag: x.tag || undefined, renotify: !!x.tag, data: { go: x.go || '' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const go = (e.notification.data || {}).go || '';
  const url = new URL('./' + (go ? '?go=' + encodeURIComponent(go) : ''), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) { c.postMessage({ go }); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
