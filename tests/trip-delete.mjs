// 판 -685 여행 지우기: 다른 여행도 담은 날은 남기고, 지운 여행은 다른 기기에서도 사라지고 안 되살아남 · 'n일차'는 날짜 차례
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
let bad = 0; const ok = (n, v, x) => { console.log((v ? '✅ ' : '❌ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x))); if (!v) bad++; };
const b = await chromium.launch(), H = { 'access-control-allow-origin': '*' }, D = 864e5, T0 = Date.UTC(2026, 4, 1, 3);
const HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('function albumDelAll()', 'window.__T = { recDelAsk, albumDelAdd, albumsMergeIn, albumDayOrd, albumDelAll, albumHeal, albumSplitUndo, mixUndoDo, dayDelAsk, trSet };\nfunction albumDelAll()');
async function open(albums, own, days) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
  await c.route('**/*', r => { const u = r.request().url(); if (/^http:\/\/127[^?]*\/(\?|$)/.test(u)) return r.fulfill({ body: HTML, contentType: 'text/html' }); if (u.startsWith(BASE)) return r.continue();
    if (/leaflet\.min\.js|leaflet\.js/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript', headers: H }); if (/leaflet.*\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css', headers: H });
    if (/mqtt/.test(u)) return r.fulfill({ body: 'window.mqtt={connect(){return{on(){},subscribe(){},unsubscribe(){},publish(){},end(){}}}}', contentType: 'text/javascript', headers: H }); return r.abort(); });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(BASE + 'privacy.html');
  await p.evaluate(async ([albums, own, days, T0]) => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('albums', albums);
    for (const [id, k] of days) { const t = T0 + k * 864e5; s('track:' + id, Array.from({ length: 8 }, (_, i) => [36 + i * .001, 127, t + i * 60000, null, 1])); s('walkMode:' + id, 'travel'); s('trackName:' + id, '시험 여행 1일차'); if (own[id]) s('walkAlbum:' + id, own[id]); }
    const db = await new Promise(res => { const r = indexedDB.open('baldojang', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }).createIndex('t', 't'); r.onsuccess = () => res(r.result); }), cv = document.createElement('canvas'); cv.width = cv.height = 40; const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg'));
    for (const [id, k] of days) await new Promise(res => { const tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').put({ id: 'p_' + id, t: id, ts: T0 + k * 864e5 + 60000, lat: 36, lng: 127, blob, thumb: cv.toDataURL() + id }); tx.oncomplete = res; }); db.close(); }, [albums, own, days, T0]);
  await p.goto(BASE + '?my=1', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__T, null, { timeout: 40000 }); await p.waitForTimeout(2500); return p;
}
const st = p => p.evaluate(async () => { const J = k => JSON.parse(localStorage.getItem(k) || 'null'); const db = await new Promise(res => { const r = indexedDB.open('baldojang'); r.onsuccess = () => res(r.result); }); const L = await new Promise(res => { const q = db.transaction('photos').objectStore('photos').getAllKeys(); q.onsuccess = () => res(q.result); }); db.close();
  return { al: Object.fromEntries((J('albums') || []).map(a => [a.id, a.days.slice().sort()])), del: Object.keys(J('albumDel') || {}), ph: L.sort(), own: J('walkAlbum:dS'), tr: ['dO', 'dS', 'dG'].filter(d => localStorage.getItem('track:' + d)) }; });
const mk = (id, days) => ({ id, name: '시험 여행', mode: 'travel', days, at: T0 }), OLD = mk('album_old1', ['dO', 'dS']), GOOD = mk('album_good', ['dS', 'dG']), DAYS = [['dO', 0], ['dS', 1], ['dG', 2]];
for (const own of ['album_good', 'album_old1']) {   // 같이 담은 날의 주인 표시가 어느 쪽이든
  const p = await open([OLD, GOOD], { dO: 'album_old1', dS: own, dG: 'album_good' }, DAYS); let msg = ''; p.on('dialog', d => { msg = d.message(); d.accept(); });
  const r = await p.evaluate(() => window.__T.recDelAsk('album_old1')), s = await st(p);
  ok(`같이 담은 날은 남고 그 여행만 지워짐(주인 ${own})`, r === true && !s.al.album_old1 && s.al.album_good.join() === 'dG,dS' && s.ph.join() === 'p_dG,p_dS' && s.own === 'album_good' && s.tr.join() === 'dS,dG' && !p.errs.length, { s, e: p.errs });
  ok('확인 글에 남는 날을 알림', /1일치 기록/.test(msg) && /그대로 남아요/.test(msg), msg);
  const s2 = await p.evaluate(o => { window.__T.albumsMergeIn([o]); window.__T.albumHeal.done = 0; window.__T.albumHeal(); return JSON.parse(localStorage.getItem('albums')).map(a => a.id); }, OLD); ok('다른 기기의 예전 목록이 와도 안 되살아남', s2.join() === 'album_good', s2); await p.context().close();
}
{ const p = await open([mk('album_old1', ['dS']), GOOD], { dS: 'album_good', dG: 'album_good' }, DAYS.slice(1)); p.on('dialog', d => d.accept()); await p.evaluate(() => window.__T.recDelAsk('album_old1')); const s = await st(p); ok('겹친 날만 남은 껍데기 여행은 목록에서만 사라짐', !s.al.album_old1 && s.ph.join() === 'p_dG,p_dS' && s.tr.join() === 'dS,dG', s); await p.context().close(); }
{ const p = await open([OLD, GOOD], { dO: 'album_old1', dS: 'album_good', dG: 'album_good' }, DAYS); const s0 = await st(p); ok('겹친 날을 앱이 저절로 정리하지 않음', s0.al.album_old1.join() === 'dO,dS', s0);
  await p.evaluate(() => { window.__T.albumDelAdd({ album_old1: 5, bad: 1 }); window.__T.albumDelAdd(null); }); const s = await st(p); ok('이 휴대폰에만 있는 날은 묶음째 남고 겹친 날만 빠짐', s.al.album_old1.join() === 'dO' && s.al.album_good && s.del.join() === 'album_old1' && s.ph.length === 3, s);
  await p.evaluate(() => { localStorage.setItem('recGone', JSON.stringify({ dO: Date.now() })); localStorage.removeItem('track:dO'); window.__T.albumDelAdd({ album_old1: 5 }); }); const s2 = await st(p); ok('그 날까지 지워졌으면 다른 기기에서도 여행이 사라짐', !s2.al.album_old1 && s2.al.album_good.length === 2, s2); await p.context().close(); }
{ const p = await open([GOOD], { dS: 'album_good', dG: 'album_good' }, DAYS.slice(1)); let msg = ''; p.on('dialog', d => { msg = d.message(); d.dismiss(); });
  const r = await p.evaluate(async G => { const J = (k, v) => localStorage.setItem(k, JSON.stringify(v)); J('albumSplitUndo', { a: { id: 'album_old1', name: 'x', days: ['dS'] }, b: 'album_good' }); window.__T.albumDelAdd({ album_old1: 1 }); const u = window.__T.albumSplitUndo(), n = JSON.parse(localStorage.getItem('albums')).length;
    const U = { a: { id: 'album_old1', name: 'x', days: ['dS'] }, b: 'album_good', nd: [], mvAt: {}, snap: {} }; J('mixUndo', { b: 'album_good', a: 'album_old1' }); await window.__T.trSet('mixUndo', U);
    const m = await window.__T.mixUndoDo(), al = JSON.parse(localStorage.getItem('albums')); J('albums', [...al, { ...G, id: 'album_two', name: '둘째', days: ['dS', 'dZ'] }]); const k = await window.__T.dayDelAsk('album_good', ['dS'], 'x'); return { u, n, m, al: al.map(a => a.id), k, t: !!localStorage.getItem('track:dS') }; }, GOOD);
  ok('지운 여행을 되살리는 되돌리기가 남은 여행을 없애지 않음', r.u === false && r.n === 1 && r.m === false && r.al.join() === 'album_good', r); ok('다른 여행에도 있는 날을 하루만 지울 땐 먼저 알림', r.k === null && r.t && /‘둘째’에도/.test(msg), { r, msg }); await p.context().close(); }
{ const p = await open([GOOD], { dS: 'album_good', dG: 'album_good' }, DAYS.slice(1)); p.on('dialog', d => d.accept()); await p.evaluate(() => window.__T.recDelAsk('album_good')); const s = await st(p); ok('겹치지 않는 여행은 예전처럼 모두 지워짐', !Object.keys(s.al).length && !s.ph.length && !s.tr.length, s); await p.context().close(); }
{ const p = await open([mk('album_n', ['a', 'c', 'd', 'e'])], {}, [['a', 0], ['c', 0.1], ['d', 1], ['e', 4]]); const o = await p.evaluate(() => [...window.__T.albumDayOrd(['e', 'd', 'c', 'a'])]); ok("'n일차'는 날짜 차례(같은 날 기록 둘은 같은 번호)", JSON.stringify(o) === '[["a",1],["c",1],["d",2],["e",3]]', o); await p.context().close(); }
await b.close(); srv.close(); if (bad) { console.log(`❌ ${bad}개`); process.exit(1); } console.log('여행 지우기 시험 모두 통과');
