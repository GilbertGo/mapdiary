// MPD AI 중계 (판 -519, 사용자 'AI중계 켜' — Cloudflare 로그인이 안 돼서 이미 Blaze인 Firebase 프로젝트 map-photo-diary 안에 둠)
// 열쇠(ANTHROPIC_KEY)는 Secret Manager에만 있고 앱에는 없어요. 요금은 MPD(열쇠 주인)가 내요.
//   POST /chat {d, system, messages, tools}  → 말로 묻기(글만, 판 -490 worker/ai와 같음)
//   POST /pick {d, photos:[{i, b64}]}       → 여행 사진 고르기: 사진마다 사람 수·단체·순간·기록용·한 줄 (작은 그림 384px까지, 한 번에 40장까지)
//   POST /book {d, tok, content}             → 판 -646 여행 완성판 포토북 글(사진 90장까지 + 글). tok = 구글 플레이 구매 토큰, 산 것만(androidpublisher로 확인)
//     켜려면(계정 일): 플레이 콘솔에 인앱 상품 trip_full(소비형 — 여행마다 다시 삼) · 이 함수 실행 계정에 플레이 콘솔 '주문 보기' 권한 · package.json 그대로 붙여 넣고 재배포
//     앱 결제 다리는 구매 뒤 3일 안에 확인(acknowledge)·소비(consume)해야 구글이 저절로 환불하지 않아요. 산 구매에 obfuscatedProfileId = 앱이 보낸 pid(여행 표시)
// 요금이 새지 않게: 모델·길이는 여기서 정하고, 기기마다·전체 하루 횟수를 Firestore aiCount/{날짜}에 세요
// 콘솔(Cloud Run functions)에서 만든 판: 열쇠는 Secret Manager ANTHROPIC_KEY를 환경 변수로 받아요
// 배포: Cloud Run 콘솔 → 서비스 mpd-ai(asia-northeast3) → 소스 수정 → 이 파일·package.json 붙여 넣기, 함수 진입점 ai → 저장 및 재배포. 실행 계정에 이 비밀만 '보안 비밀 접근자'
const functions = require('@google-cloud/functions-framework');
const { Firestore } = require('@google-cloud/firestore');
const fdb = new Firestore();
const ORIGINS = ['https://gilbertgo.github.io', 'https://localhost', 'http://localhost', 'capacitor://localhost'];
const DEV = /^[A-Za-z0-9_-]{8,40}$/;
const MODEL = 'claude-haiku-5-5';
const LIM = { chat: [30, 300], pick: [20, 200], book: [6, 200] };   // book은 구매 토큰마다 하루 6번   // [기기마다 하루, 전체 하루] (pick은 40장 묶음 한 번 = 1)
const day = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const textOnly = c => typeof c === 'string' ? c.slice(0, 4000) : Array.isArray(c) ? c.filter(b => b && (b.type === 'text' || b.type === 'tool_use' || b.type === 'tool_result'))
  .map(b => b.type === 'text' ? { type: 'text', text: String(b.text || '').slice(0, 4000) } : b.type === 'tool_use' ? { type: 'tool_use', id: String(b.id), name: String(b.name), input: b.input || {} }
    : { type: 'tool_result', tool_use_id: String(b.tool_use_id), content: typeof b.content === 'string' ? b.content.slice(0, 4000) : '' }) : '';
const PICK_SYS = `너는 여행 사진첩을 정리하는 사람이야. 같이 여행 간 일행이 이 사진들을 보고 "아 우리 그때 이랬지" 하고 웃게 만드는 게 목표야.
사진마다 아래를 JSON 한 줄로 답해. 다른 말은 쓰지 마.
{"i":번호,"n":사람 수(얼굴이 알아볼 만한 사람만, 0~20),"g":단체 사진이면 1,"f":얼굴이 크게 잘 나왔으면 1,"m":웃음·장난·포즈·건배처럼 '순간'이면 1,"r":간판·안내문·영수증·메뉴판·화면·물건 진열처럼 기록용이면 1,"food":음식 사진이면 1,"view":풍경이 주인공이면 1,"q":사진 자체 품질 1~5,"w":무엇을 하는 장면인지 한국어 12자 이내}
반드시 {"p":[...]} 하나만 답해.`;
const PKG = 'io.github.gilbertgo.mapdiary', SKU = 'trip_full';
async function playOk(tok, pid) {   // 구글 플레이에 이 구매가 산 상태(purchaseState 0)이고 그 여행 것(obfuscatedExternalProfileId)인지 물어요 — 못 물으면 안 받음
  if (!/^[A-Za-z0-9._-]{20,400}$/.test(tok) || !/^f[a-z0-9]{1,16}$/.test(pid)) return false;
  try { const { GoogleAuth } = require('google-auth-library'); const c = await new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/androidpublisher'] }).getClient();
    const r = await c.request({ url: `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PKG}/purchases/products/${SKU}/tokens/${encodeURIComponent(tok)}` });
    return !!(r && r.data && r.data.purchaseState === 0 && r.data.obfuscatedExternalProfileId === pid); } catch { return false; }
}
// 판 -649 시험 열기(tok 'test'): 개발자 계정(DEV_MAIL)으로 로그인한 휴대폰만 — Firebase 로그인 표(idt)를 구글 공개 열쇠로 확인
const DEV_MAIL = 'seongsikgo69@gmail.com', FB_PROJ = 'map-photo-diary';
let fbCerts = null, fbCertsAt = 0;
async function devOk(idt) {
  try { const [h, p, sg] = String(idt || '').split('.'); if (!sg) return false;
    const H = JSON.parse(Buffer.from(h, 'base64url').toString()), P = JSON.parse(Buffer.from(p, 'base64url').toString());
    if (H.alg !== 'RS256' || P.aud !== FB_PROJ || P.iss !== 'https://securetoken.google.com/' + FB_PROJ || !(P.exp * 1000 > Date.now())) return false;
    if (String(P.email || '').toLowerCase() !== DEV_MAIL || P.email_verified !== true) return false;
    if (!fbCerts || Date.now() - fbCertsAt > 3600e3) { fbCerts = await (await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com')).json(); fbCertsAt = Date.now(); }
    const cert = fbCerts[H.kid]; if (!cert) return false;
    return require('crypto').verify('RSA-SHA256', Buffer.from(h + '.' + p), require('crypto').createPublicKey(cert), Buffer.from(sg, 'base64url'));
  } catch { return false; }
}
async function bump(kind, d, max) {   // max: 이 부름만의 하루 횟수
  const db = fdb, ref = db.doc(`aiCount/${day()}`), [per0, all] = LIM[kind], per = max || per0;
  return db.runTransaction(async t => { const s = await t.get(ref), o = s.exists ? s.data() : {}, a = o[`${kind}_all`] || 0, m = o[`${kind}_${d}`] || 0;
    if (a >= all) return { ok: false, why: 'day', left: 0 }; if (m >= per) return { ok: false, why: 'limit', left: 0 };
    t.set(ref, { [`${kind}_all`]: a + 1, [`${kind}_${d}`]: m + 1 }, { merge: true }); return { ok: true, left: per - m - 1 }; });
}
functions.http('ai', async (req, res) => {
  const o = req.get('origin') || ''; res.set('access-control-allow-origin', ORIGINS.includes(o) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(o) ? o : ORIGINS[0]);
  res.set('vary', 'origin'); res.set('access-control-allow-methods', 'POST,OPTIONS'); res.set('access-control-allow-headers', 'content-type'); res.set('access-control-expose-headers', 'x-left'); res.set('access-control-max-age', '86400');
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(404).json({ error: 'not found' });
  const path = (req.path || '/').replace(/\/+$/, ''), b = req.body || {};
  if (!DEV.test(String(b.d || ''))) return res.status(400).json({ error: 'bad' });
  const key = (process.env.ANTHROPIC_KEY || '').trim(); if (!key) return res.status(503).json({ error: 'nokey' });
  let body, kind, max = 0;
  if (path === '/chat') {
    kind = 'chat'; if (!Array.isArray(b.messages) || !b.messages.length) return res.status(400).json({ error: 'bad' });
    body = { model: MODEL, max_tokens: 700, thinking: { type: 'disabled' }, system: String(b.system || '').slice(0, 20000),
      messages: b.messages.slice(-12).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: textOnly(m.content) })),
      ...(Array.isArray(b.tools) && b.tools.length ? { tools: b.tools.slice(0, 12).map(t => ({ name: String(t.name), description: String(t.description || '').slice(0, 600), input_schema: t.input_schema || { type: 'object', properties: {} } })) } : {}) };
  } else if (path === '/pick') {
    kind = 'pick'; const P = Array.isArray(b.photos) ? b.photos.slice(0, 40) : [];
    if (!P.length || P.some(p => typeof p.b64 !== 'string' || p.b64.length > 120000)) return res.status(400).json({ error: 'bad' });
    const content = [];
    P.forEach(p => { content.push({ type: 'text', text: `사진 ${+p.i}` }); content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: p.b64 } }); });
    content.push({ type: 'text', text: '위 사진들을 하나씩 판단해 {"p":[...]}로만 답해.' });
    body = { model: MODEL, max_tokens: 90 * P.length + 400, thinking: { type: 'disabled' }, system: PICK_SYS, messages: [{ role: 'user', content }] };
  } else if (path === '/book') {
    kind = 'book'; const C = Array.isArray(b.content) ? b.content.slice(0, 200) : [];
    const ok = C.length && C.every(x => x && ((x.type === 'text' && typeof x.text === 'string' && x.text.length <= 30000) || (x.type === 'image' && x.source && x.source.type === 'base64' && typeof x.source.data === 'string' && x.source.data.length <= 60000))) && C.filter(x => x.type === 'image').length <= 90;
    if (!ok) return res.status(400).json({ error: 'bad' });
    const test = b.tok === 'test';
    if (test ? !(await devOk(b.idt)) : !(await playOk(String(b.tok || ''), String(b.pid || '')))) return res.status(402).json({ error: 'unpaid' });
    const h = require('crypto').createHash('sha256').update(test ? 'test|' + b.d : String(b.tok)).digest('hex').slice(0, 20);   // 시험은 기기마다
    const tot = test || await fdb.runTransaction(async t => { const ref = fdb.doc(`aiBook/${h}`), s = await t.get(ref), n = s.exists ? s.data().n || 0 : 0; if (n >= 30) return false; t.set(ref, { n: n + 1 }, { merge: true }); return true; });   // 한 번 산 완성판으로 모두 30번까지 · 시험(개발자)은 하루 20번만 셈(판 -769)
    if (!tot) { res.set('x-left', '0'); return res.status(429).json({ error: 'total' }); }
    if (test) max = 20;
    b.d = 'b' + h;   // 하루 횟수는 기기가 아니라 구매마다
    body = { model: MODEL, max_tokens: 2200, thinking: { type: 'disabled' }, messages: [{ role: 'user', content: C.map(x => x.type === 'text' ? { type: 'text', text: x.text } : { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: x.source.data } }) }] };
  } else return res.status(404).json({ error: 'not found' });
  const c = await bump(kind, b.d, max); if (!c.ok) { res.set('x-left', '0'); return res.status(429).json({ error: c.why }); }
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' }, body: JSON.stringify(body) });
  res.set('x-left', String(c.left)); res.status(r.status).type('application/json').send(await r.text());
});
