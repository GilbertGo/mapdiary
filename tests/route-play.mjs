// 판 -678 걸은 길이 차례로 그려짐(routePlay) 시험 — run.mjs 뒤에 따로 돌아요. 바깥 요청은 막고, 길 점은 지어낸 자리
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
let bad = 0; const ok = (n, v, x) => { console.log((v ? '✅ ' : '❌ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x))); if (!v) bad++; };
const b = await chromium.launch(), T0 = Date.UTC(2026, 10, 17, 3, 15), ID = 'rtplay1';
const loop = (n = 120) => Array.from({ length: n + 1 }, (_, i) => { const a = -2 * Math.PI * i / n; return [+(37.5 + .0011 * Math.sin(a)).toFixed(6), +(126.7 + .0021 * Math.cos(a)).toFixed(6), T0 + i * 8300, 20, 1]; });
const oneway = () => loop(120).slice(0, 61);
async function open(track, opt = {}) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block', reducedMotion: opt.still ? 'reduce' : 'no-preference' });
  await c.route('**/*', r => { const u = r.request().url(); if (u.startsWith(BASE)) return r.continue();
    if (/leaflet\.min\.js|leaflet\.js/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
    if (/leaflet.*\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css', headers: { 'access-control-allow-origin': '*' } });
    if (/mqtt/.test(u)) return r.fulfill({ body: 'window.mqtt={connect(){return{on(){},subscribe(){},unsubscribe(){},publish(){},end(){}}}}', contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } });
    return r.abort(); });
  await c.addInitScript(([id, tr, live]) => { if (localStorage.getItem('rtSeed')) return; const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('track:' + id, tr); s('walkMode:' + id, 'trek'); s('trackName:' + id, '12:15 걷기'); s('rtSeed', 1); if (live) s('walkNow', id); }, [ID, track, !!opt.live]);
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(BASE + '?my=1&t=' + ID, { waitUntil: 'domcontentloaded' }); return { c, p, errs };
}
const nums = p => p.$$eval('.vw-3 b', e => e.map(x => x.textContent)), st = p => p.$eval('.vw-mapw .mapbox', e => e.dataset.rt || '');
{ const { c, p, errs } = await open(loop()); await p.waitForSelector('.vw-mapw .mapbox[data-rt=play]', { timeout: 30000 });
  await p.waitForTimeout(1700); const mid = await nums(p); await p.screenshot({ path: path.join(HERE, 'shots/rt-1-mid.png') });
  await p.waitForSelector('.vw-mapw .mapbox[data-rt=done]', { timeout: 30000 }); const end = await nums(p); await p.waitForTimeout(1900); await p.screenshot({ path: path.join(HERE, 'shots/rt-2-done.png') });
  ok('그려지는 동안 거리·시간이 같이 올라가고 끝나면 원래 숫자', parseFloat(mid[0]) < parseFloat(end[0]) && end[1] === '16:36' && mid[1] < end[1], { mid, end });
  ok('다 그려지면 옅은 빛이 가는 쪽으로 흐름', await p.$$eval('.leaflet-rtFlow-pane path', e => e.length) >= 12);
  const before = await p.evaluate(id => localStorage.getItem('track:' + id), ID);
  await p.click('.rt-re'); ok('다시 보기 단추 = 처음부터 다시', await st(p) === 'play'); await p.waitForSelector('.mapbox[data-rt=done]', { timeout: 30000 });
  ok('다시 봐도 숫자는 원래대로', JSON.stringify(await nums(p)) === JSON.stringify(end), await nums(p));
  const bx = await (await p.$('.vw-mapw .mapbox')).boundingBox(); await p.evaluate(() => document.querySelector('.vw-mapw .mapbox').dispatchEvent(new Event('x'))); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height - 60); await p.waitForTimeout(400);
  ok('지도를 누르면 다시 그리지 않고 그 지점 숫자', await st(p) === 'done');
  ok('길 자료는 그대로 · 화면 오류 없음', before === await p.evaluate(id => localStorage.getItem('track:' + id), ID) && !errs.length, errs); await c.close(); }
{ const { c, p, errs } = await open(oneway()); await p.waitForSelector('.mapbox[data-rt=done]', { timeout: 40000 }); await p.waitForTimeout(300); const L = await p.$$eval('.rt-lb', e => e.map(x => x.textContent)); await p.screenshot({ path: path.join(HERE, 'shots/rt-3-oneway.png') });
  ok('출발·도착이 다르면 이름표 둘', L.join() === '출발,도착' && !errs.length, { L, errs }); await c.close(); }
{ const { c, p, errs } = await open(loop(), { still: true }); await p.waitForSelector('.rt-arrow', { timeout: 30000 }); await p.waitForTimeout(600); await p.screenshot({ path: path.join(HERE, 'shots/rt-4-still.png') });
  ok('움직임 줄이기 = 움직이지 않고 화살표', !(await st(p)) && !(await p.$('.rt-re')) && !errs.length, errs); await c.close(); }
{ const { c, p, errs } = await open(loop(6000)); await p.waitForSelector('.mapbox[data-rt=play]', { timeout: 40000 }); const t = Date.now(); await p.waitForSelector('.mapbox[data-rt=done]', { timeout: 40000 }); ok('점 6천 개인 길도 5초 안에 다 그려짐', Date.now() - t < 5000 && !errs.length, { ms: Date.now() - t, errs }); await c.close(); }
{ const { c, p, errs } = await open(loop(), { live: true }); await p.waitForSelector('.vw-mapw .leaflet-map-pane', { timeout: 30000, state: 'attached' }); await p.waitForTimeout(900); ok('기록 중인 길은 그리기 없이 그대로', !(await st(p)) && !errs.length, { s: await st(p), errs }); await c.close(); }
{ // 걷다가 차로 간 뒤 다시 걷기 + 공유 그림
  const w = loop().slice(0, 60), l = w[59], car = Array.from({ length: 40 }, (_, i) => [+(l[0] + .0012 * (i + 1)).toFixed(6), +(l[1] - .0015 * (i + 1)).toFixed(6), l[2] + (i + 1) * 10000, 20, 0]), e = car[39], w2 = Array.from({ length: 60 }, (_, i) => [+(e[0] + .0001 * (i + 1)).toFixed(6), +(e[1] + .00012 * (i + 1)).toFixed(6), e[2] + (i + 1) * 12000, 20, 1]);
  const { c, p, errs } = await open([...w, ...car, ...w2]); await p.waitForSelector('.mapbox[data-rt=done]', { timeout: 40000 }); await p.waitForTimeout(400); await p.screenshot({ path: path.join(HERE, 'shots/rt-5-car.png') });
  ok('차로 간 길이 섞여도 끝까지 그려짐', !errs.length, errs);
  await p.click('.vw-bar button[aria-label="공유"]'); await p.waitForTimeout(5000); await p.screenshot({ path: path.join(HERE, 'shots/rt-6-share.png') }); ok('공유 그림을 만들 때 오류 없음', !errs.length, errs); await c.close(); }
{ const { c, p, errs } = await open(loop()); await p.waitForSelector('.mapbox[data-rt=done]', { timeout: 40000 }); await p.click('.vw-bar button[aria-label="공유"]'); await p.waitForTimeout(5000); await p.screenshot({ path: path.join(HERE, 'shots/rt-7-share.png') }); ok('한 바퀴 돈 길 공유 그림', !errs.length, errs); await c.close(); }
{ // 점검자: 비행이 낀 길 화살표 · 왕복 길 · 껐다 켠 뒤 빛
  const w = loop().slice(0, 60), l = w[59], w2 = Array.from({ length: 60 }, (_, i) => [+(33.5 + .0002 * i).toFixed(6), +(126.5 + .0002 * i).toFixed(6), l[2] + 4200000 + i * 12000, 20, 1]);
  const { c, p, errs } = await open([...w, ...w2], { still: true }); await p.waitForSelector('.vw-mapw .leaflet-rtFull-pane path', { timeout: 30000, state: 'attached' }); await p.waitForTimeout(900); await p.screenshot({ path: path.join(HERE, 'shots/rt-8-fly.png') });
  const far = await p.evaluate(() => { const box = document.querySelector('.vw-mapw .mapbox').getBoundingClientRect(); return [...document.querySelectorAll('.rt-arrow')].map(e => { const r = e.getBoundingClientRect(); return (r.top + r.height / 2 - box.top) / box.height; }).filter(y => y > .3 && y < .7).length; });
  ok('비행 길 가운데 허공엔 화살표 없음', far === 0 && !errs.length, { far, errs }); await c.close(); }
{ const go = loop().slice(0, 50), back = go.slice().reverse().map((q, i) => [q[0], q[1], go[49][2] + (i + 1) * 9000, 20, 1]); const { c, p, errs } = await open([...go, ...back]); await p.waitForSelector('.mapbox[data-rt=done]', { timeout: 40000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(300); const on = await p.$$eval('.leaflet-rtFlow-pane path', e => e.length); ok('화면을 껐다 켜도 흐르던 빛이 안 사라짐', on >= 12 && !errs.length, { on, errs });
  await p.click('.vw-bar button[aria-label="공유"]'); await p.waitForTimeout(5000); await p.screenshot({ path: path.join(HERE, 'shots/rt-9-back.png') }); ok('왕복 길 공유 그림', !errs.length, errs); ok('창에 덮이면 빛이 쉼', !(await p.$('.leaflet-rtFlow-pane path')) ); await c.close(); }
// 판 -680 여행 결과의 경로 보기: 사진 있는 걷기 하루 · 이틀 여행 · 비행 낀 날
async function trip(days, opt = {}) {   // days: [{ id, tr, ph: [길 점 번호] }]
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block', reducedMotion: opt.still ? 'reduce' : 'no-preference' });
  await c.route('**/*', r => { const u = r.request().url(); if (u.startsWith(BASE)) return r.continue(); const H = { 'access-control-allow-origin': '*' };
    if (/leaflet\.min\.js|leaflet\.js/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript', headers: H }); if (/leaflet.*\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css', headers: H });
    if (/mqtt/.test(u)) return r.fulfill({ body: 'window.mqtt={connect(){return{on(){},subscribe(){},unsubscribe(){},publish(){},end(){}}}}', contentType: 'text/javascript', headers: H }); return r.abort(); });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(BASE + 'privacy.html');
  await p.evaluate(async days => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); const cv = document.createElement('canvas'); cv.width = 640; cv.height = 480; const g = cv.getContext('2d');
    const db = await new Promise((res, rej) => { const r = indexedDB.open('baldojang', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }).createIndex('t', 't'); r.onsuccess = () => res(r.result); r.onerror = rej; });
    let n = 0; for (const d of days) { s('track:' + d.id, d.tr); s('walkMode:' + d.id, days.length > 1 ? 'travel' : 'trek'); s('trackName:' + d.id, days.length > 1 ? '시험 여행 ' + (days.indexOf(d) + 1) + '일차' : '숲길 걷기');
      for (const i of d.ph) { const q = d.tr[i]; g.fillStyle = `hsl(${n * 47} 60% 70%)`; g.fillRect(0, 0, 640, 240); g.fillStyle = `hsl(${n * 47 + 90} 45% 45%)`; g.fillRect(0, 240, 640, 240); g.fillStyle = '#fff'; g.font = '90px sans-serif'; g.fillText(String(++n), 290, 280);
        const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .8)); await new Promise(res => { const tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').put({ id: 'tp' + n, t: d.id, ts: q[2] + 137, lat: q[0], lng: q[1], blob, thumb: cv.toDataURL('image/jpeg', .5) }); tx.oncomplete = res; }); }
      if (days.length > 1) s('walkAlbum:' + d.id, 'album_rt'); }
    if (days.length > 1) s('albums', [{ id: 'album_rt', name: '시험 여행', mode: 'travel', days: days.map(d => d.id) }]); db.close(); }, days);
  await p.goto(BASE + '?my=1&t=' + (days.length > 1 ? 'album_rt' : days[0].id), { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.ts-seg button', { timeout: 40000, state: 'attached' }); await p.waitForTimeout(1500); return { c, p, errs };
}
const openRv = p => p.evaluate(() => { const B = [...document.querySelectorAll('button, a')].filter(e => e.textContent.trim().startsWith('경로') && e.getClientRects().length); (B.find(e => e.closest('.ts-sy')) || B[0]).click(); });   // 요약 화면의 '경로 보기', 없으면 위쪽 '사진 | 경로'
const solid = p => p.$$eval('.leaflet-tsDone-pane path', e => e.filter(x => !x.getAttribute('stroke-dasharray')).reduce((a, x) => a + x.getTotalLength(), 0)), rts = p => p.$eval('.ts-map', e => e.dataset.rt || ''), curK = p => p.$eval('.rv-c.on', e => e.dataset.k).catch(() => '');
const stayAt = [40, 120, 200], PH = [], L1 = []; { let add = 0; loop(240).forEach((q, i) => { const p = [+(37.5 + (q[0] - 37.5) * 5).toFixed(6), +(126.7 + (q[1] - 126.7) * 5).toFixed(6)]; L1.push([...p, q[2] + add, 20, 1]); if (stayAt.includes(i)) for (let k = 1; k <= 16; k++) { add += 60000; if (k % 4 === 1) PH.push(L1.length); L1.push([+(p[0] + .00001 * (k % 3)).toFixed(6), +(p[1] + .00001 * (k % 2)).toFixed(6), q[2] + add, 20, 1]); } }); }   // 세 곳에서 16분씩 머물며 넉 장씩
{ const { c, p, errs } = await trip([{ id: ID, tr: L1, ph: PH }]); await openRv(p); await p.waitForFunction(() => document.querySelector('.ts-map').dataset.rt === 'play', null, { timeout: 10000 }).catch(() => {}); ok('경로 보기를 열면 그날 길이 그려지기 시작', await rts(p) === 'play', await rts(p));
  await p.waitForTimeout(1300); const a = await solid(p); await p.screenshot({ path: path.join(HERE, 'shots/rt-10-route.png') }); await p.waitForTimeout(700); const d = await solid(p); ok('선이 점점 길어짐', d > a && a > 0, { a, d });
  await p.waitForFunction(() => !document.querySelector('.ts-map').dataset.rt, null, { timeout: 10000 }); await p.waitForTimeout(400); const k1 = await curK(p); await p.waitForSelector('.leaflet-tsFlow-pane path', { timeout: 9000, state: 'attached' }); await p.waitForTimeout(900); await p.screenshot({ path: path.join(HERE, 'shots/rt-11-route-flow.png') });
  ok('끝나면 보던 곳에 자리 잡고 빛이 흐름', !!k1 && !errs.length, { k1, errs });
  await p.click('.rv-play'); await p.waitForTimeout(300); const fl = await p.$$eval('.leaflet-tsFlow-pane path', e => e.length); await p.waitForTimeout(2500); ok('▶ 따라가기는 그대로 다음 곳으로', await curK(p) !== k1 && fl === 0, { k: await curK(p), fl });
  await p.evaluate(() => [...document.querySelectorAll('.ts-seg button')].find(e => e.textContent.includes('사진')).click()); await p.waitForTimeout(900); ok('사진 보기로 가면 빛도 멈춤', !(await p.$('.leaflet-tsFlow-pane path'))); await openRv(p); await p.waitForTimeout(500); ok('같은 날을 다시 열면 또 그리지 않음', await rts(p) === '' && !errs.length, errs); await c.close(); }
{ const { c, p, errs } = await trip([{ id: ID, tr: L1, ph: PH }]); await openRv(p); await p.waitForFunction(() => document.querySelector('.ts-map').dataset.rt === 'play', null, { timeout: 10000 }); await p.waitForTimeout(700); const k0 = await curK(p); await p.click('.rv-play'); await p.waitForTimeout(250); ok('그리는 중 ▶를 누르면 바로 그만두고 따라감', await rts(p) === '' && await curK(p) !== k0 && !errs.length, { k0, k: await curK(p), errs }); await c.close(); }
{ const D2 = L1.map(q => [+(q[0] + .02).toFixed(6), q[1], q[2] + 864e5, 20, 1]), { c, p, errs } = await trip([{ id: 'rtd1', tr: L1, ph: PH }, { id: 'rtd2', tr: D2, ph: PH }]); await openRv(p); await p.waitForFunction(() => document.querySelector('.ts-map').dataset.rt === 'play', null, { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(HERE, 'shots/rt-12-trip.png') });
  await p.waitForFunction(() => !document.querySelector('.ts-map').dataset.rt, null, { timeout: 10000 }); await p.waitForTimeout(700); ok('이틀 여행도 첫날 길부터', (await curK(p)).startsWith('0-') && !errs.length, { k: await curK(p), errs }); await c.close(); }
{ const go = L1.slice(0, 60), l = go[59], fw = L1.slice(100, 160).map(q => [+(q[0] - 4).toFixed(6), q[1], q[2] - L1[100][2] + l[2] + 42e5, 20, 1]), { c, p, errs } = await trip([{ id: ID, tr: [...go, ...fw], ph: [...PH.filter(i => i < 60), ...PH.filter(i => i > 100 && i < 160).map(i => i - 40)] }]); await openRv(p); await p.waitForTimeout(900); ok('비행이 있는 날은 예전 하늘길 그대로', await rts(p) === '' && !!(await curK(p)) && !errs.length, { r: await rts(p), errs }); await c.close(); }
{ const { c, p, errs } = await trip([{ id: ID, tr: L1, ph: PH }], { still: true }); await openRv(p); await p.waitForTimeout(6000); ok('움직임 줄이기면 그리기도 빛도 없음', await rts(p) === '' && !(await p.$('.leaflet-tsFlow-pane path')) && !!(await curK(p)) && !errs.length, errs); await c.close(); }
{ // 점검자: 다가가는 화면을 손으로 끊어도 빛이 다시 나옴
  const { c, p, errs } = await trip([{ id: ID, tr: L1, ph: PH }]); await openRv(p); await p.waitForFunction(() => document.querySelector('.ts-map').dataset.rt === 'play', null, { timeout: 10000 }); await p.waitForFunction(() => !document.querySelector('.ts-map').dataset.rt, null, { timeout: 10000 }); await p.waitForTimeout(350);
  await p.mouse.move(195, 300); await p.mouse.down(); await p.mouse.move(215, 310, { steps: 4 }); await p.mouse.up(); await p.waitForSelector('.leaflet-tsFlow-pane path', { timeout: 9000, state: 'attached' }).catch(() => {}); ok('다가가는 중 지도를 만져도 빛이 다시 흐름', !!(await p.$('.leaflet-tsFlow-pane path')) && !errs.length, errs); await c.close(); }
{ // 점검자: 1일차 빛이 나온 뒤 비행 날로 넘기고 껐다 켜도 앞 날 빛이 안 나옴
  const g2 = L1.slice(0, 60).map(q => [q[0], q[1], q[2] + 864e5, 20, 1]), l = g2[59], f2 = L1.slice(100, 160).map(q => [+(q[0] - 4).toFixed(6), q[1], q[2] - L1[100][2] + l[2] + 42e5, 20, 1]);
  const { c, p, errs } = await trip([{ id: 'rtd1', tr: L1, ph: PH }, { id: 'rtd2', tr: [...g2, ...f2], ph: [...PH.filter(i => i < 60), ...PH.filter(i => i > 100 && i < 160).map(i => i - 40)] }]); await openRv(p); await p.waitForSelector('.leaflet-tsFlow-pane path', { timeout: 15000, state: 'attached' });
  await p.evaluate(() => document.querySelector('.rv-c[data-k^="1-"]').click()); await p.waitForTimeout(5500); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(1200); ok('비행 날엔 앞 날 길의 빛이 되살아나지 않음', !(await p.$('.leaflet-tsFlow-pane path')) && (await curK(p)).startsWith('1-') && !errs.length, { k: await curK(p), errs }); await c.close(); }
{ // 그리는 동안·끝난 뒤·다음 곳으로 넘긴 뒤에도 지도 확대는 그대로(판 -601 '어지러워')
  const gap = p => p.evaluate(() => { const e = [...document.querySelectorAll('.ts-map .ts-pin')].map(x => x._leaflet_pos).filter(Boolean); return e.length > 1 ? Math.round(Math.hypot(e[0].x - e[1].x, e[0].y - e[1].y)) : 0; });
  const { c, p, errs } = await trip([{ id: ID, tr: L1, ph: PH }]); await openRv(p); await p.waitForFunction(() => document.querySelector('.ts-map').dataset.rt === 'play', null, { timeout: 10000 }); await p.waitForTimeout(1700); const a = await gap(p); await p.waitForFunction(() => !document.querySelector('.ts-map').dataset.rt, null, { timeout: 10000 }); await p.waitForTimeout(1700); const e = await gap(p); await p.click('.rv-play'); await p.waitForTimeout(2900); const n = await gap(p);
  ok('지도 확대는 처음부터 끝까지 그대로', a > 0 && a === e && e === n && !errs.length, { a, e, n, errs }); await c.close(); }
{ // 그리는 중에 넘겨도 확대 그대로
  const gap = p => p.evaluate(() => { const e = [...document.querySelectorAll('.ts-map .ts-pin')].map(x => x._leaflet_pos).filter(Boolean); return e.length > 1 ? Math.round(Math.hypot(e[0].x - e[1].x, e[0].y - e[1].y)) : 0; });
  const { c, p, errs } = await trip([{ id: ID, tr: L1, ph: PH }]); await openRv(p); await p.waitForFunction(() => document.querySelector('.ts-map').dataset.rt === 'play', null, { timeout: 10000 }); await p.waitForTimeout(1700); const a = await gap(p); await p.evaluate(() => document.querySelectorAll('.rv-c')[1].click()); await p.waitForTimeout(2900); const n = await gap(p); ok('그리는 중 다음 곳으로 넘겨도 확대는 그대로', a > 0 && a === n && !errs.length, { a, n, errs }); await c.close(); }
await b.close(); srv.close(); console.log(bad ? `❌ ${bad}개 실패` : '✅ 길 그려지기 시험 모두 됨'); process.exit(bad ? 1 : 0);
