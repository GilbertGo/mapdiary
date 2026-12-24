// 판 -695 기록 중 '오늘' 화면(다닌 길 + 같이 간 사람 위치) · 화면 켜두기 문구 없음 · 위치 못 보낼 때 사실대로 · 가족에게 고른 사진만
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const EX = ['trackLoad', 'photoPut', 'photoList', 'trRoom', 'trSet', 'trLoad', 'trMe', 'planSave', 'famSend', 'guestAuto', 'guestDrop', 'guestLink', 'trLocErr', 'todayRows', 'recDelAsk', 'tsLoad', 'tsSet', 'cnMain'];
// 선명한 지도(MapLibre)는 가짜로: 바탕을 바꿀 때 남아서 구글을 덮는지 봐요
const FGL = "async function koMapLayer(hanja, o) { const Y = L.Layer.extend({ onAdd(m) { this._c = L.DomUtil.create('div', 'fakegl', m.getPane('tilePane')); }, onRemove() { this._c.remove(); }, getContainer() { return this._c; }, getMaplibreMap() { return this._mm || (this._mm = { on(e, f) { if (e === 'idle') setTimeout(f, 200); }, off() {}, isStyleLoaded: () => false, once() {}, getStyle: () => ({ layers: [] }), querySourceFeatures: () => [1], getContainer: () => this._c, getCanvas: () => this._c, resize() {} }); } }); return new Y();";
let TILE = 1;
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  if (f.endsWith(path.sep + 'index.html')) { const h = fs.readFileSync(f, 'utf8').replace('async function koMapLayer(hanja, o) {', () => FGL), i = h.lastIndexOf('</script>'); return r.end(h.slice(0, i) + `\n;window.__T={${EX.join(',')}};\n` + h.slice(i)); } fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
let bad = 0; const ok = (n, c, m) => { console.log(`${c ? '✅' : '❌'} ${n}${c ? '' : ' — ' + JSON.stringify(m)}`); if (!c) bad++; };
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const DB = {}, AI = []; let SLOW = 0;
async function open(native, V) {
  const cx = await br.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 2, locale: 'ko-KR', timezoneId: 'Asia/Seoul', hasTouch: true, serviceWorkers: 'block' }), puts = [];
  await cx.route(u => !u.href.startsWith(BASE), async r => { const q = r.request(), u = q.url(), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (/leaflet\.min\.(js|css)/.test(u)) return r.fulfill({ path: path.join(LF, /\.js/.test(u) ? 'leaflet.js' : 'leaflet.css'), headers: h });
    if (/mqtt|kakao/.test(u) && /\.js/.test(u)) return r.fulfill({ body: /mqtt/.test(u) ? 'window.mqtt={connect:()=>({on(){},once(){},subscribe(){},unsubscribe(){},publish(){},end(){}})}' : '', contentType: 'text/javascript', headers: h });
    if (/identitytoolkit|securetoken/.test(u)) return r.fulfill({ json: { idToken: 'a.e30.b', refreshToken: 'r', localId: 'u1', expiresIn: '3600', id_token: 'a.e30.b', refresh_token: 'r', user_id: 'u1' }, headers: h });
    if (/tile\.googleapis/.test(u)) { if (/2dtiles/.test(u) && !TILE) return r.abort(); if (/createSession/.test(u)) return r.fulfill({ json: { session: 's1', expiry: String(Math.floor(Date.now() / 1000) + 9e5) }, headers: h }); if (/viewport/.test(u)) return r.fulfill({ json: { copyright: 'Map data ©Google' }, headers: h }); return r.fulfill({ body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64'), contentType: 'image/png', headers: h }); }
    if (/mpd-ai/.test(u)) { AI.push(1); return r.fulfill({ json: {}, headers: h }); }
    if (/firestore/.test(u) && /rooms\/gv/.test(decodeURIComponent(u))) { const k = decodeURIComponent(new URL(u).pathname).split('/documents/')[1], m = q.method(); puts.push([m, u]);
      if (m === 'OPTIONS') return r.fulfill({ body: '', headers: h }); if (m === 'PATCH') { DB[k] = JSON.parse(q.postData()).fields; return r.fulfill({ json: { fields: {} }, headers: h }); }
      if (m === 'DELETE') { if (SLOW) await new Promise(z => setTimeout(z, SLOW)); delete DB[k]; return r.fulfill({ json: {}, headers: h }); }
      if (m === 'GET') return DB[k] ? r.fulfill({ json: { fields: DB[k] }, headers: h }) : r.fulfill({ status: 404, json: {}, headers: h }); }
    if (/firestore/.test(u)) { puts.push([q.method(), u]); if (/rooms\/gv/.test(u) || /rooms%2Fgv/.test(u)) return r.fulfill({ json: { fields: {} }, headers: h }); }
    return r.abort(); });
  await cx.addInitScript(n => { window.__wk = 0; try { Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { window.__wk++; if (!n) throw 0; return { addEventListener() {}, release() {} }; } }, configurable: true }); } catch {}
    window.__gw = []; Object.defineProperty(navigator, 'geolocation', { value: { watchPosition(a, b) { window.__gw.push([a, b]); return window.__gw.length; }, clearWatch() {}, getCurrentPosition(a, b) { b && b({ code: 2 }); } }, configurable: true });
    if (n) { window.MD_NATIVE = true; window.MD_APP = { mode: '', name: 'MPD', noti: '다닌 길' }; } }, native);
  const pg = await cx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.puts = puts; pg.errs = errs; if (V) { await pg.goto(BASE + V); return pg; }
  await pg.goto(BASE + 'privacy.html');
  await pg.evaluate(() => { const now = Date.now(), t0 = Math.max(now - 3 * 36e5, new Date().setHours(0, 1, 0, 0)), W = (now - t0) / 100, T = []; const go = (a, b, i0, i1) => { for (let i = i0; i <= i1; i++) { const r = (i - i0) / (i1 - i0); T.push([+(a[0] + (b[0] - a[0]) * r).toFixed(6), +(a[1] + (b[1] - a[1]) * r).toFixed(6), Math.round(t0 + i * W), 20, 1]); } };
    const A = [33.45, 126.56], B = [33.459, 126.57], C = [33.455, 126.58], E = [33.452, 126.584]; go(A, B, 0, 20); go(B, B, 21, 50); go(B, C, 51, 60); go(C, C, 61, 85); go(C, E, 86, 98);
    const sp = [{ k: 'stay', n: '10:00 들른 곳', lat: B[0], lng: B[1], ts: t0 + 21 * W, te: t0 + 50 * W }, { k: 'stay', n: '11:00 들른 곳', lat: C[0], lng: C[1], ts: t0 + 61 * W, te: t0 + 85 * W }];
    const d = new Date(now), ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const S = { 'track:w_now': T, 'trackName:w_now': '제주 1일차', 'walkMode:w_now': 'travel', walkNow: 'w_now', walkAt: t0, 'walkSpots:w_now': sp, 'walkTz:w_now': 'Asia/Seoul', 'walkAlbum:w_now': 'album_j', albums: [{ id: 'album_j', name: '제주', mode: 'travel', days: ['w_now'], at: t0, last: now }], 'planAlbum:pj': 'album_j', nick: '민석', homeStyle: 'my', homeMyNew: 1, onb: 1, locOk: 1, locIntro: 1, batAsk: ymd,
      tripPlans: [{ id: 'pj', name: '제주', start: ymd, nd: 3, at: 1, u: 1, room: { code: 'tabcdefgh1234567', mk: 1 }, it: [{ id: 'a', d: 0, n: '공항', k: 'spot', lat: 33.45, lng: 126.56 }] }] };
    for (const [k, v] of Object.entries(S)) localStorage.setItem(k, JSON.stringify(v)); window.__t0 = t0; localStorage.setItem('__t0', String(t0)); });
  await pg.goto(BASE + '?my=1'); await pg.waitForFunction(() => window.__T);
  await pg.evaluate(async () => { const t0 = +localStorage.getItem('__t0'), W = (Date.now() - t0) / 100, mk = async (id, i, col, ll) => { const c = document.createElement('canvas'); c.width = 320; c.height = 240; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 320, 240); x.fillStyle = '#fff'; x.fillRect(i, 40, 60, 80); const blob = await new Promise(z => c.toBlob(z, 'image/jpeg')); await __T.photoPut({ id, t: 'w_now', ts: Math.round(t0 + i * W), lat: ll[0], lng: ll[1], blob, thumb: c.toDataURL('image/jpeg'), m: '' }); };
    await mk('p1', 25, '#7a9', [33.459, 126.57]); await mk('p2', 35, '#97a', [33.459, 126.57]); await mk('p3', 55, '#a97', [33.457, 126.575]); await mk('p4', 70, '#79a', [33.455, 126.58]);
    const R = await __T.trRoom('tabcdefgh1234567'), n = Date.now(); await __T.trSet('room:' + R.rid, { v: 1, tc: [], tp: [], tm: [], last: {}, tl: [{ id: 'm1', by: 'm1', nm: '민준', lat: 33.4535, lng: 126.588, at: n - 60000, acc: 12 }, { id: 'm2', by: 'm2', nm: '서연', lat: 33.449, lng: 126.579, at: n - 40 * 60000, acc: 12 }, { id: 'm3', by: 'm3', nm: '끈사람', lat: 33.449, lng: 126.579, at: n, off: 1 }] });
    localStorage.setItem('tripLoc:' + R.rid, 'true'); });
  await pg.goto(BASE + '?walk=1'); await pg.waitForFunction(() => window.__T); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { window.__gw.forEach(w => w[0]({ coords: { latitude: 33.452, longitude: 126.584, accuracy: 10, altitude: 20 }, timestamp: Date.now() })); }); await pg.waitForTimeout(3500);
  return pg;
}
const shot = async (pg, n, full) => { fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true }); await pg.screenshot({ path: path.join(HERE, `shots/${n}.png`), fullPage: !!full }); };
try {
  let pg = await open(true);
  const r = await pg.evaluate(() => ({ t: document.querySelector('#app').innerText, n: document.querySelectorAll('.td-row').length, leg: [...document.querySelectorAll('.td-leg')].map(e => e.innerText), ph: document.querySelectorAll('.td-row [data-pid], .td-leg [data-pid]').length, men: [...document.querySelectorAll('.tl-row')].map(e => e.innerText.replace(/\n/g, ' ')), pin: document.querySelectorAll('.td-pin').length, man: document.querySelectorAll('.td-man').length, wk: window.__wk, more: !!document.querySelector('details.td-more:not([open])') }));
  await shot(pg, 'today', true);
  ok('앱: 화면 켜두기 문구 없음 · 화면을 붙잡지 않음', !/화면을 켜두고|화면이 꺼지면/.test(r.t) && r.wk === 0, r);
  ok('출발 + 머문 두 곳이 시간 차례로, 지도 번호와 같음', r.n === 3 && r.pin === 3 && /출발/.test(r.t), r);
  ok('사이 이동 줄 · 지금 이동 중', r.leg.length === 3 && /지금 이동 중/.test(r.leg[2]), r.leg);
  ok('찍은 사진은 하나도 안 숨김', r.ph === 4, r.ph);
  ok('짐작한 곳 이름 안 씀', !/들른 곳/.test(r.t), r.t.slice(0, 400));
  ok('일행 둘: 거리와 언제 위치인지, 끈 사람은 안 보임', r.men.length === 2 && /민준.*나와 .*m/.test(r.men[0]) && /서연.*있던 곳/.test(r.men[1]) && r.man === 2, r.men);
  ok('잘 안 쓰는 버튼은 더 보기 안에', r.more, 0);
  const bt = await pg.evaluate(() => { const T = () => [...document.querySelectorAll('#app button')].map(b => b.textContent).join('|'); const web = T(), had = window.mdNativePhotos; return { web, had: !!had, all: document.querySelector('#app').textContent }; });
  ok('사진·동영상 찍기 버튼 없음', !/사진 찍기|동영상 찍기|휴대폰에도 저장/.test(bt.all) && /좋은 곳 남기기/.test(bt.all) && /가족에게 사진 골라 보내기/.test(bt.all), bt.web);
  ok('불러오기는 사진첩을 저절로 못 보는 웹·예전 앱에만', bt.had !== /불러오기/.test(bt.web), bt);
  const vis = await pg.evaluate(() => { const b = document.querySelector('.mapbox').getBoundingClientRect(), i = e => { const x = e.getBoundingClientRect(), cx = x.x + x.width / 2, cy = x.y + x.height / 2; return cx > b.x && cx < b.right && cy > b.y && cy < b.bottom; }; return [[...document.querySelectorAll('.td-pin')].every(i), i([...document.querySelectorAll('.td-man')].find(e => /민준/.test(e.textContent)))]; });
  ok('처음 열면 오늘 길과 지금 있는 일행이 한눈에', vis[0] && vis[1], vis);
  // 위치 권한이 꺼지면 사실대로
  await pg.evaluate(() => window.__gw.forEach(w => w[1] && w[1]({ code: 1 }))); await pg.waitForTimeout(800);
  const p1 = await pg.evaluate(async () => { const b = document.querySelector('.tr-sw'); const t = b && b.innerText; b && b.click(); await new Promise(z => setTimeout(z, 200)); const f = document.querySelector('.save-fail'), x = f && f.innerText; f && f.remove(); return { t, x }; });
  ok('권한이 꺼지면 켜짐이라고 하지 않고 까닭을 말함', /못 보내고/.test(p1.t || '') && /권한이 꺼져/.test(p1.x || ''), p1);
  { const G = () => pg.evaluate(() => ({ g: document.querySelectorAll('.mapbox .g-logo').length, t: [...document.querySelectorAll('.mapbox img.leaflet-tile')].filter(i => /tile\.googleapis/.test(i.src)).length, go: document.querySelectorAll('.g-go').length, gl: document.querySelectorAll('.mapbox .fakegl').length })), g1 = await G();
    await pg.context().setOffline(true); await pg.waitForTimeout(800); const g2 = await G(); await pg.context().setOffline(false); await pg.waitForTimeout(1800); const g3 = await G();
    ok('기록 지도는 구글 지도, 끊기면 저장된 지도, 돌아오면 다시 구글', g1.g === 1 && g1.t > 0 && g2.g === 0 && g2.t === 0 && g3.g === 1 && g3.t > 0 && g3.go === 1 && g3.gl === 0, [g1, g2, g3]);
    // 인터넷이 약해지기만 하면(끊김 신호 없음) 저장된 지도로, 다시 되면 구글로 — 두 겹이 되지 않게
    TILE = 0; for (let i = 0; i < 3; i++) { await pg.evaluate(() => { const b = document.querySelectorAll('.mapbox .leaflet-control-zoom a'); b[1].click(); }); await pg.waitForTimeout(900); } const g4 = await G(); TILE = 1; await pg.evaluate(() => dispatchEvent(new Event('online'))); await pg.waitForTimeout(2000); const g5 = await G();
    ok('조각이 잇달아 안 오면 저장된 지도, 되면 다시 구글 한 겹', g4.g === 0 && g4.gl === 1 && g5.g === 1 && g5.t > 0 && g5.gl === 0, [g4, g5]);
    const cn = await pg.evaluate(() => ({ no: [[32.75, 129.87], [34.39, 132.45], [26.21, 127.68], [25.03, 121.56], [22.3, 114.17], [22.19, 113.54], [21.03, 105.85], [18.79, 98.98], [37.56, 126.97], [33.45, 126.56], [47.9, 106.9], [27.7, 85.3], [16.05, 108.2]].filter(q => __T.cnMain(...q)), yes: [[29.12, 110.48], [31.23, 121.47], [39.9, 116.4], [22.54, 114.06], [25.04, 102.71], [38.92, 121.63], [18.25, 109.5], [43.8, 87.6], [29.65, 91.1], [45.8, 126.6]].filter(q => !__T.cnMain(...q)) }));
    ok('구글이 막힌 곳은 중국 본토만(일본·대만·홍콩·베트남·태국은 구글)', !cn.no.length && !cn.yes.length, cn);
    const href = await pg.evaluate(() => { const a = document.querySelector('.g-go'); a.dispatchEvent(new Event('pointerdown')); return a.href; }); ok('가게 찾기는 보던 자리를 구글 지도로', /google\.com\/maps\/@33\.\d+,126\.\d+,17z/.test(href), href); }
  // 가족에게: 미리 골라 둠 → 한 장 빼고 보내기 → 뺀 사진·새 사진은 안 올라감
  await pg.evaluate(() => { localStorage.removeItem('tripScan'); __T.famSend('w_now', '제주 1일차'); }); await pg.waitForSelector('.td-ph.pick'); await pg.waitForTimeout(400); await shot(pg, 'today-family');
  const s0 = await pg.evaluate(() => [...document.querySelectorAll('.td-ph.pick button')].map(b => b.classList.contains('on')));
  ok('곳마다 한 장씩 미리 골라 둠(다 고르지도, 비우지도 않음)', s0.filter(Boolean).length >= 2 && s0.filter(Boolean).length < 4, s0);
  await pg.evaluate(() => { const B = [...document.querySelectorAll('.td-ph.pick button')]; B.forEach((b, i) => { if (b.classList.contains('on') !== (i === 0)) b.click(); }); [...document.querySelectorAll('.sheet button')].find(b => /보내기$/.test(b.textContent)).click(); });
  await pg.waitForFunction(() => /다른 앱으로 보내기/.test(document.body.innerText) || document.querySelector('.save-fail'), null, { timeout: 20000 });
  const g = await pg.evaluate(() => { const G = JSON.parse(localStorage.getItem('guestLinks') || '{}'), a = G['w_now~fam'] || {}; return { ks: Object.keys(G), only: a.only, ph: Object.keys(a.ph || {}), hide: a.hide, r: a.r, k: a.k, fail: (document.querySelector('.save-fail') || {}).innerText }; });
  ok('고른 사진 한 장만 올라감 · 출발·도착은 늘 가림', JSON.stringify(g.ph) === '["p1"]' && g.only.length === 1 && g.hide === 1 && g.ks.length === 1, g);
  await pg.evaluate(async () => { const o = (await __T.photoList('w_now'))[1]; await __T.photoPut({ ...o, id: 'p9', ts: o.ts + 5000 }); await __T.guestAuto('w_now'); }); await pg.waitForTimeout(6500);
  const g2 = await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('guestLinks'))['w_now~fam'].ph));
  ok('나중에 찍은 사진은 저절로 안 올라감', JSON.stringify(g2) === '["p1"]', g2);
  // 점검자: 집 자리 짐작이 몇 km 어긋나도 출발 자리가 안 나감 · 받은 가족은 길 따라 보기 · AI를 안 부름
  ok('가족 링크는 AI 사진 판단을 안 부름', !AI.length, AI.length);
  { const v = await open(false, `?v=${g.r}&rv=1#k=${g.k}`); await v.waitForTimeout(6000); await shot(v, 'today-got');
    const q = await v.evaluate(() => ({ full: !!document.querySelector('.map-full'), old: !document.querySelector('.ts-on'), add: /내 사진도 보태기/.test(document.body.innerText), kc: /칼로리|kcal/.test(document.body.innerText) }));
    ok('받은 가족: 길 따라 보기가 바로 열림(숫자 화면·사진 보태기 없음)', q.full && !q.old && !q.add && !q.kc, q); ok('받은 화면 오류 없음', !v.errs.length, v.errs); await v.context().close(); }
  { const v = await open(false, `?v=${g.r}&all=1#k=${g.k}`); await v.waitForTimeout(3000);
    const near = await v.evaluate(async () => { const ts = __T.trackLoad('w_now'); return ts.filter(q => Math.hypot((q[0] - 33.45) * 111000, (q[1] - 126.56) * 92600) < 480).length; }); ok('받은 길에 출발한 곳 둘레 점이 없음', near === 0, near); await v.context().close(); }
  // 여행을 지우면: 서버가 느려도 바로 할 일로 적고, 날마다의 가족 링크까지 서버에서 지움
  await pg.evaluate(() => { const G = JSON.parse(localStorage.getItem('guestLinks')); G.album_j = { r: 'gvalbumtest', k: 'x', ph: {}, mn: 1 }; localStorage.setItem('guestLinks', JSON.stringify(G)); }); SLOW = 400;
  const dq = await pg.evaluate(() => { __T.guestDrop(['album_j', 'w_now']); return JSON.parse(localStorage.getItem('guestDropQ')).map(x => x.r); }); ok('지울 링크를 모두 먼저 적음', dq.length === 2 && dq.includes(g.r), dq);
  await pg.waitForFunction(() => !(JSON.parse(localStorage.getItem('guestDropQ') || '[]')).length, null, { timeout: 20000 }); ok('서버에도 안 남음', !Object.keys(DB).some(k => k.includes(g.r)), Object.keys(DB)); SLOW = 0;
  ok('기록을 지우면 가족 링크도 지움', await pg.evaluate(() => !Object.keys(JSON.parse(localStorage.getItem('guestLinks') || '{}')).length), 0);
  ok('앱 화면 오류 없음', !pg.errs.length, pg.errs);
  // 일행 채팅 위치: 보던 지도가 안 튐
  await pg.evaluate(() => localStorage.setItem('tripTab', '"loc"')); await pg.goto(BASE + '?plan=1&p=pj&room=1'); await pg.waitForSelector('.tl-row', { timeout: 15000 }); await pg.waitForTimeout(800); await shot(pg, 'today-room');
  ok('일행 위치 목록에 길찾기', await pg.locator('.tl-go').count() === 2, await pg.locator('.tl-row').allInnerTexts());
  const pane = () => pg.evaluate(() => document.querySelector('.mapbox .leaflet-map-pane').style.transform + document.querySelector('.tr-pin').getBoundingClientRect().x.toFixed(0));
  await pg.mouse.move(206, 430); await pg.mouse.down(); await pg.mouse.move(150, 380, { steps: 5 }); await pg.waitForTimeout(150); await pg.mouse.up(); await pg.waitForTimeout(700); const a = await pane(); await pg.evaluate(() => document.dispatchEvent(new CustomEvent('trip-loc-sent'))); await pg.waitForTimeout(700); const b = await pane();
  ok('새 위치가 와도 보던 지도 그대로', a === b, [a, b]); ok('일행 화면 오류 없음', !pg.errs.length, pg.errs); await pg.context().close();
  pg = await open(false); const w = await pg.evaluate(() => document.querySelector('#app').innerText);
  ok('웹: 정말 멈출 수 있을 때만 알림', /화면이 꺼지면 기록이 멈춰요/.test(w) && !/화면을 켜두고 있어요/.test(w), w.slice(0, 300)); ok('웹 화면 오류 없음', !pg.errs.length, pg.errs);
} catch (e) { ok('끝까지 돎', false, String(e).slice(0, 700)); }
await br.close(); srv.close(); process.exit(bad ? 1 : 0);
