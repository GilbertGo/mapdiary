// 판 -717 카카오·구글 두 로그인 하나로 잇기: 가짜 서버(로그인 번호마다 자기 칸만)로 처음부터 끝까지
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`; fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
let bad = 0; const ok = (n, v, x) => { console.log((v ? '✅ ' : '❌ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x).slice(0, 1500))); if (!v) bad++; };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), H = { 'access-control-allow-origin': '*' };
const HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('function albumDelAll()', 'window.__T = { cloudSync, photoPut, photoDel, photoList, acctDel, acctPrev, ls, recPack, goneMark, recWipe, user: () => cloudUser, hold: () => ACCT_HOLD, run: () => ACCT_RUN, busy: () => cloudBusy };\nfunction albumDelAll()');
const FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/', K = 'uKakao', G = 'uGoogle', T0 = Date.UTC(2026, 4, 1, 3);
const JPG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==';
const world = () => ({ db: new Map(), fail: null, no: [], puts: [], clock: 1000, dead: new Set() });
const put = (W, k, v, t) => W.db.set('users/' + k, { d: typeof v === 'string' ? v : JSON.stringify(v), t: t || ++W.clock });
const get = (W, k) => { const x = W.db.get('users/' + k); return x ? JSON.parse(x.d) : null; };
const trk = k => JSON.stringify(Array.from({ length: 8 }, (_, i) => [36 + k * .01 + i * .001, 127, T0 + k * 864e5 + i * 60000, null, 1]));
const h32 = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const rec = (k, name, ph = []) => { const L = { 'track:': trk(k), 'trackName:': JSON.stringify(name), 'walkMode:': '"walk"' }; return { ls: L, ph, sig: h32(JSON.stringify(L) + '|' + ph.join(',')), kv: ['track:', 'trackName:', 'walkMode:'] }; };
const pic = (t, k, m) => ({ t, ts: T0 + k * 864e5 + 60000, lat: 36, lng: 127, m, thumb: JPG, blob: JPG });
async function phone(W, { uid, native, state, pc }) {   // uid = 지금 크롬에 로그인된 번호
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block', ...(pc ? {} : { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }) });
  await c.route('**/*', async r => { const q = r.request(), u = q.url();
    if (/^http:\/\/127[^?]*\/(\?|$)/.test(u)) return r.fulfill({ body: HTML, contentType: 'text/html' }); if (u.startsWith(BASE)) return r.continue();
    if (/leaflet\.min\.js|leaflet\.js/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript', headers: H }); if (/leaflet.*\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css', headers: H });
    if (/mqtt/.test(u)) return r.fulfill({ body: 'window.mqtt={connect(){return{on(){},subscribe(){},unsubscribe(){},publish(){},end(){}}}}', contentType: 'text/javascript', headers: H });
    const J = (o, s) => r.fulfill({ status: s || 200, body: JSON.stringify(o), contentType: 'application/json', headers: { ...H, 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (q.method() === 'OPTIONS') return J({});
    if (u.startsWith('https://securetoken')) { const rt = new URLSearchParams(q.postData()).get('refresh_token'); return W.dead.has(rt) ? J({ error: { message: 'USER_NOT_FOUND' } }, 400) : J({ id_token: 'tok:' + rt.slice(3), refresh_token: rt, expires_in: '3600' }); }
    if (u.includes('accounts:delete')) return J({}); if (u.startsWith('https://firebasestorage')) { W.vdel = (W.vdel || 0) + (q.method() === 'DELETE' ? 1 : 0); return J({}); }
    if (!u.startsWith(FS)) return r.abort();
    const p = decodeURIComponent(u.slice(FS.length).split('?')[0]), who = (q.headers().authorization || '').replace('Bearer tok:', ''), pg = p.split('/');
    if (pg[0] !== 'users') return J({}, 404);
    if (pg[1] !== who) { W.no.push([who, p]); return J({}, 403); }   // 서버 규칙: 자기 칸만
    if (W.fail && W.fail(q.method(), p)) return J({}, 500);
    if (q.method() === 'PATCH') { const f = JSON.parse(q.postData()).fields; W.puts.push(p); W.db.set(p, { d: f.d.stringValue, t: ++W.clock }); return J({}); }
    if (q.method() === 'DELETE') { W.db.delete(p); return J({}); }
    if (pg.length === 3) return J({ documents: [...W.db.keys()].filter(k => k.startsWith(p + '/')).map(k => ({ name: FS + k, fields: { ...(/mask/.test(u) ? {} : { d: { stringValue: W.db.get(k).d } }), t: { integerValue: String(W.db.get(k).t) } } })) });
    return W.db.has(p) ? J({ fields: { d: { stringValue: W.db.get(p).d } } }) : J({}, 404); });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(([uid, K, G, native]) => { if (native) window.MD_NATIVE = true;
    const mk = id => ({ uid: id, refreshToken: 'rt:' + id, email: id === G ? 'a@example.com' : '', displayName: id === G ? '하늘' : '', providerData: [{ providerId: id === G ? 'google.com' : 'oidc.kakao' }], getIdToken: async () => 'tok:' + id }), cb = [];
    const now = sessionStorage.getItem('__u'), cur = now === null ? uid : now; const A = { currentUser: cur ? mk(cur) : null }, set = id => { sessionStorage.setItem('__u', id || ''); A.currentUser = id ? mk(id) : null; cb.forEach(f => f(A.currentUser)); };
    window.__pick = 0; window.__mdAuthStub = { auth: A, onChange: f => { cb.push(f); setTimeout(() => f(A.currentUser), 0); }, signIn: async k => set(k === 'kakao' ? K : G), signOut: async () => set(''), signIn2: async k => { window.__pick++; const u = k === 'kakao' ? K : G; return { uid: u, rt: 'rt:' + u, via: k === 'kakao' ? 'kakao' : '', name: k === 'kakao' ? '바다' : '하늘', email: '' }; } }; }, [uid, K, G, native]);
  await p.goto(BASE + 'privacy.html'); await p.evaluate(s => { for (const [k, v] of Object.entries(s || {})) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, { cloudOn: true, homeStyle: 'my', homeMyNew: 1, ...(state || {}) });
  await p.goto(BASE + '?my=1&login=1', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__T, null, { timeout: 40000 }); return p; }
const settle = async (p, ms = 60000) => { await p.waitForTimeout(1300); await p.waitForFunction(() => window.__T && !__T.run() && !__T.busy(), null, { timeout: ms }); await p.waitForTimeout(300); };
const tap = (p, t) => p.evaluate(t => { const L = [...document.querySelectorAll('button')].filter(x => x.offsetHeight && x.textContent.trim() === t).pop(); if (!L) throw new Error('단추 없음: ' + t + ' / ' + [...document.querySelectorAll('.sheet')].map(x => x.innerText).join('|')); L.click(); }, t);
const sheet = p => p.evaluate(() => [...document.querySelectorAll('.sheet')].map(x => x.innerText).join('\n')), end = p => p.waitForFunction(() => !__T.run() && /하나로 이었어요|안 됐어요/.test([...document.querySelectorAll('.sheet h2')].map(x => x.textContent).join()), null, { timeout: 90000 });
const mine = p => p.evaluate(async () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('track:')) { const id = k.slice(6); o[id] = { n: JSON.parse(localStorage.getItem('trackName:' + id) || 'null'), ph: (await __T.photoList(id)).map(x => x.id).sort() }; } } return o; });
const cloud = (W, u) => Object.fromEntries([...W.db.keys()].filter(k => k.startsWith(`users/${u}/recs/`)).map(k => { const d = JSON.parse(W.db.get(k).d); return [k.split('/').pop(), { n: JSON.parse(d.ls['trackName:']), ph: (d.ph || []).slice().sort() }]; }));
const plan = (id, name, u) => ({ id, name, it: [], nd: 1, start: '2026-05-01', u });
function seedBoth(W) {   // 카카오: a·b·c / 구글: b(나중에 고침, 사진 하나 더)·c(먼저 고침)·d·e(카카오에서 지움)
  put(W, `${K}/recs/a`, rec(1, '카카오만', ['pa'])); put(W, `${K}/ph/pa`, pic('a', 1)); put(W, `${K}/recs/b`, rec(2, '예전 이름', ['pb'])); put(W, `${K}/ph/pb`, pic('b', 2)); put(W, `${G}/recs/c`, rec(3, '구글 예전', []));
  put(W, `${K}/recs/c`, rec(3, '카카오 나중', [])); put(W, `${G}/recs/b`, rec(2, '구글 나중', ['pb', 'pb2'])); put(W, `${G}/ph/pb`, pic('b', 2)); put(W, `${G}/ph/pb2`, pic('b', 2, '구글 메모')); put(W, `${G}/recs/d`, rec(4, '구글만', ['pd', 'pgone'])); put(W, `${G}/ph/pd`, pic('d', 4)); put(W, `${G}/ph/pgone`, pic('d', 4));
  put(W, `${G}/recs/e`, rec(5, '지운 기록', [])); put(W, `${K}/x/one`, { albums: [], recGone: { e: 20000 }, phGone: { pgone: 5 }, plans: [plan('p1', '제주', 5), plan('p2', '오사카 1안', 9)], me: {} }); put(W, `${G}/x/one`, { albums: [], recGone: {}, plans: [plan('p2', '오사카 옛', 3), plan('p3', '오사카 2안', 4)], me: {} });
  put(W, `${G}/x/vidx`, { v1: 'd' }); put(W, `${G}/vid/v1`, { t: 'd', ts: T0 + 4 * 864e5, p: `u/${G}/v/abc`, th: JPG, dur: 3, z: 9 }); }
const WANT = { a: { n: '카카오만', ph: ['pa'] }, b: { n: '구글 나중', ph: ['pb', 'pb2'] }, c: { n: '카카오 나중', ph: [] }, d: { n: '구글만', ph: ['pd'] } }, same = (x, y) => JSON.stringify(Object.entries(x).sort()) === JSON.stringify(Object.entries(y).sort());

{ // ① 카카오로 쓰는 중에 구글도 이음 → 새 휴대폰에서 구글로
  const W = world(); seedBoth(W); const g0 = JSON.stringify([...W.db].filter(([k]) => k.startsWith(`users/${G}/`))); const p = await phone(W, { uid: K }); await settle(p); await p.screenshot({ path: path.join(HERE, 'shots/acct-card.png') });
  await tap(p, '구글도 이어서 하나로 쓰기'); await p.waitForFunction(() => /두 쪽 기록을 합칠까요/.test(document.body.innerText)); await p.evaluate(() => document.querySelector('.acct-sheet').remove()); await p.waitForTimeout(700); ok('묻는 창을 그냥 닫으면 그만두기(맞추기는 계속 됨)', await p.evaluate(() => !__T.run()) && !W.db.has(`users/${G}/x/link`), '');
  await tap(p, '구글도 이어서 하나로 쓰기'); await p.waitForFunction(() => /두 쪽 기록을 합칠까요/.test(document.body.innerText)); await p.screenshot({ path: path.join(HERE, 'shots/acct-ask.png') }); ok('합치기 전에 양쪽 개수를 보여 줌', /기록 3개/.test(await sheet(p)) && /기록 4개/.test(await sheet(p)), await sheet(p));
  await tap(p, '합치기'); await end(p); await p.screenshot({ path: path.join(HERE, 'shots/acct-done.png') }); ok('이었다고 알림', /하나로 이었어요/.test(await sheet(p)) && /기록 4개/.test(await sheet(p)) && /다르게 고친 기록 2개/.test(await sheet(p)), await sheet(p));
  const main = [K, G].find(u => W.db.has(`users/${u}/x/links`)), sub = main === K ? G : K; const C = cloud(W, main); ok('본 계정은 카카오', main === K, main);
  ok('본 계정에 양쪽 기록과 사진이 모두, 지운 것은 없음', same(C, WANT) && ['pa', 'pb', 'pb2', 'pd'].every(x => W.db.has(`users/${main}/ph/${x}`)) && !W.db.has(`users/${main}/ph/pgone`), { main, C });
  ok('계획도 모두(비슷한 두 계획은 따로)', (L => L.map(x => x.name).sort().join() === '오사카 1안,오사카 2안,제주')(get(W, `${main}/x/one`).plans), get(W, `${main}/x/one`).plans);
  ok('동영상 주소도 본 계정에', W.db.has(`users/${main}/vid/v1`) && (get(W, `${main}/x/vidx`) || {}).v1 === 'd', '');
  ok('다른 쪽 칸에 본 계정 표시', (get(W, `${sub}/x/link`) || {}).uid === main, ''); if (sub === G) ok('다른 쪽 자료는 그대로', JSON.stringify([...W.db].filter(([k]) => k.startsWith(`users/${G}/`) && !k.endsWith('/link') && !k.endsWith('/gave'))) === g0, '');
  ok('남의 칸은 안 건드림', !W.no.length, W.no); ok('오류 없음', !p.errs.length, p.errs); await tap(p, '확인'); await p.waitForFunction(() => window.__T); await settle(p); ok('카드에 이어져 있다고', /둘 다 이어져 있어요/.test(await p.evaluate(() => document.querySelector('.cl-card').innerText)), '');
  for (const [nm, u] of [['구글', G], ['카카오', K]]) { const q = await phone(W, { uid: u }); await settle(q); const m = await mine(q); m.d && (m.d.ph = m.d.ph.filter(x => x !== 'v1')); ok(`새 휴대폰에서 ${nm}로 로그인해도 같은 기록·같은 계정`, same(m, WANT) && await q.evaluate(() => __T.user().uid) === main && !/같은 분/.test(await sheet(q)), { m, u: await q.evaluate(() => __T.user().uid) }); await q.context().close(); }
  // 새 휴대폰(구글)에서 고치면 본 계정에
  { const q = await phone(W, { uid: G }); await settle(q); await q.evaluate(async () => { localStorage.setItem('trackName:a', '"고친 이름"'); __T.ls.set('cloudAt', 0); await __T.cloudSync(true); }); await settle(q); ok('구글로 들어와 고친 것이 같은 계정에', cloud(W, main).a.n === '고친 이름' && !W.db.has(`users/${sub}/recs/a`) === (sub === G), cloud(W, main).a); 
    await q.evaluate(async () => { document.querySelectorAll('.n-fold').forEach(d => d.open = true); }); await tap(q, '끊기'); await q.waitForTimeout(200); await tap(q, '끊기'); await q.waitForTimeout(1200); ok('끊으면 표시만 지워지고 기록은 그대로', !W.db.has(`users/${sub}/x/link`) && !W.db.has(`users/${main}/x/links`) && Object.keys(cloud(W, main)).length === 4, [...W.db.keys()].filter(k => /link/.test(k))); await q.context().close(); }
  await p.context().close(); }

{ // ② 구글로 쓰다 로그아웃 → 카카오로 로그인: 다시 로그인시키지 않고 '네' 한 번
  const W = world(); seedBoth(W); const p = await phone(W, { uid: G }); await settle(p); await tap(p, '로그아웃'); await p.waitForTimeout(500); ok('로그아웃하면 로그인 풀림', await p.evaluate(() => !__T.user()), '');
  const n0 = JSON.stringify(cloud(W, K)); await tap(p, '카카오로 로그인'); await p.waitForFunction(() => /같은 분이세요/.test(document.body.innerText), null, { timeout: 20000 }); await p.screenshot({ path: path.join(HERE, 'shots/acct-same.png') });
  ok('묻기 전엔 카카오 쪽에 아무것도 안 올림', JSON.stringify(cloud(W, K)) === n0, cloud(W, K)); await tap(p, '네, 하나로 합치기'); await end(p); const main = [K, G].find(u => W.db.has(`users/${u}/x/links`));
  ok("'네' 한 번이면 합쳐짐(로그인 다시 안 함)", main && same(cloud(W, main), WANT) && await p.evaluate(() => window.__pick) === 0, { main, C: main && cloud(W, main), s: await sheet(p) }); ok('기억해 둔 로그인은 지움', await p.evaluate(() => !__T.ls.get('cloudPrev', null)), ''); ok('오류 없음', !p.errs.length, p.errs); await p.context().close(); }

{ // ③ 따로 쓰기 · 나중에
  const W = world(); seedBoth(W); const p = await phone(W, { uid: G }); await settle(p); await tap(p, '로그아웃'); await p.waitForTimeout(400); await tap(p, '카카오로 로그인'); await p.waitForFunction(() => /같은 분이세요/.test(document.body.innerText)); await tap(p, '나중에'); await p.evaluate(() => __T.cloudSync(true)); await p.waitForTimeout(500);
  ok('정하기 전엔 안 맞춤', !cloud(W, K).d, Object.keys(cloud(W, K))); await p.evaluate(() => document.querySelectorAll('.acct-sheet').forEach(x => x.remove())); await tap(p, '정하기'); await tap(p, '아니요, 따로 쓰기'); await settle(p); ok('따로 쓰면 예전처럼 맞추고 안 이어짐', !!cloud(W, K).d && !W.db.has(`users/${G}/x/link`) && await p.evaluate(() => !__T.ls.get('cloudPrev', null)), Object.keys(cloud(W, K))); await p.context().close(); }

{ // ④ 중간에 끊김: 아무것도 안 이어지고, 다시 누르면 끝까지
  for (const [nm, f] of [['사진 받기', (m, p) => m === 'GET' && p === `users/${G}/ph/pd`], ['사진 올리기', (m, p) => m === 'PATCH' && p.endsWith('/ph/pa') || m === 'PATCH' && p.endsWith('/ph/pd')], ['기록 올리기', (m, p) => m === 'PATCH' && /\/recs\/[ad]$/.test(p)], ['표시 남기기', (m, p) => m === 'PATCH' && p.endsWith('/x/link')]]) {
    const W = world(); seedBoth(W); const p = await phone(W, { uid: K }); await settle(p); W.fail = f; await tap(p, '구글도 이어서 하나로 쓰기'); await p.waitForFunction(() => /두 쪽 기록을 합칠까요/.test(document.body.innerText)); await tap(p, '합치기'); await end(p); const s = await sheet(p);
    ok(`${nm}에서 끊기면 안 됐다고 하고 안 이어짐`, /안 됐어요/.test(s) && /그대로 있어요/.test(s) && ![...W.db.keys()].some(k => k.endsWith('/x/link')), s); W.fail = null; await tap(p, '알겠어요'); await tap(p, '구글도 이어서 하나로 쓰기'); await p.waitForFunction(() => /두 쪽 기록을 합칠까요/.test(document.body.innerText)); await tap(p, '합치기'); await end(p); const main = [K, G].find(u => W.db.has(`users/${u}/x/link`)) === K ? G : K;
    ok(`${nm} 뒤 다시 누르면 다 합쳐짐`, /하나로 이었어요/.test(await sheet(p)) && same(cloud(W, main), WANT) && ['pa', 'pb', 'pb2', 'pd'].every(x => W.db.has(`users/${main}/ph/${x}`)), { C: cloud(W, main), s: await sheet(p) }); await p.context().close(); } }

{ // ⑤ 앨범: 한쪽만 있으면 그쪽이 본 계정 · 서로 다르면 멈춤
  { const W = world(); seedBoth(W); put(W, `${G}/x/fam`, [{ aid: 'al1', name: '가족' }]); const p = await phone(W, { uid: K }); await settle(p); await tap(p, '구글도 이어서 하나로 쓰기'); await p.waitForFunction(() => /두 쪽 기록을 합칠까요/.test(document.body.innerText)); await tap(p, '합치기'); await end(p); ok('앨범이 구글에만 있으면 구글이 본 계정, 카카오로 들어온 이 휴대폰도 바로 그 계정', (get(W, `${K}/x/link`) || {}).uid === G && await p.evaluate(() => __T.user().uid) === G && same(cloud(W, G), WANT), cloud(W, G)); await p.context().close(); }
  { const W = world(); seedBoth(W); put(W, `${K}/x/fam`, [{ aid: 'al1' }]); put(W, `${G}/x/fam`, [{ aid: 'al2' }]); const n = W.puts.length, p = await phone(W, { uid: K }); await settle(p); const n1 = W.puts.length; await tap(p, '구글도 이어서 하나로 쓰기'); await end(p); ok('앨범이 서로 다르면 멈추고 까닭을 말함', /서로 다른 앨범/.test(await sheet(p)) && W.puts.length === n1, await sheet(p)); await p.context().close(); } }

{ // ⑥ 앱: 크롬에서 넘겨받은 표가 이어 둔 쪽이면 본 계정으로 · 예전부터 구글로 쓰던 다른 휴대폰도 다음에 열면 저절로
  const W = world(); seedBoth(W); const old = await phone(W, { uid: G }); await settle(old); const p = await phone(W, { uid: K }); await settle(p); await tap(p, '구글도 이어서 하나로 쓰기'); await p.waitForFunction(() => /두 쪽 기록을 합칠까요/.test(document.body.innerText)); await tap(p, '합치기'); await end(p); const main = (get(W, `${G}/x/link`) || {}).uid || G;
  await p.evaluate(async () => { localStorage.setItem('trackName:c', '"본 계정에서 고침"'); await __T.cloudSync(true, 1); }); await old.evaluate(async () => { localStorage.setItem('trackName:d', '"옛 휴대폰에서 고침"'); __T.ls.set('cloudAt', 0); await __T.cloudSync(true); }); await settle(old);
  const m = await mine(old); ok('예전부터 구글로 쓰던 휴대폰: 안 고친 기록은 새 것으로, 여기서 고친 것은 살림', m.c.n === '본 계정에서 고침' && m.d.n === '옛 휴대폰에서 고침' && !!m.a && cloud(W, main).d.n === '옛 휴대폰에서 고침' && !/같은 분/.test(await sheet(old)), { m, C: cloud(W, main) });
  const sub = main === K ? G : K, a = await phone(W, { uid: '', native: 1, state: { cloudRt: { rt: 'rt:' + sub, uid: sub, name: 'x', via: sub === K ? 'kakao' : '' } } }); await a.waitForTimeout(1500); await settle(a); const am = await mine(a); ok('앱도 다른 쪽 로그인이면 본 계정으로', await a.evaluate(() => (__T.ls.get('cloudRt', {}) || {}).uid) === main && Object.keys(am).length === 4, { am, e: a.errs });
  // 계정 지우기는 이어 둔 쪽 자료까지
  await p.evaluate(() => __T.acctDel()); ok('계정 지우기는 이어 둔 쪽 자료와 동영상 파일까지 비움', W.vdel >= 1 && ![...W.db.keys()].some(k => k.startsWith('users/')), [...W.db.keys()].slice(0, 5)); await Promise.all([old, p, a].map(x => x.context().close())); }

{ // ⑦ 본 계정 로그인이 못 쓰게 됨: 다른 쪽으로 몰래 맞추지 않고 다시 잇기
  const W = world(); seedBoth(W); put(W, `${G}/x/link`, { uid: K, rt: 'rt:' + K, via: 'kakao', name: '바다', at: 1 }); put(W, `${K}/x/links`, [{ uid: G, rt: 'rt:' + G, via: '', name: '하늘', at: 1 }]); W.dead.add('rt:' + K); const n = W.puts.length, p = await phone(W, { uid: G }); await p.waitForTimeout(3000); await settle(p);
  ok('풀렸다고 알리고 안 맞춤', /풀렸어요/.test(await p.evaluate(() => document.querySelector('.cl-card').innerText)) && W.puts.length === n, W.puts.slice(n)); W.dead.clear(); await tap(p, '카카오 다시 잇기'); await end(p); ok('다시 이으면 본 계정으로', /하나로 이었어요/.test(await sheet(p)) && await p.evaluate(() => __T.user().uid) === K, await sheet(p)); await p.context().close(); }

{ // ⑧ 새 휴대폰에서 빈 계정으로 들어온 사람에게 알려 줌
  const W = world(); put(W, `${K}/recs/a`, rec(1, '카카오만', ['pa'])); put(W, `${K}/ph/pa`, pic('a', 1)); const p = await phone(W, { uid: G }); await settle(p); ok('기록이 안 보이면 이어 오라고', /기록이 안 보이나요/.test(await p.evaluate(() => document.querySelector('.cl-card').innerText)), await p.evaluate(() => document.querySelector('.cl-card').innerText)); await tap(p, '카카오로 쓰던 기록 이어 오기'); await end(p); ok('빈 쪽이면 더 묻지 않고 바로', (get(W, `${G}/x/link`) || {}).uid === K && !!(await mine(p)).a, await sheet(p)); await p.context().close(); }
// ----- 점검자가 찾은 경우 -----
const join = async (p, k = '구글') => { await tap(p, `${k}도 이어서 하나로 쓰기`); await p.waitForFunction(() => /두 쪽 기록을 합칠까요/.test(document.body.innerText)); await tap(p, '합치기'); await end(p); }, card = p => p.evaluate(() => document.querySelector('.cl-card').innerText);
{ // ⑨ 쓰던 휴대폰에서 본 계정이 풀림: 다른 쪽에 한 글자도 안 올림 · 카드는 한 말만 · 그 계정이 없어졌으면 풀고 쓰기 / 새 계정과 다시 잇기
  const W = world(); seedBoth(W); put(W, `${G}/x/link`, { uid: K, rt: 'rt:' + K, via: 'kakao', name: '바다', at: 1 }); put(W, `${K}/x/links`, [{ uid: G, rt: 'rt:' + G, via: '', name: '하늘', at: 1 }]); const p = await phone(W, { uid: G, state: { cloudNick: { u: K, n: '바다' } } }); await settle(p); ok('이어 둔 상태로 시작', await p.evaluate(() => __T.user().uid) === K, '');
  W.dead.add('rt:' + K); const n = W.puts.length; await p.reload(); await p.waitForFunction(() => window.__T); await p.waitForTimeout(3000); await p.evaluate(async () => { localStorage.setItem('trackName:a', '"고침"'); await __T.cloudSync(false); }); await settle(p); const t = await card(p);
  ok('풀리면 아무 데도 안 올리고 카드도 풀렸다고만', W.puts.length === n && /풀렸어요/.test(t) && !/둘 다 이어져/.test(t) && /카카오 다시 잇기/.test(t) && /잇기를 풀고 구글만 쓰기/.test(t), { t, x: W.puts.slice(n) });
  await tap(p, '잇기를 풀고 구글만 쓰기'); await p.waitForFunction(() => /같은 분이세요|합쳐요/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {}); ok('풀면 구글 계정으로 쓸 수 있음', await p.evaluate(() => __T.user().uid) === G && !W.db.has(`users/${G}/x/link`), await card(p)); await p.context().close();
  // 카카오를 새로 가입(번호가 새것) → 다시 잇기
  const V = world(); put(V, `${G}/recs/d`, rec(4, '구글만', [])); put(V, `${G}/x/link`, { uid: 'uOld', rt: 'rt:uOld', via: 'kakao', name: '', at: 1 }); V.dead.add('rt:uOld'); const q = await phone(V, { uid: G }); await q.waitForTimeout(3000); await settle(q); await tap(q, '카카오 다시 잇기'); await end(q); ok('없어진 계정에 묶여 있어도 새 계정과 이어짐', (get(V, `${G}/x/link`) || {}).uid === K && !!cloud(V, K).d, await sheet(q)); await q.context().close(); }
{ // ⑩ 사진 하나가 한 번 안 올라가면 다음에 다시, 그동안 다 됐다고 안 함
  const W = world(); let k = 0; W.fail = (m, p) => m === 'PATCH' && p.endsWith('/ph/pz') && k++ < 1; const p = await phone(W, { uid: K }); await settle(p);
  await p.evaluate(async ([t, j]) => { localStorage.setItem('track:z', t); localStorage.setItem('trackName:z', '"새 기록"'); localStorage.setItem('walkMode:z', '"walk"'); await __T.photoPut({ id: 'pz', t: 'z', ts: JSON.parse(t)[1][2], lat: 36, lng: 127, thumb: j, blob: await (await fetch(j)).blob() }); await __T.cloudSync(true, 1); }, [trk(6), JPG]); ok('안 올라간 사진이 있으면 다 됐다고 안 함', !W.db.has(`users/${K}/ph/pz`) && !/다 맞췄어요/.test(await card(p)), await card(p));
  await p.evaluate(() => __T.cloudSync(true)); await settle(p); ok('다음 맞추기에 다시 올라감', W.db.has(`users/${K}/ph/pz`) && /다 맞췄어요/.test(await card(p)), await card(p)); await p.context().close(); }
{ // ⑪ 끊고 구글 계정을 지워도 카카오가 쓰는 동영상 파일은 남음
  const W = world(); seedBoth(W); const p = await phone(W, { uid: K }); await settle(p); await join(p); await tap(p, '확인'); await p.waitForFunction(() => window.__T); await settle(p); await tap(p, '끊기'); await p.waitForTimeout(200); await tap(p, '끊기'); await p.waitForTimeout(1500); W.vdel = 0; const q = await phone(W, { uid: G }); await settle(q); await q.evaluate(() => __T.acctDel()); ok('끊은 뒤 구글 계정을 지워도 카카오 쪽 동영상 파일은 안 지움', !W.vdel && ![...W.db.keys()].some(k => k.startsWith(`users/${G}/`)) && W.db.has(`users/${K}/vid/v1`), { v: W.vdel });
  await Promise.all([p, q].map(x => x.context().close())); }
{ // ⑫ 구글로 쓰던 휴대폰에서 올리다 실패해도 평소 맞추기는 그대로 · 진행 창을 뒤로로 닫아도 다시 보임 · 잇는 중엔 로그아웃 안 됨
  const W = world(); seedBoth(W); const p = await phone(W, { uid: G }); await settle(p); W.fail = (m, x) => m === 'PATCH' && x === `users/${K}/recs/d`; await join(p, '카카오'); ok('실패를 알림', /안 됐어요/.test(await sheet(p)), await sheet(p)); await tap(p, '알겠어요'); W.fail = null; await p.evaluate(async () => { localStorage.setItem('trackName:d', '"평소처럼 고침"'); __T.ls.set('cloudAt', 0); await __T.cloudSync(true); }); await settle(p); ok('실패 뒤에도 평소 맞추기가 됨', cloud(W, G).d.n === '평소처럼 고침' && !await p.evaluate(() => __T.hold()), cloud(W, G).d); await p.context().close(); }
{ // ⑬ 다른 쪽에서 나중에 다른 기록으로 옮긴 사진은 옮긴 자리에
  const W = world(); put(W, `${K}/recs/a`, rec(1, '하나', ['pa'])); put(W, `${K}/ph/pa`, pic('a', 1)); put(W, `${G}/recs/a`, rec(1, '하나', [])); put(W, `${G}/recs/x`, rec(7, '옮긴 곳', ['pa'])); put(W, `${G}/ph/pa`, pic('a', 1)); const p = await phone(W, { uid: K }); await settle(p); await join(p); const C = cloud(W, K); ok('옮긴 사진은 옮긴 기록에', /하나로 이었어요/.test(await sheet(p)) && C.x.ph.join() === 'pa' && !C.a.ph.length, { C, s: await sheet(p) }); await p.context().close(); }
{ // ⑭ 컴퓨터엔 로그아웃 뒤 로그인을 안 남김 · 카카오→다른 카카오는 잇기를 권하지 않음 · 늘 쓰던 로그인은 아무 것도 안 물음
  const W = world(); seedBoth(W); const p = await phone(W, { uid: G, pc: 1 }); await settle(p); await tap(p, '로그아웃'); await p.waitForTimeout(400); ok('컴퓨터엔 안 남김', await p.evaluate(() => !__T.ls.get('cloudPrev', null)), ''); await tap(p, 'G 구글로 로그인'); await settle(p); ok('같은 계정으로 다시 들어오면 안 물음', !/같은 분/.test(await sheet(p)) && /다 맞췄어요/.test(await card(p)), await sheet(p)); await p.context().close();
  const V = world(); seedBoth(V); const q = await phone(V, { uid: K, state: { cloudUid: '"uKakao2"', cloudUidVia: '"kakao"', 'track:zz': trk(9), 'trackName:zz': '"앞사람"', 'walkMode:zz': '"walk"' } }); await q.waitForFunction(() => /다른 카카오 계정/.test(document.body.innerText), null, { timeout: 15000 }); ok('다른 카카오 계정이면 그렇게 말하고 안 올림', !cloud(V, K).zz && !/구글/.test(await sheet(q)), await sheet(q)); await q.context().close(); }
await b.close(); srv.close(); console.log(bad ? `❌ ${bad}개 실패` : '모두 통과'); process.exit(bad ? 1 : 0);
