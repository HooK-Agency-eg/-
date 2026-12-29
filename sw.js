/* Hook website service worker (not used inside the Android app).
   Site files: shown from the device at once, then refreshed in the background (the next visit gets the new version).
   Product and project photos from Google Drive: kept on the device, the newest 400.
   Orders, logins and every /api call are never cached. */
const SITE = 'hook-site-v1.10', IMGS = 'hook-img-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SITE && k !== IMGS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
async function trim(name, max) { const c = await caches.open(name), ks = await c.keys(); for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]); }
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'lh3.googleusercontent.com') {
    e.respondWith(caches.open(IMGS).then(async c => {
      const hit = await c.match(r); if (hit) return hit;
      const res = await fetch(r); if (res.ok || res.type === 'opaque') { c.put(r, res.clone()); trim(IMGS, 400); } return res;
    }));
    return;
  }
  if (u.origin !== location.origin || u.pathname.indexOf('/api/') >= 0) return;
  if (!/\.(html|css|js|png|jpe?g|webp|svg|ico|woff2?)$/.test(u.pathname) && !u.pathname.endsWith('/')) return;
  e.respondWith(caches.open(SITE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: /\.html$|\/$/.test(u.pathname) });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    if (hit) { e.waitUntil(net); return hit; }
    return net;
  }));
});
