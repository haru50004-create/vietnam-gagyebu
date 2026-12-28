// 인터넷이 없어도 앱이 열리게 한다. 저장해 둔 화면을 먼저 보여 주고, 뒤에서 새 판을 받아 다음에 쓴다.
// 같은 주소(github.io)를 쓰는 다른 앱의 저장분은 건드리지 않도록 이름 앞에 vnledger를 붙인다.
const SHELL = 'vnledger-shell-1', FONTS = 'vnledger-fonts-1';
const FILES = ['./', 'lang.js', 'firebase.js', 'firebase-config.js', 'manifest.webmanifest', 'manifest.en.webmanifest', 'manifest.vi.webmanifest', 'icon-192.png', 'icon-512.png'];
const urls = FILES.map(f => new URL(f, self.registration.scope).href);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(urls.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith('vnledger-') && n !== SHELL && n !== FONTS).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// 화면을 열 때 파일을 모두 새로 받아 본다. 하나라도 못 받으면 예전 판을 통째로 그대로 둔다.
async function refresh() {
  const cache = await caches.open(SHELL);
  const fresh = await Promise.all(urls.map(u => fetch(u, {cache: 'no-cache'})));
  if (fresh.some(r => !r.ok)) return;
  let changed = false;
  for (let i = 0; i < urls.length; i++) {
    const old = await cache.match(urls[i]);
    const [a, b] = await Promise.all([fresh[i].clone().arrayBuffer(), old ? old.arrayBuffer() : new ArrayBuffer(0)]);
    const x = new Uint8Array(a), y = new Uint8Array(b);
    if (x.length === y.length && x.every((v, k) => v === y[k])) continue;
    await cache.put(urls[i], fresh[i]);
    changed = true;
  }
  if (changed) for (const c of await self.clients.matchAll()) c.postMessage('updated');
}

self.addEventListener('fetch', e => {
  const {request} = e, url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate' && url.origin === location.origin) {
    e.respondWith(caches.open(SHELL).then(c => c.match(urls[0])).then(r => r || fetch(request)));
    e.waitUntil(refresh().catch(() => {}));
  } else if (urls.includes(url.href)) {
    e.respondWith(caches.open(SHELL).then(c => c.match(url.href)).then(r => r || fetch(request)));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(request);
      if (hit) return hit;
      const r = await fetch(request);
      if (r.ok) await c.put(request, r.clone());
      return r;
    }));
  }
});
