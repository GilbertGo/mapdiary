// 판 -698 서로 위치 보기: 링크 하나로(계획·로그인 없이) 두 휴대폰이 서로 위치를 보는지, 끄기·끝내기·오래된 위치·권한 없음까지
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  if (f.endsWith(path.sep + 'index.html')) { const h = fs.readFileSync(f, 'utf8'), i = h.lastIndexOf('</script>'); return r.end(h.slice(0, i) + '\n;window.__T={usKeep,usAll,usTill,usMsg};\n' + h.slice(i)); } fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
let bad = 0; const ok = (n, c, m) => { console.log(`${c ? '✅' : '❌'} ${n}${c ? '' : ' — ' + JSON.stringify(m)}`); if (!c) bad++; };
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), DB = {}; let NET = 1;
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', KK = IOS.replace('Safari/604.1', 'KAKAOTALK 25.1.0');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64');
async function phone(ua, ll, ls = {}) {   // ll null = 위치 허용 안 함
  const cx = await br.newContext({ viewport: { width: 390, height: 700 }, deviceScaleFactor: 2, locale: 'ko-KR', timezoneId: 'Europe/Paris', hasTouch: true, isMobile: true, serviceWorkers: 'block', userAgent: ua }), puts = [];
  await cx.route(u => !u.href.startsWith(BASE), async r => { const q = r.request(), u = decodeURIComponent(q.url()), m = q.method(), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (/leaflet\.min\.(js|css)/.test(u)) return r.fulfill({ path: path.join(LF, /\.js/.test(u) ? 'leaflet.js' : 'leaflet.css'), headers: h });
    if (/mqtt|kakao/.test(u) && /\.js/.test(u)) return r.fulfill({ body: /mqtt/.test(u) ? 'window.mqtt={connect:()=>({on(){},once(){},subscribe(){},unsubscribe(){},publish(){},end(){}})}' : 'window.__kk=[];window.Kakao={isInitialized:()=>true,init(){},Share:{sendDefault:o=>{window.__kk.push(o)}}}', contentType: 'text/javascript', headers: h });
    if (!NET) return r.abort();
    if (/identitytoolkit|securetoken/.test(u)) return r.fulfill({ json: { idToken: 'a', refreshToken: 'r', localId: 'u1', expiresIn: '3600', id_token: 'a', refresh_token: 'r', user_id: 'u1' }, headers: h });
    if (/tile\.googleapis/.test(u)) return /createSession/.test(u) ? r.fulfill({ json: { session: 's1', expiry: String(Math.floor(Date.now() / 1000) + 9e5) }, headers: h }) : /viewport/.test(u) ? r.fulfill({ json: { copyright: 'Map data ©Google' }, headers: h }) : r.fulfill({ body: PNG, contentType: 'image/png', headers: h });
    if (/firestore/.test(u) && /\/rooms\//.test(u)) { const k = new URL(q.url()).pathname.split('/documents/')[1]; if (m === 'OPTIONS') return r.fulfill({ body: '', headers: h }); puts.push([m, k]);
      if (/mpderr/.test(k)) return r.fulfill({ json: {}, headers: h });
      if (m === 'PATCH') { DB[k] = JSON.parse(q.postData()).fields; return r.fulfill({ json: {}, headers: h }); } if (m === 'DELETE') { delete DB[k]; return r.fulfill({ json: {}, headers: h }); }
      if (k.split('/').length === 3) return r.fulfill({ json: { documents: Object.keys(DB).filter(x => x.startsWith(k + '/')).map(x => ({ name: 'p/' + x, fields: DB[x] })) }, headers: h });
      return DB[k] ? r.fulfill({ json: { fields: DB[k] }, headers: h }) : r.fulfill({ status: 404, json: {}, headers: h }); }
    return r.abort(); });
  await cx.addInitScript(([ll, ls]) => { window.__ll = ll; window.__asked = 0; try { sessionStorage.setItem('kakaoStay', '1'); } catch {} if (!localStorage.getItem('__i')) { localStorage.setItem('__i', '1'); for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, JSON.stringify(v)); }
    try { const P = JSON.parse(sessionStorage.getItem('__ll') || 'null'); if (P) window.__ll = P; } catch {}
    Object.defineProperty(navigator, 'geolocation', { value: { watchPosition: () => 1, clearWatch() {}, getCurrentPosition(a, b) { window.__asked++; setTimeout(() => window.__ll ? a({ coords: { latitude: window.__ll[0], longitude: window.__ll[1], accuracy: 12 }, timestamp: Date.now() }) : b({ code: 1 }), window.__slow || 30); } }, configurable: true });
    navigator.permissions.query = async () => ({ state: window.__ll ? 'granted' : 'prompt' }); window.open = u => { window.__op = u; }; }, [ll, ls]);
  const pg = await cx.newPage(); pg.errs = []; pg.puts = puts; pg.on('pageerror', e => pg.errs.push(e.message)); pg.nav = []; pg.on('framenavigated', f => pg.nav.push([Date.now() % 1e6, f.url().slice(-40)])); return pg;
}
const shot = async (pg, n) => { fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true }); await pg.screenshot({ path: path.join(HERE, `shots/${n}.png`) }); };
const go = async (pg, u) => { await pg.goto(u); await pg.waitForFunction(() => window.__T); await pg.waitForTimeout(1500); }, T = pg => pg.evaluate(() => document.body.innerText), tap = async (pg, t) => { await pg.getByText(t, { exact: true }).locator('visible=true').first().click({ timeout: 6000 }); await pg.waitForTimeout(700); };
const docs = re => Object.keys(DB).filter(k => re.test(k));
try {
  const A = await phone(IOS, [48.8584, 2.2945]); await go(A, BASE + '?us=1'); await shot(A, 'us-start');
  ok('만드는 화면: 이름 하나와 버튼 하나', /서로 위치 보기/.test(await T(A)) && await A.locator('.us-card input').count() === 1 && await A.locator('.us-card button').count() === 1, await T(A));
  await tap(A, '링크 만들기'); ok('이름이 비면 만들지 않음', !(await A.evaluate(() => __T.usAll().length)), '');
  await A.fill('#us-nm', '민석'); await tap(A, '링크 만들기'); await A.waitForSelector('.us-sheet'); await A.waitForTimeout(3000); await shot(A, 'us-empty');
  const o1 = await A.evaluate(() => __T.usAll()[0]), link = BASE + '?us=1#k=' + o1.c; ok('만들면 바로 링크 보내기가 보임', /카카오톡으로 링크 보내기/.test(await T(A)) && /링크를 보내 주세요/.test(await T(A)), await T(A));
  await tap(A, '카카오톡으로 링크 보내기'); const k1 = await A.evaluate(() => __kk[0]); ok('카톡 카드: 누구인지와 링크', /민석님과 서로 위치 보기/.test(k1.content.title) && k1.content.link.mobileWebUrl.endsWith('?us=1#k=' + o1.c), k1);
  ok('서버엔 잠긴 글만(이름·좌표·열쇠 없음)', !/48\.85|민석/.test(JSON.stringify(DB)) && !JSON.stringify(Object.keys(DB)).includes(o1.c) && docs(/\/ul\//).length === 1, Object.keys(DB));
  const B = await phone(KK, [48.8606, 2.3376]); await go(B, link); await shot(B, 'us-join');
  ok('받은 사람: 허락 전엔 위치를 묻지도 보내지도 않음', /민석님과 서로 위치 보기/.test(await T(B)) && await B.evaluate(() => __asked) === 0 && docs(/\/ul\//).length === 1, await T(B));
  await B.fill('#us-nm', '서연'); await tap(B, '내 위치 켜고 보기'); await B.waitForTimeout(3500); await shot(B, 'us-b');
  ok('받은 사람 지도에 보낸 사람 · 거리', await B.locator('.us-man').count() === 1 && /민석/.test(await T(B)) && /나와 3\.\dkm/.test(await T(B)) && /길찾기/.test(await T(B)), await T(B));
  await A.waitForTimeout(8500); await shot(A, 'us-a'); ok('보낸 사람 지도에도 저절로 받은 사람', /서연/.test(await T(A)) && await A.locator('.us-man').count() === 1 && await A.locator('.us-me').count() === 1, await T(A));
  const vis = await A.evaluate(() => { const s = document.querySelector('.us-sheet').getBoundingClientRect().top, f = e => { const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < s && r.left >= 0 && r.right <= innerWidth; }, g = document.querySelector('.g-logo'); return { m: [...document.querySelectorAll('.us-man')].every(f), me: f(document.querySelector('.us-me')), g: g && f(g), c: f(document.querySelector('.g-copy')) }; }); ok('둘 다 판 위 지도 안 · 구글 표시가 안 가림', vis.m && vis.me && vis.g && vis.c, vis);
  await tap(B, '길찾기'); ok('길찾기는 구글 지도(외국)', /google\.com\/maps\/dir/.test(await B.evaluate(() => window.__op || '')), await B.evaluate(() => window.__op));
  // 세 번째 사람(가족) · 오래된 위치
  const C = await phone(IOS, null); await go(C, link); await tap(C, '내 위치 켜고 보기'); await C.waitForTimeout(2500); await shot(C, 'us-noperm');
  ok('위치를 안 켜도 남의 위치는 보이고, 내 것이 안 간다고 알림', /민석/.test(await T(C)) && /내 위치가 안 가고 있어요/.test(await T(C)), await T(C));
  await tap(C, '켜는 방법'); ok('아이폰에 맞는 켜는 방법', /아이폰 설정/.test(await T(C)) && /Safari/.test(await T(C)), await T(C)); await C.locator('.save-fail button').last().click();
  await A.waitForTimeout(8500); ok('안 켠 사람은 "아직 위치를 안 켰어요" · 어디야?', /일행/.test(await T(A)) && /아직 위치를 안 켰어요/.test(await T(A)), await T(A));
  await A.locator('.us-b.ask').first().click(); const k2 = await A.evaluate(() => __kk[__kk.length - 1]); ok('어디야?는 누르면 바로 카톡으로', /민석: 지금 어디야/.test(k2.content.title) && k2.buttons[0].title === '내 위치 보여 주기', k2);
  await go(A, link); ok('같은 링크를 또 눌러도 그 화면 그대로', await A.locator('.us-sheet').count() === 1, A.url());
  await A.addInitScript(() => { const D0 = Date.now; Date.now = () => D0() + 2 * 36e5; }); await A.reload(); await A.waitForFunction(() => window.__T); await A.waitForTimeout(2500); await shot(A, 'us-old');
  ok('오래된 위치는 언제 것인지', /2시간 전에 있던 곳/.test(await T(A)) && !/나와[^\n]*\n길찾기/.test(await T(A)) && await A.locator('.us-man.old').count() >= 1, await T(A));
  // 같은 사람이 다른 브라우저로
  const B2 = await phone(IOS, [48.8606, 2.3376]); await go(B2, link); ok('처음 온 사람이 남의 이름을 누르지 않게 접혀 있음', await B2.locator('.us-was button', { hasText: '민석' }).count() === 0, ''); await tap(B2, '전에 들어온 적이 있어요'); ok('전에 들어온 사람은 이름만 누르면 됨', await B2.locator('.us-was button', { hasText: '서연' }).count() === 1, await T(B2)); await B2.locator('.us-was button', { hasText: '서연' }).click(); await B2.waitForTimeout(3000);
  ok('이름을 눌러 들어오면 사람이 늘지 않음', docs(/\/ul\//).length === 3, docs(/\/ul\//)); await B2.close();
  // 다른 화면에 있어도 · 첫 화면 한 줄
  await go(B, BASE); await shot(B, 'us-home'); const n0 = B.puts.filter(x => x[0] === 'PATCH' && /\/ul\//.test(x[1])).length; await B.waitForTimeout(5500); await B.evaluate(() => __T.usKeep()); await B.waitForTimeout(800);
  ok('MPD 다른 화면을 봐도 위치가 감', B.puts.filter(x => x[0] === 'PATCH' && /\/ul\//.test(x[1])).length > n0, n0);
  await go(C, BASE); await C.waitForTimeout(5500); ok('위치를 허락 안 한 휴대폰은 다른 화면에서 안 물음', await C.evaluate(() => __asked) === 0, '');
  // 끄기
  await go(B, link); await B.waitForTimeout(1500); await B.locator('[aria-label="더 보기"]').click(); await B.waitForTimeout(300); await shot(B, 'us-menu'); await B.getByRole('switch').click(); await B.waitForTimeout(1800);
  ok('내 위치 끄기: 바로 한 줄로 알림', /내 위치를 꺼 두었어요/.test(await T(B)), await T(B)); const D = await phone(IOS, [48.85, 2.35]); await go(D, link); await D.fill('#us-nm', '지호'); await tap(D, '내 위치 켜고 보기'); await D.waitForTimeout(3000);
  ok('끈 사람은 지도에서 사라짐', /위치를 꺼 두었어요/.test(await T(D)) && await D.locator('.us-man', { hasText: '서연' }).count() === 0, await T(D));
  ok('이름표가 서로 안 겹침', await D.evaluate(() => { const r = [...document.querySelectorAll('.us-man')].map(e => e.getBoundingClientRect()); return r.every((a, i) => r.every((b, j) => i >= j || a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)); }), '');
  // 점검에서 나온 것: 꺼 둔 채 다시 열고 켜기 · 올리는 중에 끄기 · 거절 뒤 안 묻기 · 넘어온 링크
  await B.reload(); await B.waitForFunction(() => window.__T); await B.waitForTimeout(2500); await tap(B, '켜기'); await B.waitForTimeout(2500); await D.waitForTimeout(8500); ok('꺼 둔 채 다시 열어 켜면 바로 상대에게 보임', await D.locator('.us-man', { hasText: '서연' }).count() === 1, await T(D));
  await B.evaluate(() => { window.__slow = 2500; }); await B.reload(); await B.waitForFunction(() => window.__T); await B.evaluate(() => { window.__slow = 2500; }); await B.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await B.waitForTimeout(600); await B.locator('[aria-label="더 보기"]').click(); await B.getByRole('switch').click(); await B.waitForTimeout(5000); await D.waitForTimeout(8500);
  ok('위치를 보내는 중에 꺼도 꺼진 채로', /위치를 꺼 두었어요/.test(await T(D)) && await D.locator('.us-man', { hasText: '서연' }).count() === 0, await T(D));
  await go(C, link); const c0 = await C.evaluate(() => __asked); await C.waitForTimeout(33000); ok('거절한 뒤엔 저절로 다시 묻지 않음', c0 === 1 && await C.evaluate(() => __asked) === 1, c0);
  const F = await phone(IOS, [48.85, 2.35]); await go(F, link + '&me=abcdefgh&n=%EA%B0%80%EC%9D%80'); ok('번호가 실린 링크도 누르기 전엔 안 켜짐', await F.inputValue('#us-nm') === '가은' && await F.evaluate(() => __asked) === 0 && !(await F.evaluate(() => __T.usAll().length)), await T(F)); await F.close();
  // 인터넷 끊김
  NET = 0; const E = await phone(IOS, [48.85, 2.35]); await go(E, link); await E.waitForTimeout(3500); ok('인터넷이 끊기면 "끝난 링크"가 아니라 다시 열기', /열지 못했어요/.test(await T(E)) && /다시 열기/.test(await T(E)), await T(E)); NET = 1; await tap(E, '다시 열기'); await E.waitForTimeout(1500); ok('되면 이어서 열림', /민석님과/.test(await T(E)), await T(E));
  // 모두 끝내기
  await A.locator('[aria-label="더 보기"]').click(); await A.waitForTimeout(300); await tap(A, '모두 끝내기'); await go(B, link); await tap(B, '켜기'); await B.waitForTimeout(1500); await go(B, BASE); await B.waitForTimeout(6000); await A.evaluate(() => { window.__slow = 9000; }); await tap(A, '끝내기'); await A.waitForTimeout(1500); await shot(A, 'us-end');
  ok('끝내면 모두의 위치가 서버에서 지워짐', docs(/\/ul\//).length === 0 && /끝냈어요/.test(await T(A)) && !(await A.evaluate(() => __T.usAll().length)), docs(/./));
  await D.waitForTimeout(42000); ok('보고 있던 사람에게도 끝났다고', /위치 보기가 끝났어요/.test(await T(D)) && docs(/\/ul\//).length === 0, [await T(D), docs(/\/ul\//)]);
  await go(E, link); ok('끝난 링크는 다시 안 열림', /끝난 링크예요/.test(await T(E)), await T(E));
  await B.evaluate(() => { const D0 = Date.now; Date.now = () => D0() + 90000; return __T.usKeep(); }); await B.waitForTimeout(1500); ok('끝난 링크엔 다른 화면을 열어 둔 휴대폰도 안 보냄', !(await B.evaluate(() => __T.usAll().length)) && docs(/\/ul\//).length === 0, docs(/\/ul\//));
  for (const [n, p] of [['A', A], ['B', B], ['C', C], ['D', D], ['E', E]]) ok('화면 오류 없음 ' + n, !p.errs.length, p.errs);
} catch (e) { ok('끝까지 돎', false, String(e).slice(0, 700)); for (const c of br.contexts()) for (const p of c.pages()) console.log(JSON.stringify([p.nav && p.nav.slice(-4), p.errs])); for (const c of br.contexts()) for (const p of c.pages()) await shot(p, 'us-fail' + Math.random().toString(36).slice(2, 5)).catch(() => {}); }
await br.close(); srv.close(); process.exit(bad ? 1 : 0);
