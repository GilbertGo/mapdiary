// 판 -701 '여행 중'에서 지나온 곳·하트 → MPD 기록: 하루 하나, 이어지는 날은 한 여행, 지운 것·집·떠나기 전은 안 만듦, 빈 화면 까닭
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist'), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  if (f.endsWith(path.sep + 'index.html')) { const h = fs.readFileSync(f, 'utf8'), i = h.lastIndexOf('</script>'); return r.end(h.slice(0, i) + '\n;window.__T={ls,usRecSync,pastTrips,recWipe,albumGet,trackLoad,emptyWhy,planToday,usKey};\n' + h.slice(i)); } fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
let bad = 0; const ok = (n, c, m) => { console.log(`${c ? '✅' : '❌'} ${n}${c ? '' : ' — ' + JSON.stringify(m)}`); if (!c) bad++; };
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), AND = 'Mozilla/5.0 (Linux; Android 15; SM-S928N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const all = [];
async function open(ls = {}, ua = AND, u = '', city) {
  const cx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR', timezoneId: 'Asia/Seoul', hasTouch: true, isMobile: true, serviceWorkers: 'block', userAgent: ua });
  await cx.route(u => !u.href.startsWith(BASE), r => { const u = r.request().url(), h = { 'access-control-allow-origin': '*' }; if (/leaflet\.min\.(js|css)/.test(u)) return r.fulfill({ path: path.join(LF, /\.js/.test(u) ? 'leaflet.js' : 'leaflet.css'), headers: h });
    if (/mqtt|kakao/.test(u) && /\.js/.test(u)) return r.fulfill({ body: /mqtt/.test(u) ? 'window.mqtt={connect:()=>({on(){},once(){},subscribe(){},unsubscribe(){},publish(){},end(){}})}' : 'window.Kakao={isInitialized:()=>true,init(){},Share:{sendDefault(){}}}', contentType: 'text/javascript', headers: h });
    if (city && /nominatim/.test(u)) return r.fulfill({ json: { address: { city, province: '제주특별자치도', country: '대한민국', country_code: 'kr' } }, headers: h }); return r.abort(); });
  await cx.addInitScript(ls => { try { sessionStorage.setItem('kakaoStay', '1'); } catch {} if (!localStorage.getItem('__i')) { localStorage.setItem('__i', '1'); for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, JSON.stringify(v)); }
    Object.defineProperty(navigator, 'geolocation', { value: { watchPosition: () => 1, clearWatch() {}, getCurrentPosition(a, b) { setTimeout(() => window.__ll ? a({ coords: { latitude: window.__ll[0], longitude: window.__ll[1], accuracy: 12 }, timestamp: Date.now() }) : b({ code: 1 }), 20); } }, configurable: true }); }, ls);
  const pg = await cx.newPage(); pg.errs = []; all.push(pg); pg.on('pageerror', e => pg.errs.push(e.message)); await pg.goto(BASE + u); await pg.waitForFunction(() => window.__T); await pg.waitForTimeout(4500); await pg.waitForFunction(() => window.__T); return pg; }
const T = pg => pg.evaluate(() => document.body.innerText), shot = async (pg, n) => { fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true }); await pg.screenshot({ path: path.join(HERE, `shots/${n}.png`) }); };
const sync = pg => pg.evaluate(() => __T.usRecSync(true)), recs = pg => pg.evaluate(() => __T.pastTrips().map(x => ({ t: x.t, al: !!x.album, n: x.info.name, p: __T.trackLoad(x.t).length })));
const DAY = 864e5, noon = d => { const x = new Date(Date.now() + 9 * 36e5); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate() + d, 1) ; }, ymd = d => new Date(noon(d) + 9 * 36e5).toISOString().slice(0, 10);
const path1 = (d, la = 33.45, ln = 126.56) => [0, 1, 2, 3].map(i => [la + i * 0.01, ln, noon(d) + i * 36e5]);
try {
  // 빈 화면 까닭
  let A = await open({}, AND, '?my=1'); await shot(A, 'usrec-empty'); ok('안드로이드 웹 빈 화면: 앱과 따로 저장·로그인', /MPD 앱에 있는 기록은 아래에서/.test(await T(A)) && /자동 기록은 MPD 앱에서만/.test(await T(A)), await T(A));
  let I = await open({}, IOS, '?my=1'); ok('아이폰 빈 화면엔 MPD 앱 이야기 없음', /같은 계정으로 로그인하면/.test(await T(I)) && !/자동 기록은 MPD 앱에서만/.test(await T(I)), await T(I));
  // 하루
  let B = await open({ usPath: path1(-1) }); let L = await recs(B); await shot(B, 'usrec-one'); ok('지나온 곳이 저절로 기록 하나로, 목록에 바로', L.length === 1 && L[0].p === 4 && /기록 1개/.test(await T(B)), [L, (await T(B)).slice(0, 200)]);
  await sync(B); ok('여러 번 돌아도 하나', (await recs(B)).length === 1, '');
  // 이어지는 날
  await B.evaluate(P => { __T.ls.set('usPath', [...__T.ls.get('usPath', []), ...P]); }, path1(0).filter(q => q[2])); await sync(B); L = await recs(B); ok('이어지는 날은 한 여행', L.filter(x => x.al).length === 1 && L.filter(x => !x.al).length === 2 && L.some(x => /1일차/.test(x.n)) && L.some(x => /2일차/.test(x.n)), L); await B.reload(); await B.waitForTimeout(4000); await shot(B, 'usrec-two');
  // 지우면 안 살아남
  const id = L.find(x => /2일차/.test(x.n)).t; await B.evaluate(id => __T.recWipe(id), id); await B.evaluate(q => __T.ls.set('usPath', [...__T.ls.get('usPath', []), q]), [33.6, 126.7, noon(0) + 9 * 36e5]); await sync(B); await B.reload(); await B.waitForTimeout(3500); ok('지운 날은 안 되살아남', !(await recs(B)).some(x => x.t === id), await recs(B));
  // 조금만 움직임 · 떠나기 전 · 끝난 여행
  let C = await open({ usPath: [[37.5, 127, noon(0)], [37.501, 127, noon(0) + 6e5]] }, AND, '?my=1'); ok('500m 안이면 안 만들고 까닭을 보임', !(await recs(C)).length && /지나온 곳 2곳이 남아 있고/.test(await T(C)), await T(C));
  const plan = (s, nd) => [{ id: 'pj', name: '제주 여행', start: s, nd, at: 1, u: 1, it: [] }];
  let D = await open({ usPath: path1(0, 37.5, 127), tripPlans: plan(ymd(5), 3) }); ok('여행 떠나기 전 날은 안 만듦', !(await recs(D)).length, await recs(D));
  let E = await open({ usPath: path1(0), tripPlans: plan(ymd(-1), 3) }); L = await recs(E); ok('계획이 있으면 그 여행 2일차로', L.some(x => x.n === '제주 여행 2일차') && await E.evaluate(() => !!__T.ls.get('planAlbum:pj', '')), L);
  let F = await open({ usPath: path1(0), tripPlans: plan(ymd(-1), 3), 'tripEnd:pj': 'pj' }); ok('끝낸 여행은 안 만듦', !(await recs(F)).length, await recs(F));
  // 이미 여행 기록이 있는 날 · 집
  let G = await open({ usPath: path1(0), 'track:walk_a': path1(0), 'walkMode:walk_a': 'travel', 'trackName:walk_a': '내 기록' }); L = await recs(G); ok('그날 여행 기록이 있으면 안 겹침', L.length === 1 && L[0].t === 'walk_a', L);
  const H0 = {}; for (let i = 1; i <= 6; i++) { H0['track:walk_h' + i] = path1(-20 - i, 37.5, 127); H0['walkMode:walk_h' + i] = 'hike'; }
  let H = await open({ ...H0, usPath: path1(0, 37.52, 127.02) }); ok('집 둘레 날은 안 만듦', (await recs(H)).length === 6, await recs(H)); await H.evaluate(P => { __T.ls.set('usPath', P); }, path1(0).map(q => [q[0], q[1], q[2] + 1000])); await sync(H); ok('집에서 멀면 만듦', (await recs(H)).length === 7, await recs(H));
  // 하트와 메모
  let J = await open({ usPath: path1(0), usLikes: [{ id: 'k1', la: 33.46, ln: 126.57, ts: noon(0) + 5e6, m: '노을' }] }, AND, '', '제주시'); L = await recs(J); const sp = () => J.evaluate(t => __T.ls.get('walkSpots:' + t, []), L[0].t);
  ok('하트와 메모가 기록에', (await sp()).length === 1 && (await sp())[0].m === '노을' && L[0].p === 5, [await sp(), L]); ok('이름은 도시까지만', /제주/.test(L[0].n) && / 여행$/.test(L[0].n), L);
  await J.evaluate(() => __T.ls.set('usLikes', [{ ...__T.ls.get('usLikes', [])[0], m: '바다 노을' }])); await sync(J); ok('메모를 고치면 기록도', (await sp())[0].m === '바다 노을', await sp());
  await J.evaluate(t => __T.ls.set('walkSpots:' + t, []), L[0].t); await J.evaluate(() => __T.ls.set('usLikes', [{ ...__T.ls.get('usLikes', [])[0], m: '또' }])); await sync(J); ok('기록에서 지운 하트는 안 되살아남', !(await sp()).length, await sp());
  await J.goto(BASE + '?my=1&t=' + L[0].t); await J.waitForTimeout(4000); await shot(J, 'usrec-open'); ok('만든 기록이 열림', new RegExp(L[0].n).test(await T(J)), (await T(J)).slice(0, 300));
  // 사람이 고친 이름
  let N = await open({ usPath: path1(-1) }); L = await recs(N); await N.evaluate(t => __T.ls.set('trackName:' + t, '우리 여행'), L[0].t); await N.evaluate(P => __T.ls.set('usPath', [...__T.ls.get('usPath', []), ...P]), path1(0)); await sync(N); L = await recs(N); ok('고친 이름은 그대로', L.some(x => x.n === '우리 여행' && !x.al) && L.some(x => x.al && x.n === '우리 여행'), L);
  for (const p of all) if (p.errs.length) ok('화면 오류 없음', false, p.errs);
} catch (e) { ok('끝까지 돎', false, String(e).slice(0, 600)); }
await br.close(); srv.close(); process.exit(bad ? 1 : 0);
