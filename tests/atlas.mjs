// 판 -689 추억 지도 첫 화면(viewAtlas, 이슈 973) 시험 — 기간 거르기 · 지도↔카드 · 끝 경우. 바깥 요청은 막고(MAP_NET=1이면 지도만 받음), 여행과 사진은 모두 지어낸 것
//   하나만: ONLY='이름 일부' node atlas.mjs · 그림은 tests/shots/at-*.png
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..'), LF = path.join(HERE, 'node_modules/leaflet/dist'), NET = process.env.MAP_NET === '1';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.txt': 'text/plain', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}/`;
fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
let bad = 0; const ok = (n, v, x) => { console.log((v ? '✅ ' : '❌ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x))); if (!v) bad++; };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const K = (y, mo, d, h = 10) => Date.UTC(y, mo - 1, d, h - 9);
const way = (la, ln, t0, n = 60, s = .0011) => Array.from({ length: n }, (_, i) => [+(la + s * i * .7 + s * 4 * Math.sin(i / 7)).toFixed(6), +(ln + s * i * .55 + s * 5 * Math.cos(i / 9)).toFixed(6), t0 + i * 3e5, 30 + i, 1]);
// 기록 하나: { id, mode, name, tr, ph: 사진 수 | [[lat, lng, gs]] , note }
const R = (id, mode, name, la, ln, t0, ph = 3, o = {}) => ({ id, mode, name, tr: o.tr || way(la, ln, t0, o.n, o.s), ph, kind: o.kind || 'sea', note: o.note });
function many() {
  const fly = [...way(37.46, 126.44, K(2025, 7, 11, 8), 12), ...way(34.66, 135.49, K(2025, 7, 11, 13), 40)];
  const rec = [R('jeju1', 'travel', '제주 가족 여행 1일차', 33.24, 126.41, K(2026, 5, 3), 4), R('jeju2', 'hike', '한라산 영실', 33.35, 126.49, K(2026, 5, 4), 3, { kind: 'hill' }), R('jeju3', 'travel', '제주 가족 여행 3일차', 33.45, 126.9, K(2026, 5, 5), 3),
    R('sorak', 'hike', '설악산 울산바위', 38.17, 128.48, K(2026, 5, 16), 3, { kind: 'hill' }), R('run1', 'run', '한강 러닝', 37.52, 126.94, K(2026, 5, 23), 0),
    R('busan', 'date', '부산 해운대', 35.155, 129.15, K(2026, 8, 8), 3), R('noll', 'daily', '전주 한옥마을', 35.812, 127.15, K(2026, 9, 5), [[null, null], [null, null]], { kind: 'town' }),
    R('gsonly', 'daily', '3월 1일 이야기', 37.5, 127, K(2026, 3, 1), [[37.5, 127, 1], [37.501, 127.001, 1]], { note: '사진으로 거꾸로 만든 기록이에요', kind: 'town' }),
    R('forest1', 'daily', '서울숲 산책', 37.544, 127.037, K(2026, 4, 5), [[37.5443, 127.0374]], { kind: 'park' }), R('forest2', 'daily', '서울숲 벚꽃', 37.544, 127.037, K(2026, 4, 12), [[37.5443, 127.0374]], { kind: 'park' }),
    R('gj1', 'travel', '경주 단풍 여행 1일차', 35.79, 129.33, K(2026, 10, 24), 3, { kind: 'fall' }), R('gj2', 'travel', '경주 단풍 여행 2일차', 35.83, 129.22, K(2026, 10, 25), 3, { kind: 'fall' }),
    R('gn1', 'travel', '강릉 해돋이 1일차', 37.77, 128.94, K(2025, 12, 31), 3, { kind: 'dawn' }), R('gn2', 'travel', '강릉 해돋이 2일차', 37.8, 128.91, K(2026, 1, 1), 2, { kind: 'dawn' }),
    R('os1', 'travel', '오사카 여행 1일차', 0, 0, 0, [[34.669, 135.5], [34.67, 135.503]], { tr: fly, kind: 'town' }), R('os2', 'travel', '오사카 여행 2일차', 34.98, 135.75, K(2025, 7, 12), 3, { kind: 'town' }),
    R('au1', 'trek', '14:10 걷기', 37.51, 127.02, K(2026, 5, 20), 0), R('au2', 'trek', '18:20 걷기', 37.51, 127.02, K(2026, 5, 21), 0)];
  return { rec, alb: [['album_jeju', '제주 가족 여행', ['jeju1', 'jeju2', 'jeju3']], ['album_gj', '경주 단풍 여행', ['gj1', 'gj2']], ['album_gn', '강릉 해돋이', ['gn1', 'gn2']], ['album_os', '오사카 여행', ['os1', 'os2']]] };
}
const one = () => ({ rec: [R('sorak', 'hike', '설악산 울산바위', 38.17, 128.48, K(2026, 5, 16), 3, { kind: 'hill' })], alb: [] });
async function open(D, o = {}) {
  const c = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, deviceScaleFactor: o.dpr || 2, hasTouch: true, isMobile: true, timezoneId: 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block', reducedMotion: o.still ? 'reduce' : 'no-preference', ...(o.geo ? { geolocation: { latitude: o.geo[0], longitude: o.geo[1] }, permissions: ['geolocation'] } : {}) });
  await c.route('**/*', r => { const u = r.request().url(), H = { 'access-control-allow-origin': '*' }; if (u.startsWith(BASE)) return r.continue();
    if (/leaflet(\.min)?\.js/.test(u) && !/maplibre/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript', headers: H }); if (/leaflet.*\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css', headers: H });
    if (/mqtt/.test(u)) return r.fulfill({ body: 'window.mqtt={connect(){return{on(){},subscribe(){},unsubscribe(){},publish(){},end(){}}}}', contentType: 'text/javascript', headers: H });
    return NET && /openfreemap|maplibre|tile\.openstreetmap|pretendard|fonts?\./i.test(u) ? r.continue() : r.abort(); });
  await c.addInitScript(([D, o]) => { if (localStorage.getItem('atSeed')) return; const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('atSeed', 1); s('locIntro', 1); s('homeMapNew', true); s('homeMyNew', true); if (o.style !== null) s('homeStyle', o.style || 'atlas');
    D.rec.forEach(r => { s('track:' + r.id, r.tr); s('walkMode:' + r.id, r.mode); s('trackName:' + r.id, r.name); if (r.note) s('walkNote:' + r.id, r.note); }); if (o.live) { s('walkNow', o.live); s('walkAt', Date.now() - 36e5); }
    if (D.alb.length) { s('albums', D.alb.map(([id, name, days]) => ({ id, name, days, mode: 'travel' }))); D.alb.forEach(([id, , days]) => days.forEach(d => s('walkAlbum:' + d, id))); } }, [D, { style: o.style, live: o.live }]);
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(BASE + 'privacy.html');
  await p.evaluate(async rec => {   // 지어낸 풍경 사진
    const cv = document.createElement('canvas'), mk = (k, n) => { cv.width = 960; cv.height = 720; const g = cv.getContext('2d'), C = { sea: ['#8FD3F0', '#F7FBFD', '#1F9CC0', '#F1DFB6'], hill: ['#A7D8EE', '#F4FAFA', '#5C9A6B', '#2F6B4A'], town: ['#BFE3F2', '#FFF4E2', '#C98F62', '#7B5A48'], fall: ['#A9D6EC', '#FFF1DC', '#D9793A', '#A64A2A'], dawn: ['#F6B48C', '#FFE7B8', '#3E7F9E', '#24506A'], park: ['#C6E9F5', '#FFFFFF', '#F2B7C6', '#7DBB72'] }[k];
      const s = g.createLinearGradient(0, 0, 0, 460); s.addColorStop(0, C[0]); s.addColorStop(1, C[1]); g.fillStyle = s; g.fillRect(0, 0, 960, 720); g.fillStyle = '#FFF6D8'; g.beginPath(); g.arc(700 - n * 90, 150, 52, 0, 7); g.fill();
      for (let j = 0; j < 3; j++) { g.fillStyle = j < 2 ? C[2] : C[3]; g.globalAlpha = [.5, .8, 1][j]; g.beginPath(); g.moveTo(0, 720); for (let x = 0; x <= 960; x += 12) g.lineTo(x, 330 + j * 110 + (k === 'sea' || k === 'dawn' ? 6 : 70 - j * 12) * Math.sin(x / (150 - j * 25) + n * 1.7 + j * 2) + 18 * Math.sin(x / 47 + n)); g.lineTo(960, 720); g.fill(); } g.globalAlpha = 1; return cv; };
    const db = await new Promise((z, j) => { const r = indexedDB.open('baldojang', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }).createIndex('t', 't'); r.onsuccess = () => z(r.result); r.onerror = () => j(r.error); });
    for (const r of rec) { const L = Array.isArray(r.ph) ? r.ph : Array.from({ length: r.ph }, (_, i) => { const q = r.tr[Math.floor((i + 1) * r.tr.length / (r.ph + 1))]; return [q[0], q[1]]; });
      for (let i = 0; i < L.length; i++) { const q = r.tr[Math.floor((i + 1) * r.tr.length / (L.length + 1))], big = mk(r.kind, i), blob = await new Promise(z => big.toBlob(z, 'image/jpeg', .85)), t = document.createElement('canvas'); t.width = 160; t.height = 120; t.getContext('2d').drawImage(big, 0, 0, 160, 120);
        const o = { id: `ph_${r.id}_${i}`, t: r.id, ts: q[2], lat: L[i][0], lng: L[i][1], blob, thumb: t.toDataURL('image/jpeg', .8) }; if (L[i][2]) o.gs = 1; await new Promise((z, j) => { const x = db.transaction('photos', 'readwrite'); x.objectStore('photos').put(o); x.oncomplete = z; x.onerror = j; }); } }
    db.close(); }, D.rec);
  if (o.insets) { const s = await c.newCDPSession(p); await s.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 32, topMax: 32, bottom: 48, bottomMax: 48 } }).catch(() => {}); }
  await p.goto(BASE + (o.q || ''), { waitUntil: 'domcontentloaded' }); if (!o.raw) await settle(p); return { c, p, errs };
}
const settle = async p => { await p.waitForSelector('.at-yr'); await p.waitForFunction(() => { const m = document.querySelector('.mh-map'); return m && m._m && m._m() && !m.dataset.busy; }, null, { timeout: 30000 }); await p.waitForTimeout(NET ? 6000 : 900); };
const S = p => p.evaluate(() => { const m = document.querySelector('.mh-map'), q = s => [...document.querySelectorAll(s)]; return { st: { ...m._st() }, yr: document.querySelector('.at-yr .mid').innerText.replace(/\s+/g, ' ').trim(), cards: q('.at-cd').map(a => a.dataset.t), on: q('.at-cd.on').map(a => a.dataset.t), pins: m._pins, pinN: q('.at-pin').reduce((a, e) => a + (+(e.querySelector('.n') || {}).textContent || 1), 0), c: m._m().getCenter(), z: m._m().getZoom(), none: (document.querySelector('.at-none') || {}).innerText || '' }; });
const tab = (p, t) => p.click(`.at-tabs button:text-is("${t}")`), mon = (p, t) => p.click(`.at-mo button:text-is("${t}")`), shot = (p, n) => p.screenshot({ path: path.join(HERE, `shots/at-${NET ? 'net-' : ''}${n}.png`) });
const test = async (n, fn) => { if (process.env.ONLY && !n.includes(process.env.ONLY)) return; try { await fn(); } catch (e) { ok(n, false, String(e.message).split('\n').slice(0, 3).join(' ')); } };

await test('기간', async () => { const { c, p, errs } = await open(many(), { insets: 1, dpr: 3 }); let s = await S(p); await shot(p, '01-year');
  const y26 = ['album_gj', 'noll', 'busan', 'run1', 'sorak', 'album_jeju', 'forest2', 'forest1', 'gsonly'];
  ok('기간: 처음엔 가장 최근 해 · 카드는 최근부터 · 여행은 한 장(날마다 안 나뉨)', s.st.y === 2026 && s.cards.join() === y26.join(), s);
  ok('기간: 숫자 = 카드 수', s.yr === '2026년⌄ 여행 2번 · 기록 9번', s.yr);
  ok('기간: 핀 = 위치 있는 카드(짐작 위치뿐인 기록은 핀 없음)', s.pins === 8 && s.pinN === 8, s);
  ok('기간: 짐작 위치뿐인 카드엔 위치 없음', /위치 없음/.test(await p.$eval('.at-cd[data-t=gsonly]', async a => { a.parentElement.scrollLeft = a.offsetLeft - a.parentElement.offsetLeft - 20; await new Promise(z => setTimeout(z, 700)); return a.innerText; })));
  ok('기간: 우리나라 여행이면 지도가 너무 멀지 않음', s.z >= 5.25, s.z);
  await mon(p, '5월'); await settle(p); s = await S(p); await shot(p, '02-may');
  ok('기간: 5월 = 카드·핀·숫자가 같이', s.cards.join() === 'run1,sorak,album_jeju' && s.pins === 3 && /5월 여행 1번 · 기록 3번/.test(s.yr), s);
  ok('기간: 사진 없는 기록과 묶여도 핀 숫자를 다 더하면 기록 수', s.pinN === 3, s.pinN);
  ok('기간: 고른 달이 표시됨', await p.$$eval('.at-mo .on', e => e.map(x => x.textContent + x.getAttribute('aria-pressed')).join()) === '5월true');
  await tab(p, '산행'); await settle(p); s = await S(p);
  ok('기간: 산행 탭은 여행 중 산행도(어느 여행인지와 함께)', s.cards.join() === 'sorak,jeju2' && /제주 가족 여행 중/.test(await p.innerText('.at-cd[data-t=jeju2]')) && /5월 산행 2번/.test(s.yr), s);
  await tab(p, '여행'); await settle(p); s = await S(p); ok('기간: 여행 탭 5월 = 제주 하나', s.cards.join() === 'album_jeju' && /5월 여행 1번/.test(s.yr), s);
  await p.click('[aria-label="앞 해"]'); await settle(p); s = await S(p); await shot(p, '03-2025');
  ok('기간: 해를 넘긴 여행은 시작한 해에만 한 번', s.st.y === 2025 && s.st.m == null && s.cards.join() === 'album_gn,album_os', s);
  ok('기간: 맨 앞 해에선 더 못 감', await p.$eval('[aria-label="앞 해"]', e => e.disabled));
  await tab(p, '러닝'); await settle(p); s = await S(p); ok('기간: 없는 탭은 없다고 알리고 돌아갈 길', /2025년엔 러닝 기록이 없어요/.test(s.none) && s.pins === 0 && !s.cards.length, s); await shot(p, '04-none');
  await p.click('.at-none button'); await settle(p); s = await S(p); ok('기간: 전체 탭 보기', s.st.g === 'all' && s.cards.length === 2, s);
  await p.click('.at-yr .mid'); await p.waitForTimeout(300); await shot(p, '05-years'); await p.click('.mh-span-op:has-text("전체 기간")'); await settle(p); s = await S(p);
  ok('기간: 전체 기간 = 모든 해의 합 · 겹침 없음', s.cards.length === 11 && new Set(s.cards).size === 11 && s.st.y == null && /전체 기간⌄ 여행 4번 · 기록 11번/.test(s.yr), s);
  const my = await (async () => { const q = await c.newPage(); await q.goto(BASE + '?my=1'); await q.click('.n-seg button:text-is("전체")'); await q.waitForTimeout(1500); const n = await q.$$eval('#app a[href*="&t="]', e => [...new Set(e.map(a => new URL(a.href).searchParams.get('t')))]); await q.close(); return n; })();
  ok('기간: 내 MPD 전체 탭과 같은 기록(러닝은 거기선 달마다 접힘)', s.cards.filter(t => t !== 'run1').every(t => my.includes(t)) && my.every(t => s.cards.includes(t)), { my, at: s.cards });
  ok('기간: 화면 오류 없음', !errs.length, errs); await c.close(); });

await test('연동', async () => { const { c, p, errs } = await open(many()); let s0 = await S(p);
  const box = await (await p.$('.at-row')).boundingBox(); await p.mouse.move(box.x + 200, box.y + 60); await p.mouse.wheel(262 * 4, 0); await p.waitForTimeout(2200); let s = await S(p); await shot(p, '06-swipe');
  ok('연동: 카드를 넘기면 그 카드가 골라지고 지도가 그 여행으로', s.on.join() === 'sorak' && Math.abs(s.c.lat - 38.1) < .4 && Math.abs(s.c.lng - 128.5) < .3 && s.z > s0.z, s);
  ok('연동: 고른 여행의 실제 길이 보임', await p.$$eval('.leaflet-overlay-pane path[stroke="#0B7FA0"]', e => e.length) === 1);
  await mon(p, '모든 달'); await p.waitForTimeout(1800); s = await S(p); const z = s.z;
  await p.evaluate(() => document.querySelector('.at-pin[data-t=busan],.at-pin[data-t=album_gj]').click()); await p.waitForTimeout(1200); let s2 = await S(p);
  ok('연동: 핀을 누르면 상세가 아니라 카드·핀이 골라짐', !/[?&]t=/.test(p.url()) && s2.z >= z, s2);
  await mon(p, '8월'); await p.waitForTimeout(1500); await mon(p, '모든 달'); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.mh-map')._m().setView([38.12, 128.5], 9, { animate: false })); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('.at-pin[data-t=sorak]').click()); await p.waitForTimeout(1300); s = await S(p); const vis = await p.$eval('.at-cd[data-t=sorak]', a => { const r = a.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; });
  ok('연동: 누른 핀의 카드가 화면 안으로', s.on.join() === 'sorak' && vis && s.z === 9, { s, vis });
  await p.evaluate(() => { const m = document.querySelector('.mh-map')._m(); m.fire('dragstart'); m.setView([35, 128], 8, { animate: false }); }); await p.waitForTimeout(2500); s = await S(p); ok('연동: 손으로 옮긴 지도는 그대로 둠', Math.abs(s.c.lat - 35) < .01 && s.z === 8, s);
  // 같은 자리 두 기록
  await mon(p, '4월'); await settle(p); s = await S(p); ok('겹친 핀: 하나로 묶고 숫자 2', s.pinN === 2 && await p.$$eval('.at-pin', e => e.length) === 1, s); const a = s.on[0];
  await p.evaluate(() => document.querySelector('.at-pin').click()); await p.waitForTimeout(1200); s = await S(p); ok('겹친 핀: 같은 자리면 누를 때마다 다음 기록', s.on[0] !== a && s.cards.includes(s.on[0]), s); await shot(p, '07-same');
  // 상세로 갔다가 뒤로
  await p.evaluate(() => { const m = document.querySelector('.mh-map')._m(); m.setView([37.55, 127.0], 12, { animate: false }); }); await p.click('.at-cd.on'); await p.waitForURL(/my=1&t=forest/); await p.waitForTimeout(1200); await p.goBack(); await settle(p); const s3 = await S(p);
  ok('복귀: 여행을 보고 돌아오면 해·달·카드·지도 그대로', s3.st.m === 4 && s3.on[0] === s.on[0] && s3.z === 12 && Math.abs(s3.c.lat - 37.55) < .01, s3);
  const top0 = await p.evaluate(() => [scrollY, document.querySelector('.mh-sheet').scrollTop, Math.round(document.querySelector('.at-cd.on').getBoundingClientRect().left)]);
  await p.click('.at-cd.on'); await p.waitForURL(/my=1&t=forest/); await p.waitForTimeout(1200); await p.click('.sy-ib.ts-home'); await p.waitForURL(u => !u.search.includes('t=')); await settle(p); await p.waitForTimeout(1500); const s4 = await S(p);
  const top1 = await p.evaluate(() => [scrollY, document.querySelector('.mh-sheet').scrollTop, Math.round(document.querySelector('.at-cd.on').getBoundingClientRect().left), location.search]);
  ok('복귀: 화면 위 뒤로 단추로 와도 추억 지도 · 화면이 안 튐 (판 -689)', s4.st.m === 4 && s4.on[0] === s.on[0] && top1[3] === '' && top0.every((v, k) => Math.abs(v - top1[k]) <= 2), { top0, top1, on: s4.on });
  ok('연동: 화면 오류 없음', !errs.length, errs); await c.close(); });

await test('비행', async () => { const { c, p, errs } = await open(many()); await p.click('[aria-label="앞 해"]'); await settle(p); await mon(p, '7월'); await settle(p); let s = await S(p);
  const far = await p.evaluate(() => { let w = 0; document.querySelector('.mh-map')._m().eachLayer(l => { if (l.getLatLngs && l.options.color === '#0B7FA0') { const L = l.getLatLngs(); for (let i = 1; i < L.length; i++) w = Math.max(w, L[i - 1].distanceTo(L[i])); } }); return w; });
  ok('비행: 바다를 건너는 선을 안 그림(실제 길만)', far > 0 && far < 20000, far); ok('비행: 핀은 여행지에', Math.abs(s.c.lat - 34.3) < 1.2 && Math.abs(s.c.lng - 135.5) < 1, s); ok('비행: 오류 없음', !errs.length, errs); await c.close(); });
await test('위치', async () => { const { c, p, errs } = await open(many(), { geo: [37.4, 126.7] }); const r = await p.evaluate(() => { const e = document.querySelector('.c-me').getBoundingClientRect(); return [e.top, e.left, document.querySelector('.mh-sheet').getBoundingClientRect().top]; });
  ok('위치: 처음 열면 지금 위치 파란 점이 판 위 지도에 보임', r[0] > 60 && r[0] < r[2] && r[1] > 0 && r[1] < 390, r); await shot(p, '08-me'); ok('위치: 오류 없음', !errs.length, errs); await c.close(); });
await test('먼 여행', async () => { const D = many(); D.rec.push(R('nz1', 'travel', '뉴질랜드 여행 1일차', -44, 170.5, K(2026, 6, 3), 3), R('nz2', 'travel', '뉴질랜드 여행 2일차', -45, 168.7, K(2026, 6, 4), 3)); D.alb.push(['album_nz', '뉴질랜드 여행', ['nz1', 'nz2']]); const { c, p, errs } = await open(D); let s = await S(p); const n = await p.$$eval('.at-pin', e => e.map(x => x.getBoundingClientRect()).filter(r => r.top > 0 && r.top < innerHeight && r.left >= 0 && r.right <= innerWidth).length);
  ok('먼 여행: 먼 나라 하나가 있어도 많이 다닌 곳이 한 덩어리로 안 뭉침', s.z >= 5 && n >= 3 && s.pins === 9, { z: s.z, n, pins: s.pins }); ok('먼 여행: 화면 밖 여행이 있다고 알림', /다른 지역 1곳/.test(await p.innerText('.at-more'))); await shot(p, '17-far');
  await p.click('.at-more'); await p.waitForTimeout(1200); s = await S(p); ok('먼 여행: 누르면 모두 보이고 단추는 사라짐', s.z < 5 && await p.$eval('.at-more', e => e.hidden && !e.offsetHeight) && !errs.length, { z: s.z, errs }); await c.close(); });
await test('0개', async () => { const { c, p, errs } = await open({ rec: [], alb: [] }, { raw: 1 }); await p.waitForTimeout(2000); await shot(p, '09-zero'); ok('0개: 처음 쓰는 사람 화면 그대로', /첫 기록 시작하기/.test(await p.innerText('body')) && !(await p.$('.at-yr')) && !errs.length, errs); await c.close(); });
await test('1개', async () => { const { c, p, errs } = await open(one(), { w: 360, h: 640, insets: 1 }); const s = await S(p); await shot(p, '10-one-small'); const r = await p.evaluate(() => { const a = document.querySelector('.at-cd small').getBoundingClientRect(), f = document.querySelector('.mh-fab').getBoundingClientRect(), h = document.querySelector('.mh-sheet').getBoundingClientRect(); return { bottom: a.bottom, max: innerHeight - 48, fab: f.bottom, sheet: h.top }; });
  ok('1개: 카드 하나·핀 하나, 더 못 가는 해', s.cards.length === 1 && s.pins === 1 && await p.$$eval('.at-yr .st:disabled', e => e.length) === 2, s); ok('1개: 작은 휴대폰에서도 카드 글이 아래 단추 줄에 안 깔리고 기록하기는 판 위', r.bottom <= r.max && r.fab <= r.sheet, r); { const q = await p.evaluate(() => [document.querySelector('.at-pin .ph').getBoundingClientRect().top, document.querySelector('.at-yr').getBoundingClientRect().bottom]); ok('1개: 핀이 해 고르기 밑에 가리지 않음', q[0] >= q[1], q); } ok('1개: 오류 없음', !errs.length, errs); await c.close(); });
await test('기록 중', async () => { const D = many(), t = Date.now(); D.rec.push(R('walk_now1', 'daily', '동네 산책', 37.55, 126.99, t - 40 * 3e5, 0, { n: 40 })); const { c, p, errs } = await open(D, { live: 'walk_now1', insets: 1 }); const s = await S(p); await shot(p, '11-live');
  ok('기록 중: 빨간 이어서 줄이 보이고 새 기록하기는 없음', await p.$eval('.mh-go.live', e => e.offsetHeight > 0 && /walk=1/.test(e.href)) && !(await p.$('.mh-fab')) && s.cards[0] === 'walk_now1' && /기록 중/.test(await p.innerText('.at-cd')), s);
  const r = await p.evaluate(() => [document.querySelector('.at-cd small').getBoundingClientRect().bottom, innerHeight - 48]); ok('기록 중: 카드도 다 보임', r[0] <= r[1], r); ok('기록 중: 지도에 빨간 길', await p.$$eval('path[stroke="#E5383B"]', e => e.length) === 1 && !errs.length, errs); await c.close(); });
await test('늦은 위치', async () => { const { c, p, errs } = await open(many()); await mon(p, '8월'); await settle(p); const a = await S(p); await c.grantPermissions(['geolocation']); await c.setGeolocation({ latitude: 37.4, longitude: 126.7 }); await p.waitForSelector('.c-me', { state: 'attached', timeout: 80000 }); await p.waitForTimeout(1500); let s = await S(p);
  ok('늦은 위치: 달을 고른 뒤 온 위치에 지도를 안 옮김', s.z === a.z && Math.abs(s.c.lat - a.c.lat) < .01 && Math.abs(s.c.lng - a.c.lng) < .01 && s.st.m === 8 && !errs.length, { a: [a.c, a.z], s: [s.c, s.z], errs }); await c.close(); });
await test('섞인 여행', async () => { const D = { rec: [R('mx1', 'travel', '섞인 여행 1일차', 37.5, 127, K(2026, 3, 7), 0), R('mx2', 'travel', '섞인 여행 2일차', 35.1, 129, K(2026, 3, 8), [[35.1, 129, 1]], { note: '사진으로 거꾸로 만든 기록이에요' })], alb: [['album_mx', '섞인 여행', ['mx1', 'mx2']]] };
  const { c, p, errs } = await open(D); const q = await p.evaluate(() => { const o = []; document.querySelector('.mh-map')._m().eachLayer(l => { if (l.getElement && l.getLatLng && (l.getElement() || {}).classList && l.getElement().classList.contains('at-pin')) o.push([l.getLatLng().lat, l.getLatLng().lng]); }); return o; }); ok('섞인 여행: 짐작 자리로 만든 날엔 핀을 안 찍고 실제 길에', q.length === 1 && q[0][0] > 37 && !errs.length, { q, errs }); await c.close(); });
await test('작은 화면 기록 중', async () => { const D = many(), t = Date.now(); D.rec.push(R('walk_now1', 'daily', '동네 산책', 37.55, 126.99, t - 40 * 3e5, 0, { n: 40 })); const { c, p, errs } = await open(D, { live: 'walk_now1', w: 360, h: 640, insets: 1 }); await shot(p, '18-live-small');
  const r = await p.evaluate(() => [document.querySelector('.at-cd small').getBoundingClientRect().bottom, innerHeight - 48]); ok('작은 화면 기록 중: 카드 글이 아래 단추 줄에 안 깔림', r[0] <= r[1] && !errs.length, { r, errs }); await c.close(); });
await test('작은 화면 여행 중', async () => { const { c, p, errs } = await open(many(), { w: 360, h: 640, insets: 1 }); const d = new Date(Date.now() - 864e5 + 9 * 36e5).toISOString().slice(0, 10);
  await p.evaluate(d => { localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pl_t', name: '시험 여행', start: d, nd: 4, it: [0, 1, 2].map(k => ({ id: 'a' + k, d: k, n: '속초해변', lat: 38.19, lng: 128.6 })), at: Date.now() }])); }, d); await p.reload(); await settle(p); await shot(p, '19-trip-small');
  const r = await p.evaluate(() => [document.querySelector('.at-cd small').getBoundingClientRect().bottom, innerHeight - 48, document.querySelector('.mh-peek').innerText.slice(0, 60)]); ok('작은 화면 여행 중: 카드 글이 아래 단추 줄에 안 깔림', /시험 여행/.test(r[2]) && r[0] <= r[1] && !errs.length, { r, errs }); await c.close(); });
await test('움직임', async () => { const { c, p, errs } = await open(many(), { still: 1 }); await mon(p, '8월'); await p.waitForTimeout(500); const s = await S(p); ok('움직임 줄이기: 날아가지 않고 바로 옮김', Math.abs(s.c.lat - 35.0) < .5 && !errs.length, { s, errs });
  await p.focus('.at-tabs button'); const n = await p.$$eval('.at-pin', e => e.every(x => x.getAttribute('aria-label') && x.tabIndex === 0)); ok('접근성: 핀마다 이름 · 자판으로 갈 수 있음', n); const t = await p.$$eval('.at-tabs button,.at-mo button,.at-yr button', e => e.map(x => x.getBoundingClientRect()).filter(r => r.height < 40 || r.width < 40).length); ok('접근성: 누르는 칸 40px 넘음', t === 0, t); await c.close(); });
await test('오프라인', async () => { const { c, p, errs } = await open(many()); await c.setOffline(true); await p.waitForTimeout(400); const on = await p.innerText('.at-off'); await mon(p, '5월'); await p.waitForTimeout(1500); const s = await S(p); await shot(p, '12-offline'); await c.setOffline(false); await p.waitForTimeout(300); ok('오프라인: 지도 그림이 없다고 알리고 핀·카드는 그대로, 다시 이어지면 사라짐', /지도 그림/.test(on) && s.pins === 3 && !(await p.$('.at-off')) && !errs.length, { on, s, errs }); await c.close(); });
await test('설정', async () => { const { c, p, errs } = await open(many(), { style: null, raw: 1 }); await p.waitForTimeout(1800); ok('설정: 고르지 않으면 첫 화면은 예전 그대로(내 MPD)', !(await p.$('.at-yr')) && !!(await p.$('.mm-stack'))); await shot(p, '13-before');
  await p.goto(BASE + '?home=atlas'); await settle(p); ok('설정: ?home=atlas는 설정을 안 바꾸고 보기만', await p.evaluate(() => localStorage.getItem('homeStyle')) == null || !/atlas/.test(await p.evaluate(() => localStorage.getItem('homeStyle'))));
  const before = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(track|trackName|walk|albums|homeStyle)/.test(k)) o[k] = localStorage.getItem(k); } return JSON.stringify(o); }); await tab(p, '산행'); await mon(p, '5월'); await p.waitForTimeout(1500);
  ok('설정: 둘러봐도 기록·설정 자료는 안 바뀜', before === await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(track|trackName|walk|albums|homeStyle)/.test(k)) o[k] = localStorage.getItem(k); } return JSON.stringify(o); }));
  await p.evaluate(() => scrollTo(0, 9999)); await p.waitForTimeout(400); await shot(p, '14-up'); await p.click('text=첫 화면 모양 바꾸기'); await p.waitForTimeout(300); await shot(p, '15-pick'); ok('설정: 고르는 창에 추억 지도', /추억 지도/.test(await p.innerText('.hs-row')));
  await p.click('.hs-op:has-text("지도로 보기")'); await p.waitForTimeout(700); await settle(p); ok('설정: 고르면 첫 화면이 추억 지도', new URL(p.url()).search === '' && !!(await p.$('.at-yr')));
  await p.evaluate(() => scrollTo(0, 9999)); await p.click('text=첫 화면 모양 바꾸기'); await p.click('.hs-op:has-text("기본")'); await p.waitForTimeout(2200); ok('설정: 다시 내 MPD로 돌아감', !(await p.$('.at-yr')) && !!(await p.$('.mm-stack')) && !errs.length, errs); await c.close(); });
await test('예전 지도', async () => { const { c, p, errs } = await open(many(), { style: 'map', raw: 1, geo: [37.4, 126.7] }); await p.waitForSelector('.c-st'); await p.waitForTimeout(1500); await shot(p, '16-oldmap'); ok('예전 지도 첫 화면: 파란 점 · 최근 이야기 · 기록하기 자리 그대로', !!(await p.$('.c-me')) && !(await p.$('.at-yr')) && await p.$eval('.mh-fab', f => f.getBoundingClientRect().bottom < document.querySelector('.mh-sheet').getBoundingClientRect().top) && !errs.length, errs); await c.close(); });
await test('많음', async () => { const rec = [], T = K(2026, 1, 1); for (let i = 0; i < 300; i++) rec.push(R('m' + i, 'daily', `나들이 ${i}`, 34.5 + (i * 37 % 100) / 30, 126.6 + (i * 53 % 100) / 40, T + i * 864e5, 0)); const { c, p, errs } = await open({ rec, alb: [] }); const t = Date.now(); await tab(p, '일상'); await p.waitForFunction(() => document.querySelectorAll('.at-cd').length === 300); const ms = Date.now() - t; await settle(p); const s = await S(p); ok('많음: 한 해 300번이어도 바로 바뀜', ms < 1500 && s.pins === 300 && !errs.length, { ms, pins: s.pins, errs }); await c.close(); });
await b.close(); srv.close(); console.log(bad ? `❌ ${bad}개 안 됨` : '✅ 추억 지도 시험 모두 통과'); process.exit(bad ? 1 : 0);
