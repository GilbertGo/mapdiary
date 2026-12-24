// 판 -695 기록 중 '오늘' 화면(다닌 길 + 같이 간 사람 위치) · 화면 켜두기 문구 없음 · 위치 못 보낼 때 사실대로 · 가족에게 고른 사진만
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const EX = ['trackLoad', 'photoPut', 'photoList', 'trRoom', 'trSet', 'trLoad', 'trMe', 'planSave', 'famSend', 'famSendPic', 'guestAuto', 'guestDrop', 'guestLink', 'trLocErr', 'todayRows', 'recDelAsk', 'tsLoad', 'tsSet', 'cnMain', 'tripAutoPlan', 'albumGet', 'planOfRec'];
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
    const R = await __T.trRoom('tabcdefgh1234567'), n = Date.now(); await __T.trSet('room:' + R.rid, { v: 1, tc: [{ id: 'c1', by: 'm2', nm: '서연', x: '먼저 가 있을게요', t: n - 90 * 60000 }, { id: 'c2', by: 'm1', nm: '민준', x: '카페에서 기다릴게요', t: n - 60000 }], tp: [], tm: [], last: {}, tl: [{ id: 'm1', by: 'm1', nm: '민준', lat: 33.4535, lng: 126.588, at: n - 60000, acc: 12 }, { id: 'm2', by: 'm2', nm: '서연', lat: 33.449, lng: 126.579, at: n - 40 * 60000, acc: 12 }, { id: 'm3', by: 'm3', nm: '끈사람', lat: 33.449, lng: 126.579, at: n, off: 1 }] });
    localStorage.setItem('tripLoc:' + R.rid, 'true'); localStorage.setItem('tripSeen:' + R.rid, String(n - 30 * 60000)); });
  await pg.goto(BASE + '?walk=1'); await pg.waitForFunction(() => window.__T); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { window.__gw.forEach(w => w[0]({ coords: { latitude: 33.452, longitude: 126.584, accuracy: 10, altitude: 20 }, timestamp: Date.now() })); }); await pg.waitForTimeout(3500);
  return pg;
}
const shot = async (pg, n, full) => { fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true }); await pg.screenshot({ path: path.join(HERE, `shots/${n}.png`), fullPage: !!full }); };
try {
  let pg = await open(true);
  await shot(pg, 'today');
  const q1 = await pg.evaluate(() => { const V = s => { const e = document.querySelector(s); if (!e) return null; const x = e.getBoundingClientRect(); return [Math.round(x.top), Math.round(x.bottom), Math.round(x.width)]; }, sh = document.querySelector('.tx-sheet');
    return { map: V('.mapbox'), sh: V('.tx-sheet'), t: sh.innerText, all: document.querySelector('#app').innerText, wk: window.__wk, chat: document.querySelector('.tx-chat').innerText.replace(/\n/g, '|'), href: document.querySelector('.tx-chat').getAttribute('href'), strip: document.querySelectorAll('.tx-strip [data-pid]').length, list: getComputedStyle(document.querySelector('.tx-list')).display, pp: document.querySelectorAll('.tx-pp img').length, men: [...document.querySelectorAll('.tx-man')].map(e => e.innerText.replace(/\n/g, ' ')), g: V('.g-logo'), sc: document.scrollingElement.scrollHeight - innerHeight }; });
  ok('지도가 화면 가득 · 판은 아래 절반 안', q1.map[0] === 0 && q1.map[1] === 860 && q1.sh[1] === 860 && q1.sh[0] > 430 && q1.sc <= 0, q1);
  ok('앱: 화면 켜두기 문구 없음 · 화면을 붙잡지 않음', !/화면을 켜두고|화면이 꺼지면/.test(q1.all) && q1.wk === 0, q1.all);
  ok('일행 채팅: 마지막 글과 새 글 수, 누르면 채팅', /민준/.test(q1.chat) && /카페에서 기다릴게요/.test(q1.chat) && /\|1$/.test(q1.chat) && /room=1/.test(q1.href), [q1.chat, q1.href]);
  ok('처음 판: 오늘 사진 셋 · 가족에게 사진 골라 보내기 · 목록은 접힘', q1.strip === 3 && /가족에게 사진 골라 보내기/.test(q1.t) && q1.list === 'none', q1);
  ok('첫 화면에 찍기·불러오기·끝내기·큰 숫자 없음', !/찍기|불러오기|끝내기|다닌 시간/.test(q1.all), q1.all);
  ok('일행 이름표에 거리, 오래된 위치는 언제인지, 끈 사람은 없음', q1.men.length === 2 && q1.men.some(x => /민준 \d+m$/.test(x)) && q1.men.some(x => /서연 .*있던 곳/.test(x)), q1.men);
  ok('구글 표시가 판에 안 가림', q1.g && q1.g[1] <= q1.sh[0], [q1.g, q1.sh]);
  const vis = await pg.evaluate(() => { const top = 70, bot = document.querySelector('.tx-sheet').getBoundingClientRect().top, i = e => { const x = e.getBoundingClientRect(), cx = x.x + x.width / 2, cy = x.y + x.height / 2; return cx > 0 && cx < innerWidth && cy > top && cy < bot; }; return [document.querySelectorAll('.tx-pp').length > 0 && [...document.querySelectorAll('.tx-pp')].every(i), i([...document.querySelectorAll('.tx-man')].find(e => /민준/.test(e.textContent)))]; });
  ok('처음 열면 오늘 사진과 지금 있는 일행이 판 위 지도에', vis[0] && vis[1], vis);
  // 위로 밀면 오늘 다닌 길
  const swipe = (y0, y1) => pg.evaluate(([a, b]) => { const e = document.querySelector('.tx-sheet'), T = y => [new Touch({ identifier: 1, target: e, clientX: 200, clientY: y })]; e.dispatchEvent(new TouchEvent('touchstart', { touches: T(a), changedTouches: T(a), bubbles: true })); e.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: T(b), bubbles: true })); }, [y0, y1]);
  await swipe(700, 500); await pg.waitForTimeout(500); await shot(pg, 'today-route');
  const r2 = await pg.evaluate(() => ({ top: Math.round(document.querySelector('.tx-sheet').getBoundingClientRect().top), rows: [...document.querySelectorAll('.tx-row')].map(e => e.innerText.replace(/\n/g, ' ')), ph: document.querySelectorAll('.tx-list [data-pid]').length, chat: !!document.querySelector('.tx-chat').offsetParent, t: document.querySelector('.tx-sheet').innerText }));
  ok('밀면 시간 차례로: 출발·머문 두 곳·이동·지금 여기', r2.top === 158 && /출발/.test(r2.rows[0]) && r2.rows.filter(x => /^걸어서/.test(x)).length === 3 && /지금 여기/.test(r2.rows[r2.rows.length - 1]) && r2.rows.filter(x => /~/.test(x)).length === 2, r2);
  ok('찍은 사진은 하나도 안 숨김 · 짐작한 곳 이름 안 씀', r2.ph === 4 && !/들른 곳/.test(r2.t), r2);
  await swipe(400, 600); await pg.waitForTimeout(400); ok('아래로 밀면 다시 지도', await pg.evaluate(() => !document.querySelector('.tx-sheet.open') && document.querySelector('.tx-chat').offsetParent !== null), 0);
  // 사람을 누르면
  await pg.evaluate(() => [...document.querySelectorAll('.tx-man')].find(e => /민준/.test(e.textContent)).click()); await pg.waitForTimeout(500); await shot(pg, 'today-person');
  const w1 = await pg.evaluate(() => ({ t: document.querySelector('.tx-sheet').innerText, on: document.querySelectorAll('.tx-man.on').length })); ok('사람을 누르면 거리·언제·길찾기·일행 채팅', /민준/.test(w1.t) && /나와 \d+m · .*위치/.test(w1.t) && /길찾기/.test(w1.t) && /일행 채팅/.test(w1.t) && w1.on === 1, w1);
  await pg.evaluate(() => document.querySelector('.tx-grab').click()); await pg.waitForTimeout(300);
  // 점 세 개
  await pg.evaluate(() => document.querySelector('.tx-top button').click()); await pg.waitForTimeout(300); await shot(pg, 'today-menu');
  const mn = await pg.evaluate(() => { const t = document.querySelector('.sheet-bg').innerText; document.querySelector('.sheet-bg').click(); return t; });
  ok('점 세 개: 일정·별표·내 위치·이름·여행 끝내기, 내일은 저절로', ['오늘 일정', '지금 있는 곳 별표 남기기', '내 위치 보여 주기', '여행 이름 바꾸기', '여행 끝내기', '내일 기록은 저절로 이어져요'].every(x => mn.includes(x)) && !/오늘 기록 끝내기/.test(mn), mn);
  // 여행 이름을 바꾸면 날 이름도, 계획은 그대로 이어짐
  await pg.evaluate(() => { document.querySelector('.tx-top button').click(); [...document.querySelectorAll('.tx-menu button')].find(b => /이름 바꾸기/.test(b.textContent)).click(); }); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const i = document.querySelector('.sheet-bg input'); i.value = '바다 여행'; i.dispatchEvent(new Event('input', { bubbles: true })); [...document.querySelectorAll('.sheet-bg button')].pop().click(); }); await pg.waitForTimeout(400);
  const rn = await pg.evaluate(() => [__T.albumGet('album_j').name, JSON.parse(localStorage.getItem('trackName:w_now')), (__T.planOfRec('w_now') || {}).id, !!document.querySelector('.sheet-bg')]); ok('여행 이름 바꾸기: 날 이름도 · 계획 그대로', rn[0] === '바다 여행' && rn[1] === '바다 여행 1일차' && rn[2] === 'pj' && !rn[3], rn);
  await pg.evaluate(() => { const A = JSON.parse(localStorage.getItem('albums')); A[0].name = '제주'; localStorage.setItem('albums', JSON.stringify(A)); localStorage.setItem('trackName:w_now', '"제주 1일차"'); });
  // 위치 권한이 꺼지면 사실대로
  await pg.evaluate(() => window.__gw.forEach(w => w[1] && w[1]({ code: 1 }))); await pg.waitForTimeout(800);
  const p1 = await pg.evaluate(async () => { const b = document.querySelector('.tr-sw'); const t = b && b.innerText; b && b.click(); await new Promise(z => setTimeout(z, 200)); const f = document.querySelector('.save-fail'), x = f && f.innerText; f && f.remove(); return { t, x }; });
  ok('권한이 꺼지면 켜짐이라고 하지 않고 까닭을 말함', /못 보내고/.test(p1.t || '') && /권한이 꺼져/.test(p1.x || ''), p1);
  { const G = () => pg.evaluate(() => ({ g: document.querySelectorAll('.mapbox .g-logo').length, t: [...document.querySelectorAll('.mapbox img.leaflet-tile')].filter(i => /tile\.googleapis/.test(i.src)).length, go: [...document.querySelectorAll('.g-go')].filter(e => getComputedStyle(e).visibility !== 'hidden').length, gl: document.querySelectorAll('.mapbox .fakegl').length })), g1 = await G();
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
  ok('고른 사진 한 장만 올라감 · 가족에게는 안 가림', JSON.stringify(g.ph) === '["p1"]' && g.only.length === 1 && g.hide === 0 && g.ks.length === 1, g);
  await pg.evaluate(async () => { const o = (await __T.photoList('w_now'))[1]; await __T.photoPut({ ...o, id: 'p9', ts: o.ts + 5000 }); await __T.guestAuto('w_now'); }); await pg.waitForTimeout(6500);
  const g2 = await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('guestLinks'))['w_now~fam'].ph));
  ok('나중에 찍은 사진은 저절로 안 올라감', JSON.stringify(g2) === '["p1"]', g2);
  // 점검자: 집 자리 짐작이 몇 km 어긋나도 출발 자리가 안 나감 · 받은 가족은 길 따라 보기 · AI를 안 부름
  ok('가족 링크는 AI 사진 판단을 안 부름', !AI.length, AI.length);
  { const v = await open(false, `?v=${g.r}&rv=1#k=${g.k}`); await v.waitForTimeout(6000); await shot(v, 'today-got');
    const q = await v.evaluate(() => ({ full: !!document.querySelector('.map-full'), old: !document.querySelector('.ts-on'), add: /내 사진도 보태기/.test(document.body.innerText), kc: /칼로리|kcal/.test(document.body.innerText) }));
    const gg = await v.evaluate(() => { const l = document.querySelector('.map-full .g-logo'), b = document.querySelector('.rv-bar'); return { t: [...document.querySelectorAll('.map-full .leaflet-tile')].filter(e => /tile\.googleapis/.test(e.src)).length, fake: document.querySelectorAll('.map-full .fakegl').length, l: l && l.getBoundingClientRect().bottom, b: b.getBoundingClientRect().top }; }); ok('받은 가족의 지도도 구글 지도, 표시가 사진 카드에 안 가림', gg.t > 0 && !gg.fake && gg.l && gg.l <= gg.b, gg);
    ok('받은 가족: 길 따라 보기가 바로 열림(숫자 화면·사진 보태기 없음)', q.full && !q.old && !q.add && !q.kc, q); ok('받은 화면 오류 없음', !v.errs.length, v.errs); await v.context().close(); }
  { const v = await open(false, `?v=${g.r}&all=1#k=${g.k}`); await v.waitForTimeout(3000);
    const near = await v.evaluate(async () => { const ts = __T.trackLoad('w_now'); return ts.filter(q => Math.hypot((q[0] - 33.45) * 111000, (q[1] - 126.56) * 92600) < 480).length; }); ok('받은 길에 출발한 곳부터 다 보임', near > 0, near); await v.context().close(); }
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
  // 일행 여섯: 붙어 있으면 한 이름표로 · 혼자: 채팅·위치 줄 없음 · 여행 끝내기 뒤엔 저절로 다시 시작 안 함
  pg = await open(true); await pg.evaluate(async () => { const R = await __T.trRoom('tabcdefgh1234567'), S = await __T.trLoad(R), n = Date.now(); S.tl = ['하나', '두리', '세나', '네오', '다솜', '여름'].map((nm, i) => ({ id: 'x' + i, by: 'x' + i, nm, lat: 33.4535 + (i > 3 ? .004 : i * .00004), lng: 126.588 - (i > 3 ? .02 : 0), at: n - 1000 * i, acc: 9 })); await __T.trSet('room:' + R.rid, S); });
  await pg.reload(); await pg.waitForFunction(() => window.__T); await pg.waitForTimeout(3500); await shot(pg, 'today-six'); const six = await pg.evaluate(() => [...document.querySelectorAll('.tx-man')].map(e => e.innerText.replace(/\n/g, ' '))); ok('일행이 다섯 넘으면 가까운 사람끼리 묶음', six.length < 6 && six.some(x => /외 \d명/.test(x)), six);
  await pg.evaluate(() => { localStorage.setItem('tripPlans', '[]'); localStorage.removeItem('planAlbum:pj'); }); await pg.reload(); await pg.waitForFunction(() => window.__T); await pg.waitForTimeout(3000); await shot(pg, 'today-solo');
  const so = await pg.evaluate(() => ({ c: document.querySelectorAll('.tx-chat,.tr-sw').length, m: document.querySelectorAll('.tx-man').length, s: document.querySelectorAll('.tx-strip [data-pid]').length })); ok('혼자 여행: 채팅·위치 줄 없이 오늘 길만', !so.c && !so.m && so.s === 3, so); ok('여섯·혼자 오류 없음', !pg.errs.length, pg.errs); await pg.context().close();
  pg = await open(true); const e0 = await pg.evaluate(() => (__T.tripAutoPlan() || {}).id); await pg.evaluate(() => { document.querySelector('.tx-top button').click(); [...document.querySelectorAll('.sheet-bg button')].find(b => b.textContent === '여행 끝내기').click(); }); await pg.waitForTimeout(400);
  await pg.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].find(b => b.textContent === '저장').click()); await pg.waitForTimeout(1200); await shot(pg, 'today-done'); const e1 = await pg.evaluate(() => ({ p: __T.tripAutoPlan(), on: document.documentElement.classList.contains('tx-on'), t: document.querySelector('#app').innerText.slice(0, 200), now: localStorage.getItem('walkNow') }));
  ok('여행 끝내기: 계획 날짜가 남아도 저절로 다시 시작 안 함, 화면도 정리', e0 === 'pj' && !e1.p && !e1.on && /남겼어요/.test(e1.t) && e1.now === 'null', [e0, e1]); ok('끝내기 오류 없음', !pg.errs.length, pg.errs); await pg.context().close();
  // 판 -697 사용자 캡처: 건물 하나에서 몇 분 기록하고 사진 2장을 보내면 받은 화면이 비었음
  pg = await open(true); await pg.evaluate(async () => { const n = Date.now(), T = Array.from({ length: 14 }, (_, i) => [33.45 + Math.sin(i) * .0004, 126.56 + i * .00006, n - (14 - i) * 40000, 20, 1]); localStorage.setItem('track:w_now', JSON.stringify(T)); localStorage.setItem('walkSpots:w_now', '[]'); localStorage.setItem('walkAt', String(T[0][2]));
    for (const p of await __T.photoList('w_now')) { const i = +p.id[1]; await __T.photoPut({ ...p, ts: n - 300000 + i * 40000, lat: 33.4501 + i * .00002, lng: 126.5603 }); } __T.famSend('w_now', '유럽 1일차'); }); await pg.waitForSelector('.td-ph.pick');
  await pg.evaluate(() => { [...document.querySelectorAll('.td-ph.pick button')].forEach((b, i) => { if (b.classList.contains('on') !== (i < 2)) b.click(); }); [...document.querySelectorAll('.sheet button')].find(b => /보내기$/.test(b.textContent)).click(); });
  await pg.waitForFunction(() => /다른 앱으로 보내기/.test(document.body.innerText) || document.querySelector('.save-fail'), null, { timeout: 40000 }); await shot(pg, 'fam-sent');
  { const c = await pg.evaluate(async () => { const L = (await __T.photoList('w_now')).slice(0, 2), k = await __T.famSendPic('w_now', L); return k.toDataURL('image/jpeg', .85); }); fs.writeFileSync(path.join(HERE, 'shots/fam-card.jpg'), Buffer.from(c.split(',')[1], 'base64')); }
  { const a = await pg.evaluate(() => JSON.parse(localStorage.getItem('guestLinks'))['w_now~fam']), v = await open(false, `?v=${a.r}&rv=1#k=${a.k}`); await v.waitForTimeout(6500); await shot(v, 'fam-short');
    const q = await v.evaluate(() => ({ c: document.querySelectorAll('.rv-c').length, none: /사진을 찍은 곳이 없어요/.test(document.body.innerText), pics: [...document.querySelectorAll('.rv-c small')].map(e => e.textContent), n: __T.trackLoad('w_now').length }));
    ok('조금만 움직인 날도: 받은 가족에게 보낸 사진이 보이고 길도 다 옴', q.c >= 1 && !q.none && q.n === 14 && /사진 2/.test(q.pics.join()), q); ok('받은 화면 오류 없음(짧은 날)', !v.errs.length, v.errs); await v.context().close(); }
  { const a = await pg.evaluate(async () => { const G = JSON.parse(localStorage.getItem('guestLinks')); G['w_now~fam'].hide = 1; localStorage.setItem('guestLinks', JSON.stringify(G)); await __T.guestLink({ t: 'w_now~fam', ph: 1 }); return JSON.parse(localStorage.getItem('guestLinks'))['w_now~fam']; }), v = await open(false, `?v=${a.r}&rv=1#k=${a.k}`); await v.waitForTimeout(4500); await shot(v, 'fam-hidden');
    const q = await v.evaluate(() => ({ full: !!document.querySelector('.map-full'), n: new Set([...document.querySelectorAll('img[data-pid]')].filter(e => e.offsetParent).map(e => e.dataset.pid)).size })); ok('가려서 보낸 예전 링크: 빈 지도 대신 보낸 사진 2장', a.hide === 1 && !q.full && q.n === 2, [a.hide, q]); await v.context().close(); }
  await pg.context().close();
  // 판 -697 점검자가 찾은 것: 산에서 자는 기록의 내 위치 알리기 · 첫 위치에 지도 · 자정 · 겹친 계획 · 누운 화면
  pg = await open(true); await pg.evaluate(() => localStorage.setItem('walkMode:w_now', '"backpack"')); await pg.reload(); await pg.waitForFunction(() => window.__T); await pg.waitForTimeout(1500);
  const fixAt = (la, ln) => pg.evaluate(([la, ln]) => window.__gw.forEach(w => w[0]({ coords: { latitude: la, longitude: ln, accuracy: 10, altitude: 20 }, timestamp: Date.now() })), [la, ln]);
  await fixAt(33.452, 126.584); await pg.evaluate(() => document.querySelector('.tx-grab').click()); await pg.waitForTimeout(600); await shot(pg, 'today-backpack');
  const bp = await pg.evaluate(() => { const b = document.querySelector('.tx-sheet .hk-sos'), sos = !!b && b.offsetParent !== null; document.querySelector('.tx-top button').click(); return { sos, t: document.querySelector('.tx-sheet').innerText, m: [...document.querySelectorAll('.tx-menu button')].map(x => x.textContent) }; });
  ok('백패킹: 내 위치 알리기·국가지점번호가 판과 점 세 개 안에', bp.sos && /국가지점번호/.test(bp.t) && /내 위치 알리기/.test(bp.m[0]), bp);
  await pg.evaluate(() => document.querySelector('.sheet-bg').click()); await pg.waitForTimeout(400);
  await pg.goBack().catch(() => {}); await pg.waitForTimeout(600); ok('휴대폰 뒤로는 펼친 판만 접음', await pg.evaluate(() => /walk=1/.test(location.href) && !!document.querySelector('.tx-sheet') && !document.querySelector('.tx-sheet.open')), pg.url());
  await pg.setViewportSize({ width: 860, height: 400 }); await pg.waitForTimeout(700); await shot(pg, 'today-wide');
  const wd = await pg.evaluate(() => { const R = e => e.getBoundingClientRect(), t = R(document.querySelector('.tx-top')), s = R(document.querySelector('.tx-sheet')), m = [...document.querySelectorAll('.tx-sheet .tx-me, .tx-me')][0]; return { t: t.bottom, s: [s.top, s.bottom], m: m ? R(m).top : null }; });
  ok('누운 화면: 판과 단추가 안 겹치고 안 잘림', wd.s[1] <= 400 && wd.s[0] >= wd.t && (wd.m == null || wd.m >= wd.t), wd); ok('백패킹 화면 오류 없음', !pg.errs.length, pg.errs); await pg.context().close();
  pg = await open(true); await pg.evaluate(() => { localStorage.setItem('track:w_now', '[]'); localStorage.setItem('walkAt', String(Date.now())); localStorage.setItem('walkSpots:w_now', '[]'); }); await pg.reload(); await pg.waitForFunction(() => window.__T); await pg.waitForTimeout(1200);
  const w0 = await pg.evaluate(() => document.querySelector('.tx-sheet').innerText); await fixAt(33.452, 126.584); await pg.waitForTimeout(1500); await shot(pg, 'today-start');
  const wz1 = await pg.evaluate(() => { const a = document.querySelector(".g-go"); a.dispatchEvent(new Event('pointerdown')); return { h: a.href, t: document.querySelector('.tx-sheet').innerText }; });
  ok('막 시작: 위치를 찾는다고 알리고, 첫 위치가 오면 지도가 바로 그곳', /위치를 찾고 있어요/.test(w0) && !/위치를 찾고 있어요/.test(wz1.t) && /@33\.4\d+,126\.5\d+/.test(wz1.h), [w0, wz1]); await pg.context().close();
  pg = await open(true); const nx = await pg.evaluate(async () => { const L = k => JSON.parse(localStorage.getItem(k)), D = 864e5, T = L('track:w_now').map(q => { q = q.slice(); q[2] -= D; return q; }); localStorage.setItem('track:w_now', JSON.stringify(T)); const n = T.length, A = L('albums');
    A[0].days.push('w_next'); localStorage.setItem('albums', JSON.stringify(A)); localStorage.setItem('walkAlbum:w_next', localStorage.getItem('walkAlbum:w_now')); localStorage.setItem('trackName:w_next', '"제주 2일차"'); localStorage.setItem('walkMode:w_next', '"travel"'); localStorage.setItem('track:w_next', '[]'); localStorage.setItem('walkAt', String(Date.now())); localStorage.setItem('walkNow', '"w_next"'); return n; });
  await fixAt(33.4521, 126.5841); await pg.waitForTimeout(300); await fixAt(33.4530, 126.5850); await pg.waitForTimeout(700);
  const n2 = await pg.evaluate(() => [__T.trackLoad('w_now').length, __T.trackLoad('w_next').length, document.querySelector('.tx-top').innerText]); ok('자정에 다른 쪽이 먼저 넘겨도 오늘 길은 오늘 기록에만', n2[0] === nx && n2[1] >= 1, [nx, n2]); ok('자정 오류 없음', !pg.errs.length, pg.errs); await pg.context().close();
  pg = await open(true); await pg.evaluate(() => { const P = JSON.parse(localStorage.getItem('tripPlans')); P.push({ ...P[0], id: 'pk', name: '제주 2안', room: undefined }); localStorage.setItem('tripPlans', JSON.stringify(P)); document.querySelector('.tx-top button').click(); [...document.querySelectorAll('.sheet-bg button')].find(b => b.textContent === '여행 끝내기').click(); }); await pg.waitForTimeout(700);
  await pg.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].find(b => b.textContent === '저장').click()); await pg.waitForTimeout(1200); const tw = await pg.evaluate(() => ({ p: (__T.tripAutoPlan() || {}).id, t: document.body.innerText }));
  ok('날짜가 겹친 다른 계획으로도 다시 시작 안 함 · 내일부터 기록 안 한다고 알림', !tw.p && /내일부터는 저절로 기록하지 않아요/.test(tw.t), tw); await pg.context().close();
  pg = await open(false); await shot(pg, 'today-web'); const w = await pg.evaluate(() => document.querySelector('#app').innerText);
  ok('웹: 정말 멈출 수 있을 때만 알림', /화면이 꺼지면 기록이 멈춰요/.test(w) && !/화면을 켜두고 있어요/.test(w), w.slice(0, 300)); ok('웹 화면 오류 없음', !pg.errs.length, pg.errs);
} catch (e) { ok('끝까지 돎', false, String(e).slice(0, 700)); }
await br.close(); srv.close(); process.exit(bad ? 1 : 0);
