// Home Expenses service worker: app shell cache (network first) + push notifications.
const CACHE = 'hx-shell-v2';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png'];

try { importScripts('./config.js'); } catch (e) {}
const CFG = self.HX_CONFIG || {};
if (CFG.firebase && CFG.firebase.apiKey) {
  try {
    importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
                  'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
    firebase.initializeApp(CFG.firebase);
    firebase.messaging().onBackgroundMessage(p => {
      const d = (p && p.data) || {};
      return self.registration.showNotification(d.title || 'Home Expenses', {
        body: d.body || 'A new expense was added', icon: 'icon-192.png', badge: 'icon-192.png',
        tag: d.tag || 'hx', data: { url: './' }
      });
    });
  } catch (e) { /* notifications unavailable, app still works */ }
}

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  }));
});

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isShell = url.origin === location.origin;
  const isCdn = /cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com/.test(url.host);
  if (!isShell && !isCdn) return;
  e.respondWith(
    fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
