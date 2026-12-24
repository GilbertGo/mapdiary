// 판 -698 서로 위치 보기: 링크 하나로(계획·로그인 없이) 두 휴대폰이 서로 위치를 보는지, 끄기·끝내기·오래된 위치·권한 없음까지
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webmanifest': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  if (f.endsWith(path.sep + 'index.html')) { const h = fs.readFileSync(f, 'utf8'), i = h.lastIndexOf('</script>'); return r.end(h.slice(0, i) + '\n;window.__T={usKeep,usAll,usTill,usMsg,ls,usFamPhoto,trackAdd,guestDrop,guestLive,usFamCut,usGap,usForget,whereGo,planGo,trRoom,usGet,usSet,fsPut,roomSeal};\n' + h.slice(i)); } fs.createReadStream(f).pipe(r); });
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
  const A = await phone(IOS, [48.8584, 2.2945]); await go(A, BASE + '?us=1'); await shot(A, 'us-icon'); ok('아이폰: 아이콘 만드는 순서부터', /홈 화면에 추가/.test(await T(A)) && await A.locator('.us-pick').count() === 0, await T(A)); await tap(A, '아이콘 없이 지금 하기'); await shot(A, 'us-start');
  ok('만드는 화면: 이름 하나, 멤버와 가족 둘', /여행 멤버에게 보내기/.test(await T(A)) && /가족에게 보내기/.test(await T(A)) && await A.locator('.us-card input').count() === 1 && await A.locator('.us-pick').count() === 2 && /카카오로 로그인/.test(await T(A)), await T(A));
  await tap(A, '여행 멤버에게 보내기'); ok('이름이 비면 만들지 않음', !(await A.evaluate(() => __T.usAll().length)), '');
  await A.fill('#us-nm', '민석'); await tap(A, '여행 멤버에게 보내기'); await A.waitForSelector('.us-sheet'); await A.waitForTimeout(3000); await shot(A, 'us-empty');
  const o1 = await A.evaluate(() => __T.usAll()[0]), link = BASE + '?us=1#k=' + o1.c; ok('만들면 바로 링크 보내기가 보임', /카카오톡으로 링크 보내기/.test(await T(A)) && /링크를 보내 주세요/.test(await T(A)), await T(A));
  await tap(A, '카카오톡으로 링크 보내기'); const k1 = await A.evaluate(() => __kk[0]); ok('카톡 카드: 누구인지와 링크', /민석님은 여행 중/.test(k1.content.title) && k1.content.link.mobileWebUrl.endsWith('?us=1#k=' + o1.c), k1);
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
  await go(B, BASE); await shot(B, 'us-home'); const n0 = 0, z0 = B.puts.length; B.puts.length = 0; await B.evaluate(() => { const D0 = Date.now; Date.now = () => D0() + 90000; }); await B.waitForTimeout(500); await B.evaluate(() => __T.usKeep()); await B.waitForTimeout(800);
  ok('MPD 다른 화면을 봐도 위치가 감', B.puts.filter(x => x[0] === 'PATCH' && /\/ul\//.test(x[1])).length > n0, n0);
  await go(C, BASE); await C.waitForTimeout(5500); ok('처음 화면에 위치 공유', /위치 공유/.test(await T(C)) || /지금 어디/.test(await T(C)), await T(C)); ok('위치를 허락 안 한 휴대폰은 다른 화면에서 안 물음', await C.evaluate(() => __asked) === 0, '');
  // 끄기
  await go(B, link); await B.waitForTimeout(1500); await B.locator('[aria-label="더 보기"]').click(); await B.waitForTimeout(300); await shot(B, 'us-menu'); const mn = await B.locator('.tx-menu').innerText(); ok('메뉴 이름은 멤버 초대', /멤버 초대/.test(mn) && !/사람 더 부르기/.test(mn), mn); await B.locator('.tx-menu button', { hasText: '멤버 초대' }).click(); await B.waitForTimeout(300); ok('초대하기를 누르면 링크 보내기', /카카오톡으로 링크 보내기/.test(await T(B)), await T(B)); await B.locator('.sheet-bg').last().evaluate(e => e.remove()); await B.locator('[aria-label="더 보기"]').click(); await B.waitForTimeout(300); await B.getByRole('switch').click(); await B.waitForTimeout(1800);
  ok('내 위치 끄기: 바로 한 줄로 알림', /내 위치를 꺼 두었어요/.test(await T(B)), await T(B)); const D = await phone(IOS, [48.85, 2.35]); await go(D, link); await D.fill('#us-nm', '지호'); await tap(D, '내 위치 켜고 보기'); await D.waitForTimeout(3000);
  ok('끈 사람은 지도에서 사라짐', /위치를 꺼 두었어요/.test(await T(D)) && await D.locator('.us-man', { hasText: '서연' }).count() === 0, await T(D));
  ok('이름표가 서로 안 겹침', await D.evaluate(() => { const r = [...document.querySelectorAll('.us-man')].map(e => e.getBoundingClientRect()); return r.every((a, i) => r.every((b, j) => i >= j || a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)); }), '');
  // 점검에서 나온 것: 꺼 둔 채 다시 열고 켜기 · 올리는 중에 끄기 · 거절 뒤 안 묻기 · 넘어온 링크
  await B.reload(); await B.waitForFunction(() => window.__T); await B.waitForTimeout(2500); await tap(B, '켜기'); await B.waitForTimeout(2500); await D.waitForTimeout(8500); ok('꺼 둔 채 다시 열어 켜면 바로 상대에게 보임', await D.locator('.us-man', { hasText: '서연' }).count() === 1, await T(D));
  await B.evaluate(() => { window.__slow = 2500; }); await B.reload(); await B.waitForFunction(() => window.__T); await B.evaluate(() => { window.__slow = 2500; }); await B.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await B.waitForTimeout(600); await B.locator('[aria-label="더 보기"]').click(); await B.getByRole('switch').click(); await B.waitForTimeout(5000); await D.waitForTimeout(8500);
  ok('위치를 보내는 중에 꺼도 꺼진 채로', /위치를 꺼 두었어요/.test(await T(D)) && await D.locator('.us-man', { hasText: '서연' }).count() === 0, await T(D));
  await C.evaluate(() => sessionStorage.removeItem('usNo')); await go(C, link); const c0 = await C.evaluate(() => __asked); await C.waitForTimeout(33000); ok('거절한 뒤엔 저절로 다시 묻지 않음', c0 === 1 && await C.evaluate(() => __asked) === 1, c0);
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
try { for (const k of Object.keys(DB)) delete DB[k]; NET = 1;
  // ---- 판 -699 가족에게 보내기 ----
  const F = await phone(IOS, [48.8584, 2.2945], { nick: '민석' }); await go(F, BASE + '?us=1&to=f'); await F.waitForSelector('.us-sheet'); await F.waitForTimeout(3500); await shot(F, 'fam-made');
  const o = await F.evaluate(() => __T.usAll()[0]), fl = BASE + '?us=1#k=' + o.c; ok('가족에게 보내기: 이름이 있으면 바로 만들어짐', o.k === 'f' && /가족에게 보이는 내 위치/.test(await T(F)) && /카카오톡으로 링크 보내기/.test(await T(F)), [o, await T(F)]);
  await tap(F, '카카오톡으로 링크 보내기'); ok('가족 카드 글', /민석님은 여행 중/.test((await F.evaluate(() => __kk[0])).content.title), await F.evaluate(() => __kk[0]));
  // 앱을 열 때마다 저절로 남음(다른 화면에서도)
  for (const ll of [[48.8606, 2.3376], [48.8530, 2.3499]]) { await F.evaluate(p => sessionStorage.setItem('__ll', JSON.stringify(p)), ll); await go(F, BASE); await F.waitForTimeout(2500); }
  const tr = await F.evaluate(() => __T.ls.get('usTrail', null)); ok('MPD를 열기만 해도 있던 곳이 저절로 남음', tr && tr.p.length === 3, tr); ok('다닌 길도 서버엔 잠긴 채', docs(/\/ut\//).length === 1 && !/48\.8/.test(JSON.stringify(DB)), docs(/./));
  const n1 = await F.evaluate(async () => { const c = document.createElement('canvas'); c.width = c.height = 40; c.getContext('2d').fillRect(0, 0, 40, 40); const th = c.toDataURL('image/jpeg'), id = 'w_x1'; localStorage.setItem('trackName:' + id, '"하루"'); __T.ls.set('track:' + id, [[48.85, 2.34, Date.now() - 6e4, 20, 1], [48.851, 2.341, Date.now(), 20, 1]]); __T.ls.set('guestLinks', { 'w_x1~fam': { r: 'gvx', k: 'k', ph: {}, mn: 0 } }); return __T.usFamPhoto(id, 'https://gilbertgo.github.io/mapdiary/?v=gvx&rv=1#k=k', [{ thumb: th }, { thumb: th }]); }); ok('고른 사진을 가족 링크에도', n1 === 1 && docs(/\/ug\//).length === 1, n1);
  const G = await phone(KK, null); await go(G, fl); await G.waitForTimeout(3500); await shot(G, 'fam-view');
  ok('가족: 누르면 바로 지도 · 아무것도 안 켬 · 위치를 안 물음', /민석/.test(await T(G)) && await G.evaluate(() => __asked) === 0 && await G.locator('.us-man').count() === 1 && docs(/\/ul\//).length === 1 && !/내 위치가 안 가고/.test(await T(G)), await T(G));
  ok('가족: 다닌 길과 사진이 보임', await G.locator('.us-map path').count() >= 2 && /사진 2장과 길 보기/.test(await T(G)) && await G.locator('.us-ph img').count() === 2, [await G.locator('.us-map path').count(), await T(G)]);
  const v = await G.evaluate(() => { const s = document.querySelector('.us-sheet').getBoundingClientRect().top; return [...document.querySelectorAll('.us-man,.us-pt')].every(e => { const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < s; }); }); ok('이름표가 판 위에', v, v);
  // 내 위치 · 부채꼴
  ok('보기만 하는 가족도 내 위치 버튼: 보내지 않음', await (async () => { await G.context().grantPermissions([]).catch(() => {}); const n = docs(/\/ul\//).length; await G.evaluate(() => { window.__ll = [48.855, 2.345]; }); await G.locator('.us-loc').click(); await G.waitForTimeout(1500); return docs(/\/ul\//).length === n && await G.locator('.us-me').count() === 1; })(), await T(G));
  await G.evaluate(() => { const e = new Event('deviceorientation'); e.webkitCompassHeading = 90; e.webkitCompassAccuracy = 10; dispatchEvent(e); }); await G.waitForTimeout(400); ok('바라보는 쪽 부채꼴', await G.evaluate(() => { const f = document.querySelector('.us-fan'); return getComputedStyle(f).display === 'block' && document.querySelector('.us-map').style.getPropertyValue('--hd') === '90deg'; }), '');
  // 판 -701: 갈 곳 핀은 없앰(메뉴 · 지도 꾹 누르기 · 예전에 꽂아 둔 핀)
  await G.evaluate(() => { const R = __T.ls.get('usRooms', []); R[0].go = { lat: 48.855, lng: 2.345 }; __T.ls.set('usRooms', R); }); await G.reload(); await G.waitForFunction(() => window.__T); await G.waitForTimeout(3000);
  await G.evaluate(() => document.querySelector('.us-map').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 195, clientY: 200 }))); await G.waitForTimeout(400); await G.locator('[aria-label="더 보기"]').click(); await G.waitForTimeout(300); await shot(G, 'us-menu-fam');
  ok('갈 곳 핀이 어디에도 없음', !/갈 곳|여기로 정하기/.test(await T(G)) && await G.locator('.us-gp, .us-go, .us-pkb').count() === 0 && await G.locator('.tx-menu button').count() >= 3, await T(G)); await G.locator('.sheet-bg').last().evaluate(e => e.remove());
  // 판 -700: 사람 위치 길찾기는 우리나라에서도 구글(버스 · 지하철), 중국은 가오더, 계획 장소는 네이버 그대로
  const w7 = await G.evaluate(() => { const f = (n, la, ln) => { window.__op = ''; __T[n]({ lat: la, lng: ln, n: '지호 위치' }); return window.__op; }; return { kr: f('whereGo', 37.5665, 126.978), jp: f('whereGo', 33.5902, 130.4017), eu: f('whereGo', 48.8566, 2.3522), tw: f('whereGo', 25.033, 121.5654), hk: f('whereGo', 22.3193, 114.1694), ok: f('whereGo', 26.2124, 127.6809), cn: f('whereGo', 39.9042, 116.4074), un: [...document.scripts].some(s => /onclick: \(\) => planGo\(\{/.test(s.textContent)) }; });
  ok('우리나라 위치 길찾기도 구글', /google\.com\/maps\/dir.*destination=37\.5665,126\.978&travelmode=transit/.test(w7.kr), w7); ok('외국은 구글이 고르는 대로', [w7.jp, w7.eu, w7.tw, w7.hk, w7.ok].every(u => /google\.com\/maps\/dir/.test(u) && !/travelmode/.test(u)), w7); ok('중국은 가오더', /amap/.test(w7.cn), w7); ok('위치 버튼이 모두 바뀜', !w7.un, w7);
  // 여러 날
  await F.evaluate(() => { const T = __T.ls.get('usTrail', null), d = 864e5; T.p = [[48.80, 2.12, Date.now() - d - 36e5], [48.81, 2.13, Date.now() - d - 34e5], ...T.p]; __T.ls.set('usTrail', T); const R = __T.ls.get('usRooms', []); R[0].at -= 2 * d; __T.ls.set('usRooms', R); }); await F.reload(); await F.waitForFunction(() => window.__T); await F.waitForTimeout(3000); await go(F, fl); await F.waitForTimeout(2500);
  await G.reload(); await G.waitForFunction(() => window.__T); await G.waitForTimeout(3500); await shot(G, 'fam-days'); ok('날마다 고르기', await G.locator('.us-chips button').count() === 2, await T(G)); await G.locator('.us-chips button').last().click(); await G.waitForTimeout(600); ok('지난 날을 누르면 그날 길', await G.locator('.us-map path').count() >= 2 && await G.locator('.us-ph').count() === 0, await T(G));
  // 어디야? → 본인만
  await F.evaluate(() => { const D0 = Date.now; }); await G.evaluate(() => { const D0 = Date.now; Date.now = () => D0() + 36e5; }); await G.waitForTimeout(9000); await G.locator('.us-b.ask').click(); const ak = await G.evaluate(() => __kk[__kk.length - 1]); ok('가족의 어디야? 링크', /지금 어디야/.test(ak.content.title) && /&q=1$/.test(ak.content.link.mobileWebUrl), ak);
  const H = await phone(KK, [48.8462, 2.3371]); await go(H, fl + '&q=1'); await shot(H, 'fam-ask'); ok('어디야?를 누르면 본인인지 묻고, 누르기 전엔 안 보냄', /민석님이세요/.test(await T(H)) && await H.evaluate(() => __asked) === 0, await T(H));
  await tap(H, '네, 내 위치 보여 주기'); await H.waitForTimeout(3000); ok('네를 누르면 같은 사람으로 보냄', docs(/\/ul\//).length === 1 && docs(/\/ut\//).length >= 2 && /가족에게 보이는 내 위치/.test(await T(H)), docs(/./));
  // 받은 링크를 먼저 눌러 본 창에서도 본인인지 물음 · 아니면 되돌리기
  const V = await phone(KK, [48.84, 2.33]); await go(V, fl); await V.waitForTimeout(2000); await go(V, fl + '&q=1'); await V.waitForTimeout(1500); ok('보기만 하던 창에서도 본인인지 물음', /민석님이세요/.test(await T(V)), await T(V)); await tap(V, '네, 내 위치 보여 주기'); await V.waitForTimeout(2500); const nU = docs(/\/ut\//).length; await V.locator('[aria-label="더 보기"]').click(); await tap(V, '민석님이 아니에요'); await V.waitForTimeout(3500);
  ok('본인이 아니면 보기로 돌아가고 그 위치는 지워짐', await V.evaluate(() => { const o = __T.usAll()[0]; return o.v === 1 && !o.me && !__T.ls.get('usTrail', null); }) && docs(/\/ut\//).length < nU, [nU, docs(/./)]); await V.close();
  await F.reload(); await F.waitForFunction(() => window.__T); await F.waitForTimeout(3500);   // 만든 사람 위치를 다시
  // 가족도 원하면 켜기
  await G.evaluate(() => { window.__ll = [37.5, 127]; }); await G.locator('[aria-label="더 보기"]').click(); await tap(G, '내 위치도 보여 주기'); await G.fill('#at', '엄마'); await tap(G, '확인'); await G.waitForTimeout(3000); ok('가족도 원하면 켤 수 있음', docs(/\/ul\//).length === 2, docs(/\/ul\//));
  // 꺼 둔 동안의 길은 다시 켜도, 사진과 길 보기에도 안 실림
  await go(F, fl); await F.waitForTimeout(2500); await F.locator('[aria-label="더 보기"]').click(); await tap(F, '내 위치 보여 주기'); await F.waitForTimeout(2000);
  const off = await F.evaluate(() => { const t = Date.now() + 5; __T.ls.set('walkNow', 'w_x1'); const P = __T.ls.get('track:w_x1', []); P.push([48.9, 2.5, t, 20, 1], [48.91, 2.51, t + 5, 20, 1]); __T.ls.set('track:w_x1', P); const cut = __T.usFamCut('w_x1', { at: 1 }); return { t, cut: cut && [cut(t), cut(__T.usAll()[0].offAt - 1000)] }; }); ok('꺼 두면 사진과 길 보기에 새 길이 안 실림', off.cut && off.cut[0] === true && off.cut[1] === false, off);
  await F.waitForTimeout(300); await tap(F, '켜기'); await F.waitForTimeout(3000); const tr2 = await F.evaluate(() => ({ p: __T.ls.get('usTrail', { p: [] }).p, o: __T.usAll()[0], cut: __T.usFamCut('w_x1', { at: 1 }) })); ok('꺼 둔 동안의 길은 다시 켜도 안 올라감', !tr2.p.some(q => q[0] >= 48.9) && tr2.o.gap.length === 1 && !tr2.o.off, tr2); ok('다시 켜도 사진과 길 보기에서 그 구간은 빠짐', await F.evaluate(t => __T.usFamCut('w_x1', { at: 1 })(t), off.t), off);
  // 링크가 끝난 뒤(날짜 지남)에는 여러 번 올려도 그 뒤 길이 안 실림
  const ex = await F.evaluate(() => { const k = ['usRooms', 'usFam', 'usTrail'], keep = k.map(x => __T.ls.get(x, null)), n = Date.now(), R = __T.ls.get('usRooms', []); R[0].till = n - 1000; __T.ls.set('usRooms', R); const a = __T.usFamCut('w_x1', { at: n + 5000 })(n); __T.usForget(R[0].c); const b = __T.usFamCut('w_x1', { at: n + 5000 }), out = [a, b(n), b(n + 6000), b(n - 9e7)]; k.forEach((x, i) => __T.ls.set(x, keep[i])); return out; }); ok('끝난 뒤의 길은 사진과 길 보기에도 안 실림', ex.join() === 'true,true,true,false', ex);
  await F.evaluate(() => __T.ls.set('walkNow', null));
  // 판 -703 끝나는 날: 메뉴엔 없고, 전날부터 만든 사람에게만 한 줄 → 누르면 일주일 더(서버까지)
  { await F.locator('[aria-label="더 보기"]').click(); await F.waitForTimeout(300); const mt = await F.locator('.tx-menu').innerText(); ok('메뉴에 언제까지 없음', !/언제까지/.test(mt) && /모두 끝내기/.test(mt), mt); await F.mouse.click(195, 60); await F.waitForTimeout(300);
    ok('끝나는 날이 멀면 줄 없음', !/꺼져요/.test(await F.locator('.us-foot').innerText()), await T(F));
    const day = n => F.evaluate(n => { const d = new Date(); d.setDate(d.getDate() + n); return d.setHours(23, 59, 0, 0); }, n), mine = () => F.evaluate(() => __T.usAll()[0].till), t0 = await mine();
    const put = t => F.evaluate(async t => { const o = __T.usAll()[0], R = await __T.trRoom(o.c), h = await __T.usGet(R); await __T.fsPut(`rooms/${R.rid}/um/h`, JSON.stringify(await __T.roomSeal(R.key, { ...h, till: t }))); __T.usSet(o.c, { till: t }); }, t);
    for (const [n, w] of [[2, null], [1, '내일 밤 위치 공유가 꺼져요'], [0, '오늘 밤 위치 공유가 꺼져요']]) { await put(await day(n)); await F.reload(); await F.waitForFunction(() => window.__T); await F.waitForTimeout(3500); const f = await F.locator('.us-foot').innerText(); ok(`${n}일 남음: ${w || '줄 없음'}`, w ? f.includes(w) : !/꺼져요/.test(f), f); if (n === 1) { await shot(F, 'us-ends'); await go(G, G.url()); await G.waitForTimeout(2500); ok('받은 사람에겐 안 보임', !/꺼져요/.test(await T(G)), await T(G)); } }
    NET = 0; await tap(F, '계속 켜 두기'); await F.waitForTimeout(6000); ok('인터넷이 없으면 안 바뀌고 알림', await mine() === await day(0) && await F.locator('.save-fail').count() > 0, await T(F)); NET = 1; await F.locator('.save-fail button').last().click(); await F.waitForTimeout(500);
    await tap(F, '계속 켜 두기'); await F.waitForTimeout(1500); const sv = await F.evaluate(async () => (await __T.usGet(await __T.trRoom(__T.usAll()[0].c))).till); ok('누르면 일주일 더, 서버에도', await mine() === await day(7) && sv === await day(7) && !/꺼져요/.test(await F.locator('.us-foot').innerText()), [await mine(), sv, await T(F)]);
    // 해외: 밤이 아니면 여기 시각으로 · 위치를 꺼 둬도 보임 · 다른 휴대폰에서 끝낸 링크는 안 되살림(마지막에 서버 것을 되돌림)
    await put(await F.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.setHours(9, 59, 0, 0); })); await F.reload(); await F.waitForFunction(() => window.__T); await F.waitForTimeout(3500); ok('해외에선 여기 시각', /내일 오전 9:59에 위치 공유가 꺼져요/.test(await T(F)), await T(F));
    await F.evaluate(() => { const o = __T.usAll()[0]; __T.usSet(o.c, { off: 1, want: 0 }); }); await F.reload(); await F.waitForFunction(() => window.__T); await F.waitForTimeout(3500); await shot(F, 'us-ends-off'); ok('위치를 꺼 둬도 꺼지는 날은 보임', /내 위치를 꺼 두었어요/.test(await T(F)) && /위치 공유가 꺼져요/.test(await T(F)), await T(F));
    await F.evaluate(() => { const o = __T.usAll()[0]; __T.usSet(o.c, { off: 0, want: 1 }); });
    const kp = await F.evaluate(() => ['usRooms', 'usFam', 'usTrail'].map(k => [k, __T.ls.get(k, null)])), sv0 = { ...DB }, oc = kp[0][1][0].c;
    await F.evaluate(async () => { const o = __T.usAll()[0], R = await __T.trRoom(o.c); await __T.fsPut(`rooms/${R.rid}/um/h`, JSON.stringify(await __T.roomSeal(R.key, { v: 1, end: 1, at: Date.now() }))); }); await tap(F, '계속 켜 두기'); await F.waitForTimeout(2500);
    const eh = await F.evaluate(async c => __T.usGet(await __T.trRoom(c)), oc); ok('다른 휴대폰에서 끝낸 링크는 되살아나지 않음', eh.end === 1 && /위치 보기가 끝났어요/.test(await T(F)), [eh, await T(F)]);
    for (const k of Object.keys(DB)) delete DB[k]; Object.assign(DB, sv0); await F.evaluate(a => a.forEach(([k, v]) => __T.ls.set(k, v)), kp); await put(t0); await F.goto(fl); await F.reload(); await F.waitForFunction(() => window.__T); await F.waitForTimeout(3500); }
  // 하트와 짧은 메모
  await F.locator('.us-lik').click(); await F.waitForSelector('#us-memo'); await F.fill('#us-memo', '노을'); await shot(F, 'heart'); await tap(F, '저장'); await F.waitForTimeout(400); await shot(F, 'heart-map'); const lk = await F.evaluate(() => __T.ls.get('usLikes', [])); ok('하트와 메모', lk.length === 1 && lk[0].m === '노을' && await F.locator('.us-hp').count() === 1, lk); ok('하트는 서버로 안 감', !JSON.stringify(DB).includes('노을'), '');
  // 멤버와 안 섞임 · 기록 지우면 사진도 · 끝내기
  await F.evaluate(async () => { await __T.guestDrop('w_x1'); }); await F.reload(); await F.waitForFunction(() => window.__T); await F.waitForTimeout(3500); ok('기록을 지우면 가족 링크의 사진도 사라짐', docs(/\/ug\//).length === 0, docs(/\/ug\//));
  await F.locator('[aria-label="더 보기"]').click(); await F.waitForTimeout(300); await tap(F, '모두 끝내기'); await tap(F, '끝내기'); await F.waitForTimeout(2000); ok('끝내면 위치와 다닌 길이 모두 지워짐', docs(/\/(ul|ut|ug)\//).length === 0 && !(await F.evaluate(() => __T.ls.get('usTrail', null))), docs(/./));
  ok('끝내도 연 자리와 하트는 이 휴대폰에 남음', await F.evaluate(() => (__T.ls.get('usPath', []) || []).length >= 1 && __T.ls.get('usLikes', []).length === 1), '');
  // 거절하면 다른 화면에서 다시 안 물음
  const N = await phone(IOS, null, { nick: '민석' }); await go(N, BASE + '?us=1&to=f'); await N.waitForTimeout(2500); const a0 = await N.evaluate(() => __asked); await go(N, BASE); await N.waitForTimeout(3000); ok('위치를 거절하면 다른 화면에서 다시 묻지 않음', a0 >= 1 && await N.evaluate(() => __asked) === 0, a0);
  // 따로 된 아이콘
  const P = await phone(IOS.replace('iPhone; CPU iPhone OS 18_5 like Mac OS X', 'Linux; Android 15'), [48.85, 2.35], { nick: '민석' }); await go(P, BASE + '?us=1&app=loc'); const mf = await P.evaluate(async () => { const m = document.querySelector('link[rel=manifest]').href, j = await (await fetch(m)).json(), im = await Promise.all(j.icons.map(async i => (await fetch(i.src)).ok)); return { n: j.name, s: j.start_url, id: j.id, im, t: document.querySelector('meta[name=apple-mobile-web-app-title]').content, a: (await fetch(document.querySelector('link[rel=apple-touch-icon]').href)).ok }; }); await shot(P, 'us-loc');
  ok('위치 공유 화면은 따로 된 이름과 그림', mf.n === 'MPD 여행 중' && /us=1/.test(mf.s) && mf.id !== './' && mf.im.every(Boolean) && mf.t === 'MPD 여행 중' && mf.a && /여행 기록 보기/.test(await T(P)), mf);
  await tap(P, '가족에게 보내기'); await P.waitForSelector('.us-sheet'); await go(P, BASE + '?us=1&app=loc'); await P.waitForTimeout(1500); ok('아이콘을 누르면 바로 지도', await P.locator('.us-sheet').count() === 1, P.url()); await P.locator('[aria-label="뒤로"]').click(); await P.waitForTimeout(2000); ok('뒤로 가면 멤버와 가족 고르는 화면', await P.locator('.us-pick').count() === 2, P.url());
  await go(P, BASE + '?us=1&app=loc'); await P.waitForTimeout(1500); await P.locator('[aria-label="더 보기"]').click(); await tap(P, '여행 멤버에게 보내기'); await P.waitForTimeout(3000); ok('아이콘으로 연 뒤에도 멤버에게 보내기', await P.evaluate(() => __T.usAll().map(o => o.k).sort().join()) === 'f,m' && /링크를 보내 주세요/.test(await T(P)), await T(P));
  await go(P, BASE + 'loc.html#k=abcdefghijklmnopqrst'); await P.waitForTimeout(1500); ok('보내기용 주소도 열쇠를 안 잃음', /#k=abcdefghijklmnopqrst/.test(P.url()), P.url());
  await go(P, BASE); ok('MPD 아이콘은 그대로', await P.evaluate(() => document.querySelector('link[rel=manifest]').getAttribute('href')) === 'manifest.webmanifest', ''); ok('화면 오류 없음 P', !P.errs.length, P.errs);
  // 카톡 로그인
  const K = await phone(IOS, [48.85, 2.35]); await K.addInitScript(() => { const A = { currentUser: null }; window.__mdAuthStub = { auth: A, onChange(f) { f(A.currentUser); }, signIn: async () => { A.currentUser = { uid: 'u9', displayName: '지호', providerData: [{ providerId: 'oidc.kakao' }], getIdToken: async () => 'a' }; }, signOut: async () => {} }; });
  await go(K, BASE + '?us=1'); await tap(K, '아이콘 없이 지금 하기'); await shot(K, 'us-login'); await tap(K, '카카오로 로그인'); await K.waitForTimeout(800); await shot(K, 'us-loggedin'); ok('카톡으로 로그인하면 이름이 저절로', await K.inputValue('#us-nm') === '지호' && !/카카오로 로그인/.test(await T(K)), await T(K)); await tap(K, '가족에게 보내기'); await K.waitForSelector('.us-sheet'); ok('이름을 안 쓰고 바로 만들어짐', (await K.evaluate(() => __T.usAll()[0])).nm === '지호', '');
  for (const [n, p] of [['F', F], ['G', G], ['H', H], ['N', N], ['K', K]]) ok('화면 오류 없음 ' + n, !p.errs.length, p.errs);
} catch (e) { ok('가족 끝까지 돎', false, String(e).slice(0, 700)); for (const c of br.contexts()) for (const p of c.pages()) await shot(p, 'fam-fail' + Math.random().toString(36).slice(2, 5)).catch(() => {}); }
await br.close(); srv.close(); process.exit(bad ? 1 : 0);
