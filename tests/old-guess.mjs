// 판 -683 '옛날 사진 같아요'가 요즘 사진에 뜨지 않음(사용자 고깃집 사진) — 화면으로 끝까지. 사진은 지어낸 색 그림
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
let bad = 0; const ok = (n, v, x) => { console.log((v ? '✅ ' : '❌ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x))); if (!v) bad++; };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), T0 = Date.UTC(2026, 10, 17, 9, 0);
const STD = [[1280, 960], [960, 1280], [1280, 720], [1280, 721]], CUT = [[1280, 821], [1280, 1112], [931, 1280], [1153, 1280], [1280, 1181], [811, 1280], [1280, 914], [1097, 1280], [1256, 1280], [1280, 1019]];
async function run(name, sizes, want, gap = 40000) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' }), ID = 'oldg1';
  await c.route('**/*', r => { const u = r.request().url(); if (u.startsWith(BASE)) return r.continue(); const h = { 'access-control-allow-origin': '*' };
    if (/leaflet\.min\.js|leaflet\.js/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript', headers: h });
    if (/leaflet.*\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css', headers: h });
    if (/mqtt/.test(u)) return r.fulfill({ body: 'window.mqtt={connect(){return{on(){},subscribe(){},unsubscribe(){},publish(){},end(){}}}}', contentType: 'text/javascript', headers: h });
    return r.abort(); });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(BASE, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
  await p.evaluate(async ([id, T0, sizes, gap]) => {
    const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('track:' + id, Array.from({ length: 40 }, (_, i) => [37.5 + i * 1e-6, 126.7, T0 - 600000 + i * 60000, 20, 1])); s('walkMode:' + id, 'daily'); s('trackName:' + id, '저녁');
    const db = await new Promise((a, z) => { const q = indexedDB.open('baldojang', 1); q.onupgradeneeded = () => { const o = q.result.createObjectStore('photos', { keyPath: 'id' }); o.createIndex('t', 't'); }; q.onsuccess = () => a(q.result); q.onerror = () => z(q.error); }), out = [];
    for (let i = 0; i < sizes.length; i++) { const [w, h] = sizes[i], mk = k => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'), H = i * 137 % 360; x.fillStyle = `hsl(${H} 70% ${25 + i % 3 * 22}%)`; x.fillRect(0, 0, c.width, c.height); x.fillStyle = `hsl(${(H + 180) % 360} 80% 60%)`; x.fillRect(c.width * (i % 4) / 5, c.height * (i % 3) / 4, c.width / 2, c.height / 2); return c; };
      out.push({ id: 'g' + i, t: id, ts: T0 + i * gap, lat: 37.5, lng: 126.7, thumb: mk(.125).toDataURL('image/jpeg', .8), blob: await new Promise(r => mk(1).toBlob(r, 'image/jpeg', .7)) }); }
    const tx = db.transaction('photos', 'readwrite'); out.forEach(o => tx.objectStore('photos').put(o)); await new Promise(r => tx.oncomplete = r); db.close(); await new Promise(r => setTimeout(r, 800));
  }, [ID, T0, sizes, gap]);
  await p.goto(BASE + '?my=1&all=1&t=' + ID, { waitUntil: 'domcontentloaded' });
  const line = await p.waitForFunction(() => [...document.querySelectorAll('.js-line')].find(e => /옛날 사진 같아요/.test(e.textContent)), null, { timeout: want ? 25000 : 14000 }).then(() => p.$$eval('.js-line', e => e.map(x => x.textContent).find(t => /옛날 사진 같아요/.test(t)))).catch(() => '');
  const n = await p.$$eval('img', e => e.filter(x => /^(data|blob):/.test(x.src)).length);
  ok(name, !!line === want && n >= Math.min(sizes.length, 5) && !errs.length, { line, n, errs });
  if (want && line) { await p.evaluate(() => [...document.querySelectorAll('.js-line')].find(e => /옛날 사진 같아요/.test(e.textContent)).querySelector('.a').click()); await p.waitForTimeout(700); const on = await p.$$eval('.od-t.on', e => e.length); ok('보기를 누르면 그 사진들이 골라진 채', on === sizes.length, on); }
  await p.screenshot({ path: path.join(HERE, `shots/old-${want ? 'print' : 'now'}-${sizes.length}.png`) }); await c.close();
}
const rep = (A, n) => Array.from({ length: n }, (_, i) => A[i % A.length]);
await run('고깃집처럼 한자리에서 서로 다른 것을 찍은 7장 = 안 뜸', rep(STD, 7), false);
await run('같은 저녁 14장이어도 안 뜸', rep(STD, 14), false);
await run('두어 장만 손으로 자른 요즘 사진 = 안 뜸', [...rep(STD, 9), CUT[0], CUT[1]], false);
await run('제각각 잘랐어도 절반이 안 되면 안 뜸', [...rep(STD, 9), ...CUT.slice(0, 5)], false);
await run('제각각 자른 사진이어도 7장이면 안 뜸', CUT.slice(0, 7), false);
await run('같은 비율로만 자른 사진 = 안 뜸', rep([CUT[0]], 9), false);
await run('손으로 제각각 잘라 낸 인화 사진 10장 = 뜸', CUT, true);
await b.close(); srv.close(); console.log(bad ? `❌ ${bad}개 실패` : '✅ 옛날 사진 짐작 시험 모두 됨'); process.exit(bad ? 1 : 0);
