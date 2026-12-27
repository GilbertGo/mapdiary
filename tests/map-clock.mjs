// 판 -727 지도에 현지 시간과 내 위치 시간(사용자 '지도 볼 때, 현지시간과 내위치시간 보여줘' · '나 혼자 볼 때도 궁금해서 그래')
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  if (f.endsWith(path.sep + 'index.html')) { const h = fs.readFileSync(f, 'utf8'), i = h.lastIndexOf('</script>'); return r.end(h.slice(0, i) + '\n;window.__T={ls,tzLL,geoGet,usKeep,usAll,planSave};\n' + h.slice(i)); } fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
let bad = 0; const ok = (n, c, m) => { console.log(`${c ? '✅' : '❌'} ${n}${c ? '' : ' — ' + JSON.stringify(m)}`); if (!c) bad++; };
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), DB = {}; let TZ_OK = 1;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64');
const line = (la, ln, t) => Array.from({ length: 60 }, (_, i) => [la + i * .0004, ln + i * .0006, t + i * 6e4, 30, 5, 1]);
const DAY = 864e5, REC = { 'track:p1': line(48.852, 2.29, Date.now() - 20 * DAY), 'walkMode:p1': 'travel', 'trackName:p1': '파리 산책', 'walkTz:p1': 'Europe/Paris', 'track:k1': line(37.55, 126.97, Date.now() - 9 * DAY), 'walkMode:k1': 'hike', 'trackName:k1': '남산' };
// ll = 내 자리(null이면 허용 안 함), tz = 휴대폰 시간대
async function phone(ll, tz, ls = {}) {
  const cx = await br.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, locale: 'ko-KR', timezoneId: tz, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), out = [];
  await cx.route(u => !u.href.startsWith(BASE) || /geo\/tz\.json/.test(u.href), async r => { const q = r.request(), u = q.url(), m = q.method(), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (/geo\/tz\.json/.test(u)) return TZ_OK ? r.fulfill({ path: path.join(ROOT, 'geo/tz.json'), headers: h }) : r.abort();
    if (/leaflet\.min\.(js|css)/.test(u)) return r.fulfill({ path: path.join(LF, /\.js/.test(u) ? 'leaflet.js' : 'leaflet.css'), headers: h });
    if (/mqtt|kakao/.test(u) && /\.js/.test(u)) return r.fulfill({ body: /mqtt/.test(u) ? 'window.mqtt={connect:()=>({on(){},once(){},subscribe(){},unsubscribe(){},publish(){},end(){}})}' : 'window.Kakao={isInitialized:()=>true,init(){},Share:{sendDefault(){}}}', contentType: 'text/javascript', headers: h }); out.push(u);
    if (/identitytoolkit|securetoken/.test(u)) return r.fulfill({ json: { idToken: 'a', refreshToken: 'r', localId: 'u1', expiresIn: '3600', id_token: 'a', refresh_token: 'r', user_id: 'u1' }, headers: h });
    if (/tile\.googleapis/.test(u)) return /createSession/.test(u) ? r.fulfill({ json: { session: 's1', expiry: String(Math.floor(Date.now() / 1000) + 9e5) }, headers: h }) : /viewport/.test(u) ? r.fulfill({ json: { copyright: 'Map data ©Google' }, headers: h }) : r.fulfill({ body: PNG, contentType: 'image/png', headers: h });
    if (/firestore/.test(u) && /\/rooms\//.test(u)) { const k = new URL(u).pathname.split('/documents/')[1]; if (m === 'OPTIONS') return r.fulfill({ body: '', headers: h }); if (/mpderr/.test(k)) return r.fulfill({ json: {}, headers: h });
      if (m === 'PATCH') { DB[k] = JSON.parse(q.postData()).fields; return r.fulfill({ json: {}, headers: h }); } if (m === 'DELETE') { delete DB[k]; return r.fulfill({ json: {}, headers: h }); }
      if (k.split('/').length === 3) return r.fulfill({ json: { documents: Object.keys(DB).filter(x => x.startsWith(k + '/')).map(x => ({ name: 'p/' + x, fields: DB[x] })) }, headers: h });
      return DB[k] ? r.fulfill({ json: { fields: DB[k] }, headers: h }) : r.fulfill({ status: 404, json: {}, headers: h }); }
    return r.abort(); });
  await cx.addInitScript(([ll, ls]) => { if (!localStorage.getItem('__i')) { localStorage.setItem('__i', '1'); for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, JSON.stringify(v)); }
    Object.defineProperty(navigator, 'geolocation', { value: { watchPosition: () => 1, clearWatch() {}, getCurrentPosition(a, b) { setTimeout(() => ll ? a({ coords: { latitude: ll[0], longitude: ll[1], accuracy: 12 }, timestamp: Date.now() }) : b({ code: 1 }), 30); } }, configurable: true });
    navigator.permissions.query = async () => ({ state: ll ? 'granted' : 'prompt' });
    // 시험에서 지도를 직접 옮기려고 만든 지도를 모아 둠
    window.__maps = []; const iv = setInterval(() => { if (window.L && L.Map && !L.Map.__w) { L.Map.__w = 1; L.Map.addInitHook(function () { window.__maps.push(this); }); clearInterval(iv); } }, 1); }, [ll, ls]);
  const pg = await cx.newPage(); pg.out = out; pg.errs = []; pg.on('pageerror', e => pg.errs.push(e.message)); return pg; }
const shot = async (pg, n) => { fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true }); await pg.screenshot({ path: path.join(HERE, `shots/clock-${n}.png`) }); };
const go = async (pg, u, w = 3000) => { await pg.goto(BASE + u); await pg.waitForFunction(() => window.__T).catch(e => { throw new Error(e.message + ' ' + pg.errs.join(' / ')); }); await pg.waitForTimeout(w); };
const hm = (z, d = 0) => new Date(Date.now() - d).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit', timeZone: z });
const mc = async pg => (await pg.locator('.mc:visible').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').trim()).join('|');
const see = async (pg, la, ln, z) => { await pg.evaluate(([a, b, z]) => { const m = window.__maps.filter(m => m._container && m._container.isConnected && m._container.offsetHeight > 100).pop(); m.setView([a, b], z, { animate: false }); }, [la, ln, z]); await pg.waitForTimeout(700); };
const both = (t, z, my, n = '') => ['내 위치', n].every(x => t.includes(x)) && (t.match(/오[전후] /g) || []).length >= 2 && [0, 6e4].some(d => t.includes(hm(z, d)) && t.includes(hm(my, d)));   // 글자는 5초마다 고쳐서 분이 막 바뀐 때도 맞음
const inside = pg => pg.evaluate(() => { const e = [...document.querySelectorAll('.mc')].find(x => x.offsetHeight), r = e.getBoundingClientRect(), hit = []; for (const [x, y] of [[r.left + 6, r.top + 6], [r.right - 6, r.top + 6], [r.left + 6, r.bottom - 6], [r.right - 6, r.bottom - 6], [(r.left + r.right) / 2, (r.top + r.bottom) / 2]]) { e.style.pointerEvents = 'auto'; const q = document.elementFromPoint(x, y); e.style.pointerEvents = ''; if (!e.contains(q)) hit.push(q && q.className); } return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && !hit.length ? true : [r, hit]; });
const KR = [37.5, 127.03], IN = { cloudOn: true, cloudName: '카카오 계정', cloudVia: 'kakao', nick: '민석' };
try {
  // 여행 중 지도 · 혼자
  const A = await phone(KR, 'Asia/Seoul', IN); await go(A, '?us=1&all=1', 3500); { const t = await mc(A); ok('여행 중: 내가 있는 곳을 볼 때도 두 시간', both(t, 'Asia/Seoul', 'Asia/Seoul', '서울'), t); }
  await see(A, 48.8584, 2.2945, 13); let t = await mc(A); await shot(A, 'us-paris'); ok('여행 중: 혼자 파리를 보면 파리와 내 위치 시간', both(t, 'Europe/Paris', 'Asia/Seoul', '파리'), t); ok('여행 중: 화면 안에 있고 다른 것에 안 가림', await inside(A) === true, await inside(A));
  await see(A, 40.71, -74, 13); t = await mc(A); ok('뉴욕으로 옮기면 뉴욕 시각', both(t, 'America/New_York', 'Asia/Seoul', '뉴욕'), t); await see(A, 45, -35, 8); t = await mc(A); ok('바다 한가운데: 가장 가까운 땅의 시각', both(t, 'Atlantic/Azores', 'Asia/Seoul'), t);
  for (const z of [8, 5, 4, 3]) { await see(A, 47, 2.3, z); t = await mc(A); ok('멀리 봐도 안 사라짐(줌 ' + z + ')', (t.match(/오[전후] /g) || []).length === 2 && (z < 5 || !t.includes('현지')), t); }   // 시간 칸 위쪽 보이는 곳의 가운데라 멀리 보면 이웃 나라일 수 있음
  await see(A, 34.69, 135.5, 13); t = await mc(A); ok('시차가 없는 일본도 보임', both(t, 'Asia/Tokyo', 'Asia/Seoul', '오사카'), t);
  // 휠이나 두 번 눌러 키운 뒤 15초마다 내 자리로 돌아가던 것
  await go(A, '?us=1&all=1', 2500); await see(A, 48.8584, 2.2945, 12); await A.evaluate(() => document.querySelector('.us-map').dispatchEvent(new WheelEvent('wheel', { deltaY: -100, clientX: 200, clientY: 300, bubbles: true, cancelable: true }))); await A.waitForTimeout(17000); t = await mc(A); ok('휠로 키운 뒤 그대로 둬도 보던 자리', both(t, 'Europe/Paris', 'Asia/Seoul', '파리'), t);
  ok('위치를 새 바깥 주소로 안 보냄', !A.out.some(u => /open-meteo|timezone/i.test(u)), A.out.filter(u => /open-meteo|timezone/i.test(u)).slice(0, 3)); ok('화면 오류 없음', !A.errs.length, A.errs);
  // 여행 중인 사람 하나와, 집에서 보기만 하는(위치를 안 켠) 가족
  const P = await phone([48.8584, 2.2945], 'Europe/Paris', IN); await go(P, '?us=1', 1500); const c = await P.evaluate(async () => { const f = __T.usAll()[0]; return f && f.c; }); if (!c) { await P.getByText('가족과 위치 공유', { exact: true }).locator('visible=true').last().click(); await P.waitForTimeout(3500); }
  const code = await P.evaluate(() => __T.usAll()[0].c); const F = await phone(null, 'Asia/Seoul', { ...IN, nick: '서연' }); await go(F, '?us=1#k=' + code, 4500); t = await mc(F); await shot(F, 'us-family'); ok('집에서 보기만 하는 가족: 파리와 내 위치 시간', both(t, 'Europe/Paris', 'Asia/Seoul', '파리'), [t, (await F.evaluate(() => document.body.innerText)).slice(0, 300)]);
  if (t) { ok('가족 지도: 안 가림', await inside(F) === true, await inside(F)); ok('가족 지도: 얼굴 이름표와 안 겹침', await F.evaluate(() => { const a = document.querySelector('.mc').getBoundingClientRect(); return [...document.querySelectorAll('.us-map .us-bb')].every(e => { const r = e.getBoundingClientRect(); return r.right < a.left || r.left > a.right || r.bottom < a.top || r.top > a.bottom; }); }), ''); }
  await go(P, '?us=1#k=' + code, 3500); t = await mc(P); ok('여행 간 사람 지도에도 두 시간', both(t, 'Europe/Paris', 'Europe/Paris', '파리'), t); await see(F, 48, 25, 3); t = await mc(F); ok('두 나라가 보일 만큼 멀면 거기 보이는 사람이 있는 곳', both(t, 'Europe/Paris', 'Asia/Seoul', '파리'), t); ok('화면 오류 없음', !F.errs.length && !P.errs.length, [F.errs, P.errs]);
  // 여행 계획
  const day = new Date(Date.now() + 40 * DAY).toISOString().slice(0, 10), plan = { id: 'pp1', name: '파리 여행', start: day, nd: 2, at: Date.now(), it: [{ id: 'a', d: 0, k: 'spot', n: '에펠탑', lat: 48.8584, lng: 2.2945 }, { id: 'b', d: 0, k: 'spot', n: '루브르', lat: 48.8606, lng: 2.3376 }] };
  const B = await phone(KR, 'Asia/Seoul', { ...IN, ...REC }); await go(B, '', 1000); await B.evaluate(p => __T.planSave(p), plan); await go(B, '?plan=1&p=pp1', 4500); t = await mc(B); await B.locator('.mapbox').first().scrollIntoViewIfNeeded(); await B.waitForTimeout(500); await shot(B, 'plan'); ok('여행 계획 지도', both(t, 'Europe/Paris', 'Asia/Seoul'), t); if (t) ok('여행 계획 지도: 안 가림', await inside(B) === true, await inside(B));
  // 지난 기록: 작은 지도엔 없고 크게 볼 때만 '지금 현지'
  await go(B, '?my=1&t=p1&full=1', 4000); await shot(B, 'rec'); ok('지난 기록 작은 지도엔 없음', await mc(B) === '', await mc(B)); const fb = B.locator('.fs-btn').first(); if (await fb.count()) { await fb.click(); await B.waitForTimeout(1200); } t = await mc(B); await shot(B, 'rec-full'); ok('지난 기록 크게 보기: 지금 현지', t.includes('지금 파리') && both(t, 'Europe/Paris', 'Asia/Seoul'), t); if (t) ok('지난 기록 크게 보기: 안 가림', await inside(B) === true, await inside(B));
  // 여행 결과: 사진 보기엔 없고 경로 보기에서만
  await B.evaluate(([A, t]) => { __T.ls.set('track:p2', t); __T.ls.set('walkMode:p2', 'travel'); __T.ls.set('trackName:p2', '파리 2일차'); __T.ls.set('walkTz:p2', 'Europe/Paris'); __T.ls.set('walkSpots:p2', [{ k: 'star', n: '에펠탑', lat: 48.853, lng: 2.2915, ts: t[20][2], a: t[10][2], b: t[25][2], un: 1 }]); for (const i of ['p1', 'p2']) __T.ls.set('walkAlbum:' + i, 'al1'); __T.ls.set('albums', [A]); }, [{ id: 'al1', name: '파리', days: ['p1', 'p2'], at: Date.now() - 20 * DAY, last: Date.now() - 19 * DAY }, line(48.852, 2.29, Date.now() - 19 * DAY)]);
  await go(B, '?my=1&t=al1', 5000); await shot(B, 'trip'); ok('여행 결과 첫 화면엔 없음', await mc(B) === '', await mc(B)); await B.getByText('경로 보기', { exact: true }).locator('visible=true').first().click(); await B.waitForTimeout(6500); t = await mc(B); await shot(B, 'route'); ok('경로 보기: 지금 현지와 내 위치', t.includes('지금 파리') && both(t, 'Europe/Paris', 'Asia/Seoul'), t); if (t) ok('경로 보기: 안 가림', await inside(B) === true, await inside(B));
  // 이야기 지도 · 첫 화면 지도 둘
  for (const [n, u, st] of [['story', '?map=1', null], ['home', '', 'map'], ['atlas', '?home=atlas', null]]) { if (st) await B.evaluate(s => { __T.ls.set('homeStyle', s); __T.ls.set('homeMyNew', 1); __T.ls.set('homeMapNew', 1); }, st); await go(B, u, 4500); if (n === 'story') { t = await mc(B); ok('이야기 지도를 막 열면 내 기록이 있는 곳', /^(파리|서울) /.test(t), t); } await see(B, 48.8584, 2.2945, 13); t = await mc(B); await shot(B, n); ok(`${n} 지도`, both(t, 'Europe/Paris', 'Asia/Seoul'), t); if (t) ok(`${n} 지도: 안 가림`, await inside(B) === true, await inside(B)); }
  ok('화면 오류 없음', !B.errs.length, B.errs);
  // 자료를 못 받았다가 되면 저절로
  TZ_OK = 0; const D = await phone(KR, 'Asia/Seoul', IN); await go(D, '?us=1&all=1', 3000); await see(D, 48.8584, 2.2945, 13); ok('자료를 못 받으면 틀린 시각 대신 내 위치 시간만', /^내 위치 오[전후] \d+:\d\d$/.test(await mc(D)) && !D.errs.length, [await mc(D), D.errs]); TZ_OK = 1; await D.waitForTimeout(6500); t = await mc(D); ok('받아지면 저절로 보임', both(t, 'Europe/Paris', 'Asia/Seoul'), t);
  // 점검자: 시차가 갈리는 경계 · 내 시각은 휴대폰 시간대 먼저
  const G = await phone([-28.17, 153.54], 'Australia/Brisbane', IN); await go(G, '?us=1&all=1', 3000);
  for (const [la, ln, z, n] of [[37.55, 126.97, 'Asia/Seoul', '서울'], [1.352, 103.82, 'Asia/Singapore', '싱가포르'], [25.205, 55.271, 'Asia/Dubai', '두바이'], [65.85, 24.15, 'Europe/Helsinki', '핀란드'], [43.34, -1.79, 'Europe/Madrid', '스페인'], [37.49, 130.87, 'Asia/Seoul', '한국'], [41.2, 2.9, 'Europe/Madrid', '스페인'], [-28.17, 153.53, 'Australia/Brisbane', '골드코스트'], [35.889, -5.316, 'Europe/Madrid', '세우타'], [45, 30.5, 'Europe/Kyiv', '우크라이나'], [31.76, -106.49, 'America/Denver', '엘패소']]) { await see(G, la, ln, 13); t = await mc(G); ok('국경·섬·바다 ' + n + ' · 내 시각은 휴대폰 시간대', both(t, z, 'Australia/Brisbane', n), t); }
  // 좁은 화면 · '내일'이 붙는 가장 긴 글자
  const N = await phone([40.7, -74], 'America/New_York', { ...IN, ...REC }); await N.addInitScript(() => { const n = Date.now, d = Date.UTC(2026, 11, 28, 3, 33) - n(); Date.now = () => n() + d; }); await go(N, '?my=1&t=k1&full=1', 4000); await N.locator('.fs-btn').first().click(); await N.waitForTimeout(1200); t = await mc(N); ok('뉴욕 밤에 서울을 보면 내일', /내일 오후 12:3\d/.test(t) && /오후 10:3\d/.test(t), t);
  for (const w of [360, 320]) { await N.setViewportSize({ width: w, height: 700 }); await N.waitForTimeout(500); await shot(N, 'w' + w); ok(w + ' 화면에서 안 잘림', await N.evaluate(() => { const e = [...document.querySelectorAll('.mc')].find(x => x.offsetHeight), r = e.getBoundingClientRect(); return r.left >= 6 && r.right <= innerWidth - 6 && e.scrollWidth <= e.clientWidth; }), ''); }
  // 시간대 셈
  const z = await A.evaluate(async () => { const D = await __T.geoGet('tz'); return [[37.5, 127], [33.45, 126.55], [43.8, 87.6], [29.1, 110.5], [41.9, 12.5], [51.5, -.12], [-41.3, 174.8], [27.7, 85.3], [48.85, 362.3], [NaN, 1]].map(q => __T.tzLL(D, q[0], q[1])); });
  ok('자리마다 맞는 시간대', JSON.stringify(z) === JSON.stringify(['Asia/Seoul', 'Asia/Seoul', 'Asia/Shanghai', 'Asia/Shanghai', 'Europe/Rome', 'Europe/London', 'Pacific/Auckland', 'Asia/Kathmandu', 'Europe/Paris', '']), z);
} catch (e) { ok('끝까지 돎', false, String(e && e.stack || e)); }
await br.close(); srv.close(); process.exit(bad ? 1 : 0);
