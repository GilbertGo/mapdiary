// 판 -772 사진으로 만든 길이 비행을 찻길 + 배로 이어 놓은 여행: 여행 첫 화면(요약 지도)과 이동 영상도 두 공항 사이 하늘길로. 돌리기: node flight-line.mjs (SHOT=파일 이면 화면도 찍음)
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); let H = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), bad = 0;
{ const k = H.lastIndexOf('</script>'); H = H.slice(0, k) + '\n;window.__X={sumPath,filmPath,trackModes,modeRuns,photoPut,glRoute,cSegs,famTripShape,flyCut:typeof flyCut==="function"?flyCut:(t=>t),sp0:sumPath};sumPath=function(t){return window.__P=window.__X.sp0(t)};\n' + H.slice(k); }
const ok = (n, c, x) => { console.log((c ? '✅ ' : '❌ ') + n + (c ? '' : ' — ' + JSON.stringify(x).slice(0, 400))); if (!c) bad++; };
const sv = http.createServer((q, r) => { const p = q.url.split('?')[0]; if (p === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(H); }
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200); r.end(fs.readFileSync(f)); });
await new Promise(r => sv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${sv.address().port}/`;
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--no-proxy-server'] });
try {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul', serviceWorkers: 'block' }), g = await c.newPage(), errs = []; g.on('pageerror', e => errs.push(e.message));
  await g.goto(BASE + '?my=1'); await g.waitForFunction(() => window.__X, null, { timeout: 60000 });
  await g.evaluate(async () => { const M = 6e4, set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = ['walk_fl_a', 'walk_fl_b'], day = d => new Date(`2025-02-0${d + 3}T09:16:00+09:00`).getTime();
    const mk = t0 => { const T = []; const leg = (a, b, n, m0, m1, wig, sh) => { for (let i = 0; i <= n; i++) { const k = n ? i / n : 0; T.push([a[0] + (b[0] - a[0]) * k + (wig ? Math.sin(i / 7) * .09 : 0), a[1] + (b[1] - a[1]) * k, t0 + (m0 + (m1 - m0) * k) * M, null, sh]); } }; return { T, leg }; };
    // 첫날: 인천 → (찻길) 부산 → (바닷길 둘) 후쿠오카 → 차로 구마모토
    const A = mk(day(0)); A.leg([37.46, 126.44], [35.1, 129.1], 400, 0, 177, 1, 0); A.leg([34.7, 129.5], [34.7, 129.5], 0, 192, 192, 0, 0); A.leg([33.58, 130.45], [33.58, 130.45], 0, 229, 229, 0, 0); A.leg([33.58, 130.45], [32.8, 130.7], 200, 300, 400, 0, 0);
    const B = mk(day(1)); B.leg([32.8, 130.7], [33.28, 131.5], 200, 0, 150, 0, 0);   // 둘째 날: 차로만
    [A.T, B.T].forEach((T, i) => { set('track:' + D[i], T); set('walkMode:' + D[i], 'trip'); set('walkAlbum:' + D[i], 'album_fl'); }); set('albums', [{ id: 'album_fl', name: '시험 여행', mode: 'trip', days: D, at: Date.now() }]); window.__D = [A.T, B.T];
    for (let i = 0; i < 12; i++) { const k = document.createElement('canvas'); k.width = 320; k.height = 240; const x = k.getContext('2d'); for (let j = 0; j < 30; j++) { x.fillStyle = `hsl(${(i * 47 + j * 31) % 360},60%,50%)`; x.fillRect((i * 97 + j * 53) % 320, (i * 61 + j * 89) % 240, 90, 60); } const bl = await new Promise(z => k.toBlob(z, 'image/jpeg', .7)), T = i < 6 ? A.T : B.T, q = T[T.length - 200 + (i % 6) * 38]; await __X.photoPut({ id: 'fl' + i, t: D[i < 6 ? 0 : 1], ts: q[2], lat: q[0], lng: q[1], blob: bl, thumb: k.toDataURL('image/jpeg', .6) }); } });
  const r = await g.evaluate(() => { const [A, B] = __D;
    const F = __X.filmPath(A, false, 6, 3.5), fl = F.P.filter(p => p.fly), car = __X.filmPath(B, false, 6, 3.5);
    // 진짜 GPS로 남은 비행은 영상에서 그대로
    const G = []; for (let i = 0; i <= 300; i++) G.push([37.4 - i * .012 + Math.sin(i / 40) * .05, 126.4 + i * .012, 1e12 + i * 12e3, 9000]); const gm = __X.trackModes(G, 15);
    // KTX(시속 290km)와 고속도로 GPS는 비행이 아님
    const K = []; for (let i = 0; i <= 120; i++) K.push([37.5 - i * .02, 127 + i * .012 + Math.sin(i / 6) * .03, 1e12 + i * 32e3, 50]); const H2 = []; for (let i = 0; i <= 200; i++) H2.push([37.5 - i * .01, 127 + Math.sin(i / 9) * .05, 1e12 + i * 42e3, 50]);
    const K3 = []; for (let i = 0; i <= 583; i++) K3.push([35.5 + i / 583 * 1.0 + Math.sin(i / 20) * .04, 129.1 - i / 583 * 1.7, 1e12 + i / 583 * 90 * 6e4, null, 0]);   // 사진 두 장 사이를 찻길로 이은 KTX
    // 여수 → 제주(180km)는 비행 · 비행이 창밖 사진으로 토막 나도(마지막 토막 160km 안팎) 끝까지 비행
    const J = []; for (let i = 0; i <= 300; i++) J.push([34.84 - i / 300 * 1.33 + Math.sin(i / 20) * .05, 127.61 - i / 300 * 1.12, 1e12 + i / 300 * 60 * 6e4, null, 0]);
    const W = []; for (let i = 0; i <= 300; i++) W.push([37.46 - i / 300 * 2.36 + Math.sin(i / 9) * .06, 126.44 + i / 300 * 2.66, 1e12 + i / 300 * 117 * 6e4, null, 0]); W.push([34.7, 129.5, 1e12 + 132 * 6e4, null, 0]); W.push([33.72, 130.4, 1e12 + 168 * 6e4, null, 0]); for (let i = 1; i <= 62; i++) W.push([33.72 - i / 62 * .17 + Math.sin(i / 5) * .02, 130.4 + i / 62 * .1, 1e12 + (168 + i / 62 * 8) * 6e4, null, 0]);
    const all = T => !/[^f]/.test(__X.trackModes(T, 15).slice(1));
    const line = (a, b, n, m0, m1, sh, w = 0) => { const o = []; for (let i = 0; i <= n; i++) { const k = i / n; o.push([a[0] + (b[0] - a[0]) * k + Math.sin(i / 9) * w, a[1] + (b[1] - a[1]) * k, 1e12 + (m0 + (m1 - m0) * k) * 6e4, null, sh]); } return o; };
    // 갈아탄 날: 인천 → 제주에서 3시간 걷기 → 부산 / 서울 → 제주 → 서울
    const IC = [37.46, 126.44], JJ = [33.51, 126.49], LV = [...line(IC, JJ, 300, 0, 70, 0, .05), ...line(JJ, [33.5, 126.53], 60, 80, 260, 1), ...line([33.5, 126.53], JJ, 30, 261, 300, 1), ...line(JJ, [35.18, 128.94], 300, 310, 365, 0, .05)], RT = [...line(IC, JJ, 300, 0, 70, 0, .05), ...line(JJ, [33.5, 126.53], 60, 80, 260, 1), ...line([33.5, 126.53], IC, 300, 270, 340, 0, .05)];
    const stop = (T, n) => { const C = __X.flyCut(T, __X.trackModes(T, 15), 1), P = __X.sp0(C); return P.air === n && P.P.filter(p => !p[3] && p[1] < 33.7).length >= 30 && !P.P.some(p => !p[3] && p[1] > 33.9 && p[1] < 35); };
    // 기차: 서울~부산 KTX(찻길 모양 · 곧은 줄), 도쿄~오사카, 광명~대전 / 비행: 김포~김해, 창밖 사진을 잇달아 찍은 인천~후쿠오카
    const nofly = T => !__X.trackModes(T, 15).includes('f'), SL = [37.55, 126.97], BS = [35.11, 129.04], rail = [line(SL, BS, 400, 0, 138, 0, .06), line(SL, BS, 40, 0, 120, null), line([35.68, 139.77], [34.73, 135.5], 40, 0, 152, null), line([37.42, 126.88], [36.33, 127.43], 20, 0, 42, null)].map(nofly), gmp = all(line([37.56, 126.8], [35.18, 128.94], 300, 0, 65, 0, .05));
    // 내려서 20초마다 점이 있는 차 길이 두 시간 이어져도 비행은 비행 · 하루에 갔다 온 비행 · 바다 건너 짧은 비행 · 100km 안을 빠르게 돈 길은 비행 아님
    const gnd = (a, m0) => Array.from({ length: 360 }, (_, i) => [a[0] + .1 * Math.sin(i / 60), a[1] + i * 3e-4, 1e12 + (m0 + i / 3) * 6e4, null, 0]), has = T => __X.trackModes(T, 15).split('').filter(c => c === 'f').length;
    const air2 = [[[37.56, 126.8], [35.59, 129.35], 75], [[37.56, 126.8], [34.84, 127.61], 75], [[37.56, 126.8], [35.18, 128.94], 90], [[35.55, 139.78], [34.78, 135.44], 90]].map(([a, b, m]) => has([...line(a, b, 300, 0, m, 0, .04), ...gnd(b, m + 5).slice(1)]) >= 300), FK = [33.58, 130.45];
    const back = [[IC, FK, 120], [[37.56, 126.8], JJ, 80]].map(([a, b, m]) => has([...line(a, b, 300, 0, m, 0, .04), ...gnd(b, m + 5).slice(1), ...line([b[0], b[1] + .11], a, 300, m + 130, 2 * m + 130, 0, .04)]) >= 600), sea = [line([21.32, -157.92], [20.9, -156.43], 30, 0, 40, null), line([37.94, 23.94], [37.43, 25.35], 30, 0, 40, null)].map(T => has(T) >= 30), ring = has(Array.from({ length: 800 }, (_, i) => [33.5 + .1 * Math.sin(i / 20), 126.6 + .1 * Math.cos(i / 20), 1e12 + i * 1600, null, 0])) === 0;
    const cut = T => __X.flyCut(T, __X.trackModes(T, 15), 1).length === T.length;
    return { air2, back, sea, ring, lay: stop(LV, 2), rt: stop(RT, 2), rail, gmp, jeju: all(J), split: all(W), film: fl.length, land: F.P.filter(p => !p.fly && p.lat > 33.8 && p.lat < 37.3).length, carFly: car.P.some(p => p.fly), gps: __X.flyCut(G, gm).length, gf: gm.includes('f'), ktx: cut(K) && !__X.trackModes(K3, 15).includes('f'), road: cut(H2) }; });
  ok('이동 영상: 찻길 모양을 따라 날지 않음', r.film > 20 && r.film < 120 && r.land === 0, r); ok('차로만 간 날은 비행 없음', !r.carFly, r); ok('GPS로 남은 비행은 영상에서 그대로', r.gf && r.gps === 301, r); ok('갈아타며 들른 곳이 남음', r.lay && r.rt, r); ok('KTX와 신칸센은 비행이 아니고 김포에서 김해는 비행', r.rail.every(Boolean) && r.gmp, r); ok('내려서 다닌 길이 이어져도 비행', r.air2.every(Boolean), r); ok('하루에 갔다 온 비행', r.back.every(Boolean), r); ok('바다 건너 짧은 비행', r.sea.every(Boolean), r); ok('빠르게 돈 짧은 길은 비행 아님', r.ring, r); ok('여수에서 제주는 비행', r.jeju, r); ok('토막 난 비행도 끝까지 비행', r.split, r); ok('KTX와 고속도로는 비행이 아님', r.ktx && r.road, r);
  const m = await g.evaluate(() => { const A = __D[0], up = L => L.filter(q => q[0] > 33.8 && q[0] < 37.3).length; const sv = __X.glRoute({ t: 'album_fl', album: 1 }), d = sv ? sv.querySelector('path').getAttribute('d') : ''; const kv = { 'track:walk_fl_a': JSON.stringify(A), 'track:walk_fl_b': JSON.stringify(__D[1]) }, rt = __X.famTripShape(kv, ['walk_fl_a', 'walk_fl_b']);
    return { card: (d.match(/M/g) || []).length, one: __X.cSegs({ tr: A, M: { car: 15 } }).map(s => [s.length, up(s)]), fam: rt.split('|').map(x => up(x.split(' ').map(q => q.split(',').map(Number)))) }; });
  ok('내 MPD 카드 길에 한국 찻길이 없음', m.card === 2, m); ok('기록 카드 길에도 없음', m.one.length && m.one.every(x => !x[1]), m); ok('가족 앨범 카드 길에도 없음', m.fam.length && m.fam.every(x => !x), m);
  await g.goto(BASE + '?my=1&t=album_fl'); await g.waitForFunction(() => window.__P && document.querySelector('.sy-c'), null, { timeout: 20000 }).catch(() => {}); await g.waitForTimeout(5000);
  const s = await g.evaluate(() => { const P = window.__P, sky = P.P.filter(p => p[3]), gnd = P.P.filter(p => !p[3]); return { air: P.air, sky: sky.length, a: sky[0] && sky[0][3].a.slice(0, 2), b: sky[0] && sky[0][3].b.slice(0, 2), mid: gnd.filter(p => p[1] > 33.8 && p[1] < 37.3).length, gnd: gnd.length }; });
  ok('여행 첫 화면: 하늘길 하나', s.air === 1, s); ok('땅 위에 한국 찻길이 없음', s.mid === 0, s); ok('인천에서 떠서 후쿠오카에 내림', s.a && Math.abs(s.a[1] - 37.46) < .1 && Math.abs(s.b[1] - 33.58) < .1, s); ok('일본에서 다닌 찻길은 그대로', s.gnd > 60, s); ok('오류 없음', !errs.length, errs);
  if (process.env.SHOT) await g.screenshot({ path: process.env.SHOT });
} catch (e) { ok('시험이 끝까지 돌아감', false, String(e.stack)); }
await b.close(); sv.close(); console.log(bad ? `❌ ${bad}개 실패` : '모두 통과'); process.exit(bad ? 1 : 0);
