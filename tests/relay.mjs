// 판 -769 MPD AI 중계(functions/index.js)를 가짜 Firestore·가짜 Claude로 돌려 봄. 돌리기: node relay.mjs
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const D = path.dirname(fileURLToPath(import.meta.url)), src = fs.readFileSync(path.join(D, '../functions/index.js'), 'utf8'), nodeReq = createRequire(import.meta.url); let bad = 0, H, asked = 0;
const ok = (n, c, x) => { console.log((c ? '✅ ' : '❌ ') + n + (c ? '' : ' — ' + JSON.stringify(x))); if (!c) bad++; };
const DB = new Map(); class Firestore { doc(p) { return { p }; } async runTransaction(f) { return f({ get: async r => ({ exists: DB.has(r.p), data: () => DB.get(r.p) }), set: (r, v) => DB.set(r.p, { ...(DB.get(r.p) || {}), ...v }) }); } }
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), mail = /DEV_MAIL = '([^']+)'/.exec(src)[1], proj = /FB_PROJ = '([^']+)'/.exec(src)[1];
globalThis.fetch = async u => /metadata\/x509/.test(u) ? { json: async () => ({ k1: publicKey.export({ type: 'spki', format: 'pem' }) }) } : (asked++, { status: 200, text: async () => '{"content":[]}' });
process.env.ANTHROPIC_KEY = 'x';
new Function('require', src)(m => m === '@google-cloud/functions-framework' ? { http: (_, f) => { H = f; } } : m === '@google-cloud/firestore' ? { Firestore } : nodeReq(m));
const call = async (p, body) => { const r = { h: {}, code: 200, set(k, v) { this.h[k] = v; return this; }, status(c) { this.code = c; return this; }, type() { return this; }, json(o) { this.body = o; }, send(o) { this.body = o; } }; await H({ method: 'POST', path: p, body, get: () => 'https://localhost' }, r); return r; };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), tok = (over = {}) => { const a = b64({ alg: 'RS256', kid: 'k1' }) + '.' + b64({ aud: proj, iss: 'https://securetoken.google.com/' + proj, exp: Date.now() / 1000 + 600, email: mail, email_verified: true, ...over }); return a + '.' + crypto.sign('RSA-SHA256', Buffer.from(a), privateKey).toString('base64url'); };
const C = [{ type: 'text', text: 'a' }], T = { d: 'device-0001', tok: 'test', content: C };
ok('빈 요청은 400', (await call('/book', { d: 'device-0001', content: [] })).code === 400, 0);
ok('로그인 표가 없으면 402', (await call('/book', T)).code === 402, 0);
ok('다른 계정이면 402', (await call('/book', { ...T, idt: tok({ email: 'someone@example.com' }) })).code === 402, 0);
ok('이메일 확인이 안 됐으면 402', (await call('/book', { ...T, idt: tok({ email_verified: false }) })).code === 402, 0);
ok('지난 표면 402', (await call('/book', { ...T, idt: tok({ exp: 1 }) })).code === 402, 0);
ok('서명이 틀리면 402', (await call('/book', { ...T, idt: tok().slice(0, -6) + 'AAAAAA' })).code === 402, 0);
ok('안 산 구매 토큰이면 402', (await call('/book', { ...T, tok: 'short' })).code === 402, 0); ok('거절된 요청은 Claude에 안 감', asked === 0, asked);
let n = 0; for (let i = 0; i < 25; i++) if ((await call('/book', { ...T, idt: tok() })).code === 200) n++; ok('개발자 계정은 하루 20번까지', n === 20 && asked === 20, [n, asked]);
let k = 0; for (let i = 0; i < 25; i++) if ((await call('/pick', { d: 'device-0002', photos: [{ i: 1, b64: 'aa' }] })).code === 200) k++; ok('사진 고르기는 예전 그대로 하루 20번', k === 20, k);
ok('말로 묻기는 그대로', (await call('/chat', { d: 'device-0002', messages: [{ role: 'user', content: 'a' }] })).code === 200, 0);
console.log(bad ? `❌ ${bad}개 실패` : '모두 통과'); process.exit(bad ? 1 : 0);
