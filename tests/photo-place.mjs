// 판 -682 사진으로 만든 날의 사진 자리: 진짜 위치는 안 옮기고, 잘못 옮겨진 것은 제자리로, 위치 없던 사진은 예전대로 가까운 사진 옆(자리는 지어낸 것)
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
let bad = 0; const ok = (n, v, x) => { console.log((v ? '✅ ' : '❌ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x))); if (!v) bad++; };
const b = await chromium.launch(), T = Date.UTC(2026, 9, 18, 2, 30), M = 60000, ID = 'ppday1', A = [36.70, 126.30], Z = [36.95, 126.80];
// 바닷가 A에서 넉 장 → 5시간 뒤 돌아오는 길 가게 Z. Z 첫 장(길 끝 점)은 지웠고 7초 뒤 장만 남음
const line = (n, t0, t1, p, q) => Array.from({ length: n + 1 }, (_, i) => [+(p[0] + (q[0] - p[0]) * i / n).toFixed(6), +(p[1] + (q[1] - p[1]) * i / n).toFixed(6), Math.round(t0 + (t1 - t0) * i / n), null, 0]);
const TR = line(60, T + 9 * M, T + 300 * M, A, Z).slice(0); TR.unshift([...A, T, null, 1]);
const base = [0, 3, 6, 9].map((m, i) => ({ id: 'pta' + i, ts: T + m * M, lat: A[0], lng: A[1] }));
const note = (n, k) => `📷 사진 ${n}장으로 거꾸로 만든 기록이에요(위치 있는 사진 ${k}장). 사진 사이 길은 걷는 길·찻길을 따라 짐작했어요.`;
async function run(ph, nt, gone, shot) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' }), H = { 'access-control-allow-origin': '*' };
  await c.route('**/*', r => { const u = r.request().url(); if (u.startsWith(BASE)) return r.continue();
    if (/leaflet\.min\.js|leaflet\.js/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript', headers: H }); if (/leaflet.*\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css', headers: H });
    if (/mqtt/.test(u)) return r.fulfill({ body: 'window.mqtt={connect(){return{on(){},subscribe(){},unsubscribe(){},publish(){},end(){}}}}', contentType: 'text/javascript', headers: H }); return r.abort(); });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(BASE + 'privacy.html');
  await p.evaluate(async ([id, tr, ph, nt, gone]) => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('track:' + id, tr); s('walkMode:' + id, 'travel'); s('trackName:' + id, '시험 여행 1일차'); s('walkNote:' + id, nt); s('walkAlbum:' + id, 'album_pp'); s('albums', [{ id: 'album_pp', name: '시험 여행', mode: 'travel', days: [id] }]); if (gone) s('phGoneTs', { ptgone: [id, gone] });
    const db = await new Promise((res, rej) => { const r = indexedDB.open('baldojang', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }).createIndex('t', 't'); r.onsuccess = () => res(r.result); r.onerror = rej; }), cv = document.createElement('canvas'); cv.width = 320; cv.height = 240; const g = cv.getContext('2d');
    let n = 0; for (const x of ph) { g.fillStyle = `hsl(${n++ * 67} 60% 60%)`; g.fillRect(0, 0, 320, 240); const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .8)); await new Promise(res => { const tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').put({ ...x, t: id, blob, thumb: cv.toDataURL('image/jpeg', .5) }); tx.oncomplete = res; }); } db.close(); }, [ID, TR, ph, nt, gone]);
  await p.goto(BASE + '?my=1&t=album_pp', { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.ts-seg button', { timeout: 40000, state: 'attached' }); await p.waitForTimeout(4000);
  const out = await p.evaluate(async () => { const db = await new Promise(res => { const r = indexedDB.open('baldojang'); r.onsuccess = () => res(r.result); }); const L = await new Promise(res => { const q = db.transaction('photos').objectStore('photos').getAll(); q.onsuccess = () => res(q.result); }); db.close(); return Object.fromEntries(L.map(x => [x.id, { ll: [x.lat, x.lng], gs: x.gs || 0, ll0: x.ll0 || null }])); });
  if (shot) { await p.evaluate(() => { const B = [...document.querySelectorAll('button')].filter(e => e.textContent.trim().startsWith('경로') && e.getClientRects().length); (B.find(e => e.closest('.ts-sy')) || B[0]).click(); }); await p.waitForTimeout(5500); await p.evaluate(() => { const C = document.querySelectorAll('.rv-c'); C[C.length - 1].click(); }); await p.waitForTimeout(5500); await p.screenshot({ path: path.join(HERE, 'shots', shot) });
    out.pins = await p.evaluate(() => { const o = []; window.__tsMap.eachLayer(l => { const e = l.getElement && l.getElement(); if (e && l.getLatLng && e.classList.contains('cur')) o.push([l.getLatLng().lat, l.getLatLng().lng]); }); return o; }); }
  await c.close(); return { o: out, errs };
}
const near = (a, b) => !!a && Math.abs(a[0] - b[0]) < .001 && Math.abs(a[1] - b[1]) < .001, zt = T + 300 * M, last = { id: 'ptz', ts: zt + 7000, lat: Z[0], lng: Z[1] };
{ const { o, errs } = await run([...base, last], note(6, 6), zt, 'pp-1.png'); ok('옆 사진을 지워도 진짜 위치 사진은 제자리', near(o.ptz.ll, Z) && !o.ptz.gs && !errs.length, { o, errs }); ok('경로 보기 핀도 그 가게 자리', o.pins.length === 1 && near(o.pins[0], Z), o.pins); }
{ const { o } = await run([...base, last], note(7, 6), zt); ok('일부만 위치 있던 날도 길 끝 뒤 사진은 제자리', near(o.ptz.ll, Z), o.ptz); }
{ const { o } = await run([...base, { ...last, lat: A[0], lng: A[1], gs: 1, ll0: Z }], note(6, 6), zt); ok('이미 옮겨졌던 사진은 제자리로 돌아옴', near(o.ptz.ll, Z) && !o.ptz.gs && !o.ptz.ll0, o.ptz); }
{ const { o } = await run([...base, { ...last, lat: A[0], lng: A[1], gs: 1 }], note(6, 6), zt); ok('예전 자리 표시가 없이 온 사진도 제자리로', near(o.ptz.ll, Z) && !o.ptz.gs, o.ptz); }
{ const q = TR[20], n = TR[21], f = .5, mid = { id: 'ptm', ts: Math.round((q[2] + n[2]) / 2), lat: +((q[0] + n[0]) / 2).toFixed(6), lng: +((q[1] + n[1]) / 2).toFixed(6) }; const { o } = await run([...base, { ...last, ts: zt }, mid], note(6, 5), 0); ok('위치 없던 사진은 예전대로 가장 가까운 시각 사진 자리', near(o.ptm.ll, A) && o.ptm.gs === 1, o.ptm);
  const { o: o2 } = await run([...base, { ...last, ts: zt }, { ...mid, lat: A[0], lng: A[1], gs: 1, ll0: [mid.lat, mid.lng] }], note(6, 5), 0); ok('짐작으로 옮긴 사진은 길 한가운데로 되돌아가지 않음', near(o2.ptm.ll, A) && o2.ptm.gs === 1, o2.ptm); }
{ const q = TR[20], { o } = await run([...base, { ...last, ts: zt }, { id: 'ptm', ts: q[2] + 40, lat: q[0], lng: q[1] }, { id: 'ptn', ts: q[2] + 2000, lat: q[0], lng: q[1] }].filter(x => x.id !== 'ptm'), note(7, 6), q[2]); ok('하루 가운데서도 지운 사진 바로 뒤 사진은 제자리', near(o.ptn.ll, q), o.ptn); }
{ // 점검자 1·2: 메모 두 숫자가 같은 날에도 짐작 사진이 있을 수 있음 · 다른 여행에서 옮겨 온 짐작 사진의 옛 자리
  const q = TR[20], n = TR[21], mid = { id: 'ptm', ts: Math.round((q[2] + n[2]) / 2), lat: +((q[0] + n[0]) / 2).toFixed(6), lng: +((q[1] + n[1]) / 2).toFixed(6) };
  const { o } = await run([...base, { ...last, ts: zt }, mid], note(6, 6), 0); ok('두 숫자가 같아도 길 한가운데 짐작은 가까운 사진 자리', near(o.ptm.ll, A) && o.ptm.gs === 1, o.ptm);
  const { o: o2 } = await run([...base, { ...last, ts: zt }, { ...mid, lat: A[0], lng: A[1], gs: 1, ll0: [mid.lat, mid.lng] }, { id: 'ptx', ts: mid.ts + 9000, lat: A[0], lng: A[1], gs: 1, ll0: [33.4, 126.5] }], note(6, 6), 0);
  ok('바르게 옮긴 짐작은 그대로', near(o2.ptm.ll, A) && o2.ptm.gs === 1, o2.ptm); ok('옮겨 온 사진이 예전 여행 자리로 튀지 않음', near(o2.ptx.ll, A), o2.ptx); }
{ const q = TR[20], { o } = await run([...base, { ...last, ts: zt }, { id: 'ptn', ts: q[2] + 2000, lat: q[0], lng: q[1] }], note(7, 7), 0); ok('지운 표시가 없어도 모두 위치 있던 날 길 점 바로 옆 사진은 제자리', near(o.ptn.ll, q), o.ptn); }
await b.close(); srv.close(); if (bad) { console.log(`❌ ${bad}개`); process.exit(1); } console.log('사진 자리 시험 모두 통과');
