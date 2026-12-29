// 판 -692 내 MPD 카드의 종류 표시 = 사람이 고른 종류 (사용자 '백패킹인데 산행?' · '직접 백패킹으로 수정했는데도 안 바뀜')
//   실제 화면에서 카드를 꾹 눌러 수정하기 → 백패킹 → 저장까지 해 보고 카드 표시를 봐요
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
let bad = 0; const ok = (n, c, m) => { console.log(`${c ? '✅' : '❌'} ${n}${c ? '' : ' — ' + JSON.stringify(m)}`); if (!c) bad++; };
const D = (y, m, d, h) => Date.UTC(y, m - 1, d, h - 9), line = (la, ln, ts) => Array.from({ length: 30 }, (_, i) => [la + i * 4e-4, ln + i * 3e-4, ts + i * 3e5, 20 + i, 1]);
const S = {};
const rec = (id, nm, md, ts, x = {}) => { S['track:' + id] = x.tr || line(x.la || 37.2, x.ln || 126.17, ts); S['trackName:' + id] = nm; S['walkMode:' + id] = md; S['walkTz:' + id] = 'Asia/Seoul'; if (x.al) S['walkAlbum:' + id] = x.al; if (x.kind) S['walkKind:' + id] = 1; };
rec('r_s1', '소야도 1일차', 'hike', D(2024, 4, 6, 9), { al: 'album_soya' }); rec('r_s2', '소야도 2일차', 'hike', D(2024, 4, 7, 9), { al: 'album_soya' });
rec('r_m1', '섬 1일차', 'backpack', D(2024, 5, 4, 9), { al: 'album_mix' }); rec('r_m2', '섬 2일차', 'hike', D(2024, 5, 5, 9), { al: 'album_mix' });
rec('r_t1', '제주 1일차', 'travel', D(2024, 6, 1, 9), { al: 'album_trip' }); rec('r_t2', '제주 2일차', 'hike', D(2024, 6, 2, 9), { al: 'album_trip' });
rec('r_w1', '어긋난 1일차', 'hike', D(2024, 7, 1, 9), { al: 'album_old' }); rec('r_w2', '어긋난 2일차', 'hike', D(2024, 7, 2, 9), { al: 'album_old' }); S['walkMode:album_old'] = 'backpack';
rec('r_one', '하룻밤 섬', 'backpack', 0, { tr: [...line(37.2, 126.17, D(2024, 8, 3, 9)), ...line(37.21, 126.18, D(2024, 8, 4, 9))] });
rec('r_camp', '하루 캠핑', 'camp', D(2024, 9, 1, 9)); rec('r_day', '하루 산', 'hike', D(2024, 9, 8, 9)); rec('r_trip', '하루 여행', 'travel', D(2024, 9, 15, 9));
rec('r_r1', '달리기 1일차', 'travel', D(2024, 10, 5, 9), { al: 'album_run' }); rec('r_r2', '달리기 2일차', 'run', D(2024, 10, 6, 9), { al: 'album_run' }); S['walkMode:album_run'] = 'travel';
rec('r_b1', '하루 묶음 1일차', 'backpack', D(2024, 11, 2, 9), { al: 'album_day' });
S.albums = [['album_run', '달리기 여행', ['r_r1', 'r_r2']], ['album_day', '하루 묶음', ['r_b1']], ['album_soya', '소야도', ['r_s1', 'r_s2']], ['album_mix', '섬 산행', ['r_m1', 'r_m2']], ['album_trip', '제주', ['r_t1', 'r_t2']], ['album_old', '어긋난 여행', ['r_w1', 'r_w2']]].map(([id, name, days]) => ({ id, name, mode: 'travel', days, at: 1 }));
S.homeStyle = 'my'; S.homeMyNew = 1; S.onb = 1; S.locIntro = 1;
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), cx = await br.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 2, locale: 'ko-KR', timezoneId: 'Asia/Seoul', hasTouch: true, serviceWorkers: 'block' });
await cx.route(u => !u.href.startsWith(BASE), r => { const u = r.request().url(), h = { 'access-control-allow-origin': '*' };   // 바깥 요청은 막고, 지도 도구만 받아 둔 것으로
  if (/leaflet\.min\.(js|css)/.test(u)) return r.fulfill({ path: path.join(LF, /\.js/.test(u) ? 'leaflet.js' : 'leaflet.css'), headers: h });
  return /mqtt|kakao/.test(u) && /\.js/.test(u) ? r.fulfill({ body: /mqtt/.test(u) ? 'window.mqtt={connect:()=>({on(){},once(){},subscribe(){},unsubscribe(){},publish(){},end(){}})}' : '', contentType: 'text/javascript', headers: h }) : r.abort(); });
const pg = await cx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.goto(BASE + 'privacy.html'); await pg.evaluate(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v)); }, S);
const open = async tab => { await pg.goto(BASE + '?my=1'); await pg.waitForSelector('#app .gl-big, #app .al-r, #app .al-hill, #app .al-tags', { timeout: 40000 }); await pg.locator('#app button', { hasText: new RegExp(`^${tab}`) }).first().click(); await pg.waitForTimeout(500); };
const tags = id => pg.evaluate(id => { const a = [...document.querySelectorAll('#app a[href]')].find(a => new URL(a.href).searchParams.get('t') === id); return a && ([...a.querySelectorAll('.al-tag')].map(e => e.textContent).join('+') || (a.querySelector('em') || {}).textContent || ''); }, id);
try {
  await open('여행');
  ok('고치기 전: 등산 날이 든 여행은 산행', await tags('album_soya') === '산행', await tags('album_soya'));
  ok('산행 날이 있는 보통 여행은 그대로 산행', await tags('album_trip') === '산행', await tags('album_trip'));
  ok('백패킹 날과 등산 날이 같이 있으면 둘 다', await tags('album_mix') === '백패킹+산행', await tags('album_mix'));
  ok('여행은 백패킹인데 날이 예전 등산으로 남았으면 백패킹만', await tags('album_old') === '백패킹', await tags('album_old'));
  ok('한 기록 1박 백패킹은 백패킹', await tags('r_one') === '백패킹', await tags('r_one'));
  const edit = async (id, ...ks) => {
    await pg.evaluate(id => { const a = [...document.querySelectorAll('#app a[href]')].find(a => new URL(a.href).searchParams.get('t') === id); a.scrollIntoView({ block: 'center' }); }, id);
    const h = await pg.evaluateHandle(id => [...document.querySelectorAll('#app a[href]')].find(a => new URL(a.href).searchParams.get('t') === id), id), b = await h.asElement().boundingBox();
    await pg.mouse.move(b.x + 60, b.y + b.height / 2); await pg.mouse.down(); await pg.waitForTimeout(900); await pg.mouse.up(); await pg.waitForTimeout(900);
    await pg.locator('.sheet-bg button', { hasText: '수정하기' }).first().click(); const sh = pg.locator('[aria-label="MPD 수정하기"]'); await sh.waitFor();
    if (await sh.locator('.mode.more').count()) await sh.locator('.mode.more').click();
    for (const k of ks) await sh.locator('.mode', { hasText: k }).click(); await sh.getByRole('button', { name: '저장', exact: true }).click(); await pg.waitForTimeout(1500); };
  await edit('album_soya', '백패킹'); await open('여행');
  ok('소야도를 백패킹으로 고치면 카드도 백패킹', await tags('album_soya') === '백패킹', await tags('album_soya'));
  await pg.evaluate(() => { const a = [...document.querySelectorAll('#app a[href]')].find(a => a.href.includes('album_soya')); a.scrollIntoView({ block: 'center' }); }); fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true }); await pg.screenshot({ path: path.join(HERE, 'shots/kind-tag.png') });
  await edit('album_old', '백패킹');
  ok('이미 골라져 있던 백패킹을 다시 눌러 저장해도 날마다 바뀜', await pg.evaluate(() => ['r_w1', 'r_w2'].every(t => localStorage.getItem('walkMode:' + t) === '"backpack"')), 0);
  await open('여행'); await edit('album_run', '등산', '여행');
  ok('종류를 눌렀다 되돌려 저장하면 러닝 날은 그대로', await pg.evaluate(() => localStorage.getItem('walkMode:r_r2') === '"run"' && localStorage.getItem('walkKind:r_r2') == null), 0);
  await open('산행'); ok('백패킹은 산행 탭에도 그대로 나옴(정한 것)', await tags('album_soya') != null, null);
  await open('전체');
  ok('전체 탭: 여행+백패킹', await tags('album_soya') === '여행+백패킹', await tags('album_soya'));
  ok('날이 하나뿐인 백패킹 묶음도 백패킹', await tags('album_day') === '백패킹', await tags('album_day'));
  ok('하루 캠핑 줄은 캠핑', await tags('r_camp') === '캠핑', await tags('r_camp'));
  ok('하루 산행·하루 여행 줄은 그대로', await tags('r_day') === '산행' && await tags('r_trip') === '여행', [await tags('r_day'), await tags('r_trip')]);
  ok('화면 오류 없음', !errs.length, errs);
} catch (e) { ok('끝까지 돎', false, String(e).slice(0, 600)); fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true }); await pg.screenshot({ path: path.join(HERE, 'shots/kind-tag-fail.png') }).catch(() => {}); }
await br.close(); srv.close(); process.exit(bad ? 1 : 0);
