// 판 -767 받아 둔 새 판이 앱을 껐다 켜지 않아도 들어가는지. 휴대폰 기능(파일·화면 바꾸기)은 흉내. 돌리기: node update-sooner.mjs
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); let H = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), bad = 0;
{ const k = H.lastIndexOf('</script>'); H = H.slice(0, k) + '\n;window.__X={updHome,updResume,updOwn,updTyping,touch:v=>{MD_TOUCHED=v}};\n' + H.slice(k); }
const ok = (n, c, x) => { console.log((c ? '✅ ' : '❌ ') + n + (c ? '' : ' — ' + JSON.stringify(x))); if (!c) bad++; };
const sv = http.createServer((q, r) => { const p = q.url.split('?')[0]; if (p === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(H); }
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200); r.end(fs.readFileSync(f)); });
await new Promise(r => sv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${sv.address().port}/`;
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--no-proxy-server'] });
async function run(q, { say = 0, back: bk = 0, fail = 0, typing = 0, again = 0, ver = 9999, touch = 0, sheet = 0, late = 0, times = 1 } = {}) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', serviceWorkers: 'block' }), g = await c.newPage(); await g.goto(BASE + q); if (bk) { await g.goto(BASE + 'privacy.html'); await g.goBack(); } await g.waitForFunction(() => window.__X, null, { timeout: 60000 });
  const r = await g.evaluate(async ({ say, bk, fail, typing, again, ver, touch, sheet, late, times }) => { const calls = [], nx = 'b'.repeat(64); window.MD_APP = { h: 'a'.repeat(64) }; localStorage.setItem('mdWebNext', nx);
    const FS = { stat: async () => { if (late) __X.touch(true); return {}; }, readFile: async () => ({ data: `const UI_VER = '2027.01.01-${ver}'` }), getUri: async o => ({ uri: 'file:///data/' + o.path }) }, MA = { setWeb: async o => { calls.push(o.path); if (fail) throw new Error('no index.html'); }, setWebNext: async () => {} };
    window.Capacitor = { Plugins: { Filesystem: FS, MdApp: MA } }; document.querySelectorAll('.sheet-bg').forEach(e => e.remove()); document.querySelectorAll('.toast').forEach(e => e.remove()); if (say) { const d = document.createElement('div'); d.className = 'toast'; document.body.append(d); } __X.touch(!!touch); if (sheet) { const d = document.createElement('div'); d.className = 'sheet-bg'; document.body.append(d); }
    if (typing) { const i = document.createElement('input'); document.body.append(i); i.focus(); } const back = () => { if (again) { __X.touch(false); document.querySelectorAll('.sheet-bg').forEach(e => e.remove()); } };
    for (let i = 0; i < times; i++, back()) await Promise.race([__X.updHome(true), new Promise(z => setTimeout(z, 1500))]); if (fail) { calls.push(sessionStorage.getItem('mdToast')); await __X.updResume(true); } return calls; }, { say, bk, fail, typing, again, ver, touch, sheet, late, times }); await c.close(); return r; }
try {
  for (const q of ['', '?my=1']) { const r = await run(q); ok(`받아 둔 새 판이 있으면 '${q || '첫 화면'}'에서 바로 바뀜`, r.length === 1 && r[0].includes('webn/bbbb'), r); }
  let r = await run('?my=1', { times: 3 }); ok('바꾸기가 안 먹어도 되풀이하지 않음', r.length === 1, r);
  r = await run('?my=1', { touch: 1 }); ok('이미 만졌으면 안 바꿈', !r.length, r);
  r = await run('?my=1', { late: 1 }); ok('확인하는 사이 만져도 안 바꿈', !r.length, r);
  r = await run('?my=1', { sheet: 1 }); ok('창이 열려 있으면 안 바꿈', !r.length, r);
  r = await run('?my=1', { ver: 1 }); ok('예전 판으로는 안 돌아감', !r.length, r);
  r = await run('?my=1', { typing: 1 }); ok('글을 쓰는 중이면 안 바꿈', !r.length, r);
  r = await run('?my=1', { touch: 1, again: 1, times: 2 }); ok('만져서 못 바꿨으면 다음에 다시', r.length === 1, r);
  r = await run('?my=1', { fail: 1 }); ok("바꾸기가 안 되면 '바꿨어요'가 안 뜨고 다음 확인이 이어짐", r.length === 3 && r[1] === null, r);
  r = await run('?my=1', { say: 1 }); ok('알림 글이 떠 있으면 안 바꿈', !r.length, r);
  r = await run('?my=1', { back: 1 }); ok('뒤로 온 화면은 그대로', !r.length, r);
  r = await run('?my&t=album_none'); ok('여행 화면에선 안 바꿈', !r.length, r);
} catch (e) { ok('시험이 끝까지 돌아감', false, String(e.stack)); }
await b.close(); sv.close(); console.log(bad ? `❌ ${bad}개 실패` : '모두 통과'); process.exit(bad ? 1 : 0);
