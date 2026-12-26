/* Offline: aplicația vine din rețea când se poate (ca să fie mereu cea nouă), altfel din cache. Vocea vine întâi din cache. */
const COJA = 'lf-coja-1', AUDIO = 'lf-audio-1', RAD = new URL('./', self.location).pathname;
const FISIERE = ['./', 'css/app.css', 'js/app.js', 'js/feed.js', 'js/stocare.js', 'js/sabloane.js', 'js/voce.js', 'js/peloc.js', 'manifest.webmanifest', 'icoane/icon-180.png',
  'font/onest-latin-wght-normal.woff2', 'font/onest-latin-ext-wght-normal.woff2', 'reels/index.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(COJA).then(c => c.addAll(FISIERE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('lf-') && ![COJA, AUDIO].includes(n)).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(RAD) || u.pathname.startsWith(RAD + 'test/')) return;
  e.respondWith(u.pathname.startsWith(RAD + 'audio/') ? voce(e.request, u) : coja(e.request, u));
});
async function voce(r, u) {
  const c = await caches.open(AUDIO), am = await c.match(u.href); if (am) return am;
  const x = await fetch(u.href);
  if (x.status === 200) { for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname) await c.delete(k); await c.put(u.href, x.clone()); }
  return x;
}
async function coja(r, u) {
  const c = await caches.open(COJA), cheie = r.mode === 'navigate' ? new URL('./', self.location).href : u.origin + u.pathname;
  const rapid = new AbortController(), k = setTimeout(() => rapid.abort(), 5000);
  try { const x = await fetch(u.href, { signal: rapid.signal, cache: 'no-cache' }); if (x.ok) c.put(cheie, x.clone()); return x; }
  catch (e) { const am = await c.match(cheie); if (am) return am; throw e; }
  finally { clearTimeout(k); }
}
