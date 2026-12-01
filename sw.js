const CACHE = 'drift-v10';
const SHELL = [
  './', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest',
  'icon.svg', 'icon-192.png', 'icon-512.png',
  'f-inter.woff2', 'f-instrument-serif.woff2'
];
const SOUNDS = ['rain','storm','ocean','brown','pink','white','fan','plane','fire','night',
  'wind','river','waterfall','purr','heartbeat','train','dryer','laundry']
  .map(id => `s-${id}.opus`);
const STORIES = ["st-bidaya-ch1.opus", "st-bidaya-ch2.opus", "st-bidaya-ch3.opus", "st-bidaya-ch4.opus", "st-bidaya-ch5.opus", "st-kamil-ch1.opus", "st-kamil-ch2.opus", "st-kamil-ch3.opus", "st-kamil-ch4.opus", "st-tabari-ch1.opus", "st-tabari-ch2.opus", "st-tabari-ch3.opus", "st-tabari-ch4.opus", "st-en-wind-ch1.opus", "st-en-wind-ch2.opus", "st-en-med-ch1.opus", "st-en-med-ch2.opus", "st-en-alice-ch1.opus", "st-en-alice-ch2.opus"];
const TEXTS = ["tx-bidaya-ch1.txt", "tx-bidaya-ch2.txt", "tx-bidaya-ch3.txt", "tx-bidaya-ch4.txt", "tx-bidaya-ch5.txt", "tx-kamil-ch1.txt", "tx-kamil-ch2.txt", "tx-kamil-ch3.txt", "tx-kamil-ch4.txt", "tx-tabari-ch1.txt", "tx-tabari-ch2.txt", "tx-tabari-ch3.txt", "tx-tabari-ch4.txt", "tx-en-wind-ch1.txt", "tx-en-wind-ch2.txt", "tx-en-med-ch1.txt", "tx-en-med-ch2.txt", "tx-en-alice-ch1.txt", "tx-en-alice-ch2.txt"];

// Shell + all 18 sounds (about 3 MB) are cached at install. Stories (about 27 MB)
// are downloaded in the background right after, with progress sent to the page.
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL.concat(SOUNDS, TEXTS))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(syncStories)
  );
});

async function broadcast(msg) {
  const all = await self.clients.matchAll({ includeUncontrolled: true });
  all.forEach(c => c.postMessage(msg));
}

let syncing = null;
function syncStories() {
  if (syncing) return syncing;
  syncing = (async () => {
    const c = await caches.open(CACHE);
    const total = STORIES.length;
    let done = 0;
    for (const f of STORIES) {
      if (await c.match(f)) { done++; continue; }
      await broadcast({ type: 'offline', done, total, busy: true });
      try {
        const res = await fetch(f, { cache: 'reload' });
        if (res.ok) { await c.put(f, res); done++; }
      } catch (err) { /* offline right now; retry on next launch */ }
    }
    await broadcast({ type: 'offline', done, total, busy: false });
  })().finally(() => { syncing = null; });
  return syncing;
}

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'sync') e.waitUntil(syncStories());
});

// Audio elements ask for byte ranges. Serve them from the cache as 206 responses.
async function rangeFromCache(req, hit) {
  const buf = await hit.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  let start = m && m[1] ? parseInt(m[1], 10) : 0;
  let end = m && m[2] ? parseInt(m[2], 10) : buf.byteLength - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, buf.byteLength - parseInt(m[2], 10)); end = buf.byteLength - 1; }
  end = Math.min(end, buf.byteLength - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'audio/ogg',
      'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith((async () => {
    const isShell = url.pathname.endsWith('/') || /\.(html|js|css|webmanifest|txt)$/.test(url.pathname);
    if (isShell) {
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res.ok) {
          const key = url.pathname.endsWith('/') ? './' : url.pathname.split('/').pop();
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(key, copy));
        }
        return res;
      } catch (err) { /* offline: fall through to cache */ }
    }
    const hit = await caches.match(url.pathname.endsWith('/') ? './' : req, { ignoreSearch: true });
    if (hit) {
      return req.headers.has('range') ? rangeFromCache(req, hit) : hit;
    }
    try {
      const res = await fetch(req);
      if (res.ok && res.status === 200 && /\/s(?:t)?-[a-z0-9-]+\.opus$/.test(url.pathname)) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(url.pathname.split('/').pop(), copy));
      }
      return res;
    } catch (err) {
      return (await caches.match('index.html')) || Response.error();
    }
  })());
});
