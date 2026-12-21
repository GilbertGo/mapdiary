// 판 -680 여행 대표 사진에 강아지·물건이 크게 나온 사진이 안 뽑히나 — 바깥 요청은 막고, 물체 찾기는 가짜(그림 왼쪽 아래 빛깔로 답함), 사진은 그려 만든 것
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
let bad = 0; const ok = (n, v, x) => { console.log((v ? '✅ ' : '❌ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x))); if (!v) bad++; };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), CORS = { 'access-control-allow-origin': '*' };
const FAKE = `export const FilesetResolver = { forVisionTasks: async () => ({}) };
export const ObjectDetector = { createFromOptions: async () => (await new Promise(z => setTimeout(z, 1200)), { detect(im) { window.__det = (window.__det || 0) + 1; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const [r, g, b] = x.getImageData(4, c.height - 5, 1, 1).data, A = (n, k) => ({ detections: [{ categories: [{ categoryName: n, score: .54 }], boundingBox: { originX: 0, originY: 0, width: c.width * k, height: c.height } }] });
  return r > 200 && b > 200 && g < 90 ? A('horse', .92) : r < 90 && g > 200 && b > 200 ? A('book', .99) : { detections: [] }; } }) };`;
async function open(o) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
  await c.route('**/*', r => { const u = r.request().url(); if (u.startsWith(BASE)) return r.continue();
    if (/leaflet\.min\.js|leaflet\.js/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript', headers: CORS });
    if (/leaflet.*\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css', headers: CORS });
    if (/mqtt/.test(u)) return r.fulfill({ body: 'window.mqtt={connect(){return{on(){},subscribe(){},unsubscribe(){},publish(){},end(){}}}}', contentType: 'text/javascript', headers: CORS });
    if (/tasks-vision.*vision_bundle/.test(u) && !o.noDet) return r.fulfill({ body: FAKE, contentType: 'text/javascript', headers: CORS });
    return r.abort(); });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(BASE + 'privacy.html');
  await p.evaluate(async o => {
    const T0 = Date.UTC(2026, 6, 29, 1, 0), s = (k, v) => localStorage.setItem(k, JSON.stringify(v)), R = 'cvday1', A = 'album_cvtest', key = o.solo ? R : A;
    s('track:' + R, Array.from({ length: 60 }, (_, i) => [+(37 + i * 2e-4).toFixed(6), +(128 + i * 2e-4).toFixed(6), T0 + i * 60000, 20, 1])); s('walkMode:' + R, o.mode || 'travel'); s('trackName:' + R, '시험 여행');
    if (!o.solo) { s('albums', [{ id: A, name: '시험 여행', days: [R], mode: 'travel' }]); s('walkAlbum:' + R, A); }
    const draw = async k => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; const x = c.getContext('2d'), n = (r, g, b, y0, y1, v) => { for (let y = y0; y < y1; y += 10) for (let X = 0; X < 320; X += 10) { const d = (Math.sin(X * 12.9 + y * 78.2) * 43758.5 % 1) * v; x.fillStyle = `rgb(${r + d | 0},${g + d | 0},${b + d | 0})`; x.fillRect(X, y, 10, 10); } };
      if (k === 'pet') { n(60, 62, 68, 0, 400, 50); x.fillStyle = '#e8f0f8'; x.fillRect(0, 0, 150, 110); for (let y = 60; y < 380; y += 8) for (let X = 100; X < 250; X += 8) { const d = ((X * 7 + y * 13) % 50); x.fillStyle = `rgb(${120 + d},${80 + d},${58 + d})`; x.fillRect(X, y, 8, 8); } x.fillStyle = '#ff00ff'; x.fillRect(0, 380, 24, 20); }
      if (k === 'book') { n(120, 80, 50, 0, 400, 40); x.fillStyle = '#e6e8ea'; x.fillRect(20, 0, 280, 380); x.fillStyle = '#00ffff'; x.fillRect(0, 380, 24, 20); }
      if (k === 'field') { n(150, 160, 175, 0, 150, 30); n(70, 100, 50, 150, 400, 60); }
      return new Promise(z => c.toBlob(z, 'image/jpeg', .9)); };
    const db = await new Promise(z => { const r = indexedDB.open('baldojang', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }).createIndex('t', 't'); r.onsuccess = () => z(r.result); });
    let i = 0; for (const [id, k, fav] of o.ph) { const bl = await draw(k), th = await new Promise(z => { const f = new FileReader(); f.onload = () => z(f.result); f.readAsDataURL(bl); }); i++;
      await new Promise(z => { const t = db.transaction('photos', 'readwrite'); t.objectStore('photos').put({ id, t: R, ts: T0 + i * 9e5, lat: 37 + i * 1e-3, lng: 128 + i * 1e-3, blob: bl, thumb: th, ...(fav ? { fav: 1 } : {}) }); t.oncomplete = z; }); }
    db.close(); if (o.auto) s('coverAuto:' + key, { id: o.auto, n: o.ph.length, v: 2 }); if (o.hand) s('walkCover:' + key, o.hand);
  }, o);
  const key = o.solo ? 'cvday1' : 'album_cvtest'; await p.goto(BASE + '?my=1&t=' + key, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.sy-up img, .ts-sy img, img[data-pid]', { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(o.wait || 7000); await p.screenshot({ path: path.join(HERE, `shots/cv-${o.name}.png`) });
  if (o.again) { await p.addInitScript(() => { const S = Storage.prototype.setItem; window.__sets = 0; Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('coverAuto:')) window.__sets++; return S.call(this, k, v); }; }); await p.waitForTimeout(3000); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(o.wait || 7000); }
  const r = await p.evaluate(key => ({ sets: window.__sets || 0, a: JSON.parse(localStorage.getItem('coverAuto:' + key) || 'null'), hand: JSON.parse(localStorage.getItem('walkCover:' + key) || 'null'), det: window.__det || 0, top: (document.querySelector('.ts-sy img') || document.querySelector('img[data-pid]') || { dataset: {} }).dataset.pid || null }), key);
  r.errs = errs; await c.close(); return r;
}
const PH = [['pet1', 'pet'], ['pet2', 'pet'], ['book1', 'book'], ['field1', 'field']];
{ const r = await open({ name: 'trip', ph: PH, auto: 'pet1' }); ok('여행 · 강아지로 골라 둔 대표를 풍경으로 바꿈(화면도)', r.a && r.a.id === 'field1' && r.a.ob === 1 && r.top === 'field1' && !r.errs.length, r); }
{ const r = await open({ name: 'new', ph: PH }); ok('여행 · 처음 고를 때도 강아지·책은 안 뽑음', r.a && r.a.id === 'field1' && r.top === 'field1' && !r.errs.length, r); }
{ const r = await open({ name: 'keep', ph: [['f1', 'field'], ['f2', 'field'], ['pet1', 'pet']], auto: 'f2' }); ok('괜찮은 대표는 그대로, 물체 찾기는 한 번만', r.a && r.a.id === 'f2' && r.a.ob === 1 && r.det === 1 && !r.errs.length, r); }
{ const r = await open({ name: 'allpet', ph: [['pet1', 'pet'], ['pet2', 'pet']], auto: 'pet1' }); ok('강아지 사진뿐인 여행은 있던 대표 그대로', r.a && r.a.id === 'pet1' && !r.errs.length, r); }
{ const r = await open({ name: 'hand', ph: PH, hand: 'pet1' }); ok('사람이 고른 대표는 강아지여도 안 바꿈', r.hand === 'pet1' && r.top === 'pet1' && !r.errs.length, r); }
{ const r = await open({ name: 'off', ph: PH, auto: 'pet1', noDet: true }); ok('물체 찾기를 못 받으면 예전 대표 그대로, 오류 없음', r.a && r.a.id === 'pet1' && !r.errs.length, r); }
{ const r = await open({ name: 'daily', ph: PH, auto: 'pet1', solo: true, mode: 'daily' }); ok('일상 기록의 강아지 대표는 그대로(물체 찾기 안 함)', r.a && r.a.id === 'pet1' && r.det === 0 && !r.errs.length, r); }
{ const r = await open({ name: 'fav', ph: [['pet1', 'pet', 1], ['f1', 'field'], ['f2', 'field']], again: true }); ok('하트 누른 강아지도 여행 대표는 아님, 다시 열어도 새로 안 고름', r.a && r.a.id !== 'pet1' && r.a.ob === 1 && r.sets === 0 && r.det === 0 && !r.errs.length, r); }
{ const r = await open({ name: 'allpet2', ph: [['pet1', 'pet'], ['pet2', 'pet']], auto: 'pet2' }); ok('강아지뿐이면 다른 강아지로도 안 바꿈', r.a && r.a.id === 'pet2' && !r.errs.length, r); }
await b.close(); srv.close(); console.log(bad ? `❌ ${bad}개 실패` : '✅ 대표 사진 물체 시험 모두 됨'); process.exit(bad ? 1 : 0);
