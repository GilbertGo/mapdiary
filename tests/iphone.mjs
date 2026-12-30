// 판 -697 아이폰(웹)으로 처음 쓰는 사람: 저녁에 그날 사진을 골라 여행 만들기 → 다음 날 이어 붙이기 → 다시 열어도 그대로
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist'), FX = path.join(HERE, 'fixtures/iphone');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
let bad = 0; const ok = (n, c, m) => { console.log(`${c ? '✅' : '❌'} ${n}${c ? '' : ' — ' + JSON.stringify(m)}`); if (!c) bad++; };
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const cx = await br.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, locale: 'ko-KR', timezoneId: 'Europe/Paris', hasTouch: true, isMobile: true, serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' });
await cx.route(u => !u.href.startsWith(BASE), r => { const u = r.request().url(), h = { 'access-control-allow-origin': '*' };
  if (/leaflet\.min\.(js|css)/.test(u)) return r.fulfill({ path: path.join(LF, /\.js/.test(u) ? 'leaflet.js' : 'leaflet.css'), headers: h });
  if (/mqtt|kakao/.test(u) && /\.js/.test(u)) return r.fulfill({ body: /mqtt/.test(u) ? 'window.mqtt={connect:()=>({on(){},once(){},subscribe(){},unsubscribe(){},publish(){},end(){}})}' : '', contentType: 'text/javascript', headers: h });
  if (/open-meteo/.test(u)) return r.fulfill({ json: { timezone: 'Europe/Paris', utc_offset_seconds: 7200 }, headers: h }); return r.abort(); });
const pg = await cx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
const shot = async n => { fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true }); await pg.screenshot({ path: path.join(HERE, `shots/${n}.png`) }); };
const L = k => pg.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k), tap = async t => { const b = pg.getByText(t, { exact: false }).locator('visible=true').first(); await b.click({ timeout: 8000 }); await pg.waitForTimeout(900); };
const files = re => fs.readdirSync(FX).filter(f => re.test(f)).map(f => path.join(FX, f)), txt = () => pg.evaluate(() => document.body.innerText);
const choose = async (re, label) => { const [fc] = await Promise.all([pg.waitForEvent('filechooser', { timeout: 8000 }), pg.getByRole('button', { name: label }).locator('visible=true').first().click({ timeout: 8000 })]); await fc.setFiles(files(re)); };
const past = async () => { await tap('+ 기록하기').catch(async () => { await pg.locator('.mm-fab').click(); await pg.waitForTimeout(900); }); await shot('ios-sheet'); await tap('지난 날 기록하기'); };
try {
  await pg.clock.install({ time: new Date('2025-05-10T21:00:00+02:00') });
  await pg.goto(BASE); await pg.waitForTimeout(3500); await shot('ios-first');
  await tap('시작하기'); await tap('지난 사진에서 여행 찾기'); await pg.waitForTimeout(1500); await choose(/^a/, /사진 고르기/); await pg.waitForTimeout(5000); await shot('ios-found');
  await tap('누르면 기록으로 만들어요'); await pg.waitForURL(/my=1&t=/, { timeout: 60000 }); await pg.waitForTimeout(4000); await shot('ios-day1');
  const A1 = await L('albums'); ok('첫날 저녁: 고른 사진 4장으로 여행이 만들어짐', A1 && A1.length === 1 && A1[0].days.length === 1, A1);
  await pg.evaluate(() => { const A = JSON.parse(localStorage.getItem('albums')); A[0].name = '예시 여행'; localStorage.setItem('albums', JSON.stringify(A)); });
  await pg.clock.setSystemTime(new Date('2025-05-11T21:00:00+02:00')); await pg.goto(BASE); await pg.waitForTimeout(4000); await past(); await shot('ios-past'); ok('다음 날 저녁: 이어지는 여행 이름이 미리 채워짐', await pg.inputValue('#pt-n') === '예시 여행', await pg.inputValue('#pt-n'));
  await choose(/^[bc]/, '사진 고르기'); await pg.waitForURL(/my=1&t=/, { timeout: 60000 }); await pg.waitForTimeout(4000); await shot('ios-day2');
  const A2 = await L('albums'); ok('한 여행으로 이어짐', A2 && A2.length === 1 && A2[0].days.length === 2, A2);
  const n = await pg.evaluate(() => new Promise(z => { const q = indexedDB.open('baldojang'); q.onsuccess = () => { const d = q.result, s = [...d.objectStoreNames].find(x => /photo/i.test(x)), g = d.transaction(s).objectStore(s).getAll(); g.onsuccess = () => z(g.result.map(p => p.ts)); }; }));
  ok('사진 7장 모두 들어감(위치 없는 것도) · 찍은 시각 그대로', n.length === 7 && n.includes(Date.parse('2025-05-10T09:30:00+02:00')), n);
  await pg.goto(BASE); await pg.waitForTimeout(4000); await shot('ios-my2'); ok('첫 화면에 여행 한 장', /예시 여행/.test(await txt()) && /1박 2일/.test(await txt()), '');
  await past(); await choose(/^c/, '사진 고르기'); await pg.waitForTimeout(3000); await shot('ios-noloc'); const nt = await txt(); ok('위치 없는 사진만 고르면 아이폰에 맞는 안내', /옵션에서 위치/.test(nt) && !/안드로이드가/.test(nt), nt.slice(-300));
  ok('아이폰 화면 오류 없음', !errs.length, errs);
} catch (e) { await shot('ios-fail'); ok('끝까지 돎', false, String(e).slice(0, 500)); }
await br.close(); srv.close(); process.exit(bad ? 1 : 0);
