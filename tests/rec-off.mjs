// 판 -718 기록을 못 읽은 휴대폰: 빈 화면·예시로 보이지 않고, 모아 둔 기록에서 되살리고, 서버를 빈 것으로 덮지 않는지
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`; fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
let bad = 0; const ok = (n, v, x) => { console.log((v ? '✅ ' : '❌ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x).slice(0, 1500))); if (!v) bad++; };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), H = { 'access-control-allow-origin': '*' };
const HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('function albumDelAll()', 'window.__T = { cloudSync, photoList, ls, recOff, busy: () => cloudBusy, run: () => 0 };\nfunction albumDelAll()');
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
  await p.addInitScript(() => { const n = +(sessionStorage.getItem('__bad') || 0); if (!n) return; let k = 0; const o = IDBFactory.prototype.open; IDBFactory.prototype.open = function (name, v) { if (name === 'mpdBig' && k++ < n) { const r = {}; setTimeout(() => { r.error = new DOMException('Internal error', 'UnknownError'); r.onerror && r.onerror(); }, 5); return r; } return o.call(this, name, v); }; });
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


const N = 12, seed = W => { for (let i = 0; i < N; i++) { put(W, `${K}/recs/r${i}`, rec(i, '기록' + i, i < 3 ? ['p' + i] : [])); if (i < 3) put(W, `${K}/ph/p${i}`, pic('r' + i, i)); } put(W, `${K}/x/idx`, { s: Object.fromEntries(Array.from({ length: N }, (_, i) => ['r' + i, JSON.parse(W.db.get(`users/${K}/recs/r${i}`).d).sig])) }); };
const cnt = p => p.evaluate(() => { let n = 0; for (let i = 0; i < localStorage.length; i++) if ((localStorage.key(i) || '').startsWith('track:')) n++; return n; }), txt = p => p.evaluate(() => document.body.innerText);
const wipe = async p => { await p.goto(BASE + 'privacy.html'); await p.evaluate(() => new Promise((r, j) => { const q = indexedDB.deleteDatabase('mpdBig'); q.onsuccess = r; q.onerror = j; q.onblocked = j; })); };
const open = async (p, u = '') => { await p.goto(BASE + u, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__T); }, recs = W => JSON.stringify([...W.db].filter(([k]) => /\/recs\/|\/ph\/|x\/idx/.test(k)));
{ const W = world(); seed(W); const p = await phone(W, { uid: K }); await settle(p); await settle(p); ok('처음엔 모두 받음', await cnt(p) === N, await cnt(p)); const r0 = recs(W);
  // ① 저장소가 비워짐(오늘 일어난 모습: 이름·'받았음' 표시는 남고 길만 없음)
  await wipe(p); await open(p); await p.waitForTimeout(250); const t = await txt(p); await p.screenshot({ path: path.join(HERE, 'shots/rec-off-lost.png') }); ok('예시·처음 쓰는 화면을 안 보임', !/이렇게 남아요|예시/.test(t) && /다시 받|다시 가져/.test(t), t);
  await p.waitForFunction(N => { let n = 0; for (let i = 0; i < localStorage.length; i++) if ((localStorage.key(i) || '').startsWith('track:')) n++; return n === N && !document.querySelector('.rec-off') && window.__T; }, N, { timeout: 30000 }).catch(() => {}); await settle(p); ok('아무것도 안 눌러도 모두 되살아남', await cnt(p) === N && !/이렇게 남아요/.test(await txt(p)), [await cnt(p), await txt(p)]); ok('사진도 그대로', (await p.evaluate(async () => (await __T.photoList('r1')).length)) === 1, ''); ok('서버 기록은 그대로', recs(W) === r0, W.puts.slice(-5)); ok('오류 없음', !p.errs.length, p.errs);
  // ② 기록 하나만 길이 없음: 조용히 다시 받음(하루 한 번을 안 기다림)
  await p.evaluate(async () => { localStorage.removeItem('track:r5'); await new Promise(r => setTimeout(r, 300)); await __T.cloudSync(true); }); await settle(p); ok('하나만 없어도 다시 받음', await cnt(p) === N, await cnt(p));
  // ③ 한 번 못 열었다가 됨
  await p.evaluate(() => sessionStorage.setItem('__bad', '1')); await open(p); await p.waitForTimeout(700); ok('한 번 실패는 저절로 넘김', await cnt(p) === N && !await p.locator('.rec-off').count(), await txt(p));
  // ④ 계속 못 엶
  await p.evaluate(() => sessionStorage.setItem('__bad', '99')); const n0 = W.puts.length; await open(p); await p.waitForSelector('.rec-off'); await p.screenshot({ path: path.join(HERE, 'shots/rec-off-err.png') }); await p.waitForTimeout(7000); await p.waitForFunction(() => window.__T); const e = await txt(p); ok('못 읽으면 지워진 게 아니라고 말함', /지워진 것이 아니에요/.test(e) && /다시 열기/.test(e) && !/이렇게 남아요/.test(e), e);
  await p.evaluate(() => __T.cloudSync(false)); ok('못 읽은 채로는 안 맞춤(✓도 아님)', W.puts.length === n0 && await p.evaluate(() => !__T.ls.get('cloudLast').ok), W.puts.slice(n0)); await tap(p, '기록 없이 먼저 쓰기'); await p.waitForTimeout(500); await p.evaluate(() => __T.cloudSync(false)); ok('먼저 쓰기를 눌러도 서버는 안 건드림', recs(W) === r0 && !await p.locator('.rec-off').count(), '');
  await p.evaluate(() => sessionStorage.removeItem('__bad')); await open(p); await settle(p); ok('다시 열리면 기록 그대로', await cnt(p) === N, await cnt(p)); await p.context().close(); }
{ // ⑤ 로그인 안 한 휴대폰
  const W = world(), st = {}; for (let i = 0; i < 4; i++) { st['trackName:q' + i] = JSON.stringify('기록' + i); st['walkMode:q' + i] = '"walk"'; } st.cloudOn = false; const p = await phone(W, { uid: '', state: st }); await open(p); await p.waitForTimeout(500); const t = await txt(p); await p.screenshot({ path: path.join(HERE, 'shots/rec-off-guest.png') }); ok('로그인 안 했으면 로그인·다시 열기를 보여 줌', /기록 4개를 읽지 못했어요/.test(t) && /카카오로 로그인/.test(t) && !/이렇게 남아요/.test(t), t); await tap(p, '남은 기록만으로 쓰기'); await p.waitForTimeout(500); await open(p); await p.waitForTimeout(400); ok('그대로 쓰기를 고르면 또 안 물음', !await p.locator('.rec-off').count(), await txt(p)); await p.context().close(); }
{ // ⑥ 막 깐 휴대폰·지운 기록은 예전처럼
  const p = await phone(world(), { uid: '', state: { cloudOn: false } }); await open(p, '?my=1'); await p.waitForTimeout(500); ok('막 깐 휴대폰은 예전 화면', !await p.locator('.rec-off').count(), await txt(p)); await p.context().close();
  const q = await phone(world(), { uid: '', state: { cloudOn: false, cloudSig: { a: 'x', b: 'y' }, recGone: { a: 20000, b: 20000 } } }); await open(q, '?my=1'); await q.waitForTimeout(500); ok('모두 지운 휴대폰도 예전 화면', !await q.locator('.rec-off').count(), await txt(q)); await q.context().close(); }
await b.close(); srv.close(); console.log(bad ? `❌ ${bad}개 실패` : '모두 통과'); process.exit(bad ? 1 : 0);
