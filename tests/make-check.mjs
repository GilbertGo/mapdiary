// 판 -716 찾은 사진 카드로 만든 기록은 바로 열려서 '이대로 남길까요?' · 지우기/남기기 — 휴대폰 사진첩을 흉내 내 화면으로 끝까지(사진은 지어낸 색 그림)
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
let bad = 0; const ok = (n, v, x) => { console.log((v ? '✅ ' : '❌ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x))); if (!v) bad++; };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function open(trip) {   // trip: 집에서 먼 이틀(여행 카드) · 아니면 집 근처 하루(그날 카드)
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' });
  await c.route('**/*', r => { const u = r.request().url(); if (u.startsWith(BASE)) return r.continue(); const h = { 'access-control-allow-origin': '*' };
    if (/leaflet\.min\.js|leaflet\.js/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript', headers: h });
    if (/leaflet.*\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css', headers: h });
    if (/mqtt/.test(u)) return r.fulfill({ body: 'window.mqtt={connect(){return{on(){},subscribe(){},unsubscribe(){},publish(){},end(){}}}}', contentType: 'text/javascript', headers: h });
    return r.abort(); });
  await c.addInitScript(trip => {
    const D = 864e5, day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); return +d - n * D; }, P = [];
    const add = (n, k, la, ln) => { for (let i = 0; i < k; i++) P.push({ uri: 'p' + n + '_' + i, name: `IMG_${n}_${i}.jpg`, ts: day(n) + i * 420000 + 137, lat: la + i * .0004, lng: ln + i * .0005 }); };
    for (let n = 40; n < 48; n++) add(n, 2, 37.5, 126.7);   // 집
    if (trip) { add(20, 8, 35.1, 129.0); add(19, 8, 35.1, 129.0); } else add(20, 12, 37.52, 126.72);
    window.mdNativePhotos = { range: async (a, z) => ({ items: P.filter(x => x.ts >= a && x.ts <= z).map(x => ({ ...x })) }), blob: u => window.mdNativePhotos.small(u),
      small: async u => { const [n, i] = u.slice(1).split('_').map(Number), cv = document.createElement('canvas'); cv.width = 640; cv.height = 480; const x = cv.getContext('2d'); x.fillStyle = `hsl(${(n * 40 + i * 31) % 360} 70% 50%)`; x.fillRect(0, 0, 640, 480); x.fillStyle = '#fff'; x.fillRect(40 + i * 30, 60, 160, 200); return new Promise(r => cv.toBlob(r, 'image/jpeg', .8)); } };
    if (!localStorage.getItem('tripScan')) { const nn = {}, geo = []; for (const x of P) { const d = new Date(x.ts), k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; nn[k] = (nn[k] || 0) + 1; geo.push([x.ts, x.lat, x.lng]); }
      localStorage.setItem('tripScan', JSON.stringify({ to: Date.now(), at: Date.now(), all: 1, alv: 1, ltv: 1, geo, n: nn, nr: nn, nrFrom: '2000-01-01', al: {} })); }
    window.mdNativePhotos.scan = async () => ({ perm: true, ts: [], geo: [], bn: [], bk: [], lt: [] });
  }, trip);
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { p._dlg = d.message(); d.accept(); });
  await p.goto(BASE + '?my=1', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
  return { c, p, errs };
}
const card = async p => { await p.evaluate(() => { const t = [...document.querySelectorAll('button,a')].filter(e => /지난 사진에서 여행 찾기/.test(e.textContent)).pop(); t && t.click(); });
  await p.waitForSelector('.sheet .n-rc', { timeout: 15000 }); await p.waitForTimeout(700); return p.$eval('.sheet .n-rc', e => e.innerText); };
const make = async p => { await p.click('.sheet .n-rc h3'); await p.waitForURL(/my=1&t=/, { timeout: 90000 }); await p.waitForSelector('.mk-ask', { timeout: 20000 }); await p.waitForTimeout(1800); };
const recs = p => p.evaluate(async () => { const t = new URLSearchParams(location.search).get('t'), db = await new Promise((a, z) => { const q = indexedDB.open('baldojang'); q.onsuccess = () => a(q.result); q.onerror = z; }), n = await new Promise(r => { const q = db.transaction('photos').objectStore('photos').count(); q.onsuccess = () => r(q.result); }); db.close(); return { t, n, ask: JSON.parse(localStorage.getItem('mkAsk') || '[]') }; });
for (const trip of [false, true]) {
  const W = trip ? '여행' : '그날', { c, p, errs } = await open(trip);
  const txt = await card(p); ok(`${W} 카드에 누르면 어떻게 되는지 바르게`, trip ? /누르면 바로/.test(txt) : /만들어서 보여 드려요/.test(txt) && !/차례로/.test(txt), txt);
  await make(p); const bar = await p.$eval('.mk-ask', e => e.innerText), r1 = await recs(p);
  ok(`${W}: 만들면 그 기록이 바로 열리고 아래에서 물음`, /이대로 남길까요/.test(bar) && new RegExp(`사진 ${trip ? 16 : 12}장`).test(bar) && r1.n === (trip ? 16 : 12), { bar, r1 });
  const hit = await p.evaluate(() => [...document.querySelectorAll('.mk-ask button')].every(e => { const r = e.getBoundingClientRect(), q = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return q === e && r.height >= 44; }));
  ok(`${W}: 두 버튼이 가려지지 않고 눌림`, hit);
  await p.screenshot({ path: path.join(HERE, `shots/make-${trip ? 'trip' : 'day'}.png`) });
  const free = () => p.evaluate(() => ['사진 보기', '경로 보기'].map(t => { const e = [...document.querySelectorAll('.ts-sy button,.ts-sy a')].find(x => x.textContent.trim() === t && x.offsetParent !== null || x.getAttribute('aria-label') === t); if (!e) return t + ' 없음'; const r = e.getBoundingClientRect(), q = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e.contains(q) ? 1 : t + ' 가림'; }));
  const f1 = await free(); ok(`${W}: 확인하려고 누를 '사진 보기 · 경로 보기'를 막대가 안 가림`, f1.every(x => x === 1), f1);
  await p.evaluate(() => [...document.querySelectorAll('.ts-sy button,.ts-sy a')].find(x => x.textContent.trim() === '사진 보기').click()); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(HERE, `shots/make-${trip ? 'trip' : 'day'}-ph.png`) });
  ok(`${W}: 사진을 다 보는 화면에도 막대가 있음`, await p.isVisible('.mk-ask'));
  await p.reload({ waitUntil: 'domcontentloaded' }); ok(`${W}: 답하기 전에 새로 열어도 다시 물음`, !!(await p.waitForSelector('.mk-ask', { timeout: 15000 }).catch(() => null)));
  if (!trip) {
    await p.click('.mk-ok'); await p.waitForTimeout(400); ok('남기기: 막대가 사라지고 사진 그대로', !(await p.$('.mk-ask')) && (await recs(p)).n === 12); await p.waitForTimeout(600); await p.screenshot({ path: path.join(HERE, 'shots/make-kept.png') });
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000); ok('남긴 뒤엔 다시 안 물음', !(await p.$('.mk-ask')));
  } else {
    await p.click('.mk-del'); await p.waitForURL(u => !/[?&]t=/.test(u.toString()), { timeout: 20000 }); await p.waitForTimeout(2500);
    const r2 = await recs(p); ok('지우기: 한 번 확인한 뒤 기록과 사진이 지워지고 내 MPD로', /사진첩의 사진은 그대로/.test(p._dlg || '') && r2.n === 0 && !r2.ask.length, { d: p._dlg, r2 });
    await p.evaluate(() => { const t = [...document.querySelectorAll('button,a')].filter(e => /지난 사진에서 여행 찾기/.test(e.textContent)).pop(); t && t.click(); }); await p.waitForTimeout(1500);
    ok('지운 것은 추천에 다시 안 나옴', !(await p.$('.sheet .n-rc')));
  }
  ok(`${W}: 화면 오류 없음`, !errs.length, errs); await c.close();
}
{ // 만든 뒤 화면이 끊겨 못 봤을 때: 내 MPD 맨 위 한 줄 → 보기 · 있던 여행에 이어 붙인 것은 지우기를 묻지 않음
  const { c, p, errs } = await open(false); await card(p); await make(p);
  await p.evaluate(() => localStorage.setItem('mkAsk', JSON.stringify(JSON.parse(localStorage.getItem('mkAsk')).map(({ seen, ...x }) => x)))); await p.goto(BASE + '?my=1', { waitUntil: 'domcontentloaded' });
  const l = await p.waitForSelector('.mk-line', { timeout: 15000 }).catch(() => null); ok('못 보고 끊겼으면 내 MPD 맨 위에 한 줄', !!l && await l.isVisible()); await p.screenshot({ path: path.join(HERE, 'shots/make-line.png') });
  if (l) { await p.click('.mk-line .a'); ok('보기를 누르면 그 기록', !!(await p.waitForSelector('.mk-ask', { timeout: 20000 }).catch(() => null))); }
  await p.evaluate(() => localStorage.setItem('mkAsk', JSON.stringify(JSON.parse(localStorage.getItem('mkAsk')).map(x => ({ ...x, no: 1 }))))); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500);
  ok('이어 붙인 여행엔 지우기를 안 물음', !(await p.$('.mk-ask'))); ok('화면 오류 없음', !errs.length, errs); await c.close(); }
{ // 만들다 화면이 끊겨도(사진 넣는 중 새로 열림) 이어서 끝내고, 그 기록을 열어 똑같이 물음
  const { c, p, errs } = await open(true); await card(p); await p.click('.sheet .n-rc h3');
  await p.waitForFunction(() => /사진 넣는 중 1\d\//.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {}); await p.goto(BASE + '?my=1', { waitUntil: 'domcontentloaded' });
  const J = await p.evaluate(() => JSON.parse(localStorage.getItem('ptJob') || 'null')); await p.waitForURL(/my=1&t=/, { timeout: 90000 }); const m = await p.waitForSelector('.mk-ask', { timeout: 20000 }).catch(() => null);
  ok('만들다 끊겨도 이어서 끝낸 뒤 똑같이 물음', !!J && !!m && (await recs(p)).n === 16, { J: !!J, m: !!m }); ok('이어 만들 때 화면 오류 없음', !errs.length, errs); await c.close(); }
{ // 점검자: 새 여행에 예전 기록을 합친 뒤엔 막대의 지우기가 예전 날을 지우지 않음 · 작은 화면
  const { c, p, errs } = await open(true); await card(p); await make(p); await p.setViewportSize({ width: 320, height: 568 }); await p.waitForTimeout(900);
  const cov = await p.evaluate(() => { const m = document.querySelector('.mk-ask').getBoundingClientRect(), e = [...document.querySelectorAll('.ts-sy button,.ts-sy a')].find(x => x.textContent.trim() === '사진 보기').getBoundingClientRect(); return [Math.round(e.bottom), Math.round(m.top)]; });
  ok('작은 화면에서도 막대가 보기 버튼을 안 가림', cov[0] <= cov[1], cov); await p.screenshot({ path: path.join(HERE, 'shots/make-small.png') });
  await p.evaluate(() => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t = new URLSearchParams(location.search).get('t'), A = JSON.parse(localStorage.getItem('albums')); s('track:old1', Array.from({ length: 20 }, (_, i) => [35.1, 129 + i * 1e-4, Date.now() - 25 * 864e5 + i * 60000, 10, 1])); s('walkMode:old1', 'travel'); s('walkAlbum:old1', t); A.find(a => a.id === t).days.unshift('old1'); s('albums', A); });
  p._dlg = ''; await p.click('.mk-del'); await p.waitForTimeout(1500); const r = await recs(p), left = await p.evaluate(() => { for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i) === 'track:old1') return 1; return !!localStorage.getItem('track:old1'); });
  ok('합친 뒤엔 막대로 아무것도 안 지워짐', !p._dlg && r.n === 16 && !!left && !(await p.$('.mk-ask')), { d: p._dlg, n: r.n, left }); ok('합친 뒤 화면 오류 없음', !errs.length, errs); await c.close(); }
{ // 점검자: 지운 날을 날짜로 다시 만들면 사진이 왜 없는지 말해 줌(지운 사진은 되살리지 않음)
  const { c, p, errs } = await open(false); await card(p); await make(p); await p.click('.mk-del'); await p.waitForURL(u => !/[?&]t=/.test(u.toString()), { timeout: 20000 }); await p.waitForTimeout(2500);
  const d = await p.evaluate(() => { const d = new Date(Date.now() - 20 * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  await p.locator('.mm-fab, :text("+ 기록하기")').first().click(); await p.waitForTimeout(800); await p.getByText('지난 날 기록하기').locator('visible=true').first().click(); await p.fill('#pt-n', '다시'); await p.fill('#pt-f', d); await p.fill('#pt-t', d); await p.getByText('이 기간 사진으로 만들기').click();
  await p.waitForSelector('.mk-ask', { timeout: 60000 }); const tx = await p.$eval('.mk-ask', e => e.innerText); ok('지운 날을 다시 만들면 지운 사진은 안 넣었다고 말함', /예전에 지운 사진 12장은 안 넣었어요/.test(tx), tx); ok('다시 만들 때 화면 오류 없음', !errs.length, errs); await c.close(); }
await b.close(); srv.close(); console.log(bad ? `❌ ${bad}개 실패` : '✅ 만든 기록 확인 시험 모두 됨'); process.exit(bad ? 1 : 0);
