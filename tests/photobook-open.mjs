// 판 -766 포토북이 큰 사진을 다 받을 때까지 안 열리던 것. 작은 사진(sm)만 있는 여행을, 서버가 느리거나 받다가 끊기거나 답이 없을 때 열어 봄. 돌리기: node photobook-open.mjs
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); let H = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), bad = 0;
{ const k = H.lastIndexOf('</script>'); H = H.slice(0, k) + '\n;window.__X={photoBook,photoPut,phGet,photoList,phFull,filmPhotos,user:u=>{cloudUser=u}};\n' + H.slice(k); }
const ok = (n, c, x) => { console.log((c ? '✅ ' : '❌ ') + n + (c ? '' : ' — ' + JSON.stringify(x).slice(0, 500))); if (!c) bad++; }, sleep = ms => new Promise(r => setTimeout(r, ms));
const S = { mode: 'slow', big: '', req: 0 };
const sv = http.createServer((q, r) => { const p = q.url.split('?')[0];
  if (p === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(H); }
  if (p.startsWith('/ph/')) { S.req++; r.writeHead(S.mode === 'dead' ? 500 : 200, { 'content-type': 'application/json' }); if (S.mode === 'dead') return r.end('{}');
    const s = JSON.stringify({ fields: { d: { stringValue: JSON.stringify({ blob: S.big }) } } }); if (S.mode === 'cut') return void r.write(s.slice(0, 400)); return void setTimeout(() => r.end(s), S.mode === 'slow' ? 1200 : 10); }
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200); r.end(fs.readFileSync(f)); });
await new Promise(r => sv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${sv.address().port}/`;
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--no-proxy-server'] });
async function trip(mode, N) { S.mode = mode; S.req = 0; const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul', serviceWorkers: 'block' }), g = await c.newPage(); g.errs = []; g.on('pageerror', e => g.errs.push(e.message));
  await g.addInitScript(() => { const f = window.fetch; window.fetch = (u, o) => { const m = /\/ph\/([^?]+)/.exec(String(u)); return m ? f('/ph/' + m[1], { signal: o && o.signal }) : f(u, o); }; });
  await g.goto(BASE + '?my=1'); await g.waitForFunction(() => window.__X, null, { timeout: 60000 }); await sleep(800);
  S.big = await g.evaluate(async N => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = ['walk_po_a', 'walk_po_b'], at = d => new Date(`2025-02-0${d + 3}T09:00:00+09:00`).getTime();
    D.forEach((id, d) => { const tr = []; for (let i = 0; i < 200; i++) tr.push([33.2 + d * .1 + i * .0004, 130.6 + i * .0008, at(d) + i * 14e4, 10, 1]); set('track:' + id, tr); set('walkMode:' + id, 'trip'); set('walkAlbum:' + id, 'album_po'); });
    set('albums', [{ id: 'album_po', name: '시험 여행', mode: 'trip', days: D, at: Date.now() }]);
    const pic = (w, h, s) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); for (let i = 0; i < 40; i++) { x.fillStyle = `hsl(${(s * 47 + i * 31) % 360},60%,${30 + (s * 7 + i * 13) % 50}%)`; x.fillRect((s * 97 + i * 53) % w, (s * 61 + i * 89) % h, w / 3, h / 4); } return c; };
    for (let i = 0; i < N; i++) { const d = i % 2, j = i >> 1, c = pic(320, 240, i), bl = await new Promise(z => c.toBlob(z, 'image/jpeg', .7));
      await __X.photoPut({ id: 'po' + i, t: D[d], ts: at(d) + j * 24e4, lat: 33.2 + d * .1 + j * .0013, lng: 130.6 + j * .0026, blob: bl, thumb: c.toDataURL('image/jpeg', .6), sm: 1, sid: 'po' + i, su: 'u1' }); }
    __X.user({ uid: 'u1', getIdToken: async () => 'tok' }); return pic(1600, 1200, 5).toDataURL('image/jpeg', .8); }, N); return g; }
const open = async (g, n = 1) => { const t = Date.now(); await g.evaluate(n => { for (let i = 0; i < n; i++) __X.photoBook('album_po'); }, n); await g.waitForFunction(() => { const e = document.querySelector('.pbw-book'); return e && e.children.length; }, null, { timeout: 20000 }).catch(() => {}); return Date.now() - t; };
const wide = g => g.evaluate(() => [...document.querySelectorAll('.pbw-book > :first-child img[data-pid]')].map(i => i.naturalWidth)), sheet = g => g.evaluate(() => [...document.querySelectorAll('.sheet-bg:not(.pb-bg)')].map(e => e.innerText).join(' '));
try {
  { const g = await trip('slow', 200), t = await open(g, 3); ok(`서버가 느려도 바로 열림 ${t}ms`, t < 12000, t); await sleep(600); ok('세 번 눌러도 책은 하나', await g.evaluate(() => document.querySelectorAll('.pbw-book').length) === 1, 0);
    await sleep(4000); const w = await wide(g); ok('첫 쪽 사진이 큰 사진으로 바뀜', w.length && w.every(x => x === 1600), w); ok('오류 없음', !g.errs.length, g.errs); await g.context().close(); }
  { const g = await trip('cut', 60), t = await open(g); ok(`받다가 끊겨도 바로 열림 ${t}ms`, t < 12000, t); const w = await wide(g); ok('작은 사진이라도 보임', w.length && w.every(x => x === 320), w); await g.context().close(); }
  { const g = await trip('fast', 24); await open(g); const r = await g.evaluate(async () => { const L = __X.photoBook._last; await L.pdfPages(); return { pages: L.S.pages.length, small: L.days.flatMap(d => d.pick).filter(r => r.rec.sm || r.blob.size < 2e4).length }; }); ok('PDF엔 모두 큰 사진', r.pages > 3 && r.small === 0, r); await g.context().close(); }
  { const g = await trip('dead', 60); await open(g); await sleep(1500); const q0 = S.req, r = await g.evaluate(async () => { const L = __X.photoBook._last; await L.pdfPages(); return { pages: L.S.pages.length, say: (document.querySelector('.toast') || {}).textContent || '' }; }); ok('서버가 답이 없어도 PDF가 끝나고 알림', r.pages > 3 && /작은 사진으로/.test(r.say), r); ok('안 되면 60장을 다 물어보지 않음', S.req - q0 < 15, S.req - q0);
    const k = await g.evaluate(async () => { const L = await __X.phFull(await __X.photoList('album_po')); return L.filter(p => p.sm).length; }); ok('못 받은 사진은 작은 사진 표시가 그대로', k === 60, k); await g.context().close(); }
  { const g = await trip('slow', 60), r = await g.evaluate(async () => { const t = Date.now(), L = await __X.filmPhotos('album_po'), a = Date.now() - t; let n = 0; const M = await __X.filmPhotos('album_po', () => n++); return { n: L.length, a, on: n, sm: M.filter(p => p.sm).length }; }); ok('이동 영상은 고를 땐 바로, 만들 땐 큰 사진', r.n === 60 && r.a < 1500 && r.on === 60 && r.sm === 0, r); await g.context().close(); }
  { const g = await trip('fast', 6); await g.evaluate(() => localStorage.setItem('walkSummits:walk_po_a', '{"x":1}')); await g.evaluate(() => { __X.photoBook('album_po'); }); await sleep(1500); ok('못 열면 까닭을 알림', /포토북을 열지 못했어요/.test(await sheet(g)), await sheet(g));
    await g.evaluate(() => { document.querySelectorAll('.sheet-bg').forEach(e => e.remove()); localStorage.removeItem('walkSummits:walk_po_a'); }); const t = await open(g); ok('그 뒤 다시 누르면 열림', t < 12000, t); await g.context().close(); }
} catch (e) { ok('시험이 끝까지 돌아감', false, String(e.stack)); }
await b.close(); sv.close(); console.log(bad ? `❌ ${bad}개 실패` : '모두 통과'); process.exit(bad ? 1 : 0);
