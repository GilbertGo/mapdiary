// 화면 파일(index.html) 도우미. 판 -762부터: 저장해 둔 화면으로 바로 열고, 새 판은 뒤에서 받아 다음에 열 때 씀.
// 예전엔 새 판이 올라오면 1.6MB를 다 받은 뒤에야 열려서(인터넷이 안 될 때만 저장한 것을 씀) 느린 휴대폰에서 7~12초 걸렸음.
// 지킬 것: 다 받고 확인한 화면만 저장 · 못 받았으면 저장해 둔 것을 안 건드림 · 다른 페이지(privacy.html 등)를 이 자리에 저장하지 않음 · 지도 등 다른 저장소는 안 건드림
const CACHE = 'mapdiary-v3', KEY = new URL('./', self.location).href, HOME = new URL(KEY).pathname;
const good = t => t.length > 100000 && /const UI_VER = '[^']+'/.test(t) && /<\/html>\s*$/.test(t);
const verOf = t => (/const UI_VER = '([^']+)'/.exec(t) || [])[1] || '';
const at = r => Date.parse(r.headers.get('last-modified') || '') || 0;
let RUN = null, LAST = 0, NET = null;   // NET: 새 판을 받은 크기와 걸린 때(어디가 느린지 기록용)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  try { if (await caches.has('mapdiary-v2')) { const o = await (await caches.open('mapdiary-v2')).match(KEY); if (o && !(await saved())) await keep(o); await caches.delete('mapdiary-v2'); } } catch {}
  await self.clients.claim();
})()));
async function saved() { try { return await (await caches.open(CACHE)).match(KEY); } catch { return undefined; } }
// 끝까지 받은 진짜 앱 화면만 저장. 저장해 둔 것보다 먼저 올라간 것이면 안 바꿈(판을 되돌린 것은 나중에 올라간 것이라 바뀜)
async function keep(res) {
  if (!res.ok) return; const t = await res.text(); if (!good(t)) return;
  const old = await saved(); if (old && at(res) && at(res) < at(old)) return;
  const h = { 'content-type': 'text/html; charset=utf-8', 'x-ver': verOf(t) }; for (const k of ['etag', 'last-modified']) if (res.headers.get(k)) h[k] = res.headers.get(k);
  await (await caches.open(CACHE)).put(KEY, new Response(t, { headers: h }));
}
// 바뀌었는지 머리글만 물어보고(1KB도 안 됨) 바뀌었을 때만 통째로 받음
function check() {
  if (RUN) return RUN; if (Date.now() - LAST < 20000) return Promise.resolve();
  return RUN = (async () => { try {
    const old = await saved(), tag = old && old.headers.get('etag');
    if (tag) { const h = await fetch(KEY, { method: 'HEAD', cache: 'no-store' }); if (!h.ok) return; if (h.headers.get('etag') === tag || (at(h) && at(h) < at(old))) { LAST = Date.now(); return; } }
    const t0 = Date.now(); await keep(await fetch(KEY, { cache: 'no-cache' })); LAST = Date.now();
    try { const E = performance.getEntriesByName(KEY).filter(x => x.encodedBodySize > 1e5 && x.transferSize > 1e5).pop(), v = (await saved()).headers.get('x-ver'); if (E) NET = { v, b: E.encodedBodySize, ms: E.responseEnd - E.startTime || LAST - t0 }; } catch {}
  } catch {} finally { RUN = null; } })();
}
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return; const p = new URL(e.request.url).pathname;
  if (p !== HOME && p !== HOME + 'index.html') { e.respondWith(fetch(e.request).catch(async () => (await saved()) || Response.error())); return; }
  e.respondWith((async () => {
    const c = await saved(); if (c) { e.waitUntil(check()); return c; }
    const r = await fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }); e.waitUntil(keep(r.clone()).catch(() => {})); return r;
  })());
});
// 열린 화면이 물어보면: 새 판을 확인하고 저장해 둔 판 번호를 알려 줌
self.addEventListener('message', e => { if (!e.data || e.data.md !== 'check' || !e.source) return; e.waitUntil(check().then(saved).then(r => { if (r) e.source.postMessage({ md: 'ver', v: r.headers.get('x-ver') || '', net: NET }); })); });
