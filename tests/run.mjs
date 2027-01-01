// MPD 자동 시험 — GitHub에 올릴 때마다 저절로 돌아요(.github/workflows/test.yml).
// 컴퓨터에서 돌리기: cd tests && npm i && npx playwright install chromium && npm test
// 시험은 있었던 사고(docs/기능결정.md)를 막는 것부터: 화면이 오류 없이 열리는지 · 지운 것이 되살아나지 않는지 · 앱이 계획을 저절로 바꾸지 않는지
// 바깥 서버(Firestore·지도·카카오 등)는 모두 막고, Leaflet은 tests/node_modules 것을, MQTT·카카오는 가짜를 씀
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import './nomq.mjs';
import { chromium } from 'playwright';
import { albumTest } from './album.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LEAF = path.join(ROOT, 'tests/node_modules/leaflet/dist');
const EXPOSE = ['farUndo', 'phFarOf', 'dayHeal', 'albumInfo', 'mixJump', 'mixOf', 'ptMake', 'kindSheet', 'editMD','FACE', 'faceOf', 'faceFix', 'faceOn', 'lostYear', 'lostNm', 'lostList', 'lostLine', 'lostOpen', 'lostItems', 'rcvPickTrip', 'vidKeep', 'albumSplitOpen', 'tripAuto', 'tripAutoList', 'albumsLoad', 'mixWho','mixEdge', 'mixFind', 'mixDo', 'mixUndoDo', 'mixSheet', 'mixDoTo', 'mixDests', 'mixAway', 'mixAwayHit','fullTester', 'fullVis', 'recapLab', 'recapRng', 'recapAllN', 'fullCfg', 'fullOwn', 'fullAi', 'fullBuy', 'fullBookAi', 'fullSheet', 'oldGroups', 'oldSort', 'meTooCard', 'meTooHref', 'phElsewhere', 'isOld', 'oldInfo', 'oldFind', 'oldMake', 'oldBack', 'oldUndated', 'updErrNote', 'updFail', 'cvShow', 'dayDelDo', 'dayDelUndo', 'dayDelClean', 'dayGoneList', 'recDelAsk', 'recWipe', 'guestDropRun', 'isVid', 'PHR', 'coverAutoGet', 'coverVals', 'coverId', 'coverPrep', 'sumPath', 'sumHome', 'geoGet', 'geoCC', 'regAt', 'REG_CC', 'ccKo', 'whereName', 'sumPick', 'tsOutdoor', 'lightWire', 'fillRefit', 'planFindSheet', 'gsGoneDo', 'diagData', 'tsMoveApply', 'guestSig', 'gLocLang', 'gDirUrl', 'planGo', 'planLegGo', 'naverOpen', 'planNoGTr', 'planAct', 'planActSeen', 'planActMiss', 'recNameAt', 'stayPlanTick', 'stayPlanFind', 'photoPlanAdd', 'photoWhere', 'fileOpen', 'gfDay', 'gDetDay', 'gCapDay', 'G_CAP_TILL', 'failSheet', 'acctDel', 'cloudVids', 'locOk', 'acctDelSheet', 'playMoveSheet', 'backupWrite', 'planPrepSheet', 'planDocSheet', 'planDocRows', 'planKml', 'planKmlSheet', 'planMakeSheet', 'planGuideSheet', 'planPrepList', 'GV', 'vidLive', 'uiNewCheck', 'bigNear', 'areaName', 'phStayed', 'cityShort', 'regionOf', 'cityKey', 'tsOwnName', 'tsCardMemo', 'momentPick', 'aiPickFor', 'recUpdate', 'updResume', 'sdPairs', 'sdDo', 'sdUndo', 'koHzWrap', 'planWhoTxt', 'planMeMark', 'planBookApply', 'planStayDups', 'PG', 'gShareQuery', 'gKind', 'gDay', 'planPkg', 'planAutoVisit', 'wishInPlan', 'planDayWin', 'planVisitScan', 'planSeenK', 'gPrice', 'pdocSync', 'planMoveUnit', 'planDaySum', 'wishAll', 'wishBack', 'wishPasteNames', 'wishAdd', 'wishShareNames', 'wishSrcOf', 'phMoving', 'vidAuto', 'phAutoDay', 'phGoneTsAdd', 'gvVidUp', 'gvVidUrl', 'vidShrink', 'recapAi', 'revPick', 'askCfg', 'askOpen', 'askReady', 'planAgencyOf', 'planTextStart', 'planBasicParse', 'planImportSheet', 'recvSus', 'galTime', 'tsFixFind', 'tsFixUndo', 'carLike', 'bindFind', 'bindMake', 'bindUndo', 'recDaysSet', 'recapSel', 'recapPlan', 'recapOpen', 'photoBook', 'toast', 'phStarSet', 'phGoneTsOf', 'phBest', 'phPrep', 'phFeat', 'tsFixLine', 'phPickList', 'kanaKo', 'jaRead', 'stayKo', 'famKr', 'postRevName', 'backupSave', 'heroFit', 'phEdge', 'phEdgeMake', 'phPreUndo', 'satWire', 'jsAll', 'jsSugs', 'pastTrips', 'albumHeal', 'tsGet', 'tsLoad', 'albumJoin', 'albumJoinUndo', 'joinCands', 'filmAutoSec', 'pfOpen', 'albSugs', 'sugAll', 'tripScanRun', 'pfAlb', 'albumSplitUndo', 'tripFind', 'albumsMergeIn', 'tsLegKind', 'updNote', 'ptSimplify', 'lsRoom', 'trackModesCalc', 'ls', 'lsUse', 'tripGeoThin', 'pfRead', 'pfFind', 'tripHome', 'planNameNear', 'famPick', 'tsDayData', 'tsTidy', 'addPhotos', 'phDedupe', 'tsSame', 'tripPhotoPick', 'photoDayOf', 'photoAddFiles', 'cloudSync', 'recSig', 'recPack', 'planOwnNear', 'planOwnHero', 'planRealDay', 'planDayOfTs', 'planSeenT', 'planDone', 'tripLocEnd', 'photoReplace', 'photoPlace', 'modeGrid', 'crewGet', 'photoLive', 'icoSvg', 'mateAdd', 'mateList', 'mateDel', 'mateBig', 'origFind', 'origGet', 'origCfg', 'sealRaw', 'openRaw', 'albumDayN', 'dayNameFix', 'albumPlan', 'spotMarkers', 'nmDeclutter', 'gapFill', 'gapUndo', 'trackGaps', 'hzKind', 'planRealSegs', 'tripAutoEnsure', 'albumRoll', 'planPast', 'mapHzArgs', 'destFx', 'cardDistStats', 'trackStats', 'recApply', 'permSheet', 'koNameInfo', 'koPlaceCC', 'koHanjaLoad', 'expWho', 'planAskName', 'permOf', 'permIsV', 'trSet', 'planPhotos', 'filmTripRange', 'filmInset', 'filmAutoStyle', 'photoPut', 'photoDel', 'photoList', 'planSave', 'planDel', 'planAll', 'planMerge', 'errSheet', 'trackAdd', 'trackLoad', 'trackModes', 'flyFlags', 'planCopy', 'planPack', 'planUnpack', 'backupMake', 'backupLoad', 'goneMark', 'recMerge', 'trRoom', 'autoFix', 'autoSt', 'expCalc', 'expGuess', 'decoSync', 'planHeroAll', 'planHeroTake', 'tripMeSync', 'trLocOne', 'trLoginNeed', 'permIsV0', 'ptMake', 'ptJobResume', 'ptOpen', 'ptWallTs', 'ptRoute', 'cRecordSheet', 'filmSplitSel', 'filmSplitAt', 'filmDirector', 'filmPhotoPlace', 'filmAt', 'FILM_STYLES', 'filmAiHero', 'vtGet', 'koHanjaWire', 'filmPath', 'filmCoverG', 'stepDayFeed', 'guestLink', 'guestDrop', 'shrinkImage', 'mapTiles', 'showPhoto', 'galleryOffer', 'stepSample', 'stepShake', 'gapAuto', 'photoPtsFill', 'ptFixDays', 'permAskW', 'destSightPts', 'planLegMode', 'planLegInfo', 'planLegAuto', 'planGTrParse', 'planOsmRailFrom', 'planRtGet', 'planTrGet', 'planRtKey', 'gPlaceView', 'gLinkParse', 'gLinkOf', 'gNameClean', 'trGet', 'planWeather', 'planNextIdx', 'wlAll', 'wishCat', 'wlIsList', 'wlNameFromShare', 'wlPasteList', 'wishGoUrl', 'wishInTrip', 'wlColParse', 'wlIsCol', 'coverId', 'coverPrep', 'galSync', 'galSyncLine', 'phGet', 'phSim', 'recvFind', 'recvLine', 'recvInsert', 'recvPlace', 'recvSheet', 'rcvGlow', 'phTimeHow', 'photoSaveBlob', 'exifStamp', 'famExif', 'savePhotos'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/json', '.txt': 'text/plain; charset=utf-8' };

EXPOSE.push('famFromMD', 'famJobRun', 'famOrigServe', 'famTripRead', 'famTripSync', 'setCloud:u=>{cloudUser=u;document.dispatchEvent(new Event("md-cloud"))}');   // 앨범 시험(tests/album.mjs)
// 저장소를 /mapdiary/ 주소로 띄움 (GitHub Pages와 같은 모양)
let HOLD = 0;
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!p.startsWith('/mapdiary/')) { res.writeHead(404); return res.end(); }
  p = p.slice('/mapdiary/'.length) || 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  if (p === 'index.html') {   // 화면 코드는 module이라 함수가 밖에서 안 보여서, 시험이 쓸 함수만 window.__T로 꺼냄(저장소 파일은 그대로)
    const h = fs.readFileSync(f, 'utf8'), i = h.lastIndexOf('</script>');
    const out = h.slice(0, i) + '\n;window.__T={' + EXPOSE.join(',') + '};\n' + h.slice(i);
    if (HOLD) { const j = out.lastIndexOf('<script type="module">'); res.write(out.slice(0, j)); return setTimeout(() => res.end(out.slice(j)), HOLD); }   // 느린 인터넷: 앱 코드 앞까지만 먼저 오고 나머지는 늦게
    return res.end(out);
  }
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/mapdiary/`;

const MQTT_STUB = `window.mqtt={connect(){const h={};const c={connected:false,on(e,f){(h[e]=h[e]||[]).push(f);return c},subscribe(){return c},unsubscribe(){return c},publish(){return c},end(){return c},removeListener(){return c}};return c}};`;
const KAKAO_STUB = `window.Kakao={init(){},isInitialized(){return true},Share:{sendDefault(){},uploadImage(){return Promise.reject(new Error('test'))}}};`;

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function newPage() {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  await ctx.route('**/*', route => {
    const u = route.request().url();
    if (u.startsWith(BASE)) return route.continue();
    if (/leaflet\.min\.js$/.test(u)) return route.fulfill({ path: path.join(LEAF, 'leaflet.js'), contentType: 'text/javascript' });
    if (/leaflet\.min\.css$/.test(u)) return route.fulfill({ path: path.join(LEAF, 'leaflet.css'), contentType: 'text/css' });
    if (/mqtt.*\.js/.test(u)) return route.fulfill({ body: MQTT_STUB, contentType: 'text/javascript' });
    if (/kakao.*\.js/.test(u)) return route.fulfill({ body: KAKAO_STUB, contentType: 'text/javascript' });
    if (/\.css(\?|$)/.test(u)) return route.fulfill({ body: '', contentType: 'text/css' });
    return route.abort();   // 그 밖의 바깥 요청(Firestore·지도 조각·날씨…)은 막음
  });
  // 판 -670: 기본 첫 화면이 내 MPD로 바뀜 — 예전 시험들은 지도 첫 화면을 보고 짰으니 처음 열 때 지도 모양으로 둬요
  //   (기본 첫 화면 자체는 '첫 화면 = 내 MPD' 시험이 __noMapHome을 넣고 봄)
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('homeMyNew') && !localStorage.getItem('__noMapHome')) { localStorage.setItem('homeMyNew', 'true'); localStorage.setItem('homeMapNew', 'true'); if (!localStorage.getItem('homeStyle')) localStorage.setItem('homeStyle', '"map"'); } } catch {} });
  const page = await ctx.newPage();
  // 판 -461: 화면 코드가 맨 앞에서 큰 저장소(IndexedDB)를 먼저 읽고(await) 시작해서, 열린 뒤 __T가 생길 때까지 기다려요
  for (const m of ['goto', 'reload']) { const f = page[m].bind(page); page[m] = async (...a) => { const r = await f(...a); await page.waitForFunction(() => window.__T || !/\/mapdiary\/(index\.html)?(\?|#|$)/.test(location.pathname + location.search.slice(0, 1)), null, { timeout: 8000 }).catch(() => {}); return r; }; }
  page.errs = [];
  page.on('pageerror', e => page.errs.push(String(e && e.message || e)));
  page.ctx = ctx;
  return page;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

let pass = 0, fail = 0;
const fails = [];
async function test(name, fn) {
  if (process.env.ONLY && !(process.env.ONLY_RX ? new RegExp(process.env.ONLY).test(name) : name.includes(process.env.ONLY))) return;   // 하나만 돌리기: ONLY='이름 일부' npm test
  const page = await newPage();
  try { await fn(page); pass++; console.log('✅ ' + name); }
  catch (e) { fail++; fails.push(name); console.log('❌ ' + name + '\n   ' + String(e && e.message || e).split('\n').slice(0, 4).join('\n   ')); }
  finally { await page.ctx.close(); }
}
function ok(v, msg) { if (!v) throw new Error(msg); }
function noErr(page, where) { ok(page.errs.length === 0, `${where}: 화면 오류 ${page.errs.length}개 → ${page.errs.slice(0, 3).join(' | ')}`); }

// 시험용 기록 하나(화담숲 비슷한 짧은 걷기)를 이 브라우저에 넣음
async function seed(page) {
  await page.goto(BASE + '?my=1');
  await page.evaluate(() => {
    const t0 = new Date('2026-11-01T10:00:00+09:00').getTime(), id = 'walk_test0001', tr = [];
    for (let i = 0; i < 60; i++) tr.push([37.40 + i * 0.0002, 127.29 + i * 0.0001, t0 + i * 30000, 100 + i]);
    localStorage.setItem('track:' + id, JSON.stringify(tr));
    localStorage.setItem('trackName:' + id, JSON.stringify('시험 걷기'));
    localStorage.setItem('walkMode:' + id, JSON.stringify('trek'));
    localStorage.setItem('lastMode', JSON.stringify('trek'));
  });
  return 'walk_test0001';
}

// ─── 1. 화면이 오류 없이 열리는지 ───
const SCREENS = ['', '?my=1', '?my=1&t=walk_test0001', '?plan=1', '?walk=1&mode=hike', '?walk=1&mode=trek', '?walk=1&mode=run', '?walk=1&mode=bike', '?find=1', '?map=1'];
for (const s of SCREENS) {
  await test('화면 열림 · ' + (s || '첫 화면'), async page => {
    await seed(page);
    page.errs = [];
    await page.goto(BASE + s);
    await sleep(2500);
    noErr(page, s || '첫 화면');
    const txt = await page.evaluate(() => document.body.innerText.trim().length);
    ok(txt > 10, '화면이 비어 있어요');
  });
}

// ─── 2. 지운 사진은 되살아나지 않음 (2026-11-15 '경고') ───
await test('지운 사진은 다시 넣어도 안 살아남', async page => {
  const t = await seed(page);
  const n = await page.evaluate(async t => {
    const rec = { id: 'ph_test1', t, ts: Date.now(), lat: 37.4, lng: 127.29, blob: new Blob(['x'], { type: 'image/jpeg' }), thumb: new Blob(['x'], { type: 'image/jpeg' }) };
    await __T.photoPut(rec);
    const before = (await __T.photoList(t)).length;
    await __T.photoDel('ph_test1');
    await __T.photoPut(rec);   // 다른 기기·백업에서 같은 사진이 다시 와도
    return [before, (await __T.photoList(t)).length];
  }, t);
  ok(n[0] === 1, '사진이 처음에 안 들어갔어요');
  ok(n[1] === 0, '지운 사진이 되살아났어요');
});

// ─── 3. 지운 계획은 되살아나지 않음 (판 -192) ───
await test('지운 계획은 예전 화면이 저장해도 안 살아남', async page => {
  await seed(page);
  const r = await page.evaluate(() => {
    const p = { id: 'pl_test_a', name: '오사카 1안', start: '2026-12-11', nd: 3, it: [] };
    __T.planSave(JSON.parse(JSON.stringify(p)));
    __T.planDel('pl_test_a');
    __T.planSave(JSON.parse(JSON.stringify(p)));   // 열려 있던 예전 화면이 다시 저장
    return __T.planAll().some(x => x.id === 'pl_test_a');
  });
  ok(!r, '지운 계획이 되살아났어요');
});

await test('다른 기기에서 온 계획 모음에 지운 계획이 있어도 안 살아남', async page => {
  await seed(page);
  const r = await page.evaluate(() => {
    const p = { id: 'pl_test_b', name: '제주 여행', start: '2026-12-20', nd: 2, it: [], u: 1 };
    __T.planSave(JSON.parse(JSON.stringify(p)));
    __T.planDel('pl_test_b');
    __T.planMerge([p], {}, {}, {});
    return __T.planAll().some(x => x.id === 'pl_test_b');
  });
  ok(!r, '지운 계획이 되살아났어요');
});

// ─── 4. 앱이 계획을 저절로 바꾸지 않음 (2026-11-16 '1안·2안 섞임') ───
await test('1안·2안 계획을 열어도 그대로', async page => {
  await seed(page);
  const plans = await page.evaluate(() => {
    const mk = (id, name, n) => ({ id, name, start: '2026-12-11', nd: 3, it: n.map((x, i) => ({ id: id + '_' + i, d: 0, t: '1' + i + ':00', n: x, k: 'spot', lat: 34.66 + i * 0.01, lng: 135.5 + i * 0.01 })) });
    __T.planSave(mk('pl_test_1', '오사카 1안', ['도톤보리', '오사카성']));
    __T.planSave(mk('pl_test_2', '오사카 2안', ['도톤보리', '유니버설 스튜디오', '난바']));
    return JSON.stringify(__T.planAll().filter(p => /^pl_test_/.test(p.id)).map(p => [p.id, p.name, p.it.map(x => x.n)]).sort());
  });
  for (const s of ['', '?plan=1', '?plan=1&p=pl_test_1', '?plan=1&p=pl_test_2']) { await page.goto(BASE + s); await sleep(2500); }
  noErr(page, '계획 화면');
  const after = await page.evaluate(() => JSON.stringify(__T.planAll().filter(p => /^pl_test_/.test(p.id)).map(p => [p.id, p.name, p.it.map(x => x.n)]).sort()));
  ok(after === plans, `계획이 바뀌었어요\n전: ${plans}\n후: ${after}`);
});

// ─── 5. 기록을 보기만 해도 기록이 바뀌지 않음 ───
await test('기록 보기만 하면 길 자료 그대로', async page => {
  const t = await seed(page);
  const before = await page.evaluate(t => localStorage.getItem('track:' + t), t);
  await page.goto(BASE + '?my=1&t=' + t); await sleep(2500);
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const after = await page.evaluate(t => localStorage.getItem('track:' + t), t);
  ok(before === after, '기록의 길 자료가 바뀌었어요');
});

// ─── 6. 오류가 나면 휴대폰에 적어 둠 (판 -293) · 주소의 # 뒤 열쇠·? 뒤 값은 안 적음 ───
await test('오류 기록 · 적고 보여 줌 · 열쇠는 안 적음', async page => {
  await page.goto(BASE + '?my=1&t=walk_secret1#k=SECRETKEY');
  await sleep(1500);
  await page.evaluate(() => { setTimeout(() => { throw new Error('시험 오류 하나'); }, 0); Promise.reject(new Error('시험 약속 오류')); });
  await sleep(500);
  const L = await page.evaluate(() => JSON.parse(localStorage.getItem('errLog') || '[]'));
  ok(L.some(e => e.m.includes('시험 오류 하나')), '오류가 안 적혔어요');
  ok(L.some(e => e.m.includes('시험 약속 오류')), '약속 오류가 안 적혔어요');
  const raw = JSON.stringify(L);
  ok(!raw.includes('SECRETKEY') && !raw.includes('walk_secret1'), '주소 속 열쇠·값이 적혔어요');
  ok(L[0].v && L[0].v !== '?', '판 번호가 안 적혔어요');
  await page.goto(BASE); await sleep(1500);
  page.errs = [];
  await page.evaluate(() => __T.errSheet());
  await sleep(300);
  const txt = await page.evaluate(() => document.body.innerText);
  ok(txt.includes('시험 오류 하나'), '오류 기록 창에 안 보여요');
  noErr(page, '오류 기록 창');
});

// ─── 7. 늦게 온 위치는 시각 자리에 끼움 (판 -259) ───
await test('늦게 온 위치가 출발 쪽으로 되돌아가는 선을 만들지 않음', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(() => {
    const t = 'walk_late01', n = Date.now();
    __T.trackAdd(t, 37.50, 127.00, 5, null, null, null, null, n - 600000);
    __T.trackAdd(t, 37.52, 127.00, 5, null, null, null, null, n - 60000);
    __T.trackAdd(t, 37.51, 127.00, 5, null, null, null, null, n - 300000);   // 화면이 꺼진 동안 모였다 늦게 온 점
    return __T.trackLoad(t).map(q => [q[0], q[2]]);
  });
  ok(r.length === 3, '점 3개가 아니에요: ' + r.length);
  ok(r[0][0] === 37.5 && r[1][0] === 37.51 && r[2][0] === 37.52, '시각 순서가 아니에요: ' + JSON.stringify(r));
  ok(r[0][1] < r[1][1] && r[1][1] < r[2][1], '시각이 거꾸로예요');
});

// ─── 8. 차 기록에 GPS 튐이 있어도 비행으로 안 셈 (판 -258) ───
await test('GPS 한 번 튐은 비행이 아님 · 김포→제주는 비행', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(() => {
    const car = __T.flyFlags([500, 3000, 500], [30, 20, 30]);   // 3km를 20초에 (GPS 튐)
    const jump = __T.flyFlags([450000], [3600]);               // 끊겼다가 450km를 1시간
    return { car: car.some(Boolean), jump: jump[0] };
  });
  ok(!r.car, 'GPS 튐을 비행으로 셌어요');
  ok(r.jump, '김포→제주 같은 큰 건너뜀을 비행으로 못 셌어요');
});

// ─── 9. 계획 복사(1안·2안)는 원래 계획을 안 건드림 (판 -210) ───
await test('계획 복사는 새 번호 · 원래 계획 그대로', async page => {
  await page.goto(BASE + '?plan=1'); await sleep(800);
  const r = await page.evaluate(() => {
    const p = { id: 'pl_cp_a', name: '부산 여행', start: '2026-12-01', nd: 2, it: [{ id: 'x1', d: 0, t: '10:00', n: '해운대', k: 'spot', lat: 35.16, lng: 129.16, ok: 1 }], room: { code: 'tabc' } };
    __T.planSave(p);
    const before = JSON.stringify(__T.planAll().find(x => x.id === 'pl_cp_a'));
    const c = __T.planCopy(__T.planAll().find(x => x.id === 'pl_cp_a'), '부산 여행 2안');
    const after = JSON.stringify(__T.planAll().find(x => x.id === 'pl_cp_a'));
    return { same: before === after, cid: c.id, cn: c.name, cit: c.it[0].id, ok: c.it[0].ok, room: c.room, n: __T.planAll().length };
  });
  ok(r.same, '복사하면서 원래 계획이 바뀌었어요');
  ok(r.cid !== 'pl_cp_a' && r.cit !== 'x1', '복사본이 같은 번호를 써요');
  ok(!r.ok && !r.room, '다녀옴 표시나 여행 방이 복사본에 따라왔어요');
  ok(r.n === 2, '계획이 2개가 아니에요: ' + r.n);
});

// ─── 10. 계획 링크로 보내고 받으면 일정이 그대로 ───
await test('계획 링크 묶기·풀기 하면 일정이 그대로', async page => {
  await page.goto(BASE + '?plan=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const p = { id: 'pl_pk', name: '오사카 1안', start: '2026-12-11', nd: 3, it: [
      { id: 'a', d: 0, t: '10:35', n: '인천공항', k: 'fly', m: '출발', lat: 37.46, lng: 126.44 },
      { id: 'b', d: 1, t: '18:00', n: '도톤보리', k: 'spot', m: '', lat: 34.6687, lng: 135.5013 },
      { id: 'c', d: 2, t: '', n: '숙소', k: 'stay', m: '', lat: null, lng: null }] };
    const q = await __T.planUnpack(await __T.planPack(p));
    return { name: q.name, start: q.start, nd: q.nd, it: q.it.map(x => [x.d, x.t, x.n, x.k, x.lat]) };
  });
  ok(r.name === '오사카 1안' && r.start === '2026-12-11' && r.nd === 3, '이름·날짜가 달라졌어요: ' + JSON.stringify(r));
  ok(JSON.stringify(r.it) === JSON.stringify([[0, '10:35', '인천공항', 'fly', 37.46], [1, '18:00', '도톤보리', 'spot', 34.6687], [2, '', '숙소', 'stay', null]]), '일정이 달라졌어요: ' + JSON.stringify(r.it));
});

// ─── 10b. 구글 테이크아웃 사진으로 만든 여행(tools/takeout2mpd, 산티아고 순례길) ───
// fixtures/takeout_sample.json = 그 도구가 가짜 테이크아웃(3일 · 사진 18장, 위치 없는 사진 3장 · 같은 사진 두 폴더)으로 만든 백업
await test('테이크아웃 사진 여행: 백업으로 들어가고 · 여행 화면 열림 · 지운 날은 안 살아남', async page => {
  await seed(page);
  // backupLoad는 끝에 화면을 다시 불러와서(location.reload), 불러오기마다 다시 열린 뒤 확인해요
  const load = async () => { await page.evaluate(async () => {
    const d = await (await fetch('tests/fixtures/takeout_sample.json')).json();
    window.__bkOld = 1; __T.backupLoad(new File([JSON.stringify(d)], 'b.json', { type: 'application/json' })); }).catch(e => { if (!/destroyed|navigat/i.test(String(e))) throw e; });
    await page.waitForFunction(() => window.__T && !window.__bkOld, null, { timeout: 30000 }); await sleep(800); };
  const al = await page.evaluate(async () => JSON.parse((await (await fetch('tests/fixtures/takeout_sample.json')).json()).ls.albums)[0]);
  await load();
  const r = await page.evaluate(async al => {
    const days = al.days.map(id => ({ id, tr: __T.trackLoad(id).length, a: JSON.parse(localStorage.getItem('walkAlbum:' + id) || 'null') }));
    const ph = []; for (const id of al.days) ph.push((await __T.photoList(id)).length);
    const noLoc = (await __T.photoList(al.days[0])).filter(p => p.lat == null).length;
    return { days, ph, noLoc, inAlbums: (JSON.parse(localStorage.getItem('albums') || '[]').find(a => a.id === al.id) || {}).days };
  }, al);
  ok(r.days.length === 3 && r.days.every(x => x.tr > 10 && x.a === al.id), '하루 기록 3개가 여행에 묶여 길이 있어야 해요: ' + JSON.stringify(r.days));
  ok((r.inAlbums || []).length === 3, '여행 묶음에 3일이 있어야 해요: ' + r.inAlbums);
  ok(r.ph.join() === '6,6,6', '날마다 사진 6장(같은 사진 두 폴더는 한 번만)이어야 해요: ' + r.ph);
  ok(r.noLoc === 0, '위치 없는 사진도 길 위 자리에 놓여야 해요');
  page.errs = [];
  await page.goto(BASE + '?my=1&t=' + al.id); await sleep(2500);
  noErr(page, '여행 결과 화면');
  ok(await page.evaluate(() => document.querySelectorAll('.ts-dl').length) === 3, '여행 결과 화면에 날 머리 셋(판 -424 이어 읽기)');
  await page.goto(BASE + '?my=1&t=' + al.id + '&full=1'); await sleep(2500);
  noErr(page, '여행 화면');
  ok(/산티아고 순례길/.test(await page.innerText('body')), '여행 화면에 이름이 보여야 해요');
  // 판 -337: 여행 화면 아래 '날마다'(1일·2일·3일), 내 MPD 목록에서는 하루치가 여행 한 장으로 접힘
  { const b = await page.innerText('body'); ok(/날마다/.test(b) && /(^|\n)3일(\n|$)/.test(b), '여행 화면에 날마다 목록(1일~3일)이 있어야 해요'); }
  await page.goto(BASE + '?my=1'); await sleep(2500);
  await page.evaluate(() => [...document.querySelectorAll('.n-seg button')].find(b => b.textContent === '여행').click()); await sleep(800);   // 판 -420 여행 칸
  { const b = await page.innerText('body'); ok(/산티아고 순례길/.test(b) && !/산티아고 순례길 \d+일차/.test(b), '목록에는 여행 한 장만, 하루치(n일차)는 안 보여야 해요: ' + b.slice(0, 400).replace(/\n/g, ' / ')); }
  // 판 -334 현지 시간: 1일차 첫 사진은 UTC 06:00 = 마드리드 오전 8:00(시험 브라우저는 서울 시간이라 예전엔 오후 3:00으로 보였음)
  await page.goto(BASE + '?my=1&t=' + al.days[0]); await sleep(2000);
  { const b = await page.innerText('body'); ok(/오전 8:00 ~ .* 현지 시간/.test(b), '1일차가 스페인 현지 시간(오전 8:00 ~ … 현지 시간)으로 보여야 해요: ' + (b.match(/.{0,20}현지 시간|오[전후] \d+:\d\d ~ [^\n]*/) || [''])[0]); }
  noErr(page, '하루 기록 화면');
  // 판 -338: 사진 동그라미는 absolute여야 찍은 자리에 놓여요(relative면 앞 동그라미만큼 아래로 밀림)
  { const pos = await page.evaluate(() => { const p = document.querySelector('.leaflet-marker-icon.ph-pin'); return p ? getComputedStyle(p).position : 'none'; });
    ok(pos === 'absolute', '지도 사진 동그라미 position이 absolute여야 해요: ' + pos); }
  // 2일차를 지우고 같은 파일을 또 불러옴 → 2일차가 되살아나면 안 됨, 1일차 사진이 두 번 들어가도 안 됨
  await page.evaluate(async al => { localStorage.removeItem('track:' + al.days[1]); __T.goneMark([al.days[1]]); for (const p of await __T.photoList(al.days[1])) await __T.photoDel(p.id); }, al);
  await load();
  const q = await page.evaluate(async al => ({ back: localStorage.getItem('track:' + al.days[1]), ph2: (await __T.photoList(al.days[1])).length, ph1: (await __T.photoList(al.days[0])).length }), al);
  ok(q.back == null, '지운 2일차가 백업에서 되살아났어요');
  ok(q.ph1 === 6, '같은 파일을 두 번 불러와 사진이 겹쳤어요: ' + q.ph1);
  ok(q.ph2 === 0, '지운 2일차 사진이 되살아났어요: ' + q.ph2);
});

// 판 -340: 사진으로 지난 여행 만들기 — 사진 시각·위치 → 날마다 기록 + 여행 한 장, 다시 해도 안 겹치고, 지운 날은 안 살아남
await test('사진으로 지난 여행 만들기', async page => {
  await page.goto(BASE + '?my=1'); await sleep(1500);
  page.errs = [];
  // 내 MPD 맨 아래 줄 → 창
  // 판 -347: '+ 기록하기' 창 안 '지난 날 기록하기'
  await page.evaluate(() => __T.cRecordSheet()); await sleep(300);
  await page.click('button:has-text("지난 날 기록하기")'); await sleep(400);
  ok(await page.isVisible('[aria-label="지난 날 기록하기"] >> text=사진 고르기'), '기록하기 → 지난 날 사진으로 기록하기 창이 떠야 해요');
  await page.evaluate(() => document.querySelector('.sheet-bg')?.remove());
  // 판 -348: 예전 앱(MD_NATIVE인데 사진첩 찾기 없음)은 고르기 대신 새 앱 안내
  ok(await page.evaluate(async () => { window.MD_NATIVE = 1; __T.ptOpen(); await new Promise(r => setTimeout(r, 200)); const t = document.querySelector('.sheet-bg').innerText; document.querySelector('.sheet-bg').remove(); delete window.MD_NATIVE; return /새 앱이 필요해요/.test(t) && !/사진 고르기/.test(t); }), '예전 앱에선 새 앱 안내가 나와야 해요');
  const mk = () => page.evaluate(async () => {
    const jpg = async c => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const g = cv.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 64, 48); return new File([await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.8))], 'x.jpg', { type: 'image/jpeg' }); };
    const P = (n, d, h, m, lat, lng, c) => ({ name: n, wall: [2018, 10, d, h, m, 0], off: '+02:00', lat, lng, c });
    const raw = [P('a1.jpg', 5, 8, 0, 42.60, -5.57, '#a00'), P('a2.jpg', 5, 10, 0, 42.58, -5.62, '#0a0'), P('a3.jpg', 5, 11, 0, null, null, '#00a'), P('a4.jpg', 5, 13, 0, 42.55, -5.70, '#aa0'),
      P('b1.jpg', 6, 8, 30, 42.50, -5.80, '#0aa'), P('b2.jpg', 6, 12, 0, 42.47, -5.88, '#a0a'), P('a1.jpg', 5, 8, 0, 42.60, -5.57, '#a00')];   // 마지막은 같은 사진 한 번 더
    const items = []; for (const x of raw) items.push({ ...x, f: await jpg(x.c) });
    return await __T.ptMake(items, '시험 여행', null);
  });
  const r = await mk();
  ok(!r.err && r.n === 2 && r.days === 2 && r.ph === 6, '이틀·사진 6장(같은 사진은 한 번)이 만들어져야 해요: ' + JSON.stringify(r));
  const q = await page.evaluate(async al => { const a = JSON.parse(localStorage.getItem('albums')).find(x => x.id === al);
    const d = []; for (const id of a.days) { const ph = await __T.photoList(id); d.push({ id, tr: __T.trackLoad(id).length, ph: ph.length, noLoc: ph.filter(p => p.lat == null).length, tz: JSON.parse(localStorage.getItem('walkTz:' + id)), al: JSON.parse(localStorage.getItem('walkAlbum:' + id)), nm: JSON.parse(localStorage.getItem('trackName:' + id)) }); }
    const t0 = __T.trackLoad(a.days[0])[0][2]; return { name: a.name, d, t0 }; }, r.al);
  ok(q.name === '시험 여행' && q.d.length === 2, '여행 한 장에 이틀이 묶여야 해요: ' + JSON.stringify(q));
  ok(q.d.every(x => x.tr >= 2 && x.al === r.al && x.tz && x.noLoc === 0), '날마다 길·여행·시간대가 있고 위치 없는 사진도 길 위에 놓여야 해요: ' + JSON.stringify(q.d));
  ok(q.d[0].ph === 4 && q.d[1].ph === 2 && /시험 여행 1일차/.test(q.d[0].nm), '1일차 사진 4장·2일차 2장: ' + JSON.stringify(q.d));
  ok(q.t0 === Date.UTC(2018, 9, 5, 6, 0, 0), '사진 속 시차(+02:00)로 진짜 시각을 셈해야 해요: ' + new Date(q.t0).toISOString());
  ok(await page.evaluate(() => __T.ptWallTs([2018, 10, 5, 8, 0, 0], 'Europe/Madrid') === Date.UTC(2018, 9, 5, 6, 0, 0)), '마드리드 벽시계 8:00 = UTC 6:00');
  // 판 -672 (충주 국수 사진이 가는 길 한가운데에): 위치 없는 사진(a3 11:00)은 길 위 그 시각 자리가 아니라 가장 가까운 시각 사진(a2 10:00) 자리에, 짐작 표시와 함께
  const nl = await page.evaluate(async id => { const p = (await __T.photoList(id)).find(x => x.ts === Date.UTC(2018, 9, 5, 9, 0, 0)); return p && { lat: p.lat, lng: p.lng, gs: p.gs }; }, q.d[0].id);
  ok(nl && Math.abs(nl.lat - 42.58) < 1e-4 && Math.abs(nl.lng + 5.62) < 1e-4 && nl.gs === 1, '위치 없는 사진은 가장 가까운 시각 사진 자리에 짐작 표시로: ' + JSON.stringify(nl));
  // 예전 판이 길 한가운데 짐작 표시 없이 놓은 사진도 photoReplace가 바로잡아요(진짜 위치 사진은 그대로)
  const fx = await page.evaluate(async id => { const L = await __T.photoList(id), p = L.find(x => x.ts === Date.UTC(2018, 9, 5, 9, 0, 0)), tr = __T.trackLoad(id);
    let a = tr[0]; for (const q of tr) if (q[2] <= p.ts) a = q; let b = tr.find(q => q[2] > p.ts) || a; const r = (p.ts - a[2]) / ((b[2] - a[2]) || 1);
    const mid = [+(a[0] + (b[0] - a[0]) * r).toFixed(6), +(a[1] + (b[1] - a[1]) * r).toFixed(6)];
    const c = { ...p, lat: mid[0], lng: mid[1] }; delete c.gs; await __T.photoPut(c);
    await __T.photoReplace(id); const L2 = await __T.photoList(id), n = L2.find(x => x.id === p.id), real = L2.filter(x => x.id !== p.id).every(x => !x.gs && L.find(o => o.id === x.id).lat === x.lat);
    return { lat: n.lat, lng: n.lng, gs: n.gs, real }; }, q.d[0].id);
  ok(Math.abs(fx.lat - 42.58) < 1e-4 && fx.gs === 1 && fx.real, '예전에 길 한가운데 놓인 위치 없는 사진도 가까운 시각 사진 자리로: ' + JSON.stringify(fx));
  // 다시 해도 겹치지 않아요
  const r2 = await mk();
  ok(r2.al === r.al && r2.days === 0 && r2.old === 2, '두 번째는 새 기록 없이 있던 날로: ' + JSON.stringify(r2));
  ok(await page.evaluate(async al => { const a = JSON.parse(localStorage.getItem('albums')).find(x => x.id === al); return (await __T.photoList(a.days[0])).length; }, r.al) === 4, '다시 해도 사진이 겹치면 안 돼요');
  // 2일차를 지우고 또 하면 되살아나면 안 돼요
  const d2 = q.d[1].id;
  await page.evaluate(async id => { localStorage.removeItem('track:' + id); __T.goneMark([id]); for (const p of await __T.photoList(id)) await __T.photoDel(p.id); }, d2);
  await mk();
  ok(await page.evaluate(async id => localStorage.getItem('track:' + id) == null && (await __T.photoList(id)).length === 0, d2), '지운 2일차가 되살아났어요');
  // 판 -342: 비행기(인천→마드리드)는 길 찾기를 묻지 않고 곧은 줄
  ok(await page.evaluate(async () => { const st = {}; const r = await __T.ptRoute({ lat: 37.46, lng: 126.44, ts: 0 }, { lat: 40.47, lng: -3.57, ts: 13 * 3600000 }, st); return r === null && !st.off; }), '비행기 구간은 길 찾기 없이 곧은 줄이어야 해요');
  // 판 -346: 같은 이름으로 나눠 넣으면 한 여행에 이어 붙고, 같은 날이면 길을 다시 그려요
  const r4 = await page.evaluate(async () => {
    const jpg = async () => { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; return new File([await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.8))], 'y.jpg', { type: 'image/jpeg' }); };
    const P = (n, d, h, lat, lng) => ({ name: n, wall: [2025, 1, d, h, 0, 0], off: '+08:00', lat, lng });
    const b1 = [P('h1.jpg', 9, 10, 22.30, 114.17), P('h2.jpg', 9, 12, 22.28, 114.16)], b2 = [P('h3.jpg', 9, 15, 22.27, 114.15), P('h4.jpg', 10, 10, 22.29, 114.17), P('h5.jpg', 10, 12, 22.31, 114.18)];
    for (const x of [...b1, ...b2]) x.f = await jpg();
    const a = await __T.ptMake(b1, '준호와 홍콩', null), b = await __T.ptMake(b2, '준호와 홍콩', null);
    const al = JSON.parse(localStorage.getItem('albums')).filter(x => x.name === '준호와 홍콩');
    const d1 = al[0].days.find(id => JSON.parse(localStorage.getItem('track:' + id))[0][2] < Date.UTC(2025, 0, 9, 12));
    return { same: a.al === b.al, n: al.length, days: al[0].days.length, more: b.more, ph1: (await __T.photoList(d1)).length, last: __T.trackLoad(d1).at(-1).slice(0, 2), names: al[0].days.map(id => JSON.parse(localStorage.getItem('trackName:' + id))).sort() };
  });
  ok(r4.same && r4.n === 1 && r4.days === 2 && r4.more, '나눠 넣어도 한 여행이어야 해요: ' + JSON.stringify(r4));
  ok(r4.ph1 === 3 && r4.last[0] === 22.27, '첫날은 사진 3장이고 길이 세 번째 사진까지 이어져야 해요: ' + JSON.stringify(r4));
  ok(r4.names.join() === '준호와 홍콩 1일차,준호와 홍콩 2일차', '날 이름이 날짜 차례: ' + r4.names);
  // 위치 없는 사진뿐이면 만들지 않고 까닭을 알려요
  const r3 = await page.evaluate(() => __T.ptMake([{ name: 'z.jpg', wall: [2018, 1, 1, 9, 0, 0], lat: null, lng: null }], '', null));
  ok(r3.err === 'noloc', '위치 없는 사진만이면 noloc: ' + JSON.stringify(r3));
  page.errs = page.errs.filter(e => !/net::|Failed to fetch|ERR_/.test(e));
  noErr(page, '사진으로 여행 만들기');
});

// 판 -344: 인천 출발(서울 시간)·스페인 날이 섞인 여행은 첫날·끝날을 그날 시간대로
await test('나라를 오간 여행 n박 m일', async page => {
  await page.goto(BASE + '?my=1');
  await page.evaluate(() => {
    const A = 'album_tzmix1', d1 = 'walk_tzmix001', d2 = 'walk_tzmix002', set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t = s => new Date(s).getTime();
    set('track:' + d1, [[37.53, 126.63, t('2018-10-03T05:00:00+09:00')], [37.45, 126.44, t('2018-10-03T19:00:00+09:00')]]); set('walkTz:' + d1, 'Asia/Seoul');
    set('track:' + d2, [[42.6, -5.57, t('2018-10-04T08:00:00+02:00')], [42.55, -5.7, t('2018-10-04T15:00:00+02:00')]]); set('walkTz:' + d2, 'Europe/Madrid');
    for (const d of [d1, d2]) { set('walkMode:' + d, 'travel'); set('walkAlbum:' + d, A); }
    set('walkMode:' + A, 'travel'); set('albums', [{ id: A, name: '섞인 시간대', mode: 'travel', days: [d2, d1], at: 1 }]);
  });
  page.errs = [];
  await page.goto(BASE + '?my=1&t=album_tzmix1'); await sleep(2500);
  const b = await page.innerText('body') + ' ' + await page.evaluate(() => { const i = __T.pastTrips().find(x => x.t === 'album_tzmix1').info; return i.durText + ' ' + i.dateText; });
  ok(/1박 2일/.test(b), '인천 10/3 새벽 출발~레온 10/4는 1박 2일: ' + (b.match(/\d+박 \d+일/) || [''])[0]);
  ok(/10월 3일/.test(b), '날마다 첫날은 서울 날짜 10월 3일');
  ok(/2018년 10월 3일 \(수\) ~ 10월 4일/.test(b), '여행 머리 날짜도 10월 3일 ~ 10월 4일: ' + (b.match(/2018년[^\n]*/) || [''])[0]);
  noErr(page, '섞인 시간대 여행');
});

// 판 -343: 차·비행기를 탄 기록은 지도에 👣·🚗·✈ / 걷기만 한 기록엔 안 그림
await test('지도 길 표시: 발자국·차·비행기', async page => {
  await page.goto(BASE + '?my=1'); await sleep(1200);
  const r = await page.evaluate(() => {
    const t0 = Date.UTC(2018, 9, 20, 8), tr = [];
    for (let i = 0; i <= 20; i++) tr.push([42.83 + i * 0.003, -8.54, t0 + i * 180000, null, 1]);                 // 걷기 6.7km 60분
    for (let i = 1; i <= 40; i++) tr.push([42.89 + i * 0.01, -8.54 + i * 0.01, t0 + 60 * 60000 + i * 60000, null, 0]);   // 차 50km 40분
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:walk_modeic1', tr); set('walkMode:walk_modeic1', 'travel');
    set('track:walk_modeic2', tr.slice(0, 21)); set('walkMode:walk_modeic2', 'travel');
    return 1; });
  page.errs = [];
  await page.goto(BASE + '?my=1&t=walk_modeic1'); await sleep(2500);
  const a = await page.evaluate(() => [...document.querySelectorAll('.mode-ic path')].map(p => p.getAttribute('fill')));
  ok(a.includes('#4B5563') && a.includes('#E4572E'), '차·걷기 조각에 🚗·👣이 있어야 해요: ' + a);
  await page.goto(BASE + '?my=1&t=walk_modeic2'); await sleep(2000);
  ok(await page.evaluate(() => document.querySelectorAll('.mode-ic').length) === 0, '걷기만 한 기록엔 그리지 않아야 해요');
  noErr(page, '지도 길 표시');
});

// 판 -385: 앱이 사진첩 사진을 넣을 때 진짜 찍은 위치(photosRange)를 쓰고, 짐작한 자리에 놓였던 사진은 옮김(손으로 옮긴 건 그대로)
await test('사진첩 사진의 진짜 위치', async page => {
  await page.goto(BASE + '?my=1'); await sleep(1000);
  const r = await page.evaluate(async () => {
    const id = 'walk_exif01', t0 = Date.UTC(2026, 10, 24, 2), set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:' + id, [[29.12, 110.47, t0], [29.13, 110.48, t0 + 3600e3]]); set('walkMode:' + id, 'travel');
    const cv = document.createElement('canvas'); cv.width = 20; cv.height = 20; const b = await new Promise(r => cv.toBlob(r, 'image/jpeg'));
    await __T.photoPut({ id: 'pold1', t: id, ts: t0 + 600e3, lat: 29.12, lng: 110.47, blob: b, thumb: '' });            // 짐작 자리
    await __T.photoPut({ id: 'pold2', t: id, ts: t0 + 900e3, lat: 29.0, lng: 110.0, blob: b, thumb: '', mv: 1 });     // 손으로 옮김
    window.mdNativePhotos = { between: async () => [], blob: async () => b,
      range: async () => ({ items: [{ uri: 'u1', ts: t0 + 600e3, lat: 29.35, lng: 110.55 }, { uri: 'u2', ts: t0 + 900e3, lat: 29.36, lng: 110.56 }, { uri: 'u3', ts: t0 + 1200e3, lat: 29.37, lng: 110.57, name: 'n.jpg' }] }) };
    await __T.galleryOffer([id]);
    const ps = await __T.photoList(id); delete window.mdNativePhotos;
    return ps.map(p => [Math.round(p.ts / 1000) % 10000, p.lat, p.lng]).sort((a, b) => a[0] - b[0]);
  });
  ok(r.length === 3, '사진 3장: ' + JSON.stringify(r));
  ok(r[0][1] === 29.35 && r[1][1] === 29.0 && r[2][1] === 29.37, '짐작 자리는 진짜 위치로, 손으로 옮긴 건 그대로, 새 사진은 진짜 위치: ' + JSON.stringify(r));
});

// 판 -386: 기록 중이면 배터리 최적화에서 빼 달라고 하루 한 번 물어요
await test('기록 중 배터리 최적화 묻기', async page => {
  await page.addInitScript(() => { window.__bat = []; window.mdNativeBattery = { free: async ask => { window.__bat.push(!!ask); return { ok: false }; } };
    navigator.geolocation.watchPosition = ok => { setTimeout(() => { window.__pos = (window.__pos || 0) + 1; ok({ coords: { latitude: 37.5011, longitude: 127, accuracy: 10, altitude: null }, timestamp: Date.now() }); }, 300); return 1; }; navigator.geolocation.clearWatch = () => {}; });
  await page.goto(BASE); await sleep(500);
  await page.evaluate(() => { const t = Date.now(); localStorage.setItem('track:walk_bat1', JSON.stringify([[37.5, 127, t - 6e4], [37.501, 127, t]])); localStorage.setItem('walkMode:walk_bat1', '"walk"'); localStorage.setItem('walkNow', '"walk_bat1"'); localStorage.removeItem('batAsk'); });
  await page.goto(BASE + '?walk=1&resume=walk_bat1'); await sleep(4500);
  const b = await page.evaluate(() => window.__bat);
  ok(b.includes(false) && b.includes(true), '기록 중이면 상태를 보고 물어야 해요: ' + JSON.stringify(b) + await page.evaluate(() => [window.__pos, location.search, document.body.innerText.slice(0, 200)].join('/')));
  await page.goto(BASE + '?walk=1&resume=walk_bat1'); await sleep(4500);
  ok(!(await page.evaluate(() => window.__bat)).includes(true), '같은 날 두 번은 안 물어요');
  await page.evaluate(() => { localStorage.removeItem('walkNow'); localStorage.removeItem('track:walk_bat1'); });
});

// 판 -390: 화면이 꺼져도 걸음 센서로 걷기(1)/흔들림 없음(0)
await test('걸음 센서로 걷기·탈것 나누기', async page => {
  await page.goto(BASE); await sleep(500);
  const r = await page.evaluate(async () => {
    let n = 1000; window.mdNativeSteps = { now: async () => ({ has: true, n }) };
    const realNow = Date.now; let fake = realNow(); Date.now = () => fake;
    const step = async (dn, dt) => { n += dn; fake += dt; await __T.stepSample(); };
    await step(0, 0); await step(20, 10000); await step(20, 10000);   // 20초에 40걸음
    const walk = __T.stepShake();
    await step(0, 10000); await step(0, 10000); await step(0, 10000); await step(0, 10000);   // 40초 동안 0걸음
    const ride = __T.stepShake();
    Date.now = realNow; delete window.mdNativeSteps; return [walk, ride];
  });
  ok(r[0] === 1 && r[1] === 0, '걸음이 늘면 1, 그대로면 0: ' + JSON.stringify(r));
});

// 판 -391: 기록 중·3일 안 기록의 끊긴 길은 묻지 않고 채우고, 길을 찾는 동안 붙은 점은 남고, 되돌리면 채운 점만 빠지고 다시 안 채움
await test('끊긴 길 저절로 채우기', async page => {
  await page.goto(BASE); await sleep(1500);
  const r = await page.evaluate(async () => {
    const id = 'walk_gapa1', t0 = Date.now() - 3 * 3600e3, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:' + id, [[29.33, 110.43, t0, 0, 1], [29.331, 110.431, t0 + 60e3, 0, 1], [29.34, 110.45, t0 + 20 * 60e3, 0, 1], [29.341, 110.451, t0 + 21 * 60e3, 0, 1]]);
    set('walkMode:' + id, 'travel'); set('walkNow', id); localStorage.removeItem('gapTried');
    await __T.gapAuto();
    const a = JSON.parse(localStorage.getItem('track:' + id));
    await __T.gapAuto();   // 두 번째는 할 게 없어요
    const b = JSON.parse(localStorage.getItem('track:' + id));
    __T.gapUndo(id); const c = JSON.parse(localStorage.getItem('track:' + id));
    await __T.gapAuto(); const d = JSON.parse(localStorage.getItem('track:' + id));
    localStorage.removeItem('walkNow');
    return { a: a.length, filled: a.filter(q => q[6] === 1).length, b: b.length, c: c.length, d: d.length };
  });
  ok(r.filled > 0 && r.a === 4 + r.filled && r.b === r.a, '끊긴 곳이 채워지고 두 번 채우지 않아요: ' + JSON.stringify(r));
  ok(r.c === 4 && r.d === 4, '되돌리면 원래 4점, 다시 저절로 채우지 않아요: ' + JSON.stringify(r));
});

// 판 -607: 앱이 사진으로 채운 길이 그 뒤 들어온 사진(진짜 위치)과 크게 어긋나면 그 구간만 사진까지 넣어 다시 채움(진짜 기록 점은 그대로, 한 번만)
await test('(판 -607) 사진과 어긋난 채운 길 다시 그리기', async page => {
  let osrm = 1;   // 길 찾기 흉내: 두 점을 곧게(waypoints 0m), osrm=0이면 서버 오류
  await page.route(u => u.hostname === 'routing.openstreetmap.de', r => { if (!osrm) return r.abort();
    const m = /\/(-?[\d.]+),(-?[\d.]+);(-?[\d.]+),(-?[\d.]+)/.exec(r.request().url()), c = m.slice(1).map(Number), d = Math.hypot((c[3] - c[1]) * 110540, (c[2] - c[0]) * 91400);
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ routes: [{ distance: d, geometry: { coordinates: [[c[0], c[1]], [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2], [c[2], c[3]]] } }], waypoints: [{ distance: 0 }, { distance: 0 }] }) }); });
  await page.goto(BASE); await sleep(1000);
  const off0 = await page.evaluate(async () => {   // 앱이 아니면(웹·PC) 안 함, 서버가 안 되면 곧은 줄로 덮지 않고 다음에 다시
    const id = 'walk_rf0', t0 = Date.now() - 5 * 3600e3, M = 60e3; localStorage.setItem('track:' + id, JSON.stringify([[34.68, 135.53, t0, 20, 1], [34.676, 135.512, t0 + 11 * M, null, 0, null, 1], [34.659, 135.511, t0 + 19 * M, null, 0, null, 1], [34.65, 135.50, t0 + 27 * M, 20, 1]]));
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; const b = await new Promise(r => cv.toBlob(r, 'image/jpeg'));
    await __T.photoPut({ id: 'rf0', t: id, ts: t0 + 12 * M, lat: 34.6459, lng: 135.5203, blob: b, thumb: '' });
    const web = await __T.fillRefit(id); __T.fillRefit.lab = true; return { web, id };
  });
  osrm = 0; const off1 = await page.evaluate(async id => ({ n: await __T.fillRefit(id), len: JSON.parse(localStorage.getItem('track:' + id)).length, done: localStorage.getItem('fillFix:' + id) }), off0.id); osrm = 1;
  const off2 = await page.evaluate(async id => ({ n: await __T.fillRefit(id) }), off0.id);
  ok(off0.web === 0 && off1.n === 0 && off1.len === 4 && !off1.done && off2.n === 1, '웹은 안 하고, 길 찾기가 안 되면 그대로 두었다가 되면 다시 그려요: ' + JSON.stringify([off0, off1, off2]));
  const r = await page.evaluate(async () => {
    const id = 'walk_rf1', t0 = Date.now() - 5 * 3600e3, M = 60e3, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:' + id, [[34.6900, 135.5400, t0 - 10 * M, 20, 1], [34.6809, 135.5340, t0, 20, 1],
      [34.6760, 135.5120, t0 + 11 * M, null, 0, null, 1], [34.6720, 135.5115, t0 + 13 * M, null, 0, null, 1], [34.6590, 135.5110, t0 + 19 * M, null, 0, null, 1],
      [34.6502, 135.5009, t0 + 27 * M, null, 0, null, 1], [34.6300, 135.4900, t0 + 35 * M, null, 0, null, 1], [34.6200, 135.4880, t0 + 45 * M, 20, 1]]);
    set('walkMode:' + id, 'travel');
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; const b = await new Promise(r => cv.toBlob(r, 'image/jpeg'));
    await __T.photoPut({ id: 'rf1', t: id, ts: t0 + 12 * M, lat: 34.6459, lng: 135.5203, blob: b, thumb: '' });   // 데라다초 순환선 위(채운 길과 2km 넘게 어긋남)
    await __T.photoPut({ id: 'rf2', t: id, ts: t0 + 27 * M, lat: 34.6502, lng: 135.5009, blob: b, thumb: '' });   // 채운 길 위 사진(구간 끝)
    await __T.photoPut({ id: 'rf4', t: id, ts: t0 + 20 * M, lat: 34.6470, lng: 135.5120, blob: b, thumb: '', v: 1, dur: 4 });   // 동영상(진짜 위치)도 길에 들어가요
    await __T.photoPut({ id: 'rf3', t: id, ts: t0 + 40 * M, lat: 34.6290, lng: 135.4895, blob: b, thumb: '', gs: 1 });   // 짐작 자리는 안 봄
    const n = await __T.fillRefit(id), a = JSON.parse(localStorage.getItem('track:' + id)), n2 = await __T.fillRefit(id);
    let j = 1; const tx = t0 + 12 * M; while (a[j][2] < tx) j++; const p = a[j - 1], q = a[j], u = (tx - p[2]) / (q[2] - p[2]);
    const la = p[0] + (q[0] - p[0]) * u, ln = p[1] + (q[1] - p[1]) * u, off = Math.round(Math.hypot((la - 34.6459) * 110540, (ln - 135.5203) * 91400));
    const old = a.some(z => Math.abs(z[1] - 135.512) < 0.0004 && Math.abs(z[0] - 34.676) < 0.0004);
    const vid = a.some(z => z[2] === t0 + 20 * M && Math.abs(z[0] - 34.647) < 0.0002);
    const real = a.filter(z => z[6] !== 1).length, keep35 = a.some(z => z[2] === t0 + 35 * M);
    __T.gapUndo(id); const c = JSON.parse(localStorage.getItem('track:' + id));
    return { n, n2, off, old, vid, real, keep35, sorted: a.every((z, k) => !k || z[2] >= a[k - 1][2]), undo: c.length };
  });
  ok(r.n === 1 && r.n2 === 0, '어긋난 구간 하나를 한 번만 다시 그려요: ' + JSON.stringify(r));
  ok(r.off < 80 && !r.old && r.sorted && r.vid, '다시 그린 길이 사진 자리를 지나고 예전 돌아간 길은 없어요: ' + JSON.stringify(r));
  ok(r.real === 3 && r.keep35, '진짜 기록 점과 구간 밖 채운 점은 그대로예요: ' + JSON.stringify(r));
  ok(r.undo === 3, '길 채우기 되돌리기로 진짜 기록 점만 남아요: ' + JSON.stringify(r));
});

// 판 -392: 길에서 벗어난 사진 찍은 곳을 길에 넣고(튄 위치는 빼고), 되돌리면 빠짐
await test('사진 찍은 곳을 길에 넣기', async page => {
  await page.goto(BASE); await sleep(1000);
  const r = await page.evaluate(async () => {
    const id = 'walk_phpt1', t0 = Date.now() - 3600e3, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:' + id, [[29.30, 110.40, t0], [29.30, 110.41, t0 + 20 * 60e3], [29.30, 110.42, t0 + 40 * 60e3]]); set('walkMode:' + id, 'walk');
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; const b = await new Promise(r => cv.toBlob(r, 'image/jpeg'));
    await __T.photoPut({ id: 'php1', t: id, ts: t0 + 10 * 60e3, lat: 29.302, lng: 110.405, blob: b, thumb: '' });   // 220m 옆, 걸어서 갈 만함
    await __T.photoPut({ id: 'php2', t: id, ts: t0 + 30 * 60e3, lat: 29.40, lng: 110.415, blob: b, thumb: '' });    // 11km 튐
    const n = await __T.photoPtsFill(id), a = JSON.parse(localStorage.getItem('track:' + id));
    const n2 = await __T.photoPtsFill(id);
    __T.gapUndo(id); const c = JSON.parse(localStorage.getItem('track:' + id));
    return { n, n2, len: a.length, mid: a[1].slice(0, 2), c: c.length };
  });
  ok(r.n === 1 && r.len === 4 && r.mid[0] === 29.302 && r.n2 === 0, '가까운 사진 자리만 한 번 들어가요: ' + JSON.stringify(r));
  ok(r.c === 3, '되돌리면 빠져요: ' + JSON.stringify(r));
});

// 판 -404: 첫 화면 지도는 최근 12개 말고도 지금 보이는 곳을 지나는 기록의 사진을 핀으로 더해요
await test('첫 화면 지도: 보이는 곳 기록 사진 핀', async page => {
  await page.goto(BASE); await sleep(500);
  await page.evaluate(async () => {
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; const b = await new Promise(r => cv.toBlob(r, 'image/jpeg'));
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), now = Date.now();
    for (let i = 0; i < 14; i++) { const id = 'walk_pv' + String(i).padStart(2, '0'), t0 = now - (i + 1) * 864e5, la = 37.5 + i * 0.01, ln = 127 + i * 0.01;
      set('track:' + id, [[la, ln, t0], [la + 0.003, ln + 0.003, t0 + 3600e3]]); set('walkMode:' + id, 'walk'); set('trackName:' + id, i === 13 ? 'OLDPIN' : 'R' + i);
      await __T.photoPut({ id: 'pvp' + i, t: id, ts: t0 + 600e3, lat: la + 0.001, lng: ln + 0.001, blob: b, thumb: cv.toDataURL() }); }
    set('homeStyle', 'map'); set('homeMapNew', true); set('homeMyNew', true);
  });
  await page.goto(BASE); await sleep(4500);
  const r = await page.evaluate(() => { const it = (document.querySelector('.mh-map') || {})._items || []; return it.map(i => i.r.name); });
  ok(r.includes('OLDPIN'), '13번째(오래된) 기록도 보이는 곳이면 사진 핀: ' + JSON.stringify(r));
});

// 판 -408: 끝난 여행의 마지막 날이 가장 최근 기록이면 첫 화면 지도는 그 여행 모든 날에 맞춰요(마지막 날 골목만 크게 X)
await test('첫 화면 지도: 다녀온 여행은 전체가 한눈에', async page => {
  await page.goto(BASE); await sleep(500);
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), now = Date.now(), ids = [];
    [[29.12, 110.48], [29.33, 110.55], [29.35, 110.54]].forEach(([la, ln], i) => { const id = 'walk_tf' + i /* 첫날은 인천공항에서 날아감 */, t0 = now - (4 - i) * 864e5; ids.push(id);
      set('track:' + id, (i ? [] : [[37.46, 126.44, t0 - 4 * 3600e3]]).concat([[la, ln, t0], [la + 0.002, ln + 0.002, t0 + 3600e3]]));   set('walkMode:' + id, 'travel'); set('trackName:' + id, '장가계 ' + (i + 1) + '일차'); });
    set('albums', [{ id: 'album_tf', name: '장가계', mode: 'travel', days: ids, at: now - 5 * 864e5 }]); set('walkMode:album_tf', 'travel');
    set('homeStyle', 'map'); set('homeMapNew', true); set('homeMyNew', true); });
  await page.goto(BASE); await sleep(2500);
  const r = await page.evaluate(() => { const m = document.querySelector('.mh-map'), b = m && m._tripFit && m._tripFit(); return b ? { s: b.getSouth(), n: b.getNorth() } : null; });
  ok(r && r.s < 29.13 && r.n > 29.35 && r.n < 30, '여행 첫날부터 마지막 날까지(인천공항은 빼고): ' + JSON.stringify(r));
});

// 판 -409: 첫 화면 지도는 지금 위치(파란 점)를 늘 보이고, 처음 보일 곳도 내 둘레부터(최근 기록이 먼 장가계여도)
await test('첫 화면 지도: 지금 내 위치가 늘 보임', async page => {
  await page.context().grantPermissions(['geolocation']); await page.context().setGeolocation({ latitude: 37.5665, longitude: 126.978, accuracy: 20 });
  await page.goto(BASE); await sleep(500);
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), now = Date.now();
    set('track:walk_me1', [[29.33, 110.55, now - 864e5], [29.34, 110.56, now - 864e5 + 3600e3]]); set('walkMode:walk_me1', 'travel'); set('trackName:walk_me1', 'FAR');
    set('homeStyle', 'map'); set('homeMapNew', true); set('homeMyNew', true); });
  await page.goto(BASE); await sleep(3500);
  const r = await page.evaluate(() => { const b = document.querySelector('.mh-map'), m = b && b._m && b._m(), c = m && m.getCenter(); return { dot: !!document.querySelector('.mh-map .c-me'), me: b && b._me && b._me(), c: c && [c.lat, c.lng], inView: !!(m && m.getBounds().contains([37.5665, 126.978])), z: m && m.getZoom() }; });
  ok(r.dot && r.me && Math.abs(r.me.lat - 37.5665) < 1e-3, '파란 점: ' + JSON.stringify(r));
  ok(r.inView && r.z >= 11, '처음 보일 곳은 내 둘레: ' + JSON.stringify(r));
  await page.goto(BASE); await sleep(1500);
  const r2 = await page.evaluate(() => !!document.querySelector('.mh-map .c-me'));
  ok(r2, '다시 켜면 지난 위치로 바로 점: ' + r2);
});

await test('첫 화면 지도: 보기 기간 고르기', async page => {
  await page.goto(BASE); await sleep(500);
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), now = Date.now(), t18 = new Date('2018-10-05T08:00:00+02:00').getTime();
    set('track:walk_sp18', [[43.36, -5.85, t18], [43.37, -5.86, t18 + 3600e3]]); set('walkMode:walk_sp18', 'walk'); set('trackName:walk_sp18', 'Y2018');
    set('track:walk_spnow', [[37.5, 127, now - 864e5], [37.51, 127.01, now - 864e5 + 3600e3]]); set('walkMode:walk_spnow', 'walk'); set('trackName:walk_spnow', 'YNOW');
    set('homeStyle', 'map'); set('homeMapNew', true); set('homeMyNew', true); });
  await page.goto(BASE); await sleep(2500);
  await page.click('.mh-sum'); await sleep(400);
  const ops = await page.$$eval('.mh-span-op b', e => e.map(x => x.textContent));
  ok(ops.includes('2018년') && ops.includes('전체') && ops[0] === '최근', '기간 목록: ' + JSON.stringify(ops));
  await page.click('.mh-span-op:has-text("2018년")'); await sleep(3000);
  const r = await page.evaluate(() => ({ s: document.querySelector('.mh-sum b').textContent, it: ((document.querySelector('.mh-map') || {})._items || []).map(i => i.r.name), c: (() => { const m = document.querySelector('.mh-map'); return m && m._leaflet_id; })() }));
  ok(/^2018년/.test(r.s) && r.it.includes('Y2018') && !r.it.includes('YNOW'), '2018년을 고르면 그해 기록만: ' + JSON.stringify(r));
});

// 판 -670: 첫 화면 = 내 MPD(예전 지도 기본은 한 번 바뀜) · 여행 칸 · 국기 한 줄 · 기록하기 단추 · 판 번호 · 길 모양
await test('첫 화면 = 내 MPD', async page => {
  await page.goto(BASE); await sleep(500);
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), now = Date.now(), ids = [];
    [[34.69, 135.5], [34.70, 135.51]].forEach(([la, ln], i) => { const id = 'walk_mm' + i, t0 = now - (3 - i) * 864e5; ids.push(id);
      set('track:' + id, [[la, ln, t0], [la + 0.01, ln + 0.01, t0 + 1800e3], [la + 0.02, ln, t0 + 3600e3]]); set('walkMode:' + id, 'travel'); set('trackName:' + id, 'MMTRIP ' + (i + 1) + '일차'); });
    set('albums', [{ id: 'album_mm', name: 'MMTRIP', mode: 'travel', days: ids, at: now - 4 * 864e5 }]); ids.forEach(i => set('walkAlbum:' + i, 'album_mm')); set('walkMode:album_mm', 'travel');
    set('track:walk_mmd', [[37.5, 127, now - 864e5], [37.51, 127.01, now - 864e5 + 3600e3]]); set('walkMode:walk_mmd', 'daily'); set('trackName:walk_mmd', 'MMDAY');
    set('homeStyle', 'map'); set('homeMapNew', true); localStorage.removeItem('homeMyNew'); localStorage.setItem('__noMapHome', '1'); });
  await page.goto(BASE); await sleep(2500);
  const r = await page.evaluate(() => ({ st: JSON.parse(localStorage.getItem('homeStyle')), mm: document.documentElement.classList.contains('mm-home'), map: !!document.querySelector('.mh-map'),
    tab: (document.querySelector('.n-seg button.on') || {}).textContent, fl: !!document.querySelector('.ws-fl'), glc: !!document.querySelector('.gl-card'), fab: !!document.querySelector('.mm-fab'),
    big: [...document.querySelectorAll('.gl-big b')].map(b => b.textContent), rt: !!document.querySelector('.gl-big .gl-rt'), foot: /화면 /.test((document.querySelector('.c-foot') || {}).textContent || ''),
    mapBtn: !!document.querySelector('.mm-top a[href="./?map=1"]'), back: !!document.querySelector('.n-ib.pill') }));
  ok(r.st === 'my' && r.mm && !r.map, '예전 지도 기본이던 휴대폰도 첫 화면 = 내 MPD: ' + JSON.stringify(r));
  ok(r.tab === '전체' && !r.glc && r.big.includes('MMTRIP') && r.rt, '판 -675 처음엔 전체 탭 · 큰 카드 길 모양: ' + JSON.stringify(r));
  ok(r.fab && r.foot && r.mapBtn && !r.back, '기록하기 단추 · 판 번호 · 지도 단추 · 뒤로 알약 없음: ' + JSON.stringify(r));
  await page.click('.mm-fab'); await sleep(500);
  ok(await page.evaluate(() => !!document.querySelector('.sheet-bg')), '기록하기를 누르면 기록하기 창');
  // 여행 칸 맨 위 줄(지난 사진에서 여행 찾기 등)이 그대로 — 점검자: 주석이 줄을 지웠던 것
  await page.evaluate(() => { document.querySelectorAll('.sheet-bg').forEach(e => e.remove()); [...document.querySelectorAll('.n-seg button')].find(b => b.textContent === '여행').click(); }); await sleep(400);
  ok(await page.evaluate(() => !!document.querySelector('.al-top .ws-fl')), '여행 탭 맨 위 줄 안에 국기 한 줄');
  ok(await page.evaluate(() => [...document.querySelectorAll('.ml-link')].some(b => /지난 사진/.test(b.textContent))), '여행 칸에 지난 사진에서 여행 찾기 줄');
  // 맨몸 ?my=1(여행 화면 ‹ 등)도 같은 첫 화면으로 — 같은 화면이 두 모양이 되지 않게(판 -661)
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const m = await page.evaluate(() => ({ s: location.search, mm: document.documentElement.classList.contains('mm-home'), pill: !!document.querySelector('.n-ib.pill'), fab: !!document.querySelector('.mm-fab') }));
  ok(m.s === '' && m.mm && !m.pill && m.fab, '?my=1도 첫 화면 모양: ' + JSON.stringify(m));
  ok(await page.evaluate(() => !!document.querySelector('.n-ib.pill')) === false, '처음 화면 알약 없음');
  // 지도 모양을 다시 고른 사람은 그대로 지도
  await page.evaluate(() => localStorage.setItem('homeStyle', '"map"')); await page.goto(BASE); await sleep(2000);
  ok(await page.evaluate(() => !!document.querySelector('.mh-map')), '지도 모양을 고르면 지도 첫 화면');
});

// 판 -335: 여러 날 여행 날짜·n박 m일도 그 여행 시간대로(마드리드 밤 11시는 서울로 다음 날 아침이라 예전엔 하루가 더 셈)
await test('여러 날 여행 n박 m일은 현지 날짜로', async page => {
  await page.goto(BASE + '?my=1');
  await page.evaluate(() => {
    const A = 'album_tztest1', d1 = 'walk_tzday001', d2 = 'walk_tzday002', set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const t = (s) => new Date(s).getTime();
    set('track:' + d1, [[42.6, -5.57, t('2018-10-05T08:00:00+02:00')], [42.55, -5.7, t('2018-10-05T15:00:00+02:00')]]);
    set('track:' + d2, [[42.5, -5.8, t('2018-10-06T08:00:00+02:00')], [42.47, -5.88, t('2018-10-06T23:00:00+02:00')]]);
    for (const d of [d1, d2]) { set('walkMode:' + d, 'travel'); set('walkAlbum:' + d, A); set('walkTz:' + d, 'Europe/Madrid'); }
    set('walkMode:' + A, 'travel'); set('albums', [{ id: A, name: '시간대 시험', mode: 'travel', days: [d1, d2], at: 1 }]);
  });
  page.errs = [];
  await page.goto(BASE + '?my=1&t=album_tztest1'); await sleep(2500);
  noErr(page, '여행 화면');
  ok(/2018\. 10\. 5 – 6/.test(await page.innerText('.sy-tx')), '요약 날짜도 현지 날짜로(판 -618)');
  const b = await page.evaluate(() => { const i = __T.pastTrips().find(x => x.t === 'album_tztest1').info; return i.durText + ' ' + i.dateText; });
  ok(/1박 2일/.test(b) && !/2박 3일/.test(b), '마드리드 10/5~10/6 여행은 1박 2일이어야 해요: ' + (b.match(/\d+박 \d+일/) || [''])[0]);
  ok(/10월 5일 \(금\) ~ 10월 6일 \(토\)/.test(b), '날짜 범위가 현지 날짜(10월 5일 ~ 10월 6일)여야 해요');
});

// 판 -339: 예전 판이 올린 기록(kv 없음·walkTz: 없음)을 받아도 walkTz:는 남고, 새 판이 올린 기록(kv에 walkTz:)에 없으면 지움
await test('맞추기 받기: 예전 판 기록이 walkTz:를 안 지움', async page => {
  await page.goto(BASE + '?my=1');
  const r = await page.evaluate(() => {
    const id = 'walk_kvtest01'; localStorage.setItem('walkTz:' + id, JSON.stringify('Europe/Madrid')); localStorage.setItem('walkNote:' + id, JSON.stringify('메모'));
    __T.recApply(id, { ls: { 'track:': '[[1,2,3],[1,2,4]]', 'trackName:': '"a"' } });   // 예전 판(333): kv 없음, walkNote도 없음
    const a = { tz: localStorage.getItem('walkTz:' + id), note: localStorage.getItem('walkNote:' + id) };
    __T.recApply(id, { ls: { 'track:': '[[1,2,3],[1,2,4]]' }, kv: ['track:', 'trackName:', 'walkTz:'] });   // 새 판: walkTz를 일부러 뺀 것
    return { a, b: localStorage.getItem('walkTz:' + id) };
  });
  ok(r.a.tz === '"Europe/Madrid"', '예전 판 기록을 받아도 walkTz:가 남아야 해요: ' + r.a.tz);
  ok(r.a.note == null, '예전 판이 아는 키(walkNote:)는 클라우드에 없으면 지워져야 해요');
  ok(r.b == null, '새 판이 kv에 walkTz:를 넣고 뺀 것은 지워져야 해요');
});

// 판 -412 (사용자 '여기있던 사진들 다 어디 갔어?'): 휴대폰에서 사진이 사라져도(지운 표시 없음) 맞추기가 클라우드 사본으로 되살리고, 빈 사진 목록으로 클라우드를 덮지 않음
await test('맞추기: 휴대폰에서 사라진 사진은 클라우드에서 되살림 · 빈 목록으로 덮지 않음', async page => {
  const store = new Map(), FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/';
  const cnt = { list: 0, get: 0 };
  await page.route(u => u.href.startsWith(FS), async route => { const req = route.request(), u = req.url(), path = decodeURIComponent(u.slice(FS.length).split('?')[0]);
    if (req.method() === 'GET') { if (/\/recs$/.test(path)) cnt.list++; else if (/\/recs\//.test(path)) cnt.get++; }
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (req.method() === 'DELETE') { store.delete(path); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (/\/recs$/.test(path)) { const docs = [...store.keys()].filter(k => k.startsWith(path + '/')).map(k => ({ name: k, fields: { d: { stringValue: store.get(k) }, t: { integerValue: '1' } } })); return route.fulfill({ status: 200, body: JSON.stringify({ documents: docs }), contentType: 'application/json' }); }
    if (!store.has(path)) return route.fulfill({ status: 404, body: '{}', contentType: 'application/json' });
    return route.fulfill({ status: 200, body: JSON.stringify({ fields: { d: { stringValue: store.get(path) } } }), contentType: 'application/json' }); });
  await page.addInitScript(() => { window.__mdAuthStub = { onChange: f => setTimeout(() => f({ uid: 'u1', getIdToken: async () => 'tok', providerData: [], displayName: '시험' }), 0), signIn: async () => {}, signOut: async () => {} }; });
  const t = await seed(page); await sleep(4000); await page.mouse.click(5, 5); await sleep(300);   // 화면을 만진 뒤엔 맞추기가 다시 불러오지 않음(MD_TOUCHED)
  const r = await page.evaluate(async t => {
    const cv = document.createElement('canvas'); cv.width = 40; cv.height = 30; const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .8));
    await __T.photoPut({ id: 'ph_cl1', t, ts: Date.now(), lat: 37.4, lng: 127.29, blob: b, thumb: 'data:image/jpeg;base64,AA' });
    await __T.cloudSync(true); await new Promise(r => setTimeout(r, 500));
    // 휴대폰에서만 사진이 없어짐(지운 표시 없이) + 기록 이름도 여기서 바꿈
    const db = await new Promise(res => { const q = indexedDB.open('baldojang', 1); q.onsuccess = () => res(q.result); });
    await new Promise(res => { const tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').delete('ph_cl1'); tx.oncomplete = res; });
    localStorage.setItem('trackName:' + t, JSON.stringify('이름 바꿈')); localStorage.setItem('cloudAt', '0');
    await __T.cloudSync(true); await new Promise(r => setTimeout(r, 500));
    return { back: (await __T.photoList(t)).map(p => p.id) };
  }, t);
  // 판 -413: 바뀐 게 없으면 목차만 읽고 기록 문서는 안 읽어요(Firestore 하루 읽기 한도)
  const before = { ...cnt };
  await page.evaluate(async () => { localStorage.setItem('cloudAt', '0'); await __T.cloudSync(true); await new Promise(r => setTimeout(r, 300)); });
  ok(cnt.list === before.list && cnt.get === before.get, '바뀐 게 없는데 기록을 또 읽었어요: ' + JSON.stringify({ before, after: cnt }));
  ok([...store.keys()].some(k => k.endsWith('/x/idx')), '목차 문서(x/idx)가 없어요');
  // 다른 휴대폰이 이름을 바꿔 올림(기록 문서 + 목차 지문) → 이 휴대폰은 그 기록 하나만 읽어 받음
  const rk = [...store.keys()].find(k => k.endsWith('/recs/' + t)), ik = [...store.keys()].find(k => k.endsWith('/x/idx'));
  const rd = JSON.parse(store.get(rk)); rd.ls['trackName:'] = JSON.stringify('다른 폰에서 바꿈'); rd.sig = 'other1'; store.set(rk, JSON.stringify(rd));
  const ix = JSON.parse(store.get(ik)); ix.s[t] = 'other1'; store.set(ik, JSON.stringify(ix));
  const b2 = { ...cnt };
  const nm = await page.evaluate(async t => { localStorage.setItem('cloudAt', '0'); await __T.cloudSync(true); await new Promise(r => setTimeout(r, 300)); return localStorage.getItem('trackName:' + t); }, t);
  ok(nm && nm.includes('다른 폰에서 바꿈') && cnt.list === b2.list && cnt.get === b2.get + 1, '다른 휴대폰에서 바꾼 기록을 하나만 읽어 받아야 해요: ' + JSON.stringify({ nm, b2, cnt }));
  const rec = JSON.parse(store.get([...store.keys()].find(k => k.endsWith('/recs/' + t))) || '{}');
  ok(r.back.includes('ph_cl1'), '사라진 사진이 클라우드에서 안 돌아왔어요: ' + JSON.stringify(r));
  ok((rec.ph || []).includes('ph_cl1'), '클라우드 기록의 사진 목록이 비었어요: ' + JSON.stringify(rec.ph));
});

// 판 -417 (사용자 '링크 복사해서 보낼 수 도 있게 해!!!'): 공유하기 → '링크 복사'를 누르면 들어와서 보기 링크가 복사되고, 창에도 링크와 복사 단추가 보임
await test('공유: 링크 복사를 누르면 링크가 복사됨', async page => {
  const store = new Map(), FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/';
  await page.route(u => u.href.startsWith(FS) || u.href.includes('identitytoolkit') || u.href.includes('securetoken'), async route => { const req = route.request(), u = req.url();
    if (!u.startsWith(FS)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ idToken: 'x', refreshToken: 'y', localId: 'anon1', expiresIn: '3600', id_token: 'x', refresh_token: 'y', user_id: 'anon1', expires_in: '3600' }) });
    const path = decodeURIComponent(u.slice(FS.length).split('?')[0]);
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (!store.has(path)) return route.fulfill({ status: 404, body: '{}', contentType: 'application/json' });
    return route.fulfill({ status: 200, body: JSON.stringify({ fields: { d: { stringValue: store.get(path) } } }), contentType: 'application/json' }); });
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const t = await seed(page);
  await page.goto(BASE + '?my=1&t=' + t); await sleep(2500);
  await page.click('button[aria-label="공유"]'); await sleep(2500);
  await page.click('button.btn.primary.full.big:has-text("공유하기")'); await sleep(600);
  await page.click('button:has-text("링크 복사")');
  await page.waitForFunction(() => [...document.querySelectorAll('.sheet input[readonly]')].some(i => /\?v=gv/.test(i.value)), null, { timeout: 20000 });
  const r = await page.evaluate(async () => ({ box: [...document.querySelectorAll('.sheet input[readonly]')].map(i => i.value).find(v => /\?v=gv/.test(v)), clip: await navigator.clipboard.readText().catch(e => 'ERR ' + e) }));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  ok(/\?v=gv[a-z0-9]+#k=/.test(r.box || ''), '창에 링크가 안 보여요: ' + JSON.stringify(r));
  ok(String(r.clip).includes(r.box), '링크가 복사되지 않았어요: ' + JSON.stringify(r));
});

// 판 -418 (사용자 '화질 구려'): 첫 화면 최근 이야기 카드는 작은 그림이 아니라 원래 사진(blob)을 써요
await test('첫 화면 최근 이야기: 사진은 원래 크기로', async page => {
  const t = await seed(page);
  await page.evaluate(async t => { const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280; cv.getContext('2d').fillRect(0, 0, 720, 1280);
    const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .8)); const tr = JSON.parse(localStorage.getItem('track:' + t));
    await __T.photoPut({ id: 'ph_sharp', t, ts: tr[3][2], lat: tr[3][0], lng: tr[3][1], blob: b, thumb: 'data:image/jpeg;base64,AA' });
    localStorage.setItem('homeStyle', JSON.stringify('map')); localStorage.setItem('homeMapNew', 'true'); }, t);
  await page.goto(BASE); await sleep(3000);
  const st = await page.evaluate(() => [...document.querySelectorAll('i.im')].map(i => i.getAttribute('style') || '').find(s => s.includes('url(')) || '');
  ok(st.includes('blob:'), '최근 이야기 카드가 원래 사진을 안 써요: ' + st.slice(0, 120));
});

// 판 -420 여행 결과 화면: 날 탭 · 그날 다닌 곳 차례 · 그곳 사진 · 사이 이동(비행) · 기록 숫자는 예전 화면으로
await test('여행 결과 화면: 날마다 다닌 곳과 사진 차례', async page => {
  await page.goto(BASE + '?my=1');
  await page.evaluate(async () => {
    const A = 'album_story1', d1 = 'walk_story001', d2 = 'walk_story002', set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t = s => new Date(s).getTime();
    // 1일: 인천(9시) → 비행 → 장가계(15시) 천문산 / 2일: 걸어서 두 곳
    set('track:' + d1, [[37.46, 126.44, t('2026-11-24T09:00:00+09:00')], [37.461, 126.441, t('2026-11-24T09:40:00+09:00')], [29.10, 110.44, t('2026-11-24T14:00:00+09:00')], [29.05, 110.48, t('2026-11-24T15:00:00+09:00')], [29.051, 110.481, t('2026-11-24T16:00:00+09:00')]]);
    const tr2 = []; for (let i = 0; i < 40; i++) tr2.push([29.32 + i * 0.0005, 110.43 + i * 0.0003, t('2026-11-25T09:00:00+09:00') + i * 180000]); set('track:' + d2, tr2);
    set('walkSpots:' + d1, [{ k: 'stay', n: '인천공항', lat: 37.46, lng: 126.44, ts: t('2026-11-24T09:00:00+09:00'), te: t('2026-11-24T09:40:00+09:00') }, { k: 'stay', n: '천문산', lat: 29.05, lng: 110.48, ts: t('2026-11-24T15:00:00+09:00'), te: t('2026-11-24T16:00:00+09:00') }]);
    set('walkSpots:' + d2, [{ k: 'star', n: '원가계', lat: 29.32, lng: 110.43, ts: tr2[0][2], te: tr2[5][2] }, { k: 'star', n: '천하제일교', lat: tr2[39][0], lng: tr2[39][1], ts: tr2[36][2], te: tr2[39][2] }]);
    for (const d of [d1, d2]) { set('walkMode:' + d, 'travel'); set('walkAlbum:' + d, A); }
    set('trackName:' + d1, '장가계 1일차'); set('trackName:' + d2, '장가계 2일차');
    set('walkMode:' + A, 'travel'); set('albums', [{ id: A, name: '장가계 여행', mode: 'travel', days: [d1, d2], at: 1 }]);
    const b = new Blob([new Uint8Array([255, 216, 255, 217])], { type: 'image/jpeg' });
    await __T.photoPut({ id: 'ph_st1', t: d1, ts: t('2026-11-24T15:20:00+09:00'), lat: 29.05, lng: 110.48, blob: b, thumb: '' });
    await __T.photoPut({ id: 'ph_st2', t: d1, ts: t('2026-11-24T15:30:00+09:00'), lat: 29.05, lng: 110.48, blob: b, thumb: '' });
    await __T.photoPut({ id: 'ph_st3', t: d2, ts: tr2[20][2], lat: tr2[20][0], lng: tr2[20][1], blob: b, thumb: '' });
  });
  page.errs = [];
  await page.goto(BASE + '?my=1&t=album_story1'); await sleep(2500);
  noErr(page, '여행 결과 화면');
  const r = await page.evaluate(() => ({ dl: [...document.querySelectorAll('.ts-dl')].map(b => b.textContent), st: [...document.querySelectorAll('.ts-st, .ts-sc')].map(e => [(e.querySelector('.tx b, .sc-nm') || {}).textContent || '', e.querySelectorAll('.ts-ph img, .sc-im img').length, e.classList.contains('ts-cd') || e.classList.contains('ts-sc') ? 'card' : 'line']),
    leg: [...document.querySelectorAll('.ts-lg')].map(e => e.className + ':' + e.querySelectorAll('.ts-ph img').length), nums: document.querySelector('.sy-tx').textContent, pins: document.querySelectorAll('.ts-pin').length, pp: document.querySelectorAll('.ts-pp').length,
    more: (document.querySelector('.ts-more') || {}).href || '', ph: !!document.querySelector('.sy-up img'), film: (document.querySelector('a.sy-play') || {}).href || '', nd: [...document.querySelectorAll('.ts-tl > .ts-nd:not(.ts-st) b')].map(e => e.textContent) }));
  // 판 -424 폴라스텝스식: 날 탭 없이 한 줄로 이어 읽기 · 사진 있는 곳은 카드, 없는 곳은 한 줄 · 사진 동그라미 핀 · 영상·보내기
  ok(r.dl.length === 2 && /^1일차 · 11월 24일 화/.test(r.dl[0]) && /^2일차/.test(r.dl[1]), '날 머리 둘(1일차 · 11월 24일 화): ' + r.dl.join('|'));
  ok(JSON.stringify(r.st) === JSON.stringify([['', 0, 'line'], ['', 2, 'card'], ['원가계', 0, 'line'], ['천하제일교', 0, 'line']]), '다닌 곳 차례·사진 있는 곳만 카드 · 앱이 짐작한 곳 이름은 안 쓰고 사용자가 별표로 남긴 이름은 그대로(판 -523): ' + JSON.stringify(r.st));
  ok(r.leg.length === 2 && r.leg[0].includes('k-f') && r.leg[1].includes('k-w') && r.leg[1].endsWith(':1'), '인천 → 장가계 비행, 2일차 걸어서 그 사이 사진 한 장: ' + r.leg.join(','));
  ok(!/\d(곳|장|일|km)/.test(r.nums) && /\d{4}\. \d+\. \d+/.test(r.nums), '요약엔 이름과 날짜만(숫자 자랑 없음, 판 -618): ' + r.nums);
  ok(r.pins === 4 && r.pp === 1, '지도에 모든 날 곳(사진 있는 곳은 사진 동그라미): ' + r.pins + '/' + r.pp);
  ok(!r.more, "여행 결과 화면엔 예전 화면으로 가는 줄이 없어요(판 -528 '이 화면이 필요한가?')");
  ok(await page.evaluate(() => { const b = document.querySelector('.ts-sc .sc-big'); return !!b && b.classList.contains('nn') && getComputedStyle(b, '::after').display === 'none'; }), '이름 없는 카드 사진엔 어두운 받침 그늘이 없어요(판 -577)');
  { const u0 = await page.evaluate(() => location.search); await page.click('.sy-more'); await sleep(800);
    const m = await page.evaluate(() => ({ vis: getComputedStyle(document.getElementById('app')).visibility, ts: !!document.querySelector('.ts-sy'), rows: [...document.querySelectorAll('.sheet-bg .n-row')].map(b => b.textContent), url: location.search }));
    ok(m.vis === 'visible' && m.ts && m.url === u0 && m.rows.some(t => /^사진 넣기/.test(t)) && m.rows.some(t => /^수정하기/.test(t)) && m.rows.some(t => /이 여행 지우기/.test(t)) && m.rows.some(t => /메모/.test(t)), '⋯ 는 여행 결과 화면 위에 메뉴만(예전 화면으로 안 넘어감, 판 -528): ' + JSON.stringify(m));
    ok(m.rows.some(t => /^이동 영상/.test(t)), '여행 ⋯ 만들기에 이동 영상이 있어요(판 -690): ' + JSON.stringify(m.rows));
    await page.evaluate(() => { const b = document.querySelector('.sheet-bg'); b.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await sleep(500);
    ok(await page.evaluate(() => !document.querySelector('.sheet-bg') && !!document.querySelector('.ts-sy')), '메뉴를 닫으면 여행 결과 화면 그대로'); }
  ok(r.ph && !r.film && r.nd.join(',') === '여행 시작,여행 끝', '큰 사진 위 제목 · 아래엔 영상 단추 없음(판 -635, ⋯ 이동 영상) · 여행 시작/끝: ' + JSON.stringify([r.ph, r.film, r.nd]));
  await page.goto(BASE + '?my=1&t=album_story1&full=1'); await sleep(2000);
  ok(/날마다/.test(await page.innerText('body')), '예전 화면(날마다)도 그대로 열려요');
  noErr(page, '여행 예전 화면');
});

// 판 -424 다닌 나라 통계(폴라스텝스 Statistics): 여행 칸 카드 → 나라·대륙·국기·가장 먼 곳, 기록은 읽기만
await test('내 MPD: 다닌 나라 통계', async page => {
  await page.goto(BASE + '?my=1');
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const mk = (id, nm, la, ln, t0) => { const tr = []; for (let i = 0; i < 20; i++) tr.push([la + i * 0.001, ln + i * 0.001, t0 + i * 120000]); set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, nm); };
    mk('walk_w1', '장가계 1일차', 29.05, 110.48, Date.parse('2026-11-24T09:00:00+09:00')); mk('walk_w2', '오사카', 34.69, 135.5, Date.parse('2026-04-10T10:00:00+09:00'));
    for (let i = 0; i < 3; i++) { mk('walk_wk' + i, '서울 ' + i, 37.58, 126.96, Date.parse('2026-10-0' + (i + 1) + 'T08:00:00+09:00')); set('walkMode:walk_wk' + i, 'hike'); }
    set('walkAlbum:walk_w1', 'album_w'); set('albums', [{ id: 'album_w', name: '장가계 여행', mode: 'travel', days: ['walk_w1'], at: 1 }]);
    set('ccCell', { '29,110.5': 'cn', '29.5,110.5': 'cn', '34.5,135.5': 'jp', '35,135.5': 'jp', '37.5,127': 'kr', '37.5,126.5': 'kr', '37.5,126.96': 'kr' }); set('myView', 'trip'); });
  const before = await page.evaluate(() => Object.keys(localStorage).filter(k => /^(track|walkMode|trackName|albums)/.test(k)).map(k => k + localStorage.getItem(k)).sort().join('|'));
  page.errs = [];
  await page.goto(BASE + '?my=1'); await sleep(1500);
  noErr(page, '다닌 나라 카드');
  const r = await page.evaluate(() => ({ n: (document.querySelector('.ws-fl b') || {}).textContent, fl: (document.querySelector('.ws-fl .fg') || {}).textContent || '' }));   // 판 -670 국기 한 줄(예전 판 -637 지구 카드)
  ok(r.n === '3개 나라' && ['🇨🇳', '🇯🇵', '🇰🇷'].every(f => r.fl.includes(f)), '여행 칸 맨 위 나라 셋: ' + JSON.stringify(r));
  await page.click('.al-top > button'); await sleep(300);   // 판 -675 맨 위 한 줄을 펼쳐야 나라 줄이 보여요
  await page.click('.ws-fl'); await sleep(500);
  const r2 =await page.evaluate(() => ({ fl: [...document.querySelectorAll('.ws-f b')].map(e => e.textContent), on: [...document.querySelectorAll('.ws-c.on b')].map(e => e.textContent), far: (document.querySelector('.ws-far') || {}).textContent || '', href: (document.querySelector('.ws-far') || {}).href || '', sum: (document.querySelector('.ws-sum') || {}).textContent || '' }));
  ok(r2.fl.join(',') === '일본,대한민국,중국' && r2.on.join(',') === '아시아', '국기는 처음 간 차례 · 대륙 아시아: ' + JSON.stringify(r2));
  ok(/중국/.test(r2.far) && r2.href.includes('album_w'), '가장 멀리 간 곳은 장가계 여행: ' + r2.far + ' ' + r2.href);
  ok(/^2여행/.test(r2.sum), '여행 수는 여행 한 장씩(하루치 안 셈): ' + r2.sum);
  const after = await page.evaluate(() => Object.keys(localStorage).filter(k => /^(track|walkMode|trackName|albums)/.test(k)).map(k => k + localStorage.getItem(k)).sort().join('|'));
  ok(before === after, '통계는 기록을 고치지 않아요');
  noErr(page, '다닌 나라 자세히');
});
// 판 -637 (사용자 '좀 더 고급스럽게' → 시안 → '지도가 첫 화면' → '그대로 넣어'): 여행 칸 맨 위 지구 · 다음 여행 · 며칠 여행은 큰 카드 · 하루는 바둑판, 기록은 하나도 안 숨기고 안 바꿈
await test('여행 칸 카드는 시작한 날 차례 — 왼쪽이 더 최근 (판 -655)', async page => {
  await page.goto(BASE + '?my=1');
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const mk = (id, nm, t0, n, step, mode = 'travel') => { const tr = []; for (let i = 0; i < n; i++) tr.push([37.5 + i * 0.001, 127 + i * 0.001, t0 + i * step]); set('track:' + id, tr); set('walkMode:' + id, mode); set('trackName:' + id, nm); };
    // 긴 여행: 10월 1일 시작 ~ 10월 10일 끝(여행 묶음) · 짧은 여행: 10월 5일 시작 1박(묶음 없음) · 하루: 10월 3일
    mk('walk_o1', '긴 여행 1일차', Date.parse('2026-10-01T10:00:00+09:00'), 20, 600000); mk('walk_o2', '긴 여행 2일차', Date.parse('2026-10-10T10:00:00+09:00'), 20, 600000);
    set('walkAlbum:walk_o1', 'album_o'); set('walkAlbum:walk_o2', 'album_o');
    mk('walk_o3', '짧은 여행 1일차', Date.parse('2026-10-05T10:00:00+09:00'), 20, 120000); mk('walk_o6', '짧은 여행 2일차', Date.parse('2026-10-06T10:00:00+09:00'), 20, 120000);
    set('walkAlbum:walk_o3', 'album_p'); set('walkAlbum:walk_o6', 'album_p'); set('albums', [{ id: 'album_o', name: '긴 여행', mode: 'travel', days: ['walk_o1', 'walk_o2'], at: 1 }, { id: 'album_p', name: '짧은 여행', mode: 'travel', days: ['walk_o3', 'walk_o6'], at: 2 }]); mk('walk_o4', '하루 A', Date.parse('2026-10-03T10:00:00+09:00'), 20, 120000); mk('walk_o5', '하루 B', Date.parse('2026-10-08T10:00:00+09:00'), 20, 120000);
    set('myView', 'trip'); });
  await page.goto(BASE + '?my=1'); await sleep(2000);
  noErr(page, '여행 칸 차례');
  const r = await page.evaluate(() => ({ big: [...document.querySelectorAll('.gl-big .tx b')].map(e => e.textContent), small: [...document.querySelectorAll('.al-r .tx b')].map(e => e.textContent) }));
  ok(r.big.join('|') === '짧은 여행|긴 여행', '나중에 시작한 여행이 왼쪽(먼저): ' + JSON.stringify(r));
  ok(r.small.join('|') === '하루 B|하루 A', '하루 나들이도 최근이 왼쪽: ' + JSON.stringify(r));
});

await test('내 MPD 여행 칸 = 다녀온 나라 국기 한 줄 · 카드 (판 -637 → 판 -670)', async page => {
  await page.goto(BASE + '?my=1');
  const st = await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = 864e5;
    const mk = (id, nm, la, ln, t0, mode = 'travel') => { const tr = []; for (let i = 0; i < 20; i++) tr.push([la + i * 0.001, ln + i * 0.001, t0 + i * 120000]); set('track:' + id, tr); set('walkMode:' + id, mode); set('trackName:' + id, nm); };
    mk('walk_g1', '오사카 1일차', 34.69, 135.5, Date.parse('2026-04-10T10:00:00+09:00')); mk('walk_g2', '오사카 2일차', 34.7, 135.5, Date.parse('2026-04-11T10:00:00+09:00'));
    set('walkAlbum:walk_g1', 'album_g'); set('walkAlbum:walk_g2', 'album_g'); set('albums', [{ id: 'album_g', name: '오사카 여행', mode: 'travel', days: ['walk_g1', 'walk_g2'], at: 1 }]);
    mk('walk_g3', '산티아고', 42.88, -8.54, Date.parse('2018-10-04T09:00:00+02:00')); mk('walk_g4', '태안 캠핑', 36.75, 126.3, Date.parse('2026-08-16T15:00:00+09:00'), 'camp');
    for (let i = 0; i < 3; i++) mk('walk_gh' + i, '서울 ' + i, 37.58, 126.96, Date.parse('2026-10-0' + (i + 1) + 'T08:00:00+09:00'), 'hike');
    set('ccCell', { '34.5,135.5': 'jp', '35,135.5': 'jp', '43,-8.5': 'es', '37,126.5': 'kr', '36.5,126.5': 'kr', '37.5,127': 'kr', '37.5,126.5': 'kr' }); set('myView', 'trip');
    const d = new Date(Date.now() + 10 * D), ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    __T.planSave({ id: 'pl_g', name: '제주', start: ymd, nd: 3, it: [] });
    const d2 = new Date(Date.now() + 3 * D); __T.planSave({ id: 'pl_gx', name: '지운 계획', start: `${d2.getFullYear()}-${String(d2.getMonth() + 1).padStart(2, '0')}-${String(d2.getDate()).padStart(2, '0')}`, nd: 2, it: [] }); __T.planDel('pl_gx');   // 지운 계획은 다음 여행에 안 나옴
    return Object.keys(localStorage).filter(k => /^(track|walkMode|trackName|albums|walkAlbum)/.test(k)).map(k => k + localStorage.getItem(k)).sort().join('|'); });
  page.errs = [];
  await page.goto(BASE + '?my=1'); await sleep(2500);
  noErr(page, '국기 한 줄');
  const r = await page.evaluate(() => {
    return { h: (document.querySelector('.ws-fl b') || {}).textContent, fg: (document.querySelector('.ws-fl .fg') || {}).textContent || '', glc: !!document.querySelector('.gl-card'), rt: document.querySelectorAll('.gl-big .gl-rt').length,
      next: (document.querySelector('.gl-next') || {}).textContent || '', nextHref: (document.querySelector('.gl-next') || {}).href || '',
      sum: (document.querySelector('.gl-h .s2') || {}).textContent || '', big: [...document.querySelectorAll('.gl-big .tx b')].map(e => e.textContent), small: [...document.querySelectorAll('.al-r .tx b')].map(e => e.textContent), find: !!document.querySelector('.ml-link'), bigGrid: (() => { const b = document.querySelector('.gl-big'), g = b && b.parentElement; const rc = b && b.getBoundingClientRect(); return !!(g && g.scrollWidth <= g.clientWidth + 1 && rc.width > g.clientWidth - 2 && Math.abs(rc.width / rc.height - 4 / 3) < 0.05); })(),
        yrs: [...document.querySelectorAll('.al-h')].map(e => e.textContent), yrOk: (() => { const ys = [...document.querySelectorAll('.al-h')].map(e => e.textContent); return new Set(ys).size === ys.length; })() }; });
  ok(r.bigGrid, '여행 카드는 한 줄에 한 장, 4:3으로 사진이 덜 잘림 (판 -657)');
  ok(r.yrOk && r.yrs.length > 0, '연도 제목이 나오고, 목록마다 해마다 한 번 (판 -657): ' + JSON.stringify(r.yrs));
  const dk = await page.evaluate(async () => { const H = document.documentElement, bg = () => getComputedStyle(document.body).backgroundColor, a = H.classList.contains('gl-dk') && bg();
    const tb = t => [...document.querySelectorAll('.n-seg button')].find(b => b.textContent === t);
    const b = []; for (const n of ['전체', '산행', '러닝', '일상']) { tb(n).click(); await new Promise(r => setTimeout(r, 200)); b.push(H.classList.contains('gl-dk') && bg()); }
    const t2 = tb('여행'); if (t2) t2.click(); await new Promise(r => setTimeout(r, 300)); const c = H.classList.contains('gl-dk');
    document.getElementById('app').replaceChildren(document.createElement('div')); await new Promise(r => setTimeout(r, 50)); return { a, b, c, d: H.classList.contains('gl-dk') }; });
  ok(dk.a === 'rgb(6, 8, 14)' && dk.b.every(x => x === 'rgb(6, 8, 14)') && dk.c && !dk.d, '다섯 탭 모두 어둡게, 다른 화면에선 풂 (판 -654 → 판 -675): ' + JSON.stringify(dk));
  await page.goto(BASE + '?my=1'); await sleep(2500);
  const cut = await page.evaluate(() => { const b = document.querySelector('.gl-big .tx small span'); if (!b) return 'x'; const t = b.textContent; b.textContent = '2025년 12월 30일 ~ 2026년 1월 2일'; const o = b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > b.closest('.gl-big').getBoundingClientRect().right; b.textContent = t; return o; });
  ok(cut === false, '해를 넘긴 기간도 카드 안에서 줄을 나눠 다 보여요 (점검자)');
  ok(r.h === '3개 나라' && !r.glc && ['🇰🇷', '🇯🇵', '🇪🇸'].every(f => r.fg.includes(f)), '지구 대신 국기 한 줄과 나라 수: ' + JSON.stringify(r));
  ok(r.rt === 1, '큰 여행 카드에 다닌 길 모양 (판 -670): ' + r.rt);
  ok(!r.next, '판 -661 다음 여행 줄은 내 MPD에 없음(첫 화면 여행 계획에만): ' + r.next);
  ok(r.big.join(',') === '오사카 여행' && r.small.includes('산티아고') && r.small.includes('태안 캠핑') && !r.small.some(n => /1일차|2일차/.test(n)), '며칠 여행은 큰 카드·하루는 바둑판·여행 속 날은 안 따로: ' + JSON.stringify(r));
  ok(r.find, '지난 사진에서 여행 찾기 줄은 그대로');
  ok(r.sum === '', '판 -670 여행 수는 칸 제목 숫자 하나만: ' + r.sum);
  await page.click('.al-top > button'); await sleep(300);
  await page.click('.ws-fl'); await sleep(500);
  ok(await page.$('.ws-flags'), '국기 줄을 누르면 다닌 나라 자세히');
  const after = await page.evaluate(() => Object.keys(localStorage).filter(k => /^(track|walkMode|trackName|albums|walkAlbum)/.test(k)).map(k => k + localStorage.getItem(k)).sort().join('|'));
  ok(st === after, '기록은 읽기만');
  noErr(page, '지구 카드 누르기');
});
await test('저장이 안 되면 화면에 무엇·까닭·할 일 · 합치기는 아무것도 안 바꿈 · 실패 알림은 모두 창으로 (판 -462)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.parse('2025-01-09T09:00:00+08:00'), D = 864e5;
    ['walk_f1', 'walk_f2'].forEach((id, i) => { set('track:' + id, [[22.3, 114.1, t0 + i * D], [22.31, 114.11, t0 + i * D + 3600e3]]); set('trackName:' + id, '홍콩 ' + (i + 1) + '일차'); });
    set('albums', [{ id: 'album_keep', name: '있던 여행', days: [], at: 1 }]);
    let n = 0; try { for (;; n++) localStorage.setItem('zzF' + n, 'y'.repeat(200000)); } catch {} try { for (let j = 0; ; j++) localStorage.setItem('zzG' + j, 'y'.repeat(500)); } catch {}
    const id = __T.albumJoin(['walk_f1', 'walk_f2'], '홍콩');
    const sheet = document.querySelector('.save-fail'), txt = sheet ? sheet.textContent : '';
    const albums = JSON.parse(localStorage.getItem('albums')), wa = localStorage.getItem('walkAlbum:walk_f1');
    for (let i = 0; i <= n; i++) localStorage.removeItem('zzF' + i); for (let j = 0; j < 20000; j++) localStorage.removeItem('zzG' + j);
    document.querySelectorAll('.save-fail').forEach(x => x.remove());
    __T.toast('링크를 만들지 못했어요 · 인터넷을 확인하고 다시 눌러 주세요'); const t2 = (document.querySelector('.save-fail') || {}).textContent || '';
    document.querySelectorAll('.save-fail').forEach(x => x.remove());
    __T.toast('사진 3장을 넣었어요'); const t3 = !!document.querySelector('.save-fail') + '|' + ((document.querySelector('.toast') || {}).textContent || '');
    return { id, txt, albums: albums.map(a => a.id), wa, t2, t3 };
  });
  ok(r.id === null && r.wa == null && JSON.stringify(r.albums) === '["album_keep"]', '저장이 안 되면 합치기는 아무것도 안 바꿔요: ' + JSON.stringify(r));
  ok(/안 됐어요/.test(r.txt) && /안 된 것: 여행 묶음/.test(r.txt) && /가득 찼어요/.test(r.txt) && /껐다가 다시 켜/.test(r.txt), '화면에 무엇·까닭·할 일: ' + r.txt.slice(0, 200));
  ok(/안 된 것: 링크를 만들지 못했어요/.test(r.t2) && /까닭: 인터넷/.test(r.t2) && /와이파이/.test(r.t2), '실패 알림은 창으로(까닭·할 일): ' + r.t2.slice(0, 160));
  ok(r.t3 === 'false|사진 3장을 넣었어요', '된 일은 예전처럼 잠깐 글로: ' + r.t3);
});

await test('기록 길은 큰 저장소(IndexedDB)로 · 작은 칸이 가득 차도 여행 묶음 저장 (판 -461)', async page => {
  await page.addInitScript(() => { if (sessionStorage.getItem('mig0')) return; sessionStorage.setItem('mig0', 1);
    const t0 = Date.parse('2024-05-01T09:00:00+09:00'), tr = []; for (let i = 0; i < 20; i++) tr.push([37.5 + i * 0.001, 127, t0 + i * 60000]);
    localStorage.setItem('track:walk_mig', JSON.stringify(tr)); localStorage.setItem('trackName:walk_mig', JSON.stringify('옮길 기록')); });
  await page.goto(BASE + '?my=1'); await sleep(800);
  const a = await page.evaluate(() => ({ realHas: Object.keys(localStorage).includes('track:walk_mig'), get: !!localStorage.getItem('track:walk_mig'), inList: __T.pastTrips().some(x => x.t === 'walk_mig'), keyed: Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).includes('track:walk_mig') }));
  ok(!a.realHas && a.get && a.inList && a.keyed, '예전 길은 큰 저장소로 옮기고 그대로 읽혀요: ' + JSON.stringify(a));
  // 큰 길 3백만 자를 써도 작은 칸엔 안 들어가고, 여행 묶음(albums)은 저장돼요
  const b = await page.evaluate(() => { const t0 = Date.parse('2024-06-01T09:00:00+09:00'), tr = []; for (let i = 0; i < 60000; i++) tr.push([37.123456 + i * 1e-6, 127.123456, t0 + i * 1000, 12.5, 1]);
    localStorage.setItem('track:walk_big', JSON.stringify(tr)); localStorage.setItem('track:walk_big2', JSON.stringify(tr));
    const filler = 'x'.repeat(1000000); let n = 0; try { for (; n < 6; n++) localStorage.setItem('zzFill' + n, filler); } catch {}
    const okSet = __T.ls.set('albums', [{ id: 'album_big', name: '큰 여행', mode: 'travel', days: ['walk_big', 'walk_big2'], at: 1 }]);
    const r = { okSet, real: Object.keys(localStorage).filter(k => k.startsWith('track:')).length, big: (localStorage.getItem('track:walk_big') || '').length > 2500000, fill: n };
    for (let i = 0; i < 6; i++) localStorage.removeItem('zzFill' + i); return r; });
  ok(b.okSet && b.real === 0 && b.big, '작은 칸이 차도 묶음 저장·길은 큰 저장소: ' + JSON.stringify(b));
  await page.reload(); await sleep(800);
  const c = await page.evaluate(() => ({ big: (localStorage.getItem('track:walk_big') || '').length > 2500000, mig: !!localStorage.getItem('track:walk_mig') }));
  ok(c.big && c.mig, '다시 켜도 큰 저장소에서 읽어요: ' + JSON.stringify(c));
  const d = await page.evaluate(async () => { localStorage.removeItem('track:walk_mig'); await new Promise(z => setTimeout(z, 200)); return localStorage.getItem('track:walk_mig'); });
  await page.reload(); await sleep(800);
  const e = await page.evaluate(() => localStorage.getItem('track:walk_mig'));
  ok(d == null && e == null, '지운 길은 큰 저장소에서도 지워져요');
  await page.evaluate(() => { localStorage.removeItem('track:walk_big'); localStorage.removeItem('track:walk_big2'); });
});

await test('사진첩 전체 훑기 · 3년 넘은 사진도, 2년 비면 멈춤 · 큰 결과는 큰 저장소로 (판 -459)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const D = 864e5, now = Date.now(), calls = [], ts = [], geo = [];
    for (let y = 0; y < 8; y++) for (let d = 0; d < 365; d += 2) { const t = now - (y * 365 + d) * D; ts.push(t); geo.push([t, 37.4 + (d % 7) * 0.05, 127.1 + (y % 3) * 0.05]); }   // 8년 치
    for (let i = 0; i < 30; i++) { const t = now - 6 * 365 * D + i * 3600000; ts.push(t); geo.push([t, 42.88, -8.54]); }   // 6년 전 산티아고
    localStorage.removeItem('tripScan');
    window.mdNativePhotos = { scan: async (f, t) => { calls.push([f, t]); const I = ts.filter(x => x >= f && x <= t); return { perm: true, ts: I, bk: I.map(() => 0), bn: ['Camera'], geo: geo.filter(g => g[0] >= f && g[0] <= t) }; }, between: async () => [], range: async () => ({ items: [] }) };
    const S = await __T.tripScanRun(false), old = Math.min(...Object.keys(S.n).map(k => Date.parse(k)));
    const inLs = !!localStorage.getItem('tripScan'), mem = __T.tsGet();
    return { years: (now - old) / D / 365, all: S.all, chunks: calls.length, inLs, memDays: Object.keys(mem.n).length, sant: S.geo.some(g => g[1] > 42) };
  });
  ok(r.years > 7.5 && r.all === 1 && r.sant, '3년 넘은 사진까지: ' + JSON.stringify(r));
  ok(r.chunks < 30, '사진 없는 해는 2년 비면 멈춰요: ' + r.chunks);
  ok(!r.inLs && r.memDays > 1000, '큰 결과는 작은 저장 칸 말고 큰 저장소로: ' + JSON.stringify(r));
  await sleep(1500);   // 큰 저장소(IndexedDB)에 다 쓰기 전에 다시 열면 가끔 비어 있었음(시험만 가끔 실패, 판 -647 때 봄)
  await page.goto(BASE + '?my=1'); await sleep(600);
  const back = await page.evaluate(async () => { const S = await __T.tsLoad(); return S && Object.keys(S.n).length; });
  ok(back > 1000, '다시 켜도 큰 저장소에서 읽어요: ' + back);
});

await test('날짜 잃은 사진 · 저장한 날로 여행·앨범을 안 만들고 따로 셈 · 폴더 이름의 해로 그해 여행 추천 · 옛날 사진 길 (판 -660)', async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const D = 864e5, now = Date.now(), saved = Date.parse('2020-12-24T11:35:16Z');
    // 사진첩: 카메라 사진(제 날짜) 40장 + '2018까미노' 폴더에 한꺼번에 저장된 사진 30장(찍은 시각이 지워져 2020-12-24 저장한 때)
    const ts = [], bk = [], lt = [], geo = [];
    for (let i = 0; i < 40; i++) { const t = now - 100 * D - i * 60 * D; ts.push(t); bk.push(0); lt.push(0); geo.push([t, 37.5, 127.0]); }
    for (let i = 0; i < 30; i++) { ts.push(saved + i * 1000); bk.push(1); lt.push(1); }
    localStorage.removeItem('tripScan'); localStorage.removeItem('lostSeen');
    window.mdNativePhotos = { scan: async (f, t) => { const I = ts.map((x, i) => i).filter(i => ts[i] >= f && ts[i] <= t); return { perm: true, ts: I.map(i => ts[i]), bk: I.map(i => bk[i]), bn: ['Camera', '2018까미노'], lt: I.map(i => lt[i]), geo: geo.filter(g => g[0] >= f && g[0] <= t) }; }, between: async () => [], range: async () => ({ items: [] }) };
    const S = await __T.tripScanRun(false), day = '2020-12-24';
    return { lost: S.lost, n: (S.n || {})[day] || 0, al: Object.keys(S.al || {}), ltv: S.ltv, sugs: __T.albSugs(S).map(x => x.alb), L: __T.lostList(S).map(x => [x.a, x.n, x.y]),
      y: [__T.lostYear('2018까미노'), __T.lostYear("'95년 여름"), __T.lostYear('PSSV 팀'), __T.lostYear('20240101'), __T.lostYear('10년 전'), __T.lostYear('30년지기 모임')], nm: [__T.lostNm('1608809716526-7.jpg', saved), __T.lostNm('20181019_101010.jpg', saved), __T.lostNm('1608809716.jpg', saved + 2000)] };
  });
  ok(r.lost && r.lost['2018까미노'] && r.lost['2018까미노']['2020-12-24'] === 30 && r.ltv === 1, '날짜 잃은 사진은 따로 셈: ' + JSON.stringify(r.lost));
  ok(r.n === 0 && !r.al.includes('2018까미노') && !r.sugs.includes('2018까미노'), '저장한 날(2020-12-24)로 여행·앨범 카드를 안 만들어요: ' + JSON.stringify(r));
  ok(JSON.stringify(r.L) === JSON.stringify([['2018까미노', 30, 2018]]), '목록·폴더 이름의 해: ' + JSON.stringify(r.L));
  ok(JSON.stringify(r.y) === JSON.stringify([2018, 1995, 0, 0, 0, 0]), '해 읽기: ' + JSON.stringify(r.y));
  ok(JSON.stringify(r.nm) === JSON.stringify([true, false, true]), '파일 이름 숫자 = 저장 시각: ' + JSON.stringify(r.nm));
  // 내 MPD 여행 칸 맨 위 한 줄 → 보기 → 폴더 → 그해 여행이 추천 · 옛날 사진으로 넣기
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.parse('2018-10-10T09:00:00+02:00'), t1 = Date.parse('2019-05-01T09:00:00+09:00');
    set('track:walk_cam', [[42.88, -8.54, t0], [42.881, -8.541, t0 + 3600000]]); set('trackName:walk_cam', '산티아고 순례길'); set('walkMode:walk_cam', 'travel');
    set('track:walk_jj', [[33.5, 126.5, t1], [33.51, 126.51, t1 + 3600000]]); set('trackName:walk_jj', '제주'); set('walkMode:walk_jj', 'travel');
    set('myView', 'trip'); });
  await page.goto(BASE + '?my=1'); await sleep(1500);
  await page.evaluate(() => { const jpg = async u => { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const g = cv.getContext('2d'), i = +String(u).slice(-1) || 0; g.fillStyle = ['#c33', '#3c3', '#33c', '#cc3'][i % 4]; g.fillRect(0, 0, 16 + i * 4, 24); return new File([await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.8))], 'y.jpg', { type: 'image/jpeg' }); };
    const saved = Date.parse('2020-12-24T11:35:16Z'), items = Array.from({ length: 4 }, (_, i) => ({ uri: 'content://x/' + i, name: (saved + i * 1000) + '-' + i + '.jpg', ts: saved + i * 1000, bucket: '2018까미노', ex: 1, type: 'image/jpeg' }));
    window.mdNativePhotos = { scan: async () => ({ perm: true, ts: [], geo: [] }), between: async () => [], range: async () => ({ items: items.map(x => ({ ...x })) }), small: jpg, blob: jpg }; });
  const line = await page.evaluate(() => { const e = document.querySelector('[data-lost]'); return e ? e.textContent : ''; });
  ok(/날짜를 잃은 사진 30장/.test(line), '여행 칸 맨 위 한 줄: ' + line);
  await page.evaluate(() => document.querySelector('[data-lost] .a').click()); await sleep(300);
  await page.evaluate(() => document.querySelector('[data-lost-alb]').click()); await sleep(2500);
  const pk = await page.evaluate(() => { const B = [...document.querySelectorAll('.sheet .btn.line.full')]; const H = [...document.querySelectorAll('.sheet h2')].map(h => h.textContent); return { rows: B.map(b => b.textContent), title: H[H.length - 1] || '' }; });
  await page.screenshot({ path: '/tmp/lost1.png' });
  ok(/산티아고 순례길.*추천/.test(pk.rows[0] || '') && pk.rows.some(x => /옛날 사진으로 넣기 \(2018년\)/.test(x)), '그해 여행 추천 · 옛날 사진 길: ' + JSON.stringify(pk));
  ok(/2018까미노 · 사진 4장/.test(pk.title), '창 제목: ' + pk.title);
  const seen = await page.evaluate(() => JSON.parse(localStorage.getItem('lostSeen') || '{}'));
  ok(seen['2018까미노'] === 30, '본 뒤엔 한 줄이 다시 안 나와요: ' + JSON.stringify(seen));
  // 고르면 받은 사진과 같은 창(보낸 사람 칸 없이) → 넣기 → 그 여행에
  await page.evaluate(() => [...document.querySelectorAll('.sheet .btn.line.full')][0].click()); await sleep(2500);
  const sh = await page.evaluate(() => { const H = [...document.querySelectorAll('.sheet h2')].map(h => h.textContent); return { title: H[H.length - 1], who: !!document.querySelector('.sheet input[placeholder^="보낸 사람"]'), btn: ([...document.querySelectorAll('.sheet .btn.primary')].pop() || {}).textContent }; });
  ok(/날짜 잃은 사진 4장 · 산티아고 순례길/.test(sh.title) && !sh.who && /4장 넣기/.test(sh.btn), '넣기 창: ' + JSON.stringify(sh));
  await Promise.all([page.waitForNavigation({ timeout: 8000 }).catch(() => {}), page.evaluate(() => [...document.querySelectorAll('.sheet .btn.primary')].pop().click())]); await sleep(1500);
  const put = await page.evaluate(async () => (await __T.photoList('walk_cam')).map(p => ({ nt: p.nt, by: p.by || '', ots: p.ots })));
  ok(put.length === 4 && put.every(p => p.nt && !p.by && p.ots > 0), '그 여행에 들어갔어요(저장한 때는 ots로): ' + JSON.stringify(put));
  // 맞는 여행이 없으면: 옛날 사진으로(폴더 이름의 해·무슨 날을 미리)
  await page.evaluate(async () => { const jpg = async () => { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; return new File([await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.8))], 'y.jpg', { type: 'image/jpeg' }); };
    const saved = Date.parse('2020-12-24T11:35:16Z'), items = Array.from({ length: 4 }, (_, i) => ({ uri: 'content://x/' + i, name: (saved + i * 1000) + '-' + i + '.jpg', ts: saved + i * 1000, bucket: '2018까미노', ex: 1, type: 'image/jpeg' }));
    window.mdNativePhotos = { scan: async () => ({ perm: true, ts: [], geo: [] }), between: async () => [], range: async () => ({ items: items.map(x => ({ ...x })) }), small: jpg, blob: jpg };
    const L = __T.lostList(await __T.tsLoad()); __T.lostOpen(L[0]); }); await sleep(2500);
  await page.evaluate(() => document.querySelector('[data-lost-old]').click()); await sleep(2000);
  const ow = await page.evaluate(() => ({ y: (document.querySelector('input[aria-label="연도"]') || {}).value, ev: (document.querySelector('input[aria-label="무슨 날"]') || {}).value }));
  ok(ow.y === '2018' && ow.ev === '까미노', '옛날 사진 창에 해·무슨 날: ' + JSON.stringify(ow));
});

await test('여행으로 합치기 · 따로 된 날을 여행 하나로, 되돌리기 · 사진첩 창에 찾은 여행·앨범 바로 · 새 앱 깔면 앨범 다시 훑기 (판 -458)', async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(() => { const D = 864e5, t0 = Date.parse('2025-01-09T09:00:00+08:00'), set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    [['walk_cn1', '중국 여행 1일차', 0], ['walk_cn2', '중국 여행 2일차', 1], ['walk_cn3', '중국 여행 3일차', 2], ['walk_cn4', '2025년 1월 12일', 3], ['walk_far', '먼 날', 40]].forEach(([id, nm, d]) => {
      const tr = []; for (let k = 0; k < 8; k++) tr.push([22.3 + k * 0.002, 114.17, t0 + d * D + k * 1800000]); set('track:' + id, tr); set('trackName:' + id, nm); set('walkMode:' + id, 'travel'); });
    set('albums', []); localStorage.setItem('myView', JSON.stringify('trip')); });
  const c = await page.evaluate(() => __T.joinCands('walk_cn2').map(x => x.t));
  ok(JSON.stringify(c) === JSON.stringify(['walk_cn1', 'walk_cn2', 'walk_cn3', 'walk_cn4']), '앞뒤 2주 안만: ' + c.join(','));
  await page.goto(BASE + '?my=1&t=walk_cn2'); await sleep(1200);
  await page.click('button[aria-label="더보기"], .vb-ib[aria-label="더 보기"], button[aria-label="더 보기"]').catch(() => {}); await sleep(400);
  const menu = await page.evaluate(() => [...document.querySelectorAll('.n-row')].map(e => e.textContent).filter(x => /합치기/.test(x)));
  ok(menu.length === 1, '⋯ 에 여행으로 합치기: ' + menu.join('|'));
  await page.evaluate(() => [...document.querySelectorAll('.n-row')].find(b => /여행으로 합치기/.test(b.textContent)).click()); await sleep(400);
  const on = await page.evaluate(() => [...document.querySelectorAll('.jn-list .n-row')].map(r => (r.classList.contains('on') ? '+' : '-') + r.querySelector('h4').textContent));
  ok(JSON.stringify(on) === JSON.stringify(['+중국 여행 1일차', '+중국 여행 2일차', '+중국 여행 3일차', '-2025년 1월 12일']), '같은 이름은 골라져 있어요: ' + on.join(','));
  await page.evaluate(() => [...document.querySelectorAll('.jn-list .n-row')][3].click()); await sleep(200);
  await page.screenshot({ path: '/tmp/join1.png' });
  await page.evaluate(() => [...document.querySelectorAll('.sheet .btn')].find(b => /4개 합치기/.test(b.textContent)).click()); await sleep(400);
  const def = await page.inputValue('#at'); ok(def === '중국 여행', '이름 기본값: ' + def);
  await Promise.all([page.waitForNavigation({ timeout: 5000 }).catch(() => {}), page.press('#at', 'Enter')]); await sleep(1200);
  const j = await page.evaluate(() => { const A = JSON.parse(localStorage.getItem('albums')); return { n: A.length, name: A[0] && A[0].name, days: A[0] && A[0].days, wa: ['walk_cn1', 'walk_cn4', 'walk_far'].map(d => JSON.parse(localStorage.getItem('walkAlbum:' + d))), url: location.search }; });
  ok(j.n === 1 && j.name === '중국 여행' && JSON.stringify(j.days) === JSON.stringify(['walk_cn1', 'walk_cn2', 'walk_cn3', 'walk_cn4']) && j.wa[0] && j.wa[1] && !j.wa[2], '합친 여행: ' + JSON.stringify(j));
  // 이미 있던 여행에 붙이기 + 되돌리기
  const r = await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.parse('2025-01-14T09:00:00+08:00');
    set('track:walk_cn5', [[22.3, 114.17, t0], [22.31, 114.18, t0 + 3600000]]); set('trackName:walk_cn5', '마카오'); set('walkMode:walk_cn5', 'travel');
    const aid = JSON.parse(localStorage.getItem('albums'))[0].id, id = __T.albumJoin([aid, 'walk_cn5'], '');
    const A1 = JSON.parse(localStorage.getItem('albums')); const after = { same: id === aid, n: A1.length, days: A1[0].days.length, name: A1[0].name };
    __T.albumJoinUndo(); const A2 = JSON.parse(localStorage.getItem('albums'));
    return { after, back: { n: A2.length, days: A2[0].days.length, wa5: localStorage.getItem('walkAlbum:walk_cn5') } }; });
  ok(r.after.same && r.after.n === 1 && r.after.days === 5 && r.after.name === '중국 여행' && r.back.n === 1 && r.back.days === 4 && r.back.wa5 == null, '여행에 붙이고 되돌리기: ' + JSON.stringify(r));
  const r2 = await page.evaluate(() => { __T.albumJoinUndo; const A = JSON.parse(localStorage.getItem('albums')); localStorage.setItem('albumJoinUndo', JSON.stringify({ at: 1, A: [], made: A[0].id, id: A[0].id, wa: Object.fromEntries(A[0].days.map(d => [d, null])) }));
    __T.albumJoinUndo(); return { n: JSON.parse(localStorage.getItem('albums')).length, wa: localStorage.getItem('walkAlbum:walk_cn1'), gone: JSON.parse(localStorage.getItem('albumGone') || '[]').length }; });
  ok(r2.n === 0 && r2.wa == null && r2.gone >= 1, '새로 만든 여행 되돌리면 따로 된 기록으로: ' + JSON.stringify(r2));
  // 사진첩 창: 열자마자 지난번 찾은 결과(앨범 목록)·예전 앱 안내
  await page.evaluate(() => { const D = 864e5, k = n => new Date(Date.now() - n * D).toISOString().slice(0, 10), o = {}; for (let i = 0; i < 12; i++) o[k(300)] = 12;
    localStorage.setItem('tripScan', JSON.stringify({ to: Date.now(), at: Date.now(), geo: [], n: {}, al: { 'PSSV 팀': { [k(300)]: 12, [k(200)]: 11 } }, alv: 1 }));
    window.mdNativePhotos = { scan: async () => ({ perm: true, ts: [], geo: [] }), between: async () => [], range: async () => ({ items: [] }) }; });
  await page.evaluate(() => __T.pfOpen()); await sleep(500);
  const pf = await page.evaluate(() => ({ alb: [...document.querySelectorAll('.sheet .pf-list .pf-src b')].map(e => e.textContent), old: !!document.querySelector('.sheet .pf-old') }));
  ok(pf.alb.includes('PSSV 팀') && !pf.old, '창을 열면 앨범이 바로: ' + JSON.stringify(pf));
  await page.screenshot({ path: '/tmp/pf458.png' });
  // 예전 앱(앨범 이름 없음) → 새 앱: 한 달 치로 먼저 묻고 새 앱이면 3년 다시 훑기
  const pr = await page.evaluate(async () => { const D = 864e5, now = Date.now(), calls = [];
    localStorage.setItem('tripScan', JSON.stringify({ to: now, at: now - 13 * 3600000, geo: [], n: {}, alv: -1, alvAt: now }));
    const old = { scan: async (f, t) => { calls.push(['old', Math.round((t - f) / D)]); return { perm: true, ts: [], geo: [] }; } };
    window.mdNativePhotos = old; await __T.tripScanRun(false); __T.tripScanRun.p = null;
    const a1 = JSON.parse(localStorage.getItem('tripScan')).alv;
    window.mdNativePhotos = { scan: async (f, t) => { calls.push(['new', Math.round((t - f) / D)]); const ts = f < now - 200 * D && t > now - 200 * D ? Array.from({ length: 12 }, (_, i) => now - 200 * D + i * 60000) : []; return { perm: true, ts, bk: ts.map(() => 0), bn: ['PSSV 팀'], geo: [] }; } };
    await __T.tripScanRun(false); const S = JSON.parse(localStorage.getItem('tripScan'));
    return { a1, alv: S.al ? S.alv : null, al: Object.keys(S.al || {}), far: calls.filter(c => c[0] === 'new').length }; });
  ok(pr.a1 === -1 && pr.alv === 1 && pr.al.includes('PSSV 팀') && pr.far >= 5, '새 앱이면 바로 3년 다시 훑어요: ' + JSON.stringify(pr));
  // 여행이 30개를 넘어 목록에서 밀려 지워진 오래된 여행 → 켤 때 되살림 · 이제 30개 넘어도 안 밀림
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.parse('2018-10-03T08:00:00+02:00'), D = 864e5;
    for (let i = 0; i < 3; i++) { const id = 'walk_sg' + i; set('track:' + id, [[42.8, -1.6 - i * 0.2, t0 + i * D], [42.81, -1.7 - i * 0.2, t0 + i * D + 3600000]]); set('trackName:' + id, '산티아고 순례길 ' + (i + 1) + '일차'); set('walkMode:' + id, 'travel'); set('walkAlbum:' + id, 'album_sg'); }
    const many = []; for (let i = 0; i < 35; i++) many.push({ id: 'album_x' + i, name: 'x' + i, mode: 'travel', days: [], at: i }); set('albums', many); set('albumGone', []); });
  await page.goto(BASE + '?my=1'); await sleep(1200);
  const h = await page.evaluate(() => { const A = JSON.parse(localStorage.getItem('albums')), g = A.find(a => a.id === 'album_sg'); return { n: A.length, name: g && g.name, days: g && g.days }; });
  ok(h.n === 36 && h.name === '산티아고 순례길' && JSON.stringify(h.days) === JSON.stringify(['walk_sg0', 'walk_sg1', 'walk_sg2']), '밀려 지워진 여행 되살리기: ' + JSON.stringify(h));
});

await test('앨범·폴더 안도 여행 찾기 · 집 근처·위치 없는 사진도 이름 붙인 앨범이면 (판 -457)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => {
    const D = 864e5, day0 = Date.parse('2025-10-15T10:00:00+09:00'), ts = [], bk = [], geo = [];
    const bn = ['Camera', 'PSSV 팀', '가족 나들이', 'KakaoTalk'];
    for (let d = 0; d < 400; d += 3) { ts.push(day0 - 300 * D + d * D); bk.push(0); geo.push([day0 - 300 * D + d * D, 37.40, 127.10]); }   // 집에서 찍은 카메라 사진
    for (const d of [0, 1, 60, 200]) for (let i = 0; i < 12; i++) { ts.push(day0 - d * D + i * 600000); bk.push(1); }   // 1년 가까이 쌓인 팀 앨범(위치 없음)
    for (let i = 0; i < 15; i++) { ts.push(day0 - 100 * D + i * 900000); bk.push(2); }   // 하루 나들이 앨범(집 근처)
    for (let i = 0; i < 30; i++) { ts.push(day0 - 50 * D + i * 60000); bk.push(3); }   // 카톡 받은 사진은 앨범으로 안 봐요
    const order = ts.map((t, i) => i).sort((a, b) => ts[a] - ts[b]);
    window.mdNativePhotos = { scan: async (f, t) => { const I = order.filter(i => ts[i] >= f && ts[i] <= t); return { perm: true, ts: I.map(i => ts[i]), bk: I.map(i => bk[i]), bn, geo: geo.filter(g => g[0] >= f && g[0] <= t) }; }, between: async () => [], range: async () => ({ items: [] }) };
    localStorage.removeItem('tripScan');
    const S = await __T.tripScanRun(false);
    const all = __T.albSugs(S).map(x => x.nm + '|' + x.days + '|' + x.ph), auto = __T.sugAll(S).map(x => x.nm);
    // 컴퓨터 폴더: 이름 붙인 폴더 → 앨범, 연도·테이크아웃 폴더는 건너뛰기
    const pa = ['Takeout/Google 포토/Photos from 2024/a.jpg', '사진/2024/제주 가족여행/a.jpg', '제주 가족여행/2024-05-01/a.jpg', 'DCIM/Camera/a.jpg'].map(__T.pfAlb);
    const T0 = Date.parse('2024-05-01T10:00:00+09:00'), it = (n, p, d, lat) => ({ name: n, src: { path: p }, ts: T0 + d * D + n.length * 60000, lat: lat == null ? null : lat, lng: lat == null ? null : 127.1, alb: __T.pfAlb(p) });
    const items = [it('a.jpg', '동네 산책/a.jpg', 0, null), it('bb.jpg', '동네 산책/bb.jpg', 0, null), it('ccc.jpg', '동네 산책/ccc.jpg', 0, 37.4), it('d.jpg', 'Photos from 2024/d.jpg', 30, 37.4)];
    const pf = __T.pfFind(items).map(x => (x.alb || '-') + '|' + x.nm + '|' + x.ph);
    return { al: Object.keys(S.al || {}), alv: S.alv, all, auto, pa, pf };
  });
  ok(r.alv === 1 && r.al.includes('PSSV 팀') && r.al.includes('가족 나들이') && !r.al.includes('Camera') && !r.al.includes('KakaoTalk'), '앨범 이름을 모아야 해요(카메라·카톡 빼고): ' + JSON.stringify(r.al));
  ok(r.all.some(x => /^가족 나들이\|1\|15$/.test(x)), '집 근처 하루 나들이 앨범도 통째로: ' + r.all.join(' / '));
  ok(r.all.filter(x => /^PSSV 팀 · /.test(x)).length === 3 && r.all.some(x => /^PSSV 팀 · .*\|2\|24$/.test(x)), '긴 팀 앨범은 찍은 날 묶음마다: ' + r.all.join(' / '));
  ok(r.auto.includes('가족 나들이') && !r.auto.includes('PSSV 팀') && r.auto.some(x => /^PSSV 팀 · \d/.test(x)), '저절로 카드: 2주 안 앨범은 통째로, 긴 앨범 날은 날짜 붙은 그날 이야기로 (판 -655): ' + r.auto.join(' / '));
  ok(JSON.stringify(r.pa) === JSON.stringify(['', '제주 가족여행', '제주 가족여행', '']), '폴더 이름: ' + JSON.stringify(r.pa));
  ok(r.pf.some(x => x === '동네 산책|동네 산책|3'), '컴퓨터 폴더 이름으로 묶기(집 근처·위치 없는 사진도): ' + r.pf.join(' / '));
  const m = await page.evaluate(async () => {
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const f = new File([await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.8))], 'x.jpg', { type: 'image/jpeg' });
    const t = Date.parse('2025-07-05T11:00:00+09:00'), items = [0, 1, 2].map(i => ({ name: 'p' + i + '.jpg', f, ts: t + i * 600000, lat: null, lng: null }));
    const no = await __T.ptMake(items.map(x => ({ ...x })), '팀 행사', null, () => {});
    const yes = await __T.ptMake(items, '팀 행사', null, () => {}, [37.4, 127.1]);
    return { no: no.err, yes: yes.err || '', name: yes.name, ph: yes.ph };
  });
  ok(m.no === 'noloc' && !m.yes && m.name === '팀 행사' && m.ph === 3, '위치 없는 앨범 사진은 집 자리에(짐작) 만들어요: ' + JSON.stringify(m));
  // 화면: 지난 사진에서 여행 찾기 → 이 휴대폰 사진첩 → 앨범 목록 → 앨범을 누르면 그 앨범 이야기 카드
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => __T.pfOpen()); await sleep(300);
  await page.evaluate(() => [...document.querySelectorAll('.pf-src')].find(e => /이 휴대폰 사진첩/.test(e.textContent)).click()); await sleep(1500);
  const rows = await page.evaluate(() => [...document.querySelectorAll('.sheet .pf-src')].map(e => e.querySelector('b').textContent));
  ok(rows.includes('PSSV 팀') && rows.includes('가족 나들이'), '앨범 목록: ' + rows.join(' / '));
  await page.screenshot({ path: '/tmp/alb1.png' });
  await page.evaluate(() => [...document.querySelectorAll('.sheet .pf-src')].find(e => /PSSV 팀/.test(e.textContent)).click()); await sleep(800);
  const cards = await page.evaluate(() => [...document.querySelectorAll('.sheet .n-rc h3')].map(e => e.textContent));
  ok(cards.length === 3 && cards.every(c => /^PSSV 팀 · /.test(c)), '앨범 이야기 카드: ' + cards.join(' / '));
  await page.screenshot({ path: '/tmp/alb2.png' });
});

await test('내 MPD 사진 카드 · 여행 이름은 사진 위, 기간(년도)·거리·사진 수도 사진 안 (판 -455)', async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = 864e5, t0 = Date.parse('2025-09-15T09:00:00+09:00');
    const ids = [0, 1, 2, 3].map(i => { const id = 'walk_cd' + i, tr = []; for (let k = 0; k < 10; k++) tr.push([37.75 + k * 0.002, 128.9, t0 + i * D + k * 300000]); set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '워케이션 ' + (i + 1) + '일차'); set('walkAlbum:' + id, 'album_cd'); return id; });
    set('albums', [{ id: 'album_cd', name: '워케이션', mode: 'travel', days: ids, at: 1 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const g = cv.getContext('2d'); g.fillStyle = '#4a8'; g.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.8));
    for (let i = 0; i < 3; i++) await __T.photoPut({ id: 'pcd' + i, t: ids[0], ts: t0 + i * 60000, lat: 37.75, lng: 128.9, blob: b, thumb: '' }); });
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const tabBtn = await page.$('button:has-text("여행")'); if (tabBtn) { await tabBtn.click(); await sleep(2500); }
  // 판 -637: 여행 칸은 큰 카드(.gl-big) — 이름·기간(년도)·n박 m일은 사진 위 아래쪽 글
  const c = await page.evaluate(() => { const e = [...document.querySelectorAll('.gl-big')].find(x => /워케이션/.test(x.textContent)); return e && { nm: e.querySelector('.tx b').textContent, sm: e.querySelector('.tx small').textContent, ph: e.querySelector('.im').classList.contains('on'), white: !!e.querySelector('h3') }; });
  ok(c, '사진 카드가 있어야 해요');
  ok(c.nm === '워케이션', '사진 위 이름: ' + c.nm);
  ok(/^2025년 9월 15일 ~ 18일/.test(c.sm) && /3박 4일/.test(c.sm), '기간에 년도와 n박 m일: ' + c.sm);
  ok(c.ph, '대표 사진이 깔려요: ' + JSON.stringify(c));
  ok(/3박 4일 · 사진 3장/.test(c.sm), '판 -652 카드에 사진 장수: ' + c.sm);
  await page.screenshot({ path: '/tmp/card455.png' });
});

await test('찾은 여행은 저절로 기록이 돼요 · 서류 사진뿐인 묶음은 빼고 보던 화면 그대로 (판 -653)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => {
    const D = 864e5, day = t => new Date(t).toISOString().slice(0, 10), geo = [], n = {};
    for (let i = 40; i < 100; i++) { const t = Date.parse('2025-01-01T03:00:00Z') + i * D; geo.push([t, 37.5 + (i % 3) * 0.001, 127.0]); n[day(t)] = 3; }
    const A = Date.parse('2025-05-01T01:00:00Z'), B = Date.parse('2025-07-10T01:00:00Z');
    for (let k = 0; k < 2; k++) { geo.push([A + k * D, 35.15, 129.05]); n[day(A + k * D)] = 12; }
    geo.push([B, 33.45, 126.55]); n[day(B)] = 12;
    localStorage.setItem('tripScan', JSON.stringify({ to: Date.now(), at: Date.now(), geo, n, al: {}, alv: 1, all: 1 }));
    const mk = col => new Promise(z => { const c = document.createElement('canvas'); c.width = 320; c.height = 240; const g = c.getContext('2d'); if (col === 'paper') { g.fillStyle = '#fff'; g.fillRect(0, 0, 320, 240); g.fillStyle = '#222'; for (let y = 10; y < 240; y += 14) g.fillRect(20, y, 260, 3); } else { for (let x = 0; x < 320; x += 20) { g.fillStyle = `hsl(${x},60%,${30 + (x % 40)}%)`; g.fillRect(x, 0, 20, 240); } g.fillStyle = '#4af'; g.fillRect(0, 0, 320, 80); } c.toBlob(z, 'image/jpeg', 0.8); });
    const good = await mk('g'), paper = await mk('paper');
    window.mdNativePhotos = { range: async (a, b) => { const out = []; for (let t = a; t <= b; t += 1800000) { if (t >= A - 3600000 && t <= A + 2 * D) out.push({ uri: 'g' + t, ts: t, lat: 35.15 + (t % 7) * 1e-4, lng: 129.05, name: 'x.jpg' }); if (t >= B - 3600000 && t <= B + 12 * 3600000) out.push({ uri: 'p' + t, ts: t, lat: 33.45, lng: 126.55, name: 'y.jpg' }); } return { items: out.filter(x => x.ts >= a && x.ts <= b) }; },
      small: async u => u[0] === 'p' ? paper : good, blob: async u => u[0] === 'p' ? paper : good, between: async () => [] };
  });
  const u0 = page.url();
  await page.evaluate(() => __T.tripAuto());
  const r = await page.evaluate(() => ({ made: __T.ls.get('tripAutoMade', []), gone: __T.ls.get('tripSugGone', []), al: __T.albumsLoad().map(a => (a.days || []).length), sheets: document.querySelectorAll('.sheet-bg').length }));
  ok(r.made.length === 1 && r.al.join() === '2', '부산 이틀 여행 하나만 만들어요: ' + JSON.stringify(r));
  ok(!r.gone.includes('2025-07-10~2025-07-10') && r.gone.includes('2025-05-01~2025-05-02'), '서류 묶음은 카드로 남고(저절로만 안 함), 만든 것은 표시: ' + r.gone);
  ok(await page.evaluate(() => !!(__T.ls.get('tripAutoSkip', {}) || {})['2025-07-10~2025-07-10']), '서류 묶음은 저절로 건너뜀 표시');
  // 점검자: 저절로 만든 여행을 지우고 날짜 범위가 조금 바뀌어도 다시 안 만들어요
  const again = await page.evaluate(async () => { localStorage.setItem('albums', '[]'); const S = JSON.parse(localStorage.getItem('tripScan')); return __T.tripAutoList(S).map(s => s.key); });
  ok(!again.some(k => k.startsWith('2025-05')), '지운 뒤 다시 찾아도 안 만듦: ' + again);
  ok(page.url() === u0 && r.sheets === 0, '보던 화면 그대로');
  await page.goto(BASE + '?my=1'); await sleep(1500); const tb = await page.$('button:has-text("여행")'); if (tb) { await tb.click(); await sleep(2000); }
  ok(/이야기 1개를 만들었어요/.test(await page.evaluate(() => (document.querySelector('.js-line') || {}).textContent || '')), '여행 칸 맨 위 한 줄');
});

await test('집 근처 날·앨범 날도 그날 이야기 카드 · 저절로는 안 만들어요 (판 -655·-669)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(() => {
    const D = 864e5, day = t => new Date(t).toISOString().slice(0, 10), geo = [], n = {}, al = { 'PSSV 팀': {} };
    for (let i = 40; i < 100; i++) { const t = Date.parse('2025-01-01T03:00:00Z') + i * D; geo.push([t, 37.5 + (i % 3) * 0.001, 127.0]); n[day(t)] = 3; }
    const d0 = Math.floor(Date.now() / D) * D, H = d0 - 60 * D + 3 * 3600000, T = d0 - 56 * D + 3 * 3600000, O = d0 - 500 * D + 3 * 3600000;   // 최근 집 근처 날 둘(하나는 팀 앨범이 대부분), 사진 2장뿐인 날, 1년 넘은 날
    n[day(H)] = 15; n[day(T)] = 20; al['PSSV 팀'][day(T)] = 18; n[day(d0 - 53 * D)] = 2; n[day(O)] = 30;
    window.__k = { H: day(H), T: day(T), S2: day(d0 - 53 * D), O: day(O) };
    // 점검자: 여러 날에 걸친 기록의 둘째 날은 이미 기록이 있는 날
    const R0 = d0 - 70 * D + 3 * 3600000; n[day(R0 + D)] = 25; window.__k.R = day(R0 + D);
    localStorage.setItem('track:walk_cmp', JSON.stringify([[37.5, 127, R0], [37.51, 127, R0 + D + 3600000]])); localStorage.setItem('walkMode:walk_cmp', JSON.stringify('camp'));
    localStorage.setItem('tripScan', JSON.stringify({ to: Date.now(), at: Date.now(), geo, n, al, alv: 1, all: 1 }));
    window.__good = new Promise(z => { const c = document.createElement('canvas'); c.width = 320; c.height = 240; const g = c.getContext('2d'); for (let x = 0; x < 320; x += 20) { g.fillStyle = `hsl(${x},60%,40%)`; g.fillRect(x, 0, 20, 240); } c.toBlob(z, 'image/jpeg', 0.8); });
    window.mdNativePhotos = { range: async (a, b) => { const out = []; for (const s of [H, T]) for (let k = 0; k < 4; k++) { const t = s + k * 1200000; if (t >= a && t <= b) out.push({ uri: 'g' + t, ts: t, lat: 37.5005, lng: 127.0005, name: 'h' + k + '.jpg' }); } return { items: out }; },
      small: async () => window.__good, blob: async () => window.__good, between: async () => [] };
  });
  const K = await page.evaluate(() => window.__k);
  const L = await page.evaluate(() => __T.tripFind(__T.tsGet() || JSON.parse(localStorage.getItem('tripScan')), 1).map(s => ({ k: s.key, d: !!s.daily, nm: s.nm || '' })));
  ok(L.some(s => s.k === 'dy:' + K.H && s.d) && L.some(s => s.k === 'dy:' + K.T && /^PSSV 팀 · /.test(s.nm)), '집 근처 날과 앨범 날을 그날 이야기로 찾아요: ' + JSON.stringify(L));
  ok(!L.some(s => s.k === 'dy:' + K.S2), '사진 2장뿐인 날은 안 찾아요');
  ok(!L.some(s => s.k === 'dy:' + K.R), '여러 날 기록이 걸친 날은 안 찾아요');
  // 판 -669 사용자 '너무 무리하게 많은 기록을 양산해. 계속 돌아가고': 그날 이야기는 저절로 안 만들어요(누를 때만)
  const al = await page.evaluate(() => __T.tripAutoList(__T.tsGet() || JSON.parse(localStorage.getItem('tripScan'))).map(s => s.key));
  ok(!al.some(k => /^dy:/.test(k)), '그날 이야기는 저절로 만들기 목록에 없어요: ' + al);
  await page.evaluate(() => __T.tripAuto());
  const r = await page.evaluate(() => (__T.ls.get('tripAutoMade', []) || []).length);
  ok(r === 0, '저절로 만든 하루 기록 없음: ' + r);
  // 하던 저절로 그날 이야기 일(ptJob q)은 이어 하지 않고 지워요
  const j = await page.evaluate(k => { __T.ls.set('ptJob', { q: 1, at: Date.now(), n: 0, s: { key: 'dy:' + k, daily: 1, a: k, b: k } }); __T.ptJobResume(); return __T.ls.get('ptJob', null); }, K.H);
  ok(!j, '하던 그날 이야기 일은 멈춰요: ' + JSON.stringify(j));
});

await test('여행 나누기 · 둘로 나누고 되돌리기, 찾은 여행은 집에 다녀오면 따로 (판 -454)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = 864e5, t0 = Date.parse('2025-09-15T09:00:00+09:00');
    const P = [[37.75, 128.9], [37.76, 128.88], [36.57, 128.73], [36.56, 128.72]];   // 강릉 둘, 안동 둘
    const ids = P.map((p, i) => { const id = 'walk_sp' + i, tr = []; for (let k = 0; k < 10; k++) tr.push([p[0] + k * 0.001, p[1], t0 + i * D + k * 60000]); set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '워케이션 ' + (i + 1) + '일차'); set('walkAlbum:' + id, 'album_sp'); return id; });
    set('albums', [{ id: 'album_sp', name: '워케이션', mode: 'travel', days: ids, at: 1 }]); });
  await page.goto(BASE + '?my=1&t=album_sp&full=1'); await sleep(1500);
  await page.click('button[aria-label="더보기"], .vb-ib[aria-label="더 보기"], button[aria-label="더 보기"]').catch(() => {});
  await sleep(300);
  const hasMenu = await page.evaluate(() => [...document.querySelectorAll('.n-row')].some(e => /여행 나누기/.test(e.textContent)));
  ok(hasMenu, '⋯ 에 여행 나누기가 있어야 해요');
  await page.evaluate(() => [...document.querySelectorAll('.n-row')].find(e => /여행 나누기/.test(e.textContent)).click()); await sleep(300);
  await page.evaluate(() => [...document.querySelectorAll('.sheet[aria-label="여행 나누기"] .n-row')][2].click()); await sleep(300);
  await page.fill('#at', '안동 여행');
  await Promise.all([page.waitForNavigation({ timeout: 15000 }).catch(() => {}), page.keyboard.press('Enter')]); await sleep(1200);
  const r = await page.evaluate(() => { const A = JSON.parse(localStorage.getItem('albums')); const a = A.find(x => x.id === 'album_sp'), b = A.find(x => x.id !== 'album_sp');
    return { a: a && a.days, b: b && b.days, bn: b && b.name, w: JSON.parse(localStorage.getItem('walkAlbum:walk_sp3')) === (b && b.id), url: location.search }; });
  ok(r.a.join() === 'walk_sp0,walk_sp1' && r.b.join() === 'walk_sp2,walk_sp3' && r.bn === '안동 여행' && r.w && r.url.includes(r.b && 'album_'), '둘로 나눠야 해요: ' + JSON.stringify(r));
  // 클라우드에 예전 묶음이 남아 있어도 다시 붙지 않아요
  const again = await page.evaluate(() => { __T.albumsMergeIn([{ id: 'album_sp', name: '워케이션', days: ['walk_sp0', 'walk_sp1', 'walk_sp2', 'walk_sp3'] }]); return JSON.parse(localStorage.getItem('albums')).find(x => x.id === 'album_sp').days.join(); });
  ok(again === 'walk_sp0,walk_sp1', '예전 묶음이 다시 붙으면 안 돼요: ' + again);
  const u = await page.evaluate(() => { __T.albumSplitUndo(); const A = JSON.parse(localStorage.getItem('albums')); return { n: A.length, d: A[0].days.length, w: JSON.parse(localStorage.getItem('walkAlbum:walk_sp3')) }; });
  ok(u.n === 1 && u.d === 4 && u.w === 'album_sp', '되돌리면 하나로: ' + JSON.stringify(u));
  const f = await page.evaluate(() => { const D = 864e5, t0 = Date.parse('2024-09-15T10:00:00+09:00'), geo = [];
    for (let i = 0; i < 60; i++) geo.push([t0 - (i + 3) * 3 * D, 37.55, 126.98]);   // 집(서울)
    geo.push([t0, 37.75, 128.9], [t0 + 3 * 3600e3, 37.76, 128.88], [t0 + D, 37.75, 128.9]);   // 강릉 이틀
    geo.push([t0 + D + 10 * 3600e3, 37.55, 126.98]);   // 그날 밤 집
    geo.push([t0 + 2 * D, 36.57, 128.73], [t0 + 3 * D, 36.56, 128.72]);   // 안동 이틀
    const n = {}; for (const g of geo) { const k = new Date(g[0]); const ks = `${k.getFullYear()}-${String(k.getMonth() + 1).padStart(2, '0')}-${String(k.getDate()).padStart(2, '0')}`; n[ks] = (n[ks] || 0) + 6; }
    return __T.tripFind({ geo, n }).map(s => s.a + '~' + s.b); });
  ok(f.length === 2, '집에 다녀오면 다른 여행 둘: ' + JSON.stringify(f));
});
await test('다닌 나라 수는 나라 기억이 지워져도 줄지 않아요 (판 -451)', async page => {
  await page.route(u => u.hostname === 'nominatim.openstreetmap.org', r => new Promise(() => {}));   // 다시 찾는 중(답 없음)
  await page.goto(BASE + '?my=1');
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const mk = (id, la, ln, t0) => { const tr = []; for (let i = 0; i < 20; i++) tr.push([la + i * 0.001, ln + i * 0.001, t0 + i * 120000]); set('track:' + id, tr); set('walkMode:' + id, 'travel'); };
    mk('walk_c1', 29.05, 110.48, Date.parse('2026-11-24T09:00:00+09:00')); mk('walk_c2', 34.69, 135.5, Date.parse('2026-04-10T10:00:00+09:00')); mk('walk_c3', 37.58, 126.96, Date.parse('2026-10-01T08:00:00+09:00'));
    set('ccCell', { '29,110.5': 'cn', '34.5,135.5': 'jp', '35,135.5': 'jp', '37.5,127': 'kr', '37.5,126.5': 'kr' }); set('myView', 'trip'); });
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const a = await page.evaluate(() => (document.querySelector('.ws-fl b') || {}).textContent);
  await page.evaluate(() => { localStorage.setItem('ccCell', JSON.stringify({ '29,110.5': 'cn' })); });   // 저장 칸 비우기로 나라 기억이 거의 지워짐
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const b = await page.evaluate(() => ({ n: (document.querySelector('.ws-fl b') || {}).textContent, cache: __T.LS_CACHE || null }));
  ok(a === '3개 나라' && b.n === '3개 나라', '나라 수가 그대로여야 해요: ' + a + ' → ' + JSON.stringify(b));
});

// 판 -420 내 MPD 모드별 → 판 -675 전체 · 여행 · 산행 · 러닝 · 일상
await test('내 MPD: 전체·여행·산행·러닝·일상으로 나눠 보기 (판 -675)', async page => {
  await seed(page);   // trek 하나
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 3 * 864e5;
    const mk = (id, mode, nm, k) => { const tr = []; for (let i = 0; i < 30; i++) tr.push([37.5 + i * 0.0004, 127 + i * 0.0002, t0 + k * 864e5 / 4 + i * 20000]); set('track:' + id, tr); set('walkMode:' + id, mode); set('trackName:' + id, nm); };
    mk('walk_ml_run', 'run', '아침 러닝', 1); mk('walk_ml_date', 'date', '한강 데이트', 2); mk('walk_ml_tr1', 'travel', '부산 1일차', 3); mk('walk_ml_tr2', 'travel', '부산 2일차', 4);
    set('walkAlbum:walk_ml_tr1', 'album_ml'); set('walkAlbum:walk_ml_tr2', 'album_ml'); set('albums', [{ id: 'album_ml', name: '부산 여행', mode: 'travel', days: ['walk_ml_tr1', 'walk_ml_tr2', 'walk_ml_bad', 'walk_ml_trun'], at: 1 }]);
    mk('walk_ml_bad', 'hike', '부산 3일차', 5); set('walkNote:walk_ml_bad', '사진으로 거꾸로 만든 기록'); set('walkAlbum:walk_ml_bad', 'album_ml');   // 사진으로 만든 여행 날에 잘못 붙은 '등산'
    mk('walk_ml_trun', 'run', '바닷가 달리기', 6); set('walkAlbum:walk_ml_trun', 'album_ml');   // 여행 가서 달린 것
    mk('walk_ml_hike', 'hike', '뒷산 산행', 0); mk('walk_ml_pack', 'backpack', '능선 백패킹', 7); mk('walk_ml_bike', 'bike', '강변 자전거', 8);
    set('myView', 'cal'); localStorage.removeItem('myTabs5'); });   // 예전에 달력을 보던 휴대폰
  page.errs = [];
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const tabs = await page.evaluate(() => [...document.querySelectorAll('.n-seg button')].map(b => b.textContent));
  ok(tabs.join(',') === '전체,여행,산행,러닝·자전거,일상', '탭(자전거 기록도 있으면 러닝·자전거): ' + tabs.join(','));
  const see = async nm => { if (nm) await page.evaluate(nm => [...document.querySelectorAll('.n-seg button')].find(b => b.textContent.startsWith(nm)).click(), nm); await sleep(400);
    return page.evaluate(() => ({ on: (document.querySelector('.n-seg .on') || {}).textContent, txt: document.querySelector('#app').innerText, run: document.querySelectorAll('.al-run').length, hill: [...document.querySelectorAll('.al-hill b')].map(e => e.textContent), cal: !!document.querySelector('.cal'), wide: document.documentElement.scrollWidth > innerWidth + 1 })); };
  let v = await see(''); ok(v.on === '전체', '예전에 달력을 보던 휴대폰도 처음엔 전체 탭: ' + v.on);
  if (v.cal) { await page.click('.al-flip'); await sleep(400); v = await see(''); }
  ok(!v.cal && ['부산 여행', '시험 걷기', '한강 데이트', '뒷산 산행', '능선 백패킹'].every(n => v.txt.includes(n)) && !/부산 1일차|부산 3일차/.test(v.txt) && v.run >= 1 && !v.wide, '전체 = 모든 기록, 여행은 한 장·러닝은 달마다 한 장: ' + v.txt.slice(0, 500));
  await page.click('.al-flip'); await sleep(400); v = await see(''); ok(v.cal, '전체 탭 안에서 달력으로');
  await page.click('.al-flip'); await sleep(400); v = await see(''); ok(!v.cal, '다시 목록으로');
  v = await see('여행'); ok(/부산 여행/.test(v.txt) && !/부산 1일차/.test(v.txt) && !/아침 러닝/.test(v.txt), '여행 탭엔 여행 한 장만');
  v = await see('산행'); ok(v.hill.includes('뒷산 산행') && v.hill.includes('능선 백패킹') && !v.hill.includes('부산 3일차') && !/시험 걷기|한강 데이트/.test(v.txt), '산행 탭: 산행과 백패킹, 사진으로 만든 여행 날에 잘못 붙은 등산은 뺌: ' + JSON.stringify(v.hill));
  await page.evaluate(() => localStorage.setItem('walkKind:walk_ml_bad', '1')); await page.goto(BASE + '?my=1'); await sleep(1500);
  v = await see('산행'); ok(v.hill.includes('부산 3일차') && /부산 여행 중/.test(v.txt), '사람이 산행이라고 고르면 나오고 어느 여행 중인지도: ' + JSON.stringify(v.hill));
  await page.evaluate(() => localStorage.removeItem('walkKind:walk_ml_bad'));
  v = await see('러닝'); await page.evaluate(() => document.querySelectorAll('.al-run').forEach(d => { d.open = true; })); await sleep(300); v = await see('');
  ok(v.run >= 1 && ['아침 러닝', '바닷가 달리기', '강변 자전거'].every(n => v.txt.includes(n)) && /부산 여행 중/.test(v.txt), '러닝 탭: 달마다 한 장, 여행 가서 달린 것도: ' + v.txt.slice(0, 400));
  v = await see('일상'); ok(/한강 데이트/.test(v.txt) && /시험 걷기/.test(v.txt) && !/뒷산 산행|아침 러닝/.test(v.txt), '일상 탭: 데이트·걷기');
  noErr(page, '내 MPD 다섯 탭');
});
await test('내 MPD: 사진으로 만든 여행도 사람이 등산으로 고르면 산행 탭에 · 걷기로 오른 산도 길이 남음 (판 -675 점검자)', async page => {
  await page.goto(BASE + '?my=1');
  await page.evaluate(() => { const S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = 864e5, t0 = Date.now() - 9 * D;
    const mk = (i, m, n, k) => { const tr = []; for (let j = 0; j < 30; j++) tr.push([37.5 + j * 0.0004, 127 + j * 0.0002, t0 + k * D + j * 60000]); S('track:' + i, tr); S('walkMode:' + i, m); S('trackName:' + i, n); };
    mk('walk_a1', 'travel', '설악 1일차', 0); mk('walk_a2', 'travel', '설악 2일차', 1); for (const i of ['walk_a1', 'walk_a2']) { S('walkNote:' + i, '사진으로 거꾸로 만든 기록'); S('walkAlbum:' + i, 'album_a'); }
    S('albums', [{ id: 'album_a', name: '설악 여행', mode: 'travel', days: ['walk_a1', 'walk_a2'], at: 1 }]); S('walkMode:album_a', 'travel');
    mk('walk_w', 'trek', '동네 산', 4); S('walkSummits:walk_w', [{ n: '인왕산', e: 338, lat: 37.505, lng: 127.002, ts: t0 + 4 * D + 600000 }]); S('myTabs5', 1); S('myView', 'hike'); });
  page.errs = [];
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const a = await page.evaluate(() => document.querySelector('#app').innerText);
  ok(/지금까지 오른 산 1곳/.test(a) && /예시/.test(a), '산행 기록이 없어도 걷기로 오른 산으로 가는 줄: ' + a.slice(0, 200));
  await page.evaluate(() => { __T.editMD(__T.pastTrips().find(x => x.t === 'album_a')); }); await sleep(400);
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg .mode')].find(b => /등산/.test(b.textContent)).click()); await sleep(200);
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].find(b => b.textContent === '저장').click()); await sleep(2500);
  const h = await page.evaluate(() => [...document.querySelectorAll('.al-hill b')].map(e => e.textContent));
  ok(h.includes('설악 1일차') && h.includes('설악 2일차'), '사람이 고른 등산은 산행 탭에 나와요: ' + JSON.stringify(h));
  noErr(page, '사람이 고른 종류');
});
await test('내 MPD: 기록이 없는 탭엔 예시 · 꾹 눌러 종류 바꾸기 (판 -675)', async page => {
  await page.goto(BASE + '?my=1');
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 864e5, tr = []; for (let i = 0; i < 30; i++) tr.push([37.5 + i * 0.0004, 127, t0 + i * 20000]);
    set('track:walk_kd', tr); set('walkMode:walk_kd', 'daily'); set('trackName:walk_kd', '동네 한 바퀴'); set('myView', 'life'); set('myTabs5', 1); });
  page.errs = [];
  await page.goto(BASE + '?my=1'); await sleep(1200);
  const go = async nm => { await page.evaluate(nm => [...document.querySelectorAll('.n-seg button')].find(b => b.textContent === nm).click(), nm); await sleep(300); return page.evaluate(() => document.querySelector('#app').innerText); };
  for (const n of ['여행', '산행', '러닝']) { const t = await go(n); ok(/예시/.test(t) && !/동네 한 바퀴/.test(t), n + ' 탭은 비어도 예시가 보여요: ' + t.slice(0, 160)); }
  ok(!/예시/.test(await go('일상')), '기록이 있는 탭엔 예시가 없어요');
  await page.evaluate(() => __T.kindSheet('walk_kd')); await sleep(400);
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].find(b => /등산|산행/.test(b.textContent)).click()); await sleep(1500);
  const k = await page.evaluate(() => ({ m: localStorage.getItem('walkMode:walk_kd'), k: localStorage.getItem('walkKind:walk_kd'), n: localStorage.getItem('trackName:walk_kd') }));
  ok(k.m === '"hike"' && k.k && k.n === '"동네 한 바퀴"', '종류만 바뀌고 이름은 그대로: ' + JSON.stringify(k));
  ok(/동네 한 바퀴/.test(await go('산행')), '바꾼 종류의 탭에 바로 나와요');
  noErr(page, '예시·종류 바꾸기');
});

// 판 -420 첫 화면: 기록하기는 오른쪽 아래 둥근 단추, 처음 보이는 판엔 최근 이야기부터(이달 숫자 줄은 그 아래)
await test('첫 화면: 기록하기는 떠 있는 단추 · 판 맨 위는 최근 이야기', async page => {
  await seed(page);
  await page.evaluate(() => { localStorage.setItem('homeStyle', JSON.stringify('map')); localStorage.setItem('homeMapNew', 'true'); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE); await sleep(2500);
  await page.evaluate(() => document.querySelectorAll('.upd-bg').forEach(e => e.remove()));   // 새 판 창은 빼고
  const r = await page.evaluate(() => { const f = document.querySelector('.mh-fab'), pk = document.querySelector('.mh-peek'), b = f && f.getBoundingClientRect();
    return { fab: !!f, inPeek: !!(pk && pk.querySelector('.mh-go, .mh-sum')), strip: !!(pk && pk.querySelector('.c-strip')), gap: b ? Math.round(document.querySelector('.mh-sheet').getBoundingClientRect().top - b.bottom) : -99, right: b ? innerWidth - b.right : -1, bot: b ? innerHeight - b.bottom : -1,
      hit: b ? document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.closest('.mh-fab') === f : false, at: b ? (e => e && (e.className + '<' + (e.parentElement || {}).className))(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)) : '' }; });
  ok(r.fab && r.hit, '기록하기 단추가 떠 있고 눌려요: ' + JSON.stringify(r));
  ok(!r.inPeek, '이달 숫자 줄·기록하기는 처음 판 밖으로');
  ok(r.strip, '처음 판에 최근 이야기');
  ok(r.right >= 8 && r.right < 40 && r.gap >= 4 && r.gap <= 30, '판 -422 판 바로 위 지도 오른쪽 아래(최근 이야기를 안 가림): ' + JSON.stringify(r));
  { await page.evaluate(() => scrollTo(0, 5000)); await sleep(400);
    const bt = await page.evaluate(() => innerHeight - document.querySelector('.mh-fab').getBoundingClientRect().bottom);
    ok(bt >= 8 && bt < 60, '판을 끝까지 올리면 화면 아래로: ' + bt); await page.evaluate(() => scrollTo(0, 0)); await sleep(300); }
  await page.click('.mh-fab'); await sleep(500);
  ok(await page.evaluate(() => !!document.querySelector('.sheet')), '누르면 기록하기 창');
});

// 판 -661 (사용자 '두 화면이 기능이 겹치는 듯' → 1안 역할 나누기): 첫 화면 = 지금·최근, 내 MPD = 지금까지 전부
//   최근 이야기 오른쪽 글은 '내 MPD ›', 같은 곳으로 가던 바로 가기 '내 MPD' 칸은 최근 이야기가 있을 땐 빼고 기록이 0개면 그대로(내 MPD로 가는 길이 사라지지 않게)
await test('첫 화면과 내 MPD 역할 나누기: 내 MPD로 가는 입구는 하나 (판 -661)', async page => {
  // 기록은 없는데 지도 첫 화면이 열리는 때(꾸미기만 해 둔 기기): 최근 이야기 줄이 없으니 바로 가기 '내 MPD'는 남아요
  await page.goto(BASE + '?my=1'); await page.evaluate(() => { localStorage.setItem('homeStyle', JSON.stringify('map')); localStorage.setItem('homeMapNew', 'true'); localStorage.setItem('homeDeco', JSON.stringify({ pins: [] })); });
  await page.goto(BASE); await sleep(2000);
  const q0 = await page.evaluate(() => ({ q: [...document.querySelectorAll('.mh-quick .mh-q > span')].map(e => e.textContent), strip: !!document.querySelector('.c-strip') }));
  ok(!q0.strip && q0.q.includes('내 MPD'), '최근 이야기가 없으면 바로 가기에 내 MPD 칸이 남아요: ' + JSON.stringify(q0));
  noErr(page, '최근 이야기 없는 첫 화면');
  // 옛날 사진 기록만 있는 기기도 처음 깐 화면이 아니라 첫 화면 지도 + 바로 가기 '내 MPD'(그 기록에 닿는 입구)
  await page.evaluate(() => { localStorage.removeItem('homeDeco'); const t0 = Date.parse('1998-05-01T12:00:00+09:00');
    localStorage.setItem('track:walk_old1', JSON.stringify([[37.5, 127, t0], [37.5, 127, t0 + 60000]])); localStorage.setItem('walkMode:walk_old1', JSON.stringify('old'));
    localStorage.setItem('walkOld:walk_old1', JSON.stringify({ y: 1998, m: 5, p: 'm' })); localStorage.setItem('trackName:walk_old1', JSON.stringify('옛날 소풍')); });
  await page.goto(BASE); await sleep(2000);
  const qo = await page.evaluate(() => ({ map: !!document.querySelector('.mh-sheet'), q: [...document.querySelectorAll('.mh-quick .mh-q > span')].map(e => e.textContent) }));
  ok(qo.map && qo.q.includes('내 MPD'), '옛날 사진만 있어도 첫 화면에서 내 MPD로: ' + JSON.stringify(qo));
  noErr(page, '옛날 사진만 있는 첫 화면');
  await page.evaluate(() => ['track:', 'walkMode:', 'walkOld:', 'trackName:'].forEach(k => localStorage.removeItem(k + 'walk_old1')));
  await seed(page);
  await page.evaluate(() => { localStorage.setItem('homeStyle', JSON.stringify('map')); localStorage.setItem('homeMapNew', 'true'); });
  await page.evaluate(() => { const d = new Date(Date.now() + 40 * 864e5); __T.planSave({ id: 'pl_r', name: '제주', start: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, nd: 3, it: [] }); });
  page.errs = [];
  await page.goto(BASE); await sleep(2500);
  ok(await page.evaluate(() => [...document.querySelectorAll('.mh-sheet .hp-row b')].some(b => b.textContent === '제주')), '다음 여행(40일 뒤)은 첫 화면 여행 계획에 그대로 (내 MPD에서 뺀 줄 대신)');
  const r = await page.evaluate(() => ({ q: [...document.querySelectorAll('.mh-quick .mh-q > span')].map(e => e.textContent),
    all: [...document.querySelectorAll('.mh-sheet .c-sec a')].map(a => [a.textContent, a.getAttribute('href')]),
    toMy: [...document.querySelectorAll('.mh-sheet a')].filter(a => a.getAttribute('href') === './?my=1').length }));
  ok(!r.q.includes('내 MPD') && r.q.join(',') === '전체 지도,발견,가족 앨범', '최근 이야기가 있으면 바로 가기는 셋: ' + r.q);
  ok(r.all.some(([t, h]) => t === '내 MPD ›' && h === './?my=1') && !r.all.some(([t]) => /모두 보기/.test(t)), '최근 이야기 오른쪽은 내 MPD ›: ' + JSON.stringify(r.all));
  ok(r.toMy === 1, '첫 화면 판에서 내 MPD로 가는 입구는 하나: ' + r.toMy);
  const w = await page.evaluate(() => { const g = document.querySelector('.mh-quick'), a = [...g.querySelectorAll('.mh-q')].map(e => e.getBoundingClientRect()), b = g.getBoundingClientRect();
    return { l: Math.round(a[0].left - b.left), r: Math.round(b.right - a[a.length - 1].right) }; });
  ok(Math.abs(w.l - w.r) <= 4, '바로 가기 셋이 한쪽으로 쏠리지 않고 고르게: ' + JSON.stringify(w));
  await page.click('.mh-sheet .c-sec a'); await page.waitForSelector('.n-lt', { timeout: 8000 });
  ok(await page.evaluate(() => /내 MPD/.test((document.querySelector('.n-lt') || {}).textContent || '')), '누르면 내 MPD');
  noErr(page, '첫 화면 역할 나누기');
});

// 판 -427 (사용자 첫 화면 캡처 '이게 맞다고?'): 아래 단추 줄 뒤로 다음 줄이 비치지 않게 덮개 · 끝까지 올려도 기록하기 단추가 맨 아래 카드·판 번호를 안 가림
await test('첫 화면: 아래 단추 줄 덮개 · 끝까지 올려도 단추가 맨 아래를 안 가림', async page => {
  await seed(page);
  await page.evaluate(() => { localStorage.setItem('homeStyle', JSON.stringify('map')); localStorage.setItem('homeMapNew', 'true'); });
  await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = ':root{padding-bottom:48px!important}'; document.head.append(st); }));
  await page.goto(BASE); await sleep(2500);
  await page.evaluate(() => document.querySelectorAll('.upd-bg').forEach(e => e.remove()));
  const r = await page.evaluate(() => { const nc = document.querySelector('.mh-navc'), b = nc && nc.getBoundingClientRect(); return { h: b ? b.height : -1, bot: b ? innerHeight - b.bottom : -1, z: nc ? getComputedStyle(nc).zIndex : '' }; });
  ok(r.h === 48 && r.bot === 0, '아래 단추 줄 높이만큼 덮개: ' + JSON.stringify(r));
  await page.evaluate(() => scrollTo(0, 1e6)); await sleep(600);
  const r2 = await page.evaluate(() => { const f = document.querySelector('.mh-fab').getBoundingClientRect(), sh = document.querySelector('.mh-sheet'), kids = [...sh.children].filter(e => e.offsetParent && e.getBoundingClientRect().height);
    const last = kids.map(e => e.getBoundingClientRect()).filter(b => b.bottom > 0); return { fb: f.top, lb: Math.max(...last.map(b => b.bottom)) }; });
  ok(r2.lb <= r2.fb + 1, '끝까지 올리면 맨 아래 카드·판 번호가 단추 위에: ' + JSON.stringify(r2));
});

// 판 -453 (사용자 서귀포 2박 3일 캡처 '이렇게 보이는 건 재미 없는데'): 여러 날을 한 기록에 담은 여행도 결과 화면, 날마다 나눠서
await test('한 기록 여러 날 여행도 여행 결과 화면 · 날마다 나눔', async page => {
  await page.goto(BASE + '?my=1');
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t = s => new Date(s).getTime(), tr = [];
    for (const [d, la, ln] of [['2026-07-10', 33.24, 126.41], ['2026-07-11', 33.25, 126.56], ['2026-07-12', 33.45, 126.49]]) for (let i = 0; i < 20; i++) tr.push([la + i * 0.0006, ln + i * 0.0004, t(d + 'T09:00:00+09:00') + i * 600000]);
    set('track:walk_one3', tr); set('walkMode:walk_one3', 'travel'); set('trackName:walk_one3', '서귀포시 여행'); set('walkTz:walk_one3', 'Asia/Seoul');
    set('walkSpots:walk_one3', [{ k: 'star', n: '주상절리', lat: 33.24, lng: 126.41, ts: t('2026-07-10T09:00:00+09:00'), te: t('2026-07-10T10:00:00+09:00') }, { k: 'star', n: '이중섭 거리', lat: 33.25, lng: 126.56, ts: t('2026-07-11T09:30:00+09:00'), te: t('2026-07-11T11:00:00+09:00') }]);
    const b = new Blob([new Uint8Array([255, 216, 255, 217])], { type: 'image/jpeg' });
    await __T.photoPut({ id: 'ph_o1', t: 'walk_one3', ts: t('2026-07-10T09:20:00+09:00'), lat: 33.24, lng: 126.41, blob: b, thumb: b });
    await __T.photoPut({ id: 'ph_o2', t: 'walk_one3', ts: t('2026-07-11T10:00:00+09:00'), lat: 33.25, lng: 126.56, blob: b, thumb: b });
    // 하루짜리 여행은 예전 기록 화면 그대로
    set('track:walk_one1', tr.slice(0, 20)); set('walkMode:walk_one1', 'travel'); set('trackName:walk_one1', '하루 여행'); });
  const before = await page.evaluate(() => localStorage.getItem('track:walk_one3') + localStorage.getItem('walkSpots:walk_one3'));
  page.errs = [];
  await page.goto(BASE + '?my=1&t=walk_one3'); await sleep(2500);
  noErr(page, '한 기록 여러 날 여행');
  const r = await page.evaluate(() => ({ ts: document.documentElement.classList.contains('ts-on'), dl: [...document.querySelectorAll('.ts-dl')].map(e => e.textContent.split(' · ').slice(0, 2).join(' · ')), txt: document.querySelector('.ts-tl').textContent }));
  ok(r.ts && r.dl.length === 3 && /^1일차 · 7월 10일/.test(r.dl[0]) && /^3일차 · 7월 12일/.test(r.dl[2]), '날마다 나눈 여행 화면: ' + JSON.stringify(r.dl));
  ok(r.txt.indexOf('주상절리') < r.txt.indexOf('2일차') && r.txt.indexOf('이중섭 거리') > r.txt.indexOf('2일차'), '들른 곳은 그날에만');
  ok(before === await page.evaluate(() => localStorage.getItem('track:walk_one3') + localStorage.getItem('walkSpots:walk_one3')), '기록은 안 바뀜');
  await page.goto(BASE + '?my=1&t=walk_one1'); await sleep(1500);
  ok(await page.evaluate(() => !document.documentElement.classList.contains('ts-on')), '하루짜리는 예전 기록 화면');
  await page.goto(BASE + '?my=1&t=walk_one3&full=1'); await sleep(1500);
  ok(await page.evaluate(() => !document.documentElement.classList.contains('ts-on')), '기록 숫자(full=1)는 예전 화면');
});

// 판 -515 역·정류장 이름(확대 단계 step zoom)에 한자 읽기를 넣어도 zoom이 맨 바깥에 남아야(휴대폰 오류 'zoom expression may only be used as input to a top-level step')
await test('지도 이름 읽기: 확대 단계 이름은 step을 맨 바깥에 둠', async page => {
  await page.goto(BASE + '?my=1');
  const r = await page.evaluate(() => { const fb = ['step', ['zoom'], ['case', ['==', ['get', 'class'], 'bus'], '', ['get', 'name']], 16, ['get', 'name']];
    const w = __T.koHzWrap(fb, ['北京', '북경']), plain = __T.koHzWrap(['get', 'name'], ['北京', '북경']);
    const zoomInside = x => Array.isArray(x) && (x[0] === 'match' ? JSON.stringify(x).includes('"zoom"') : x.some(zoomInside));
    return { top: w[0], z: w[1][0], b0: w[2][0], b1: w[4][0], stop: w[3], inner: zoomInside(w), plain: plain[0] }; });
  ok(r.top === 'step' && r.z === 'zoom' && r.b0 === 'match' && r.b1 === 'match' && r.stop === 16 && !r.inner && r.plain === 'match', JSON.stringify(r));
});

// ─── 11. 백업을 불러와도 지운 사진·기록이 안 살아남 ───
await test('백업 불러오기: 지운 사진·기록은 안 살아남 · 남은 건 그대로', async page => {
  const t = await seed(page), t2 = 'walk_bkgone';
  const bk = await page.evaluate(async ([t, t2]) => {
    const mk = id => ({ id, t, ts: Date.now(), lat: 37.4, lng: 127.29, blob: new Blob([new Uint8Array([255, 216, 255, 217])], { type: 'image/jpeg' }), thumb: new Blob([new Uint8Array([255, 216, 255, 217])], { type: 'image/jpeg' }) });
    await __T.photoPut(mk('ph_bk1')); await __T.photoPut(mk('ph_bk2'));
    const { data } = await __T.backupMake();        // 두 장 다 있을 때 만든 백업
    await __T.photoDel('ph_bk1');                     // 그 뒤에 한 장 지움
    localStorage.setItem('track:' + t2, JSON.stringify([[37, 127, 1], [37.01, 127, 2]]));
    const { data: d2 } = await __T.backupMake();
    localStorage.removeItem('track:' + t2); __T.goneMark([t2]);   // 기록 하나 지움
    return [JSON.stringify(data), JSON.stringify(d2)];
  }, [t, t2]);
  // backupLoad는 끝에 화면을 다시 불러와서(location.reload), 한 evaluate 안에서 두 번 부르면 느린 시험 컴퓨터에선 다시 열리는 중에 끊겼음
  // ('Execution context was destroyed', 2026-12-18 main) → 테이크아웃 시험처럼 불러오기마다 다시 열린 뒤 이어 해요
  for (const s of bk) {
    await page.evaluate(s => { window.__bkOld = 1; __T.backupLoad(new File([s], 'b.json', { type: 'application/json' })); }, s).catch(e => { if (!/destroyed|navigat/i.test(String(e))) throw e; });
    await page.waitForFunction(() => window.__T && !window.__bkOld, null, { timeout: 30000 });   // 예전 화면 표시가 없어진 = 정말 다시 열림(창이 띄우는 pushState로 착각하지 않게)
  }
  const r = await page.evaluate(async ([t, t2]) => ({ ph: (await __T.photoList(t)).map(p => p.id).sort(), rec: localStorage.getItem('track:' + t2), keep: !!localStorage.getItem('track:' + t) }), [t, t2]);
  ok(!r.ph.includes('ph_bk1'), '지운 사진이 백업에서 되살아났어요');
  ok(r.ph.includes('ph_bk2'), '남은 사진이 없어졌어요');
  ok(r.keep, '남은 기록이 없어졌어요');
  ok(r.rec == null, '지운 기록이 백업에서 되살아났어요');
});

// 판 -472: 사진이 많아도 백업 파일이 한 덩어리 글자 없이 조각으로 만들어지고, 다시 불러올 수 있음 · 멈추면 '안 됐어요' 창
await test('백업 파일: 사진 조각으로 이어 만들기 · 불러오기 · 안 되면 창', async page => {
  const t = await seed(page);
  const r = await page.evaluate(async t => {
    const mk = id => ({ id, t, ts: Date.now(), lat: 37.4, lng: 127.29, blob: new Blob([new Uint8Array(3000).fill(7)], { type: 'image/jpeg' }), thumb: new Blob([new Uint8Array([255, 216, 255, 217])], { type: 'image/jpeg' }) });
    for (let i = 0; i < 30; i++) await __T.photoPut(mk('ph_bw' + i));
    let seen = 0; const w = await __T.backupWrite((i, n) => { seen = n; });
    const d = JSON.parse(await w.file.text());
    return { app: d.app, ph: d.photos.filter(p => /^ph_bw/.test(p.id)).length, put: w.put, seen, hasTrack: Object.keys(d.ls).some(k => k === 'track:' + t) };
  }, t);
  ok(r.app === 'mapdiary' && r.hasTrack, '백업 파일 머리(기록)가 이상해요');
  ok(r.ph === 30 && r.put >= 30 && r.seen >= 30, '백업 파일에 사진이 다 안 들어갔어요');
  const f = await page.evaluate(async () => {
    const F = window.File; window.File = function () { throw new RangeError('Invalid string length'); };
    try { await __T.backupSave(); } finally { window.File = F; }
    await new Promise(r => setTimeout(r, 300));
    const box = document.querySelector('.save-fail'); const txt = box ? box.textContent : '';
    if (box) box.remove(); return txt;
  });
  ok(/안 됐어요/.test(f) && /백업 파일 만들기/.test(f) && /메모리/.test(f), '백업이 멈췄는데 안 됐어요 창이 안 떠요');
});

// 판 -479·-481 돌아보기 영상: 그해 사진 있는 달은 빠짐없이 · 송년회 화면용(가로 3분)·단톡방용(세로 1분) · 업무 사진뿐인 날(AI 빈 목록)은 뺌 · 앱 밖에선 안 됐어요 창
await test('돌아보기 영상: 달마다 빠짐없이·두 판 길이·빈 날 빼기·앱 밖 창', async page => {
  await seed(page);
  const r = await page.evaluate(async () => {
    const o = {};
    for (let i = 0; i < 70; i++) { const d = new Date(Date.UTC(2026, 0, 3) + i * 5 * 864e5); o[d.toISOString().slice(0, 10)] = i === 40 ? 120 : 3 + (i * 7) % 20; }
    o['2025-06-01'] = 50; o['2026-02-02'] = 1;
    const sel = __T.recapSel(o), F = (d, n) => Array.from({ length: n }, (_, j) => ({ x: { uri: d + '#' + j, ts: Date.parse(d) + j * 6e4 }, f: { sk: 0.1, q: 0.5, cf: 0.3, h: new Float32Array(64), g: new Float32Array(64) }, b: new Blob(['x']) }));
    const days = [...sel.main.map(x => ({ ...x, F: F(x.d, x.big ? 10 : 7) })), ...sel.rush.map(x => ({ ...x, rush: 1, F: F(x.d, 2) }))].map(x => ({ ...x, pref: x.F }));
    const gone = days.find(x => !x.rush && !x.mb); gone.pref = [];   // AI가 업무 사진뿐이라고 한 날
    days.sort((a, b) => a.d < b.d ? -1 : 1);
    const L = __T.recapPlan('우리 팀', sel, days, null, 'L'), S = __T.recapPlan('우리 팀', sel, days, null, 'S');
    const months = new Set(Object.keys(o).filter(k => k.startsWith('2026') && o[k] >= 2).map(k => k.slice(0, 7)));
    const dayL = L.S.filter(x => x.k === 'day'), dayS = S.S.filter(x => x.k === 'day');
    __T.recapOpen('우리 팀', o); await new Promise(z => setTimeout(z, 300));
    const box = document.querySelector('.save-fail'), txt = box ? box.textContent : ''; if (box) box.remove();
    return { y: sel.y, main: sel.main.length, big: sel.main.filter(x => x.big).length, mCover: [...months].every(m => sel.main.some(x => x.d.startsWith(m))), nM: months.size,
      one: sel.main.some(x => x.d === '2026-02-02') || sel.rush.some(x => x.d === '2026-02-02'), old: sel.main.some(x => x.d.startsWith('2025')),
      L: { T: L.T, W: L.W, H: L.H, chap: L.S.filter(x => x.k === 'chap').length, day: dayL.length, rush: L.nRush, gone: dayL.some(x => x.d === gone.d), first: L.S[0].k, last: L.S[L.S.length - 1].k, hasPh: L.S[0].ph.length && L.S[L.S.length - 1].ph.length },
      S: { T: S.T, W: S.W, H: S.H, chap: S.S.filter(x => x.k === 'chap').length, day: dayS.length, mo: dayS.filter(x => x.mo).length, rush: S.nRush }, txt };
  });
  ok(r.y === 2026 && !r.old, '그해(2026)가 아니에요 ' + r.y);
  ok(r.mCover, '사진 있는 달이 빠졌어요');
  ok(!r.one, '사진 한 장뿐인 날을 골랐어요');
  ok(r.main <= 24 && r.big === 6, `큰 날 ${r.big} · 고른 날 ${r.main}`);
  ok(r.L.W === 1280 && r.L.H === 720 && r.L.T > 120 && r.L.T < 260, '송년회 화면용 길이·크기 ' + JSON.stringify(r.L));
  ok(r.L.chap === r.nM && r.L.rush >= 4 && r.L.first === 'intro' && r.L.last === 'outro' && r.L.hasPh, '송년회 화면용 장면 ' + JSON.stringify(r.L));
  ok(!r.L.gone, '업무 사진뿐인 날(빈 목록)이 영상에 들어갔어요');
  ok(r.S.W === 720 && r.S.H === 1280 && r.S.T > 35 && r.S.T < 85 && r.S.chap === 0 && r.S.day === r.nM && r.S.mo === r.nM, '단톡방용 ' + JSON.stringify(r.S));
  ok(/안 됐어요/.test(r.txt) && /앱에서만/.test(r.txt), '앱이 아닌데 안 됐어요 창이 없어요');
});

// 판 -648 돌아보기 영상 기간 고르기: 올해·작년·몇 월~몇 월 · 해를 넘는 기간 · 기간 밖 날은 안 들어감 · 창의 기간 칩과 사진첩 전체(앨범 없음)
await test('돌아보기 영상: 기간 고르기(올해·작년·직접·해 넘김)', async page => {
  await seed(page);
  const r = await page.evaluate(async () => {
    const o = {};
    for (let i = 0; i < 140; i++) { const d = new Date(Date.UTC(2025, 0, 2) + i * 5 * 864e5); o[d.toISOString().slice(0, 10)] = 3 + (i * 7) % 20; }
    const Y = new Date().getFullYear(), R = __T.recapRng;
    const own = R({ from: '2025-11', to: '2026-02' }), rev = R({ from: '2026-02', to: '2025-11' });
    const s1 = __T.recapSel(o, own), s0 = __T.recapSel(o), s2 = __T.recapSel(o, R({ from: '2026-03', to: '2026-03' }));
    const F = (d, n) => Array.from({ length: n }, (_, j) => ({ x: { uri: d + '#' + j, ts: Date.parse(d) + j * 6e4 }, f: { sk: 0.1, q: 0.5, cf: 0.3, h: new Float32Array(64), g: new Float32Array(64) }, b: new Blob(['x']) }));
    const days = [...s1.main.map(x => ({ ...x, F: F(x.d, 6) })), ...s1.rush.map(x => ({ ...x, rush: 1, F: F(x.d, 2) }))].map(x => ({ ...x, pref: x.F })).sort((a, b) => a.d < b.d ? -1 : 1);
    const L = __T.recapPlan('내 사진', s1, days, null, 'L');
    // 창: 사진첩 전체(null) → 기간 칩 · 직접 고르기 · 사진 모자란 기간은 만들기 단추 숨김
    window.mdNativePhotos = { range: async () => ({ items: [] }) };
    __T.recapOpen(null, o); await new Promise(z => setTimeout(z, 200));
    const sh = document.querySelector('[aria-label="돌아보기 영상"]'), chips = [...sh.querySelectorAll('[data-rng]')].map(b => b.textContent);
    const h0 = sh.querySelector('h2').textContent, on0 = (sh.querySelector('[data-rng].on') || {}).textContent;
    sh.querySelector('[data-rng="own"]').click(); const ins = sh.querySelectorAll('input[type=month]'); ins[0].value = '2025-11'; ins[1].value = '2026-02'; ins[1].dispatchEvent(new Event('change'));
    const t1 = sh.textContent, picks1 = [...sh.querySelectorAll('[data-mode]')].filter(b => b.offsetParent).length;
    ins[0].value = '2020-01'; ins[1].value = '2020-02'; ins[1].dispatchEvent(new Event('change'));
    const t2 = sh.textContent, picksVis = [...sh.querySelectorAll('[data-mode]')].some(b => b.offsetParent);
    ins[0].value = ''; ins[0].dispatchEvent(new Event('change')); const t3 = sh.textContent, picksVis3 = [...sh.querySelectorAll('[data-mode]')].some(b => b.offsetParent);
    sh.parentNode.remove(); __T.recapOpen.busy = false; delete window.mdNativePhotos;
    // 긴 기간(몇 해)은 달 대표도 24일까지 · 사진첩 전체 수는 폴더를 아는 날부터 스크린샷 뺀 수
    const long = __T.recapSel(o, R({ from: '2025-01', to: '2026-11' })), o3 = {}; for (let i = 0; i < 1100; i++) { const d = new Date(Date.UTC(2020, 0, 2) + i * 2 * 864e5); o3[d.toISOString().slice(0, 10)] = 5; }
    const long3 = __T.recapSel(o3, R({ from: '2020-01', to: '2026-12' }));
    const nA = __T.recapAllN({ n: { '2024-05-01': 9, '2026-01-02': 30, '2026-01-03': 4 }, nr: { '2026-01-02': 3 }, nrFrom: '2025-06-01' });
    return { Y, this_: R('this'), last: R('last'), own, rev, lab1: s1.lab, a1: s1.a, b1: s1.b, out: [...s1.main, ...s1.rush].some(x => x.d < '2025-11-01' || x.d > '2026-02-28'),
      lab0: s0.lab, lab2: s2 && s2.lab, labs: [__T.recapLab('2026-01-01', '2026-12-31'), __T.recapLab('2026-03-01', '2026-08-31')],
      chap: L.S.filter(x => x.k === 'chap').map(x => x.y + '-' + x.m), Llab: L.lab, chips, h0, on0, t1, picks1, t2, picksVis, t3, picksVis3, longMain: long.main.length, long3Main: long3.main.length, long3Mb: long3.main.filter(x => x.mb).length, nA };
  });
  ok(r.this_.a === `${r.Y}-01-01` && r.this_.b === `${r.Y}-12-31` && r.last.a === `${r.Y - 1}-01-01`, '올해·작년 기간 ' + JSON.stringify([r.this_, r.last]));
  ok(r.own.a === '2025-11-01' && r.own.b === '2026-02-28' && r.rev.a === '2025-11-01' && r.rev.b === '2026-02-28', '직접 고른 기간 ' + JSON.stringify([r.own, r.rev]));
  ok(!r.out && r.a1 >= '2025-11-01' && r.b1 <= '2026-02-28', '기간 밖 날이 들어갔어요 ' + r.a1 + '~' + r.b1);
  ok(r.lab1 === '2025년 11월~2026년 2월' && r.lab0 === '2026년' && r.labs[0] === '2026년' && r.labs[1] === '2026년 3월~8월', '기간 이름 ' + JSON.stringify([r.lab1, r.lab0, r.labs]));
  ok(r.chap.join() === '2025-11,2025-12,2026-1,2026-2' && r.Llab === r.lab1, '해를 넘는 달 장 넘김 ' + r.chap.join());
  ok(r.h0 === '내 사진 돌아보기' && r.chips.includes('올해') && r.chips.includes('작년') && r.chips.includes('직접 고르기') && !!r.on0, '창 기간 칩 ' + JSON.stringify([r.h0, r.chips, r.on0]));
  ok(/2025년 11월~2026년 2월 사진을 남긴/.test(r.t1) && r.picks1 === 2, '직접 고른 기간이 창에 안 나와요 ' + r.t1.slice(0, 120));
  ok(/만들 수 없어요/.test(r.t2) && !r.picksVis, '사진 없는 기간인데 만들기 단추가 보여요');
  ok(/몇 월부터 몇 월까지 골라/.test(r.t3) && !r.picksVis3, '달 칸을 비웠는데 예전 기간으로 만들 수 있어요');
  ok(r.longMain <= 24 && r.long3Main <= 24 && r.long3Mb === 24, `긴 기간 고른 날 ${r.longMain} · ${r.long3Main} · 달 대표 ${r.long3Mb}`);
  ok(r.nA['2024-05-01'] === 9 && r.nA['2026-01-02'] === 3 && !r.nA['2026-01-03'], '사진첩 전체 수에 스크린샷이 섞였어요 ' + JSON.stringify(r.nA));
});

// 판 -503: Claude는 한 번에 사진 100장까지 → 후보가 많아도 90장씩 나눠 묻고, 첫·끝 장면은 따로 · 답을 못 받으면 까닭을 던짐(그림 점수로 몰래 돌아가지 않게)
await test('돌아보기 영상: AI 사진 고르기는 100장 넘지 않게 나눠 묻기', async page => {
  await seed(page);
  await page.route('**/@anthropic-ai/sdk**', r => r.fulfill({ contentType: 'text/javascript', body: `export default class { constructor(){} get messages(){ return { create: async (o) => { const c = o.messages[0].content, n = c.filter(x => x.type === 'image').length; (window.__aiN = window.__aiN || []).push(n);
    if (window.__aiFail) throw Object.assign(new Error('rate limit'), { status: 429 });
    const t = /cover/.test(c[c.length - 1].text) ? '{"cover":1,"end":2}' : '{"d":{"1":[2,1],"2":[]}}'; return { content: [{ type: 'text', text: t }], usage: { input_tokens: 1, output_tokens: 1 } }; } }; } }` }));
  const r = await page.evaluate(async () => {
    __T.ls.set('claudeKey', 'sk-test');
    const blob = await new Promise(z => { const c = document.createElement('canvas'); c.width = c.height = 8; c.toBlob(z, 'image/jpeg'); });
    const mk = (i, n, big) => ({ d: `2026-0${1 + (i % 9)}-${String(10 + (i % 18)).padStart(2, '0')}`, n: 30, big, F: Array.from({ length: n }, (_, j) => ({ x: { uri: i + '#' + j, ts: j }, f: { sk: 0.1, q: 0.5, cf: 0.3 }, b: blob })), pref: [] });
    const days = Array.from({ length: 26 }, (_, i) => mk(i, i < 6 ? 8 : 6, i < 6));   // 후보 8×6 + 6×20 = 168장
    const ai = await __T.recapAi('우리 팀', days);
    const ok1 = { calls: window.__aiN.slice(), picked: days[0].pref.length, empty: days[1].pref.length, cover: !!(ai && ai.cover) };
    window.__aiN = []; window.__aiFail = 1; let err = '';
    try { await __T.recapAi('우리 팀', days.map(x => ({ ...x, pref: [] }))); } catch (e) { err = String(e.message); }
    __T.ls.set('claudeKey', ''); return { ...ok1, err };
  });
  ok(r.calls.length >= 3 && r.calls.every(n => n <= 100), 'AI에 보낸 사진 수 ' + JSON.stringify(r.calls));
  ok(r.picked === 2 && r.empty === 0 && r.cover, 'AI 답이 날마다 안 들어갔어요 ' + JSON.stringify(r));
  ok(/rate/.test(r.err), 'AI가 안 됐는데 까닭을 안 던졌어요');
});

// ─── 12. 더 많은 화면이 오류 없이 열림 ───
for (const s of ['?film=1&t=walk_test0001', '?plan=1&p=pl_scr', '?plan=1&p=pl_scr&info=1', '?walk=1&mode=date', '?walk=1&mode=pgolf', '?talk=1', '?game=1']) {
  await test('화면 열림 · ' + s, async page => {
    await seed(page);
    await page.evaluate(() => localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pl_scr', name: '제주 2박 3일', start: '2026-12-20', nd: 3, at: 1, it: [{ id: 'q1', d: 0, t: '10:00', n: '성산일출봉', k: 'spot', lat: 33.458, lng: 126.942 }, { id: 'q2', d: 0, t: '13:00', n: '점심', k: 'food', lat: 33.46, lng: 126.93 }] }])));
    page.errs = [];
    await page.goto(BASE + s); await sleep(2500);
    noErr(page, s);
    ok(await page.evaluate(() => document.body.innerText.trim().length) > 10, '화면이 비어 있어요');
  });
}
await test('나(설정) 창이 오류 없이 열림', async page => {
  await seed(page); await page.goto(BASE); await sleep(1500); page.errs = [];
  await page.evaluate(() => __T.errSheet && document.querySelector('.c-ph-av') ? document.querySelector('.c-ph-av').click() : null);
  await sleep(600);
  noErr(page, '나 창');
  ok(await page.evaluate(() => /Claude 열쇠|오류 기록/.test(document.body.innerText)), '나 창의 줄이 안 보여요');
});

// ─── 13. 문지기: 바깥에서 오는 기록·사진·계획은 지운 표시가 있으면 못 들어옴 (판 -295) ───
await test('문지기 · 지운 기록·사진·계획은 어느 길로 와도 안 들어옴', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const id = 'run_wgate1', tr = JSON.stringify([[37, 127, 1], [37.01, 127, 2]]);
    __T.goneMark([id]);
    const m = __T.recMerge(id, { ['track:' + id]: tr, ['walkMode:' + id]: '"run"' }, 'over');
    const rec = localStorage.getItem('track:' + id);
    const keep = 'run_wgate2', m2 = __T.recMerge(keep, { ['track:' + keep]: tr }, 'over');
    await __T.photoPut({ id: 'ph_g1', t: keep, ts: 1, blob: new Blob(['x']), thumb: new Blob(['x']) }); await __T.photoDel('ph_g1');
    await __T.photoPut({ id: 'ph_g1', t: keep, ts: 1, blob: new Blob(['x']), thumb: new Blob(['x']) });
    const ph = (await __T.photoList(keep)).length;
    __T.planSave({ id: 'pl_g1', name: '지운 계획', start: '2026-12-01', nd: 1, it: [] }); __T.planDel('pl_g1');
    __T.planSave({ id: 'pl_g1', name: '지운 계획', start: '2026-12-01', nd: 1, it: [] });
    return { gone: m.gone, rec, keep: localStorage.getItem('track:' + keep) === tr && !m2.gone, ph, plan: __T.planAll().some(p => p.id === 'pl_g1') };
  });
  ok(r.gone && r.rec == null, '지운 기록이 recMerge로 들어왔어요');
  ok(r.keep, '지우지 않은 기록이 안 들어왔어요');
  ok(r.ph === 0, '지운 사진이 photoPut으로 들어왔어요');
  ok(!r.plan, '지운 계획이 planSave로 들어왔어요');
});

// ─── 14. 영상 속 전체 지도(판 -297): 길 전체가 작은 지도 안에 들어감 ───
await test('영상 전체 지도 · 길이 칸 안에 다 들어감', async page => {
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(async () => {
    const P = Array.from({ length: 50 }, (_, i) => ({ lat: 29.1 + i * 0.008, lng: 110.4 + Math.sin(i / 6) * 0.05 }));
    const o = await __T.filmInset(P, true, 210);
    return { w: o.cv.width, out: o.pts.filter(([x, y]) => x < 0 || y < 0 || x > 210 || y > 210).length, n: o.pts.length };
  });
  ok(r.w === 420, '전체 지도 그림 크기가 이상해요 ' + r.w);
  ok(r.n === 50 && r.out === 0, '길이 전체 지도 밖으로 나가요 ' + r.out);
});

await test('영상 전체 지도 · 여행지 도착~떠나기 전만 (판 -298)', async page => {
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(async () => {
    const home = Array.from({ length: 5 }, (_, i) => ({ lat: 37.55 + i * 0.01, lng: 126.8 }));
    const flyA = Array.from({ length: 8 }, (_, i) => ({ lat: 37.5 - i * 1, lng: 126.8 - i * 2, fly: true }));
    const trip = Array.from({ length: 40 }, (_, i) => ({ lat: 29.1 + i * 0.008, lng: 110.4 + Math.sin(i / 6) * 0.05 }));
    const flyB = Array.from({ length: 8 }, (_, i) => ({ lat: 30 + i, lng: 112 + i * 2, fly: true }));
    const P = [...home, ...flyA, ...trip, ...flyB, { lat: 37.55, lng: 126.8 }];
    const [i0, i1] = __T.filmTripRange(P), o = await __T.filmInset(P, true, 210, i0, i1);
    const inn = o.pts.slice(i0, i1 + 1).filter(([x, y]) => x < 0 || y < 0 || x > 210 || y > 210).length;
    return { i0, i1, inn, homeOut: o.pts[0][0] < 0 || o.pts[0][0] > 210 || o.pts[0][1] < 0 || o.pts[0][1] > 210, plain: __T.filmTripRange(trip) };
  });
  ok(r.i0 === 13 && r.i1 === 52, '여행지 구간을 잘못 잡았어요 ' + r.i0 + '~' + r.i1);
  ok(r.inn === 0, '여행지 길이 작은 지도 밖으로 나가요');
  ok(r.homeOut, '집·비행기 구간까지 넣어 축척이 작아졌어요');
  ok(r.plain[0] === 0 && r.plain[1] === 39, '비행 없는 기록은 처음~끝이어야 해요');
});

await test('세 칸 화면 · 위 전체 지도는 가로로 긴 칸에 길이 다 들어감 (판 -300)', async page => {
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(async () => {
    const P = Array.from({ length: 60 }, (_, i) => ({ lat: 29.1 + i * 0.004, lng: 110.4 + i * 0.01 }));
    const o = await __T.filmInset(P, true, 720, 0, 59, 358, 34);
    return { w: o.cv.width, h: o.cv.height, out: o.pts.filter(([x, y]) => x < 0 || y < 0 || x > 720 || y > 358).length };
  });
  ok(r.w === 1440 && r.h === 716, '위 칸 지도 크기가 이상해요 ' + r.w + 'x' + r.h);
  ok(r.out === 0, '길이 위 칸 지도 밖으로 나가요 ' + r.out);
});

await test('세 칸 화면은 끝 장면 전까지 화면 가득으로 바뀌지 않음 (판 -349)', async () => {
  // 사용자 '세 화면분리 고정해. 자꾸 전체화면 생기니까 어지럽기만해': 날 바뀜·대표 사진·처음 제목에서 세 칸이 풀리면 안 돼요
  const h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const i = h.indexOf('if (SPLIT) {   // 판 -300 세 칸'), blk = h.slice(i, i + 1600);
  ok(i > 0, '세 칸 그리기 자리를 못 찾았어요');
  ok(!/plan\.holds[^\n]*sa = Math\.min/.test(blk), '날이 바뀔 때 세 칸이 풀려요');
  ok(/const sa = Math\.max\(0, Math\.min\(1, \(end - tt\) \/ 0\.5\)\)/.test(blk), '처음부터 세 칸이 아니에요');
  ok(/dayCard\(h, a, [^\n]*\{ y: SA, h: SB \}\)/.test(h), "'n일차'가 가운데 칸 안에 안 나와요");
  ok(/if \(!SPLIT\) for \(const h of \(plan\.holds/.test(h), "세 칸에서도 화면 가득 'n일차'가 나와요");
  ok(/if \(SPLIT\) \{ spHero = [^\n]*heroG = null; \}/.test(h) && /if \(!SPLIT && !plan\.tHero && tt < plan\.tTitle/.test(h), '세 칸에서 처음 대표 사진·제목이 화면 가득 나와요');
});

await test('세 칸 영상 · 아래 칸 사진은 늘 지도 머리가 있는 곳에서 찍은 것 (판 -349)', async page => {
  // 2026-11-23 사용자 '위치와 사진이 전혀 안 맞아 · MPD는 이게 기본인데': 인천 출발(1일차) 지도에 스페인 사진이 나왔음
  //   인천 20km → 비행 → 스페인 21일 걷기(날마다 15km) · 사진 266장(위치 있는 것 250, 그중 10장은 시각이 틀림 · 위치 없는 것 16)
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const P = []; let d = 0, ts = Date.UTC(2026, 9, 3, 0, 0), prev = null;
    const add = (lat, lng, t) => { if (prev) d += Math.hypot((lat - prev.lat) * 111000, (lng - prev.lng) * 85000); P.push({ lat, lng, ts: t, d, g: d }); prev = { lat, lng }; };
    for (let i = 0; i <= 40; i++) add(37.45 + i * 0.001, 126.6 + i * 0.004, ts + i * 60000);   // 인천 (1일차)
    ts = Date.UTC(2026, 9, 4, 8, 0); const days = [{ n: 1, d: 0, ts: P[0].ts }];
    for (let k = 0; k < 21; k++) { const t0 = ts + k * 864e5; for (let i = 0; i <= 150; i++) { add(42.6 + Math.sin(i / 20) * 0.01, -5.6 + k * 0.2 + i * 0.2 / 150, t0 + i * 120000); if (i === 0) days.push({ n: k + 2, d: P[P.length - 1].d, ts: t0 }); } }
    const D = P[P.length - 1].d;
    const runs = [{ k: 'fly', a: P[40].d, b: P[41].d }];
    const L = []; let id = 0;
    for (let k = 0; k < 21; k++) for (let j = 0; j < 12; j++) { const i = 41 + k * 151 + 20 + Math.floor(j / 4) * 50 + (j % 4); const q = P[i];   // 날마다 마을 세 곳에서 4장씩
      const bad = (k * 12 + j) % 25 === 3;   // 시각이 틀린 사진: 시각은 인천 출발 때, 위치는 스페인
      L.push({ id: 'p' + (id++), lat: q.lat, lng: q.lng, ts: bad ? P[5].ts : q.ts, blob: 1 }); }
    for (let k = 0; k < 4; k++) L.push({ id: 'p' + (id++), lat: 37.46, lng: 126.62 + k * 0.01, ts: P[10 + k * 5].ts, blob: 1 });
    for (let k = 0; k < 16; k++) L.push({ id: 'p' + (id++), ts: P[41 + k * 190].ts, blob: 1 });   // 위치 없는 사진
    const F = __T.filmPhotoPlace(L, P, D), st = __T.FILM_STYLES.trip, T = 120;
    const sel = __T.filmSplitSel(F, P, D, { T, st, hero: 1.4, days, runs });
    const plan = __T.filmDirector({ D, T, st, adv: { rh: 1, z: 0, phK: 1, info: 1 }, hl: sel.sel.map(c => ({ d: c.hd, w: 1 })), runs, days, hero: 1.4, phHolds: sel.holds });
    const dbg = []; let frames = 0, bad = 0, worst = 0, shownDays = new Set(), ids = new Set(), noPin = 0;
    for (let f = 0; f < T * 30; f++) { const tt = f / 30, at = __T.filmSplitAt(plan, tt); if (!at) continue; frames++;
      const hd = __T.filmAt(P, plan.dOfT(tt));
      for (const g of at.ps) { ids.add(g.p.id); if (!g.pin) { noPin++; continue; } const m = Math.hypot((hd.lat - g.pin[1]) * 111000, (hd.lng - g.pin[0]) * 85000); worst = Math.max(worst, m); if (m > 1000) { bad++; if (dbg.length < 6) dbg.push([+tt.toFixed(2), at.out ? 'out' : 'in', Math.round(m), Math.round(at.h.d), Math.round(plan.dOfT(tt)), g.p.id]); } }
      shownDays.add(at.h.ph.day); }
    const tEnd = plan.tIn + plan.tRun, lastT1 = Math.max(...plan.phHolds.map(h => h.t1));
    return { dbg, frames, bad, worst: Math.round(worst), days: shownDays.size, shown: ids.size, holds: plan.phHolds.length, lastT1, tEnd, tIn: plan.tIn };
  });
  ok(r.bad === 0, `지도 머리와 사진이 ${r.worst}m 떨어져 나와요 (${r.bad}번)`);
  ok(r.days >= 22, '사진이 안 나오는 날이 있어요 ' + r.days + '/22');
  ok(r.shown >= 80, '사진이 너무 적게 나와요 ' + r.shown);
  ok(r.lastT1 <= r.tEnd + 0.01, '사진 멈춤이 끝 장면을 넘어가요');
  console.log('   ' + JSON.stringify(r));
});

// 판 -457 (사용자 영상 '상당히 재미없다' — 2.6km·사진 19장 하루에 2분, 1분 반을 머문 자리 50m 위에서 기었음)
await test('영상 · 머문 곳은 기지 않고 사진을 넘김 · 길이는 기록에 맞게 (판 -457)', async page => {
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const P = []; let d = 0, prev = null; const t0 = Date.UTC(2025, 6, 30, 0, 0);
    const add = (lat, lng, t) => { if (prev) d += Math.hypot((lat - prev.lat) * 111000, (lng - prev.lng) * 85000); P.push({ lat, lng, ts: t, d, g: d }); prev = { lat, lng }; };
    for (let i = 0; i <= 30; i++) add(35.15 + i * 0.0004, 128.20, t0 + i * 60000);   // 1.3km 걸어 들어가서
    for (let i = 1; i <= 300; i++) add(35.162 + Math.sin(i) * 0.00008, 128.20 + Math.cos(i * 1.7) * 0.0001, t0 + 30 * 60000 + i * 72000);   // 6시간 머묾(흔들림)
    const n0 = P.length; for (let i = 1; i <= 30; i++) add(35.162 + i * 0.0004, 128.20 + i * 0.0001, P[n0 - 1].ts + i * 60000);   // 다시 1.3km
    const D = P[P.length - 1].d, L = [];
    for (let j = 0; j < 18; j++) { const q = P[31 + j * 15]; L.push({ id: 'p' + j, lat: q.lat, lng: q.lng, ts: q.ts, blob: 1 }); }
    L.push({ id: 'p18', lat: P[P.length - 1].lat, lng: P[P.length - 1].lng, ts: P[P.length - 1].ts, blob: 1 });
    const F = __T.filmPhotoPlace(L, P, D), st = __T.FILM_STYLES.trip, out = {};
    // 기록 한 줄로 앱이 고르는 길이
    const tr = P.map(q => [q.lat, q.lng, q.ts]); localStorage.setItem('track:walk_bor1', JSON.stringify(tr));
    out.auto = __T.filmAutoSec('walk_bor1', 19);
    for (const T of [out.auto, 120]) {
      const sel = __T.filmSplitSel(F, P, D, { T, st, hero: 1.4, days: [], runs: [] });
      const plan = __T.filmDirector({ D, T, P, st, adv: { rh: 1.3, z: 0, phK: 1, info: 1 }, hl: F.route.map(g => ({ d: g.d, w: 1 })), runs: [], days: [], hero: 1.4, phHolds: sel.holds });
      const a = P[31].d, b = P[n0 - 1].d; let crawl = 0, ids = new Set();
      for (let f = 0; f < T * 30; f++) { const tt = f / 30, at = __T.filmSplitAt(plan, tt); if (at) { at.ps.forEach(g => ids.add(g.p.id)); continue; }
        if (tt < plan.tIn || tt > plan.tIn + plan.tRun) continue; const dd = plan.dOfT(tt); if (dd >= a && dd <= b) crawl++; }
      out['T' + T] = { crawl: +(crawl / 30 / plan.tRun).toFixed(2), shown: ids.size, stay: +(D && (b - a) / D).toFixed(2) };
    }
    return out;
  });
  ok(r.auto === 30, '2.6km·사진 19장 하루는 30초: ' + r.auto);
  ok(r.T30.crawl <= 0.4 && r.T120.crawl <= 0.4, '머문 자리 위를 기는 시간이 따라가기의 40% 넘지 않아요: ' + JSON.stringify(r));
  ok(r.T30.shown >= 16 && r.T120.shown >= 18, '머문 곳 사진을 거의 다 넘겨요: ' + JSON.stringify(r));
  console.log('   ' + JSON.stringify(r));
});

await test('영상 첫 사진 · AI가 고른 것은 기억해서 다시 안 부르고, 그 사진을 지우면 다시 안 나옴 (판 -349)', async page => {
  // 2026-11-23 사용자 '첫 사진 선정부터 실망!!' → AI로 고르기
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(async () => {
    localStorage.setItem('filmAiHero:T1', JSON.stringify({ id: 'p7', why: '메세타 들판' }));
    const g = id => ({ p: { id, blob: new Blob(['x']) }, ts: 1 });
    const kept = await __T.filmAiHero('T1', [g('p1'), g('p7'), g('p9')]);
    const gone = await __T.filmAiHero('T1', [g('p1'), g('p9')]);   // p7을 지운 뒤 (열쇠가 없으면 AI도 안 불러요)
    return { kept, gone };
  });
  ok(r.kept && r.kept.id === 'p7' && r.kept.why === '메세타 들판', '기억해 둔 첫 사진을 안 써요 ' + JSON.stringify(r.kept));
  ok(r.gone === null, '지운 사진이 첫 사진으로 다시 나와요 ' + JSON.stringify(r.gone));
});

await test('계획 영상 사진 · 여행사 사진이 먼저, 없으면 공개 사진 (판 -302)', async page => {
  const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  let cm = 0;
  await page.route('**/image.hanatour.com/**', r => r.fulfill({ body: PNG, contentType: 'image/png' }));
  await page.route('**/commons.wikimedia.org/**', r => { cm++; r.abort(); });
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(async () => {
    const a = { n: '천문산', k: 'spot', d: 0, lat: 29.05, lng: 110.48, img: ['https://image.hanatour.com/a/resize/400_0/x.jpg'] }, b = { n: '보봉호수', k: 'spot', d: 1, lat: 29.33, lng: 110.43 };
    const p = { id: 'tp1', name: '시험', it: [a, b] }, src = { plan: p, spots: [{ x: a, n: a.n, lat: a.lat, lng: a.lng, ts: 1, pk: 'spot' }, { x: b, n: b.n, lat: b.lat, lng: b.lng, ts: 2, pk: 'spot' }] };
    const L = await __T.planPhotos(src); return L.map(q => q.from + ':' + q.m);
  });
  ok(r[0] === 'agency:천문산', '천문산은 여행사 사진이어야 해요 ' + JSON.stringify(r));
  ok(r.length === 1, '사진이 없는 곳은 지나가야 해요 ' + JSON.stringify(r));
  ok(cm >= 1, '여행사·구글 사진이 없으면 공개 사진을 찾아봐야 해요');
});

await test('계획 맨 위 사진 · 저장해 둔 사진은 인터넷 없이도 보임 (판 -304)', async page => {
  await seed(page); await page.goto(BASE); await sleep(800);
  await page.evaluate(async () => {
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'tp9', name: '시험 여행', start: '2026-12-01', nd: 2, it: [], at: 1, u: 1 }]));
    const cv = document.createElement('canvas'); cv.width = cv.height = 8; const b = await new Promise(r => cv.toBlob(r, 'image/png'));
    await __T.trSet('hero:tp9', { u: 'https://example.com/x.jpg', b, at: Date.now() });
  });
  await page.goto(BASE + '?plan=1&p=tp9'); await sleep(2500);
  const r = await page.evaluate(() => { const h = document.querySelector('.tv-hero'); return h ? { img: h.classList.contains('img'), bg: h.style.backgroundImage.slice(0, 9) } : null; });
  ok(r && r.img && r.bg.startsWith('url("blob'), '저장해 둔 맨 위 사진이 안 보여요 ' + JSON.stringify(r));
});

// ─── 14. 첫 화면 바탕 사진이 저절로 바뀌지 않음 (판 -296 '사진도 바뀌고 그래') ───
await test('첫 화면 바탕 사진은 새 기록이 생겨도 그대로', async page => {
  const t = await seed(page);
  const jpg = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==';
  const put = async (id, tid, ts) => page.evaluate(async ([id, tid, ts, u]) => { const b = await (await fetch(u)).blob(); await __T.photoPut({ id, t: tid, ts, lat: 37.4, lng: 127.29, blob: b, thumb: b }); }, [id, tid, ts, jpg]);
  await put('ph_bg1', t, new Date('2026-11-01T10:10:00+09:00').getTime());
  await page.evaluate(() => { localStorage.setItem('homeMapNew', 'true'); localStorage.setItem('homeStyle', '"photo"'); });   // 판 -362부터 기본은 지도 첫 화면 → 사진 모양을 고른 사람
  await page.goto(BASE); await sleep(2500);
  const first = await page.evaluate(() => JSON.parse(localStorage.getItem('homeBgPick') || 'null'));
  ok(first === 'ph_bg1', '첫 바탕 사진을 기억하지 않았어요: ' + first);
  await page.evaluate(() => { const id = 'walk_test0002', t0 = new Date('2026-11-10T10:00:00+09:00').getTime(), tr = []; for (let i = 0; i < 30; i++) tr.push([37.5 + i * 0.0002, 127.0, t0 + i * 30000]); localStorage.setItem('track:' + id, JSON.stringify(tr)); localStorage.setItem('walkMode:' + id, '"trek"'); });
  await put('ph_bg2', 'walk_test0002', new Date('2026-11-10T10:05:00+09:00').getTime());
  await page.goto(BASE); await sleep(2500);
  const again = await page.evaluate(() => JSON.parse(localStorage.getItem('homeBgPick') || 'null'));
  ok(again === 'ph_bg1', '새 기록이 생기자 바탕 사진이 바뀌었어요: ' + again);
});

// ─── 15. 일행 채팅: 같은 사람이 여러 기기로 들어와도 한 사람 (판 -306 '참석자가 왜 이렇게 많지?') ───
await test('일행 채팅 · 같은 이름은 한 사람으로 셈', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  await page.evaluate(async () => {
    localStorage.setItem('tripMe', JSON.stringify('meA')); localStorage.setItem('nick', JSON.stringify('길벗'));
    const R = await __T.trRoom('tpeopletest0001'), t = Date.now();
    await __T.trSet('room:' + R.rid, { v: 1, last: { tc: t, tp: t, tl: t, tm: t }, tl: [], tp: [],
      tm: [{ by: 'meA', nm: '길벗', t }, { by: 'meB', nm: '길벗', t }, { by: 'meC', nm: '길벗 ', t }, { by: 'jA', nm: 'jin', t }, { by: 'jB', nm: 'Jin', t }, { by: 'jung', nm: '정은', t }],
      tc: [{ id: 'c1', by: 'meB', nm: '길벗', x: '멋지다 앱', t }] });
  });
  page.errs = [];
  await page.goto(BASE + '?troom=1#tr=tpeopletest0001&n=길벗'); await sleep(2500);
  noErr(page, '일행 채팅');
  const txt = await page.evaluate(() => document.body.innerText);
  ok(/함께하는 사람 3명/.test(txt), '3명이 아니에요: ' + (txt.match(/함께하는 사람 \d+명/) || [''])[0]);
  ok(!/①|②|③/.test(txt), '같은 사람에 ①② 번호가 붙었어요');
  ok(/길벗\(나\)/.test(txt), '내 이름에 (나)가 없어요');
  // 판 -306: AI 묻기는 계획 화면 아래 메뉴 하나로 — 채팅 칸엔 'AI 도우미에게' 단추가 없어야 해요
  ok(!(await page.$$eval('button', bs => bs.some(b => /AI 도우미에게/.test(b.textContent)))), "일행 채팅에 'AI 도우미에게' 단추가 또 있어요");
  ok(await page.$('.tr-in') && /보내기/.test(txt), '일행 채팅 입력칸·보내기가 없어요');
});

// ─── 16. 자동 기록: 위치마다 무겁게 저장하지 않아도 길이 기록으로 남음 (판 -307 '폰이 갑자기 느려졌어') ───
await test('자동 기록 · 가벼운 저장으로도 기록이 남음', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(() => {
    localStorage.removeItem('walkNow'); localStorage.setItem('autoSt', '{}');
    let lat = 37.5, ts = Date.now() - 3 * 3600e3, writes = 0; const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === 'autoSt') writes++; return set.call(this, k, v); };
    __T.autoFix(lat, 126.9, 10, 30, ts);
    for (let i = 0; i < 600; i++) { lat += 0.00018; ts += 1440; __T.autoFix(lat, 126.9, 10, 30, ts); }   // 차로 약 12km
    const moving = writes;
    for (let i = 0; i < 30; i++) { ts += 30000; __T.autoFix(lat, 126.9, 10, 30, ts); }   // 15분 머묾
    Storage.prototype.setItem = set;
    const ids = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(k => k.startsWith('track:'));   // 판 -461 길은 큰 저장소(key()로 보임)
    return { moving, n: ids.length, pts: ids.length ? JSON.parse(localStorage.getItem(ids[0])).length : 0, seg: __T.autoSt().seg };
  });
  ok(r.moving < 60, '움직이는 동안 저장이 너무 잦아요: ' + r.moving + '번');
  ok(r.n === 1 && r.pts > 500, '머문 뒤 기록이 안 남았어요: ' + JSON.stringify(r));
  ok(!r.seg, '기록을 끝낸 뒤에도 길을 모으고 있어요');
});

await test('여행 경비 · 회비(공금) + 내가 쓴 돈 정산 (판 -309)', async page => {
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const hh = [{ id: 'h1', n: '우리 집' }, { id: 'h2', n: '2가정' }, { id: 'h3', n: '3가정' }];
    const p = { id: 'x', nd: 3, fund: { on: 1, per: 300000, cur: 'KRW', hh }, exp: [{ id: 'e1', amt: 750000, cur: 'KRW', by: 'pot', d: 0 }, { id: 'e2', amt: 60000, cur: 'KRW', by: 'h1', d: 1 }] };
    const C = __T.expCalc(p, null);
    return { tot: C.tot, left: C.potLeft, tr: C.tr.map(t => t.fid + '>' + t.tid + ':' + Math.round(t.v)).sort(), g: __T.expGuess('저녁 훠궈') };
  });
  ok(r.tot === 810000, '쓴 돈 합계가 81만 원이어야 해요 ' + r.tot);
  ok(r.left === 150000, '남은 공금이 15만 원이어야 해요 ' + r.left);
  ok(JSON.stringify(r.tr) === JSON.stringify(['pot>h1:90000', 'pot>h2:30000', 'pot>h3:30000']), '공금에서 9만·3만·3만을 돌려줘야 해요 ' + JSON.stringify(r.tr));
  ok(r.g === 'meal', '저녁 훠궈는 식사로 짐작해야 해요 ' + r.g);
});

await test('여행 경비 · 가정 이름은 함께 가는 사람으로 (판 -325)', async page => {
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const mem = [{ id: 'a', n: '민석' }, { id: 'b', n: '영희' }, { id: 'c', n: '철수' }, { id: 'd', n: '민지' }];
    const p1 = { id: 'x', mem, fund: { on: 1, per: 300000, hh: [{ id: 'h1', m: ['a', 'b'] }, { id: 'h2', m: ['c', 'd'] }] } };
    const p2 = { id: 'y', fund: { on: 1, per: 300000, hh: [{ id: 'h1' }, { id: 'h2' }, { id: 'h3' }] } };
    return [__T.expWho(p1).map(w => w.n), __T.expWho(p2).map(w => w.n)];
  });
  ok(JSON.stringify(r[0]) === JSON.stringify(['민석·영희', '철수·민지']), '가정 이름이 사람 이름이어야 해요 ' + JSON.stringify(r[0]));
  ok(JSON.stringify(r[1]) === JSON.stringify(['우리 집', '가정 2', '가정 3']), '사람이 없으면 우리 집·가정 2·가정 3 ' + JSON.stringify(r[1]));
});

// ─── 17. 비춰 읽기: 중국·일본은 '중국어/일본어' 칸 안, 베트남은 따로 칸, 베트남엔 '중국어' 없음 (판 -318·319) ───
await test('비춰 읽기 탭 · 베트남 계획엔 중국어 메뉴 없음', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  await page.evaluate(() => { __T.planSave({ id: 'pvn1', name: '하노이', start: '2026-12-01', nd: 2, it: [{ id: 'a', d: 0, t: '09:00', n: '호안끼엠', k: 'spot', lat: 21.0287, lng: 105.8524 }], at: Date.now(), u: Date.now() });
    __T.planSave({ id: 'pkr1', name: '서울', start: '2026-12-01', nd: 1, it: [{ id: 'a', d: 0, t: '09:00', n: '경복궁', k: 'spot', lat: 37.5796, lng: 126.977 }], at: Date.now(), u: Date.now() }); });
  page.errs = [];
  await page.goto(BASE + '?plan=1&p=pvn1'); await sleep(1500); noErr(page, '하노이 계획');
  const vn = await page.$$eval('.tv-bar button, .tv-bar a', a => a.map(x => x.textContent));
  ok(vn.some(x => /비춰 읽기/.test(x)), '베트남 계획에 비춰 읽기가 없어요: ' + vn.join(','));
  ok(!vn.some(x => /중국어/.test(x)), '베트남 계획에 중국어 메뉴가 나와요');
  await page.evaluate(() => __T.planSave({ id: 'pcn1', name: '장가계', start: '2026-12-01', nd: 2, it: [{ id: 'a', d: 0, t: '09:00', n: '천문산', k: 'spot', lat: 29.05, lng: 110.48 }], at: Date.now(), u: Date.now() }));
  await page.goto(BASE + '?plan=1&p=pcn1'); await sleep(1500);
  const cn = await page.$$eval('.tv-bar button, .tv-bar a', a => a.map(x => x.textContent));
  ok(cn.some(x => /중국어/.test(x)) && !cn.some(x => /비춰 읽기/.test(x)), '중국 계획 아래 메뉴가 이상해요: ' + cn.join(','));
  await page.click('.tv-bar button:has-text("중국어")'); await sleep(500);
  ok(await page.$('button:has-text("카메라로 비춰 읽기")'), "중국어 칸에 '카메라로 비춰 읽기'가 없어요");
  await page.goto(BASE + '?plan=1&p=pkr1'); await sleep(1500);
  const kr = await page.$$eval('.tv-bar button, .tv-bar a', a => a.map(x => x.textContent));
  ok(!kr.some(x => /비춰 읽기/.test(x)), '국내 계획에 비춰 읽기가 나와요');
});

// ─── 18. 구경(보기만)과 일행 나누기 (판 -320) ───
await test('구경 · 목록에 없는 이름은 보기만, 화면도 좁게', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(() => { localStorage.setItem('nick', JSON.stringify('나그네'));
    const S = { own: { by: 'o' }, perm: { by: 'o', m: { x: { r: 1, v: 1 }, y: { r: 0 } }, def: { r: 1, w: 1, ai: 0 } }, tk: [{ by: 'a', nm: '민 석' }, { by: 'b', nm: '옆집' }], mn: ['민석', '민준'] };
    const a = __T.permOf(S, 'a'), b = __T.permOf(S, 'b'), x = __T.permOf(S, 'x'), y = __T.permOf(S, 'y'), b0 = __T.permOf(Object.assign({}, S, { mn: [] }), 'b'), o = __T.permOf(S, 'o');
    return { a: [a.r, a.w, a.v], b: [b.r, b.w, b.v], x: [x.r, x.w, x.v], y: [y.r], b0: [b0.w, b0.v], o: o.w }; });
  ok(JSON.stringify(r.a) === '[1,1,0]', '목록에 있는 이름(띄어쓰기 달라도)은 일행이어야 해요 ' + r.a);
  ok(JSON.stringify(r.b) === '[1,0,1]', '목록에 없는 이름은 구경(보기만)이어야 해요 ' + r.b);
  ok(JSON.stringify(r.x) === '[1,0,1]', '주인이 구경으로 정한 사람은 고치기가 꺼져야 해요 ' + r.x);
  ok(r.y[0] === 0, "주인이 '못 봄'으로 정하면 못 봐야 해요");
  ok(r.b0[0] === 1 && !r.b0[1], '함께 가는 사람 목록이 비었으면 예전처럼 일행이어야 해요');
  ok(r.o === 1, '주인은 늘 다 돼야 해요');
  // 초대 창에서 목록에 없는 이름을 적으면: 함께 가는 사람에 안 들어가고 구경
  await page.evaluate(() => { localStorage.removeItem('nick'); __T.planSave({ id: 'pview1', name: '오사카', start: '2026-12-01', nd: 2, room: { code: 'tviewertest0001' }, shOn: 1,
    mem: [{ id: 'm1', n: '민석' }, { id: 'm2', n: '민준' }], it: [{ id: 'a', d: 0, t: '09:00', n: '오사카성', k: 'spot', lat: 34.687, lng: 135.526 }], at: Date.now(), u: Date.now() }); });
  page.errs = [];
  await page.goto(BASE + '?plan=1&p=pview1'); await sleep(1500);
  if (!(await page.$('.iv-in'))) await page.evaluate(() => __T.planAskName(__T.planAll().find(x => x.id === 'pview1'), true));
  await sleep(400);
  ok(await page.$('.iv-in'), '초대 이름 창이 안 떠요');
  await page.fill('.iv-in', '옆집 아저씨'); await sleep(200);
  ok(await page.isVisible('.iv-vh'), "목록에 없는 이름을 적는데 '구경으로 들어가요' 안내가 안 보여요");   // 판 -323
  await page.fill('.iv-in', '민준'); await sleep(200);
  ok(!(await page.isVisible('.iv-vh')), '목록에 있는 이름인데 구경 안내가 보여요');
  await page.fill('.iv-in', '옆집 아저씨'); await page.click('.iv-go'); await sleep(800);
  const st = await page.evaluate(() => ({ mem: __T.planAll().find(x => x.id === 'pview1').mem.length, v: __T.permIsV(__T.planAll().find(x => x.id === 'pview1')) }));
  ok(st.mem === 2, '목록에 없는 이름이 함께 가는 사람에 저절로 들어갔어요 ' + st.mem);
  ok(st.v, '목록에 없는 이름이 구경이 아니에요');
  await page.evaluate(async () => { const R = await __T.trRoom('tviewertest0001'), t = Date.now();   // 판 -321: 구경은 '구경에게도'로 켠 일행 위치만
    await __T.trSet('room:' + R.rid, { v: 1, last: { tc: t, tp: t, tl: t, tm: t }, tc: [{ id: 'c1', by: 'u1', nm: '민석', x: '비밀 대화', t }], tp: [], tm: [],
      tl: [{ id: 'u1', by: 'u1', nm: '민석', lat: 34.69, lng: 135.5, at: t, t, vw: 1 }, { id: 'u2', by: 'u2', nm: '민준', lat: 34.7, lng: 135.51, at: t, t }] }); });
  await page.goto(BASE + '?plan=1&p=pview1'); await sleep(1500); noErr(page, '구경 계획 화면');
  await sleep(1500);
  const pins = await page.$$eval('.tr-pin', a => a.length), mapTxt = await page.evaluate(() => (document.querySelector('.mapbox') || document.body).innerText);
  ok(pins === 1, '구경에게는 위치 공유를 구경에게도 켠 사람 1명만 보여야 해요: ' + pins);
  ok(!/비밀 대화/.test(mapTxt), '구경 지도에 일행 대화 말풍선이 보여요');
  
  const bar = await page.$$eval('.tv-bar button, .tv-bar a', a => a.map(x => x.textContent));
  ok(!bar.some(x => /AI 묻기/.test(x)), '구경에게 AI 묻기가 보여요: ' + bar.join(','));
  ok(bar.some(x => /사진/.test(x)) && !bar.some(x => /일행 채팅/.test(x)), "구경 아래 메뉴는 '일행 채팅' 대신 '사진'이어야 해요: " + bar.join(','));
  ok(!(await page.$('.n-ib[aria-label="일행 초대 · 일정 보내기"]')), '구경에게 초대 단추가 보여요');
  ok(/구경하는 중/.test(await page.evaluate(() => document.body.innerText)), "맨 위에 '구경하는 중' 안내가 없어요");
  await page.click('.pm-ban.v'); await sleep(400);
  const vs = await page.evaluate(() => document.body.innerText);
  ok(/구경도 보는 것/.test(vs) && /일행만 보는 것/.test(vs), "구경 안내를 눌러도 '보는 것 / 일행만 보는 것'이 안 나와요");
  await page.goto(BASE + '?plan=1&p=pview1'); await sleep(1500);
  await page.click('.tv-bar button:has-text("준비·정보")'); await sleep(500);
  const prep = await page.evaluate(() => document.body.innerText);
  ok(!/함께 가는 사람|여행 경비|예약 · 항공권|체크리스트/.test(prep), '구경에게 준비·정보의 일행 것(함께 가는 사람·경비·예약·체크리스트)이 보여요');
  // 일행 쪽: 준비·정보에 '🔒 일행만 보는 정보' 묶음, 채팅 칸에 '일행만 봐요'
  await page.evaluate(() => { localStorage.setItem('planV:pview1', '0'); localStorage.setItem('planMe:pview1', '"m1"'); localStorage.setItem('nick', '"민석"'); localStorage.setItem('cloudOn', 'true'); localStorage.setItem('cloudUid', '"uidTEST"'); });   // 판 -333: 일행은 로그인한 사람
  await page.goto(BASE + '?plan=1&p=pview1'); await sleep(1500);
  await page.click('.tv-bar button:has-text("준비·정보")'); await sleep(500);
  ok(/🔒 일행만 보는 정보/.test(await page.evaluate(() => document.body.innerText)), "일행 준비·정보에 '일행만 보는 정보' 묶음이 없어요");
  await page.goto(BASE + '?plan=1&p=pview1&room=1'); await sleep(1500);
  ok(/일행만 봐요/.test(await page.$eval('.tr-in', t => t.placeholder)), "일행 채팅 칸에 '일행만 봐요'가 없어요");
  await page.evaluate(() => { localStorage.setItem('planV:pview1', '1'); localStorage.setItem('planMe:pview1', '"v"'); localStorage.setItem('nick', '"옆집 아저씨"'); localStorage.setItem('cloudOn', 'false'); });
  await page.goto(BASE + '?plan=1&p=pview1&room=1'); await sleep(2000); noErr(page, '구경 일행 채팅');
  const btns = await page.$$eval('button', bs => bs.map(b => b.textContent));
  ok(!btns.some(x => /💬 대화|📍 위치|보내기|사진 올리기|일행 초대/.test(x)), '구경에게 대화·위치·보내기·올리기·초대가 보여요: ' + btns.filter(x => /대화|위치|보내기|올리기|초대/.test(x)).join(','));
});

await test('첫 화면 꾸미기·바탕 사진이 같은 계정 다른 기기로 감 (판 -323)', async page => {
  await page.goto(BASE + '?my=1');
  const r = await page.evaluate(async () => {
    const cloud = {}, get = async k => cloud[k] ?? null, put = async (k, v) => { cloud[k] = v; };
    const deco = { pins: [{ k: 'r', t: 'walk_a', pid: 'p1', x: 30, y: 40, s: 100, a: 1 }], at: 5000 }, hero = 'data:image/jpeg;base64,AAAA';
    // 휴대폰: 꾸민 첫 화면 + 예전에 고른 바탕(시각 없음) → 올림
    localStorage.clear(); localStorage.setItem('homeDeco', JSON.stringify(deco)); localStorage.setItem('homeHero', JSON.stringify(hero));
    const g1 = await __T.decoSync(get, put);
    // PC: 아무것도 없음 → 받음
    localStorage.clear(); localStorage.setItem('homeBgPick', JSON.stringify('old'));
    const g2 = await __T.decoSync(get, put);
    const pc = { deco: JSON.parse(localStorage.getItem('homeDeco')), hero: JSON.parse(localStorage.getItem('homeHero')), pick: JSON.parse(localStorage.getItem('homeBgPick')) };
    // PC에서 더 나중에 꾸밈 → 휴대폰의 예전 것이 덮지 않음
    localStorage.setItem('homeDeco', JSON.stringify({ pins: [], at: 9000 })); localStorage.setItem('homeDecoAt', '9000');
    const g3 = await __T.decoSync(get, put);
    return { g1, g2, g3, pc, cl: JSON.parse(cloud['x/deco']).at };
  });
  ok(r.g1 === 0 && r.g2 === 1, '받음 표시가 틀림 ' + JSON.stringify(r));
  ok(r.pc.deco && r.pc.deco.pins.length === 1 && r.pc.deco.pins[0].pid === 'p1', 'PC가 꾸미기를 못 받음');
  ok(r.pc.hero === 'data:image/jpeg;base64,AAAA', 'PC가 바탕 사진을 못 받음');
  ok(r.pc.pick === null, '받은 바탕보다 예전에 고른 사진이 남음');
  ok(r.g3 === 0 && r.cl === 9000, '더 나중에 꾸민 것이 클라우드에 안 올라감');
  noErr(page, '첫 화면 꾸미기 맞추기');
});

await test('같은 계정이면 여행 일행에서도 같은 사람 · 방 주인 쪽이 이김 (판 -329)', async page => {
  await page.goto(BASE + '?my=1');
  const r = await page.evaluate(async () => {
    const S = by => JSON.stringify({ own: { by, nm: '길벗' }, perm: { by, m: {}, def: { r: 1, w: 1, ai: 0 } } });
    // PC(주인 아님)가 먼저 맞춤 → 자기 '나'를 올림
    localStorage.clear(); localStorage.setItem('tripMe', '"pcpcpcpc11"'); localStorage.setItem('tripPermC:tx1', S('phph2222ph'));
    const a = await __T.tripMeSync(null);
    // 휴대폰(방 주인)이 맞춤 → PC 것을 받지 않고 자기 것을 올림
    localStorage.clear(); localStorage.setItem('tripMe', '"phph2222ph"'); localStorage.setItem('tripPermC:tx1', S('phph2222ph'));
    const b = await __T.tripMeSync(a.up); const phPk = JSON.parse(localStorage.getItem('tripPk'));
    // PC가 다시 맞춤 → 휴대폰의 '나'와 열쇠를 받아 주인이 됨, 예전 '나'는 남김
    localStorage.clear(); localStorage.setItem('tripMe', '"pcpcpcpc11"'); localStorage.setItem('tripPermC:tx1', S('phph2222ph')); localStorage.setItem('tripTk:r1', '{"nm":"길벗"}');
    const c = await __T.tripMeSync(b.up);
    const p = { id: 'px', room: { code: 'tx1' }, mem: [{ n: '고민석' }] };
    return { a: a.took, aId: a.up.id, b: b.took, bId: b.up.id, bOwn: b.up.own, c: c.took, me: JSON.parse(localStorage.getItem('tripMe')), samePk: JSON.stringify(JSON.parse(localStorage.getItem('tripPk'))) === JSON.stringify(phPk),
      old: JSON.parse(localStorage.getItem('tripMeOld'))[0].id, tk: localStorage.getItem('tripTk:r1'), v: __T.permIsV(p) };
  });
  ok(r.a === 0 && r.aId === 'pcpcpcpc11', 'PC가 처음 올릴 때 틀림 ' + JSON.stringify(r));
  ok(r.b === 0 && r.bId === 'phph2222ph' && r.bOwn === 1, '방 주인 휴대폰이 주인 아닌 PC의 나로 바뀜 ' + JSON.stringify(r));
  ok(r.c === 1 && r.me === 'phph2222ph' && r.samePk, 'PC가 휴대폰의 나·열쇠를 못 받음 ' + JSON.stringify(r));
  ok(r.old === 'pcpcpcpc11' && r.tk === null, '예전 나를 안 남겼거나 이름 표시를 다시 안 올림 ' + JSON.stringify(r));
  ok(r.v === false, 'PC가 아직 구경(보기만)으로 보임');
  noErr(page, '여행 일행 같은 사람');
});

await test('일행 지도 · 같은 사람은 한 번만 (웹·앱·PC를 오가도) (판 -332)', async page => {
  await page.goto(BASE + '?my=1');
  const r = await page.evaluate(() => {
    localStorage.setItem('tripMe', '"nowme1234x"'); localStorage.setItem('tripMeOld', JSON.stringify([{ id: 'oldpc1234x' }]));
    const t = Date.now();
    const L = [{ by: 'web111', nm: '민준', at: t - 600000, lat: 1, lng: 1 }, { by: 'app222', nm: ' 민 준', at: t - 1000, lat: 2, lng: 2 },
      { by: 'oldpc1234x', nm: '길벗', at: t - 900000, lat: 3, lng: 3 }, { by: 'nowme1234x', nm: '길벗', at: t - 2000, lat: 4, lng: 4 },
      { by: 'mom333', nm: '엄마', at: t - 5000, lat: 5, lng: 5 }];
    return __T.trLocOne(L).map(x => x.by).sort();
  });
  ok(JSON.stringify(r) === JSON.stringify(['app222', 'mom333', 'nowme1234x']), '같은 사람이 여러 번 보임 ' + JSON.stringify(r));
  noErr(page, '일행 지도 한 사람');
});

await test('여행 일행은 로그인해야 · 안 하면 구경 (판 -333)', async page => {
  await page.goto(BASE + '?my=1');
  const r = await page.evaluate(() => {
    localStorage.setItem('tripMe', '"memb1234xx"');
    localStorage.setItem('tripPermC:tcode1', JSON.stringify({ own: { by: 'owner1234x', nm: '민석' }, perm: { by: 'owner1234x', m: {}, def: { r: 1, w: 1, ai: 0 } } }));
    const p = { id: 'pl1', name: '장가계', it: [], room: { code: 'tcode1' }, mem: [{ n: '민준' }] };
    localStorage.setItem('nick', '"민준"');
    const a = [__T.trLoginNeed(p), __T.permIsV(p), __T.permIsV0(p)];
    localStorage.setItem('cloudOn', 'true'); localStorage.setItem('cloudUid', '"uidABCD"');
    const b = [__T.trLoginNeed(p), __T.permIsV(p)];
    localStorage.setItem('cloudOn', 'false'); localStorage.setItem('tripMe', '"owner1234x"');
    const c = [__T.trLoginNeed(p), __T.permIsV(p)];
    const solo = __T.trLoginNeed({ id: 'x', it: [] });
    return { a, b, c, solo };
  });
  ok(r.a[0] === true && r.a[1] === true && r.a[2] === false, '로그인 안 한 일행이 구경이 아님 ' + JSON.stringify(r));
  ok(r.b[0] === false && r.b[1] === false, '로그인한 일행이 아직 구경 ' + JSON.stringify(r));
  ok(r.c[0] === false && r.c[1] === false, '방 주인 기기가 로그인을 요구받음 ' + JSON.stringify(r));
  ok(r.solo === false, '일행 방 없는 계획에 로그인을 요구함');
  noErr(page, '일행 로그인');
});

await test('계획 사진 주소가 다른 기기로 감 · 이미 있는 사진은 안 바뀜 (판 -324)', async page => {
  await page.goto(BASE + '?my=1');
  const r = await page.evaluate(() => {
    __T.planSave({ id: 'pA', name: '호도협 1안', nd: 3, it: [] }); __T.planSave({ id: 'pB', name: '호도협 2안', nd: 3, it: [] });
    localStorage.setItem('planHero:pA', JSON.stringify({ u: 'https://upload.wikimedia.org/a.jpg', v: 7, at: 1 }));
    const sent = __T.planHeroAll();
    localStorage.removeItem('planHero:pA'); localStorage.setItem('planHero:pB', JSON.stringify({ u: 'https://upload.wikimedia.org/mine.jpg', v: 7, at: 1 }));
    const n = __T.planHeroTake(Object.assign({}, sent, { pB: { u: 'https://upload.wikimedia.org/other.jpg', v: 7 }, pX: { u: 'https://x/y.jpg', v: 7 } }));
    return { keys: Object.keys(sent), n, a: JSON.parse(localStorage.getItem('planHero:pA')).u, b: JSON.parse(localStorage.getItem('planHero:pB')).u, x: localStorage.getItem('planHero:pX') };
  });
  ok(r.keys.join() === 'pA', '보낼 사진 목록이 틀림 ' + JSON.stringify(r));
  ok(r.n === 1 && r.a === 'https://upload.wikimedia.org/a.jpg', '없는 계획 사진을 못 받음');
  ok(r.b === 'https://upload.wikimedia.org/mine.jpg', '이미 보여 준 계획 사진이 바뀜');
  ok(r.x === null, '이 기기에 없는 계획에 사진을 만듦');
  noErr(page, '계획 사진 맞추기');
});

await test('기록 고르기 · 덜 쓰는 모드는 더보기 안 (판 -306)', async page => {
  await page.goto(BASE); await sleep(800);
  await page.evaluate(() => localStorage.removeItem('lastMode'));
  await page.goto(BASE); await sleep(1200);
  const r = await page.evaluate(async () => {
    const s = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '시작하기'); if (s) { s.click(); await new Promise(z => setTimeout(z, 700)); }   // 판 -757 처음 여는 화면: '시작하기' → '첫 기록 시작하기'
    const b = [...document.querySelectorAll('a,button')].find(x => /기록하기|기록 시작하기/.test(x.textContent)); if (!b) return { none: 1 }; b.click(); await new Promise(z => setTimeout(z, 300));
    const n0 = [...document.querySelectorAll('.sheet .modes .mode')].map(x => x.textContent.trim());
    document.querySelector('.sheet .modes .mode.more').click();
    const n1 = [...document.querySelectorAll('.sheet .modes .mode')].map(x => x.textContent.trim());
    return { n0, n1 };
  });
  ok(r.n0 && r.n0.length === 8 && !r.n0.some(x => /파크골프|캠핑|백패킹/.test(x)) && /더보기/.test(r.n0[7]), '처음 화면 모드가 이상해요 ' + JSON.stringify(r));
  ok(r.n1.length === 9 && r.n1.some(x => /캠핑/.test(x)) && !r.n1.some(x => /파크골프/.test(x)), '더보기를 눌러도 다 안 나와요(파크골프는 판 -406에 뺌) ' + JSON.stringify(r.n1));
  noErr(page, '기록 고르기');
});

await test('지도 이름 · 나라마다 같은 차례 (판 -327)', async page => {
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(async () => {
    const T = await __T.koHanjaLoad(), G = (la, ln) => ({ geometry: { coordinates: [ln, la] } });
    const f = (q, la, ln) => __T.koNameInfo(T, q, __T.koPlaceCC(G(la, ln)));
    return {
      osaka: f({ name: '大阪市', 'name:ko': '오사카시', 'name:en': 'Osaka' }, 34.69, 135.5),
      fuku: f({ name: '福岡市', 'name:ko': '후쿠오카시', 'name:en': 'Fukuoka' }, 33.59, 130.4),
      zjj: f({ name: '张家界市', 'name:ko': '장자제시', 'name:en': 'Zhangjiajie' }, 29.12, 110.48),
      suwon: f({ name: '수원시', 'name:zh-Hant': '水原市', 'name:en': 'Suwon' }, 37.26, 127.03),
      seoul: f({ name: '서울특별시', 'name:zh-Hant': '首爾特別市', 'name:en': 'Seoul' }, 37.56, 126.97),
      hanoi: f({ name: 'Hà Nội', 'name:zh-Hant': '河內市', 'name:ko': '하노이', 'name:en': 'Hanoi' }, 21.03, 105.85) };
  });
  ok(r.osaka && r.osaka.on === '大阪市\n대판시\n오사카시\nOsaka' && r.osaka.off === '', '일본 도시가 이상해요 ' + JSON.stringify(r.osaka));
  ok(r.fuku && r.fuku.off === '' && /^福岡市\n복강시\n후쿠오카시/.test(r.fuku.on), '대마도 쪽 일본 도시가 중국처럼 읽혀요 ' + JSON.stringify(r.fuku));
  ok(r.zjj && r.zjj.on.split('\n')[0] === '张家界市' && r.zjj.on.split('\n')[1] === '장가계시' && /장자제시\nZhangjiajie$/.test(r.zjj.on) && r.zjj.off === '장가계시', '중국 도시가 이상해요 ' + JSON.stringify(r.zjj));
  ok(r.suwon && r.suwon.on === '수원시\n水原市\nSuwon', '우리나라는 한국어·한자·영어 ' + JSON.stringify(r.suwon));
  ok(r.seoul === null, '서울은 한자 읽기가 달라 그대로');
  ok(r.hanoi && r.hanoi.on === '河內市\n하내시\n하노이\nHanoi', '베트남 ' + JSON.stringify(r.hanoi));
  noErr(page, '지도 이름');
});

// ─── 판 -331: 일행 권한 표 ───
await test('일행 권한 · 들어온 사람 표(일행 여부·권한·보는 범위)', async page => { await page.addInitScript(() => { new MutationObserver(() => document.querySelectorAll('.save-fail').forEach(x => x.remove())).observe(document, { childList: true, subtree: true }); });   // 판 -462: 인터넷을 막은 시험이라 저장 실패 창은 바로 치움
  await page.goto(BASE + '?my=1'); await sleep(800);
  await page.evaluate(() => { const t = Date.now();
    localStorage.setItem('tripMe', '"ownr"'); localStorage.setItem('nick', '"민석"');
    __T.planSave({ id: 'ptab1', name: '제주', start: '2026-12-10', nd: 2, room: { code: 'tpermtable00001', mk: 'x' }, shOn: 1,
      mem: [{ id: 'm1', n: '민석' }, { id: 'm2', n: '민준' }, { id: 'm3', n: '민수' }], it: [], at: t, u: t });
    localStorage.setItem('tripPermC:tpermtable00001', JSON.stringify({ own: { by: 'ownr', nm: '민석' }, perm: { by: 'ownr', m: { u1: { r: 1, w: 1, ai: 0 } }, def: { r: 1, w: 1, ai: 0 } },
      tk: [{ by: 'u1', nm: '민준', t: t - 3600e3 }, { by: 'u1pc', nm: '민 준', t: t - 60e3 }, { by: 'u2', nm: '옆집', t }] })); });
  page.errs = [];
  await page.evaluate(() => __T.permSheet(__T.planAll().find(x => x.id === 'ptab1'), () => {})); await sleep(700);
  noErr(page, '일행 권한 표');
  const rows = await page.$$eval('.pm-tb tbody tr', trs => trs.map(tr => [...tr.querySelectorAll('td')].map(td => td.innerText.replace(/\s+/g, ' ').trim())));
  ok(rows.length === 4, '줄이 4개(주인·민준·옆집·민수)여야 해요: ' + JSON.stringify(rows));
  const r = n => rows.find(x => x[0].startsWith(n)) || [];
  ok(/주인/.test(r('민석')[1]) && r('민석')[4] === '전체', '주인 줄이 이상해요 ' + r('민석'));
  ok(r('민준')[1] === '일행' && /기기 2대/.test(r('민준')[0]) && r('민준')[4] === '전체', '민준(기기 2대)이 한 줄 일행 전체여야 해요 ' + r('민준'));
  ok(r('옆집')[1] === '구경' && /목록에 없음/.test(r('옆집')[0]) && r('옆집')[4] === '일정·사진·위치', '옆집은 구경, 일정·사진·위치여야 해요 ' + r('옆집'));
  ok(/아직 안 들어옴/.test(r('민수')[0]), '민수는 아직 안 들어옴이어야 해요 ' + r('민수'));
  await page.screenshot({ path: process.env.SHOT || '/tmp/pm_tab.png' }); await page.evaluate(() => document.querySelector('.pm-scw') && document.querySelector('.pm-scw').scrollIntoView()); await page.screenshot({ path: '/tmp/pm_tab2.png' }); await page.evaluate(() => document.querySelector('.pm-tbw').scrollIntoView());
  // 구분 칸: 구경 → 못 봄 → 일행(이때 함께 가는 사람에 들어감)
  const tap = async () => { await page.evaluate(() => document.querySelectorAll('.save-fail').forEach(x => x.remove())); await page.click('.pm-tb tr:has-text("옆집") .pm-rl'); await sleep(300); };   // 판 -462: 시험은 인터넷을 막아 저장 실패 창이 떠요
  await tap(); ok(/못 봄/.test(await page.innerText('.pm-tb tr:has-text("옆집")')), '구경을 누르면 못 봄이 돼야 해요');
  await tap(); const t3 = await page.innerText('.pm-tb tr:has-text("옆집")');
  ok(/일행/.test(t3) && /전체/.test(t3), '못 봄을 누르면 일행·전체가 돼야 해요 ' + t3);
  ok(await page.evaluate(() => __T.planAll().find(x => x.id === 'ptab1').mem.some(m => m.n === '옆집')), '일행으로 바꾸면 함께 가는 사람에 들어가야 해요');
  // 같은 사람 두 기기는 고치기도 같이
  ok(await page.getAttribute('.pm-tb tr:has-text("민준") button.pm-sw', 'aria-checked') === 'true', '민준 고치기 스위치가 켜져 있어야 해요');
  await page.click('.pm-tb tr:has-text("민준") button.pm-sw'); await sleep(300);
  ok(await page.getAttribute('.pm-tb tr:has-text("민준") button.pm-sw', 'aria-checked') === 'false', '민준 고치기 스위치를 누르면 꺼져야 해요');
  // 판 -366: 표·설명에 ✓/✕ 글자가 없어야 해요(✕가 '안 됨'으로 읽혀서)
  ok(!/[✓✕]/.test(await page.innerText('.pm-tb')) && !/[✓✕]/.test(await page.evaluate(() => [...document.querySelectorAll('.pm-scw')].map(x => x.innerText).join(''))), '권한 표나 설명에 ✓/✕가 남아 있어요');
  ok(await page.$$eval('.pm-tb tbody tr', trs => trs.filter(tr => /민준/.test(tr.innerText)).length) === 1, '같은 사람 두 기기는 한 줄이어야 해요');
  // 판 -507: 권한 화면을 찾기 쉽게 — 계획 ⋯ 더보기, 일행 채팅 '함께하는 사람' 줄, 고칠 권한 없는 일행의 흐린 '함께 일정'
  await page.goto(BASE + '?plan=1&p=ptab1'); await sleep(1500); page.errs = [];
  await page.click('.n-ib[aria-label="더보기"]'); await sleep(500);
  await page.click('button.n-row:has-text("일행 권한")'); await sleep(600);
  ok(await page.$('.pm-tb'), "계획 ⋯ 더보기 '일행 권한'을 누르면 권한 표가 열려야 해요");
  await page.goto(BASE + '?plan=1&p=ptab1&room=1'); await sleep(1800);
  ok(/권한 ›/.test(await page.evaluate(() => (document.querySelector('.tr-ppl') || {}).innerText || '')), "일행 채팅 사람 줄에 '권한 ›'이 없어요");
  await page.click('.tr-ppl'); await sleep(600);
  ok(await page.$('.pm-tb'), '일행 채팅 사람 줄을 누르면 권한 표가 열려야 해요');
  noErr(page, '권한 찾기');
  await page.evaluate(() => __T.permAskW(__T.planAll().find(x => x.id === 'ptab1'))); await sleep(300);
  ok(/고치기를 켜 달라/.test(await page.evaluate(() => document.body.innerText)), '고칠 권한이 없을 때 부탁할 말이 안 보여요');
  // 판 -507: 초대받은 일행(주인 아님)은 계획 맨 위 '바탕화면에 MPD 두기' 한 줄, 주인은 없음
  ok(!(await page.$('.pm-ban.inv')), '주인 화면에 바탕화면 두기 줄이 보여요');
  await page.evaluate(() => { const t = Date.now(); __T.planSave({ id: 'pinv1', name: '부산', start: '2026-12-20', nd: 2, room: { code: 'tinvinstall0001' }, shOn: 1, mem: [{ id: 'm1', n: '민석' }], it: [], at: t, u: t });
    localStorage.setItem('planMe:pinv1', '"m1"'); localStorage.setItem('nick', '"민석"'); localStorage.removeItem('installHide'); });
  await page.goto(BASE + '?plan=1&p=pinv1'); await sleep(1500); page.errs = [];
  ok(await page.isVisible('.pm-ban.inv'), "초대받은 일행 계획 맨 위에 '바탕화면에 MPD 두기'가 없어요");
  await page.screenshot({ path: '/tmp/inv1.png' });
  await page.click('.pm-ban.inv'); await sleep(500);
  ok(/바탕화면에 추가하기/.test(await page.evaluate(() => document.body.innerText)), "'두기'를 누르면 추가 순서가 나와야 해요(설치 창을 못 받은 브라우저)");
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(x => x.remove()));
  await page.click('.pm-ban.inv .inv-x'); await sleep(400);
  ok(!(await page.isVisible('.pm-ban.inv').catch(() => false)), '✕를 누르면 사라져야 해요');
  noErr(page, '바탕화면 두기');
  // 판 -516: 계획에서 '두기'를 누른 뒤 바탕화면 아이콘(브라우저 앱)으로 켜면 그 여행 계획이 바로 열림, 한 번만
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('invOpen') || '""')) === 'pinv1', "'두기'를 누르면 이 여행을 기억해야 해요");
  await page.evaluate(() => { const t = Date.now(), d = new Date(t + 5 * 864e5); const q = __T.planAll().find(x => x.id === 'pinv1'); q.start = d.toISOString().slice(0, 10); __T.planSave(q); });
  await page.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
  await page.goto(BASE); await sleep(2000);
  ok(/[?&]p=pinv1/.test(page.url()), '바탕화면 아이콘으로 켜면 그 여행 계획이 열려야 해요: ' + page.url());
  await page.goto(BASE); await sleep(1500);
  ok(!/[?&]p=pinv1/.test(page.url()), '거기서 첫 화면으로 가면 다시 끌려가지 않아야 해요: ' + page.url());
});

// ─── 판 -516: 카톡으로 받은 여행 초대 링크는 카톡 안에서 열리면 곧바로 기본 브라우저로(한 번만) ───
await test('카톡 안에서 연 여행 초대 링크는 기본 브라우저로', async page => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 KAKAOTALK 10.9.0' }); window.__kkTest = []; });
  await page.goto(BASE + '?plan=1#ps=abcdefghij.KEYKEY'); await sleep(1200);
  const k = await page.evaluate(() => window.__kkTest.slice());
  ok(k.length === 1 && /^kakaotalk:\/\/web\/openExternal\?url=/.test(k[0]) && decodeURIComponent(k[0].split('url=')[1]).includes('#ps=abcdefghij.KEYKEY'), '초대 링크(열쇠 #ps 포함)를 기본 브라우저로 넘겨야 해요: ' + JSON.stringify(k));
  await page.goto(BASE + '?plan=1#ps=abcdefghij.KEYKEY'); await sleep(1000);
  ok((await page.evaluate(() => window.__kkTest.length)) === 0, '돌아온 뒤엔 다시 넘기지 않아야 해요');
  await page.goto(BASE + '?plan=1&p=xx'); await sleep(800);
  ok((await page.evaluate(() => window.__kkTest.length)) === 0, '초대 링크가 아닌 계획 화면은 넘기지 않아요');
});

// ─── 판 -350: 안드로이드 휴대폰 브라우저 첫 화면은 '바탕화면에 추가' 대신 'MPD 앱 받기' ───
await test('안드로이드 웹 첫 화면은 앱 받기 카드', async page => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' }));
  await page.goto(BASE); await sleep(1500);
  const txt = await page.evaluate(() => document.body.innerText);
  ok(txt.includes('MPD 앱 받기'), '앱 받기 카드가 없어요');
  ok(!txt.includes('바탕화면에 추가'), '안드로이드인데 바탕화면에 추가 카드가 나와요');
  await page.route('**/MPD.apk', r => r.fulfill({ body: 'x', headers: { 'content-type': 'application/vnd.android.package-archive', 'content-disposition': 'attachment; filename=MPD.apk' } }));   // 휴대폰처럼 내려받기로(화면은 그대로)
  await page.getByRole('button', { name: '받기', exact: true }).click(); await sleep(500);
  ok(await page.evaluate(() => !!document.querySelector('[aria-label="MPD 앱 설치"]')), '받기를 눌러도 설치 순서가 안 나와요');
  noErr(page, '안드로이드 첫 화면');
});
await test('컴퓨터 첫 화면은 바탕화면에 추가 그대로', async page => {
  await page.goto(BASE); await sleep(1500);
  const txt = await page.evaluate(() => document.body.innerText);
  ok(!txt.includes('MPD 앱 받기'), '컴퓨터에 앱 받기 카드가 나와요');
});

// ─── 판 -351: 지인에게 보내는 앱 받기 쪽(md.html)은 장점을 먼저, 받기는 누를 때만 ───
await test('앱 받기 쪽은 장점을 먼저 보여 주고 누를 때 받음', async page => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' }));
  let got = 0;
  await page.route('**/MPD.apk', r => { got++; r.fulfill({ body: 'x', headers: { 'content-disposition': 'attachment; filename=MPD.apk' } }); });
  await page.goto(BASE + 'md.html'); await sleep(1500);
  const txt = await page.evaluate(() => document.body.innerText);
  for (const w of ['지난 여행도 사진만으로', '지도 위 이동 영상', '링크 하나로 공유']) ok(txt.includes(w), '장점 글이 없어요: ' + w);
  ok(got === 0, '열자마자 저절로 내려받아요');
  ok(await page.evaluate(() => !!document.querySelector('meta[property="og:image"]')), '카톡 미리보기 그림이 없어요');
  await page.click('#dl'); await sleep(800);
  ok(got === 1, '무료로 받기를 눌러도 안 받아요');
  ok(await page.evaluate(() => document.getElementById('how').classList.contains('on')), '설치 순서가 안 나와요');
  noErr(page, 'md.html');
});

// ─── 판 -354: 미리 받은 예전 지도 조각 목록 때문에 지도가 거칠게(길이 바다 위로) 보이던 것 ───
await test('지도 조각 목록은 인터넷이 되면 새로 · 끊기면 예전 판 조각이라도', async page => {
  await page.goto(BASE); await sleep(1000);
  const TJ = 'https://tiles.openfreemap.org/planet';
  await page.route(TJ, r => r.fulfill({ body: JSON.stringify({ tiles: ['https://tiles.openfreemap.org/planet/NEW/{z}/{x}/{y}.pbf'] }), contentType: 'application/json' }));
  await page.route('**/planet/NEW/**', r => r.fulfill({ status: 404, body: '' }));
  const res = await page.evaluate(async TJ => {
    const c = await caches.open('md-vt-v1');
    await c.put(TJ, new Response(JSON.stringify({ tiles: ['https://tiles.openfreemap.org/planet/OLD/{z}/{x}/{y}.pbf'] })));
    await c.put('https://tiles.openfreemap.org/planet/OLD/14/13394/7148.pbf', new Response(new Uint8Array([7, 7, 7])));
    const j = await __T.vtGet(TJ, 'json');
    const saved = await (await c.match(TJ)).json();
    const b = new Uint8Array(await __T.vtGet('https://tiles.openfreemap.org/planet/NEW/14/13394/7148.pbf', 'buf'));
    return { now: j.tiles[0], saved: saved.tiles[0], alt: [...b].join(',') };
  }, TJ);
  ok(/NEW/.test(res.now), '저장해 둔 예전 조각 목록을 그대로 써요: ' + res.now);
  ok(/NEW/.test(res.saved), '저장한 조각 목록이 새것으로 안 바뀌었어요');
  ok(res.alt === '7,7,7', '새 판 조각을 못 받을 때 예전 판으로 받아 둔 조각을 안 써요');
  noErr(page, '지도 조각 목록');
});

// ─── 판 -355: 사진으로 만든 여행의 비행(곧은 줄) 가운데 🚗이 섞여 보이던 것 ───
await test('사진으로 만든 곧은 비행 줄은 차가 아니라 비행', async page => {
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const D = (a, b) => { const R = 6371000, x = (b[1] - a[1]) * Math.PI / 180 * Math.cos((a[0] + b[0]) / 2 * Math.PI / 180), y = (b[0] - a[0]) * Math.PI / 180; return Math.hypot(x, y) * R; };
    const tr = [], line = (a, b) => { const d = D(a, b), k = Math.min(400, Math.max(1, Math.ceil(d / 100), Math.ceil((b[2] - a[2]) / 240000))); for (let s = 1; s < k; s++) { const q = s / k; tr.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]); } tr.push(b); };
    const h = 3600000, t0 = Date.UTC(2026, 10, 20, 2), HK = [22.31, 113.92, t0], AIR = [34.5, 123.5, t0 + 2.5 * h], ICN = [37.46, 126.44, t0 + 4 * h];   // 비행기 창 사진 → 인천은 시속 약 280km(평균)
    const FERRY = [37.3, 126.2, t0 + 7 * h], F2 = [36.5, 126.2, t0 + 8.6 * h];   // 배: 곧게 89km 시속 약 55km
    tr.push(HK); line(HK, AIR); line(AIR, ICN); tr.push([37.4601, 126.4401, t0 + 4 * h + 600000]); tr.push(FERRY); line(FERRY, F2);
    const m = __T.trackModes(tr), i1 = tr.indexOf(AIR), i2 = tr.indexOf(ICN), i3 = tr.indexOf(FERRY);
    return { leg2: m.slice(i1 + 1, i2 + 1), ferry: m.slice(i3 + 2, m.length) };
  });
  ok(!/c/.test(r.leg2) && /f/.test(r.leg2), '비행기 안 사진 → 인천 곧은 줄에 차가 섞여요: ' + r.leg2.slice(0, 40));
  ok(!/f/.test(r.ferry), '느린 배(곧은 줄)까지 비행으로 그려요');
  noErr(page, '비행 줄');
});

// ─── 판 -356: 홍콩 시내처럼 이름이 많으면 한자 읽기 이름을 모든 글자 층에 통째로 넣어 휴대폰 지도가 비었음 ───
await test('한자 읽기 이름은 층마다 그 층 이름만 · 1200개까지', async page => {
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(async () => {
    await __T.koHanjaLoad();
    const calls = {}, on = {}, feats = { place: [{ properties: { name: '香港' }, geometry: { type: 'Point', coordinates: [114.16, 22.28] } }],
      transportation_name: Array.from({ length: 1500 }, (_, i) => ({ properties: { name: '德輔道' + String.fromCharCode(0x4e00 + i) }, geometry: { type: 'Point', coordinates: [114.16, 22.28] } })) };
    const mm = { getStyle: () => ({ layers: [{ id: 'label_city', 'source-layer': 'place', metadata: { koName: 1 }, layout: { 'text-field': 'A' } }, { id: 'highway_name', 'source-layer': 'transportation_name', metadata: { koName: 1 }, layout: { 'text-field': 'B' } }] }),
      querySourceFeatures: (s, o) => feats[o.sourceLayer] || [], setLayoutProperty: (id, k, v) => { calls[id] = v; }, on: (e, f) => { on[e] = f; } };
    __T.koHanjaWire(mm, false); on.idle(); await new Promise(z => setTimeout(z, 800));
    const n = id => Array.isArray(calls[id]) ? (calls[id].length - 3) / 2 : 0;
    return { city: n('label_city'), road: n('highway_name'), cityHasRoad: JSON.stringify(calls.label_city || '').includes('德輔道') };
  });
  ok(r.city >= 1, '도시 이름 층에 한자 읽기가 없어요');
  ok(!r.cityHasRoad, '도시 이름 층에 길 이름까지 통째로 넣어요');
  ok(r.road > 0 && r.road <= 1200, '길 이름 층 이름 수가 너무 많아요: ' + r.road);
  noErr(page, '한자 읽기 이름');
});

// ─── 판 -357: 사진으로 만든 여행에서 배로 바다를 건넌 곧은 줄이 걸어간 것으로 보이던 것 ───
await test('길 없는 곧은 줄(배)은 걷기가 아니라 탈것 · 영상은 배', async page => {
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const D = (a, b) => { const R = 6371000, x = (b[1] - a[1]) * Math.PI / 180 * Math.cos((a[0] + b[0]) / 2 * Math.PI / 180), y = (b[0] - a[0]) * Math.PI / 180; return Math.hypot(x, y) * R; };
    const mk = sh => { const tr = [], line = (a, b) => { const d = D(a, b), k = Math.min(400, Math.max(1, Math.ceil(d / 100), Math.ceil((b[2] - a[2]) / 240000))); for (let s = 1; s < k; s++) { const q = s / k; tr.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q, null, sh]); } tr.push(b); };
      const t0 = Date.UTC(2025, 0, 11, 1), HK = [22.287, 114.152, t0], MO = [22.197, 113.56, t0 + 3 * 3600000];   // 홍콩 → 마카오 배 약 61km, 사진 사이 3시간(시속 약 20km)
      // 배 타기 전 걸은 길(흔들림 1, 굽은 길)
      for (let i = 0; i < 30; i++) tr.push([22.29 + Math.sin(i / 3) * 0.0008, 114.16 - i * 0.00026, t0 - (30 - i) * 30000, null, 1]);
      tr.push(HK); line(HK, MO); return tr; };
    const tr = mk(null), m = __T.trackModes(tr, 15), sea = m.slice(31);
    const P = __T.filmPath(tr, false, 6, 3.5).P, boat = P.filter(p => p.boat).length;
    const plan = __T.filmPath(mk(0), false, 6, 3.5).P.filter(p => p.boat).length;
    return { walkOnSea: (sea.match(/w/g) || []).length, seaLen: sea.length, boat, plan };
  });
  ok(r.walkOnSea === 0, `바다 위 곧은 줄 ${r.seaLen}점 가운데 ${r.walkOnSea}점이 걷기예요`);
  ok(r.boat > 100, '이동 영상에서 바다 건너기가 배로 안 나와요');
  ok(r.plan === 0, '흔들림 값이 있는 곧은 줄(계획 미리 보기)까지 배로 그려요');
  noErr(page, '배');
});

// ─── 판 -358: 기록에서 고른 대표 사진을 영상 첫 사진으로 ───
await test('영상 첫 사진은 고른 대표 사진 먼저', async page => {
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const cand = [{ p: { id: 'a' } }, { p: { id: 'b' }, star: true }, { p: { id: 'c' } }, { p: { id: 'v', v: 1 } }];
    localStorage.removeItem('walkCover:album_x'); const none = __T.filmCoverG('album_x', cand);
    localStorage.setItem('walkCover:album_x', JSON.stringify('c')); const got = __T.filmCoverG('album_x', cand);
    localStorage.setItem('walkCover:album_x', JSON.stringify('none')); const pic = __T.filmCoverG('album_x', cand);
    localStorage.setItem('walkCover:album_x', JSON.stringify('v')); const vid = __T.filmCoverG('album_x', cand);
    localStorage.removeItem('walkCover:album_x');
    return { none, got: got && got.p.id, pic, vid };
  });
  ok(r.got === 'c', '고른 대표 사진을 영상 첫 사진으로 안 써요');
  ok(r.none === null && r.pic === null && r.vid === null, '고르지 않았는데(또는 풍경 그림·동영상) 대표 사진으로 잡아요');
  noErr(page, '영상 첫 사진');
});

// ─── 판 -359: 차로 다닌 기록 카드에 '걸은 거리'가 두 번(서로 다른 값) 나오지 않게 (지인 '차량으로 이동한 것인데 통계는 맞는 건지?') ───
await test('차로 다닌 기록 카드 거리 글은 한 번씩', async page => {
  await page.goto(BASE); await sleep(1200);
  const r = await page.evaluate(() => {
    const t0 = Date.parse('2026-11-23T08:00:00+09:00'), tr = [];
    for (let i = 0; i < 40; i++) tr.push([37.50 + i * 0.0001, 127.00, t0 + i * 20000, 50, 5]);          // 걷기 약 450m
    for (let i = 1; i <= 120; i++) tr.push([37.504 + i * 0.004, 127.00 + i * 0.002, t0 + 800000 + i * 30000, 50, 0]);   // 차 약 60km (시속 60km 넘게)
    const st = __T.trackStats(tr, false);
    return { st, car: __T.cardDistStats(st, '걸은'), walk: __T.cardDistStats({ d: 2000, walk: 2000, fly: 0 }, '걸은') };
  });
  const walkLines = r.car.filter(x => x.startsWith('걸은 거리'));
  ok(r.st.d - r.st.walk > 300, '시험 길이 차로 간 길로 안 나뉘었어요: ' + JSON.stringify(r.st));
  ok(walkLines.length === 1, "'걸은 거리'가 " + walkLines.length + '번 나와요: ' + r.car.join(' / '));
  ok(r.car.some(x => x.startsWith('전체 이동')), '전체 이동이 없어요');
  ok(r.walk.length === 1 && r.walk[0].startsWith('걸은 거리'), '걷기만 한 기록 거리 글이 이상해요: ' + r.walk.join(' / '));
  noErr(page, '첫 화면');
});

// ─── 판 -359: 영상도 기록 지도와 같은 걷기/탈것 나누기 (찻길 흔들림 0 · 배 위 사진으로 꺾인 곧은 줄) ───
await test('영상: 사진으로 만든 찻길·배 위 사진 바닷길은 걷기가 아니라 탈것', async page => {
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const D = (a, b) => { const R = 6371000, x = (b[1] - a[1]) * Math.PI / 180 * Math.cos((a[0] + b[0]) / 2 * Math.PI / 180), y = (b[0] - a[0]) * Math.PI / 180; return Math.hypot(x, y) * R; };
    const line = (tr, a, b, sh) => { const d = D(a, b), k = Math.min(400, Math.max(1, Math.ceil(d / 100), Math.ceil((b[2] - a[2]) / 240000))); for (let s = 1; s < k; s++) { const q = s / k; tr.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q, null, sh]); } tr.push(b.concat([null, sh])); };
    const t0 = Date.UTC(2025, 0, 11, 1), h = 3600000;
    // ① 배: 배 위에서 찍은 사진 4장으로 꺾인 바닷길 (사진 사이 2~2.5km, 평균 시속 약 12km)
    const A = []; A.push([22.197, 113.56, t0, null, 1]);
    const S = [[22.205, 113.58], [22.215, 113.60], [22.222, 113.62], [22.235, 113.64], [22.245, 113.66]];
    S.forEach((p, i) => line(A, A[A.length - 1].slice(0, 3), [p[0], p[1], t0 + (i + 1) * 0.2 * h], null));
    const fa = __T.filmPath(A, false, 6, 3.5).P, boat = fa.filter(p => p.boat).length, walkA = fa.slice(1).filter(p => !p.car && !p.fly).length;
    // ② 찻길(흔들림 0): 굽은 길 15km를 2시간(시속 7.5km, 기다린 시간 포함)
    const B = []; for (let i = 0; i <= 150; i++) B.push([22.3 + Math.sin(i / 9) * 0.01, 114.0 + i * 0.00095, t0 + i * 48000, null, 0]);
    const fb = __T.filmPath(B, false, 6, 3.5).P, carB = fb.slice(1).filter(p => p.car).length;
    // ③ 계획 미리 보기(plain)는 예전대로 빠르기로만
    const fc = __T.filmPath(B, false, 6, 3.5, true).P, carC = fc.slice(1).filter(p => p.car).length;
    return { boat, walkA, nA: fa.length, carB, nB: fb.length, carC };
  });
  ok(r.walkA === 0 && r.boat > 0, `배 위 사진으로 꺾인 바닷길 ${r.nA}점 가운데 ${r.walkA}점을 걷기로 그려요(배 ${r.boat}점)`);
  ok(r.carB > r.nB * 0.9, `사진으로 만든 찻길(흔들림 0)을 걷기로 그려요: 차 ${r.carB}/${r.nB}`);
  ok(r.carC === 0, '계획 미리 보기까지 흔들림 값으로 차를 갈라요');
  noErr(page, '영상 걷기/탈것');
});

// ─── 판 -360: 들어와서 보기 — 받은 사람도 내 기록 화면 그대로 (사진 전부·대표 사진), 받은 사람 자료는 안 건드림, 지운 사진·기록은 링크에서도 ───
await test('들어와서 보기: 받은 사람도 내 화면 그대로 · 지우면 링크에서도', async page => {
  const store = new Map(), FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/';
  const fsRoute = async route => { const req = route.request(), u = req.url(), path = decodeURIComponent(u.slice(FS.length).split('?')[0]);
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (req.method() === 'DELETE') { store.delete(path); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (!store.has(path)) return route.fulfill({ status: 404, body: '{}', contentType: 'application/json' });
    return route.fulfill({ status: 200, body: JSON.stringify({ fields: { d: { stringValue: store.get(path) } } }), contentType: 'application/json' }); };
  await page.route(u => u.href.startsWith(FS), fsRoute);
  const t = await seed(page);
  const url = await page.evaluate(async t => {
    const jpg = async (c) => { const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const g = cv.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 400, 300); return await new Promise(r => cv.toBlob(r, 'image/jpeg', .8)); };
    const tr = JSON.parse(localStorage.getItem('track:' + t));
    for (let i = 0; i < 5; i++) { const b = await jpg(['red', 'green', 'blue', 'orange', 'purple'][i]); await __T.photoPut({ id: 'ph_g' + i, t, ts: tr[i * 10][2], lat: tr[i * 10][0], lng: tr[i * 10][1], blob: b, thumb: await __T.shrinkImage(b, 120, 'url', .7) }); }
    localStorage.setItem('walkCover:' + t, JSON.stringify('ph_g3'));
    localStorage.setItem('walkNote:' + t, JSON.stringify('친구들과 즐거운 하루'));
    return await __T.guestLink({ t, hide: 0, ph: 1 });
  }, t);
  ok(/\?v=gv[a-z0-9]+#k=/.test(url), '링크 모양이 이상해요: ' + url);
  ok([...store.keys()].some(k => /\/m\/h$/.test(k)) && [...store.keys()].filter(k => /\/p\//.test(k)).length >= 5, '서버에 본문·사진이 안 올라갔어요');
  ok(![...store.values()].some(v => v.includes('시험 걷기') || v.includes('친구들과')), '서버에 잠그지 않은 글이 있어요');
  // 받은 사람(다른 휴대폰): 자기 기록이 하나 있음
  const rp = await newPage(); await rp.route(u => u.href.startsWith(FS), fsRoute);
  try {
    await rp.goto(BASE + '?my=1'); await rp.evaluate(() => { localStorage.setItem('track:mine_1', JSON.stringify([[37.5, 127, 1, 0], [37.51, 127.01, 60000, 0]])); localStorage.setItem('trackName:mine_1', JSON.stringify('내 산책')); });
    const before = await rp.evaluate(() => JSON.stringify(Object.keys(localStorage).sort()));
    await rp.goto(url.replace(/^.*?\?/, BASE + '?').replace('#', '&full=1#')); await sleep(3500);   // 판 -634 사진 있는 걷기는 요약으로 열려서, 숫자 화면을 견주는 이 시험은 full=1로
    const v = await rp.evaluate(() => ({ h1: document.querySelector('.vw-ttl h1')?.textContent, hero: !!document.querySelector('.vw-hero:not([hidden]) img'), gal: document.querySelectorAll('.gallery img').length,
      note: document.body.innerText.includes('친구들과 즐거운 하루'), more: !!document.querySelector('[aria-label="더보기"]'), share: !!document.querySelector('.vb-r [aria-label="공유"]'), mine: document.body.innerText.includes('내 산책'),
      keys: JSON.stringify(Object.keys(localStorage).sort()) }));
    ok(v.h1 === '시험 걷기', '제목이 안 보여요: ' + v.h1);
    ok(v.hero, '대표 사진이 안 보여요');
    ok(v.gal === 5, '사진이 다 안 보여요: ' + v.gal);
    ok(v.note, '메모가 안 보여요');
    ok(!v.more && !v.share, '받은 사람에게 보낸 사람 전용 단추(더보기·공유)가 보여요');
    ok(!v.mine, '받은 사람 자기 기록이 섞였어요');
    ok(v.keys === before, '받은 사람 휴대폰 저장 칸이 바뀌었어요');
    noErr(rp, '받은 화면');
    if (process.env.SHOT) await rp.screenshot({ path: process.env.SHOT, fullPage: true });
    // 보낸 사람이 사진 하나를 지우면 링크에서도 빠져요
    await page.evaluate(async () => { await __T.photoDel('ph_g1'); }); await sleep(3000);
    await rp.reload(); await sleep(3000);
    const g2 = await rp.evaluate(() => document.querySelectorAll('.gallery img').length);
    ok(g2 === 4, '지운 사진이 받은 링크에 남아 있어요: ' + g2);
    // 기록을 지우면 서버에서도 지워요
    await page.evaluate(async t => { await __T.guestDrop(t); }, t);
    ok(![...store.keys()].some(k => k.includes('/rooms/gv') || k.startsWith('rooms/gv')), '기록을 지웠는데 서버에 남았어요: ' + [...store.keys()].slice(0, 3).join(','));
  } finally { await rp.ctx.close(); }
  noErr(page, '보낸 쪽');
});

await test('들어와서 보기: 여러 날 여행도 날마다까지 그대로', async page => {
  const store = new Map(), FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/';
  const fsRoute = async route => { const req = route.request(), u = req.url(), path = decodeURIComponent(u.slice(FS.length).split('?')[0]);
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (req.method() === 'DELETE') { store.delete(path); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (!store.has(path)) return route.fulfill({ status: 404, body: '{}', contentType: 'application/json' });
    return route.fulfill({ status: 200, body: JSON.stringify({ fields: { d: { stringValue: store.get(path) } } }), contentType: 'application/json' }); };
  await page.route(u => u.href.startsWith(FS), fsRoute);
  await page.goto(BASE + '?my=1');
  const url = await page.evaluate(async () => {
    const days = [];
    for (let d = 0; d < 2; d++) { const id = 'walk_trip' + d, t0 = new Date(`2025-01-${String(9 + d).padStart(2, "0")}T10:00:00+08:00`).getTime(), tr = [];
      for (let i = 0; i < 40; i++) tr.push([22.28 + i * 0.0003 + d * 0.01, 114.15 + i * 0.0002, t0 + i * 60000, 10, 1]);
      localStorage.setItem('track:' + id, JSON.stringify(tr)); localStorage.setItem('trackName:' + id, JSON.stringify('홍콩 ' + (d + 1) + '일')); localStorage.setItem('walkMode:' + id, JSON.stringify('travel')); localStorage.setItem('walkAlbum:' + id, JSON.stringify('album_hk')); days.push(id); }
    localStorage.setItem('albums', JSON.stringify([{ id: 'album_hk', name: '홍콩 · 마카오 여행', days }]));
    localStorage.setItem('walkMode:album_hk', JSON.stringify('travel'));
    return await __T.guestLink({ t: 'album_hk', hide: 0, ph: 1 });
  });
  const rp = await newPage(); await rp.route(u => u.href.startsWith(FS), fsRoute);
  try {
    await rp.goto(url.replace(/^.*?\?/, BASE + '?')); await sleep(3000);
    const sv = await rp.evaluate(() => ({ h1: document.querySelector('.sy-tx h1')?.textContent, dm: document.querySelector('.ts-dmore')?.getAttribute('href') || '', full: document.querySelector('.ts-more')?.getAttribute('href') || '', nt: [...document.querySelectorAll('.ts-night')].map(e => e.textContent) }));
    ok(sv.nt.length === 1 && /숙소에서 묵음/.test(sv.nt[0]), '받은 링크도 날 사이 묵은 줄 한 번, 보낸 사람 계획 이름은 안 감(판 -584): ' + JSON.stringify(sv.nt));
    ok(sv.h1 === '홍콩 · 마카오 여행' && /\?v=gv[a-z0-9]+&d=walk_trip\d#k=/.test(sv.dm), '받은 여행 결과 화면(판 -420): ' + JSON.stringify(sv));
    ok(!sv.full, '받은 여행 결과 화면에도 예전 화면 줄 없음(판 -528): ' + sv.full);
    await rp.goto(new URL(sv.dm.replace(/&d=[^#]+/, '&full=1'), rp.url()).href); await sleep(3000);   // 예전 화면 주소는 그대로 열려요(예전 링크)
    const v = await rp.evaluate(() => ({ h1: document.querySelector('.vw-ttl h1')?.textContent, days: [...document.querySelectorAll('a.n-row')].map(a => a.getAttribute('href')), txt: document.body.innerText }));
    ok(v.h1 === '홍콩 · 마카오 여행', '여행 제목이 안 보여요: ' + v.h1);
    ok(v.days.length === 2 && v.days.every(h => /\?v=gv[a-z0-9]+&d=walk_trip\d#k=/.test(h)), '날마다 줄이 받은 링크 안으로 안 이어져요: ' + v.days.join(' '));
    ok(/1박 2일/.test(v.txt), '기간이 안 보여요: ' + v.txt.slice(0, 200).replace(/\n/g, ' / '));
    await rp.goto(new URL(v.days[1], rp.url()).href); await sleep(2500);
    const d2 = await rp.evaluate(() => document.querySelector('.vw-ttl h1')?.textContent);
    ok(d2 === '홍콩 2일', '날 하나를 열면 그날이 안 보여요: ' + d2);
    noErr(rp, '받은 여행');
  } finally { await rp.ctx.close(); }
});

// ─── 판 -535: 받은 링크 사진은 보이는 것부터 · 그 자리에서 선명하게 · 동영상 큰 ▶ · 위아래로 밀어도 넘어감 ───
await test('받은 링크 · 보이는 사진부터 받아 그 자리에서 선명하게 · 화면 다시 안 그림 (판 -535)', async page => {
  const store = new Map(), FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/';
  const fsRoute = async route => { const req = route.request(), u = req.url(), path = decodeURIComponent(u.slice(FS.length).split('?')[0]);
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (req.method() === 'DELETE') { store.delete(path); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (!store.has(path)) return route.fulfill({ status: 404, body: '{}', contentType: 'application/json' });
    return route.fulfill({ status: 200, body: JSON.stringify({ fields: { d: { stringValue: store.get(path) } } }), contentType: 'application/json' }); };
  await page.route(u => u.href.startsWith(FS), fsRoute);
  await page.goto(BASE + '?my=1'); await sleep(500);
  const url = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), days = [], cv = document.createElement('canvas'); cv.width = 320; cv.height = 240; const x = cv.getContext('2d');
    for (let d = 0; d < 2; d++) { const id = 'walk_rp' + d, t0 = new Date(`2025-05-${10 + d}T09:00:00+09:00`).getTime(), tr = [];
      for (let i = 0; i < 120; i++) tr.push([33.45 + i * 0.002 + d * 0.3, 126.5 + i * 0.002, t0 + i * 120000, 10, 1]);
      set('track:' + id, tr); set('trackName:' + id, '제주 ' + (d + 1) + '일차'); set('walkMode:' + id, 'travel'); set('walkAlbum:' + id, 'album_rp'); days.push(id);
      for (let k = 0; k < 6; k++) { const at = tr[k * 20]; for (let j = 0; j < 2; j++) { x.fillStyle = `hsl(${(d * 6 + k) * 27 + j * 9},70%,50%)`; x.fillRect(0, 0, 320, 240);
        const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)), c2 = document.createElement('canvas'); c2.width = 8; c2.height = 6; c2.getContext('2d').drawImage(cv, 0, 0, 8, 6);
        await __T.photoPut({ id: `rp${d}_${k}_${j}`, t: id, ts: at[2] + j * 60000, lat: at[0], lng: at[1], blob: b, thumb: c2.toDataURL('image/jpeg', .6) }); } } }
    set('albums', [{ id: 'album_rp', name: '제주 여행', days }]); set('walkMode:album_rp', 'travel');
    return await __T.guestLink({ t: 'album_rp', hide: 0, ph: 1 });
  });
  const rp = await newPage(), asked = [];
  await rp.setViewportSize({ width: 390, height: 780 });
  await rp.route(u => u.href.startsWith(FS), async route => { const p = decodeURIComponent(route.request().url().slice(FS.length).split('?')[0]); if (/\/p\//.test(p)) { asked.push(p); await new Promise(z => setTimeout(z, 500)); } return fsRoute(route); });
  try {
    await rp.goto(url.replace(/^.*?\?/, BASE + '?'));
    await rp.waitForFunction(() => document.querySelectorAll('.ts-sc img[data-pid]').length > 5, null, { timeout: 20000 });
    await rp.waitForFunction(() => document.querySelector('.sy-cd'), null, { timeout: 9000 }).catch(() => {}); const sm = await rp.evaluate(() => ({ st: window.__tsSy && window.__tsSy.state.done, p: document.querySelector('.ts-page').className.includes('m-ph'), d: document.querySelectorAll('.sy-cd img[data-pid]').length, hero: !!document.querySelector('.sy-up img[data-pid]'), me: !!document.querySelector('.ts-me'), bk: !!document.querySelector('.ts-home[href]') }));
    ok(!sm.p && sm.hero && sm.d >= 1 && sm.me && !sm.bk, '받은 사람도 한 장 요약부터(대표 사진과 길 위 사진, 내 MPD로 가는 단추 없음) (판 -618): ' + JSON.stringify(sm)); await rp.click('.sy-nav .t');
    const last = await rp.evaluate(() => { document.querySelector('.ts-sy').__keep = 1; const L = [...document.querySelectorAll('.ts-sc img[data-pid]')], im = L[L.length - 1]; im.scrollIntoView({ block: 'center' }); return { id: im.dataset.pid, src0: im.src }; });
    await sleep(4500);
    const r = await rp.evaluate(id => { const p = __T.GV.photos.find(q => q.id === id), im = document.querySelector(`.ts-sc img[data-pid="${id}"]`); return { h: p && p._h, src: im && im.src, keep: !!(document.querySelector('.ts-sy') || {}).__keep, n: __T.GV.photos.length }; }, last.id);
    const at = asked.findIndex(p => p.includes('/' + r.h + '_'));
    ok(at >= 0 && at <= 9, `화면에 보이는 사진을 먼저 받아요(찍은 차례로는 ${r.n}장 중 마지막쯤): ${at}번째로 받음`);
    ok(/^blob:/.test(r.src) && r.src !== last.src0, '큰 사진이 오면 그 자리에서 선명하게 바뀌어요: ' + String(r.src).slice(0, 30));
    ok(r.keep, '사진이 올 때마다 화면 전체를 다시 그리지 않아요(보던 자리 그대로)');
    const strip = await rp.evaluate(() => { const L = [...document.querySelectorAll('.ts-ph img[data-pid]')]; return { n: L.length, bad: L.filter(im => !__T.GV.photos.some(p => p.id === im.dataset.pid)).length, sharp: L.filter(im => /^blob:/.test(im.src)).length }; });
    ok(strip.bad === 0, '이동 중 사진 줄도 사진 아이디로(그 자리에서 선명하게): ' + JSON.stringify(strip));
    // 크게 보기: 위로 밀면 다음 사진
    const sw = await rp.evaluate(async () => { const im = document.querySelector('.ts-sc img[data-pid]'); im.click(); await new Promise(z => setTimeout(z, 400));
      const bg = [...document.querySelectorAll('.sheet-bg')].pop(), cap = () => bg.textContent.match(/(\d+) \/ (\d+)/), a = cap() && cap()[1];
      const tch = (type, y) => bg.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: bg, clientX: 200, clientY: y })], changedTouches: [new Touch({ identifier: 1, target: bg, clientX: 200, clientY: y })] }));
      tch('touchstart', 600); tch('touchmove', 450); tch('touchend', 450); await new Promise(z => setTimeout(z, 300)); const b = cap() && cap()[1], n = cap() && cap()[2]; return { a, b, n }; });
    ok(sw.a && sw.b && +sw.b === (+sw.a % +sw.n) + 1, '크게 보기에서 위로 밀면 다음 사진: ' + JSON.stringify(sw));
    noErr(rp, '받은 링크 사진');
  } finally { await rp.ctx.close(); }
});

await test('동영상 · 저절로 재생이 막히면 가운데 큰 ▶ · 포토북은 위로 밀어도 다음 장 (판 -535)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(async () => {
    HTMLMediaElement.prototype.play = function () { return Promise.reject(new DOMException('막힘', 'NotAllowedError')); };   // 절전·카톡 안 브라우저처럼
    const box = document.createElement('span'); box.className = 'ts-v vbox'; box.style.cssText = 'position:fixed;left:10px;top:10px;width:132px;height:132px;display:block';
    box.append(Object.assign(document.createElement('img'), { alt: '동영상' })); document.body.append(box);
    __T.vidLive(box, { id: 'v1', v: 1, blob: new Blob(['x'], { type: 'video/mp4' }) }); await new Promise(z => setTimeout(z, 900));
    return { blk: !box.classList.contains('vpl'), ov: getComputedStyle(box, '::after').opacity };
  });
  ok(r.blk && r.ov === '1', '저절로 재생이 막힌 동영상 칸엔 큰 ▶가 보여요: ' + JSON.stringify(r));
});

// ─── 판 -519: 받은 여행 링크는 '우리가 나온 장면'부터 (지인 '별로 볼게 없대. 자기 얼굴도 안나오고 · 관심 없는 사진만 보이고') ───
await test('받은 여행 링크 · 우리가 나온 장면 먼저 · 기록용 사진 빼기 · AI 없으면 예전 화면 (판 -519)', async page => {
  const store = new Map(), FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/';
  const fsRoute = async route => { const req = route.request(), u = req.url(), path = decodeURIComponent(u.slice(FS.length).split('?')[0]);
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (req.method() === 'DELETE') { store.delete(path); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (!store.has(path)) return route.fulfill({ status: 404, body: '{}', contentType: 'application/json' });
    return route.fulfill({ status: 200, body: JSON.stringify({ fields: { d: { stringValue: store.get(path) } } }), contentType: 'application/json' }); };
  await page.route(u => u.href.startsWith(FS), fsRoute);
  // 가짜 AI 중계: 사진 크기(가로 폭)로 어떤 사진인지 알아봐요 — 폭 = 300 + 번호
  let aiOn = true, sent = [];
  await page.route(u => /run\.app\/pick$/.test(u.href), async route => {
    if (!aiOn) return route.fulfill({ status: 503, body: '{"error":"nokey"}', contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } });
    const b = JSON.parse(route.request().postData() || '{}'); sent.push(b);
    const p = b.photos.map(x => ({ i: x.i, w: x.b64.length }));
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ content: [{ type: 'text', text: JSON.stringify({ p: b.photos.map(x => ({ i: x.i, ...window_lab(x.i) })) }) }] }) });
  });
  function window_lab(i) { return LAB[i] || { n: 0, q: 3 }; }
  // 차례(시각 순): 0 영수증 · 1 단체(사람 9) · 2 6분 뒤 단체(겹침) · 3 웃는 순간 · 4 사람 없는 풍경 · 5 둘째 날 단체 · 6 둘째 날 음식 · 7 둘째 날 셀카
  const LAB = [{ n: 0, r: 1, q: 3 }, { n: 9, g: 1, f: 1, q: 5 }, { n: 9, g: 1, q: 4 }, { n: 3, m: 1, f: 1, q: 4 }, { n: 0, view: 1, q: 4 }, { n: 6, g: 1, m: 1, q: 4 }, { n: 0, food: 1, q: 4 }, { n: 2, f: 1, q: 4 }];
  await page.goto(BASE + '?my=1');
  const url = await page.evaluate(async () => {
    const days = [], jpg = async c => { const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const g = cv.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 400, 300); return await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.8)); };
    const cols = ['#eee', '#c33', '#c34', '#3a3', '#36c', '#a3a', '#fa0', '#0aa'];
    for (let d = 0; d < 2; d++) { const id = 'walk_mo' + d, t0 = new Date(`2025-02-${26 + d}T10:00:00+09:00`).getTime(), tr = [];
      for (let i = 0; i < 40; i++) tr.push([33.59 + i * 0.002 + d * 0.05, 130.40 + i * 0.002, t0 + i * 6 * 60000, 10, 1]);
      localStorage.setItem('track:' + id, JSON.stringify(tr)); localStorage.setItem('trackName:' + id, JSON.stringify('큐슈 ' + (d + 1) + '일차')); localStorage.setItem('walkMode:' + id, JSON.stringify('travel')); localStorage.setItem('walkAlbum:' + id, JSON.stringify('album_mo')); days.push(id); }
    const at = [[0, 0], [0, 5], [0, 6], [0, 20], [0, 30], [1, 5], [1, 15], [1, 30]];
    for (let k = 0; k < 8; k++) { const [d, j] = at[k], tr = JSON.parse(localStorage.getItem('track:walk_mo' + d)), q = tr[j];
      await __T.photoPut({ id: 'mo' + k, t: 'walk_mo' + d, ts: q[2], lat: q[0], lng: q[1], blob: await jpg(cols[k]), thumb: await __T.shrinkImage(await jpg(cols[k]), 120, 'url', 0.6) }); }
    localStorage.setItem('albums', JSON.stringify([{ id: 'album_mo', name: '큐슈 여행', days }])); localStorage.setItem('walkMode:album_mo', JSON.stringify('travel'));
    return await __T.guestLink({ t: 'album_mo', hide: 0, ph: 1 });
  });
  ok(sent.length === 1 && sent[0].photos.length === 8 && sent[0].d, 'AI 중계에 사진 8장을 한 번에 보내야: ' + sent.map(s => s.photos.length));
  ok(!JSON.stringify(sent).includes('33.5') && !JSON.stringify(sent).includes('큐슈'), '중계에 위치·이름은 안 보냄');
  const rp = await newPage(); await rp.route(u => u.href.startsWith(FS), fsRoute);
  try {
    await rp.goto(url.replace(/^.*?\?/, BASE + '?')); await rp.waitForSelector('.mo', { timeout: 8000 }); await sleep(1500);
    const v = await rp.evaluate(() => ({ h1: document.querySelector('.mo-hd h1')?.textContent, ids: [...document.querySelectorAll('.mo img[data-id]')].map(i => i.dataset.id), days: [...document.querySelectorAll('.mo-dy h2')].map(h => h.textContent),
      all: document.querySelector('.mo-go a')?.getAttribute('href') || '', txt: document.body.innerText }));
    if (process.env.SHOT) await rp.screenshot({ path: process.env.SHOT, fullPage: true });
    ok(v.h1 === '큐슈 여행', '제목: ' + v.h1);
    ok(v.ids[0] === 'gv_mo1', '맨 위 = 사람 많은 단체 사진: ' + v.ids.join(','));
    ok(!v.ids.includes('gv_mo0'), '영수증(기록용) 사진은 빼야: ' + v.ids.join(','));
    ok(!v.ids.includes('gv_mo2'), '6분 뒤 다시 찍은 단체 사진은 한 장만: ' + v.ids.join(','));
    ok(v.ids.includes('gv_mo3') && v.ids.includes('gv_mo5') && v.ids.includes('gv_mo7'), '웃는 순간·둘째 날 단체·셀카가 보여야: ' + v.ids.join(','));
    ok(!v.ids.includes('gv_mo6'), '사람 사진이 둘 있는 날엔 음식 사진은 빼야: ' + v.ids.join(','));
    ok(v.ids.includes('gv_mo4'), '사람 사진이 하나뿐인 날은 풍경 한 장을 더해 두 장 넘게: ' + v.ids.join(','));
    ok(v.days.join() === 'DAY 1,DAY 2', '날 머리: ' + v.days.join());
    ok(/all=1/.test(v.all) && /#k=/.test(v.all) && /사진 8장 모두 보기/.test(v.txt) && /어디를 다녔나/.test(v.txt), '모두 보기·지도 줄: ' + v.all);
    await rp.click('.mo-go button'); await rp.waitForSelector('.mo-map .leaflet-container', { timeout: 5000 }); await sleep(600);
    const mp = await rp.evaluate(() => ({ line: document.querySelectorAll('.mo-map path.leaflet-interactive').length, pins: document.querySelectorAll('.mo-map .mo-pin').length }));
    ok(mp.line >= 2 && mp.pins >= 4, '지도에 날마다 길과 고른 사진 동그라미: ' + JSON.stringify(mp));
    await rp.goBack(); await sleep(500);
    ok(!(await rp.$('.mo-map')) && !!(await rp.$('.mo')), '휴대폰 뒤로 = 지도만 닫고 장면 화면 그대로');
    noErr(rp, '장면 화면');
    // 판 -644 나도 남기기: 장면 화면 맨 끝 카드 → 앱 받기 쪽(md.html)
    const me = await rp.evaluate(() => { const a = document.querySelector('.mo-me .me-too a'), last = [...document.querySelector('.mo').children].pop(); return { href: a?.getAttribute('href') || '', txt: a?.closest('.me-too')?.innerText || '', last: last?.className || '' }; });
    ok(me.href === 'md.html?from=moments' && /나도 이렇게 남기기/.test(me.txt) && me.last === 'mo-me', '판 -644 장면 화면 끝에 나도 남기기(앱 받기 쪽): ' + JSON.stringify(me));
    await rp.goto(new URL(v.all, rp.url()).href); await sleep(3000);
    const full = await rp.evaluate(() => ({ mo: !!document.querySelector('.mo'), h1: document.querySelector('.sy-tx h1')?.textContent, me: [...document.querySelectorAll('.me-too a')].map(a => a.getAttribute('href')), old: /나도 MPD로 다닌 길/.test(document.body.innerText) }));
    ok(!full.mo && full.h1 === '큐슈 여행', '모두 보기 = 예전 여행 결과 화면: ' + JSON.stringify(full));
    ok(full.me.length === 1 && full.me[0] === 'md.html?from=trip' && !full.old, '판 -644 여행 결과(받은 쪽)도 나도 남기기 하나 · 웹 첫 화면 단추는 없어짐: ' + JSON.stringify(full.me));
    // 사진 보기에선 다 본 자리(사진 목록 뒤)에 — 칸 순서(order)로 위로 올라오지 않게 (점검자)
    const pos = await rp.evaluate(() => { const segs = [...document.querySelectorAll('.ts-seg button')], ph = segs.find(b => /사진/.test(b.textContent)); if (ph && !document.querySelector('.ts-page.m-ph')) ph.click();
      return new Promise(r => setTimeout(() => { const c = document.querySelector('.ts-page .me-too'), im = [...document.querySelectorAll('.ts-page img')].filter(i => i.offsetParent).pop();
        r({ ph: !!document.querySelector('.ts-page.m-ph'), me: c && c.offsetParent ? c.getBoundingClientRect().top + scrollY : -1, im: im ? im.getBoundingClientRect().top + scrollY : -1 }); }, 800)); });
    ok(!pos.ph || pos.me > pos.im, '판 -644 사진 보기에선 카드가 사진들 뒤: ' + JSON.stringify(pos));
    // 받은 사람이 md.html로 가면 첫 줄 글이 받은 여행 이야기로
    await rp.goto(BASE + 'md.html?from=trip'); await sleep(400);
    const md = await rp.evaluate(() => ({ msg: document.getElementById('msg').textContent, dl: document.getElementById('dl').getAttribute('href') }));
    ok(/받은 여행처럼/.test(md.msg) && md.dl, '판 -644 md.html 첫 줄: ' + JSON.stringify(md));
  } finally { await rp.ctx.close(); }
  const own = await page.evaluate(() => { const c = __T.meTooCard('trip'); return { txt: c?.innerText || '', href: c?.querySelector('a')?.getAttribute('href'), h2: __T.meTooHref('book') }; });
  ok(own.href === './' && /내 MPD 열기/.test(own.txt) && own.h2 === './', '판 -644 이 브라우저에 내 기록이 있으면 나도 남기기 대신 내 MPD 열기: ' + JSON.stringify(own));
  const solo = await page.evaluate(() => { const L = [0, 1, 2, 3, 4].map(i => ({ id: 's' + i, ts: i * 36e5, lat: 37 + i * 0.01, lng: 127 })), lab = {}; L.forEach((p, i) => { lab[p.id] = [i === 0 ? 1 : 0, 0, 0, 0, 0, 0, 1, 4]; });
    return __T.momentPick(L, lab, ts => Math.floor(ts / 864e5)); });
  ok(solo === null, '사람 사진이 거의 없는 여행(혼자 산행)은 장면 화면 없이 예전 화면: ' + JSON.stringify(solo));
  // 중계가 안 되면 판단 없이 보내고, 받은 쪽은 예전 화면 그대로
  aiOn = false; sent = [];
  const url2 = await page.evaluate(async () => { localStorage.removeItem('aiPk:album_mo'); localStorage.setItem('trackName:walk_mo0', JSON.stringify('큐슈 첫날')); return await __T.guestLink({ t: 'album_mo', hide: 0, ph: 1 }); });
  const rp2 = await newPage(); await rp2.route(u => u.href.startsWith(FS), fsRoute);
  try {
    await rp2.goto(url2.replace(/^.*?\?/, BASE + '?')); await sleep(3500);
    const w = await rp2.evaluate(() => ({ mo: !!document.querySelector('.mo'), h1: document.querySelector('.sy-tx h1')?.textContent }));
    ok(!w.mo && w.h1 === '큐슈 여행', 'AI가 없으면 예전 여행 결과 화면: ' + JSON.stringify(w));
    noErr(rp2, '예전 화면');
  } finally { await rp2.ctx.close(); }
});

await test('여행 경비 · 인터넷이 안 돼도 예전 환율로 셈 (판 -361)', async page => {
  await seed(page); await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(async () => {
    localStorage.setItem('fxRate:CNY', JSON.stringify({ at: Date.now() - 3 * 86400e3, krw: 190, day: '' }));
    try { const o = await __T.destFx('CNY'); return o.krw + ':' + (o.old ? 'old' : 'new'); } catch (e) { return 'err'; }
  });
  ok(r === '190:old', '바깥 요청이 막혔을 때 예전 환율을 써야 해요 ' + r);
});

// ─── 판 -362: 첫 화면은 지도 중심(사용자 'MPD 첫화면 설계 다시하자' → '지도 중심') ───
await test('지도 첫 화면 · 지도·기록하기·여행 카드 · 겹친 여행 줄 없음 · 사진 모양은 그대로 고름', async page => {
  await seed(page);
  await page.evaluate(() => { const d = new Date(), ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    __T.planSave({ id: 'pl_home', name: '장가계 여행', start: ymd, nd: 3, it: [{ id: 'a', d: 0, t: '23:59', n: '천문산', k: 'spot', lat: 29.05, lng: 110.48 }], at: Date.now(), u: Date.now() }); });
  await page.goto(BASE); await sleep(2500);
  const r = await page.evaluate(() => ({ map: !!document.querySelector('.mh-map.leaflet-container'), go: !!document.querySelector('.mh-fab'), trip: (document.querySelector('.mh-trip') || {}).textContent || '',
    num: document.querySelectorAll('.mh-num').length, rows: [...document.querySelectorAll('.hp-row b')].map(b => b.textContent), bell: !!document.querySelector('[aria-label="알림"]'), style: localStorage.getItem('homeStyle'),
    sp: document.querySelector('.mh-sp').offsetHeight, peek: document.querySelector('.mh-peek').getBoundingClientRect().bottom }));
  ok(r.map && r.go, '지도나 기록하기 단추가 없어요');
  ok(r.trip.includes('장가계 여행') && r.trip.includes('1일차'), '여행 중 카드가 없어요: ' + r.trip);
  ok(r.num === 1, '오늘 일정 장소가 지도에 번호로 안 나와요: ' + r.num);
  ok(!r.rows.includes('장가계 여행'), '위 여행 카드와 같은 여행이 아래 목록에 또 나와요');
  ok(!r.bell, '눌러도 만들 예정 창만 뜨는 🔔 단추가 남아 있어요');
  ok(r.style === '"map"', '처음 한 번 지도 모양으로 안 바뀌었어요: ' + r.style);
  ok(r.peek <= 844 + 2, `처음 화면에 기록하기 단추가 다 안 보여요(아래 끝 ${Math.round(r.peek)}px)`);
  noErr(page, '지도 첫 화면');
  // 사진 모양을 고른 사람은 다음에 켜도 사진 모양 그대로(다시 지도로 바꾸지 않음)
  await page.evaluate(() => localStorage.setItem('homeStyle', '"photo"'));
  await page.goto(BASE); await sleep(2000);
  ok(await page.evaluate(() => !document.querySelector('.mh-map') && !!document.querySelector('.c-ph')), '사진 모양을 골랐는데 지도 첫 화면이 나와요');
  noErr(page, '사진 첫 화면');
});

// ─── 판 -363: 화면을 꺼도 걸음 세기(앱 걸음 센서) · 오늘 걸음(만보계) ───
await test('걸음 센서 · 화면을 꺼도 기록 걸음이 따라잡음 · 오늘 걸음은 자정·다시 켬도 바르게', async page => {
  await page.addInitScript(() => { window.__stepN = 5000; window.__boot = Date.now() - 3 * 864e5;   // 휴대폰은 사흘 전에 켬
    window.mdNativeSteps = { now: async () => ({ has: true, perm: true, n: window.__stepN, boot: window.__boot }) }; });
  const t = await seed(page);
  await page.evaluate(t => { localStorage.setItem('walkNow', JSON.stringify(t)); localStorage.setItem('walkAt', JSON.stringify(Date.now() - 60000)); localStorage.removeItem('walkSteps:' + t); }, t);
  await page.goto(BASE + '?walk=1'); await sleep(1500);
  await page.evaluate(() => { window.__stepN += 1234; }); await sleep(3500);   // 화면을 끈 동안 휴대폰이 센 걸음
  const n1 = await page.evaluate(t => (JSON.parse(localStorage.getItem('walkSteps:' + t) || '{}')).n, t);
  ok(n1 === 1234, '기록 걸음이 센서 값 차이와 달라요: ' + n1);
  await page.reload(); await sleep(1200); await page.evaluate(() => { window.__stepN = 5000 + 1234 + 100; }); await sleep(3500);   // 화면을 다시 열어도 기준 그대로
  const n2 = await page.evaluate(t => (JSON.parse(localStorage.getItem('walkSteps:' + t) || '{}')).n, t);
  ok(n2 === 1334, '다시 열었더니 걸음이 처음부터 세져요: ' + n2);
  noErr(page, '걸음 센서 기록');
  const d = await page.evaluate(() => { const mid = new Date(); mid.setHours(0, 0, 0, 0); const M = +mid, out = {};
    localStorage.removeItem('stepDay'); localStorage.removeItem('stepLast');
    const boot = M - 3 * 864e5;
    __T.stepDayFeed({ n: 9000, boot }, M - 2 * 3600e3);               // 어제 밤 10시에 읽음
    out.a = __T.stepDayFeed({ n: 9500, boot }, M + 8 * 3600e3).v;     // 오늘 아침 → 어제 밤 값부터 500
    out.b = __T.stepDayFeed({ n: 200, boot: M + 9 * 3600e3 }, M + 10 * 3600e3).v;   // 오늘 9시에 휴대폰을 다시 켬 → 500 + 200
    localStorage.removeItem('stepDay'); localStorage.removeItem('stepLast');
    const D = __T.stepDayFeed({ n: 4000, boot }, M + 12 * 3600e3); out.c = D.v; out.ap = D.ap;   // 어제 읽은 값이 없으면 지금부터(앱 켠 뒤)
    return out; });
  ok(d.a === 500 && d.b === 700, `오늘 걸음 계산이 틀려요: 아침 ${d.a}(500이어야) · 다시 켠 뒤 ${d.b}(700이어야)`);
  ok(d.c === 0 && d.ap === 1, '어제 값이 없을 때는 앱 켠 뒤부터라고 표시해야 해요');
});

await test('지도 첫 화면 · 휴대폰 아래 단추 줄이 있어도 기록하기 단추가 그 위에 (판 -364)', async page => {
  await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = ':root{padding-bottom:48px!important}'; document.head.append(st); }));
  await seed(page); await page.goto(BASE); await sleep(2000);
  const b = await page.evaluate(() => document.querySelector('.mh-fab').getBoundingClientRect().bottom);
  ok(b <= 844 - 48, `기록하기 단추가 아래 단추 줄 밑으로 내려가요(아래 끝 ${Math.round(b)}px, ${844 - 48}px 위여야)`);
  await page.evaluate(() => scrollTo(0, 99999)); await sleep(400);   // 판 -365: 판을 끝까지 올려도 머리 줄은 맨 위 그대로 · 흰 바탕
  const hd = await page.evaluate(() => { const t = document.querySelector('.mh-top'); return { top: t.getBoundingClientRect().top, solid: t.classList.contains('solid') }; });
  ok(hd.top === 0 && hd.solid, `판을 올리면 머리 줄이 밀려 올라가요(위 ${hd.top}px, 흰 바탕 ${hd.solid})`);
  noErr(page, '아래 단추 줄');
});

// ─── 판 -366: 한자 이름(漢)은 사용자가 정성 들여 정한 설정 — 새 지도에서 빠지지 않게 (사용자 '지도에 한자가 안보이네? 왜 바꿨어') ───
await test('지도 한자 이름 · 다른 선명한 지도는 설정을 따르고 첫 화면은 한글만', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(() => ({ plain: __T.mapHzArgs(undefined), keep: __T.mapHzArgs({ keep: true }), plan: __T.mapHzArgs({ hz: 'kr' }), cn: __T.mapHzArgs({ hz: true }) }));
  ok(r.plain[0] && r.keep[0], '그냥 만든 지도가 한자 설정을 안 따라요: ' + JSON.stringify(r));
  ok(!r.plain[1] && r.plan[1] && r.cn[1], '漢 단추는 hz를 준 지도에만 나와야 해요: ' + JSON.stringify(r));
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const late = await page.evaluate(() => __T.mapHzArgs({ keep: true, hzLate: true }));
  ok(late[0] && late[1] === 'late', '기록 지도는 이름 붙이기를 준비하고 단추는 나중에 붙여야 해요(판 -386): ' + JSON.stringify(late));
  ok(/mdTileLayer\(\{ keep: true, hzLate: true \}\)/.test(src) && /function hzMaybe\(\)/.test(src), '기록 지도에 漢 단추(hzMaybe)가 빠졌어요(판 -386)');
  const kd = await page.evaluate(() => [__T.hzKind(29.12, 110.48), __T.hzKind(35.68, 139.76), __T.hzKind(21.03, 105.85), __T.hzKind(37.57, 126.98), __T.hzKind(22.3, 114.17)]);
  ok(JSON.stringify(kd) === '["cn","jp","vn","","cn"]', '기록 지도 단추 종류가 틀려요(장가계는 漢이어야, 판 -387): ' + JSON.stringify(kd));
  ok(/mdTileLayer\(\{ keep: true, ko: true \}\)/.test(src), '첫 화면 지도(mhMap)는 한글만이어야 해요(판 -367 사용자 \'첫화면은 한글로만 보여줘\')');
  const ko = await page.evaluate(() => __T.mapHzArgs({ keep: true, ko: true }));
  ok(ko[0] === 'kr' && ko[1] === 'off', '첫 화면 지도는 중국 이름을 우리 한자 읽기 한 줄로만 바꿔야 해요(판 -394, 네 줄·漢 단추는 없이): ' + JSON.stringify(ko));
  ok(/koHanjaWire\(mm, jp, offOnly\)/.test(src) && /const hz = !offOnly && ls\.get\('mapHanzi'/.test(src), '첫 화면 지도가 설정을 켜면 네 줄 이름이 돼요(판 -394)');
  ok(!/if \(hanja && o && o\.btn === false && !ls\.get\('mapHanzi', false\)\) hanja = false/.test(src), '漢 단추 없는 지도(받은 링크)가 다시 중국 글자 그대로예요(판 -394)');
  ok(!/koMapLayer\(\(opt && opt\.hz\) \|\| false\)/.test(src), 'mdTileLayer가 다시 hz 없으면 한자를 끄게 바뀌었어요');
  noErr(page, '지도 한자');
});

// ─── 판 -369: 나라를 건너간 여행(홍콩 → 인천) 공유 카드 지도 칸이 비어 있던 것 ───
await test('공유 카드 지도: 먼 길도 칸 안에', async page => {
  await page.route(u => u.hostname === 'tile.openstreetmap.org', r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64') }));
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(async () => {
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const g = cv.getContext('2d');
    const out = [];
    for (const [R, ph] of [[[[22.31, 113.92], [22.2, 113.55], [37.46, 126.44]], 250], [[[37.40, 127.29], [37.41, 127.30]], 600]]) {
      const px = 72, py = 500, pw = 936, M = await __T.mapTiles(g, R, px, py, pw, ph);
      out.push(M ? M.P.every(p => p[0] >= px && p[0] <= px + pw && p[1] >= py && p[1] <= py + ph) : 'null');
    }
    return out;
  });
  ok(r[0] === true, '홍콩 → 인천 길이 카드 지도 칸 밖으로 나가요: ' + r[0]);
  ok(r[1] === true, '짧은 길이 카드 지도 칸 밖으로 나가요: ' + r[1]);
  noErr(page, '카드 지도');
});

// ─── 판 -369: 사진 보기에서 '위치' → 찍은 곳 지도 ───
await test('사진 보기: 위치를 누르면 찍은 곳 지도', async page => {
  const t = await seed(page);
  const r = await page.evaluate(async t => {
    const b = new Blob(['x'], { type: 'image/jpeg' }), p1 = { id: 'ph_w1', t, ts: Date.now(), lat: 37.401, lng: 127.291, blob: b, thumb: '' }, p2 = { id: 'ph_w2', t, ts: Date.now(), lat: null, lng: null, blob: b, thumb: '' };
    __T.showPhoto(p2, [p2, p1]); await new Promise(z => setTimeout(z, 200));
    const no = !!document.querySelector('button[aria-label="위치"]');
    document.querySelector('button[aria-label="다음 사진"]').click(); await new Promise(z => setTimeout(z, 200));
    const btn = document.querySelector('button[aria-label="위치"]'); if (!btn) return { no, btn: false };
    btn.click(); await new Promise(z => setTimeout(z, 600));
    const mapOk = [...document.querySelectorAll('.leaflet-container')].some(e => e.getBoundingClientRect().width > 300), cap = document.body.innerText.includes('찍은 곳');
    return { no, btn: true, mapOk, cap };
  }, t);
  ok(!r.no, '위치 없는 사진에도 위치 단추가 보여요');
  ok(r.btn, '위치 있는 사진에 위치 단추가 없어요');
  ok(r.mapOk && r.cap, '위치를 눌러도 찍은 곳 지도가 안 열려요');
  noErr(page, '사진 위치');
});

// ─── 판 -370: 여행 중 지난 일정·길은 회색 (사용자 '지도에 과거에 간길과 미래에 갈길 색깔을 다르게 하자') ───
// ─── 판 -553: 다음 갈 곳 = 마지막으로 다녀온 곳 바로 다음 차례 (사용자 오사카 '다음 갈곳 지정 오류') ───
await test('다음 갈 곳 · 마지막 ✓ 다음 차례 · 시각 없는 곳·지난 시각 곳 안 건너뜀 (판 -553)', async page => {
  await page.goto(BASE + '?my=1'); await page.waitForFunction(() => window.__T && __T.planNextIdx, null, { timeout: 15000 });
  const r = await page.evaluate(() => { const f = __T.planNextIdx, now = new Date(); now.setHours(15, 21, 0, 0);
    const osaka = [{ n: '공항', t: '09:00', ok: 1 }, { n: '라멘', t: '12:00', ok: 1 }, { n: '구경', ok: 1 }, { n: '시장' }, { n: '숙소', t: '15:00', ok: 1 }, { n: '타마타마' }, { n: '돈키호테', t: '14:45' }, { n: '미츠키', t: '17:30' }, { n: '바', t: '20:00' }];
    const noOk = [{ n: 'A', t: '10:00' }, { n: 'B' }, { n: 'C', t: '17:00' }];
    const allOk = [{ n: 'A', ok: 1 }, { n: 'B', ok: 1 }];
    const noTime = [{ n: 'A' }, { n: 'B' }];
    const early = [{ n: 'A', t: '16:00' }, { n: 'B', t: '18:00' }];
    const late = [{ n: 'A', t: '09:00' }, { n: 'B', t: '10:00' }];
    const forgot = [{ n: '공항', t: '08:00', ok: 1 }, { n: '시장', t: '10:00' }, { n: '절', t: '13:00' }, { n: '저녁', t: '18:00' }];   // 공항만 ✓ 누르고 잊음
    const y = new Date(now); y.setDate(y.getDate() - 1); const ymd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    const pl = { id: 'pn553', start: ymd, nd: 3, it: osaka.map((x, i) => Object.assign({ id: 'o' + i, d: 1, k: 'spot', lat: 34.66 + i * 0.002, lng: 135.5 }, x)) };
    const P = __T.planPast, past = pl.it.map(x => P(pl, 1, x, now));
    return [f(osaka, now), f(noOk, now), f(allOk, now), f(noTime, now), f(early, now), f(late, now), f(forgot, now), past]; });
  ok(r[0] === 5, '숙소 ✓ 뒤 타마타마(6번째)가 다음이어야 해요: ' + r[0]);
  ok(r[1] === 1, '✓가 없으면 시각이 지난 칸 다음 차례(시각 없는 B): ' + r[1]);
  ok(r[2] === -1 && r[3] === -1, '다 다녀왔거나 시각도 ✓도 없으면 -1: ' + r[2] + ',' + r[3]);
  ok(r[4] === 0 && r[5] === 0, '시각이 다 앞이면 첫 칸 · 다 지났으면 남은 첫 칸: ' + r[4] + ',' + r[5]);
  ok(r[6] === 3, '✓를 잊고 다녀도 2시간 넘게 지난 칸은 지난 것으로(15:21이면 저녁 칸): ' + r[6]);
  ok(JSON.stringify(r[7]) === JSON.stringify([true, true, true, false, true, false, false, false, false]), '지난 길 회색 = 오늘은 ✓ 누른 곳만(판 -561, 시장·돈키호테는 아직): ' + JSON.stringify(r[7]));
  noErr(page, '다음 갈 곳');
});

await test('지난 길 · 여행 중에만 지난 날·다녀온 곳만 지난 것 · 시각으로 짐작 안 함 (판 -561)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(() => { const d = new Date(), ymd = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const y = new Date(d); y.setDate(d.getDate() - 1); const now = new Date(d); now.setHours(12, 0, 0, 0);
    const on = { id: 'a', start: ymd(y), nd: 3 }, before = { id: 'b', start: ymd(new Date(d.getTime() + 5 * 864e5)), nd: 3 };
    const P = __T.planPast;
    return [P(on, 0, {}, now), P(on, 1, { t: '09:00' }, now), P(on, 1, { t: '15:00' }, now), P(on, 1, { t: '15:00', ok: 1 }, now), P(on, 2, { t: '08:00' }, now), P(before, 0, { t: '01:00' }, now)]; });
  ok(JSON.stringify(r) === JSON.stringify([true, false, false, true, false, false]), '지난 것 가르기가 틀려요(시각이 지났어도 ✓ 없으면 아직): ' + JSON.stringify(r));
});

await test('지도 범례 지난 길은 ✓ 누른 곳이 있을 때만 (판 -561)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const key = async ok1 => { await page.evaluate(ok1 => { const y = new Date(); y.setDate(y.getDate() - 0); const ymd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pk561', name: '범례 시험', start: ymd, nd: 2, at: 1, u: 1, it: [{ id: 'a', d: 0, k: 'spot', n: 'A', t: '06:00', lat: 34.66, lng: 135.5, ok: ok1 ? 1 : 0 }, { id: 'b', d: 0, k: 'spot', n: 'B', t: '07:00', lat: 34.67, lng: 135.51 }] }])); }, ok1);
    await page.goto(BASE + '?plan=1&p=pk561'); await sleep(2500);
    return page.evaluate(() => [...document.querySelectorAll('.pl-key')].map(e => e.textContent).join('|')); };
  const a = await key(false), b = await key(true);
  ok(!/다녀온 곳/.test(a), '✓ 없고 첫날이면 다녀온 곳 범례 없어야(시각이 지나도): ' + a);
  ok(/다녀온 곳/.test(b), '✓ 누른 곳이 있으면 다녀온 곳 범례(판 -565 글자 바뀜): ' + b);
  noErr(page, '범례 561');
});

await test('여행 계획 오늘 칸에서 기록 시작 · 둘째 날은 같은 여행에 (판 -371)', async page => {
  await seed(page); await page.goto(BASE); await sleep(600);
  await page.evaluate(() => { localStorage.removeItem('walkNow'); const y = new Date(); y.setDate(y.getDate() - 1); const ymd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;   // 판 -382: 어제 시작한 계획(첫날은 기록 안 함)
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'tpr1', name: '장가계 4박 5일', start: ymd, nd: 5, it: [], at: 1, u: 1 }])); });
  await page.goto(BASE + '?walk=1&mode=travel&go=1&pt=tpr1'); await sleep(1500);
  const a = await page.evaluate(() => { const id = JSON.parse(localStorage.getItem('walkNow')); const aid = JSON.parse(localStorage.getItem('walkAlbum:' + id)); const al = JSON.parse(localStorage.getItem('albums')).find(x => x.id === aid); return { id, aid, name: al && al.name, day: JSON.parse(localStorage.getItem('trackName:' + id)), map: JSON.parse(localStorage.getItem('planAlbum:tpr1')), url: location.search }; });
  ok(/2일차$/.test(a.day || ''), '계획 2일차에 시작했으면 기록도 2일차여야 해요(판 -382) ' + a.day);
  ok(a.id && a.name === '장가계 4박 5일' && a.map === a.aid, '계획 이름의 여행으로 시작해야 해요 ' + JSON.stringify(a));
  ok(!/pt=|go=/.test(a.url), '주소에서 go·pt를 지워야 해요 ' + a.url);
  await page.evaluate(() => localStorage.removeItem('walkNow'));
  await page.goto(BASE + '?walk=1&mode=travel&go=1&pt=tpr1'); await sleep(1500);
  const b = await page.evaluate(() => { const id = JSON.parse(localStorage.getItem('walkNow')); const aid = JSON.parse(localStorage.getItem('walkAlbum:' + id)); const al = JSON.parse(localStorage.getItem('albums')).find(x => x.id === aid); return { aid, days: al && al.days.length, name: JSON.parse(localStorage.getItem('trackName:' + id)) }; });
  ok(b.aid === a.aid && b.days === 2 && /2일차/.test(b.name), '같은 여행에 이어지고 이름은 계획 날짜(2일차)여야 해요 ' + JSON.stringify(b));
  noErr(page, '계획에서 기록 시작');
});

await test('여러 날 여행 · 날짜가 바뀌면 저절로 다음 날 (판 -372)', async page => {
  await seed(page); await page.goto(BASE); await sleep(600);
  const r = await page.evaluate(() => {
    const mid = new Date(); mid.setHours(0, 0, 0, 0); const m = mid.getTime(), id = 'walk_rolltest1';
    localStorage.setItem('albums', JSON.stringify([{ id: 'album_rt', name: '장가계', mode: 'travel', days: [id], at: m - 9e6 }]));
    localStorage.setItem('walkAlbum:' + id, '"album_rt"'); localStorage.setItem('walkMode:' + id, '"travel"'); localStorage.setItem('walkNow', JSON.stringify(id)); localStorage.setItem('walkAt', String(m - 8e6));
    localStorage.setItem('track:' + id, JSON.stringify([[29.1, 110.4, m - 7e6], [29.11, 110.41, m - 6e6], [29.12, 110.42, m + 6e5], [29.13, 110.43, m + 9e5]]));
    localStorage.setItem('walkSpots:' + id, JSON.stringify([{ n: '어제', lat: 29.1, lng: 110.4, ts: m - 7e6 }, { n: '오늘', lat: 29.12, lng: 110.42, ts: m + 6e5 }]));
    const nid = __T.albumRoll(id, m + 1e6), again = __T.albumRoll(nid, m + 2e6);
    const al = JSON.parse(localStorage.getItem('albums'))[0];
    return { nid, again, now: JSON.parse(localStorage.getItem('walkNow')), days: al.days.length, old: JSON.parse(localStorage.getItem('track:' + id)).length, nw: JSON.parse(localStorage.getItem('track:' + nid) || '[]').length,
      name: JSON.parse(localStorage.getItem('trackName:' + nid)), sp: JSON.parse(localStorage.getItem('walkSpots:' + nid) || '[]').map(s => s.n) };
  });
  ok(r.nid && r.now === r.nid && r.days === 2 && r.name === '장가계 2일차', '다음 날 기록으로 넘어가야 해요 ' + JSON.stringify(r));
  ok(r.old === 2 && r.nw === 2 && JSON.stringify(r.sp) === '["오늘"]', '자정 앞뒤로 점·들른 곳이 나뉘어야 해요 ' + JSON.stringify(r));
  ok(r.again === null, '같은 날엔 다시 넘어가지 않아야 해요');
});

await test('여행 계획 날짜 안이면 저절로 여행 기록 · 끝나면 저절로 끝 (판 -373)', async page => {
  await seed(page); await page.goto(BASE); await sleep(600);
  const r = await page.evaluate(() => {
    const d = new Date(), ymd = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    localStorage.removeItem('walkNow');
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'tpa1', name: '장가계 4박 5일', start: ymd(d), nd: 5, it: [], at: 1, u: 1 }, { id: 'tpa2', name: '오사카', start: ymd(new Date(d.getTime() + 20 * 864e5)), nd: 3, it: [], at: 1, u: 1 }]));
    const id = __T.tripAutoEnsure(true, true), again = __T.tripAutoEnsure(true, true);
    const aid = JSON.parse(localStorage.getItem('walkAlbum:' + id)), al = JSON.parse(localStorage.getItem('albums')).find(x => x.id === aid);
    const out = { id, again, name: al && al.name, map: JSON.parse(localStorage.getItem('planAlbum:tpa1')) === aid };
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'tpa1', name: '장가계 4박 5일', start: ymd(new Date(d.getTime() - 9 * 864e5)), nd: 5, it: [], at: 1, u: 1 }]));
    out.end = __T.tripAutoEnsure(true, true); out.now = localStorage.getItem('walkNow');
    localStorage.setItem('walkNow', '"walk_manual01"'); out.manual = __T.tripAutoEnsure(true, true);
    return out;
  });
  ok(r.id && r.again === r.id && r.name === '장가계 4박 5일' && r.map, '여행 날짜엔 그 계획 이름의 여행 기록이 하나만 저절로 시작돼야 해요 ' + JSON.stringify(r));
  ok(r.end === null && (r.now === null || r.now === 'null'), '여행이 끝나면 저절로 끝나야 해요 ' + JSON.stringify(r));
  ok(r.manual === 'walk_manual01', '손으로 시작한 기록은 건드리지 않아야 해요 ' + JSON.stringify(r));
});

await test('여행 계획 지도 · 실제 다닌 길은 그날 점만 (판 -374)', async page => {
  await seed(page); await page.goto(BASE); await sleep(600);
  const r = await page.evaluate(() => {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const t = d0.getTime(), ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    localStorage.setItem('albums', JSON.stringify([{ id: 'album_rr', name: 'x', mode: 'travel', days: ['walk_rr1', 'walk_rr2'], at: t }]));
    localStorage.setItem('planAlbum:prr', '"album_rr"');
    localStorage.setItem('track:walk_rr1', JSON.stringify([[37.5, 126.4, t + 1e6], [37.51, 126.41, t + 2e6], [37.52, 126.42, t + 3e6]]));
    localStorage.setItem('track:walk_rr2', JSON.stringify([[29.1, 110.4, t + 864e5 + 1e6], [29.11, 110.41, t + 864e5 + 2e6]]));
    const p = { id: 'prr', start: ymd, nd: 3 };
    return [__T.planRealSegs(p, 0).map(s => s.length), __T.planRealSegs(p, 1).map(s => s.length), __T.planRealSegs(p, 2).length];
  });
  ok(JSON.stringify(r) === '[[3],[2],0]', '날마다 그날 실제 길만 나와야 해요 ' + JSON.stringify(r));
});

await test('잘못 끝낸 기록 이어서 · 기록 지도에 오늘 일정 (판 -375)', async page => {
  await seed(page); await page.goto(BASE); await sleep(600);
  await page.evaluate(() => {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const t = Math.max(d0.getTime() + 1000, Date.now() - 3600e3), ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    localStorage.removeItem('walkNow');
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'tpz', name: '장가계', start: ymd, nd: 3, it: [{ id: 'a', d: 0, n: '공항', k: 'spot', lat: 37.46, lng: 126.44 }, { id: 'b', d: 0, n: '카페', k: 'food', lat: 37.49, lng: 126.51 }], at: 1, u: 1 }]));
    localStorage.setItem('albums', JSON.stringify([{ id: 'album_z', name: '장가계', mode: 'travel', days: ['walk_zz1'], at: t }]));
    localStorage.setItem('planAlbum:tpz', '"album_z"'); localStorage.setItem('walkAlbum:walk_zz1', '"album_z"'); localStorage.setItem('walkMode:walk_zz1', '"travel"');
    localStorage.setItem('track:walk_zz1', JSON.stringify([[37.46, 126.44, t], [37.47, 126.45, t + 6e5]]));
  });
  await page.goto(BASE + '?plan=1&p=tpz'); await sleep(2000);
  const card = await page.evaluate(() => [...document.querySelectorAll('a')].some(a => /resume=walk_zz1/.test(a.href) && /이어서/.test(a.textContent)));
  ok(card, "계획 '오늘' 칸에 '● 이어서'가 있어야 해요");
  page.errs = [];
  await page.goto(BASE + '?walk=1&resume=walk_zz1'); await sleep(2500);
  const r = await page.evaluate(() => ({ now: JSON.parse(localStorage.getItem('walkNow')), url: location.search, plan: [...document.querySelectorAll('a.leaflet-control, .leaflet-control a')].some(a => /일차 일정/.test(a.textContent)), pins: [...document.querySelectorAll('.leaflet-marker-icon')].filter(m => /^[12]$/.test(m.textContent.trim())).length }));
  ok(r.now === 'walk_zz1' && !/resume/.test(r.url), '끝낸 기록이 다시 기록 중이 돼야 해요 ' + JSON.stringify(r));
  ok(r.plan && r.pins >= 2, '기록 지도에 오늘 일정 핀과 일정 단추가 있어야 해요 ' + JSON.stringify(r));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  noErr(page, '이어서 기록');
});

await test('기록 지도 일정 단추 · 계획 연결이 다른 여행 묶음을 가리켜도 나옴 (판 -380)', async page => {
  // 사용자 기록 화면 캡처 '여행계획보기 안되네': '장가계 4박 5일 · 하나투어 2일차' 기록인데 지도에 '🗓 일정'이 없음 — 계획 연결(planAlbum:)이 같은 이름의 다른 묶음을 가리킴
  await seed(page); await page.goto(BASE); await sleep(600);
  await page.evaluate(() => {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const t = Math.max(d0.getTime() + 1000, Date.now() - 3600e3), ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    const S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), nm = '장가계 4박 5일 · 하나투어';
    S('tripPlans', [{ id: 'tpw', name: nm, start: ymd, nd: 5, it: [{ id: 'a', d: 0, n: '공항', k: 'spot', lat: 37.46, lng: 126.44 }, { id: 'b', d: 0, n: '카페', k: 'food', lat: 37.49, lng: 126.51 }], at: 1, u: 1 },
      { id: 'tpo', name: '장가계', start: '2025-01-01', nd: 2, it: [], at: 1, u: 1 }]);
    S('albums', [{ id: 'album_A', name: nm, mode: 'travel', days: [], at: t }, { id: 'album_B', name: nm, mode: 'travel', days: ['walk_w2'], at: t }]);
    S('planAlbum:tpw', 'album_A'); S('walkAlbum:walk_w2', 'album_B'); S('walkMode:walk_w2', 'travel'); S('trackName:walk_w2', nm + ' 2일차');
    S('track:walk_w2', [[37.46, 126.44, t], [37.47, 126.45, t + 6e5]]); S('walkNow', 'walk_w2'); S('walkAt', t);
  });
  await page.goto(BASE + '?walk=1'); await sleep(2500);
  const r = await page.evaluate(() => ({ link: ([...document.querySelectorAll('a.leaflet-control, .leaflet-control a')].find(a => /일차 일정/.test(a.textContent)) || {}).href || '', pins: [...document.querySelectorAll('.leaflet-marker-icon')].filter(e => /^[0-9]+$/.test(e.textContent.trim())).length, pa: JSON.parse(localStorage.getItem('planAlbum:tpw')) }));
  ok(/p=tpw/.test(r.link), "기록 지도에 '일정' 단추(그 계획으로)가 있어야 해요 " + JSON.stringify(r));
  ok(r.pins >= 2, '오늘 일정 핀이 있어야 해요 ' + JSON.stringify(r));
  ok(r.pa === 'album_A', '계획 연결을 저절로 바꾸면 안 돼요 ' + JSON.stringify(r));
  noErr(page, '기록 지도 일정');
});

await test('여행 첫날 끝낸 뒤 빈 2일차가 생기지 않게 (판 -376)', async page => {
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const t = Math.max(d0.getTime() + 1000, Date.now() - 3600e3), ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    const S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), G = k => JSON.parse(localStorage.getItem(k));
    S('tripPlans', [{ id: 'tpq', name: '장가계 4박 5일 · 하나투어', start: ymd, nd: 5, it: [], at: 1, u: 1 }]);
    // 첫날 기록은 다른 여행 묶음(B)에, 계획은 빈 2일차가 든 묶음(A)에 붙어 있는 꼬인 상태
    S('albums', [{ id: 'album_A', name: '장가계 4박 5일 · 하나투어', mode: 'travel', days: ['walk_e2'], at: t }, { id: 'album_B', name: '장가계 4박 5일 · 하나투어', mode: 'travel', days: ['walk_d1'], at: t }]);
    S('planAlbum:tpq', 'album_A');
    S('track:walk_d1', [[37.46, 126.44, t], [37.47, 126.45, t + 6e5], [37.48, 126.46, t + 9e5]]); S('walkMode:walk_d1', 'travel'); S('walkAlbum:walk_d1', 'album_B'); S('trackName:walk_d1', '장가계 4박 5일 · 하나투어 1일차');
    S('track:walk_e2', [[37.48, 126.46, Date.now() - 6e4]]); S('walkMode:walk_e2', 'travel'); S('walkAlbum:walk_e2', 'album_A'); S('trackName:walk_e2', '장가계 4박 5일 · 하나투어 2일차');
    S('walkNow', 'walk_e2'); S('walkAutoTrip', 'walk_e2'); S('walkAt', Date.now() - 6e4);
    const w1 = window.__T.tripAutoEnsure(true, true);
    const a1 = { w1, e2: localStorage.getItem('track:walk_e2'), d1n: G('track:walk_d1').length, plan: G('planAlbum:tpq') };
    // 끝내기를 누른 뒤(기록 중 아님) 다시 켜도 새 기록을 만들지 않고 첫날에 이어요
    S('walkNow', null); S('track:walk_e3', [[37.48, 126.46, Date.now() - 3e4]]); S('walkMode:walk_e3', 'travel'); S('walkAlbum:walk_e3', 'album_B'); S('walkAutoTrip', 'walk_e3');
    { const B = G('albums'); B[1].days.push('walk_e3'); S('albums', B); }   // 끝내기로 멈춘 빈 자동 기록도 합쳐져야 (판 -377)
    const w2 = window.__T.tripAutoEnsure(true, true);
    return { ...a1, w2, alb: G('albums').map(a => a.id + ':' + a.days.join(',')) };
  });
  ok(r.w1 === 'walk_d1' && r.e2 === null && r.d1n === 4 && r.plan === 'album_B', '빈 2일차를 첫날 기록에 합쳐야 해요 ' + JSON.stringify(r));
  ok(r.w2 === 'walk_d1' && !r.alb.join().includes('walk_e2') && !r.alb.join().includes('walk_e3'), '끝낸 뒤에도 첫날에 이어야 해요 ' + JSON.stringify(r));
});

await test('같은 날 둘로 나뉜 여행 기록 합치기 (판 -378)', async page => {
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const t = Math.max(d0.getTime() + 60e3, Date.now() - 3 * 3600e3), ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    const S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), G = k => JSON.parse(localStorage.getItem(k));
    S('tripPlans', [{ id: 'tpm', name: '장가계', start: ymd, nd: 5, it: [], at: 1, u: 1 }]);
    S('albums', [{ id: 'album_M', name: '장가계', mode: 'travel', days: ['walk_m1', 'walk_m2'], at: t }]); S('planAlbum:tpm', 'album_M');
    S('track:walk_m1', [[37.46, 126.44, t], [37.47, 126.45, t + 6e5]]); S('walkMode:walk_m1', 'travel'); S('walkAlbum:walk_m1', 'album_M'); S('trackName:walk_m1', '장가계 1일차');
    S('track:walk_m2', [[37.48, 126.46, t + 9e5], [37.49, 126.47, t + 12e5]]); S('walkMode:walk_m2', 'travel'); S('walkAlbum:walk_m2', 'album_M'); S('trackName:walk_m2', '장가계 2일차');
    S('walkNow', 'walk_m2'); S('walkAutoTrip', 'walk_m2'); S('walkAt', t + 9e5);
    const w = window.__T.tripAutoEnsure(true, true);
    return { w, n: G('track:walk_m1').length, gone: localStorage.getItem('track:walk_m2'), days: G('albums')[0].days, undo: !!(G('tripMergeUndo') || {}).snap };
  });
  ok(r.w === 'walk_m1' && r.n === 4 && r.gone === null && r.days.join() === 'walk_m1' && r.undo, '2일차를 1일차로 합치고 되돌리기 자료를 남겨야 해요 ' + JSON.stringify(r));
});

await test('같은 날 둘로 나뉜 여행 기록 · 누를 때 합치고 되돌리기 (판 -517)', async page => {
  // 사용자 '합쳐': 장가계 첫날 '1일차 800m'·'2일차 900m' 두 장. 운동 기록(러닝)은 같은 날이어도 안 합침
  await page.goto(BASE); await sleep(800);
  await page.evaluate(() => {
    const t = Date.UTC(2026, 10, 24, 3, 0), S = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    S('albums', [{ id: 'album_S', name: '장가계', mode: 'travel', days: ['walk_s1', 'walk_s2', 'walk_s3'], at: t }]);
    [['walk_s1', 0, 'travel', '장가계 1일차'], ['walk_s2', 3, 'travel', '장가계 2일차'], ['walk_s3', 5, 'run', '아침 러닝']].forEach(([id, h, m, n]) => {
      S('track:' + id, [[37.46, 126.44 + h / 100, t + h * 36e5], [37.47, 126.45 + h / 100, t + h * 36e5 + 6e5]]); S('walkMode:' + id, m); S('walkAlbum:' + id, 'album_S'); S('trackName:' + id, n); S('walkTz:' + id, 'Asia/Seoul'); });
  });
  await page.evaluate(async () => { await __T.photoPut({ id: 'ph_s2', t: 'walk_s2', ts: Date.UTC(2026, 10, 24, 6, 5), lat: 37.47, lng: 126.48, blob: new Blob(['x'], { type: 'image/jpeg' }) }); });
  await page.goto(BASE + '?my=1&t=album_S'); await sleep(2500);
  const line = await page.evaluate(() => [...document.querySelectorAll('.js-line')].map(e => e.textContent).join('|'));
  ok(/같은 날 기록이 2개로 나뉘어/.test(line), '맨 위에 같은 날 합치기 한 줄이 있어야 해요 ' + line);
  if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await sleep(800); await page.screenshot({ path: process.env.SHOT }); }
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('albums'))[0].days.join());
  ok(before === 'walk_s1,walk_s2,walk_s3', '누르기 전엔 아무것도 안 바뀌어야 해요 ' + before);
  await page.evaluate(() => [...document.querySelectorAll('.js-line button.a')].find(b => /합치기/.test(b.closest('.js-line').textContent) && /같은 날/.test(b.closest('.js-line').textContent)).click()); await sleep(2500);
  const r = await page.evaluate(async () => ({ days: JSON.parse(localStorage.getItem('albums'))[0].days.join(), n: JSON.parse(localStorage.getItem('track:walk_s1')).length, ph: (await __T.photoList('walk_s1')).map(p => p.id).join(), run: !!localStorage.getItem('track:walk_s3') }));
  ok(r.days === 'walk_s1,walk_s3' && r.n === 4 && r.ph === 'ph_s2' && r.run, '2일차를 1일차로 합치고 러닝은 그대로 ' + JSON.stringify(r));
  const u = await page.evaluate(async () => { await __T.sdUndo(); const d = JSON.parse(localStorage.getItem('albums'))[0].days, nid = d.find(x => !['walk_s1', 'walk_s3'].includes(x));
    return { d: d.length, n1: JSON.parse(localStorage.getItem('track:walk_s1')).length, nn: nid && JSON.parse(localStorage.getItem('track:' + nid)).length, ph: nid && (await __T.photoList(nid)).map(p => p.id).join(), nm: nid && JSON.parse(localStorage.getItem('trackName:' + nid)) }; });
  ok(u.d === 3 && u.n1 === 2 && u.nn === 2 && u.ph === 'ph_s2' && u.nm === '장가계 2일차', '되돌리면 두 기록·사진이 제자리 ' + JSON.stringify(u));
  noErr(page, '같은 날 합치기');
});

await test('여행 첫날 1일차·2일차 두 장 안 생기게 · 손으로 시작한 기록도 합침 (판 -384)', async page => {
  // 사용자 첫 화면 캡처(여행 중 1일차인데 최근 이야기에 '1일차 800m'·'2일차 900m' 같은 날 두 장)
  await page.goto(BASE); await sleep(800);
  const r = await page.evaluate(() => {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const t = Math.max(d0.getTime() + 60e3, Date.now() - 3 * 3600e3), ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    const S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), G = k => JSON.parse(localStorage.getItem(k));
    S('tripPlans', [{ id: 'tph', name: '장가계', start: ymd, nd: 5, it: [], at: 1, u: 1 }]);
    S('albums', [{ id: 'album_H', name: '장가계', mode: 'travel', days: ['walk_h1', 'walk_h2'], at: t }]); S('planAlbum:tph', 'album_H');
    S('track:walk_h1', [[37.46, 126.44, t], [37.47, 126.45, t + 6e5]]); S('walkMode:walk_h1', 'travel'); S('walkAlbum:walk_h1', 'album_H'); S('trackName:walk_h1', '장가계 1일차');
    S('track:walk_h2', [[37.48, 126.46, t + 9e5], [37.49, 126.47, t + 12e5]]); S('walkMode:walk_h2', 'travel'); S('walkAlbum:walk_h2', 'album_H'); S('trackName:walk_h2', '장가계 2일차');
    S('walkNow', 'walk_h2'); localStorage.removeItem('walkAutoTrip'); S('walkAt', t + 9e5);   // 손으로 시작한 기록(자동 기록 표시 없음)
    const w = window.__T.tripAutoEnsure(true, true);
    return { w, n: G('track:walk_h1').length, gone: localStorage.getItem('track:walk_h2'), days: G('albums')[0].days };
  });
  ok(r.w === 'walk_h1' && r.n === 4 && r.gone === null && r.days.join() === 'walk_h1', '손으로 시작한 같은 날 2일차도 1일차로 합쳐야 해요 ' + JSON.stringify(r));
  // 오늘 기록을 끝낸 뒤 계획 '오늘' 칸에서 다시 기록 시작 → 새 'n일차'를 만들지 않고 오늘 기록에 이어서
  await page.evaluate(() => { localStorage.removeItem('walkNow'); localStorage.removeItem('walkAutoTrip'); });
  await page.goto(BASE + '?walk=1&mode=travel&go=1&pt=tph'); await sleep(2500);
  const q = await page.evaluate(() => ({ now: JSON.parse(localStorage.getItem('walkNow')), days: JSON.parse(localStorage.getItem('albums'))[0].days }));
  ok(q.now === 'walk_h1' && q.days.join() === 'walk_h1', '오늘 기록이 있으면 새 기록을 만들지 말고 이어서 해야 해요 ' + JSON.stringify(q));
});

await test('초대받은 구경·로그인 안 한 사람도 위치 공유 자리와 로그인 안내 (판 -379)', async page => {
  await page.goto(BASE); await sleep(600);
  await page.evaluate(() => {
    const d0 = new Date(), ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'tpv', name: '장가계', start: ymd, nd: 3, it: [{ id: 'a', d: 0, n: '공항', k: 'spot', lat: 37.46, lng: 126.44 }], room: { code: 'ABCDEFGH' }, at: 1, u: 1 }]));
    localStorage.setItem('planV:tpv', '1');
  });
  page.errs = [];
  await page.goto(BASE + '?plan=1&p=tpv'); await sleep(2500);
  const r = await page.evaluate(() => ({ pill: [...document.querySelectorAll('.tr-sw')].map(b => b.textContent).join('|'), ban: [...document.querySelectorAll('.pm-ban')].map(b => b.textContent).join('|') }));
  ok(/내 위치 공유/.test(r.pill), '지도에 내 위치 공유 스위치가 있어야 해요 (판 -380) ' + JSON.stringify(r));
  ok(/로그인/.test(r.ban), '맨 위 줄에 로그인 안내가 있어야 해요 ' + JSON.stringify(r));
  noErr(page, '구경 계획');
});

await test('여행 화면 맨 위 기록 알약 · 여행 전엔 초대 (판 -383)', async page => {
  await page.goto(BASE); await sleep(600);
  const ymd = o => { const d = new Date(); d.setDate(d.getDate() + o); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  await page.evaluate(([a, b]) => { localStorage.removeItem('walkNow'); localStorage.setItem('tripPlans', JSON.stringify([{ id: 'tpa', name: '장가계', start: a, nd: 3, it: [], at: 1, u: 1 }, { id: 'tpb', name: '오사카', start: b, nd: 3, it: [], at: 1, u: 1 }])); }, [ymd(0), ymd(10)]);
  const top = async id => { await page.goto(BASE + '?plan=1&p=' + id); await sleep(1500); return page.evaluate(() => [...document.querySelectorAll('.tv-topbar .n-ib')].map(b => b.textContent.trim() || b.getAttribute('aria-label')).join('|')); };
  const a = await top('tpa'); ok(/기록 시작/.test(a) && !/초대/.test(a) && !/영상/.test(a), '여행 날엔 기록 알약만 ' + a);
  await page.evaluate(() => { localStorage.setItem('walkNow', '"walk_q1"'); localStorage.setItem('walkAt', String(Date.now() - 3600e3)); localStorage.setItem('track:walk_q1', '[]'); });
  const a2 = await top('tpa'); if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT }); ok(/기록 중/.test(a2), '기록 중이면 빨간 알약 ' + a2);
  const b = await top('tpb'); ok(/초대/.test(b) && !/기록/.test(b), '여행 전엔 초대 ' + b);
  await page.evaluate(() => localStorage.removeItem('walkNow'));
});

// ─── 판 -388: 기록 중 다른 화면에서도 기록이 이어짐 (사용자 '이 모드에서 기록이 멈추는 것 같네') ───
await test('기록 중에 여행 계획·첫 화면으로 가도 길이 이어짐 · 멈춤 중엔 안 넣음 (판 -388)', async page => {
  const t = await seed(page);
  await page.context().grantPermissions(['geolocation']);
  await page.context().setGeolocation({ latitude: 29.12, longitude: 110.48, accuracy: 10 });
  await page.evaluate(t => { localStorage.setItem('walkNow', JSON.stringify(t)); localStorage.setItem('track:' + t, JSON.stringify([[29.10, 110.46, Date.now() - 60000]])); localStorage.removeItem('walkPause:' + t); }, t);
  const n = () => page.evaluate(t => JSON.parse(localStorage.getItem('track:' + t)).length, t);
  for (const url of ['?plan=1', '']) {
    await page.goto(BASE + url); await sleep(2600);
    const a = await n(); await page.context().setGeolocation({ latitude: 29.12 + Math.random() * 0.01, longitude: 110.49, accuracy: 10 }); await sleep(1500);
    ok(await n() > a || a > 1, `'${url || '첫 화면'}'에서 기록 중인데 길이 안 늘어요(${a})`);
  }
  await page.evaluate(t => localStorage.setItem('walkPause:' + t, JSON.stringify({ at: Date.now() })), t);
  await page.goto(BASE + '?plan=1'); await sleep(2600); const b = await n();
  await page.context().setGeolocation({ latitude: 29.2, longitude: 110.6, accuracy: 10 }); await sleep(1500);
  ok(await n() === b, '멈춤 중인데 길이 늘어요');
  noErr(page, '다른 화면 기록');
});

// ─── 판 -389: 끊긴 길 채우기 (사용자 '그래서 잃어버린 경로 복구해') ───
await test('끊긴 길 채우기 · 그 사이 사진 위치를 지나고 · 되돌리기 · 멈춤 뒤는 안 채움 (판 -389)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const t = 'walk_gap1', t0 = Date.now() - 5 * 3600e3, tr = [];
    for (let i = 0; i < 10; i++) tr.push([29.05 + i * 0.0002, 110.48, t0 + i * 30000]);
    const a = tr[tr.length - 1]; tr.push([29.07, 110.48, a[2] + 40 * 60000]);   // 40분 · 2km 끊김(곧은 줄)
    for (let i = 1; i < 5; i++) tr.push([29.07 + i * 0.0002, 110.48, a[2] + 40 * 60000 + i * 30000]);
    tr.push([29.09, 110.50, a[2] + 90 * 60000, null, null, 1]);   // 멈춤 뒤 이어진 점(brk) — 채우면 안 돼요
    localStorage.setItem('track:' + t, JSON.stringify(tr)); localStorage.setItem('walkMode:' + t, '"hike"');
    await __T.photoPut({ id: 'ph_gap1', t, ts: a[2] + 20 * 60000, lat: 29.06, lng: 110.47, thumb: 'data:,' });   // 끊긴 사이에 찍은 사진(옆으로 1km 비켜 있음)
    const gaps = __T.trackGaps(tr).length, R = await __T.gapFill(t);
    const nt = JSON.parse(localStorage.getItem('track:' + t)), near = nt.some(q => Math.abs(q[0] - 29.06) < 0.0005 && Math.abs(q[1] - 110.47) < 0.0005);
    const sorted = nt.every((q, k) => !k || q[2] >= nt[k - 1][2]);
    __T.gapUndo(t); const back = JSON.parse(localStorage.getItem('track:' + t)).length;
    return { gaps, n: R.n, ph: R.ph, more: nt.length > tr.length, near, sorted, back, len: tr.length };
  });
  ok(r.gaps === 1 && r.n === 1, '끊긴 곳은 하나(멈춤 뒤는 빼고)여야 해요 ' + JSON.stringify(r));
  ok(r.more && r.near && r.ph === 1, '끊긴 길이 그때 찍은 사진 자리를 지나야 해요 ' + JSON.stringify(r));
  ok(r.sorted, '채운 점의 시각 차례가 섞였어요');
  ok(r.back === r.len, '되돌리기 뒤 예전 길과 달라요 ' + JSON.stringify(r));
  noErr(page, '끊긴 길 채우기');
});

// ─── 판 -394: 저절로 남은 '08:51 들른 곳'에 그 자리 이름 (사용자 장가계 받은 링크 캡처, 열 줄이 다 이름 없음) ───
await test('들른 곳 이름 · 지도 이름을 붙여 보이고 중국 한자는 우리 읽기 · 저장된 이름은 그대로 (판 -394)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    localStorage.setItem('sbNames', JSON.stringify({ '29.3500_110.4600': '天下第一桥', '29.3600_110.4700': '', '37.5000_127.0000': '호수공원' })); localStorage.setItem('sbJpV', '3');
    const box = document.createElement('div'); box.style.cssText = 'width:390px;height:400px'; document.body.append(box);
    const m = L.map(box).setView([29.35, 110.46], 14), ly = L.layerGroup().addTo(m);
    const S = [{ n: '10:35 들른 곳', k: 'stay', lat: 29.35, lng: 110.46, ts: 1 }, { n: '11:22 들른 곳', k: 'stay', lat: 29.36, lng: 110.47, ts: 2 },
      { n: '09:11 들른 곳', k: 'stay', lat: 37.5, lng: 127.0, ts: 3 }, { n: '내가 붙인 이름', k: 'stay', un: 1, lat: 29.35, lng: 110.46, ts: 4 }];
    const keep = JSON.stringify(S);
    __T.spotMarkers(ly, S); await new Promise(z => setTimeout(z, 2500));
    return { tips: [...box.querySelectorAll('.leaflet-tooltip.nm')].map(e => e.textContent), same: JSON.stringify(S) === keep };
  });
  // 판 -524 (사용자 '장소가 다 틀림. 못 맞출거면 지워!!!'): 짐작한 이름(천하제일교·호수공원)은 안 붙이고 직접 붙인 이름만
  ok(JSON.stringify(r.tips) === JSON.stringify(['내가 붙인 이름']), '지도엔 직접 붙인 이름만: ' + JSON.stringify(r.tips));
  ok(!r.tips.some(t => /\d{1,2}:\d{2}/.test(t)), '지도 이름표에 시간이 있어요(판 -396 사용자 \'지도에는 시간 빼\'): ' + JSON.stringify(r.tips));
  ok(r.tips.includes('내가 붙인 이름') && r.tips.length === 1, '이름 못 찾은 곳은 핀만, 사용자가 붙인 이름은 그대로여야 해요: ' + JSON.stringify(r.tips));
  ok(r.same, '보여 주기만 해야 하는데 들른 곳 자료가 바뀌었어요');
  noErr(page, '들른 곳 이름');
});

// ─── 판 -403: 여행 사진 저절로 (사용자 장가계 다녀와서 '사진 안 보여') ───
await test('여행 사진 · 끝내기 없이 넘어간 날도 사진첩 사진을 저절로 · 다시 해도 안 겹침 · 지운 사진은 안 돌아옴 (판 -403)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const D = 864e5, t0 = Date.now() - 3 * D, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:d1', [[29.35, 110.43, t0], [29.36, 110.44, t0 + 6 * 3600e3]]); set('track:d2', [[29.37, 110.45, t0 + D], [29.38, 110.46, t0 + D + 6 * 3600e3]]);
    set('walkAlbum:d1', 'album_zz'); set('walkAlbum:d2', 'album_zz'); set('albums', [{ id: 'album_zz', name: '장가계', days: ['d1', 'd2'], last: Date.now() - D }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    const G = [t0 + 3600e3, t0 + 2 * 3600e3, t0 + D + 3600e3, t0 + 9 * D].map((ts, i) => ({ uri: 'u' + i, ts, name: 'p' + i + '.jpg', lat: 29.35 + i * .01, lng: 110.43 }));
    window.mdNativePhotos = { range: async (a, b) => ({ items: G.filter(x => x.ts >= a && x.ts <= b) }), blob: async () => jpg, between: async () => [] };
    await __T.photoLive(true);
    const n1 = (await __T.photoList('d1')).length, n2 = (await __T.photoList('d2')).length;
    localStorage.removeItem('galAutoDay'); await __T.photoLive(true);
    const again = (await __T.photoList('d1')).length + (await __T.photoList('d2')).length;
    const one = (await __T.photoList('d1'))[0]; if (__T.photoDel) await __T.photoDel(one.id); else if (__T.photoGone) await __T.photoGone(one.id);
    localStorage.removeItem('galAutoDay'); await __T.photoLive(true);
    const after = (await __T.photoList('d1')).length;
    delete window.mdNativePhotos;
    return { n1, n2, again, after, canDel: !!(__T.photoDel || __T.photoGone) };
  });
  ok(r.n1 === 2 && r.n2 === 1, '여행 날마다 그 시간 사진이 들어가야 해요(여행 밖 사진은 빼고): ' + JSON.stringify(r));
  ok(r.again === 3, '다시 해도 사진이 겹치면 안 돼요: ' + JSON.stringify(r));
  if (r.canDel) ok(r.after === 1, '지운 사진이 다시 들어왔어요: ' + JSON.stringify(r));
  noErr(page, '여행 사진');
});

// ─── 판 -402: 느린 인터넷에서도 선명한 지도 · 여행 그림은 가방 ───
await test('지도 · 다 받았나(isSourceLoaded)로 숨기지 않음 · 조각 들어올 때도 확인 · 이름 읽기도 · 여행 그림 가방 (판 -402)', async page => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ok(!/const has = \(\) => \{ try \{ return mm\.isSourceLoaded\('openmaptiles'\) &&/.test(src), '느린 인터넷에서 그리던 지도를 못 받은 것으로 봐요(판 -402)');
  ok(/mm\.on\('sourcedata', e => \{ if \(got \|\| hx/.test(src), '조각이 들어올 때도 선명한 지도를 확인해야 해요');
  ok(/let tx = 0; mm\.on\('sourcedata'/.test(src), '느린 인터넷에서도 중국 이름 읽기가 붙어야 해요');
  ok(/var FILM_VEH = \{ fly: ICONS\.plane,/.test(src), '영상의 비행기는 비행기 그림이어야 해요');
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = __T.icoSvg ? __T.icoSvg('travel', 20) : ''; return d.innerHTML; });
  ok(/svg/.test(r) && !/M12 2\.5c1 0 1\.5 1/.test(r), '여행 그림이 아직 비행기예요: ' + r.slice(0, 80));
  noErr(page, '지도·여행 그림');
});

// ─── 판 -401: 첫 화면 지도 (사용자 장가계 4일차 '지도가 왜 이렇게 됐어? 비행기는 또 뭐야?') ───
await test('첫 화면 · 선명한 지도는 12초 뒤에도 빼지 않고 숨김 · 이름 읽기는 자료 온 뒤 · 핀에 비행기 그림 없음 (판 -401)', async page => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ok(!/if \(base\._map\) m\.removeLayer\(ly\); \}, 12000\)/.test(src), '12초 뒤 선명한 지도를 아예 빼면 늦게 와도 못 봐요(판 -401)');
  ok(/c\.style\.opacity = '0'; \} catch \{\} \}, 12000\)/.test(src), '12초 뒤엔 선명한 지도를 숨겨야 해요');
  ok(/if \(!ly\._mdOk\) return; const c = m\.getCenter\(\)/.test(src), '중국 이름 읽기는 선명한 지도 자료가 들어온 뒤에만 해야 해요(판 -401)');
  ok(!/cPinIcon\(withPh \? it\.r\.cover\.thumb : null, \{ k: it\.r\.M\.k/.test(src), '첫 화면 핀에 탈것(✈) 그림이 다시 나와요(판 -401)');
  ok((src.match(/recent\.filter\(r => r\.cover \|\| r\.first\)/g) || []).length === 2, '위치 없는 사진도 핀으로 써야 해요(지도 두 곳)');
  await page.goto(BASE); await sleep(1500); noErr(page, '첫 화면');
});

// ─── 판 -400: 일행 사진 모으기 (사용자 '여행멤버들에게 어떻게 보여주는게 가장 좋은가' → '해보자') ───
await test('일행 사진 · 링크 열쇠로 잠가 올리고 다른 사람이 풀어 봄 · 위치 없으면 길 위 자리 · 내 기록엔 안 섞임 · 지우기 (판 -400)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(async () => {
    const DB = new Map(), f0 = window.fetch;
    window.fetch = async (u, o = {}) => { u = String(u);
      if (!u.includes('firestore.googleapis.com')) return new Response('{}', { status: 500 });
      const path = decodeURIComponent(u.split('/documents/')[1].split('?')[0]), mth = (o.method || 'GET').toUpperCase();
      if (mth === 'PATCH') { DB.set(path, JSON.parse(o.body).fields.d.stringValue); return new Response('{}'); }
      if (mth === 'DELETE') { DB.delete(path); return new Response('{}'); }
      if (DB.has(path)) return new Response(JSON.stringify({ fields: { d: { stringValue: DB.get(path) } } }));
      const docs = [...DB].filter(([k]) => k.startsWith(path + '/') && !k.slice(path.length + 1).includes('/')).map(([k, v]) => ({ name: 'x/' + k, fields: { d: { stringValue: v } } }));
      return docs.length ? new Response(JSON.stringify({ documents: docs })) : new Response('{}', { status: 404 }); };
    const t = 'crewT1', t0 = Date.parse('2026-11-26T09:00:00+08:00');
    localStorage.setItem('track:' + t, JSON.stringify([[29.35, 110.43, t0], [29.36, 110.44, t0 + 3600e3]]));
    const before = await __T.photoList ? (await __T.photoList(t)).length : 0;
    const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; cv.getContext('2d').fillRect(0, 0, 400, 300);
    const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)), f = new File([b], 'a.jpg', { type: 'image/jpeg', lastModified: t0 + 1800e3 });
    const kb = crypto.getRandomValues(new Uint8Array(16)), k = btoa(String.fromCharCode(...kb)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const room = { r: 'gvcrewtest01', k, owner: false };
    const n = await __T.mateAdd(room, [f, f], '민준', t);
    const raw = [...DB.values()].join('');
    const L = await __T.mateList({ r: 'gvcrewtest01', k, owner: true });
    const big = L[0] ? await __T.mateBig(room, L[0]) : null;
    const bad = await __T.mateList({ r: 'gvcrewtest01', k: 'AAAAAAAAAAAAAAAAAAAAAA', owner: false });
    const after = __T.photoList ? (await __T.photoList(t)).length : 0;
    await __T.mateDel(room, L[0]); const L2 = await __T.mateList({ r: 'gvcrewtest01', k, owner: true });
    window.fetch = f0;
    return { n, len: L.length, by: L[0] && L[0].by, lat: L[0] && L[0].lat, ts: L[0] && L[0].ts, th: !!(L[0] && L[0].thumb), big: big && big.size, plain: raw.includes('민준'), bad: bad.length, before, after, left: L2.length, docs: DB.size };
  });
  ok(r.n === 2 && r.len === 2, '일행 사진 두 장이 올라가고 보여야 해요: ' + JSON.stringify(r));
  ok(r.by === '민준' && r.th && r.big > 1000, '이름·작은 그림·큰 사진이 풀려야 해요: ' + JSON.stringify(r));
  ok(Math.abs(r.lat - 29.355) < 0.002, '위치 없는 사진은 그 시각 길 위 자리에 놓여야 해요: ' + r.lat);
  ok(!r.plain, '서버에 이름이 그대로 보여요(잠가야 해요)');
  ok(r.bad === 0, '열쇠가 다르면 하나도 못 봐야 해요');
  ok(r.before === r.after, '일행 사진이 내 기록 사진에 섞이면 안 돼요');
  ok(r.left === 1, '지운 사진은 목록에서 빠져야 해요: ' + r.left);
  noErr(page, '일행 사진');
});

// ─── 판 -399: 원본 사진 (사용자 '공유받은 사람이 가장 빠르게, 원본을 볼 수 있는 방법은?' → R2) ───
await test('원본 사진 · 사진첩에서 찍은 시각으로 찾기 · 잠그고 풀기 · 받은 사람은 원본으로 바꿔 끼움 · 창구 주소 없으면 꺼짐 (판 -399)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(async () => {
    const big = n => new Blob([new Uint8Array(n)], { type: 'image/jpeg' });
    const items = [{ uri: 'a', ts: 1000000, name: 'a.jpg' }, { uri: 'b', ts: 1003000, name: 'b.jpg' }, { uri: 'c', ts: 1002000, name: 'c.heic' }, { uri: 'd', ts: 2000000, name: 'd.jpg' }];
    window.mdNativePhotos = { range: async (f, t) => ({ items: items.filter(x => x.ts >= f && x.ts <= t) }), blob: async u => u === 'd' ? big(1000) : big(300000 + u.charCodeAt(0)) };
    const f1 = await __T.origFind({ ts: 1002500 }), f2 = await __T.origFind({ ts: 1500000 }), f3 = await __T.origFind({ ts: 2000000 });
    const kb = crypto.getRandomValues(new Uint8Array(16)), ks = btoa(String.fromCharCode(...kb)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const key = await crypto.subtle.importKey('raw', kb, 'AES-GCM', false, ['encrypt', 'decrypt']);
    const orig = new Uint8Array(400000).map((_, i) => i % 251), sealed = await __T.sealRaw(orig, key), back = new Uint8Array(await __T.openRaw(sealed, key));
    const off = await __T.origGet({ _o: 1, _h: 'x1' }, 'gvabcdef12', ks);   // 주소 없으면 아무것도 안 해요
    __T.origCfg('https://orig.test/'); const f0 = window.fetch; let asked = '';
    window.fetch = async u => { asked = String(u); return new Response(sealed, { status: 200 }); };
    const p = { id: 'gv_1', _o: 1, _h: 'x1', blob: big(10) }, b = await __T.origGet(p, 'gvabcdef12', ks);
    window.fetch = f0; __T.origCfg('');
    return { f1: f1 && f1.size, f2, f3, same: back.length === orig.length && back.every((v, i) => v === orig[i]), off, asked, got: b && b.size, pb: p.blob.size, big: p._big };
  });
  ok(r.f1 === 300000 + 'b'.charCodeAt(0), '사진첩에서 가장 가까운 시각의 그림 파일(HEIC 빼고)을 골라야 해요: ' + r.f1);
  ok(r.f2 === null, '5초 안에 같은 사진이 없으면 원본을 안 올려야 해요');
  ok(r.f3 === null, '200KB 아래 파일은 원본으로 안 봐야 해요');
  ok(r.same, '잠근 원본을 풀면 똑같아야 해요');
  ok(r.off === null, '창구 주소가 비어 있으면 원본 받기가 꺼져 있어야 해요');
  ok(r.asked === 'https://orig.test/o/gvabcdef12/x1', '원본 받는 주소가 틀려요: ' + r.asked);
  ok(r.got === 400000 && r.pb === 400000 && r.big === 1, '받은 원본으로 사진을 바꿔 끼워야 해요: ' + JSON.stringify(r));
  noErr(page, '원본 사진');
});

// ─── 판 -398: 사진 있는 공유 카드는 사진이 주인공 (사용자 '안볼것 같아') ───
await test('공유 카드 · 큰 사진이 있으면 사진 줄 크게·숫자 한 줄·사진 수 · 제목은 띄어쓰기에서 끊기 (판 -398)', async page => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ok(/const slim = !!cov && PH\.length > 0 && !gOn;/.test(src) && /slim \? 300 : 140/.test(src), '사진 카드의 큰 사진 줄이 빠졌어요(판 -398)');
  ok(/tiles\.push\(\{ k: '사진', v: `\$\{nPh\}장` \}\)/.test(src), '카드 숫자 칸에 사진 수가 빠졌어요');
  ok(/`사진 \$\{\(o\.photoRecs \|\| \[\]\)\.length\}장 보기`/.test(src), '카톡 단추가 사진 n장 보기가 아니에요');
  ok(/const sp = cur\.lastIndexOf\(' '\)/.test(src), '카드 제목이 낱말 가운데서 끊겨요');
  await page.goto(BASE + '?my=1'); await sleep(500); noErr(page, '공유 카드');
});

// ─── 판 -397: 여행 기록 이름 며칠째 = 계획 날짜 (사용자 공유 카드 '3일차인데?') ───
await test('여행 날 이름 · 여행 이름이 계획 이름보다 길어도 계획 날짜로 · 잘못 붙은 이름 한 번 바로잡기 (판 -397)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(() => {
    const D = 864e5, t0 = new Date(); t0.setHours(9, 0, 0, 0); const day = k => t0.getTime() - k * D;
    const st = new Date(day(2)); const ymd = `${st.getFullYear()}-${String(st.getMonth() + 1).padStart(2, '0')}-${String(st.getDate()).padStart(2, '0')}`;
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pl1', name: '장가계 4박 5일', start: ymd, nd: 5, it: [] }, { id: 'pl2', name: '장가계 4박 5일 2안', start: '2027-01-01', nd: 3, it: [] }]));
    const A = '장가계 4박 5일 · 하나투어', ids = ['r1', 'r1b', 'r2', 'r3'];
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:r1', [[29.3, 110.4, day(2)]]); set('track:r1b', [[29.3, 110.4, day(2) + 3600e3]]); set('track:r2', [[29.3, 110.4, day(1)]]); set('track:r3', [[29.3, 110.4, day(0)]]);
    set('trackName:r1', A + ' 1일차'); set('trackName:r1b', '내가 붙인 이름'); set('trackName:r2', A + ' 3일차'); set('trackName:r3', A + ' 4일차');
    ids.forEach(i => set('walkAlbum:' + i, 'al1')); set('albums', [{ id: 'al1', name: A, days: ids, last: Date.now() }]);
    const n = __T.albumDayN({ id: 'al1', name: A, days: ids }); __T.dayNameFix();
    const g = k => JSON.parse(localStorage.getItem(k));
    return { n, p: (__T.albumPlan({ id: 'al1', name: A, days: ids }) || {}).id, names: ids.map(i => g('trackName:' + i)), old: g('dayNameOld:r3') };
  });
  ok(r.p === 'pl1', '여행 이름이 계획 이름으로 시작하면 그 계획을 찾아야 해요(2안 아님): ' + r.p);
  ok(r.n === 3, '오늘은 계획 3일차인데 다른 날 수예요: ' + r.n);
  ok(JSON.stringify(r.names) === JSON.stringify(['장가계 4박 5일 · 하나투어 1일차', '내가 붙인 이름', '장가계 4박 5일 · 하나투어 2일차', '장가계 4박 5일 · 하나투어 3일차']), '날 이름 바로잡기가 틀려요: ' + JSON.stringify(r.names));
  ok(r.old === '장가계 4박 5일 · 하나투어 4일차', '바꾸기 전 이름을 남겨야 해요: ' + r.old);
  noErr(page, '여행 날 이름');
});

// ─── 판 -395: 받은 링크 화면 (사용자 '보기 좋게. 관심가게 좀 해라. 이거 누가 보겠냐!!') ───
await test('받은 링크 · 이름 붙은 곳만 짧게 · 같은 이름은 한 번 · 길찾기는 접기 · 기록 중에도 들어와서 보기 (판 -395)', async page => {
  await page.addInitScript(() => { try { localStorage.setItem('sbNames', JSON.stringify({ '29.3980_110.4320': '天子山街道', '29.4070_110.4380': '天子山街道', '29.4160_110.4440': '袁家界' })); localStorage.setItem('sbJpV', '3'); } catch {} });
  const R = []; for (let i = 0; i < 40; i++) R.push([29.395 + i * 0.0006, 110.43 + i * 0.0004]);
  const o = { name: '장가계 3일차', dateText: '11월 26일', modeLabel: '여행', modeK: 'travel', stats: ['걸은 거리 8.2km'], route: R,
    spots: [{ n: '08:51 들른 곳', lat: 29.398, lng: 110.432, k: 'stay' }, { n: '10:35 들른 곳', lat: 29.407, lng: 110.438, k: 'stay' }, { n: '11:00 들른 곳', lat: 29.41, lng: 110.5, k: 'stay' }, { n: '12:19 들른 곳', lat: 29.416, lng: 110.444, k: 'stay' }] };
  const b = Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  await page.goto(BASE + '?brag=' + b); await sleep(2500);
  const r = await page.evaluate(() => ({ rows: [...document.querySelectorAll('.bl-stop')].filter(e => e.style.display !== 'none').map(e => e.textContent),
    go: !!document.querySelector('details.bl-go'), open: document.querySelector('details.bl-go') && document.querySelector('details.bl-go').open, list: (document.querySelector('.bl-stops') || {}).innerText.includes('11:00') }));
  ok(JSON.stringify(r.rows) === JSON.stringify([]), '짐작한 들른 곳 이름은 안 보여야(판 -524): ' + JSON.stringify(r.rows));
  ok(r.go && !r.open, '길찾기·따라가기·GPX는 접힌 칸 안에 있어야 해요');
  ok(!r.list, '이름 없는 들른 곳이 그대로 보여요');
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ok(/cardOpts\.gv = which === 'mine' && !room \?/.test(src), '기록 중에 보낸 링크가 다시 요약 화면이 돼요(판 -395)');
  ok(/function guestLive\(\)/.test(src), '기록 중 들어와서 보기 링크를 새로 올리는 guestLive가 없어요');
  noErr(page, '받은 링크 화면');
});

// ─── 판 -411: 끝난 여행 계획은 내가 찍은 사진 먼저 (사용자 '사진도. 여행중 찍은 사진 반영해야지??') ───
await test('끝난 여행 · 맨 위 큰 사진은 내 대표 사진 · 일정 칸은 그곳에서 찍은 내 사진 · 멀리서 찍은 건 안 붙임 (판 -411)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const D = 864e5, d0 = new Date(Date.now() - 6 * D); d0.setHours(0, 0, 0, 0);
    const ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`, t0 = +d0 + 9 * 3600e3;
    __T.planSave({ id: 'pl_ph1', name: '사진 시험', start: ymd, nd: 2, it: [{ id: 'a', d: 0, t: '10:00', n: '천문산', k: 'spot', lat: 29.35, lng: 110.43 }, { id: 'b', d: 1, t: '10:00', n: '먼 곳', k: 'spot', lat: 29.9, lng: 110.9 }] });
    localStorage.setItem('track:walk_ph1', JSON.stringify([[29.349, 110.429, t0], [29.3501, 110.4301, t0 + 600e3], [29.36, 110.44, t0 + 3600e3]]));
    localStorage.setItem('walkAlbum:walk_ph1', JSON.stringify('album_ph1')); localStorage.setItem('planAlbum:pl_ph1', JSON.stringify('album_ph1'));
    localStorage.setItem('albums', JSON.stringify([{ id: 'album_ph1', name: '사진 시험', days: ['walk_ph1'], last: t0 }]));
    const cv = document.createElement('canvas'); cv.width = 200; cv.height = 120; cv.getContext('2d').fillRect(0, 0, 200, 120);
    const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    await __T.photoPut({ id: 'own1', t: 'walk_ph1', ts: t0 + 300e3, lat: 29.3502, lng: 110.4302, blob: b, thumb: cv.toDataURL('image/jpeg') });
    await __T.photoPut({ id: 'own2', t: 'walk_ph1', ts: t0 + 3000e3, lat: 29.36, lng: 110.44, blob: b, thumb: cv.toDataURL('image/jpeg') });
    const P = __T.planAll().find(x => x.id === 'pl_ph1'), A = await __T.planOwnNear(P, P.it[0]), B = await __T.planOwnNear(P, P.it[1]), H = await __T.planOwnHero(P);
    return { a: A && A.id, b: B && B.id, h: H && H.id };
  });
  ok(r.a === 'own1', '천문산 칸엔 그곳에서 찍은 내 사진: ' + JSON.stringify(r));
  ok(r.b == null, '안 간 먼 곳엔 내 사진을 붙이면 안 돼요: ' + JSON.stringify(r));
  ok(!!r.h, '맨 위 큰 사진은 내 사진이어야 해요');
  await page.goto(BASE + '?plan=1&p=pl_ph1'); await sleep(2500);
  const v = await page.evaluate(() => ({ hero: (document.querySelector('.tv-hero') || {}).style?.backgroundImage || '', own: !!document.querySelector('.tv-th[data-own="own1"]') }));
  ok(/blob:/.test(v.hero), '계획 맨 위 사진이 내 사진으로 안 바뀌었어요: ' + v.hero);
  ok(v.own, '일정 칸 사진이 내 사진으로 안 바뀌었어요');
  noErr(page, '끝난 여행 사진');
});

// ─── 판 -410: 끝난 여행은 날마다 그날 실제 다닌 곳이 먼저 (사용자 장가계 5일차 캡처 '실제로 여행한 일정과 안 맞아') ───
await test('여행 중에도 오늘·지난 날 실제로 다닌 곳이 맨 위에 · 지금 기록도 · 앞날은 없음 (판 -562)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(() => {
    const D = 864e5, d0 = new Date(Date.now() - D); d0.setHours(0, 0, 0, 0);
    const ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`, t0 = +d0 + 9 * 3600e3, now = Date.now();
    __T.planSave({ id: 'pl_on562', name: '오사카 시험', start: ymd, nd: 3, it: [{ id: 'a', d: 1, t: '10:00', n: '계획한 곳', k: 'spot', lat: 34.66, lng: 135.5 }] });
    localStorage.setItem('track:walk_y562', JSON.stringify([[34.66, 135.5, t0], [34.661, 135.501, t0 + 600e3]]));
    localStorage.setItem('walkAlbum:walk_y562', JSON.stringify('album_562')); localStorage.setItem('planAlbum:pl_on562', JSON.stringify('album_562'));
    localStorage.setItem('albums', JSON.stringify([{ id: 'album_562', name: '오사카 시험', days: ['walk_y562'], last: t0 }]));
    const P = () => __T.planAll().find(x => x.id === 'pl_on562'), tx = e => e ? e.textContent : null;
    const a = { y: tx(__T.planRealDay(P(), 0)), t: tx(__T.planRealDay(P(), 1)), f: tx(__T.planRealDay(P(), 2)) };
    const td0 = new Date(); td0.setHours(0, 0, 0, 0); const tA = Math.max(now - 3600e3, +td0 + 1000), tB = Math.max(now - 60e3, tA + 500);   // 판 -595: 자정 바로 뒤에 돌아도 오늘 기록이게(예전엔 00시대에 늘 실패)
    localStorage.setItem('track:walk_n562', JSON.stringify([[34.67, 135.5, tA], [34.671, 135.501, tB]]));
    localStorage.setItem('trackName:walk_n562', JSON.stringify('오사카 시험 2일차'));
    localStorage.setItem('walkSpots:walk_n562', JSON.stringify([{ k: 'stay', un: 1, n: '쿠시카츠 다루마', lat: 34.67, lng: 135.5, ts: tA + (tB - tA) * .1, te: tA + (tB - tA) * .5 }]));
    localStorage.setItem('walkNow', JSON.stringify('walk_n562'));
    a.early = (tB - tA) * .4 < 11 * 60e3;   /* 판 -612: 자정 뒤 30분 안엔 10분 넘는 머묾(계획에 없던 곳 기준)을 만들 수 없음(앱 탓 아님) */ a.t2 = tx(__T.planRealDay(P(), 1)); localStorage.removeItem('walkNow'); return a; });
  ok(/그날 기록/.test(r.y || '') && /기록 보기/.test(r.y), '여행 중 지난 날도 그날 기록 한 줄(판 -565): ' + r.y);
  ok(/오늘은 아직 MPD 기록이 없어요/.test(r.t || ''), '오늘 기록이 없으면 그렇다고: ' + r.t);
  ok(r.f === null, '앞날엔 실제 칸이 없어야: ' + r.f);
  ok(/오늘 기록/.test(r.t2 || '') && (/다녀온 곳 1/.test(r.t2) || r.early) && !/계획에 없던/.test(r.t2), '여행에 안 붙은 지금 기록도 오늘 줄에(판 -565): ' + r.t2);
  noErr(page, '여행 중 실제');
});

await test('여행 중 일정 = 다닌 곳 | 계획 · 다닌 곳은 머문 차례로 · 안 간 곳 접기 · 이름 없는 곳 고르기 (판 -571)', async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + '?my=1'); await sleep(600);
  await page.evaluate(() => {
    const D = 864e5, y = new Date(Date.now() - D); y.setHours(0, 0, 0, 0); const t = new Date(); t.setHours(0, 0, 0, 0); const T = (h, m) => +t + (h * 60 + m) * 60000;
    const ymd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    __T.planSave({ id: 'pl_av', name: '오사카 다닌 곳', start: ymd, nd: 3, u: 1, it: [
      { id: 'h', d: 0, n: '호텔', k: 'stay', lat: 34.6745, lng: 135.4990 },
      { id: 'a', d: 1, t: '07:15', n: '이치란 별관', k: 'food', lat: 34.6687, lng: 135.5030 },
      { id: 'b', d: 1, t: '10:00', n: '신파치 식당', k: 'food', lat: 34.6656, lng: 135.5047 },
      { id: 'c', d: 1, t: '13:00', n: '우나기 히로카와', k: 'food', lat: 34.6625, lng: 135.5010 },
      { id: 'e', d: 1, t: '20:00', n: '기온', k: 'spot', lat: 34.7000, lng: 135.5400 }] });
    const tr = [], add = (la, ln, h, m, n, st) => { for (let i = 0; i < n; i++) tr.push([la + (i % 3) * 0.00005, ln, T(h, m) + i * st * 60000]); };
    add(34.6656, 135.5047, 1, 7, 26, 2);             // 신파치 01:07~01:57
    add(34.6668, 135.5115, 2, 30, 20, 2);            // 이름 없는 곳 02:30~
    add(34.6625, 135.5010, 3, 40, 2, 30);            // 장어집 03:40~04:10
    localStorage.setItem('track:walk_av', JSON.stringify(tr)); localStorage.setItem('trackName:walk_av', JSON.stringify('오사카 다닌 곳 2일차'));
    localStorage.setItem('walkMode:walk_av', JSON.stringify('travel')); localStorage.setItem('walkNow', JSON.stringify('walk_av'));
  });
  await page.goto(BASE + '?plan=1&p=pl_av'); await sleep(2500);
  const r = await page.evaluate(() => ({ seg: [...document.querySelectorAll('.av-seg b')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')),
    rows: [...document.querySelectorAll('.av .av-cd')].map(c => c.textContent), fold: [...document.querySelectorAll('.av-fold')].map(b => b.textContent), tl: !!document.querySelector('.tv-tl'),
    pins: document.querySelectorAll('.av-pin').length, it: JSON.stringify(__T.planAll().find(x => x.id === 'pl_av').it.map(x => x.ok || 0)) }));
  if (process.env.SHOT) { await page.evaluate(() => document.querySelector('.av-seg').scrollIntoView({ block: 'start' })); await page.evaluate(() => scrollBy(0, -60)); await sleep(300); await page.screenshot({ path: process.env.SHOT }); }
  ok(JSON.stringify(r.seg) === JSON.stringify(['다닌 곳*', '계획']) && !r.tl, '처음엔 다닌 곳 보기: ' + JSON.stringify(r));
  ok(r.rows.length === 4 && /신파치/.test(r.rows[0]) && /이름 없는 곳/.test(r.rows[1]) && /우나기/.test(r.rows[2]) && /지금 기록 중/.test(r.rows[3]), '머문 차례 · 지금 기록 중: ' + JSON.stringify(r.rows));
  ok(r.fold.some(f => /안 간 곳 1곳/.test(f)) && r.fold.some(f => /아직 안 간 계획 1곳/.test(f)), '안 간 곳·남은 계획 접기: ' + JSON.stringify(r.fold));
  ok(r.pins === 3 && r.it === '[0,0,0,0,0]', '지도는 머문 곳 번호만 · 계획 자료 그대로: ' + JSON.stringify([r.pins, r.it, page.errs]));
  await page.evaluate(() => [...document.querySelectorAll('.av .av-cd')].find(c => /이름 없는 곳/.test(c.textContent)).click()); await sleep(300);
  const sh = await page.evaluate(() => [...document.querySelectorAll('.av-sh')].map(b => b.textContent));
  ok(sh.some(t => /계획의 장소와 같은 곳/.test(t)) && sh.some(t => /빼기/.test(t)), '이름 없는 곳 누르면 고르기: ' + JSON.stringify(sh));
  await page.evaluate(() => [...document.querySelectorAll('.av-sh')].find(b => /계획의 장소와 같은 곳/.test(b.textContent)).click()); await sleep(200);
  await page.evaluate(() => [...document.querySelectorAll('.av-sh')].find(b => /이치란/.test(b.textContent)).click()); await sleep(600);
  const r2 = await page.evaluate(() => ({ rows: [...document.querySelectorAll('.av .av-cd')].map(c => c.textContent), ok: __T.planAll().find(x => x.id === 'pl_av').it.find(x => x.id === 'a').ok }));
  ok(r2.ok && r2.rows.length === 4 && /이치란/.test(r2.rows[1]) && !r2.rows.some(t => /이름 없는 곳/.test(t)), '계획 장소로 고르면 그 칸 다녀옴 · 이름 없는 곳 사라짐: ' + JSON.stringify(r2));
  await page.evaluate(() => [...document.querySelectorAll('.av-seg b')].find(b => b.textContent === '계획').click()); await sleep(800);
  const r3 = await page.evaluate(() => ({ tl: !!document.querySelector('.tv-tl'), av: !!document.querySelector('.av .av-cd') }));
  ok(r3.tl && !r3.av, '계획을 누르면 예전 일정: ' + JSON.stringify(r3));
});
await test('같은 집 두 칸은 한 칸만 다녀옴 · 넓은 곳은 둘레 넓게 · 일본 먼 구간은 택시 아님 (판 -567)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(() => {
    const D = 864e5, y = new Date(Date.now() - D); y.setHours(0, 0, 0, 0); const t = new Date(); t.setHours(0, 0, 0, 0); const T = (h, m) => +t + (h * 60 + m) * 60000;
    const ymd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    __T.planSave({ id: 'pl_dup', name: '오사카 겹침', start: ymd, nd: 3, u: 1, it: [
      { id: 'h', d: 0, n: '호텔', k: 'stay', lat: 34.6745, lng: 135.4990 },
      { id: 's1', d: 1, n: 'Shinpachi Shokudo Nipponbashi', k: 'food', lat: 34.6656, lng: 135.5047 },
      { id: 's2', d: 1, n: '신파치 식당 센니치마에', k: 'food', lat: 34.6660, lng: 135.5040, ap: 1 },
      { id: 'g', d: 1, t: '11:00', n: '아라시야마 대나무숲', k: 'spot', lat: 35.0170, lng: 135.6713, ap: 1 },
      { id: 'm', d: 1, n: '구로몬 시장', k: 'spot', lat: 34.6620, lng: 135.5070 },
      { id: 'm2', d: 1, n: '마루젠 먹거리', k: 'food', lat: 34.6622, lng: 135.5072, ap: 1 },
      { id: 'f', d: 1, n: 'Ichiran Namba Station', k: 'food', lat: 34.6700, lng: 135.5300 }] });
    const tr = [], add = (la, ln, h, m, n, st) => { for (let i = 0; i < n; i++) tr.push([la + (i % 3) * 0.00005, ln, T(h, m) + i * st * 60000]); };
    add(34.6656, 135.5047, 10, 7, 26, 2);            // 신파치 10:07~10:57
    add(34.6668, 135.5115, 11, 5, 24, 2);            // 계획에 없던 곳 11:05~ (두 신파치에서 600m 넘게)
    add(35.0145, 135.6660, 13, 49, 8, 2);
    add(34.6621, 135.5071, 16, 0, 12, 3);            // 시장 안 가게 16:00~16:33 — 시장·가게 둘 다
    add(34.6700, 135.5345, 17, 0, 10, 2);            // 식당 이름에 Station 들어간 곳에서 400m — 계획에 없던 곳으로 보여야            // 대나무숲 길 끝(계획 자리에서 약 550m) 13:49~14:03
    localStorage.setItem('track:walk_dup', JSON.stringify(tr)); localStorage.setItem('trackName:walk_dup', JSON.stringify('오사카 겹침 2일차'));
    localStorage.setItem('walkMode:walk_dup', JSON.stringify('travel')); localStorage.setItem('walkNow', JSON.stringify('walk_dup'));
    const P = __T.planAll().find(x => x.id === 'pl_dup'), A = __T.planAct(P, 1);
    const a = { lat: 34.6625, lng: 135.5010 }, b = { lat: 35.0094, lng: 135.6683, n: '한큐 아라시야마역' };
    const c = __T.ls.get('planRt', {}) || {}; c['tr:' + __T.planRtKey(a, b)] = { none: 1, s: 'g', at: Date.now() }; __T.ls.set('planRt', c); __T.planRtGet.c = null;
    return { m: !!A.seen.get('m'), m2: !!A.seen.get('m2'), f: !!A.seen.get('f'), s1: !!A.seen.get('s1'), s2: !!A.seen.get('s2'), g: A.seen.get('g'), ex: A.ex.length, leg: __T.planLegMode(a, b, P), noJ: __T.planNoGTr(34.66, 135.5), noK: __T.planNoGTr(37.5, 127), noB: __T.planNoGTr(35.1, 129.04), noF: __T.planNoGTr(33.59, 130.40), legF: __T.planLegMode({ lat: 33.59, lng: 130.40 }, { lat: 33.88, lng: 130.88 }, P) };
  });
  ok(r.s1 && !r.s2, '같은 집 두 칸 중 정확한 자리 한 칸만 다녀옴: ' + JSON.stringify([r.s1, r.s2]));
  ok(r.g, '넓은 곳(대나무숲)은 550m 떨어진 곳에 머물러도 다녀옴: ' + JSON.stringify(r.g));
  ok(r.ex === 2, '계획에 없던 곳은 둘(대나무숲 길은 계획 칸으로 · 식당 이름에 Station이 있어도 넓게 안 봄): ' + r.ex);
  ok(r.m && r.m2 && !r.f, '시장과 그 안 가게는 종류가 달라 둘 다 다녀옴: ' + JSON.stringify([r.m, r.m2, r.f]));
  ok(r.leg === 'rail' && r.noJ && !r.noK && !r.noB && r.noF && r.legF === 'rail', '일본 먼 구간은 구글이 없다고 해도 전철·기차(우리나라는 그대로): ' + JSON.stringify(r));
});
await test('여행 중 일정 칸에 실제 기록 · 다녀옴 시각 · 계획에 없던 곳 · 계획 자료는 그대로 (판 -565)', async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(() => {
    const D = 864e5, y = new Date(Date.now() - D); y.setHours(0, 0, 0, 0); const t = new Date(); t.setHours(0, 0, 0, 0); const T = (h, m) => +t + (h * 60 + m) * 60000;
    const ymd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    __T.planSave({ id: 'pl_act', name: '오사카 실제', start: ymd, nd: 3, u: 1, it: [
      { id: 'h', d: 0, t: '', n: '아크 호텔', k: 'stay', lat: 34.6745, lng: 135.4990 },
      { id: 'a', d: 1, t: '07:15', n: '이치란 도톤보리점 별관', k: 'food', lat: 34.6687, lng: 135.5030 },
      { id: 'b', d: 1, t: '', n: '신파치 식당 센니치마에', k: 'food', lat: 34.6655, lng: 135.5045 },
      { id: 'c', d: 1, t: '11:30', n: 'Unagiya Hanamichi Namba', k: 'food', lat: 34.6625, lng: 135.5010 },
      { id: 'e', d: 1, t: '15:00', n: '오사카성', k: 'spot', lat: 34.6873, lng: 135.5262 }] });
    const tr = [], add = (la, ln, h, m, n, st) => { for (let i = 0; i < n; i++) tr.push([la + (i % 3) * 0.00005, ln, T(h, m) + i * st * 60000]); };
    add(34.6745, 135.4990, 7, 20, 2, 2); add(34.6715, 135.5010, 7, 30, 1, 1);
    add(34.6687, 135.5030, 7, 41, 21, 2);            // 이치란 07:41~08:21
    add(34.6680, 135.5060, 8, 45, 1, 1);
    add(34.6668, 135.5085, 9, 5, 24, 2);             // 계획에 없던 곳 09:05~09:51
    add(34.6640, 135.5040, 11, 20, 1, 1);
    add(34.6625, 135.5010, 11, 48, 2, 46);           // 장어집 11:48~12:34 (한자리에 있으면 앱은 점을 거의 안 남김 — 점 둘)
    add(34.6700, 135.5100, 13, 10, 2, 3);
    for (let i = 0; i < 12; i++) tr.push([34.6845 + i * 0.0003, 135.5262, T(14, 0) + i * 60000]);   // 오사카성 옆을 걸어서 지나가기만
    localStorage.setItem('track:walk_act', JSON.stringify(tr)); localStorage.setItem('trackName:walk_act', JSON.stringify('오사카 실제 2일차'));
    localStorage.setItem('walkMode:walk_act', JSON.stringify('travel')); localStorage.setItem('walkNow', JSON.stringify('walk_act'));
    const P = __T.planAll().find(x => x.id === 'pl_act'), A = __T.planAct(P, 1), it = id => P.it.find(x => x.id === id);
    return { a: A && A.seen.get('a'), c: A && A.seen.get('c'), b: A && A.seen.get('b'), ex: A && A.ex.map(z => [z.lat, z.lng]), missB: __T.planActMiss(P, 1, it('b')), missE: __T.planActMiss(P, 1, it('e')),
      past: __T.planPast(P, 1, it('c')), pastE: __T.planPast(P, 1, it('e')), e: A && A.seen.get('e'), Ta: T(7, 41), Tc: T(11, 48) }; });
  ok(r.a && Math.abs(r.a.ts - r.Ta) < 60000 && r.c && Math.abs(r.c.ts - r.Tc) < 60000, '머문 곳 둘은 다녀옴: ' + JSON.stringify([r.a, r.c]));
  ok(!r.b && r.missB && !r.missE, '안 들른 곳은 그 뒤 곳에 다녀왔을 때만 \'안 들렀어요\' · 뒤 일정은 아직: ' + JSON.stringify([r.b, r.missB, r.missE]));
  ok(r.ex && r.ex.length === 1 && Math.abs(r.ex[0][0] - 34.6668) < 0.001, '계획에 없던 곳 하나(숙소·지나간 곳 빼고): ' + JSON.stringify(r.ex));
  ok(r.past && !r.pastE && !r.e, '지도 회색은 다녀온 곳만 · 옆을 지나가기만 한 곳은 아님: ' + JSON.stringify([r.past, r.pastE, r.e]));
  await page.evaluate(() => localStorage.setItem('planActV:pl_act', JSON.stringify('plan')));   // 판 -571: 계획 보기에서 칸마다 맞대기를 봄
  await page.goto(BASE + '?plan=1&p=pl_act'); await sleep(2500);
  const v = await page.evaluate(() => ({ legBefore: (() => { const ex = document.querySelector('.tv-tl > .tv-ex'); const pv = ex && ex.previousElementSibling; return pv ? pv.className : ''; })(), legAfter: (() => { const ex = document.querySelector('.tv-tl > .tv-ex'); const nx = ex && ex.nextElementSibling; return nx ? nx.className + '|' + (nx.nextElementSibling ? nx.nextElementSibling.textContent.slice(0, 60) : '') : ''; })(), done: [...document.querySelectorAll('.tv-it:not(.tv-ex) .tv-done')].map(e => e.textContent), ex: [...document.querySelectorAll('.tv-ex')].map(e => e.textContent), act: (document.querySelector('.tv-act') || {}).textContent || '',
    order: [...document.querySelectorAll('.tv-tl > .tv-it, .tv-tl > .tv-ex')].map(e => e.classList.contains('tv-ex') ? 'EX' : (e.querySelector('.tv-n') || {}).textContent), plan: (document.body.innerText.match(/계획 07:15/) || [])[0] || '' }));
  ok(v.done.length === 2 && /07:41/.test(v.done[0]) && /11:48 ~ 12:34/.test(v.done[1]), '일정 칸에 다녀옴 시각 둘: ' + JSON.stringify(v.done));
  ok(v.ex.length === 1 && /이름 남기기/.test(v.ex[0]) && /다녀옴 09:05/.test(v.ex[0]) && !/계획에 없던/.test(v.ex[0]), '들른 곳 칸은 다른 칸과 같은 모양(판 -566): ' + JSON.stringify(v.ex));
  ok(/tv-it/.test(v.legBefore) && !/tv-it/.test(v.legAfter.split('|')[0]) && /신파치/.test(v.legAfter), '들른 곳은 앞 일정 칸 바로 뒤, 길 줄은 다음 계획 장소 바로 위(판 -566): ' + v.legBefore + ' / ' + v.legAfter);
  ok(JSON.stringify(v.order.slice(0, 3)) === JSON.stringify(['이치란 도톤보리점 별관', 'EX', '신파치 식당 센니치마에']), '계획에 없던 곳은 시각 차례(이치란 뒤): ' + JSON.stringify(v.order));
  ok(!v.act && v.plan, '계획 보기엔 기록 한 줄 없음(다닌 곳 | 계획 단추가 대신, 판 -571)·계획 시각: ' + JSON.stringify(v));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, fullPage: true });
  await page.evaluate(() => { const b = [...document.querySelectorAll('.tv-ex button')].find(x => x.textContent === '빼기'); b && b.click(); }); await sleep(400);
  const after = await page.evaluate(() => ({ ex: document.querySelectorAll('.tv-ex').length, ok: __T.planAll().find(x => x.id === 'pl_act').it.filter(x => x.ok).length }));
  ok(after.ex === 0 && after.ok === 0, '빼기면 칸이 사라지고, 계획 자료엔 ✓가 저장되지 않음: ' + JSON.stringify(after));
  await page.evaluate(() => localStorage.removeItem('walkNow'));
  noErr(page, '여행 중 실제 일정');
});

await test('끝난 여행 · 날마다 맨 위에 실제로 다닌 곳(들른 곳·그날 기록) · 다른 날 간 곳은 그날로 (판 -410)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  await page.evaluate(() => {
    const D = 864e5, d0 = new Date(Date.now() - 6 * D); d0.setHours(0, 0, 0, 0);
    const ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`, t0 = +d0 + 9 * 3600e3;
    __T.planSave({ id: 'pl_day1', name: '여행 날 시험', start: ymd, nd: 3, it: [{ id: 'z', d: 2, t: '10:00', n: '셋째 날 계획', k: 'spot', lat: 29.35, lng: 110.43 }] });
    localStorage.setItem('track:walk_day1', JSON.stringify([[29.349, 110.429, t0], [29.3501, 110.4301, t0 + 600e3], [29.36, 110.44, t0 + 3600e3]]));
    localStorage.setItem('walkAlbum:walk_day1', JSON.stringify('album_day1')); localStorage.setItem('planAlbum:pl_day1', JSON.stringify('album_day1'));
    localStorage.setItem('walkSpots:walk_day1', JSON.stringify([{ k: 'stay', un: 1, n: '천자산 케이블카', lat: 29.35, lng: 110.43, ts: t0 + 300e3, te: t0 + 1500e3 }]));
    localStorage.setItem('albums', JSON.stringify([{ id: 'album_day1', name: '여행 날 시험', days: ['walk_day1'], last: t0 }]));
    localStorage.setItem('planDay:pl_day1', '0');
  });
  const r = await page.evaluate(() => { const P = __T.planAll().find(x => x.id === 'pl_day1'), Z = P.it[0], e0 = __T.planRealDay(P, 0), e1 = __T.planRealDay(P, 1);
    return { t0: e0 && e0.textContent, t1: e1 && e1.textContent, k: __T.planDayOfTs(P, __T.planSeenT(P, Z)) }; });
  ok(/실제로 다닌 곳/.test(r.t0 || '') && /천자산 케이블카/.test(r.t0) && /그날 기록 보기/.test(r.t0), '첫날 맨 위에 실제로 다닌 곳이 나와야 해요: ' + r.t0);
  ok(/기록이 없어요/.test(r.t1 || ''), '기록 없는 날은 없다고 알려야 해요: ' + r.t1);
  ok(r.k === 0, '셋째 날 계획한 곳을 첫날 갔으면 첫날로 세야 해요: ' + r.k);
  await page.goto(BASE + '?plan=1&p=pl_day1'); await sleep(1500);
  const tx = await page.evaluate(() => document.body.innerText);
  ok(/실제로 다닌 곳[\s\S]*계획했던 일정/.test(tx), '계획 화면에서 실제가 계획보다 먼저 나와야 해요');
  noErr(page, '여행 날 실제');
});

// ─── 판 -408: 끝난 여행 계획은 실제 중심 (사용자 '이 계획을 실제와 비교할까? 아니면 … 실제만 업데이트할까?' → 해) ───
await test('끝난 여행 계획 · 지나간 곳 ✓(계획 자료는 그대로) · 안 간 곳 회색 · 위치 공유 저절로 끔 · 몽골 글자 빼기 (판 -408)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const D = 864e5, d0 = new Date(Date.now() - 6 * D); d0.setHours(0, 0, 0, 0);
    const ymd = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
    const p = { id: 'pl_done1', name: '장가계 시험', start: ymd, nd: 3, room: { code: 'tdone' }, it: [
      { id: 'a', d: 0, t: '10:00', n: '천문산', k: 'spot', lat: 29.35, lng: 110.43 },
      { id: 'b', d: 1, t: '10:00', n: '안 간 곳', k: 'spot', lat: 29.6, lng: 110.8 },
      { id: 'c', d: 1, t: '20:00', n: '호텔', k: 'stay', lat: 29.7, lng: 110.9 }] };
    __T.planSave(p);
    const t0 = +d0 + 9 * 3600e3; localStorage.setItem('track:walk_done1', JSON.stringify([[29.349, 110.429, t0], [29.3501, 110.4301, t0 + 600e3], [29.36, 110.44, t0 + 3600e3]]));
    localStorage.setItem('walkAlbum:walk_done1', JSON.stringify('album_done1')); localStorage.setItem('planAlbum:pl_done1', JSON.stringify('album_done1'));
    localStorage.setItem('albums', JSON.stringify([{ id: 'album_done1', name: '장가계 시험', days: ['walk_done1'], last: t0 }]));
    const P = __T.planAll().find(x => x.id === 'pl_done1'), A = P.it.find(x => x.id === 'a'), B = P.it.find(x => x.id === 'b'), C = P.it.find(x => x.id === 'c');
    const R = await __T.trRoom('tdone'); localStorage.setItem('tripLoc:' + R.rid, 'true');
    const off1 = await __T.tripLocEnd(), loc1 = JSON.parse(localStorage.getItem('tripLoc:' + R.rid));
    localStorage.setItem('tripLoc:' + R.rid, 'true'); localStorage.setItem('tripLocOnAt:' + R.rid, String(Date.now()));
    const off2 = await __T.tripLocEnd(), loc2 = JSON.parse(localStorage.getItem('tripLoc:' + R.rid));
    localStorage.removeItem('tripLoc:' + R.rid);
    const T = await __T.koHanjaLoad(), nm = __T.koNameInfo(T, { name: '包头市 ᠪᠣᠭᠣᠲᠣ ᠬᠣᠲᠠ', 'name:en': 'Baotou' }, 'cn');
    const saved = __T.planAll().find(x => x.id === 'pl_done1');
    return { done: __T.planDone(P), seenA: __T.planSeenT(P, A) > 0, seenB: __T.planSeenT(P, B), pastA: __T.planPast(P, 0, A), pastB: __T.planPast(P, 1, B), pastC: __T.planPast(P, 1, C),
      okSaved: saved.it.some(x => x.ok), off1: off1.length, loc1, off2: off2.length, loc2, nm: nm && nm.on, off: nm && nm.off };
  });
  ok(r.done && r.seenA && !r.seenB, '끝난 여행은 기록한 길이 지나간 곳만 다녀옴: ' + JSON.stringify(r));
  ok(!r.pastA && r.pastB && !r.pastC, '안 간 곳만 회색, 간 곳·숙소는 그날 색: ' + JSON.stringify(r));
  ok(!r.okSaved, '계획 자료(다녀옴 표시)를 앱이 저절로 바꾸면 안 돼요');
  ok(r.off1 === 1 && r.loc1 === false, '여행이 끝나면 내 위치 공유를 꺼야 해요: ' + JSON.stringify(r));
  ok(r.off2 === 0 && r.loc2 === true, '여행이 끝난 뒤 다시 켠 건 그대로 둬야 해요: ' + JSON.stringify(r));
  ok(r.nm && !/[\u1800-\u18AF]/.test(r.nm) && /包头市/.test(r.nm) && !/[\u1800-\u18AF]/.test(r.off || ''), '지도 이름에 몽골 글자가 남았어요: ' + JSON.stringify(r.nm));
  await page.goto(BASE + '?plan=1&p=pl_done1'); await sleep(1500);
  const st = await page.evaluate(() => (document.querySelector('.tv-stat') || {}).textContent || '');
  ok(/1곳?다녀옴/.test(st.replace(/\s/g, '')), '계획 머리 숫자에 지나간 곳이 다녀옴으로 세어져야 해요: ' + st);
  noErr(page, '끝난 여행 계획');
});

// ─── 판 -407: 길과 사진 잇기 (사용자 '길과 사진 연결이 가장 중요해') ───
await test('길과 사진 · 끊긴 길 사이 사진도 길 위에 · 진짜 위치는 길에 넣고 · 길이 채워지면 짐작한 사진도 새 길로 · 손으로 옮긴 건 그대로 (판 -407)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const id = 'walk_link1', t0 = Date.now() - 5 * 864e5, M = 60e3, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    // 09:00~09:30 걸음 → 기록이 끊김(90분) → 11:00~11:30. 5일 전이라 예전(3일)엔 저절로 안 채웠음
    set('track:' + id, [[29.300, 110.400, t0, 0, 1], [29.302, 110.402, t0 + 30 * M, 0, 1], [29.330, 110.402, t0 + 120 * M, 0, 1], [29.332, 110.404, t0 + 150 * M, 0, 1]]);
    set('walkMode:' + id, 'travel'); localStorage.removeItem('gapTried'); localStorage.removeItem('phPtsAt:' + id);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    // A: 끊긴 사이 진짜 위치(곧은 줄에서 동쪽으로 약 1km), B: 끊긴 사이 위치 없음, C: 걸을 때 위치 없음
    const G = [{ uri: 'a', ts: t0 + 75 * M, lat: 29.316, lng: 110.412 }, { uri: 'b', ts: t0 + 100 * M, lat: null, lng: null }, { uri: 'c', ts: t0 + 10 * M, lat: null, lng: null }].map(x => ({ ...x, name: x.uri + '.jpg' }));
    window.mdNativePhotos = { range: async (a, b) => ({ items: G.filter(x => x.ts >= a && x.ts <= b) }), blob: async () => jpg, between: async () => [] };
    await __T.galleryOffer([id]);
    const get = async () => Object.fromEntries((await __T.photoList(id)).map(p => [p.ts === G[0].ts ? 'a' : p.ts === G[1].ts ? 'b' : 'c', p]));
    const P1 = await get();
    await __T.gapAuto();
    const P2 = await get(), tr = JSON.parse(localStorage.getItem('track:' + id));
    // 손으로 옮긴 사진은 길이 바뀌어도 그대로
    await __T.photoPut({ ...P2.c, lat: 29.0, lng: 110.0, mv: 1 }); await __T.photoReplace(id); const P3 = await get();
    delete window.mdNativePhotos;
    const near = (p, la, ln) => Math.hypot((p.lat - la) * 111e3, (p.lng - ln) * 97e3);
    const onTrack = p => Math.min(...tr.map(q => Math.hypot((q[0] - p.lat) * 111e3, (q[1] - p.lng) * 97e3)));
    return { n: Object.keys(P1).length, aReal: P1.a && P1.a.lat === 29.316 && !P1.a.gs, b1: P1.b && P1.b.lat, bGs: P1.b && P1.b.gs, cGs: P1.c && P1.c.gs,
      cOk: P1.c && near(P1.c, 29.3007, 110.4007) < 60, aInTrack: tr.some(q => Math.abs(q[0] - 29.316) < 1e-5 && Math.abs(q[1] - 110.412) < 1e-5),
      bMoved: P1.b && P2.b && near(P1.b, P2.b.lat, P2.b.lng), bOn: P2.b && onTrack(P2.b), mvKept: P3.c.lat === 29.0 };
  });
  ok(r.n === 3, '그 시간 사진 셋이 다 들어와야 해요: ' + JSON.stringify(r));
  ok(r.aReal, '진짜 위치가 있는 사진은 그 자리 그대로(짐작 표시 없이): ' + JSON.stringify(r));
  ok(r.b1 != null && r.bGs === 1, '기록이 끊긴 사이에 찍은 위치 없는 사진도 길 위에 놓여야 해요(예전엔 지도에서 빠짐): ' + JSON.stringify(r));
  ok(r.cOk && r.cGs === 1, '위치 없는 사진은 그 시각 앞뒤 점 사이 자리로: ' + JSON.stringify(r));
  ok(r.aInTrack, '5일 전 여행 날도 사진 찍은 곳이 길에 들어가야 해요: ' + JSON.stringify(r));
  ok(r.bMoved > 100 && r.bOn < 80, '길이 바뀌면 짐작한 사진도 새 길 위로 옮겨야 해요: ' + JSON.stringify(r));
  ok(r.mvKept, '손으로 옮긴 사진은 그대로 둬야 해요');
  { const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); ok((src.match(/\.\.\.\(ph\.gs \? \{ gs: 1 \} : \{\}\)/g) || []).length >= 5, '짐작 표시(gs)가 백업·클라우드·앱끼리 넘기기에서 빠지면 다른 휴대폰에서 짐작이 길이 돼요'); }
  noErr(page, '길과 사진');
});

// ─── 판 -406 덜어내기: 사용자가 고른 '모임방·같이 달리기', '파크골프·게임'을 화면에서 뺌 (자료는 남김) ───
await test('덜어내기 · 파크골프는 새 기록 고르기에 없음 · 예전 파크골프 기록은 그대로 · 같이 달리기·밥값 내기 안 보임 (판 -406)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(() => {
    const ks = g => [...g.querySelectorAll('button.mode')].map(b => b.textContent);
    const a = __T.modeGrid(null, () => {}); a.querySelector('.mode.more').click();
    localStorage.setItem('runCrew', JSON.stringify({ code: 'x', pretty: 'x' }));
    return { open: ks(a), sel: ks(__T.modeGrid('pgolf', () => {})), crew: __T.crewGet() };
  });
  ok(!r.open.some(t => t.includes('파크골프')) && r.open.some(t => t.includes('캠핑')), '새 기록 고르기에 파크골프가 보여요: ' + JSON.stringify(r.open));
  ok(r.sel.some(t => t.includes('파크골프')), '예전 파크골프 기록의 모드가 안 보여요');
  ok(r.crew === null, '같이 달리기가 꺼지지 않았어요');
  await page.evaluate(() => localStorage.setItem('lastMode', 'pgolf'));
  await page.goto(BASE + '?walk=1'); await sleep(900);
  const w = await page.evaluate(() => ({ txt: document.body.innerText, on: (document.querySelector('.modes .mode.on') || {}).textContent || '' }));
  ok(!w.txt.includes('같이 달리기'), '기록 화면에 같이 달리기가 보여요');
  ok(!w.on.includes('파크골프'), '지난번이 파크골프여도 새 기록은 파크골프로 고르면 안 돼요: ' + w.on);
  await page.goto(BASE + '?walk=1&mode=run'); await sleep(900);
  ok(!(await page.evaluate(() => document.body.innerText)).includes('같이 달리기'), '러닝 첫 화면에 같이 달리기가 보여요');
  await page.goto(BASE); await sleep(900);
  ok(!(await page.evaluate(() => document.body.innerText)).includes('밥값 내기'), '첫 화면에 밥값 내기가 보여요');
  noErr(page, '덜어내기');
});

// ─── 판 -393: 지도 이름표가 겹겹이 쌓이지 않게 ───
await test('지도 이름표 겹침 · 겹치면 뒤엣것 숨김 · 확대하면 다시 · 이름 있는 곳 먼저 (판 -393)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:360px;height:360px;z-index:99999'; document.body.append(d);
    const m = L.map(d).setView([29.35, 110.5], 11), ly = L.layerGroup().addTo(m);
    __T.spotMarkers(ly, [{ n: '천자산 전망대', lat: 29.351, lng: 110.5 }, { k: 'stay', un: 1, n: '오룡채', lat: 29.35, lng: 110.5 }, { k: 'stay', un: 1, n: '십리화랑', lat: 29.352, lng: 110.5 },
      { k: 'stay', un: 1, n: '원가계', lat: 29.33, lng: 110.45 }, { k: 'stay', un: 1, n: '원가계', lat: 29.37, lng: 110.55 }, { k: 'stay', n: '09:11 들른 곳', lat: 29.36, lng: 110.47 }]);
    await new Promise(r => setTimeout(r, 300));
    const vis = () => [...d.querySelectorAll('.leaflet-tooltip.nm')].filter(e => e.style.visibility !== 'hidden').map(e => e.textContent);
    const far = vis(); m.setZoom(18, { animate: false }); await new Promise(r => setTimeout(r, 300)); const near = vis(); d.remove(); return { far, near };
  });
  ok(r.far.filter(t => t !== '원가계').length === 1 && r.far.includes('천자산 전망대'), '멀리서 보면 겹친 이름표는 하나만 보여야 해요 ' + JSON.stringify(r));
  ok(r.far.filter(t => t === '원가계').length === 1, '같은 이름은 지도에 한 번만 보여야 해요(판 -396) ' + JSON.stringify(r));
  ok(!r.far.concat(r.near).some(t => /들른 곳/.test(t)), '이름 없는 들른 곳은 지도에 이름표 없이 핀만이어야 해요(판 -396) ' + JSON.stringify(r));
  ok(r.near.filter(t => t !== '원가계').length === 3, '확대하면 겹쳤던 이름표가 다 보여야 해요 ' + JSON.stringify(r));
  noErr(page, '이름표 겹침');
});

// ─── 판 -471: 대표 사진이 가로 사진이면 잘리지 않게 (사용자 '대표사진을 골랐는데, 확대되어 얼굴이 안보임') ───
await test('대표 사진 · 가로 사진은 칸 높이를 맞추거나 전체를 보이고 세로 사진은 위쪽을 남김 (판 -471)', async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').fillRect(0, 0, w, h); return c.toDataURL('image/jpeg'); };
    const load = src => new Promise(z => { const i = new Image(); i.onload = () => z(i); i.src = src; });
    const box1 = document.createElement('div'); box1.style.cssText = 'width:390px;height:440px;overflow:hidden'; document.body.append(box1);
    const a = await load(mk(400, 300)); box1.append(__T.heroFit(a, box1, true)); await new Promise(z => setTimeout(z, 50));
    const box2 = document.createElement('div'); box2.className = 'ts-hero'; box2.style.cssText = 'width:390px;height:520px'; document.body.append(box2);
    const b = await load(mk(400, 300)); box2.append(__T.heroFit(b, box2)); await new Promise(z => setTimeout(z, 300));
    const box3 = document.createElement('div'); box3.style.cssText = 'width:390px;height:440px'; document.body.append(box3);
    const c = await load(mk(300, 400)); box3.append(__T.heroFit(c, box3, true)); await new Promise(z => setTimeout(z, 50));
    return { h1: box1.getBoundingClientRect().height, fit2: box2.classList.contains('hfit'), fitImg: getComputedStyle(b).objectFit, pos3: c.style.objectPosition, h3: box3.getBoundingClientRect().height };
  });
  ok(Math.abs(r.h1 - 292.5) < 3, '기록 화면 가로 사진(4:3)은 칸 높이가 사진 모양대로(390×292): ' + JSON.stringify(r));
  ok(r.fit2 && r.fitImg === 'contain', '글이 얹힌 여행 화면 칸은 사진 전체 + 흐린 바탕: ' + JSON.stringify(r));
  ok(r.pos3 === 'center 30%' && r.h3 === 440, '세로 사진은 칸 그대로, 위쪽을 더 남김: ' + JSON.stringify(r));
  noErr(page, '대표 사진 칸');
});

// ─── 판 -514: 누가 고쳤나 = AI(시킨 사람)·앱(시킨 사람)·사람 이름 (사용자 '여행계획 누가 수정한 것인지도 정확히 넣어 · AI(아빠) 이런식으로') ───
await test('누가 고쳤나 · AI(이름)·앱(이름)·사람 이름 · 같이 쓰는 계획은 직접 고친 칸도 바로 이름 (판 -514)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(() => { localStorage.setItem('nick', JSON.stringify('아빠'));
    const p = { id: 'pw', name: '시험', nd: 1, shOn: 1, it: [{ id: 'a', d: 0, n: 'A', k: 'spot' }, { id: 'b', d: 0, n: 'B', k: 'spot' }] };
    const p2 = { id: 'pw2', name: '혼자', nd: 1, it: [{ id: 'c', d: 0, n: 'C', k: 'spot' }] };
    __T.planMeMark(p, [p.it[0]]); __T.planMeMark(p2, [p2.it[0]]);
    return { ai: __T.planWhoTxt('ai', '아빠', '', false), aiw: __T.planWhoTxt('ai', '아빠', '예약 캡처 읽기', false), app: __T.planWhoTxt('app', '엄마', '', false), p: __T.planWhoTxt('p', '딸', '', false), me0: __T.planWhoTxt('me', '', '', false),
      mk: [p.it[0].ebk, p.it[0].ew && p.it[0].ew.k, !!p.it[1].eb, !!p2.it[0].eb] }; });
  ok(r.ai === '✨ AI(아빠)' && r.aiw === '✨ AI(아빠) · 예약 캡처 읽기' && r.app === '⚙ 앱(엄마)' && r.p === '✎ 딸' && r.me0 === '✎ 나', 'AI(이름) 꼴: ' + JSON.stringify(r));
  ok(JSON.stringify(r.mk) === JSON.stringify(['me', 'me', false, false]), '같이 쓰는 계획만 직접 고친 칸에 표시: ' + JSON.stringify(r.mk));
  noErr(page, '누가 고쳤나');
});

// ─── 판 -513 ───
// ─── 판 -520: 대략 위치는 구글로 정확한 자리 · 대략 위치 다음 구간도 바로 앞 장소에서 (사용자 호텔 아래 '간사이 국제공항에서' 캡처 → '그래') ───
async function G520(page, places) { let n = 0;
  await page.route(u => u.hostname === 'places.googleapis.com', async r => { const u = r.request().url();
    if (u.includes(':searchText')) { const fm = r.request().headers()['x-goog-fieldmask'] || ''; if (fm.includes('location')) n++; return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ places }) }); }
    return r.fulfill({ status: 404, body: '{}' }); });
  return () => n; }
const P520 = (x = {}) => { const it = (i, t, n, k, lat, lng, y = {}) => Object.assign({ id: 'g' + i, d: 0, t, n, k, lat, lng, m: '' }, y);
  return [{ id: 'pgl', name: '오사카 구글', start: '2027-03-02', nd: 1, at: 1, u: 1, it: [
    it(1, '12:20', '간사이 국제공항', 'spot', 34.4347, 135.2440), it(2, '15:30', '아크 호텔 오사카 신사이바시', 'stay', 34.6600, 135.5100, { ap: 1, src: 'ai' }),
    it(3, '17:00', '이치란 라멘 도톤보리점', 'food', 34.6687, 135.5030)] }]; };
const LEGS520 = page => page.evaluate(() => { window.__op = []; window.open = u => { window.__op.push(u); };
  return [...document.querySelectorAll('.tv-tl .tv-leg')].map(l => { const b = l.querySelector('.tv-lgo'); if (b) b.click(); const u = decodeURIComponent(window.__op.pop() || '');
    return { o: (u.match(/origin=([^&]*)/) || [])[1] || '', d: (u.match(/destination=([^&]*)/) || [])[1] || '', t: l.textContent }; }); });
await test('대략 위치 다음 구간은 바로 앞 장소에서 · 공항으로 되돌아가지 않음 (판 -520)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.route(u => u.hostname === 'places.googleapis.com', r => r.fulfill({ status: 500, body: '{}' }));   // 구글이 안 될 때
  await page.evaluate(v => localStorage.setItem('tripPlans', JSON.stringify(v)), P520());
  await page.goto(BASE + '?plan=1&p=pgl'); await sleep(1800);
  const L = await LEGS520(page), last = L.find(x => x.d === '34.6687,135.503');
  ok(last && last.o === '34.66,135.51', '호텔(대략) → 라멘집은 호텔에서: ' + JSON.stringify(L));
  ok(last && !/간사이 국제공항에서/.test(last.t) && /대략 위치/.test(last.t), '공항에서가 아니라 대략 위치라고만: ' + (last && last.t));
  ok(!L.some(x => /거리 모름 · 대략 위치/.test(x.t)), '대략 위치라도 거리는 셈: ' + L.map(x => x.t).join(' | '));
  noErr(page, '대략 위치 구간');
});
await test('대략 위치는 구글로 정확한 자리 · 표시·되돌리기 · 후보 여럿은 사진으로 고르기 (판 -520)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const cnt = await G520(page, [{ id: 'ChIJark', displayName: { text: '아크 호텔 오사카 신사이바시' }, formattedAddress: '오사카 주오구 미나미센바 3-4', location: { latitude: 34.6765, longitude: 135.5005 } },
    { id: 'ChIJkyo', displayName: { text: '아크 호텔 교토' }, formattedAddress: '교토', location: { latitude: 35.0, longitude: 135.76 } }]);
  await page.evaluate(v => localStorage.setItem('tripPlans', JSON.stringify(v)), P520());
  await page.goto(BASE + '?plan=1&p=pgl'); await sleep(2500);
  const h = await page.evaluate(() => __T.planAll()[0].it.find(x => x.id === 'g2'));
  ok(h.gfx === 1 && h.lat === 34.6765 && !h.ap && h.gid === 'ChIJark' && h.gu && h.gu.lat === 34.66, '이름 맞는 곳 하나 → 바로 바꾸고 예전 자리 남김: ' + JSON.stringify(h));
  ok(cnt() >= 1, '구글에 물어봄');
  const tx = await page.evaluate(() => document.querySelector('.tv-tl').textContent);
  ok(/구글에서 찾은 자리 · 되돌리기/.test(tx) && !/대략 위치 · 고치기/.test(tx.split('이치란')[0].split('아크 호텔')[1] || ''), '카드에 구글 자리 표시, 호텔 경고는 사라짐');
  const L = await LEGS520(page), last = L.find(x => x.d === '34.6687,135.503');
  ok(last && last.o === '아크 호텔 오사카 신사이바시' && !/대략 위치/.test(last.t), '라멘집 구간은 호텔 진짜 자리(판 -568부터 구글 장소 번호가 있으면 가게 이름 + 번호)에서: ' + JSON.stringify(last));
  await page.evaluate(() => [...document.querySelectorAll('.tv-gfx')][0].click()); await sleep(500);
  const h2 = await page.evaluate(() => __T.planAll()[0].it.find(x => x.id === 'g2'));
  ok(h2.lat === 34.66 && h2.ap === 1 && h2.gno === 1 && !h2.gfx, '되돌리기 → 예전 대략 자리, 다시 안 바꿈: ' + JSON.stringify(h2));
  await page.reload(); await sleep(2500);
  ok(await page.evaluate(() => !__T.planAll()[0].it.find(x => x.id === 'g2').gfx), '다시 열어도 되돌린 그대로');
  // 후보 여럿: 같은 이름 두 지점(서로 떨어짐) → 고르기
  await page.evaluate(v => { localStorage.removeItem('gFixTry'); v[0].it[1].n = '아크 호텔'; localStorage.setItem('tripPlans', JSON.stringify(v)); }, P520());
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await G520(page, [{ id: 'A1', displayName: { text: '아크 호텔 신사이바시' }, formattedAddress: '오사카 신사이바시', location: { latitude: 34.6765, longitude: 135.5005 } },
    { id: 'A2', displayName: { text: '아크 호텔 난바' }, formattedAddress: '오사카 난바', location: { latitude: 34.6650, longitude: 135.5010 } }]);
  await page.goto(BASE + '?plan=1&p=pgl'); await sleep(2500);
  const h3 = await page.evaluate(() => __T.planAll()[0].it.find(x => x.id === 'g2'));
  ok(!h3.gfx && (h3.gc || []).length === 2 && h3.ap === 1, '후보 여럿이면 바꾸지 않고 후보만: ' + JSON.stringify(h3));
  const btn = await page.evaluate(() => [...document.querySelectorAll('.tv-warn')].map(b => b.textContent).join('|'));
  ok(/자리 후보 2곳 · 고르기/.test(btn), '자리 고르기 단추: ' + btn);
  await page.evaluate(() => [...document.querySelectorAll('.tv-warn')].find(b => /자리 후보/.test(b.textContent)).click()); await sleep(500);
  const sh = await page.evaluate(() => document.querySelector('.sheet-bg').textContent);
  ok(/아크 호텔 난바/.test(sh) && /오사카 난바/.test(sh) && !/34\.66/.test(sh), '고르기 창은 이름·주소(좌표 없음): ' + sh.slice(0, 120));
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button.card')].find(b => /난바/.test(b.textContent)).click()); await sleep(500);
  const h4 = await page.evaluate(() => __T.planAll()[0].it.find(x => x.id === 'g2'));
  ok(h4.gfx === 1 && h4.gid === 'A2' && h4.lat === 34.665 && !h4.gc, '고른 곳으로: ' + JSON.stringify(h4));
  noErr(page, '구글 자리');
});

// ─── 판 -513: 계획 지도 = 구글 지도 · '+ 장소 넣기' = 구글 장소 찾기 → 고르면 가까운 일정 다음에 (사용자 '맛집 찾아서 추가하기 편하려면') ───
const G530 = async (page, tilesOk) => {
  const PL = { places: [{ id: 'G1', displayName: { text: '로바다야끼 카쿠레차야' }, location: { latitude: 34.6738, longitude: 135.5021 }, types: ['restaurant', 'food'], primaryTypeDisplayName: { text: '이자카야' }, rating: 4.2, userRatingCount: 961, priceRange: { startPrice: { currencyCode: 'JPY', units: '2000' }, endPrice: { currencyCode: 'JPY', units: '5000' } } },
    { id: 'G2', displayName: { text: '호텔 시험' }, location: { latitude: 34.70, longitude: 135.49 }, types: ['lodging'], rating: 4 }] };
  await page.route(/tile\.googleapis\.com\/v1\/createSession/, r => tilesOk ? r.fulfill({ contentType: 'application/json', body: JSON.stringify({ session: 'S1', expiry: String(Math.floor(Date.now() / 1000) + 864000) }) }) : r.fulfill({ status: 403, contentType: 'application/json', body: '{"error":{"message":"Permission denied on the service."}}' }));
  await page.route(/tile\.googleapis\.com\/v1\/2dtiles/, r => r.fulfill({ contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }));
  await page.route(/tile\.googleapis\.com\/tile\/v1\/viewport/, r => r.fulfill({ contentType: 'application/json', body: '{"copyright":"Map data ©2026 Google"}' }));
  await page.route(/places\.googleapis\.com\/v1\/places:search/, r => { if (/searchNearby/.test(r.request().url())) page.__gq = (page.__gq || 0) + 1; return r.fulfill({ contentType: 'application/json', body: JSON.stringify(PL) }); });
  await page.route(/places\.googleapis\.com\/v1\/places\/G9\?/, r => r.fulfill({ contentType: 'application/json', body: '{"location":{"latitude":34.7,"longitude":135.6}}' }));
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(() => { const it = (i, t, n, k, lat, lng, x = {}) => Object.assign({ id: 'r' + i, d: 0, t, n, k, lat, lng, m: '' }, x);
    localStorage.removeItem('gTileSess'); localStorage.removeItem('gFindN');
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pg', name: '오사카 시험', start: '2027-03-02', nd: 2, at: 1, u: 1, it: [
      it(1, '09:00', '오사카성', 'spot', 34.6873, 135.5262), it(2, '15:00', '도톤보리', 'spot', 34.6687, 135.5013), it(3, '19:00', '난바 호텔', 'stay', 34.6659, 135.5011),
      it(4, '', '예전에 구글로 넣은 곳', 'food', 34.1, 135.1, { d: 1, gid: 'G9', gat: Date.now() - 40 * 864e5 })] }])); });
  await page.goto(BASE + '?plan=1&p=pg'); await sleep(1200);
  for (let i = 0; i < 40 && await page.evaluate(() => __T.PG.ok == null); i++) await sleep(150);
};
await test('계획 지도 = 구글 지도 · 근처 맛집 찾아 고르면 가까운 일정 다음에 · 30일 지난 위치 다시 받기 (판 -530)', async page => {
  await G530(page, true);
  const g = await page.evaluate(() => ({ ok: __T.PG.ok, logo: !!document.querySelector('.g-logo') }));
  ok(g.ok === true && g.logo, '구글 지도가 뜨고 Google 표시: ' + JSON.stringify(g));
  await sleep(800);
  const rf = await page.evaluate(() => JSON.parse(localStorage.getItem('tripPlans'))[0].it.find(x => x.gid === 'G9'));
  ok(rf.lat === 34.7 && rf.lng === 135.6 && Date.now() - rf.gat < 60000, '30일 넘은 구글 장소 위치는 장소 번호로 다시: ' + JSON.stringify(rf));
  const q = await page.evaluate(() => [__T.gShareQuery('로바다야끼 카쿠레차야\nhttps://maps.app.goo.gl/abc'), __T.gKind(['lodging']), __T.gKind(['ramen_restaurant', 'restaurant']), __T.gKind(['museum']), __T.gPrice({ startPrice: { currencyCode: 'JPY', units: '2000' }, endPrice: { currencyCode: 'JPY', units: '5000' } })]);
  ok(JSON.stringify(q) === JSON.stringify(['로바다야끼 카쿠레차야', 'stay', 'food', 'spot', '¥2,000~5,000']), '공유 글·종류·가격: ' + JSON.stringify(q));
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /\+ 장소 넣기/.test(b.textContent)).click()); await sleep(700);
  const f = await page.evaluate(() => ({ head: (document.querySelector('.gf-head') || {}).textContent, rows: [...document.querySelectorAll('.gf-row .gf-nm')].map(x => x.textContent) }));
  ok(/난바 호텔 근처 맛집/.test(f.head) && f.rows.includes('로바다야끼 카쿠레차야'), '장소 넣기 = 근처 맛집부터: ' + JSON.stringify(f));
  const gm = await page.evaluate(() => { window.__op = []; window.open = u => { window.__op.push(u); }; const b = document.querySelector('.gf-more'); if (!b) return null; b.click(); return window.__op[0] || ''; });   // 판 -533
  ok(gm && /google\.com\/maps\/search\/.+@\d/.test(gm), '찾는 곳이 없으면 구글 지도에서 더 찾아보기(그 둘레): ' + gm);
  await page.evaluate(() => [...document.querySelectorAll('.gf-row')].find(b => /카쿠레차야/.test(b.textContent)).click()); await sleep(500);
  const sel = await page.evaluate(() => { const s = [...document.querySelectorAll('.sheet-bg select')].pop(); return s.options[s.selectedIndex].text; });
  ok(sel === '도톤보리 다음', '차례는 가장 가까운 일정 다음: ' + sel);
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].filter(b => /일차에 넣기$/.test(b.textContent)).pop().click()); await sleep(500);
  const P = await page.evaluate(() => JSON.parse(localStorage.getItem('tripPlans'))[0].it.filter(x => x.d === 0).map(x => x.n + (x.gid ? '#' + x.gid + '/' + x.k : '')));
  ok(P.join(',') === '오사카성,도톤보리,로바다야끼 카쿠레차야#G1/food,난바 호텔', '넣은 차례·장소 번호·종류: ' + P.join(','));
  ok(!(await page.evaluate(() => document.querySelector('.gf-sheet'))), '넣으면 창이 닫혀요');
  noErr(page, '구글 장소 넣기');
});
await test('구글 지도가 안 되면 예전 지도·예전 장소 넣기 창 (판 -530)', async page => {
  await G530(page, false);
  ok(await page.evaluate(() => __T.PG.ok === false && !document.querySelector('.g-logo')), '구글 지도 실패 → 예전 지도');
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /\+ 장소 넣기/.test(b.textContent)).click()); await sleep(500);
  const h = await page.evaluate(() => ({ find: !!document.querySelector('.gf-sheet'), old: [...document.querySelectorAll('.sheet-bg h2')].some(x => /장소 넣기/.test(x.textContent)) }));
  ok(!h.find && h.old, '구글 장소 찾기 대신 예전 창(구글 장소를 구글 지도 아닌 곳에 안 찍게): ' + JSON.stringify(h));
  ok(!page.__gq, '구글 장소 찾기를 부르지 않음');
  noErr(page, '구글 지도 없음');
});


// ─── 판 -533: 하루 요약 줄 · 꾹 눌러 끌어 순서 바꾸기 ───
await test('계획 하루 요약 줄 · 꾹 눌러 끌어 순서 바꾸기 (판 -533)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(() => localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pdg', name: '끌기', start: '2027-03-02', nd: 1, at: 1, u: 1, it: [
    { id: 'a', d: 0, t: '09:00', n: '오사카성', k: 'spot', lat: 34.6873, lng: 135.5262 },
    { id: 'b', d: 0, t: '11:00', n: '도톤보리', k: 'spot', lat: 34.6687, lng: 135.503 },
    { id: 'c', d: 0, t: '13:00', n: '이치란 라멘', k: 'food', lat: 34.6690, lng: 135.5020 }] }])));
  await page.goto(BASE + '?plan=1&p=pdg'); await sleep(1800);
  const sm = await page.evaluate(() => (document.querySelector('.tv-dsum') || document.querySelector('.tv-day small') || {}).textContent || '');
  ok(/3곳/.test(sm) && !/이동 약/.test(sm), '하루 요약은 곳 수만(판 -564 이동 시간 합 뺌): ' + sm);
  ok(await page.evaluate(() => /꾹 누른 채 끌면/.test((document.querySelector('.tv-tip') || {}).textContent || '')), '판 -542 꾹 눌러 끌기를 한 번 알려 줌');
  await page.evaluate(() => document.querySelector('.tv-tip button').click()); await sleep(200);
  ok(await page.evaluate(() => !document.querySelector('.tv-tip') && JSON.parse(localStorage.getItem('dragTip')) === 1), '✕를 누르면 사라지고 다시 안 보임');
  await page.setViewportSize({ width: 390, height: 1400 }); await page.evaluate(() => { const c = document.querySelector('.tv-tl .tv-it[data-iid]'); window.scrollBy(0, c.getBoundingClientRect().top - 120); }); await sleep(300);
  const box = await page.evaluate(() => [...document.querySelectorAll('.tv-tl .tv-it[data-iid]')].map(e => { const r = e.getBoundingClientRect(); let pt = null;
    for (let yy = r.top + 10; yy < r.bottom - 5 && !pt; yy += 8) for (let xx = r.left + 50; xx < r.right - 10 && !pt; xx += 20) { const z = document.elementFromPoint(xx, yy); if (z && e.contains(z) && !z.closest('.tv-b,.tv-warn,.tv-gfx,a,input,textarea')) pt = { x: xx, y: yy }; }
    return Object.assign({ id: e.dataset.iid }, pt || { x: -1, y: -1 }); }));
  ok(box.length === 3, '칸 셋에 번호: ' + JSON.stringify(box.map(b => b.id)));
  const C = box.find(b => b.id === 'c'), A = box.find(b => b.id === 'a');
  await page.mouse.move(C.x, C.y); await page.mouse.down(); await sleep(650);
  for (let k = 1; k <= 8; k++) { await page.mouse.move(C.x, C.y + (A.y - 12 - C.y) * k / 8); await sleep(30); }
  await page.mouse.up(); await sleep(700);
  const P = await page.evaluate(() => __T.planAll()[0].it.map(x => x.id + '@' + (x.t || '')));
  ok(P.join() === 'c@09:00,a@11:00,b@13:00', '라멘을 맨 위로 · 시각은 칸 자리에: ' + P.join());
  ok(await page.evaluate(() => !document.querySelector('.sheet-bg')), '끌어 놓은 뒤 장소 창이 안 열림');
  // 짧게 누르면 예전처럼 열기
  await page.evaluate(() => { const e = document.querySelector('.tv-tl .tv-it[data-iid="a"] .tv-c > *'); e.scrollIntoView({ block: 'center' }); }); await sleep(200);
  const b2 = await page.evaluate(() => { const e = document.querySelector('.tv-tl .tv-it[data-iid="a"] .tv-c > *'); const r = e.getBoundingClientRect(); return { x: r.left + 30, y: r.top + 12 }; });
  await page.mouse.click(b2.x, b2.y); await sleep(500);
  ok(await page.evaluate(() => !!document.querySelector('.sheet-bg')), '짧게 누르면 그대로 장소 창');
  // 점검자 1: 고칠 권한 없는 같이 쓰는 계획 — 함께 일정을 지나가면 하나도 안 바뀜 · 점검자 3·8: 요약은 구간 줄과 같은 셈
  const r = await page.evaluate(() => { const p = { id: 'pz', name: 'z', start: '2027-03-02', nd: 2, room: { code: 'X' }, shOn: 1, perm: { w: [] }, it: [
      { id: 'm1', d: 0, t: '09:00', n: 'M1', k: 'spot', lat: 34.68, lng: 135.52, mine: 1 }, { id: 'g', d: 0, t: '10:00', n: 'G', k: 'spot', lat: 34.67, lng: 135.51 },
      { id: 'm2', d: 0, t: '11:00', n: 'M2', k: 'spot', lat: 34.669, lng: 135.503, mine: 1 }, { id: 'm3', d: 0, t: '12:00', n: 'M3', k: 'spot', lat: 34.668, lng: 135.502, mine: 1 },
      { id: 'h', d: 1, t: '', n: '호텔', k: 'stay', lat: 34.67, lng: 135.50 }] };
    localStorage.setItem('tripPermC:X', JSON.stringify({ own: { by: 'someone-else' }, perm: { def: { r: 1, w: 0, ai: 0 }, m: {} } }));
    const b = JSON.stringify(p.it.map(x => x.id + x.t)); let n = -1; try { n = __T.planMoveUnit(p, 0, 3, 0); } catch (e) { n = 'err ' + e.message; }
    document.querySelectorAll('.sheet-bg').forEach(z => z.remove());
    const q = { id: 'pq', nd: 1, it: [{ id: 'a', d: 0, t: '', n: 'A', k: 'spot', lat: 34.68, lng: 135.52 }, { id: 'b', d: 0, t: '', n: 'B', k: 'spot' }, { id: 'c', d: 0, t: '', n: 'C', k: 'spot', lat: 34.67, lng: 135.51 }] };
    return { n, same: JSON.stringify(p.it.map(x => x.id + x.t)) === b, stayOnly: __T.planDaySum(p, 1), noLoc: __T.planDaySum(q, 0) }; });
  ok(r.n === 0 && r.same, '권한 없으면 반만 옮기지 않음: ' + JSON.stringify(r));
  ok(r.stayOnly === '' && r.noLoc === '3곳', '숙소만인 날 요약 없음 · 위치 없는 칸 사이는 안 셈: ' + JSON.stringify(r));
  noErr(page, '끌어 순서');
});

// ─── 판 -570: 가볼 곳 = 지도 단추(날 탭 줄엔 없음) · 장소 넣기 창 맨 위 가볼 곳 ───
await test('가볼 곳 · 날 탭 줄엔 없고 지도 단추로 켜고 끔 · 장소 넣기 창 맨 위에서 고름 (판 -571)', async page => {
  await G530(page, true);
  const a = await page.evaluate(() => ({ tab: [...document.querySelectorAll('.pn-days button')].some(x => /가볼 곳/.test(x.textContent)), btn: (document.querySelector('.pw-mapbtn') || {}).textContent || '' }));
  if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await sleep(600); await page.screenshot({ path: '/tmp/s570a.png' }); }
  ok(!a.tab && /가볼 곳/.test(a.btn), '판 -570 날 탭 줄엔 없고 지도 단추: ' + JSON.stringify(a));
  await page.evaluate(() => __T.wishAdd(__T.planAll()[0], { gid: 'GW1', n: '가볼 라멘', lat: 34.668, lng: 135.501, k: 'food', ty: [] })); await page.reload(); await page.waitForFunction(() => window.__T, null, { timeout: 15000 }); await sleep(1500);
  await page.evaluate(() => document.querySelector('.pw-mapbtn').click()); await sleep(700);
  const b = await page.evaluate(() => ({ on: document.querySelector('.pw-mapbtn').classList.contains('on'), t: document.querySelector('.pw-mapbtn').textContent, list: !!document.querySelector('.pw-wrap'), dayOn: !!document.querySelector('.pn-days button.on') }));
  if (process.env.SHOT) await page.screenshot({ path: '/tmp/s570b.png' });
  ok(b.on && /^✕ 가볼 곳 1/.test(b.t) && b.list && !b.dayOn, '판 -570 단추를 누르면 가볼 곳 목록: ' + JSON.stringify(b));
  await page.evaluate(() => document.querySelector('.pw-mapbtn').click()); await sleep(600);
  const c = await page.evaluate(() => ({ on: document.querySelector('.pw-mapbtn').classList.contains('on'), dayOn: !!document.querySelector('.pn-days button.on'), list: !!document.querySelector('.pw-wrap') }));
  ok(!c.on && c.dayOn && !c.list, '판 -570 한 번 더 누르면 일정으로: ' + JSON.stringify(c));
  const e = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(x => /장소 넣기/.test(x.textContent)); if (!b) return 'nobtn'; b.click(); await new Promise(r => setTimeout(r, 800)); const w = document.querySelector('.gf-sheet .gf-wish'); return w ? w.textContent : 'nowish'; });
  if (process.env.SHOT) await page.screenshot({ path: '/tmp/s570c.png' });
  ok(/가볼 곳에서 고르기/.test(e) && /가볼 라멘/.test(e), '판 -570 장소 넣기 창 맨 위 가볼 곳: ' + e);
  const f = await page.evaluate(async () => { document.querySelector('.gf-sheet .gf-wc').click(); await new Promise(r => setTimeout(r, 700)); const g = [...document.querySelectorAll('.gf-sheet button.primary')].find(x => /일차에 넣기/.test(x.textContent)); if (!g) return 'nogo'; g.click(); await new Promise(r => setTimeout(r, 900)); const p = __T.planAll()[0]; return { w: __T.wishAll(p).length, it: p.it.some(x => x.n === '가볼 라멘'), btn: document.querySelector('.pw-mapbtn').textContent }; });
  ok(f.w === 0 && f.it && !/\d/.test(f.btn), '판 -570 가볼 곳 줄에서 넣으면 일정으로·후보에서 빠짐: ' + JSON.stringify(f));
  noErr(page, '가볼 곳 지도 단추');
});
// ─── 판 -534: ☆ 가볼 곳(날짜 안 정한 후보 목록) ───
await test('가볼 곳 · ☆ 담기·추천·붙여 넣기·일차에 넣으면 빠짐·일정에서 빼면 돌아옴 (판 -534)', async page => {
  await G530(page, true);
  const tab = await page.evaluate(() => { const b = document.querySelector('.pw-mapbtn'); if (b) b.click(); return b && b.textContent; }); await sleep(900);
  ok(/가볼 곳/.test(tab || ''), '지도 위 가볼 곳 단추: ' + tab);
  const v = await page.evaluate(() => ({ empty: !!document.querySelector('.pw-empty'), rec: [...document.querySelectorAll('.pw-rec .pw-row .gf-nm')].map(x => x.textContent), add: !!document.querySelector('.tv-tl') }));
  ok(v.empty && v.rec.includes('로바다야끼 카쿠레차야') && !v.add, '처음엔 안내 + 근처 추천: ' + JSON.stringify(v));
  await page.evaluate(() => [...document.querySelectorAll('.pw-rec .pw-row')].find(r => /카쿠레차야/.test(r.textContent)).querySelector('.pw-st2').click()); await sleep(500);
  const w1 = await page.evaluate(() => ({ W: (__T.planAll()[0].wish || []).map(w => w.n + '#' + w.gid + '/' + w.k), tab: (document.querySelector('.pw-mapbtn') || {}).textContent, rows: document.querySelectorAll('.pw-wrap > .pw-row').length, pin: document.querySelectorAll('.pw-pin').length }));
  ok(w1.W.join() === '로바다야끼 카쿠레차야#G1/food' && /가볼 곳 1/.test(w1.tab) && w1.rows === 1 && w1.pin >= 1, '☆ 누르면 담기·칸 수·지도 ☆ 핀: ' + JSON.stringify(w1));
  const nm = await page.evaluate(() => __T.wishPasteNames('1. 이치란 도톤보리점\n- 구로몬 시장 (아침)\nhttps://naver.me/x\n구로몬 시장, 551 호라이'));
  ok(JSON.stringify(nm) === JSON.stringify(['이치란 도톤보리점', '구로몬 시장', '551 호라이']), '붙여 넣은 글 → 장소 이름: ' + JSON.stringify(nm));
  // 일차에 넣기 → 일정으로 옮겨 가고 후보에선 빠짐
  const go = await page.evaluate(() => { const b = document.querySelector('.pw-wrap > .pw-row .pw-go'); const t = b.textContent; b.click(); return t; }); await sleep(500);
  ok(go === '1일차에 넣기', '가장 가까운 일정이 있는 날: ' + go);
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].filter(b => /일차에 넣기$/.test(b.textContent)).pop().click()); await sleep(600);
  const P = await page.evaluate(() => { const p = __T.planAll()[0]; return { it: p.it.filter(x => x.d === 0).map(x => x.n + (x.gid ? '#' + x.k : '')), W: __T.wishAll(p).length, gone: Object.keys(p.wishGone || {}) }; });
  ok(P.it.includes('로바다야끼 카쿠레차야#food') && P.W === 0 && P.gone.length === 1, '넣으면 일정으로 · 후보에서 빠짐: ' + JSON.stringify(P));
  // 일정에서 빼면 후보로 돌아옴
  await page.evaluate(() => { const p = __T.planAll()[0], x = p.it.find(y => y.gid === 'G1'); const w = __T.wishBack(p, x); p.it = p.it.filter(y => y !== x); __T.planSave(p); return w; });
  const B = await page.evaluate(() => __T.wishAll(__T.planAll()[0]).map(w => w.n + '/' + w.src));
  ok(B.join() === '로바다야끼 카쿠레차야/back', '일정에서 빼면 가볼 곳으로(예전 묘비보다 새것): ' + B.join());
  // 장소 찾기 창 ☆, 넣기 창의 '가볼 곳에만 담기'
  await page.evaluate(() => { const p = __T.planAll()[0]; p.wish = []; p.wishGone = {}; __T.planSave(p); location.reload(); }); await sleep(1500);
  for (let i = 0; i < 40 && await page.evaluate(() => __T.PG.ok == null); i++) await sleep(150);
  await page.evaluate(() => [...document.querySelectorAll('.pn-days button')].find(b => /^1일/.test(b.textContent)).click()); await sleep(300);
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /\+ 장소 넣기/.test(b.textContent)).click()); await sleep(700);
  const one = await page.evaluate(() => ({ plus: document.querySelectorAll('.gf-plus').length, st: [...document.querySelectorAll('.pw-rw')].map(r => r.querySelectorAll('button').length + ':' + r.querySelector('.pw-st2').textContent), how: (document.querySelector('.gf-how') || {}).textContent }));
  ok(one.plus === 0 && one.st.every(x => x === '2:☆담기') && /누르면/.test(one.how || ''), '판 -536 찾기 창 줄 = 카드 + 글자 있는 ☆ 담기 하나 · 안내 한 줄: ' + JSON.stringify(one));
  await page.evaluate(() => [...document.querySelectorAll('.pw-rw')].find(r => /호텔 시험/.test(r.textContent)).querySelector('.pw-st2').click()); await sleep(400);
  await page.evaluate(() => [...document.querySelectorAll('.pw-rw .gf-row')].find(r => /카쿠레차야/.test(r.textContent)).click()); await sleep(400);
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].find(b => /가볼 곳에만 담기/.test(b.textContent)).click()); await sleep(400);
  const W2 = await page.evaluate(() => __T.wishAll(__T.planAll()[0]).map(w => w.n + '/' + w.src).sort());
  ok(W2.join() === '로바다야끼 카쿠레차야/pick,호텔 시험/find', '찾기 창 ☆ · 넣기 창 가볼 곳에만: ' + W2.join());
  noErr(page, '가볼 곳');
});
await test('가볼 곳 · 네이버·카톡 공유 → 바로 담기·어디서 왔나·이미 일정에 있으면 알림 (판 -534)', async page => {
  await G530(page, true);
  const nm = await page.evaluate(() => [__T.wishShareNames('[네이버 지도]\n로바다야끼 카쿠레차야\n大阪府大阪市中央区難波1-2-3\nhttps://naver.me/abc'), __T.wishSrcOf('https://naver.me/abc'), __T.wishShareNames('https://www.instagram.com/p/xyz')]);
  ok(JSON.stringify(nm) === JSON.stringify([['로바다야끼 카쿠레차야'], '네이버', []]), '공유 글 → 이름·출처: ' + JSON.stringify(nm));
  await page.goto(BASE + '?plan=1&p=pg&wq=' + encodeURIComponent('[네이버 지도]\n로바다야끼 카쿠레차야\nhttps://naver.me/abc')); await sleep(2500);
  const W = await page.evaluate(() => ({ W: __T.wishAll(__T.planAll()[0]).map(w => w.n + '/' + w.src + '/' + w.fr), tab: (document.querySelector('.pw-mapbtn.on') || {}).textContent, url: location.search }));
  ok(W.W.join() === '로바다야끼 카쿠레차야/share/네이버' && /가볼 곳/.test(W.tab) && !/wq=/.test(W.url), '공유 한 번에 가볼 곳으로·가볼 곳 칸·주소 정리: ' + JSON.stringify(W));
  const r3 = await page.evaluate(() => __T.wishAdd(__T.planAll()[0], { n: '도톤보리', lat: 34.6688, lng: 135.5015, ty: [] }, 'find'));   // 판 -550: 똑같은 이름·100m 안만 '이미 있음'
  ok(r3 === 3, '이미 일정에 있는 곳은 안 담음: ' + r3);
  await page.goto(BASE + '?plan=1&p=pg&wq=' + encodeURIComponent('https://www.instagram.com/p/xyz')); await sleep(1800);
  ok(await page.evaluate(() => /인스타그램 링크/.test(document.body.innerText)), '인스타 링크만 오면 안 됐어요 창과 까닭');
  noErr(page, '공유로 담기');
});
await test('가볼 곳 · 일행과 같이(나중에 고친 것이 이김·뺀 것은 다시 안 살아남) (판 -534)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(async () => {
    const p = { id: 'pw1', name: '같이', nd: 1, it: [], wish: [{ id: 'w_A', n: 'A', lat: 1, lng: 1, u: 100 }], wishGone: { w_B: 300 } };
    // 방 자료 흉내: B는 예전(200)에 담은 것 → 내 묘비(300)가 이김, C는 새로 담김, A는 일행이 뺌(150 > 100)
    const S = [{ id: 'w_B', w: { n: 'B', lat: 1, lng: 1 }, u: 200 }, { id: 'w_C', w: { n: 'C', lat: 1, lng: 1 }, u: 250 }, { id: 'w_A', del: 1, u: 150 }];
    const st = {}; p.wish = p.wish || []; p.wishGone = p.wishGone || {};
    for (const r of S) { const rt = +(r.u || 0), i = p.wish.findIndex(w => w.id === r.id), lt = Math.max(i >= 0 ? +(p.wish[i].u || 0) : 0, +(p.wishGone[r.id] || 0)); if (!rt || rt <= lt) continue;
      if (r.del) { if (i >= 0) p.wish.splice(i, 1); p.wishGone[r.id] = rt; } else { const w = Object.assign({}, r.w, { id: r.id, u: rt }); if (i >= 0) p.wish[i] = w; else p.wish.push(w); delete p.wishGone[r.id]; } }
    return __T.wishAll(p).map(w => w.n).join();
  });
  ok(r === 'C', '맞추기 규칙: ' + r);
  const src = await page.evaluate(async () => (await (await fetch('./')).text()).includes("trSync(R, S, ['pl', 'pm', 'px', 'pw'])"));
  ok(src, '같이 고치기 맞추기가 pw(가볼 곳)도 주고받음');
});

// ─── 판 -554: 같은 곳 또 가기 ───
await test('같은 곳 또 가기 · 다녀옴은 그날 기록으로만 · 다녀온 곳도 가볼 곳에 · 다른 날에도 넣기 (판 -554)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 2); const t = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const p = { id: 'rv', name: '오사카 또', start: t, nd: 3, at: 1, u: 1, it: [{ id: 'a0', d: 0, n: '도톤보리', k: 'spot', lat: 34.6687, lng: 135.5013, gid: 'G9', gat: 1765000000000 }, { id: 'h0', d: 0, n: '호텔', k: 'stay', lat: 34.67, lng: 135.49 }, { id: 'a2', d: 2, n: '도톤보리', k: 'spot', lat: 34.6687, lng: 135.5013, gid: 'G9' }] };
    localStorage.setItem('tripPlans', JSON.stringify([p]));
    const s0 = __T.planDayWin(p, p.it[0])[0] + 3 * 36e5, T = s0 + 13 * 36e5;   // 1일차 낮에 도톤보리를 지남
    localStorage.setItem('track:rv1', JSON.stringify([[34.66, 135.52, T - 6e5, 0], [34.6688, 135.5012, T, 0], [34.66, 135.52, T + 6e5, 0]]));
    const n = __T.planAutoVisit(p); return { n, ok: p.it.map(x => x.id + ':' + !!x.ok), w1: !!__T.wishInPlan(p, { gid: 'G9', n: '도톤보리' }), w2: !!__T.wishInPlan(p, { gid: 'G8', n: '다른 곳' }) }; });
  ok(r.ok.join() === 'a0:true,h0:false,a2:false', '1일차 기록은 1일차 칸에만 ✓: ' + JSON.stringify(r));
  const sc = await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('tripPlans'))[0]; p.it.forEach(x => delete x.ok); const m = __T.planVisitScan(p); return [!!m.get(__T.planSeenK(p.it[0])), !!m.get(__T.planSeenK(p.it[2]))]; });
  ok(sc[0] && !sc[1], '끝난 여행 보기도 같은 곳을 다른 날 또 넣었으면 그날 기록으로만: ' + sc);
  ok(r.w1 === true, '3일차에 아직 안 간 같은 곳이 있으면 가볼 곳엔 안 담음(일정에 있음): ' + JSON.stringify(r));
  const r2 = await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('tripPlans'))[0]; p.it = p.it.filter(x => x.id !== 'a2'); p.it[0].ok = true; return !!__T.wishInPlan(p, { gid: 'G9', n: '도톤보리' }); });
  ok(r2 === false, '다녀온 곳만 있으면 가볼 곳에 담을 수 있음');
  await page.goto(BASE + '?plan=1&p=rv'); await sleep(1500);
  await page.evaluate(() => [...document.querySelectorAll('.pn-days button')].find(b => /^1일|^2일|12\//.test(b.textContent)) && [...document.querySelectorAll('.pn-days button')][0].click()); await sleep(500);
  const op = await page.locator('button.tv-n', { hasText: '도톤보리' }).first().click().then(() => 1, () => 0); await sleep(700);
  const bt = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /다른 날에도 넣기/.test(x.textContent)); if (!b) return ((document.querySelector('.sheet-bg .sheet') || {}).textContent || 'nosheet').slice(0, 400); b.click(); return 1; }); await sleep(700);
  const wb = await page.evaluate(() => [...document.querySelectorAll('.gf-sheet button')].some(x => /가볼 곳/.test(x.textContent)));
  const go = await page.evaluate(() => { const b = [...document.querySelectorAll('.gf-sheet button.primary')].find(x => /일차에 넣기/.test(x.textContent)); if (!b) return ''; const t = b.textContent; b.click(); return t; }); await sleep(600);
  const af = await page.evaluate(() => JSON.parse(localStorage.getItem('tripPlans'))[0].it.filter(x => x.n === '도톤보리').map(x => x.d + ':' + !!x.ok + ':' + (x.gat || 0)));
  ok(!wb && af.includes('1:false:1765000000000'), '복사 창엔 가볼 곳 단추 없고 구글 위치 받은 때는 원래 칸 그대로: ' + JSON.stringify({ wb, af }));
  ok(op && bt && /2일차에 넣기/.test(go) && af.length === 3 && af.some(a => a.startsWith('1:false')), '장소 창 → 다른 날에도 넣기 → 다음 날에 하나 더(다녀옴 없이): ' + JSON.stringify({ op, bt, go, af }));
  noErr(page, '같은 곳 또 가기');
});

// ─── 판 -548: 자유여행엔 오늘 칸 출발 미팅·가이드 없음 ───
await test('오늘 칸 · 자유여행엔 출발 미팅·가이드 줄 없음 · 패키지·가이드 적은 계획은 그대로 (판 -548)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const put = async x => { await page.evaluate(x => { const d = new Date(), t = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    localStorage.setItem('tripPlans', JSON.stringify([Object.assign({ id: 'pf', name: '오사카 자유', start: t, nd: 2, at: 1, u: 1, it: [{ id: 'a1', d: 0, t: '23:50', n: '도톤보리', k: 'spot', lat: 34.6687, lng: 135.5013, m: '' }] }, x)])); }, x);
    await page.goto(BASE + '?plan=1&p=pf'); await sleep(1400); };
  const rows = () => page.evaluate(() => { const c = [...document.querySelectorAll('div')].filter(e => /^오늘 · 1일차/.test(e.textContent) && /오늘 숙소/.test(e.textContent)).pop(); return c ? c.textContent : ''; });
  await put({}); const a = await rows();
  if (process.env.SHOT) { await page.evaluate(() => [...document.querySelectorAll('div')].filter(e => /^오늘 · 1일차/.test(e.textContent) && /오늘 숙소/.test(e.textContent)).pop().scrollIntoView({ block: 'center' })); await sleep(400); await page.screenshot({ path: process.env.SHOT }); }
  ok(a && !/다음 갈 곳/.test(a) && /오늘 숙소/.test(a) && !/출발 미팅/.test(a) && !/가이드/.test(a), '자유여행: 미팅·가이드 줄 없음 · 다음 갈 곳 줄 없음(판 -560): ' + a.slice(0, 160));
  ok(await page.evaluate(() => !document.querySelector('.tv-nx, .on.tv-item') && ![...document.querySelectorAll('span,div')].some(e => e.childElementCount === 0 && e.textContent === '다음 갈 곳')), '일정 칸에 다음 갈 곳 표시 없음 (판 -560)');
  await put({ src: 'hanatour' }); const b = await rows();
  ok(/출발 미팅/.test(b) && /가이드/.test(b), '하나투어 계획: 둘 다 그대로: ' + b.slice(0, 160));
  await put({ guide: { n: '민준', tel: '010-0000-0000' } }); const c = await rows();
  ok(!/출발 미팅/.test(c) && /가이드/.test(c) && /민준/.test(c), '가이드를 적어 둔 자유여행: 가이드 줄은 보임: ' + c.slice(0, 160));
  const pk = await page.evaluate(() => [__T.planPkg({ it: [] }), __T.planPkg({ refs: [{ url: 'x' }] }), __T.planPkg({ meet: { n: '3층 미팅' } })]);
  ok(JSON.stringify(pk) === '[false,true,true]', '패키지 판단: ' + JSON.stringify(pk));
  noErr(page, '오늘 칸 자유여행');
});

// ─── 판 -544: 근처 추천 가게 사진 — 다시 열어도 안 새로 셈 · 하루는 우리 시간 · 한도면 종류 그림 + 한 줄 ───
await test('가볼 곳 근처 추천 사진 · 다시 열어도 한도 안 셈·우리 시간 하루·한도면 종류 그림 (판 -544)', async page => {
  await G530(page, true);
  let media = 0;
  await page.route(/places\.googleapis\.com\/v1\/places:search/, r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ places: [
    { id: 'P1', displayName: { text: '라멘 시험' }, location: { latitude: 34.668, longitude: 135.501 }, types: ['restaurant'], rating: 4.3, photos: [{ name: 'places/P1/photos/a' }] },
    { id: 'P2', displayName: { text: '쇼핑 시험' }, location: { latitude: 34.669, longitude: 135.502 }, types: ['shopping_mall'], rating: 3.9, photos: [{ name: 'places/P2/photos/b' }] }] }) }));
  await page.route(/places\.googleapis\.com\/v1\/places\/P\d\/photos\/.+\/media/, r => { media++; return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ photoUri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' }) }); });
  const openWish = async () => { await page.evaluate(() => { const b = document.querySelector('.pw-mapbtn'); if (!b.classList.contains('on')) b.click(); }); await sleep(1200); };
  await page.evaluate(() => { localStorage.removeItem('gPhotoN'); sessionStorage.removeItem('gfPh'); }); await openWish();
  const a = await page.evaluate(() => ({ on: document.querySelectorAll('.pw-rec .gf-th.on').length, day: __T.gDay(), n: JSON.parse(localStorage.getItem('gPhotoN') || '{}') }));
  const loc = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });   // 브라우저(휴대폰) 시간대 날짜 — 시험 브라우저는 서울 시간
  ok(a.on === 2 && media === 2 && a.day === loc && a.n.d === loc && a.n.n === 2, '처음엔 두 장 받고 우리 시간 날짜로 셈: ' + JSON.stringify({ a, media, loc }));
  await page.reload(); await sleep(1200); for (let i = 0; i < 40 && await page.evaluate(() => !window.__T || __T.PG.ok == null); i++) await sleep(150);
  await openWish();
  const b = await page.evaluate(() => ({ on: document.querySelectorAll('.pw-rec .gf-th.on').length, n: JSON.parse(localStorage.getItem('gPhotoN') || '{}').n }));
  ok(b.on === 2 && media === 2 && b.n === 2, '다시 열어도 새로 안 받고 안 셈: ' + JSON.stringify({ b, media }));
  await page.evaluate(d => { localStorage.setItem('gPhotoN', JSON.stringify({ d, n: 1000 })); sessionStorage.removeItem('gfPh'); }, loc);
  await page.reload(); await sleep(1200); for (let i = 0; i < 40 && await page.evaluate(() => !window.__T || __T.PG.ok == null); i++) await sleep(150);
  await openWish();
  if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await sleep(400); await page.locator('.gf-cap').scrollIntoViewIfNeeded(); await page.mouse.wheel(0, 250); await sleep(500); await page.screenshot({ path: process.env.SHOT }); }
  const c = await page.evaluate(() => ({ ic: [...document.querySelectorAll('.pw-rec .gf-th.ic')].map(x => x.textContent), cap: [...document.querySelectorAll('.gf-cap')].map(x => x.textContent) }));
  ok(c.ic.length === 2 && c.ic.every(Boolean) && c.cap.length === 1 && /오늘 가게 사진은 다 봤어요/.test(c.cap[0]) && media === 2, '한도면 빈칸 대신 종류 그림 + 한 줄 하나: ' + JSON.stringify({ c, media }));
  noErr(page, '근처 추천 사진');
});

// ─── 판 -552: 읽을거리·볼거리를 새로 받다 인터넷이 안 되면 저장해 둔 것을 덮지 않음 (사용자 오사카 '여행전에 읽을거리 저장했는데. 없다고하네') ───
await test('여행지 정보 · 인터넷이 안 돼도 저장해 둔 읽을거리·볼거리·날씨 그대로 (판 -552)', async page => {
  await page.goto(BASE + '?plan=1'); await page.waitForFunction(() => window.__T && __T.trSet, null, { timeout: 15000 });
  const id = await page.evaluate(async () => {
    const id = 'plan_rdkeep'; const d = new Date(); d.setDate(d.getDate() - 1); const ymd = d.toISOString().slice(0, 10);
    __T.planSave({ id, name: '오사카 여행', start: ymd, nd: 4, it: [{ id: 'a', d: 0, k: 'spot', n: '도톤보리', lat: 34.6687, lng: 135.5013 }, { id: 'b', d: 1, k: 'spot', n: '오사카성', lat: 34.6873, lng: 135.5262 }] });
    const txt = '오사카는 일본 간사이 지방의 도시다.\n'.repeat(40);
    await __T.trSet('rd:' + id, { at: Date.now() - 9 * 864e5, v: 2, nm: '오사카', T: [{ nm: '오사카', main: 1, ko: { t: '오사카시', url: 'https://ko.wikipedia.org/wiki/x', txt, n: txt.length }, ph: [{ u: 'https://x/a.jpg', k: 'rdi:' + id + ':1', by: 'a' }] }, { nm: '도톤보리', d: 0, ko: { t: '도톤보리', url: 'https://ko.wikipedia.org/wiki/y', txt, n: txt.length }, ph: [] }] });
    await __T.trSet('rdi:' + id + ':1', new Blob([new Uint8Array(3000)], { type: 'image/jpeg' }));
    await __T.trSet('rds:' + id, { at: Date.now() - 9 * 864e5, v: 1, L: [{ t: '오사카성', x: '성', img: 'https://x/b.jpg', url: 'https://ko.wikipedia.org/wiki/z', lang: 'ko' }] });
    __T.ls.set('planWx:' + id, { at: Date.now() - 5 * 3600e3, sig: ymd + '|4|2', src: 'fc', days: [{ hi: 12, lo: 4, code: 1 }, { hi: 13, lo: 5, code: 2 }, null, null] });
    return id; });
  await page.goto(BASE + '?plan=1&p=' + id + '&info=1');   // 바깥 요청은 모두 막힘 = 비행기 안·로밍이 안 되는 때
  await page.waitForFunction(() => /새로 받기는 안 됐어요|글 2편/.test(document.body.innerText) && !/저장하는 중/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
  await sleep(1500);
  const r = await page.evaluate(async id => { const R = await __T.trGet('rd:' + id), S = await __T.trGet('rds:' + id), img = await __T.trGet('rdi:' + id + ':1'); return { txt: document.body.innerText, ok: R.T.filter(x => !x.miss && !x.err).length, v: R.v, sl: S.L.length, img: !!img }; }, id);
  ok(r.ok === 2 && r.v === 2, '저장해 둔 읽을거리 2편이 그대로여야 해요: ' + JSON.stringify({ ok: r.ok, v: r.v }));
  ok(r.img, '저장해 둔 읽을거리 사진도 그대로');
  ok(/글 2편/.test(r.txt) && !/못 찾은 곳: 오사카/.test(r.txt), '화면에 저장해 둔 글이 보이고 오사카를 못 찾았다고 하지 않음: ' + r.txt.slice(0, 400));
  ok(r.sl === 1 && /오사카성/.test(r.txt), '저장해 둔 볼거리 그대로');
  ok(!/⚠ 날씨를 못 받았어요/.test(r.txt) && /받아 둔 날씨/.test(r.txt), '받아 둔 날씨를 보여 줌');
  noErr(page, '여행지 정보 인터넷 없음');
});

await test('여행지 정보 · 저장 없는 계획에서 받기가 다 실패해도 오류 글 없이 안내 (판 -552)', async page => {
  await page.goto(BASE + '?plan=1'); await page.waitForFunction(() => window.__T && __T.trSet, null, { timeout: 15000 });
  await page.evaluate(() => __T.planSave({ id: 'plan_rdnone', name: '오사카 여행', start: '2027-03-01', nd: 2, it: [{ id: 'a', d: 0, k: 'spot', n: '도톤보리', lat: 34.6687, lng: 135.5013 }] }));
  await page.goto(BASE + '?plan=1&p=plan_rdnone&info=1');
  await page.waitForFunction(() => /저장된 읽을거리가 아직 없어요|못 받았어요/.test(document.body.innerText) && !/저장하는 중/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
  await sleep(800);
  const r = await page.evaluate(async () => ({ txt: document.body.innerText, R: await __T.trGet('rd:plan_rdnone') }));
  ok(!/Cannot read|undefined/.test(r.txt), '프로그램 오류 글이 보이면 안 돼요: ' + r.txt.slice(0, 300));
  ok(/저장된 읽을거리가 아직 없어요/.test(r.txt) && /인터넷이 약/.test(r.txt) && !/못 찾은 곳: 오사카/.test(r.txt), '인터넷 탓이라고 안내: ' + r.txt.slice(0, 300));
  ok(!r.R, '빈 결과는 저장하지 않아요');
  noErr(page, '저장 없는 여행지 정보');
});

// ─── 판 -545: 여행지 볼거리는 실제 일정 장소 둘레만(한국 쪽 장소·엉뚱한 여행지 가운데 빼기) ───
await test('여행지 볼거리 · 해외 여행에 인천 쪽 장소·먼 여행지 가운데는 안 찾음 (판 -545)', async page => {
  await page.goto(BASE); await page.waitForFunction(() => window.__T && __T.destSightPts, null, { timeout: 15000 });
  const r = await page.evaluate(() => { const f = __T.destSightPts;
    const p = { it: [{ k: 'spot', n: '인스파이어', lat: 37.46, lng: 126.39 }, { k: 'spot', n: '도톤보리', lat: 34.6687, lng: 135.5013 }, { k: 'spot', n: '오사카성', lat: 34.6873, lng: 135.5262 }, { k: 'fly', n: '간사이공항', lat: 34.43, lng: 135.23 }] };
    const a = f({ lat: 34.95, lng: 134.95 }, p), b = f({ lat: 34.69, lng: 135.50 }, p), c = f({ lat: 37.5, lng: 127 }, { it: [{ k: 'spot', lat: 37.57, lng: 126.98 }] });
    const k = f(null, { it: [{ k: 'spot', lat: 37.46, lng: 126.39 }, { k: 'spot', lat: 33.52, lng: 130.53 }, { k: 'spot', lat: 33.28, lng: 131.49 }] });   // 인천 + 다자이후 + 벳푸
    const j = f(null, { it: [{ k: 'spot', lat: 37.57, lng: 126.98 }, { k: 'spot', lat: 33.25, lng: 126.56 }, { k: 'spot', lat: 33.46, lng: 126.94 }, { k: 'spot', lat: 33.39, lng: 126.24 }] });   // 서울 + 제주 셋
    return { a, b, c, k, j }; });
  ok(r.k.length === 2 && r.k.every(c => c[1] > 130), '판 -545 큐슈 여행: 후쿠오카·벳푸는 일본, 인천만 뺌: ' + JSON.stringify(r.k));
  ok(r.j.length === 3 && r.j.every(c => c[0] < 34), '판 -545 제주 여행: 서울 칸 뺌: ' + JSON.stringify(r.j));
  ok(r.a.every(c => c[0] < 35 && c[1] > 135.3) && r.a.length === 1, '판 -545 효고 내륙 가운데·인천 장소 빼고 오사카 장소만: ' + JSON.stringify(r.a));
  ok(r.b.length >= 1 && r.b[0][0] === 34.69 && !r.b.some(c => c[1] < 130), '판 -545 가까운 여행지 가운데는 씀: ' + JSON.stringify(r.b));
  ok(r.c.length === 2, '판 -545 국내 여행은 그대로: ' + JSON.stringify(r.c));
});
// ─── 판 -543: 가볼 곳 ✕ → '뺐어요 · 되돌리기' ───
await test('가볼 곳 · ✕로 빼면 되돌리기 알림 · 되돌리면 그대로 돌아옴·일행에도 새것 (판 -543)', async page => {
  await G530(page, true);
  await page.evaluate(() => document.querySelector('.pw-mapbtn').click()); await sleep(900);
  await page.evaluate(() => [...document.querySelectorAll('.pw-rec .pw-row')].find(r => /카쿠레차야/.test(r.textContent)).querySelector('.pw-st2').click()); await sleep(500);
  const u0 = await page.evaluate(() => __T.wishAll(__T.planAll()[0])[0].u);
  if (process.env.SHOT) { await page.setViewportSize({ width: 390, height: 844 }); await sleep(500); }
  await page.evaluate(() => document.querySelector('.pw-wrap > .pw-row .pw-x').click()); await sleep(400);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const a = await page.evaluate(() => ({ W: __T.wishAll(__T.planAll()[0]).length, bar: (document.querySelector('.toast.pw-undo') || {}).textContent || '', tab: (document.querySelector('.pw-mapbtn') || {}).textContent }));
  ok(a.W === 0 && /뺐어요/.test(a.bar) && /되돌리기/.test(a.bar) && !/가볼 곳 1/.test(a.tab), '✕ = 바로 빠지고 되돌리기 알림: ' + JSON.stringify(a));
  await page.evaluate(() => [...document.querySelectorAll('.toast.pw-undo button')].find(b => /되돌리기/.test(b.textContent)).click()); await sleep(500);
  const b = await page.evaluate(() => { const p = __T.planAll()[0], W = __T.wishAll(p); return { W: W.map(w => w.n + '/' + w.gid), u: W[0] && W[0].u, gone: Object.keys(p.wishGone || {}).length, rows: document.querySelectorAll('.pw-wrap > .pw-row').length, tab: (document.querySelector('.pw-mapbtn') || {}).textContent }; });
  ok(b.W.join() === '로바다야끼 카쿠레차야/G1' && b.u > u0 && b.gone === 0 && b.rows === 1 && /가볼 곳 1/.test(b.tab), '되돌리면 같은 곳이 다시·묘비 없음·새 시각(일행도 다시 받음): ' + JSON.stringify(b));
  // ☆ 담기를 다시 눌러 빼도 같은 알림
  await page.evaluate(() => [...document.querySelectorAll('.pw-rec .pw-row')].find(r => /카쿠레차야/.test(r.textContent)).querySelector('.pw-st2').click()); await sleep(400);
  const c = await page.evaluate(() => ({ W: __T.wishAll(__T.planAll()[0]).length, bar: !!document.querySelector('.toast.pw-undo') }));
  ok(c.W === 0 && c.bar, '☆로 빼도 되돌리기 알림: ' + JSON.stringify(c));
  // 점검자 1: 장소 찾기 창 위에서 빼도 되돌리기가 창 위에(누를 수 있게) · 점검자 3: 그 사이 일정에 넣었으면 되돌려도 두 곳에 안 들어감
  await page.evaluate(() => { const p = __T.planAll()[0]; p.wish = []; p.wishGone = {}; __T.planSave(p); location.reload(); }); await sleep(1500);
  for (let i = 0; i < 40 && await page.evaluate(() => __T.PG.ok == null); i++) await sleep(150);
  await page.evaluate(() => [...document.querySelectorAll('.pn-days button')].find(b => /^1일/.test(b.textContent)).click()); await sleep(300);
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /\+ 장소 넣기/.test(b.textContent)).click()); await sleep(700);
  const st = () => page.evaluate(() => [...document.querySelectorAll('.pw-rw')].find(r => /호텔 시험/.test(r.textContent)).querySelector('.pw-st2').click());
  await st(); await sleep(400); await st(); await sleep(400);
  const d = await page.evaluate(() => { const b = [...document.querySelectorAll('.toast.pw-undo button')].pop(); if (!b) return { b: 0 }; const r = b.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { b: 1, top: !!top && b.contains(top) }; });
  ok(d.b && d.top, '찾기 창 위에서도 되돌리기를 누를 수 있음: ' + JSON.stringify(d));
  await page.evaluate(() => { const p = __T.planAll()[0]; p.it.push({ id: 'zz1', d: 1, n: '호텔 시험', k: 'stay', lat: 34.67, lng: 135.5, gid: 'G2' }); __T.planSave(p); });
  const g2 = await page.evaluate(() => (__T.planAll()[0].wishGone ? Object.keys(__T.planAll()[0].wishGone) : []));
  await page.evaluate(() => [...document.querySelectorAll('.toast.pw-undo button')].pop().click()); await sleep(400);
  const e = await page.evaluate(() => ({ W: __T.wishAll(__T.planAll()[0]).length, msg: (document.querySelector('.toast') || {}).textContent || '' }));
  ok(e.W === 0 && /이미 2일차 일정에 있어요/.test(e.msg), '그 사이 일정에 넣은 곳은 되돌려도 안 담음: ' + JSON.stringify({ e, g2 }));
  noErr(page, '가볼 곳 되돌리기');
});

// ─── 판 -532: 계획 화면 정리 · 예약 캡처 칸에서 열기·내 기기끼리 ───
await test('계획 화면 정리 · 비행 시각 한 번 · 숫자 한 줄 · 범례·점검 줄 · 메뉴 묶음 · 예약 보기 (판 -532)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(() => { localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pcl', name: '오사카 정리', start: '2027-03-02', nd: 2, at: 1, u: 1, docs: [{ id: 'd1', at: 1, nm: '✈ 7C1302' }], it: [
    { id: 'f1', d: 0, t: '09:10', ta: '10:50', n: '인천 → 간사이 · 7C1302', k: 'fly', lat: 37.46, lng: 126.44, m: '09:10 출발 → 10:50 도착 · 인천공항 → 간사이공항', bk: { ref: 'K7', doc: 'd1', src: '예약 캡처' } },
    { id: 'h1', d: 0, t: '15:30', n: '아크 호텔', k: 'stay', lat: 34.6765, lng: 135.5005, bk: { ref: '9', doc: 'd1', src: '예약 캡처' }, m: '체크인 2027-03-02' },
    { id: 's1', d: 0, t: '17:00', n: '도톤보리', k: 'spot', lat: 34.6687, lng: 135.503 },
    { id: 'h2', d: 1, t: '', n: '아크 호텔', k: 'stay', lat: 34.6765, lng: 135.5005 }] }])); });
  await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 30; c.height = 40; const b = await new Promise(r => c.toBlob(r, 'image/png')); await new Promise(res => { const q = indexedDB.open('mpdTrip'); q.onsuccess = () => { const db = q.result; const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(b, 'pdoc:pcl:d1'); t.oncomplete = res; t.onerror = res; }; q.onerror = res; }); });
  await page.goto(BASE + '?plan=1&p=pcl'); await sleep(1800);
  const tl = await page.evaluate(() => document.querySelector('.tv-tl').textContent);
  ok((tl.match(/09:10/g) || []).length === 1, '비행 시각은 한 번: ' + (tl.match(/09:10[^·]*/g) || []).join(' | '));
  ok(/인천공항 → 간사이공항/.test(tl), '비행 메모의 나머지는 그대로');
  const st = await page.evaluate(() => (document.querySelector('.tv-stat') || {}).textContent);
  ok(/2일/.test(st) && /2곳/.test(st), '숫자 한 줄 · 같은 숙소는 한 곳: ' + st);
  ok(await page.evaluate(() => !/일정 차례|핀을 누르면 이름/.test(document.body.innerText)), '늘 같은 범례 없음');
  ok(await page.evaluate(() => !/살펴본 항목에서는 문제를 못 찾았어요/.test(document.body.innerText)), '문제 없으면 점검 줄 없음');
  ok(await page.evaluate(() => !/NIGHTS/.test(document.body.innerText)), '영어 줄 없음');
  const btn = await page.evaluate(() => [...document.querySelectorAll('.tv-tl button')].map(b => b.textContent).filter(t => /예약/.test(t)));
  ok(btn.filter(t => /예약 보기/.test(t)).length === 2 && !btn.some(t => /예약 링크 붙이기/.test(t)), '예약 붙은 칸 = 예약 보기 하나: ' + JSON.stringify(btn));
  await page.evaluate(() => [...document.querySelectorAll('.tv-tl button')].find(b => /예약 보기/.test(b.textContent)).click()); await sleep(900);
  const sh = await page.evaluate(() => [...document.querySelectorAll('.sheet-bg h2')].map(h => h.textContent));
  ok(sh.some(t => /인천 → 간사이/.test(t)) && await page.evaluate(() => /7C1302/.test([...document.querySelectorAll('.sheet-bg')].pop().textContent) && !![...document.querySelectorAll('.sheet-bg')].pop().querySelector('img')), '예약 보기 → 그 캡처가 바로 크게: ' + JSON.stringify(sh));
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(b => b.remove()));
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /⋯|더보기/.test(b.textContent) || b.getAttribute('aria-label') === '더보기').click()); await sleep(400);
  const mn = await page.evaluate(() => [...document.querySelectorAll('.sheet-bg .n-row')].map(b => b.textContent));
  ok(mn.filter(t => /예약/.test(t)).length === 1 && mn.some(t => /이 계획 지우기/.test(t)) && mn.some(t => /포토북/.test(t)), '메뉴: 예약 한 줄·다른 것 그대로: ' + mn.length);
  // 판 -542: 처음엔 자주 쓰는 것·더 보기·위험한 둘만 보이고, 더 보기를 누르면 나머지가 펼쳐짐
  const vis = await page.evaluate(() => [...document.querySelectorAll('.sheet-bg .n-row')].filter(b => b.offsetParent).map(b => b.textContent));
  ok(vis.length <= 7 && vis.some(t => /더 보기/.test(t)) && !vis.some(t => /포토북/.test(t)) && /이 계획 지우기/.test(vis[vis.length - 1]), '판 -542 ⋯ 처음 보이는 줄: ' + JSON.stringify(vis));
  await page.evaluate(() => document.querySelector('.sheet-bg .pm-more').click()); await sleep(200);
  ok(await page.evaluate(() => [...document.querySelectorAll('.sheet-bg .n-row')].some(b => b.offsetParent && /포토북/.test(b.textContent))), '더 보기를 누르면 포토북 등이 보임');
  noErr(page, '계획 정리');
});
await test('예약 캡처 · 로그인 클라우드로 내 기기끼리 (판 -532)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(async () => {
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pq', name: '캡처', start: '2027-03-02', nd: 1, at: 1, u: 1, docs: [{ id: 'a1', at: 1 }, { id: 'a2', at: 2 }], it: [] }]));
    const put = (k, v) => new Promise(res => { const q = indexedDB.open('mpdTrip'); q.onsuccess = () => { const t = q.result.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; }; });
    const c = document.createElement('canvas'); c.width = 40; c.height = 50; c.getContext('2d').fillRect(0, 0, 10, 10); await put('pdoc:pq:a1', await new Promise(r => c.toBlob(r, 'image/png')));
    const cloud = { ['x/pdoc_pq_a2']: JSON.stringify({ v: c.toDataURL('image/jpeg'), at: 2 }) }, sent = [];
    const n = await __T.pdocSync(async k => cloud[k] || null, async (k, v) => { sent.push(k); cloud[k] = v; });
    const got = await new Promise(res => { const q = indexedDB.open('mpdTrip'); q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').get('pdoc:pq:a2'); g.onsuccess = () => res(!!g.result); }; });
    const n2 = await __T.pdocSync(async () => { throw new Error('again'); }, async () => { throw new Error('again'); });
    return { n, sent, got, n2 }; });
  ok(r.sent.join() === 'x/pdoc_pq_a1' && r.got && r.n === 2, '있는 건 올리고 없는 건 받음: ' + JSON.stringify(r));
  ok(r.n2 === 0, '한 번 한 것은 다시 안 함');
  noErr(page, '캡처 맞추기');
});

// ─── 판 -529: 예약 캡처 숙소(일본어 이름·위치 없음)와 계획 숙소(한글) → 같은 곳이면 맨 위 '합치기'(누를 때만·되돌리기) · 장소 종류 글자 ───
await test('같은 숙소 두 칸 · 합치기·되돌리기 · 위치 없는 칸도 구글 (판 -529)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.route(u => u.hostname === 'places.googleapis.com', async r => { const b = JSON.parse(r.request().postData() || '{}');
    if (!String(r.request().url()).includes(':searchText')) return r.fulfill({ status: 404, body: '{}' });
    const en = b.languageCode === 'en'; return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ places: [{ id: 'ChIJark', displayName: { text: en ? 'Ark Hotel Osaka Shinsaibashi' : '아크 호텔 오사카 신사이바시' }, formattedAddress: 'Osaka', location: { latitude: 34.6765, longitude: 135.5005 } }] }) }); });
  await page.evaluate(() => { const it = (i, d, t, n, k, lat, lng, y = {}) => Object.assign({ id: 's' + i, d, t, n, k, lat, lng, m: '' }, y);
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pst', name: '오사카 숙소', start: '2027-03-02', nd: 3, at: 1, u: 1, it: [
      it(1, 0, '15:30', '아크 호텔 오사카 신사이바시', 'stay', 34.6765, 135.5005, { gfx: 1, gid: 'ChIJark', gat: Date.now(), m: '체크인하고 짐 풀기' }),
      it(2, 0, '', 'アークホテル大阪心斎橋 (Ark Hotel Osaka Shinsaibashi)', 'stay', null, null, { mine: 1, m: '체크인 2027-03-02 · 체크아웃 2027-03-04', bk: { ref: '1805', src: '예약 캡처' } }),
      it(3, 1, '07:00', '아크 호텔 오사카 신사이바시', 'stay', 34.6765, 135.5005, { gfx: 1, gid: 'ChIJark', gat: Date.now() }),
      it(4, 1, '', 'アークホテル大阪心斎橋 (Ark Hotel Osaka Shinsaibashi)', 'stay', null, null, { mine: 1, m: '체크인 2027-03-02 · 체크아웃 2027-03-04', bk: { ref: '1805', src: '예약 캡처' } }),
      it(5, 1, '09:00', '오사카성', 'spot', 34.6873, 135.5262)] }])); });
  await page.goto(BASE + '?plan=1&p=pst'); await sleep(2800);
  const a = await page.evaluate(() => __T.planAll()[0].it.find(x => x.id === 's2'));
  ok(a.gid === 'ChIJark' && a.lat === 34.6765, '위치 없던 예약 칸도 구글(영어 이름)로 자리: ' + JSON.stringify(a));
  const line = await page.evaluate(() => (document.querySelector('.tv-dup') || {}).textContent || '');
  ok(/같은 숙소가 두 칸/.test(line), '맨 위 한 줄: ' + line);
  ok(await page.evaluate(() => __T.planAll()[0].it.length === 5), '누르기 전엔 그대로 다섯 칸');
  await page.evaluate(() => [...document.querySelectorAll('.tv-dup button')].find(b => b.textContent === '합치기').click()); await sleep(600);
  const P = await page.evaluate(() => __T.planAll()[0].it);
  ok(P.length === 3 && !P.some(x => x.bk && x.id !== 's1' && x.id !== 's3'), '예약 칸 둘 빠짐: ' + P.map(x => x.id).join(','));
  const s1 = P.find(x => x.id === 's1');
  ok(s1.bk && s1.bk.ref === '1805' && s1.n === '아크 호텔 오사카 신사이바시' && /체크인하고 짐 풀기/.test(s1.m) && /체크인 2027-03-02/.test(s1.m), '계획 칸 이름·메모 그대로 + 예약: ' + JSON.stringify(s1));
  await page.evaluate(() => [...document.querySelectorAll('.tv-dup button')].find(b => b.textContent === '되돌리기').click()); await sleep(600);
  const Q = await page.evaluate(() => __T.planAll()[0].it);
  ok(Q.length === 5 && !Q.find(x => x.id === 's1').bk, '되돌리기 → 예전 다섯 칸: ' + Q.map(x => x.id).join(','));
  ok(await page.evaluate(() => !document.querySelector('.tv-dup')), '되돌린 뒤엔 다시 묻지 않음');
  noErr(page, '같은 숙소');
});
await test('예약 캡처 넣기 · 일본어 이름이어도 계획 숙소 칸에 붙음 (판 -529)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.route(u => u.hostname === 'places.googleapis.com', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ places: [{ id: 'ChIJark', displayName: { text: 'Ark Hotel Osaka Shinsaibashi' }, formattedAddress: 'Osaka', location: { latitude: 34.6765, longitude: 135.5005 } }] }) }));
  await page.route(u => u.hostname === 'nominatim.openstreetmap.org', r => r.fulfill({ contentType: 'application/json', body: '[]' }));
  const r = await page.evaluate(async () => { const p = { id: 'pbk', name: '오사카', start: '2027-03-02', nd: 3, it: [{ id: 'h1', d: 0, t: '15:30', n: '아크 호텔 오사카 신사이바시', k: 'stay', lat: 34.6765, lng: 135.5005, gid: 'ChIJark', m: '체크인하고 짐 풀기' }] };
    await __T.planBookApply(p, { flights: [], stays: [{ n: 'アークホテル大阪心斎橋', en: 'Ark Hotel Osaka Shinsaibashi', in: '2027-03-02', out: '2027-03-03', ref: '9', addr: '' }] }, 'doc1');
    return p.it.map(x => ({ id: x.id, n: x.n, bk: x.bk && x.bk.ref, m: x.m })); });
  ok(r.length === 1 && r[0].bk === '9' && r[0].n === '아크 호텔 오사카 신사이바시' && /체크인하고 짐 풀기 · 체크인 2027-03-02/.test(r[0].m), '새 칸 없이 계획 칸에 예약: ' + JSON.stringify(r));
  noErr(page, '예약 붙이기');
});
await test('예약 창 · 예약마다 한 줄 · 누르면 크게 · 지우기는 그 안 (판 -539)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(async () => {
    const p = { id: 'pdk', name: '오사카', start: '2027-03-05', nd: 3, docs: [{ id: 'd1', at: 1, nm: '✈ MM 714 · MM 709' }, { id: 'd2', at: 2, nm: '🏨 アークホテル' }, { id: 'd3', at: 3, nm: '' }], it: [
      { id: 'f1', d: 0, t: '10:35', k: 'fly', n: '인천 (ICN) → 오사카 (KIX) · Peach MM 714', bk: { doc: 'd1' } },
      { id: 'f2', d: 2, t: '18:10', k: 'fly', n: '오사카 (KIX) → 인천 (ICN) · Peach MM 709', bk: { doc: 'd1' } },
      { id: 'h1', d: 0, t: '', k: 'stay', n: '아크호텔 오사카 신사이바시', m: '체크인 2027-03-05 · 체크아웃 2027-03-07', bk: { doc: 'd2' } },
      { id: 'h2', d: 1, t: '', k: 'stay', n: '아크호텔 오사카 신사이바시', m: '체크인 2027-03-05 · 체크아웃 2027-03-07', bk: { doc: 'd2' } }] };
    __T.planSave(p);
    const c = document.createElement('canvas'); c.width = 30; c.height = 40; const b = await new Promise(r => c.toBlob(r, 'image/png'));
    await __T.trSet('pdoc:pdk:d1', b);
    const bg = __T.planDocSheet(__T.planAll().find(x => x.id === 'pdk')); await new Promise(r => setTimeout(r, 600));
    const rows = [...bg.querySelectorAll('.bdk-row')].map(x => x.querySelector('.bdk-t').innerText.replace(/\n/g, ' | '));
    const svgIc = bg.querySelectorAll('.bdk-ic svg').length;
    const txt = bg.textContent, prim = bg.querySelectorAll('.btn.primary').length, ta = bg.querySelector('textarea'), taHid = ta && ta.closest('.stack').style.display === 'none';
    bg.querySelector('.bdk-row').click(); await new Promise(r => setTimeout(r, 300));
    const vw = [...document.querySelectorAll('.sheet-bg')].pop(), hasImg = !!vw.querySelector('img'), hasDel = !!vw.querySelector('.bdk-del');
    [...document.querySelectorAll('.sheet-bg')].forEach(x => x.remove());
    const bg2 = __T.planDocSheet(__T.planAll().find(x => x.id === 'pdk')); await new Promise(r => setTimeout(r, 600));
    [...bg2.querySelectorAll('.bdk-row')].pop().click(); await new Promise(r => setTimeout(r, 300));
    const v2 = [...document.querySelectorAll('.sheet-bg')].pop(), noImg = /못 열었어요/.test(v2.textContent) && !!v2.querySelector('.bdk-del');
    [...document.querySelectorAll('.sheet-bg')].forEach(x => x.remove());
    const q = { id: 'pdq', name: '복사', start: '2027-03-05', nd: 2, docs: [{ id: 'd9@pdk', at: 9 }], it: [{ id: 'g1', d: 1, t: '09:00', k: 'fly', n: '오사카 (KIX) → 인천 (ICN) · Peach MM 709', bk: { doc: 'd9' } }] };
    __T.planSave(q); await __T.trSet('pdoc:pdk:d9', await (await fetch('/mapdiary/img/onb-bg.jpg')).blob());
    __T.planDocSheet(__T.planAll().find(x => x.id === 'pdq'), null, 'd9'); await new Promise(r => setTimeout(r, 900));
    const v3 = [...document.querySelectorAll('.sheet-bg')].pop(), cp = v3.querySelector('h2').textContent + '|' + !!v3.querySelector('img');
    [...document.querySelectorAll('.sheet-bg')].forEach(x => x.remove());
    __T.planDocSheet(__T.planAll().find(x => x.id === 'pdq'), null, 'zz'); await new Promise(r => setTimeout(r, 900));
    const none = !!document.querySelector('.save-fail');
    return { rows, old: /예약 화면을 캡처해서|인터넷이 없어도/.test(txt), prim, taHid, hasImg, hasDel, x: bg.querySelectorAll('[aria-label="지우기"]').length, svgIc, noImg, cp, none };
  });
  ok(r.rows.length === 4, '한 줄씩 4개(비행 둘·숙소 하나·사진만 하나): ' + JSON.stringify(r.rows));
  ok(/^인천 → 오사카 \| 3\/5 \(금\) · 10:35 · Peach MM 714$/.test(r.rows[0]), '비행 줄: ' + r.rows[0]);
  ok(/^아크호텔 오사카 신사이바시 \| 3\/5 ~ 3\/7$/.test(r.rows[2]), '숙소 줄은 한 번 · 날짜: ' + r.rows[2]);
  ok(/^예약 사진 \|/.test(r.rows[3]), '읽은 게 없으면 예약 사진: ' + r.rows[3]);
  ok(!r.old && r.prim === 1 && r.taHid && r.x === 0, '설명 글 없음·검은 단추 하나·링크 칸 접힘·사진 위 ✕ 없음: ' + JSON.stringify(r));
  ok(r.hasImg && r.hasDel, '줄을 누르면 캡처 크게 + 그 안에 지우기');
  ok(r.svgIc === 4 && !/🏨/.test(r.rows.join('')), '줄 그림은 선 그림(숙소 = 침대, 판 -541)');
  ok(r.noImg, '이 기기에 사진이 없어도 창이 열려 까닭과 지우기가 보임');
  ok(r.cp === '오사카 → 인천|true', '복사한 계획(x@계획)도 예약 보기로 그 캡처: ' + r.cp);
  ok(r.none, '예약 사진이 없는 예약 보기는 안 됐어요 창');
  noErr(page, '예약 창');
});

// 판 -556 (사용자 체크인 중 '원본 안 열리고 · 확대도 안되고'): 휴대폰 앱(MD_NATIVE)에서 예약 PDF를 열고 확인서를 크게 볼 수 있어야 함
//   앱은 window.open(blob)을 못 여니 쓰면 안 됨 → 공유 창(navigator.share files)으로 넘김 · 확인서 그림은 누르면 화면 가득·확대(사진 크게 보기)
await test('앱: 예약 PDF 원본 열기 = 공유 창 · 확인서 누르면 크게·확대 (판 -556)', async page => {
  await page.addInitScript(() => { window.MD_NATIVE = true; window.MD_APP = { mode: '', name: 'MPD', noti: '다닌 길' }; localStorage.setItem('locOk', '1');
    window.__open = 0; window.open = () => { window.__open++; return null; };
    window.__share = []; navigator.share = async d => { window.__share.push((d.files || []).map(f => f.name + '|' + f.type)); }; navigator.canShare = () => true;
    new MutationObserver(() => document.querySelectorAll('.loc-intro').forEach(x => x.closest('.sheet-bg') && x.closest('.sheet-bg').remove())).observe(document, { childList: true, subtree: true }); });
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const p = { id: 'pdz', name: '오사카', start: '2027-03-05', nd: 3, docs: [{ id: 'h9', at: 1, nm: '🏨 アークホテル' }], it: [
      { id: 'h1', d: 0, t: '', k: 'stay', n: '아크 호텔 오사카 신사이바시', m: '체크인 2027-03-05 · 체크아웃 2027-03-07', bk: { doc: 'h9' } }] };
    __T.planSave(p);
    await __T.trSet('pdoc:pdz:h9', new Blob(['%PDF-1.4\n%시험\n'], { type: 'application/pdf' }));
    await __T.trSet('pdoc:pdz:h9:jpg', await (await fetch('/mapdiary/img/onb-bg.jpg')).blob());
    __T.planDocSheet(__T.planAll().find(x => x.id === 'pdz'), null, 'h9'); await new Promise(z => setTimeout(z, 900));
    const vw = [...document.querySelectorAll('.sheet-bg')].pop();
    const btn = [...vw.querySelectorAll('button')].find(x => x.textContent === '원본 PDF 열기');
    if (!btn) return { btn: false };
    btn.click(); await new Promise(z => setTimeout(z, 400));
    const fail = !!document.querySelector('.save-fail');
    vw.querySelector('img').click(); await new Promise(z => setTimeout(z, 500));
    const big = document.querySelector('.sheet-bg.pdoc-big'), z = big ? +getComputedStyle(big).zIndex : 0, bimg = big && big.querySelector('img');
    // 두 번 누르기 = 확대(사진 크게 보기와 같은 것)
    let zoomed = false;
    if (bimg) { const R = bimg.getBoundingClientRect(), x = R.left + R.width / 2, y = R.top + R.height / 2;
      for (let k = 0; k < 2; k++) { big.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y })); await new Promise(z => setTimeout(z, 80)); }
      await new Promise(z => setTimeout(z, 300)); zoomed = /scale\(/.test(bimg.style.transform); }
    const capTxt = big ? big.innerText : '';
    return { btn: true, share: window.__share, open: window.__open, fail, big: !!big, z, zoomed, nan: /NaN|Invalid/.test(capTxt), cap: /아크 호텔/.test(capTxt), nul: /null/.test(capTxt) };
  });
  ok(r.btn, '원본 PDF 열기 단추가 있어야 해요');
  ok(r.share.length === 1 && /\.pdf\|application\/pdf$/.test(r.share[0][0]) && r.open === 0 && !r.fail, '앱에선 공유 창으로 PDF 파일을 넘기고 window.open은 안 써야 해요: ' + JSON.stringify(r));
  ok(r.big && r.z > 4200, '확인서를 누르면 예약 창 위로 화면 가득 떠야 해요: ' + JSON.stringify(r));
  ok(r.zoomed, '크게 본 확인서는 두 번 누르면 확대돼야 해요');
  ok(!r.nan && r.cap, '크게 볼 때 위 글은 예약 이름(시각 칸 NaN 없음): ' + JSON.stringify(r));
  ok(!r.nul, "사진 크게 보기 아래 줄에 'null' 글자가 없어야 해요(받은 링크처럼 내 사진이 아닐 때도): " + JSON.stringify(r));
  noErr(page, '예약 PDF 앱');
});
await test('앱: 예약 PDF 모든 쪽을 앱 안에서 넘겨 보기 · ✕로만 닫힘 (판 -556)', async page => {
  await page.addInitScript(() => { window.MD_NATIVE = true; window.MD_APP = { mode: '', name: 'MPD', noti: '다닌 길' }; localStorage.setItem('locOk', '1');
    window.__share = 0; navigator.share = async () => { window.__share++; }; navigator.canShare = () => true;
    new MutationObserver(() => document.querySelectorAll('.loc-intro').forEach(x => x.closest('.sheet-bg') && x.closest('.sheet-bg').remove())).observe(document, { childList: true, subtree: true }); });
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const p = { id: 'pdy', name: '오사카', start: '2027-03-05', nd: 3, docs: [{ id: 'h8', at: 1 }], it: [{ id: 'h1', d: 0, t: '', k: 'stay', n: '아크 호텔', m: '체크인 2027-03-05 · 체크아웃 2027-03-07', bk: { doc: 'h8' } }] };
    __T.planSave(p); const jpg = await (await fetch('/mapdiary/img/onb-bg.jpg')).blob();
    await __T.trSet('pdoc:pdy:h8', new Blob(['%PDF-1.4'], { type: 'application/pdf' })); await __T.trSet('pdoc:pdy:h8:jpg', jpg); await __T.trSet('pdoc:pdy:h8:pgs', [jpg, jpg]);
    __T.planDocSheet(__T.planAll().find(x => x.id === 'pdy'), null, 'h8'); await new Promise(z => setTimeout(z, 900));
    const vw = [...document.querySelectorAll('.sheet-bg')].pop();
    [...vw.querySelectorAll('button')].find(x => x.textContent === '원본 PDF 열기').click(); await new Promise(z => setTimeout(z, 600));
    const big = document.querySelector('.sheet-bg.pdoc-big'); if (!big) return { big: false, share: window.__share };
    const two = /1 \/ 2/.test(big.innerText), x = !!big.querySelector('.ph-x');
    big.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 100, clientY: 400 })); await new Promise(z => setTimeout(z, 500));
    const stay = big.isConnected; big.querySelector('.ph-x').click(); await new Promise(z => setTimeout(z, 100));
    return { big: true, two, x, stay, gone: !big.isConnected, share: window.__share, under: !!document.querySelector('.bdk-del') };
  });
  ok(r.big && r.two && r.share === 0, 'PDF 두 쪽을 앱 안 크게 보기로 열어야 해요(공유 창 아님): ' + JSON.stringify(r));
  ok(r.x && r.stay && r.gone && r.under, '톡 건드려도 안 닫히고 ✕로 닫히면 예약 창으로 돌아와야 해요: ' + JSON.stringify(r));
  noErr(page, '예약 PDF 쪽');
});
await test('카톡 안 브라우저: 파일 열기는 안 됐어요 창 + 다른 브라우저로 열기 (판 -556)', async page => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 KAKAOTALK 10.9.0' }); });
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => { document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    const v = await __T.fileOpen(new Blob(['%PDF'], { type: 'application/pdf' }), 'a.pdf', '예약 PDF'); const f = document.querySelector('.save-fail');
    return { v, t: f ? f.innerText : '' }; });
  ok(r.v === false && /카카오톡/.test(r.t) && /다른 브라우저로 열기/.test(r.t), '카톡 안에선 받았다고 하지 않고 까닭과 다른 브라우저 단추: ' + JSON.stringify(r));
});
await test('앱: 공유 창이 안 되면 안 됐어요 창 · 취소는 조용히 (판 -556)', async page => {
  await page.addInitScript(() => { window.MD_NATIVE = true; window.MD_APP = { mode: '', name: 'MPD', noti: '다닌 길' }; localStorage.setItem('locOk', '1');
    window.__mode = 'cancel'; navigator.share = async () => { throw window.__mode === 'cancel' ? new Error('Share canceled') : new Error('No Activity found'); }; navigator.canShare = () => true; });
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    const b = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
    const a = await __T.fileOpen(b, 'a.pdf', '예약 PDF'); const c1 = !!document.querySelector('.save-fail');
    window.__mode = 'err'; const b2 = await __T.fileOpen(b, 'a.pdf', '예약 PDF'); const c2 = document.querySelector('.save-fail');
    return { a, c1, b2, c2: !!c2, t: c2 ? c2.innerText : '' };
  });
  ok(r.a === false && !r.c1, '사용자가 공유 창을 닫으면 아무 창도 안 떠야 해요: ' + JSON.stringify(r));
  ok(r.b2 === false && r.c2 && /안 된 것: 예약 PDF 보내기/.test(r.t), '공유 창이 안 되면 안 됐어요 창: ' + JSON.stringify(r));
});
await test('준비 목록 · 오사카 자유여행에 중국·패키지 글 없음 (판 -539)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(() => { const p = { id: 'pjp', name: '오사카 3일', start: '2027-03-05', nd: 3, it: [{ id: 'a', d: 0, t: '12:00', k: 'spot', n: '오사카성', lat: 34.6873, lng: 135.5262 }] };
    const L = __T.planPrepList(p, { days: [{ lo: 3, hi: 12, pp: 60 }] }); return JSON.stringify(L.S); });
  ok(!/중국|버스 안은|잔도|패키지/.test(r), '오사카 자유여행 준비 목록: ' + r.slice(0, 300));
  ok(/0404\.go\.kr/.test(r) && /외교부 공식 안내/.test(r), '입국 규칙은 외교부 공식 안내 링크');
  noErr(page, '준비 목록');
});
await test('장소 넣기 · 종류는 일상 말 · 이름 쓰면 종류 저절로 (판 -529)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(() => localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pkd', name: '종류', start: '2027-03-02', nd: 1, at: 1, u: 1, it: [{ id: 'k1', d: 0, t: '09:00', n: '오사카성', k: 'spot', lat: 34.6873, lng: 135.5262, m: '' }] }])));
  await page.goto(BASE + '?plan=1&p=pkd'); await sleep(1500);
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /장소 넣기/.test(b.textContent)).click()); await sleep(500);
  const t0 = await page.evaluate(() => document.querySelector('.sheet-bg').textContent);
  ok(/가 볼 곳/.test(t0) && /산 정상/.test(t0) && !/구경/.test(t0) && !/모두 똑같이/.test(t0), '글자: ' + t0.slice(0, 200));
  await page.fill('.sheet-bg input[placeholder="장소 이름"]', '이치란 라멘 식당'); await sleep(200);
  const on = await page.evaluate(() => [...document.querySelectorAll('.sheet-bg .btn.small.dark')].map(b => b.textContent).join('|'));
  ok(/식당·카페/.test(on), '이름 → 식당 저절로: ' + on);
  noErr(page, '장소 종류');
});

await test('순서 바꾸기 · 여행사 이동 글·앞 구간 직선도 그 구간에만 (판 -513)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(() => { const it = (i, t, n, k, lat, lng, x = {}) => Object.assign({ id: 'r' + i, d: 0, t, n, k, lat, lng, m: '' }, x);
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'plt', name: '오사카 이동글', start: '2027-03-02', nd: 1, at: 1, u: 1, it: [
      it(1, '08:00', '호텔', 'stay', 34.6687, 135.5013), it(2, '09:00', '오사카성', 'spot', 34.6873, 135.5262, { lt: '전철로 이동' }),
      it(3, '11:00', '우메다', 'spot', 34.7053, 135.4906, { st: 1 }), it(4, '15:00', '신사이바시', 'shop', 34.675, 135.5013)] }])); });
  await page.goto(BASE + '?plan=1&p=plt'); await sleep(1500);
  const legs = () => page.evaluate(() => { window.__op = []; window.open = u => { window.__op.push(u); };
    return [...document.querySelectorAll('.tv-tl .tv-leg')].map(l => { const b = l.querySelector('.tv-lgo'); if (b) b.click(); const u = decodeURIComponent(window.__op.pop() || ''), m = u.match(/destination=([^&]*)&travelmode=(\w+)/); return m ? m[1] + ' ' + m[2] + (/추천/.test(l.textContent) ? ' auto' : '') : ''; }).filter(Boolean); });
  const a = await legs();
  ok(a.includes('34.6873,135.5262 transit'), '처음엔 호텔→오사카성 전철(여행사 글, 추천 아님): ' + JSON.stringify(a));
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /순서 바꾸기/.test(b.textContent)).click()); await sleep(400);
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].filter(b => b.textContent === '↓')[1].click()); await sleep(500);   // 오사카성 ↔ 우메다
  const b = await legs(), P = await page.evaluate(() => JSON.parse(localStorage.getItem('tripPlans'))[0].it.map(x => x.n));
  ok(P.join(',') === '호텔,우메다,오사카성,신사이바시', '바뀐 차례: ' + P.join(','));
  ok(!b.includes('34.7053,135.4906 transit') && !b.includes('34.6873,135.5262 transit') && b.some(x => /^34\.6873,135\.5262 \w+ auto$/.test(x)), '여행사 전철 글은 새 구간에 안 따라감(판 -546: 정하지 않은 먼 구간은 앱 추천): ' + JSON.stringify(b));
  ok(await page.evaluate(() => !__T.planAll()[0].it.find(x => x.n === '우메다').lf || __T.planAll()[0].it.find(x => x.n === '우메다').lf === 'r2'), '우메다 직선은 예전 앞 장소(오사카성)에 묶임');
  noErr(page, '순서 바꾸기 이동 글');
});

// ─── 판 -511: 순서를 바꾸면 길찾기·가는 방법·시각이 바뀐 차례대로 (사용자 '여행지 순서변경하면 길찾기도 따라서 변경되어야하는데') ───
await test('순서 바꾸기 · 고른 가는 방법은 그 구간에만 · 시각은 칸 자리 · 이동 칸은 뒤 장소와 같이 (판 -511)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(() => { const it = (i, t, n, k, lat, lng, x = {}) => Object.assign({ id: 'r' + i, d: 0, t, n, k, lat, lng, m: '' }, x);
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pord', name: '오사카 시험', start: '2027-03-02', nd: 1, at: 1, u: 1, it: [
      it(1, '08:00', '호텔 조식', 'food', 34.6687, 135.5013), it(2, '', '전용버스로 이동', 'move', null, null), it(3, '09:00', '오사카성', 'spot', 34.6873, 135.5262),
      it(4, '11:00', '우메다 공중정원', 'spot', 34.7053, 135.4906, { lm: 'rail' }), it(5, '15:00', '신사이바시', 'shop', 34.675, 135.5013)] }])); });
  await page.goto(BASE + '?plan=1&p=pord'); await sleep(1500);
  const legs = () => page.evaluate(() => { window.__op = []; window.open = u => { window.__op.push(u); };
    return [...document.querySelectorAll('.tv-tl .tv-leg')].map(l => { const b = l.querySelector('.tv-lgo'); if (b) b.click(); const u = decodeURIComponent(window.__op.pop() || ''), m = u.match(/destination=([^&]*)&travelmode=(\w+)/); return m ? m[1] + ' ' + m[2] + (/추천/.test(l.textContent) ? ' auto' : '') : ''; }).filter(Boolean); });
  const a = await legs();
  ok(a.includes('34.7053,135.4906 transit'), '처음엔 오사카성→우메다 전철: ' + JSON.stringify(a));
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /순서 바꾸기/.test(b.textContent)).click()); await sleep(400);
  const rows = await page.evaluate(() => [...document.querySelectorAll('.sheet-bg .btn.small')].length);
  ok(rows === 8, '이동 칸은 따로 줄이 없고 뒤 장소와 한 줄(4줄): ' + rows);
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].filter(b => b.textContent === '↑')[2].click()); await sleep(500);
  const P = await page.evaluate(() => JSON.parse(localStorage.getItem('tripPlans'))[0].it.map(x => x.n + '@' + (x.t || '')));
  ok(P.join(',') === '호텔 조식@08:00,우메다 공중정원@09:00,전용버스로 이동@,오사카성@11:00,신사이바시@15:00', '차례·시각 칸 자리·이동 칸 같이: ' + P.join(','));
  const b = await legs();
  ok(/^34\.7053,135\.4906 \w+ auto$/.test(b[0]), '호텔→우메다는 예전 구간의 전철을 따라가지 않음(판 -546: 앱 추천): ' + JSON.stringify(b));
  ok(b[1] === '34.6873,135.5262 driving' && /^34\.675,135\.5013 \w+ auto$/.test(b[2]), '나머지 길찾기도 바뀐 차례대로(버스 이동 칸은 차, 정하지 않은 곳은 추천): ' + JSON.stringify(b));
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].find(b => /처음대로/.test(b.textContent)).click()); await sleep(500);
  const c = await legs();
  ok(c.includes('34.7053,135.4906 transit'), '처음대로 하면 전철도 돌아옴: ' + JSON.stringify(c));
  noErr(page, '순서 바꾸기');
});

// ─── 판 -489: 여행사 상품 주소(하나투어 말고) → 일정 글 복사해 오는 길 · 붙여 넣은 일정표 출발일 (사용자 '모두투어 링크 넣기를 … 선택으로') ───
await test('여행사 주소 · 모두투어 주소만 넣으면 가져오는 방법 · 일정 글을 붙이면 출발일·곳·참고 상품 (판 -489)', async page => {
  await page.goto(BASE + '?plan=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const U = 'https://www.modetour.com/package/101136942?MLoc=99';
    const T = ['여행기간', '2026.02.26(목)~ 2026.02.28(토) 2박 3일', '1일차', '2026/02/26(목)', '인천 → 후쿠오카 → 벳부', '여행의 모든 일정은 유동적이며 변경될 수 있습니다.', '인천 (ICN) 출발', '1시간 25분 소요',
      '다자이후 이동', '다자이후텐만구', "- '학문의 신'을 모신 신사", '▷신사 앞 상점 거리', '다자이후텐만구는 일본 텐만구의 총본산지로 유명한 곳이다.', '더보기', '가마도지옥', '벳부만 전망대',
      '확정호텔', '온야도 노노 벳부(4성급)', '식사', '중식 - 현지식, 석식 - 현지식', '2일차', '2026/02/27(금)', '긴린코호수', '아소 대관봉', '3일차', '2026/02/28(토)', '구마모토성', '씨사이드 모모치해변공원', '후쿠오카 (FUK) 출발', '18:45'].join('\n');
    const a = __T.planAgencyOf(U), h = __T.planAgencyOf('https://www.hanatour.com/package/x?pkgCd=ABC123456'), b = __T.planAgencyOf('https://blog.naver.com/x/1');
    const st = __T.planTextStart(T), P = __T.planBasicParse(T), names = P.it.map(x => x.n);
    return { a: a && a.by, h, b, st, nd: P.nd, names };
  });
  ok(r.a === '모두투어' && r.h === null && r.b === null, '모두투어는 여행사, 하나투어·블로그는 원래 길: ' + JSON.stringify(r));
  ok(r.st === '2026-02-26', '일정표 글에서 출발일: ' + r.st);
  ok(r.nd === 3 && ['다자이후텐만구', '가마도지옥', '긴린코호수', '구마모토성', '씨사이드 모모치해변공원'].every(n => r.names.includes(n)), '날·곳: ' + JSON.stringify(r.names));
  ok(!r.names.some(n => /^[-▷]|이다\.$|니다\.$|^더보기$|소요$|^2026/.test(n)), '설명 줄은 빼요: ' + JSON.stringify(r.names));
  // 가져오기 창: 주소만 넣으면 안내, 글을 붙이면 계획(참고 상품·출발일)
  await page.evaluate(() => __T.planImportSheet());
  await sleep(300);
  const g = await page.evaluate(async () => { const ta = document.querySelector('.sheet-bg textarea'); ta.value = 'https://www.modetour.com/package/101136942'; [...document.querySelectorAll('.sheet-bg button')].find(b => /AI 없이/.test(b.textContent)).click();
    await new Promise(z => setTimeout(z, 300)); return { guide: /모두투어는 주소만으로는/.test(document.querySelector('.sheet-bg').textContent), open: [...document.querySelectorAll('.sheet-bg button')].some(b => /모두투어 상품 화면 열기/.test(b.textContent)) }; });
  ok(g.guide && g.open, '주소만 넣으면 가져오는 방법과 상품 열기 단추: ' + JSON.stringify(g));
  noErr(page, '여행사 주소');
});

// ─── 판 -485: 받은 사진이 받은 때 시각으로 다녀온 곳에 다시 (사용자 큐슈 3일차 '해변사진이. 마지막이네. 공항이 마지막인데' → '고쳐') ───
await test('받은 사진 짐작 · 초가 딱 떨어지고 같은 자리에 먼저 찍은 사진·사이에 다른 곳이면 그 자리 뒤로 · 화면·옮기기·되돌리기 (판 -485)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const H = 3600e3, d0 = Date.UTC(2026, 1, 28, -9), mk = (h, m, s, ms, lat, lng, id) => ({ id, t: 'rv1', ts: d0 + h * H + m * 60000 + s * 1000 + ms, lat, lng });
    const beach = [33.595, 130.352], air = [33.587, 130.444];
    const own = [mk(14, 41, 27, 78, ...beach, 'o1'), mk(14, 55, 42, 23, ...beach, 'o2'), mk(14, 58, 20, 923, ...beach, 'o3'), mk(15, 16, 6, 559, 33.593, 130.3512, 'o4'),
      mk(18, 19, 3, 120, ...air, 'a1'), mk(18, 29, 9, 330, ...air, 'a2'), mk(18, 29, 40, 410, ...air, 'a3')];
    const rcv = [0, 1, 2, 6, 8, 9].map((m, i) => mk(18, 50 + m, 16, 0, beach[0] + i * 1e-5, beach[1], 'r' + i));
    const s1 = __T.recvSus([...own, ...rcv]).map(x => [x.x.id, x.ts > own[3].ts && x.ts < own[4].ts]);
    const s2 = __T.recvSus([...own, mk(18, 55, 0, 345, ...beach, 'o5'), ...rcv]).length;   // 그때 그 자리에서 직접 찍은 사진이 있으면 정말 다시 간 것
    const s3 = __T.recvSus([...own.map(x => ({ ...x, ts: Math.floor(x.ts / 1000) * 1000 })), ...rcv]).length;   // 모두 초 단위(파일에서 넣은 사진)면 모름
    const g = __T.galTime([...own, ...rcv].map(x => ({ ...x, name: x.id + '.jpg' }))); const gR = g.filter(x => /^r/.test(x.id));
    // 기록·사진 저장: 사진으로 그린 길(고도 없음)이 공항에서 해변으로 되돌아감
    const tr = [...own, ...rcv].sort((a, b) => a.ts - b.ts).map(p => [p.lat, p.lng, p.ts]); localStorage.setItem('track:rv1', JSON.stringify(tr));
    localStorage.setItem('walkMode:rv1', '"travel"'); localStorage.setItem('trackName:rv1', '"규슈 3일차"');
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const blob = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
    for (const p of [...own, ...rcv]) await __T.photoPut({ ...p, blob, thumb: cv.toDataURL() });
    const F = await __T.tsFixFind(['rv1']);
    return { s1, s2, s3, gNt: gR.every(x => x.nt && x.ts > own[3].ts && x.ts < own[4].ts), F: F.length, cut: F.every(x => x.cut) };
  });
  ok(r.s1.length === 6 && r.s1.every(x => x[1]), '받은 6장은 해변 마지막 직접 찍은 사진 뒤로: ' + JSON.stringify(r));
  ok(r.s2 === 0 && r.s3 === 0, '그때 직접 찍은 사진이 있거나 모두 초 단위면 그대로: ' + JSON.stringify(r));
  ok(r.gNt, '사진첩으로 넣을 때도(새 앱·예전 앱) 받은 사진은 찍은 자리 뒤로: ' + JSON.stringify(r));
  ok(r.F === 6 && r.cut, '이미 넣은 받은 사진은 옮기기 줄에(새 앱 없어도): ' + JSON.stringify(r));
  const pb = await page.evaluate(async () => { __T.photoBook._last = null; await __T.photoBook('rv1');
    for (let k = 0; k < 60 && !(__T.photoBook._last && __T.photoBook._last.book.children.length); k++) await new Promise(z => setTimeout(z, 500));
    const L = __T.photoBook._last.days.flatMap(d => d.ph.map(p => String(p.rec.id))); document.querySelectorAll('.pbw-book').forEach(e => e.remove()); return L; });
  ok(pb.length && /^a/.test(pb[pb.length - 1]) && !pb.some((id, i) => /^r/.test(id) && pb.slice(0, i).some(x => /^a/.test(x))), '포토북도 받은 사진은 해변 뒤로, 공항이 맨 끝(판 -491): ' + JSON.stringify(pb));
  await page.goto(BASE + '?my=1&t=rv1'); await sleep(2500);
  const b = await page.evaluate(() => { const l = [...document.querySelectorAll('.js-line')].find(e => /받은 사진 6장/.test(e.textContent)); if (!l) return null; l.querySelector('.a').click(); return true; });
  ok(b, '기록 맨 위에 받은 사진 옮기기 줄');
  await sleep(2500);
  const v = await page.evaluate(async () => { const L = await __T.photoList('rv1'), tr = JSON.parse(localStorage.getItem('track:rv1')), last = tr[tr.length - 1];
    return { moved: L.filter(p => /^r/.test(p.id)).every(p => p.ots && p.ts < Date.UTC(2026, 1, 28, 9)), trEnd: [last[0], last[1]], n: tr.length }; });
  ok(v.moved && Math.abs(v.trEnd[1] - 130.444) < .001 && v.n === 7, '옮기면 사진은 찍은 때로, 길은 공항에서 끝남: ' + JSON.stringify(v));
  const u = await page.evaluate(async () => { await __T.tsFixUndo(); const L = await __T.photoList('rv1'), tr = JSON.parse(localStorage.getItem('track:rv1'));
    return { back: L.filter(p => /^r/.test(p.id)).every(p => !p.ots && p.ts % 1000 === 0), n: tr.length }; });
  ok(u.back && u.n === 13, '되돌리면 사진·길 모두 제자리: ' + JSON.stringify(u));
  noErr(page, '받은 사진 짐작');
});

// ─── 판 -483: 마라톤하러 간 1박2일 (사용자 '마라톤+여행을 다녀왔는데. 어떻하지? · 이렇게 가는 사람 많을텐데. 일반인기준으로 검토해' → '해봐') ───
await test('여행으로 묶기 · 차로 간 길·마라톤·숙소 길(모두 러닝)과 다음 날 사진을 1박2일 여행 하나로 · 날짜로 n일차 · 되돌리기 (판 -483)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const D = 864e5, m = new Date(); m.setHours(0, 0, 0, 0); const d0 = m.getTime() - 8 * D, set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), H = 3600e3;
    for (let i = 0; i < 6; i++) { const t = d0 - (20 + i) * D + 18 * H; set('track:hm' + i, [[37.537, 126.64, t], [37.54, 126.645, t + 30 * 60000], [37.537, 126.64, t + 60 * 60000]]); set('walkMode:hm' + i, 'run'); set('trackName:hm' + i, '동네 러닝'); }
    const line = (a, b, t, mins, step) => { const o = []; for (let i = 0; i <= mins * 60 / step; i++) { const f = i / (mins * 60 / step); o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, t + i * step * 1000]); } return o; };
    set('track:dr', line([36.989, 126.864], [36.501, 126.338], d0 + 6 * H, 75, 60)); set('walkMode:dr', 'run'); set('trackName:dr', '10월 17일 러닝');
    const loop = []; for (let i = 0; i <= 180; i++) { const a = i / 180 * Math.PI * 2; loop.push([36.503 + .014 * Math.sin(a), 126.336 + .014 * (1 - Math.cos(a)), d0 + 9 * H + i * 30000]); }
    set('track:mr', loop); set('walkMode:mr', 'run'); set('trackName:mr', '태안마라톤');
    set('track:wk', line([36.584, 126.319], [36.591, 126.324], d0 + 15.5 * H, 45, 30)); set('walkMode:wk', 'run'); set('trackName:wk', '10월 17일 숙소로 이동');
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    await __T.photoPut({ id: 'mr_p1', t: 'mr', ts: d0 + 9.5 * H, lat: 36.51, lng: 126.34, blob: jpg, thumb: cv.toDataURL() });
    await __T.photoPut({ id: 'mr_p2', t: 'mr', ts: d0 + D + 8 * H, blob: jpg, thumb: cv.toDataURL() });   // 다음 날 아침 사진이 마라톤에 붙어 있음(위치 없음)
    const G = [[1, 9, 36.6], [1, 11, 36.62], [1, 13, 36.7], [2, 10, 37.537]].map(([dd, h, lat], i) => ({ uri: 'g' + i, ts: d0 + dd * D + h * H, name: 'g' + i + '.jpg', lat, lng: lat > 37 ? 126.64 : 126.3 }));
    window.mdNativePhotos = { range: async (a, b) => ({ items: G.filter(x => x.ts >= a && x.ts <= b) }), blob: async () => jpg, between: async () => [] };
    const car = [__T.carLike('dr'), __T.carLike('mr'), __T.carLike('wk')];
    const B = await __T.bindFind('mr'), home = await __T.bindFind('hm0');
    const sib = B && B.sib.slice().sort(), sug = B && B.sug.length;
    const rd = __T.recDaysSet();
    const x = await __T.bindMake(B, B.ids, B.sug.map(c => c.k), '태안 여행', () => {});
    const al = JSON.parse(localStorage.getItem('albums')).find(a => a.id === x.al);
    const names = al.days.map(d => JSON.parse(localStorage.getItem('trackName:' + d)));
    const modes = al.days.map(d => JSON.parse(localStorage.getItem('walkMode:' + d)));
    const p2 = (await Promise.all(al.days.map(d => __T.photoList(d)))).map(L => L.map(p => p.id).filter(id => /^mr_/.test(id)));
    delete window.mdNativePhotos;
    return { car, sib, sug, home: !!home, rd: rd.has(new Date(d0 + 9 * H).toISOString().slice(0, 10)), x, al: { name: al.name, mode: al.mode, n: al.days.length }, names, modes, p2 };
  });
  ok(JSON.stringify(r.car) === '[true,false,false]', '러닝으로 남긴 105km 차 길만 차로 봄: ' + JSON.stringify(r.car));
  ok(JSON.stringify(r.sib) === '["dr","wk"]' && r.sug === 1 && !r.home, '마라톤 날 다른 기록 둘·다음 날 사진, 집 근처 러닝은 안 물음: ' + JSON.stringify(r));
  ok(!r.rd, '여행에 안 묶인 운동 기록만 있는 날은 여행 찾기에서 기록한 날로 안 셈: ' + JSON.stringify(r));
  ok(r.al.name === '태안 여행' && r.al.mode === 'travel' && r.al.n === 4, '1박2일 여행 하나(기록 셋 + 사진으로 만든 하루): ' + JSON.stringify(r));
  ok(r.names.slice(0, 3).join('|') === '10월 17일 러닝|태안마라톤|10월 17일 숙소로 이동' && r.names[3] === '태안 여행 2일차' && r.modes.slice(0, 3).every(k => k === 'run'), '있던 기록 이름·종류는 그대로: ' + JSON.stringify(r));
  ok(JSON.stringify(r.p2) === '[[],["mr_p1"],[],["mr_p2"]]' && r.x.mv === 1, '다음 날 아침 사진은 2일차로 옮김: ' + JSON.stringify(r));
  await page.goto(BASE + '?my=1&t=' + encodeURIComponent(r.x.al)); await sleep(3500);
  const v = await page.evaluate(() => ({ dl: [...document.querySelectorAll('.ts-dl b')].map(e => e.textContent), rec: [...document.querySelectorAll('.ts-rec')].map(e => e.textContent), n: '' }));
  ok(JSON.stringify(v.dl) === '["1일차","2일차"]', '여행 결과는 날짜로 1·2일차: ' + JSON.stringify(v));
  ok(v.rec.some(t => /태안마라톤 · 러닝 \d/.test(t)) && v.rec.some(t => /차로 이동/.test(t)), '마라톤은 러닝 거리·시간 한 줄, 차 길은 차로 이동: ' + JSON.stringify(v.rec));
  const u = await page.evaluate(async al => { const b = await __T.bindUndo(); const A = JSON.parse(localStorage.getItem('albums') || '[]').find(a => a.id === al);
    return { b, gone: !A, wa: ['dr', 'mr', 'wk'].map(d => localStorage.getItem('walkAlbum:' + d)), p: (await __T.photoList('mr')).map(p => p.id).sort() }; }, r.x.al);
  ok(u.gone && u.wa.every(v => v == null) && JSON.stringify(u.p) === '["mr_p1","mr_p2"]', '되돌리면 여행·묶음 표시가 빠지고 사진도 제자리: ' + JSON.stringify(u));
  noErr(page, '여행으로 묶기');
});

// ─── 판 -479: 별표 단추 · 지운 사진이 다시 안 들어오게 (사용자 '사진에 별표표시하기 어렵다' · '지운사진이 자꾸 보인다') ───
await test('별표 · 사진 보기 아래 줄 별표 단추 · 지운 사진은 원래 시각으로도 어느 기록에서든 막음 (판 -479)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 40; c.height = 30; c.getContext('2d').fillRect(0, 0, 20, 20);
    const blob = await new Promise(res => c.toBlob(res, 'image/jpeg')), T = Date.UTC(2026, 1, 27, 3);
    await __T.photoPut({ id: 'st1', t: 'walk_sa', ts: T, ots: T + 5 * 3600e3, lat: 33.3, lng: 131.5, blob, thumb: c.toDataURL() });
    const L = await __T.photoList('walk_sa'); __T.showPhoto(L[0], L); await new Promise(z => setTimeout(z, 300));
    const b = [...document.querySelectorAll('button[aria-label="별표"]')].pop(); if (!b) return { noBtn: 1 };
    b.click(); await new Promise(z => setTimeout(z, 300)); const on = (await __T.photoList('walk_sa'))[0].star === 1;
    [...document.querySelectorAll('button[aria-label="별표"]')].pop().click(); await new Promise(z => setTimeout(z, 300)); const off = !(await __T.photoList('walk_sa'))[0].star;
    await __T.phStarSet('st1', true); const keepT = (await __T.photoList('walk_sa'))[0].t === 'walk_sa';
    await __T.photoDel('st1'); const g = __T.phGoneTsOf('walk_other');
    return { on, off, keepT, gTs: g.includes(T), gOts: g.includes(T + 5 * 3600e3) };
  });
  ok(!r.noBtn && r.on && r.off, '별표 단추로 켜고 끄기: ' + JSON.stringify(r));
  ok(r.keepT, '별표는 저장된 사진의 그 칸만 바꿈: ' + JSON.stringify(r));
  ok(r.gTs && r.gOts, '지운 사진은 다른 기록에서도 고친 시각·사진첩 원래 시각으로 막음: ' + JSON.stringify(r));
  noErr(page, '별표');
});

// ─── 판 -477: 한 곳 큰 사진은 사진을 보고 (사용자 벳푸 캡처 '대표사진 선정로직이 이상한가보다? 결과가 안좋다' — 시간상 첫 장 간판이 큰 사진) ───
await test('한 곳 큰 사진 · 간판 한 장보다 여러 번 찍은 사람 사진 · 아직 못 본 사진이면 예전대로 (판 -478)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const pic = (f) => { const c = document.createElement('canvas'); c.width = 160; c.height = 120; const x = c.getContext('2d'); f(x); return c.toDataURL('image/jpeg', .8); };
    const sign = pic(x => { x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, 160, 120); x.fillStyle = '#222'; for (let i = 0; i < 6; i++) x.fillRect(10, 12 + i * 17, 140, 6); });
    const group = j => pic(x => { x.fillStyle = '#7fb3e6'; x.fillRect(0, 0, 160, 50); x.fillStyle = '#3d7a3a'; x.fillRect(0, 50, 160, 70);
      x.fillStyle = '#e0ac8c'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(30 + i * 34 + j * 2, 50, 13, 0, 7); x.fill(); } x.fillStyle = '#2a3a55'; for (let i = 0; i < 4; i++) x.fillRect(18 + i * 34 + j * 2, 64, 24, 40); });
    const P = [{ id: 's1', thumb: sign }, { id: 'g1', thumb: group(0) }, { id: 'g2', thumb: group(1) }, { id: 'g3', thumb: group(2) }];
    const before = __T.phBest(P);   // 아직 안 봤으면 null
    await __T.phPrep([P]); const b = __T.phBest(P);
    const one = __T.phBest([P[0]]), again = (await __T.phPrep([P]), __T.phBest(P));
    return { before: before && before.id, b: b && b.id, one: one && one.id, same: again === b };
  });
  ok(r.before === null, '아직 못 본 사진이면 null(부르는 쪽이 첫 장): ' + JSON.stringify(r));
  ok(/^g/.test(r.b), '간판 대신 여러 번 찍은 사람 사진: ' + JSON.stringify(r));
  ok(r.one === 's1' && r.same, '한 장이면 그 사진 · 다시 봐도 같은 답: ' + JSON.stringify(r));
  noErr(page, '한 곳 큰 사진');
});

// ─── 판 -476: 내려받은 사진 차례 (사용자 '공항이 마지막인게 분명한데 · 원인분석해봐' → '다운받은 사진 맞네' → '일반인 기준으로, 고쳐보자') ───
await test('받은 사진 차례 · 사진 속 시각으로 바로잡고, 시각 없는 받은 사진은 다닌 길 사이로 · 이미 넣은 사진은 누를 때만 옮기고 되돌리기 (판 -476)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const H = 3600e3, T0 = Date.UTC(2026, 1, 28, 0, 0) - 9 * H;   // 2/28 0시(일본)
  const mk = (h, lat, lng, more) => ({ uri: 'u' + h + lat, name: 'IMG_' + h + '.jpg', ts: T0 + h * H, lat, lng, ex: 1, dto: '', ...more });
  const r = await page.evaluate(async ({ T0, H }) => {
    const mkI = (h, lat, lng, more = {}) => { const d = new Date(T0 + h * H + 9 * H); const dto = `${d.getUTCFullYear()}:${String(d.getUTCMonth() + 1).padStart(2, '0')}:${String(d.getUTCDate()).padStart(2, '0')} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}:00`;
      return { uri: 'u' + h, name: 'IMG_' + h + '.jpg', ts: T0 + h * H, lat, lng, ex: 1, dto, ...more }; };
    const K = mkI(10, 32.806, 130.706), U = mkI(13, 33.38, 130.5), A = mkI(18.3, 33.585, 130.451);
    const beach = [0, 1, 2].map(i => ({ uri: 'b' + i, name: 'KakaoTalk_20260228_1850' + i + '.jpg', ts: T0 + 18.83 * H + i * 1000, lat: 33.594 + i * 1e-4, lng: 130.351, ex: 1 }));
    const exif = { uri: 'e', name: 'IMG_x.jpg', ts: T0 + 18.85 * H, lat: 33.5, lng: 130.4, ex: 1, dto: '2026:02:28 14:51:02', oto: '+09:00' };
    const gps = { uri: 'g', name: 'IMG_g.jpg', ts: T0 + 19 * H, lat: 33.55, lng: 130.4, ex: 1, gd: '2026:02:28', gt: '05:30:00' };
    const old = { uri: 'o', name: 'KakaoTalk_20260228_190000000.jpg', ts: T0 + 19.2 * H, lat: 33.594, lng: 130.352 };   // 예전 앱: ex 없음, 이름으로
    const L = __T.galTime([K, U, A, ...beach, exif, gps, old].map(x => ({ ...x })));
    const by = u => L.find(x => x.uri === u);
    const pure = { beach: beach.map(b => { const x = by(b.uri); return [x.ts > U.ts && x.ts < A.ts, x.tq, x.ots === b.ts]; }), exif: by('e').ts === Date.UTC(2026, 1, 28, 5, 51, 2), gps: by('g').ts === Date.UTC(2026, 1, 28, 5, 30), old: [by('o').nt, by('o').ts < A.ts], own: [by(K.uri).ts === K.ts, !by(K.uri).nt] };
    // 이미 넣은 받은 사진(받은 시각으로 들어감) → 맨 위 한 줄로 옮기기
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:f3', [[32.8, 130.7, T0 + 9 * H], [33.585, 130.451, T0 + 18.5 * H]]); set('trackName:f3', '규슈 3일차'); set('walkMode:f3', 'travel');
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; cv.getContext('2d').fillRect(0, 0, 32, 32); const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    for (const b of beach) await __T.photoPut({ id: 'p' + b.uri, t: 'f3', ts: b.ts, lat: b.lat, lng: b.lng, blob: jpg, thumb: cv.toDataURL() });
    await __T.photoPut({ id: 'pK', t: 'f3', ts: K.ts, lat: K.lat, lng: K.lng, blob: jpg, thumb: cv.toDataURL() });
    window.mdNativePhotos = { range: async (a, b) => ({ items: [K, U, A, ...beach].filter(x => x.ts >= a && x.ts <= b).map(x => ({ ...x })) }), blob: async () => jpg, between: async () => [] };
    const F = await __T.tsFixFind(['f3']);
    const pk = await __T.phPickList(['f3']), newIn = pk.L.filter(o => !o.rec).map(o => o.x.uri);
    localStorage.setItem('zz', JSON.stringify({ pure, F: F.map(x => [x.p.id, x.ts > U.ts && x.ts < A.ts]), newIn }));
    const box = document.createElement('div'); document.body.append(box); await __T.tsFixLine('f3', box); await new Promise(z => setTimeout(z, 300));
    const row = box.nextElementSibling; return { txt: row && row.textContent };
  }, { T0, H });
  ok(r.txt && /받은 사진 3장이 받은 시각에 놓여 있어요/.test(r.txt), '맨 위 한 줄: ' + r.txt);
  const z = await page.evaluate(() => JSON.parse(localStorage.getItem('zz')));
  ok(z.pure.beach.every(b => b[0] && b[1] === 'route' && b[2]), '시각 없는 받은 해변 사진은 점심과 공항 사이로(원래 시각은 ots): ' + JSON.stringify(z.pure));
  ok(z.pure.exif && z.pure.gps && z.pure.own.every(Boolean), '사진 속 시각·GPS 시각으로 바로잡고, 내 사진은 그대로: ' + JSON.stringify(z.pure));
  ok(z.pure.old[0] === 1 && z.pure.old[1], '예전 앱도 이름(KakaoTalk_)으로 받은 사진을 알아봐요: ' + JSON.stringify(z.pure.old));
  ok(z.F.length === 3 && z.F.every(f => f[1]), '이미 넣은 받은 사진 3장을 찾아요: ' + JSON.stringify(z.F));
  ok(z.newIn.length === 2 && !z.newIn.some(u => /^b/.test(u)), '+ 창은 이미 넣은 받은 사진을 새 사진으로 안 보여요: ' + JSON.stringify(z.newIn));
  await Promise.all([page.waitForNavigation({ timeout: 15000 }).catch(() => {}), page.evaluate(() => document.querySelector('.js-line .a').click())]);
  await page.waitForFunction(() => window.__T, null, { timeout: 15000 }); await sleep(400);
  const r2 = await page.evaluate(async ({ T0, H }) => {
    const L = await __T.photoList('f3'), b = L.filter(p => /^pb/.test(p.id)), k = L.find(p => p.id === 'pK');
    const moved = b.every(p => p.ts > T0 + 13 * H && p.ts < T0 + 18.3 * H && p.ots > T0 + 18.8 * H), kept = k.ts === T0 + 10 * H && !k.ots;
    window.mdNativePhotos = { range: async () => ({ items: [] }), blob: async () => null, between: async () => [] };
    await __T.tsFixUndo(); const L2 = await __T.photoList('f3'), back = L2.filter(p => /^pb/.test(p.id)).every(p => p.ts > T0 + 18.8 * H && !p.ots);
    return { moved, kept, back };
  }, { T0, H });
  ok(r2.moved && r2.kept, '옮기기를 누르면 받은 사진만 찍은 차례로(원래 시각은 남김): ' + JSON.stringify(r2));
  ok(r2.back, '되돌리면 예전 시각으로: ' + JSON.stringify(r2));
  noErr(page, '받은 사진 차례');
});

// ─── 판 -475: 일본 이름이 한자음과 섞이지 않게 (사용자 'マルショク유천통り점 · 이렇게 나오네. 일본어로') ───
await test('일본 이름 · 가나 읽기를 한글로 · 한자음과 섞지 않음 · 주소(동·丁目) 대신 공항·도시 (판 -475)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const k = ['とうきょう', 'ふくおか', 'かごしま', 'マルショク', 'さっぽろ', 'ちゃたん'].map(__T.kanaKo);
    const j = [__T.jaRead({ name: '鵜戸神宮', 'name:ja-Hira': 'うどじんぐう' }), __T.jaRead({ name: 'マルショク油津通り店' }), __T.jaRead({ name: '東京駅', 'name:ko': '도쿄역' })];
    const mixed = await __T.stayKo('マルショク油津通り店');
    const of = window.fetch; window.fetch = async u => /nominatim/.test(String(u)) ? new Response(JSON.stringify({ category: 'shop', type: 'supermarket', name: 'マルショク油津通り店', namedetails: { name: 'マルショク油津通り店' }, address: { country_code: 'jp', suburb: '油津', city: '니치난시' } })) : of(u);
    const rev = await __T.postRevName(31.581, 131.402);
    window.fetch = async u => /nominatim/.test(String(u)) ? new Response(JSON.stringify({ category: 'highway', type: 'residential', name: '', address: { country_code: 'kr', suburb: '청라동', quarter: '청라1동', city: '인천광역시' } })) : of(u);
    const revKr = await __T.postRevName(37.53, 126.65); window.fetch = of;
    return { k, j, mixed, rev, revKr, fk: [__T.famKr(33.59, 130.4), __T.famKr(35.1, 129.04), __T.famKr(34.4, 129.3)] };
  });
  ok(JSON.stringify(r.k) === JSON.stringify(['도쿄', '후쿠오카', '가고시마', '마루쇼쿠', '삿포로', '자탄']), '가나를 한글 읽기로: ' + JSON.stringify(r.k));
  ok(JSON.stringify(r.j) === JSON.stringify(['우도진구', '', '도쿄역']), '일본 이름표는 한국어 → 가나 읽기 → 못 읽으면 빈칸: ' + JSON.stringify(r.j));
  ok(r.mixed === 'マルショク油津通り店', '가나 섞인 이름은 한자만 바꾸지 않아요: ' + r.mixed);
  ok(r.rev === '니치난시', '못 읽는 가게 이름 대신 한국어 도시 이름: ' + r.rev);
  ok(r.revKr === '인천광역시', '동네 주소(청라동) 대신 도시 이름(사용자 \'주소로 쓰면 다 어색하네\'): ' + r.revKr);
  ok(JSON.stringify(r.fk) === '[false,true,false]', '후쿠오카·쓰시마는 우리나라가 아님, 부산은 우리나라: ' + JSON.stringify(r.fk));
  noErr(page, '일본 이름');
});

// ─── 판 -470·-473: 여행 앞뒤 날 (사용자 아소 '이거 사진 더 많은데' → '3박 여행인데… 자동으로 2박으로만 찾아짐 · 수동으로 1박 추가하기도 어려움') ───
await test('앞뒤 날 사진 · 3일차부터 기록된 여행은 앞날을, 끝난 뒤 이 여행 같은 날은 뒷날을 골라 두고 더하기 · 집 날은 고를 수만 · 되돌리기 (판 -470·-473·-474)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const D = 864e5, m = new Date(); m.setHours(0, 0, 0, 0); const t0 = m.getTime() - 6 * D + 9 * 3600e3, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:a3', [[33.28, 131.50, t0], [33.29, 131.51, t0 + 5 * 3600e3]]); set('trackName:a3', '아소 여행 3일차'); set('walkMode:a3', 'travel'); set('walkAlbum:a3', 'album_as');
    set('albums', [{ id: 'album_as', name: '아소 여행', days: ['a3'], last: Date.now() - D, src: 'trip' }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    const G = [[-2, 1, 33.2], [-2, 3, 33.21], [-1, 2, 33.22], [0, 1, 33.28], [1, 2, 33.3], [1, 4, 33.31], [2, 3, 37.5]].map(([dd, h, lat], i) => ({ uri: 'u' + i, ts: t0 + dd * D + h * 3600e3, name: 'q' + i + '.jpg', lat, lng: lat > 35 ? 126.6 : 131.4 }));
    window.mdNativePhotos = { range: async (a, b) => ({ items: G.filter(x => x.ts >= a && x.ts <= b) }), blob: async () => jpg, between: async () => [] };
    await __T.tripPhotoPick(['a3']); await new Promise(z => setTimeout(z, 300));
    const pre = document.querySelector('.pp-pre'), preT = pre ? pre.textContent : '', chips = [...document.querySelectorAll('.pp-dr')].map(b => (b.classList.contains('on') ? 'on' : 'off')), thumbs = [...document.querySelectorAll('.pp-dr')].map(b => b.querySelectorAll('.pp-ds img').length), btn = document.querySelector('.pp-go button').textContent, preBtn = pre && pre.querySelector('.btn');
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    const P = await __T.phEdge(['a3']), sug = P.cand.filter(c => c.sug).map(c => c.k);
    const x = await __T.phEdgeMake(P, sug, () => {});
    const al = JSON.parse(localStorage.getItem('albums')).find(a => a.id === 'album_as');
    const names = al.days.map(d => JSON.parse(localStorage.getItem('trackName:' + d)));
    const nPh = (await Promise.all(al.days.map(d => __T.photoList(d)))).map(L => L.length);
    const again = await __T.phEdge(al.days);
    const back = await __T.phPreUndo(), al2 = JSON.parse(localStorage.getItem('albums')).find(a => a.id === 'album_as');
    const P2 = await __T.phEdge(['a3']), y = await __T.phEdgeMake(P2, P2.cand.map(c => c.k), () => {}), al3 = JSON.parse(localStorage.getItem('albums')).find(a => a.id === 'album_as');
    const names3 = al3.days.map(d => JSON.parse(localStorage.getItem('trackName:' + d)));
    delete window.mdNativePhotos;
    return { preT, chips, thumbs, btn, preBtn: !!preBtn, n: P.cand.length, sug: sug.length, x, names, nPh, src: al.src, name: al.name, again: again && again.cand.map(c => c.sug), back, d2: al2.days, y, names3 };
  });
  ok(/앞뒤 날에도 사진이 있어요/.test(r.preT) && JSON.stringify(r.chips) === '["on","on","on","off"]' && /3일 더하기$/.test(r.btn) && !r.preBtn, '+ 창에 앞뒤 날 고르기(이 여행 같은 날은 골라 둠, 집 쪽 날은 안 고름): ' + JSON.stringify(r));
  ok(JSON.stringify(r.thumbs) === '[2,1,2,1]', '날마다 그날 사진 미리보기(판 -474): ' + JSON.stringify(r.thumbs));
  ok(r.x.n === 3 && r.x.ph === 5, '고른 세 날을 사진 5장으로: ' + JSON.stringify(r.x));
  ok(JSON.stringify(r.names) === JSON.stringify(['아소 여행 1일차', '아소 여행 2일차', '아소 여행 3일차', '아소 여행 4일차']), '날 이름은 날짜 차례로, 있던 3일차는 그대로: ' + JSON.stringify(r.names));
  ok(JSON.stringify(r.nPh) === '[2,1,0,2]' && r.src === 'trip' && r.name === '아소 여행', '사진은 찍은 날에, 여행 이름·출처는 그대로: ' + JSON.stringify(r));
  ok(JSON.stringify(r.again) === '[false]', '더한 뒤엔 남은 집 쪽 날만(골라 두지 않음): ' + JSON.stringify(r.again));
  ok(r.back === 'album_as' && JSON.stringify(r.d2) === '["a3"]', '되돌리면 더한 날만 빠져요: ' + JSON.stringify(r));
  ok(r.y && r.y.n === 4 && r.names3.length === 5 && r.names3[4] === '아소 여행 5일차', '되돌린 뒤 다시, 집 쪽 날까지 직접 골라 더할 수 있어요: ' + JSON.stringify(r));
  noErr(page, '앞뒤 날 사진');
});

// ─── 판 -582: 이름 앞날이라도 출발 전 집·국내에서 찍은 날은 미리 고르지 않음 (사용자 오사카 '+' 창 '이거 헷갈려') ───
await test('앞뒤 날 · 이름이 n일차여도 여행지에서 먼 곳(집·국내)에서 찍은 날은 골라 두지 않고 위치 없는 날만 골라 둠 (판 -582)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const D = 864e5, m = new Date(); m.setHours(0, 0, 0, 0); const t0 = m.getTime() - 5 * D + 9 * 3600e3, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:os4', [[34.67, 135.50, t0], [34.68, 135.51, t0 + 5 * 3600e3]]); set('trackName:os4', '오사카 4일차'); set('walkMode:os4', 'travel');
    const G = [[-3, 2, 37.56, 126.98], [-2, 2, null, null], [-1, 3, 37.46, 126.44], [-1, 5, 34.43, 135.24]].map(([dd, h, la, ln], i) => ({ uri: 'h' + i, ts: t0 + dd * D + h * 3600e3, name: 'h' + i + '.jpg', lat: la, lng: ln }));
    window.mdNativePhotos = { range: async (a, b) => ({ items: G.filter(x => x.ts >= a && x.ts <= b) }), blob: async () => new Blob(), between: async () => [] };
    const P = await __T.phEdge(['os4']); delete window.mdNativePhotos;
    return P.cand.map(c => [c.n, c.sug]);
  });
  ok(JSON.stringify(r) === '[[1,false],[1,true],[2,true]]', '서울 날은 안 골라 둠 · 위치 없는 날은 이름대로 · 간사이 공항 사진 있는 날은 골라 둠: ' + JSON.stringify(r));
  noErr(page, '앞뒤 날 집 거르기');
});

// ─── 판 -582 점검자 6: 단추 하나로 사진 넣기 + 앞날 더하기 → 여행 화면으로 ───
await test('사진 넣기 창 · 단추 하나로 새 사진 넣고 앞날도 더한 뒤 여행 화면으로 (판 -582)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const D = 864e5, m = new Date(); m.setHours(0, 0, 0, 0); const t0 = m.getTime() - 4 * D + 9 * 3600e3, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:bs2', [[35.10, 129.03, t0], [35.11, 129.04, t0 + 6 * 3600e3]]); set('trackName:bs2', '부산 여행 2일차'); set('walkMode:bs2', 'travel'); set('walkAlbum:bs2', 'album_bs');
    set('albums', [{ id: 'album_bs', name: '부산 여행', days: ['bs2'], last: Date.now() - D, src: 'trip' }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48); const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    const G = [{ uri: 'n0', ts: t0 + 2 * 3600e3, name: 'n0.jpg', lat: 35.105, lng: 129.035 }, { uri: 'e0', ts: t0 - D + 3 * 3600e3, name: 'e0.jpg', lat: 35.15, lng: 129.06 }];
    window.mdNativePhotos = { range: async (a, b) => ({ items: G.filter(x => x.ts >= a && x.ts <= b) }), blob: async () => jpg, between: async () => [] };
    await __T.tripPhotoPick(['bs2']); await new Promise(z => setTimeout(z, 400));
    const btn = document.querySelector('.pp-go button').textContent, on = [...document.querySelectorAll('.pp-dr')].map(b => b.classList.contains('on'));
    setTimeout(() => document.querySelector('.pp-go button').click(), 50); return { btn, on };
  });
  await page.waitForURL(/t=album_bs/, { timeout: 15000 }).catch(() => {}); await sleep(800);
  const s2 = await page.evaluate(async () => { const al = JSON.parse(localStorage.getItem('albums')).find(a => a.id === 'album_bs');
    return { url: location.search, days: al.days.length, ph: (await Promise.all(al.days.map(d => __T.photoList(d)))).map(L => L.length).reduce((a, b) => a + b, 0) }; });
  ok(r.btn === '사진 1장 넣기 · 1일 더하기' && JSON.stringify(r.on) === '[true]', '단추 하나에 사진 넣기와 날 더하기: ' + JSON.stringify(r));
  ok(/t=album_bs/.test(s2.url) && s2.days === 2 && s2.ph === 2, '사진 1장 + 앞날 기록이 이 여행에 붙고 여행 화면으로: ' + JSON.stringify(s2));
  noErr(page, '사진 넣기 + 날 더하기');
});

// ─── 판 -415: 여행 사진 고르기 (사용자 '여행시작시간부터, 끝날때까지 사진 보여주고, 뺄꺼 선택하게 한후 모두 올려') ───
await test('여행 사진 고르기 · 시작부터 끝까지 모두 보이고 뺀 것만 빠짐 · 찍은 날에 들어감 · 뺀 사진은 저절로 다시 안 들어옴 (판 -415)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const D = 864e5, m = new Date(); m.setHours(0, 0, 0, 0); const t0 = m.getTime() - 3 * D + 8 * 3600e3, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:d1', [[29.35, 110.43, t0], [29.36, 110.44, t0 + 6 * 3600e3]]); set('track:d2', [[29.37, 110.45, t0 + D], [29.38, 110.46, t0 + D + 6 * 3600e3]]);
    set('walkAlbum:d1', 'album_pp'); set('walkAlbum:d2', 'album_pp'); set('albums', [{ id: 'album_pp', name: '장가계', days: ['d1', 'd2'], last: Date.now() - D }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    const G = [t0 + 3600e3, t0 + 8 * 3600e3, t0 + D + 3600e3, t0 + D + 3 * 3600e3, t0 + D + 12 * 3600e3, t0 + 9 * D].map((ts, i) => ({ uri: 'u' + i, ts, name: 'p' + i + '.jpg', lat: 29.35 + i * .01, lng: 110.43 }));
    window.mdNativePhotos = { range: async (a, b) => ({ items: G.filter(x => x.ts >= a && x.ts <= b) }), blob: async () => jpg, between: async () => [] };
    const day8 = __T.photoDayOf(['d1', 'd2'], t0 + 8 * 3600e3);
    // 이미 들어간 사진 하나(그 시간 사진 넣기로)
    const f = new File([jpg], 'a.jpg', { type: 'image/jpeg', lastModified: G[0].ts }); f.mdLL = [29.35, 110.43]; await __T.photoAddFiles(['d1', 'd2'], [f]);
    const dup = (await __T.photoAddFiles(['d1', 'd2'], [new File([jpg], 'a.jpg', { type: 'image/jpeg', lastModified: G[0].ts })])).dup;
    await __T.tripPhotoPick(['d1', 'd2']); await new Promise(z => setTimeout(z, 300));
    const tiles = [...document.querySelectorAll('.pp-t')], days = [...document.querySelectorAll('.pp-day')].map(e => e.textContent), hd0 = document.querySelector('.pp-hd').textContent;
    const more = document.querySelector('.pp-more'), haveHidden = document.querySelector('.pp-have').offsetHeight === 0, moreT = more && more.textContent;
    more.click(); tiles[4].click(); tiles[2].click(); tiles[3].click();   // 판 -582 새 사진이 먼저, 이미 든 사진은 접은 줄 안(맨 뒤)   // 이미 있던 사진, 2일차 두 번째 사진, 기록 끝난 뒤 2일차 밤 사진(판 -417 하루 전체)을 빼요
    const btn = document.querySelector('.pp-go button').textContent;
    document.querySelector('.pp-go button').click();
    for (let i = 0; i < 40 && document.querySelector('.pp-sheet'); i++) await new Promise(z => setTimeout(z, 150));
    const a1 = (await __T.photoList('d1')).map(p => p.ts), a2 = (await __T.photoList('d2')).map(p => p.ts);
    localStorage.removeItem('galAutoDay'); await __T.photoLive(true);
    const b2 = (await __T.photoList('d2')).length, b1 = (await __T.photoList('d1')).length;
    delete window.mdNativePhotos;
    return { hd0, day8, dup, n: tiles.length, days, btn, haveHidden, moreT, a1: a1.map(x => (x - t0) / 3600e3), a2: a2.map(x => (x - t0 - D) / 3600e3), b1, b2 };
  });
  ok(r.day8 === 'd1', '기록 끝난 뒤 같은 날 밤 사진은 그날(1일차)에 들어가야 해요(예전엔 마지막 날로): ' + r.day8);
  ok(r.dup === 1, '이미 들어간 사진을 또 고르면 빼야 해요: ' + JSON.stringify(r));
  ok(r.n === 5 && !r.days.length, '여행 시작부터 끝까지 사진이 일차로 나누지 않고 한 묶음으로 모두 보여야 해요(판 -416)(여행 밖 사진은 빼고): ' + JSON.stringify(r));
  ok(r.btn === '사진 2장 넣기 · 1장 빼기', '판 -463 단추는 새로 올릴 것·뺄 것만 세요(판 -582 단추 하나): ' + r.btn);
  ok(r.haveHidden && /^이미 들어 있는 사진 1장/.test(r.moreT), '판 -582 이미 든 사진은 접은 한 줄 안에: ' + JSON.stringify(r));
  ok(/새로 찾은 사진 4장/.test(r.hd0), '판 -582 맨 위엔 새로 찾은 사진 수: ' + r.hd0);
  ok(JSON.stringify(r.a1) === '[8]' && JSON.stringify(r.a2) === '[1]', '고른 사진만 찍은 날에 들어가고 뺀 사진은 빠져야 해요: ' + JSON.stringify(r));
  ok(r.b1 === 1 && r.b2 === 1, '뺀 사진이 저절로 사진 넣기로 다시 들어오면 안 돼요: ' + JSON.stringify(r));
  noErr(page, '여행 사진 고르기');
});

// ─── 판 -466: 여행 결과 지도 위성사진 (사용자 '지도가 좀더 보기 좋으려면? 위성사진?' → '그렇게 해 보세') ───
await test('위성 지도 · 지명 글자 아래에 깔고 아주 가까이 당기면 사라짐 · 여행 결과 화면만 (판 -466·-467)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(() => {
    const layers = [{ id: 'water', type: 'fill' }, { id: 'road', type: 'line' }, { id: 'highway-shield', type: 'symbol', layout: { 'icon-image': 'x' } }, { id: 'bridge_motorway', type: 'line' }, { id: 'building', type: 'fill' }, { id: 'boundary_2', type: 'line' }, { id: 'label_other', type: 'symbol' }, { id: 'md_amenity', type: 'symbol' }, { id: 'md_peak13', type: 'symbol' }, { id: 'label_village', type: 'symbol' }];
    const log = { add: null, paint: {}, hide: [] }, ev = {};
    const mm = { isStyleLoaded: () => false, once: (e, f) => { ev[e] = f; }, getStyle: () => ({ layers }), getSource: () => null, getLayer: () => null,
      addSource: () => {}, addLayer: (l, before) => { log.add = [l.id, before, JSON.stringify(l.paint['raster-opacity'])]; }, setPaintProperty: (id, k, v) => { log.paint[id + '.' + k] = JSON.stringify(v); }, setLayoutProperty: (id, k, v) => { if (k === 'visibility' && v === 'none') log.hide.push(id); } };
    let at = { lat: 34.67, lng: 135.5 }, mv = null; const lm = { getCenter: () => at, on: (e, f) => { mv = f; } };
    __T.satWire(mm, lm); const before = !!log.add; ev.idle && ev.idle(); __T.satWire(mm, lm);
    const jp = Object.assign({}, log.paint); at = { lat: 29.1, lng: 110.4 }; mv(); const cn = Object.assign({}, log.paint); at = { lat: 35.1, lng: 129.04 }; mv(); const kr = Object.assign({}, log.paint);
    return { before, waits: Object.keys(ev), log: Object.assign(log, { paint: jp }), cn, kr };
  });
  ok(!r.before && r.waits.includes('idle'), '지도가 아직 그리는 중이면 기다렸다가(idle) 깔아요: ' + JSON.stringify(r.waits));
  ok(r.log.add && r.log.add[0] === 'mdsat' && r.log.add[1] === 'highway-shield' && r.log.add[2] === '1', '위성은 첫 글자 층 아래, 늘 보임(판 -469): ' + JSON.stringify(r.log.add));
  ok(r.log.hide.includes('bridge_motorway') && r.log.hide.includes('building') && !r.log.hide.some(i => /label_village|highway-shield|boundary_2|mdsat|water|^road$/.test(i)), '판 -611 위성 위로 올라오는 고가도로·건물은 숨기고 글자·나라 경계와 위성 아래 층(위성이 늦을 때 보일 지도)은 남겨요: ' + JSON.stringify(r.log.hide));
  ok(r.log.paint['label_village.text-color'] === '"#ffffff"' && /13.5,0,14.5,\["case".*name:ko.*,1,0\]/.test(r.log.paint['highway-shield.text-opacity'] || '') && /丁目/.test(r.log.paint['label_other.text-opacity'] || '') && r.log.paint['md_amenity.text-opacity'] === '0' && /14.5,1\]$/.test(r.log.paint['md_peak13.text-opacity'] || '') && !r.log.paint['label_village.text-opacity'], '지명은 흰 글씨, 도로 번호는 위성일 때 숨김: ' + JSON.stringify(r.log.paint));
  for (const k of ['cn', 'kr']) ok(/13.5,0,14.5,1\]$/.test(r[k]['highway-shield.text-opacity']) && r[k]['label_other.text-opacity'] === '1', '일본 밖(중국·우리나라)에선 이름을 안 거름: ' + k);
  const src = await page.evaluate(() => [...document.scripts].map(s => s.textContent).join('\n'));
  ok(/c\.style\.zIndex = '2'/.test(src), '판 -468 선명한 지도(위성)는 밑에 남긴 그림 지도 위에'); ok((src.match(/sat: (true|outd)/g) || []).length === 1 && /mdTileLayer\(\{ keep: true, sat: outd, light: !outd, ko: true \}\)/.test(src), '위성은 여행 결과 화면 지도 하나에만, 걷고 타는 여행일 때(판 -612)');
  noErr(page, '위성 지도');
});

// ─── 판 -464: 나뉜 여행·붙은 여행 찾아 묻기 (사용자 '저절로 합치거나 분리하는 거 좋아. 근데 사용자에게 물어보는 과정은 꼭 넣어') ───
await test('나뉜 여행 카드 · 묻기만 하고 안 바꿈 · 합치기 누르면 합침 · 그대로 두기는 목록에서 다시 안 물음 · 그 여행을 열면 한 줄 (판 -464·-465)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = 864e5, t = Date.now() - 300 * D;
    [['k1', 0, '1일차'], ['k2', 1, '2일차'], ['k3', 2, '3일차']].forEach(([id, i, n]) => { set('track:' + id, [[32.8, 130.7 + i * .2, t + i * D], [32.88, 131 + i * .2, t + i * D + 8 * 3600e3]]); set('trackName:' + id, '일본 아소군 여행 ' + n); set('walkMode:' + id, 'travel'); });
    set('walkAlbum:k3', 'aso'); set('albums', [{ id: 'aso', name: '일본 아소군 여행', mode: 'travel', days: ['k3'], at: t + 2 * D }]);
    // 같은 이름 두 해 떨어진 여행(묻지 않아야 함)과 '아침 산책' 이틀(n일차 아님, 묻지 않아야 함)
    set('track:w1', [[37.5, 127, t - 400 * D], [37.51, 127.01, t - 400 * D + 3600e3]]); set('trackName:w1', '아침 산책');
    set('track:w2', [[37.5, 127, t - 399 * D], [37.51, 127.01, t - 399 * D + 3600e3]]); set('trackName:w2', '아침 산책');
    // 붙은 여행: 하루 → 열흘 뒤 하루
    set('track:s1', [[33.4, 126.5, t - 100 * D], [33.41, 126.51, t - 100 * D + 3600e3]]); set('track:s2', [[35.1, 129, t - 90 * D], [35.11, 129.01, t - 90 * D + 3600e3]]);
    set('walkAlbum:s1', 'sp'); set('walkAlbum:s2', 'sp'); set('albums', [...JSON.parse(localStorage.getItem('albums')), { id: 'sp', name: '봄 여행', mode: 'travel', days: ['s1', 's2'], at: t - 100 * D }]); });
  await page.reload(); await sleep(900);
  const r0 = await page.evaluate(() => ({ all: __T.jsAll().map(x => x.kind + ':' + x.name + ':' + (x.ids || []).length), card: (document.querySelector('.js-card') || {}).textContent || '', alb: JSON.parse(localStorage.getItem('albums')).map(a => a.id + ':' + a.days.length).join(',') }));
  ok(r0.all.length === 2 && r0.all.includes('join:일본 아소군 여행:3') && r0.all.some(x => x.startsWith('split:봄 여행')), '나뉜 아소 여행 하나·붙은 봄 여행 하나만 찾아야 해요(산책·먼 날은 빼고): ' + JSON.stringify(r0.all));
  ok(/한 여행으로 합칠까요\?/.test(r0.card) && /3개로 나뉘어/.test(r0.card), '여행 칸에 합칠까요 카드: ' + r0.card);
  ok(r0.alb === 'aso:1,sp:2', '묻기만 하고 아무것도 안 바꿔야 해요: ' + r0.alb);
  await page.click('.js-card .js-bt .a'); await sleep(900);
  const r1 = await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('albums')).find(a => a.id === 'aso'); return { days: a && a.days.join(','), wa: ['k1', 'k2', 'k3'].map(d => JSON.parse(localStorage.getItem('walkAlbum:' + d))).join(','), undo: !!localStorage.getItem('albumJoinUndo') }; });
  ok(r1.days === 'k1,k2,k3' && r1.wa === 'aso,aso,aso' && r1.undo, '합치기를 누르면 세 날이 한 여행으로(되돌리기 남김): ' + JSON.stringify(r1));
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r2 = await page.evaluate(() => (document.querySelector('.js-card') || {}).textContent || '');
  ok(/두 여행으로 나눌까요\?/.test(r2) && /봄 여행/.test(r2), '다음 카드는 나눌까요: ' + r2);
  await page.click('.js-card .js-bt .b'); await sleep(300);
  const r3 = await page.evaluate(() => ({ card: !!document.querySelector('.js-card'), sp: JSON.parse(localStorage.getItem('albums')).find(a => a.id === 'sp').days.length, sug: __T.jsSugs().length }));
  ok(!r3.card && r3.sp === 2 && r3.sug === 0, '그대로 두기는 안 바꾸고 다시 안 물어요: ' + JSON.stringify(r3));
  // 판 -465: 그대로 두기 한 뒤에도 그 여행을 열면 맨 위 한 줄로 다시 보이고, 거기서 나누기
  await page.goto(BASE + '?my=1&t=sp&full=1'); await sleep(900);
  const r4 = await page.evaluate(() => (document.querySelector('.js-line') || {}).textContent || '');
  ok(/중간에 \d+일이 비어 있어요/.test(r4) && /나누기/.test(r4), '그 여행을 열면 맨 위 한 줄로 다시: ' + r4);
  await page.click('.js-line .a'); await sleep(900);
  const r5 = await page.evaluate(() => JSON.parse(localStorage.getItem('albums')).filter(a => (a.days || []).includes('s1') || (a.days || []).includes('s2')).map(a => a.days.join(',')).sort().join(' | '));
  ok(r5 === 's1 | s2', '한 줄에서 나누기를 누르면 두 여행으로: ' + r5);
  await page.goto(BASE + '?my=1&t=k2'); await sleep(900);
  const r6 = await page.evaluate(() => !!document.querySelector('.js-line'));
  ok(!r6, '이미 합친 여행엔 한 줄이 없어야 해요');
  noErr(page, '나뉜 여행 카드');
});

// ─── 판 -463: 사진 넣기 창에 새 사진이 없을 때 (사용자 '+눌렀는데, 모두 이미 올라간 사진 만 보이네') ───
await test('사진 넣기 창 · 새 사진이 없으면 그렇다고 알리고 단추는 닫기 · 아무것도 안 바뀜 (판 -463)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const m = new Date(); m.setHours(0, 0, 0, 0); const t0 = m.getTime() - 2 * 864e5 + 9 * 3600e3, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:n1', [[32.88, 131.08, t0], [32.89, 131.09, t0 + 5 * 3600e3]]); set('trackName:n1', '아소 3일차');
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    const G = [t0 + 3600e3, t0 + 2 * 3600e3].map((ts, i) => ({ uri: 'n' + i, ts, name: 'n' + i + '.jpg', lat: 32.88, lng: 131.08 + i * .01 }));
    window.mdNativePhotos = { range: async (a, b) => ({ items: G.filter(x => x.ts >= a && x.ts <= b) }), blob: async () => jpg, between: async () => [] };
    for (const x of G) { const f = new File([jpg], x.name, { type: 'image/jpeg', lastModified: x.ts }); f.mdLL = [x.lat, x.lng]; await __T.photoAddFiles(['n1'], [f]); }
    const n0 = (await __T.photoList('n1')).length;
    await __T.tripPhotoPick(['n1']); await new Promise(z => setTimeout(z, 300));
    const hd = document.querySelector('.pp-hd').textContent, btn = document.querySelector('.pp-go button').textContent;
    document.querySelector('.pp-go button').click(); await new Promise(z => setTimeout(z, 200));
    const open = !!document.querySelector('.pp-sheet'), n1 = (await __T.photoList('n1')).length;
    delete window.mdNativePhotos; return { hd, btn, open, n0, n1 };
  });
  ok(/^새 사진이 없어요/.test(r.hd) && /2장이 모두 이미 들어 있어요/.test(r.hd) && /여행으로 합치기/.test(r.hd), '새 사진이 없다는 것과 까닭·할 일이 맨 위에: ' + r.hd);
  ok(r.btn === '닫기', '새 사진이 없으면 단추는 닫기(예전엔 2장 올리기): ' + r.btn);
  ok(!r.open && r.n0 === 2 && r.n1 === 2, '닫기는 창만 닫고 사진은 그대로: ' + JSON.stringify(r));
  noErr(page, '새 사진 없음');
});

await test('사진 줄 · 가운데 사진 저절로 고르기 · 지도가 따라감 · 누르면 바로 크게+작은 지도 (판 -444·-456·-531)', async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(async () => {
    const t0 = Date.now() - 864e5, tr = []; for (let k = 0; k < 40; k++) tr.push([37.58 + k * .0005, 126.96 + k * .0004, t0 + k * 60e3]);
    localStorage.setItem('track:pm1', JSON.stringify(tr)); localStorage.setItem('trackName:pm1', JSON.stringify('사진 줄'));
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    for (let i = 0; i < 12; i++) { const f = new File([jpg], 'p.jpg', { type: 'image/jpeg', lastModified: t0 + i * 3 * 60e3 }); f.mdLL = [37.58 + i * .0015, 126.96 + i * .0012]; await __T.photoAddFiles(['pm1'], [f]); }
  });
  await page.goto(BASE + '?my=1&t=pm1'); await sleep(1800);
  const r = await page.evaluate(async () => {
    const W = ms => new Promise(z => setTimeout(z, ms)), g = document.querySelector('.gallery'), L = [...g.querySelectorAll('img[data-pid]')];
    const mid = e => { const a = g.getBoundingClientRect(), b = e.getBoundingClientRect(); return Math.abs(b.left + b.width / 2 - (a.left + a.width / 2)); };
    const ord0 = L.map(e => e.dataset.pid).join(), first = g.querySelectorAll('.sel').length;
    const tgt = L[6]; g.scrollBy({ left: tgt.getBoundingClientRect().left - g.getBoundingClientRect().left - (g.clientWidth - tgt.getBoundingClientRect().width) / 2 }); await W(900);
    const centered = mid(tgt) < tgt.getBoundingClientRect().width, sel6 = tgt.classList.contains('sel'), big0 = !!document.querySelector('img[alt="찍은 사진"]');
    g.scrollBy({ left: tgt.getBoundingClientRect().width * 2.2 }); await W(700);
    const now = g.querySelector('.sel'), auto = now && now !== tgt && mid(now) < tgt.getBoundingClientRect().width;
    // 판 -456: 고른 사진 자리로 지도가 따라가요(지도 가운데 가까이에 파란 동그라미)
    const mp = document.querySelector('.vw-mapw .leaflet-container') || document.querySelector('.leaflet-container'), pin = document.querySelector('.ph-sel'), ma = mp.getBoundingClientRect(), pa = pin.getBoundingClientRect();
    const follow = Math.hypot(pa.left + pa.width / 2 - (ma.left + ma.width / 2), pa.top + pa.height / 2 - (ma.top + ma.height / 2)) < 30;
    now.click(); await W(600);
    return { first, centered, sel6, big0, auto, follow, mm: !!document.querySelector('.ph-mm.leaflet-container:not([style*="display: none"])'), big: !!document.querySelector('img[alt="찍은 사진"]'), same: [...g.querySelectorAll('img[data-pid]')].map(e => e.dataset.pid).join() === ord0, pin: document.querySelectorAll('.ph-sel').length };
  });
  ok(r.first === 1, '처음에 가운데 사진이 골라져 있어야 해요: ' + JSON.stringify(r));
  ok(r.centered && r.sel6 && !r.big0, '넘겨서 가운데 온 사진이 골라져야 해요(크게는 아님): ' + JSON.stringify(r));
  ok(r.auto && r.pin === 1, '넘기다 멈추면 가운데 사진이 골라져야 해요: ' + JSON.stringify(r));
  ok(r.follow, '넘기면 지도가 고른 사진 자리로 따라가야 해요(판 -456): ' + JSON.stringify(r));
  ok(r.big && r.same && r.mm, '사진을 누르면 바로 크게(오른쪽 위 작은 지도), 사진 차례는 그대로: ' + JSON.stringify(r));
  noErr(page, '사진 줄 가운데');
});
// ─── 판 -419: 고른 사진과 찍은 곳 빨간 테두리 ───
await test('쓰는 사람 불편 줄이기 · 새 판 창은 큰 변화 때만 · 안내 줄 하나씩 · 새로 고쳐도 보던 자리 (판 -531)', async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + '?my=1'); await sleep(500);
  const a = await page.evaluate(async () => { localStorage.setItem('uiSeen', JSON.stringify('2020.01.01-1')); localStorage.setItem('lastMode', JSON.stringify('walk'));
    __T.uiNewCheck(); await new Promise(z => setTimeout(z, 300)); return { pop: !!document.querySelector('.upd-card'), seen: JSON.parse(localStorage.getItem('uiSeen')) !== '2020.01.01-1' }; });
  { const big = /^const UI_BIG = '([^']*)';/m.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')); const has = !!(big && big[1]);   // 판 -633: 큰 변화(UI_BIG)가 있는 판이면 창이 떠야 맞아요
    ok(a.pop === has && a.seen, (has ? '큰 변화(UI_BIG)가 있으면 새 판 창이 떠야 해요: ' : '작은 고침(UI_BIG 비움)엔 새 판 창이 안 떠야 해요: ') + JSON.stringify(a)); }
  const b = await page.evaluate(async () => { const app = document.getElementById('app'); for (let i = 0; i < 3; i++) app.prepend(Object.assign(document.createElement('div'), { className: 'js-line', textContent: '줄' + i }));
    await new Promise(z => setTimeout(z, 200)); return [...app.querySelectorAll('.js-line')].filter(e => e.style.display !== 'none').length; });
  ok(b === 1, '맨 위 안내 줄은 한 번에 하나만: ' + b);
  await page.evaluate(async () => { const t0 = Date.now() - 864e5; for (let k = 0; k < 30; k++) localStorage.setItem('track:pg' + k, JSON.stringify([[37.5 + k * .01, 127, t0 - k * 864e5], [37.51 + k * .01, 127.01, t0 - k * 864e5 + 3600e3]])); });
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const y0 = await page.evaluate(async () => { scrollTo(0, 900); await new Promise(z => setTimeout(z, 600)); return scrollY; });
  await page.reload(); await page.waitForFunction(() => window.__T, null, { timeout: 15000 }).catch(() => {}); await sleep(2000);
  const y1 = await page.evaluate(() => scrollY);
  ok(y0 > 300 && Math.abs(y1 - y0) < 40, '새로 고쳐도 보던 자리: ' + JSON.stringify({ y0, y1 }));
  noErr(page, '불편 줄이기');
});
await test('기록 보기 · 사진 한 번 누르면 바로 크게(작은 지도에 찍은 곳), 지도에도 찍은 곳 (판 -419·-531)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(async () => {
    const t0 = Date.now() - 864e5, tr = []; for (let k = 0; k < 40; k++) tr.push([37.58 + k * .0005, 126.96 + k * .0004, t0 + k * 60e3]);
    localStorage.setItem('track:hs1', JSON.stringify(tr)); localStorage.setItem('trackName:hs1', JSON.stringify('인왕산'));
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    for (let i = 0; i < 8; i++) { const f = new File([jpg], 'p.jpg', { type: 'image/jpeg', lastModified: t0 + i * 5 * 60e3 }); f.mdLL = [37.58 + i * .0025, 126.96 + i * .002]; await __T.photoAddFiles(['hs1'], [f]); }
  });
  await page.goto(BASE + '?my=1&t=hs1'); await sleep(1500);
  const r = await page.evaluate(async () => {
    const g = document.querySelector('.gallery'), im = [...g.querySelectorAll('img[data-pid]')].find(e => !e.classList.contains('sel'));   // 판 -444: 처음엔 가운데 사진이 골라져 있어요
    im.click(); await new Promise(z => setTimeout(z, 600));
    const sel = g.querySelectorAll('.sel').length, pin = document.querySelectorAll('.ph-sel').length;
    const big = !!document.querySelector('img[alt="찍은 사진"]'), mm = !!document.querySelector('.ph-mm.leaflet-container:not([style*="display: none"])');
    document.querySelector('.ph-mm').click(); await new Promise(z => setTimeout(z, 400)); const wOpen = [...document.querySelectorAll('[aria-label="닫기"]')].length;
    history.back(); await new Promise(z => setTimeout(z, 500));
    const after = { photo: !!document.querySelector('img[alt="찍은 사진"]'), where: [...document.querySelectorAll('div')].some(d => /찍은 곳$/.test(d.textContent || '') && d.children.length === 0) };
    return { sel, pin, big, mm, wOpen, after, pos: getComputedStyle(document.querySelector('.vw-mapw')).position };
  });
  ok(r.sel === 1 && r.pin === 1, '누른 사진이 골라지고 지도에 찍은 곳: ' + JSON.stringify(r));
  ok(r.big && r.mm, '사진을 한 번 누르면 바로 크게, 작은 지도도(판 -531): ' + JSON.stringify(r));
  ok(r.after.photo && !r.after.where, '작은 지도로 연 큰 지도는 휴대폰 뒤로에 먼저 닫혀요(사진 보기는 남음): ' + JSON.stringify(r));
  ok(r.pos === 'sticky', '기록 화면 지도도 고정이어야 해요(판 -426): ' + JSON.stringify(r));
  noErr(page, '고른 사진 빨간 테두리');
});

// ─── 판 -422: 첫 화면 여행 카드 사진 = 여행 대표 사진 ───
await test('첫 화면 최근 이야기 여행 카드는 여행 대표 사진 (판 -422)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(async () => {
    const D = 864e5, t0 = Date.now() - 5 * D, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    ['z1', 'z2'].forEach((d, i) => { set('track:' + d, [[29.35 + i * .02, 110.43, t0 + i * D], [29.36 + i * .02, 110.44, t0 + i * D + 3600e3]]); set('walkAlbum:' + d, 'album_zc'); set('trackName:' + d, '장가계 ' + (i + 1) + '일차'); set('walkMode:' + d, 'trip'); });
    set('albums', [{ id: 'album_zc', name: '장가계', days: ['z1', 'z2'], last: Date.now() - D }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    for (const [d, k] of [['z1', 0], ['z1', 1], ['z2', 2]]) { const f = new File([jpg], 'p.jpg', { type: 'image/jpeg', lastModified: t0 + (d === 'z2' ? D : 0) + k * 60e3 + 60e3 }); f.mdLL = [29.35, 110.43]; await __T.photoAddFiles([d], [f]); }
    const ps1 = await __T.photoList('z1'); set('walkCover:album_zc', ps1[0].id); return ps1[0].id;
  });
  await page.goto(BASE); await sleep(2500);
  const bg = await page.evaluate(() => { const a = [...document.querySelectorAll('.c-st')].find(e => e.dataset.t === 'album_zc'); return a ? a.innerHTML.length : -1; });
  const got = await page.evaluate(async id => { const ps = await __T.photoList('z1'); const p = ps.find(q => q.id === id); const a = [...document.querySelectorAll('.c-st')].find(e => e.dataset.t === 'album_zc'); return !!(a && p && a.rec && a.rec.first && a.rec.first.id === id); }, r);
  ok(bg > 0 && got, '여행 카드 사진이 여행 대표 사진(walkCover:여행)이어야 해요(가장 최근 날 사진이 아니라)');
  noErr(page, '첫 화면 여행 카드 대표 사진');
});

// ─── 판 -423: 달력 기록 칸이 주소 글자로 찍히지 않음 ───
await test('내 MPD 달력 · 기록 칸이 주소 글자로 찍히지 않음 (판 -423)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(() => { const t0 = Date.now() - 3600e3; localStorage.setItem('track:walk_cal1', JSON.stringify([[37.5, 127, t0], [37.51, 127.01, t0 + 1800e3]])); localStorage.setItem('trackName:walk_cal1', JSON.stringify('달력 시험')); });
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => { const b = [...document.querySelectorAll('button,a,[role=tab]')].find(e => /달력/.test(e.textContent || '')); if (b) b.click(); await new Promise(z => setTimeout(z, 500)); return { tab: !!b, raw: /https?:\/\/[^\s]*\?my=1&t=walk_/.test(document.body.innerText) }; });
  ok(r.tab && !r.raw, '달력에 기록 주소 글자가 찍히면 안 돼요: ' + JSON.stringify(r));
  noErr(page, '달력 주소 글자');
});

// ─── 판 -425: 여행 결과 화면 사진 한 번 = 지도 표시, 두 번 = 크게 ───
await test('여행 결과 화면 · 사진 한 번 누르면 바로 크게(작은 지도) · 지도에 찍은 곳 · 지도 고정 (판 -425·-531)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => {
    const D = 864e5, t0 = Date.now() - 5 * D, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    ['k1', 'k2'].forEach((d, i) => { const tr = []; for (let j = 0; j < 30; j++) tr.push([29.35 + i * .05 + j * .001, 110.43 + j * .001, t0 + i * D + j * 120e3]); set('track:' + d, tr); set('walkAlbum:' + d, 'album_ts'); set('trackName:' + d, '장가계 ' + (i + 1) + '일차'); set('walkMode:' + d, 'trip'); });
    set('albums', [{ id: 'album_ts', name: '장가계', days: ['k1', 'k2'], last: Date.now() - D }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    for (let i = 0; i < 4; i++) { const d = i < 2 ? 'k1' : 'k2', f = new File([jpg], 'p.jpg', { type: 'image/jpeg', lastModified: t0 + (i < 2 ? 0 : D) + (i % 2) * 600e3 + 300e3 }); f.mdLL = [29.35 + (i < 2 ? 0 : .05) + (i % 2) * .005, 110.435]; await __T.photoAddFiles([d], [f]); }
  });
  await page.goto(BASE + '?my=1&t=album_ts&all=1'); await sleep(1800);
  const r = await page.evaluate(async () => {
    const img = document.querySelector('.ts-sc img'); if (!img) return { none: true };
    img.click(); await new Promise(z => setTimeout(z, 900));
    const pin = document.querySelectorAll('.ts-map .ph-sel').length, sv = !!document.querySelector('.ts-sv');
    const big = !!document.querySelector('img[alt="찍은 사진"]'), mm = !!document.querySelector('.ph-mm.leaflet-container:not([style*="display: none"])'), pos = getComputedStyle(document.querySelector('.ts-mapw')).position;
    return { pin, sv, big, mm, pos };
  });
  ok(r.big && r.mm && !r.sv, '사진을 한 번 누르면 바로 크게(작은 지도, 한 곳 화면 안 거침): ' + JSON.stringify(r));
  ok(r.pin === 1, '지도에도 찍은 곳 표시: ' + JSON.stringify(r));
  ok(r.pos !== 'sticky', '판 -605 여행 결과 사진 보기엔 위에 붙는 지도가 없어요(지도는 경로 보기에서): ' + JSON.stringify(r));
  noErr(page, '여행 결과 화면 사진 누르기');
});

// ─── 판 -429: 첫 화면 카드 한 번 고르기·한 번 더 열기 ───
await test('첫 화면 최근 이야기 카드 · 한 번 누르면 바로 열기 (판 -542, 예전 판 -429 두 번 누르기를 대신함)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(() => { const t0 = Date.now() - 864e5; localStorage.setItem('track:walk_st1', JSON.stringify([[37.5, 127, t0], [37.51, 127.01, t0 + 1800e3]])); localStorage.setItem('trackName:walk_st1', JSON.stringify('카드 시험')); });
  await page.goto(BASE); await sleep(2500);
  await Promise.all([page.waitForNavigation({ timeout: 5000 }).catch(() => {}), page.evaluate(() => document.querySelector('.c-st').click())]);
  ok(/[?&]t=walk_st1/.test(page.url()), '카드를 한 번 누르면 바로 열려야 해요: ' + page.url());
  noErr(page, '첫 화면 카드 누르기');
});

// ─── 판 -430: 같은 사진 겹침 ───
await test('같은 사진 겹침 · 한 시간 어긋난 같은 사진은 다시 안 넣고, 이미 겹친 건 하나로 (판 -430)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => {
    const t0 = Date.now() - 2 * 864e5, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('track:dp1', [[29.35, 110.43, t0], [29.36, 110.44, t0 + 6 * 3600e3]]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const c = cv.getContext('2d'); c.fillStyle = '#c33'; c.fillRect(0, 0, 64, 48);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    const mk = (ts) => { const f = new File([jpg], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [29.355, 110.435]; return f; };
    await __T.photoAddFiles(['dp1'], [mk(t0 + 3600e3)]);          // 예전 판이 1시간 이르게 넣은 것
    const r2 = await __T.photoAddFiles(['dp1'], [mk(t0 + 2 * 3600e3)]);   // 사진첩 시각(바른 것)으로 다시 고름
    const n1 = (await __T.photoList('dp1')).length;
    // 이미 겹친 경우(다른 판으로 둘 다 들어감) → 하나로
    const cv2 = document.createElement('canvas'); cv2.width = 64; cv2.height = 48; const c2 = cv2.getContext('2d'); c2.fillStyle = '#3c3'; c2.fillRect(0, 0, 64, 48);
    const j2 = await new Promise(z => cv2.toBlob(z, 'image/jpeg', .9));
    for (const ts of [t0 + 4 * 3600e3, t0 + 5 * 3600e3]) { const f = new File([j2], 'q.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [29.358, 110.438]; await __T.addPhotos('dp1', [f], null, true); }   // 예전 판처럼 겹침 확인 없이 둘 다
    const n2 = (await __T.photoList('dp1')).length, del = await __T.phDedupe(['dp1']), n3 = (await __T.photoList('dp1')).length;
    const far = __T.tsSame(t0, t0 + 3600e3, [29.35, 110.43], [37.5, 127]);
    return { dup: r2.dup, n1, n2, del, n3, far };
  });
  ok(r.dup === 1 && r.n1 === 1, '같은 자리에서 한 시간 어긋난 같은 사진은 다시 넣지 않아요: ' + JSON.stringify(r));
  ok(r.n2 === 3 && r.del >= 1 && r.n3 === 2, '이미 겹친 똑같은 사진은 하나로 정리해요: ' + JSON.stringify(r));
  ok(r.far === false, '먼 곳 사진은 한 시간 차이라도 같은 사진으로 보지 않아요: ' + JSON.stringify(r));
  noErr(page, '같은 사진 겹침');
});

// ─── 판 -431: 첫 화면 지도 핀 → 최근 이야기 카드 ───
await test('첫 화면 지도 사진 핀 한 번 = 바로 열기 (판 -542, 예전 판 -431을 대신함)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const t0 = Date.now() - 864e5;
    for (const [id, la] of [['walk_pa', 37.5], ['walk_pb', 37.6], ['walk_pc', 37.7]]) { localStorage.setItem('track:' + id, JSON.stringify([[la, 127, t0], [la + .01, 127.01, t0 + 1800e3]])); localStorage.setItem('trackName:' + id, JSON.stringify(id)); }
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48); const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    for (const [id, la] of [['walk_pa', 37.5], ['walk_pb', 37.6], ['walk_pc', 37.7]]) { const f = new File([jpg], 'p.jpg', { type: 'image/jpeg', lastModified: t0 + 600e3 }); f.mdLL = [la + .005, 127.005]; await __T.photoAddFiles([id], [f]); } });
  await page.goto(BASE); await sleep(3000);
  const r = await page.evaluate(async () => { const pins = [...document.querySelectorAll('.c-pin')].map(p => p.closest('.leaflet-marker-icon')).filter(Boolean); const tt = pins.map(p => p.title);
    const pin = pins.find(p => p.title === 'walk_pa'); if (!pin) return { none: tt }; setTimeout(() => pin.click(), 50); return { ok: 1 }; });
  await page.waitForNavigation({ timeout: 5000 }).catch(() => {});
  ok(r.ok && /[?&]t=walk_pa/.test(page.url()), '핀을 한 번 누르면 그 이야기가 바로 열려요: ' + JSON.stringify(r) + ' ' + page.url());
  noErr(page, '첫 화면 지도 핀 누르기');
});

// ─── 판 -432: 한자리 10분 넘게 찍은 사진은 들른 곳 카드로 ───
await test('여행 결과 화면 · 한자리에서 10분 넘게 찍은 사진은 들른 곳으로, 이동 중 사진만 이동 줄에 (판 -432)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 3 * 864e5, tr = [];
    for (let i = 0; i <= 300; i++) tr.push([29.10 + i * 0.0006, 110.47 + i * 0.0006, t0 + i * 60e3]);
    set('track:sc1', tr); set('walkSpots:sc1', [{ k: 'stay', n: 'A', lat: 29.10, lng: 110.47, ts: t0, te: t0 + 1800e3 }, { k: 'stay', n: 'B', lat: 29.28, lng: 110.65, ts: t0 + 300 * 60e3, te: t0 + 300 * 60e3 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['sc1'], [f]); };
    await add(t0 + 60 * 60e3, 29.14, 110.51, '#111'); await add(t0 + 75 * 60e3, 29.15, 110.52, '#222');   // 이동 중(자리 다름)
    for (let i = 0; i < 3; i++) await add(t0 + (120 + i * 8) * 60e3, 29.17, 110.54, '#3' + i + '3');           // 식당(한자리 16분)
    const d = __T.tsDayData('sc1', null, await __T.photoList('sc1'));
    return { sp: d.sp.length, food: (d.sp.find(s => /들른 곳/.test(s.n)) || {}).ph?.length || 0, leg: d.legs.reduce((a, l) => a + (l ? l.ph.length : 0), 0) };
  });
  ok(r.sp === 3 && r.food === 3 && r.leg === 2, '식당 사진 3장은 들른 곳 카드, 이동 중 2장만 이동 줄: ' + JSON.stringify(r));
  noErr(page, '사진으로 머문 곳');
});

// ─── 판 -687: 카드에서 뺀 사진이 그날 맨 끝 '길에서 찍은 사진'으로 가지 않게 (사용자 제주 3일차 '이 사진은 왜 여기 있는지 · 시간.장소 정리 연계성이 안 맞아') ───
//   실제 여행 하루의 오후 40분(사진 22장·길 35점)을 바다 위 가짜 자리·가짜 날짜로 옮긴 것: 예전엔 카드에서 뺀 사진(10·11)이 카드 시각과 같아 그날 맨 끝으로 갔음
await test('여행 결과 화면 · 카드에서 뺀 사진은 찍은 시각 자리 이동 줄에, 그날 맨 끝으로 안 감 (판 -687)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async D => { const t0 = new Date('2025-03-01T16:15:00+09:00').getTime(), id = 'jj657', S = 1000;
    localStorage.setItem('track:' + id, JSON.stringify(D.tr.map(q => q[3] == null ? [q[0], q[1], t0 + q[2] * S] : [q[0], q[1], t0 + q[2] * S, null, q[3]])));
    localStorage.setItem('walkMode:' + id, '"travel"');
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .8));
    for (const p of D.ph) await __T.photoPut({ id: 'j657_' + p[0], t: id, ts: t0 + p[1] * S, lat: p[2], lng: p[3], blob: jpg });
    const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id)));
    const seq = [...d.restB, ...d.sp.flatMap((s, i) => [...s.ph, ...((d.legs[i] && d.legs[i].ph) || [])]), ...d.rest];
    const legOf = n => d.legs.findIndex(l => l && l.ph.some(p => p.id === 'j657_' + n)), cardOf = n => d.sp.findIndex(s => s.ph.some(p => p.id === 'j657_' + n));
    return { n: seq.length, ids: new Set(seq.map(p => p.id)).size, back: seq.filter((p, i) => i && p.ts < seq[i - 1].ts - 60000).length, rest: d.rest.map(p => p.id), l10: legOf(10), l11: legOf(11), c12: cardOf(12) };
  }, {"ph":[[0,588,-19.996124,-139.244545],[1,671,-19.996082,-139.244644],[2,754,-19.996043,-139.244644],[3,764,-19.996043,-139.244652],[4,776,-19.996032,-139.244667],[5,895,-19.998702,-139.246162],[6,897,-19.998702,-139.246162],[7,909,-19.996093,-139.244331],[8,913,-19.996085,-139.244339],[9,981,-19.992854,-139.236732],[10,1509,-19.996655,-139.245062],[11,1515,-19.996682,-139.245174],[12,1566,-19.996917,-139.246132],[13,1614,-19.996982,-139.24614],[14,1654,-19.997108,-139.246132],[15,1855,-19.997157,-139.246254],[16,2211,-19.9962,-139.244484],[17,2274,-19.996192,-139.244469],[18,2285,-19.996204,-139.244469],[19,2344,-19.996227,-139.244453],[20,2348,-19.996227,-139.244461],[21,2375,-19.99628,-139.244415]],"tr":[[-19.995676,-139.244789,161,1],[-19.996124,-139.244545,588,null],[-19.996082,-139.244644,671,null],[-19.996139,-139.24437,895,null],[-19.99678,-139.244818,896,null],[-19.997421,-139.245266,896,null],[-19.998061,-139.245714,896,null],[-19.998702,-139.246162,897,null],[-19.99661,-139.244283,907,1],[-19.996093,-139.244331,909,null],[-19.995309,-139.240063,945,0],[-19.994893,-139.239692,950,0],[-19.994047,-139.239376,958,0],[-19.993505,-139.238397,967,0],[-19.992854,-139.236732,981,null],[-19.993505,-139.238397,1079,1],[-19.994047,-139.239376,1142,1],[-19.994893,-139.239692,1199,1],[-19.995309,-139.240063,1232,1],[-19.99623,-139.243331,1415,1],[-19.996917,-139.246132,1566,null],[-19.997108,-139.246132,1654,null],[-19.997157,-139.246254,1855,null],[-19.99661,-139.244283,2137,1],[-19.9962,-139.244484,2211,null],[-19.99628,-139.244415,2375,null],[-19.997698,-139.246561,2430,0],[-19.998505,-139.247924,2465,0],[-19.998625,-139.247912,2468,0],[-20.002314,-139.246529,2563,0],[-20.002905,-139.245795,2583,0],[-20.004493,-139.242895,2654,0],[-20.004687,-139.242719,2660,0],[-20.007499,-139.247437,2779,0],[-20.010766,-139.254669,2948,0]]});
  ok(r.n === 22 && r.ids === 22, '사진 22장이 한 번씩 다 보임: ' + JSON.stringify(r));
  ok(!r.rest.length, '그날 맨 끝 길에서 찍은 사진 줄로 간 사진 없음(예전엔 10·11): ' + JSON.stringify(r.rest));
  ok(r.l10 >= 0 && r.l10 === r.l11 && r.l10 === r.c12 - 1, '뺀 두 장은 바로 뒤 카드(12부터) 앞 이동 줄에: ' + JSON.stringify(r));
  ok(r.back === 0, '화면 차례가 찍은 시각을 거스르지 않음: ' + r.back);
  noErr(page, '카드에서 뺀 사진 자리');
});

// ─── 판 -577: 여행 결과 카드 나누기 (사용자 오사카 1일차 캡처 '이거봐봐. 문제 많아' — 거리·디저트·저녁이 '오후 6:39' 한 카드, 사진 없는 '오후 6:35' 줄) ───
await test('여행 결과 화면 · 시간·자리가 떨어진 사진은 다른 카드 · 사진·이름 없는 가운데 들른 곳 줄은 빼고 이동 줄 하나로 (판 -577)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-11T17:20:00+09:00').getTime(), id = 'osk577', tr = [];
    const P0 = [34.660, 135.500], P2 = [34.6687, 135.5013];
    for (let i = 0; i <= 80; i++) tr.push([P0[0] + (P2[0] - P0[0]) * i / 80, P0[1] + (P2[1] - P0[1]) * i / 80, t0 + i * M, 20]);
    set('track:' + id, tr); set('walkMode:' + id, 'travel');
    const at = m => tr[m]; set('walkSpots:' + id, [
      { k: 'stay', n: '17:30 들른 곳', lat: P0[0], lng: P0[1], ts: t0 + 10 * M, te: t0 + 20 * M },
      { k: 'stay', n: '18:05 들른 곳', lat: at(45)[0], lng: at(45)[1], ts: t0 + 45 * M, te: t0 + 50 * M },     // 사진 없음 = 예전 '오후 6:05' 한 줄
      { k: 'stay', n: '18:39 들른 곳', lat: P2[0], lng: P2[1], ts: t0 + 79 * M, te: t0 + 80 * M }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, la, ln) => { x.fillStyle = '#' + (n * 1234567 % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'o577_' + n, t: id, ts: t0 + m * M, lat: la, lng: ln, thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    await add(1, 15, P0[0], P0[1]);
    await add(2, 85, 34.6702, 135.5013); await add(3, 92, 34.6717, 135.5013);   // 18:45·18:52 거리
    await add(4, 135, 34.6660, 135.5030); await add(5, 137, 34.6660, 135.5031);   // 19:35 디저트 (기록 끝난 뒤)
    await add(6, 175, 34.6700, 135.5070); await add(7, 179, 34.6700, 135.5071);   // 20:15 저녁
    const d0 = __T.tsDayData(id, null, await __T.photoList(id)), d = __T.tsTidy(d0);
    const all = d.sp.flatMap(s => s.ph).concat(d.legs.flatMap(l => l ? l.ph : []), d.rest, d.restB).map(p => p.id).sort();
    return { before: d0.sp.map(s => s.ph.length), after: d.sp.map(s => s.ph.length), legs: d.legs.map(l => l ? l.k : null), all, dbg: d.sp.map(s => [s.n, Math.round((s.ts - t0) / M), s.ph.map(p => p.id.slice(5)).join('')]), lg: d.legs.map(l => l ? l.ph.map(p => p.id.slice(5)).join('') : '-') };
  });
  ok(Math.max(...r.before) <= 2, '판 -581부터 tsDayData 단계에서도 한 곳에 몰리지 않음(예전엔 [1,0,6]): ' + JSON.stringify(r.before));
  ok(r.dbg.some(c => c[2] === '45') && r.dbg.some(c => c[2] === '67') && !r.dbg.some(c => /[23]/.test(c[2]) && /[4-7]/.test(c[2])) && !r.dbg.some(c => /45|67/.test(c[2]) && c[2].length > 2) && (r.dbg.length >= 4 || r.lg.some(x => x === '23')), '거리·디저트·저녁이 따로(판 -583부터 머물기 뒤 150m 밖 거리 사진은 이동 줄)(판 -581부터 거리 사진은 카드 또는 이동 줄), 사진 없는 가운데 곳은 빠짐: ' + JSON.stringify(r));
  ok(r.legs.length === r.dbg.length - 1 && r.legs[0], '첫 곳 → 거리 이동 줄은 하나로 다시 셈: ' + JSON.stringify(r.legs));
  ok(r.all.length === 7, '사진은 하나도 안 빠짐: ' + JSON.stringify(r.all));
  // 점검자 1·3: 이름 붙인 곳에 오래 머물며 여기저기서 찍은 사진은 한 카드 · 가운데 곳을 빼도 비행 줄은 비행
  const r2 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-12T10:00:00+09:00').getTime();
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (id, n, m, la, ln) => { x.fillStyle = '#' + ((n * 7919 + 99) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: id + '_' + n, t: id, ts: t0 + m * M, lat: la, lng: ln, thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    const a = 'usj577', tr = []; for (let i = 0; i <= 300; i++) tr.push([34.6654 + 0.004 * Math.sin(i / 20), 135.4323 + 0.004 * Math.cos(i / 20), t0 + i * M, 5]);
    set('track:' + a, tr); set('walkMode:' + a, 'travel'); set('walkSpots:' + a, [{ k: 'star', n: '유니버설', lat: 34.6654, lng: 135.4323, ts: t0, te: t0 + 300 * M }]);
    for (let i = 0; i < 8; i++) { const q = tr[i * 35]; await add(a, i, i * 35, q[0], q[1]); }
    const da = __T.tsTidy(__T.tsDayData(a, null, await __T.photoList(a)));
    const f = 'fly577', T = [[37.4602, 126.4407, 0], [37.4603, 126.4408, 30], [37.4604, 126.4406, 60], [36.6, 127.5, 100], [34.4, 133.3, 150], [33.5859, 130.4508, 190], [33.586, 130.451, 200]];
    set('track:' + f, T.map(([la, ln, m]) => [la, ln, t0 + m * M])); set('walkMode:' + f, 'travel');
    set('walkSpots:' + f, [{ k: 'stay', n: '10:05 들른 곳', lat: 37.4602, lng: 126.4407, ts: t0 + 5 * M, te: t0 + 20 * M }, { k: 'stay', n: '10:40 들른 곳', lat: 37.4604, lng: 126.4406, ts: t0 + 40 * M, te: t0 + 60 * M }, { k: 'stay', n: '13:10 들른 곳', lat: 33.5859, lng: 130.4508, ts: t0 + 190 * M, te: t0 + 200 * M }]);
    await add(f, 1, 10, 37.4602, 126.4407); await add(f, 2, 195, 33.5859, 130.4508);
    const df = __T.tsTidy(__T.tsDayData(f, null, await __T.photoList(f)));
    return { usj: da.sp.map(s => [s.n, s.ph.length]), usjLegs: da.legs.length, fly: df.sp.map(s => s.ph.length), flyLeg: df.legs.map(l => l && l.k) };
  });
  ok(JSON.stringify(r2.usj) === '[["유니버설",8]]' && r2.usjLegs === 0, '이름 붙인 곳 5시간 사진은 한 카드: ' + JSON.stringify(r2));
  ok(JSON.stringify(r2.fly) === '[1,1]' && JSON.stringify(r2.flyLeg) === '["f"]', '사진 없는 가운데 곳을 빼도 비행 줄은 비행: ' + JSON.stringify(r2));
  // 판 -674 (사용자 충주 캠핑 '국수 사진이 분리가 돼 있네'): 사진으로 만든 날, 가게 안 위치 없는 사진(가까운 사진 자리 gs)과 나와서 찍은 사진은 한 카드
  const r3 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2023-12-17T13:20:00+09:00').getTime();
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (id, n, m, la, ln, gs) => { x.fillStyle = '#' + ((n * 4241 + 77) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: id + '_' + n, t: id, ts: t0 + m * M, lat: la, lng: ln, ...(gs ? { gs: 1 } : {}), thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    const id = 'noodle674', A = [36.8983, 127.9245], N = [36.9756, 127.9650], tr = [];
    for (let i = 0; i <= 115; i++) { const f = Math.max(0, Math.min(1, (i - 6) / 108)); tr.push([A[0] + (N[0] - A[0]) * f, A[1] + (N[1] - A[1]) * f, t0 + i * M]); }
    set('track:' + id, tr); set('walkMode:' + id, 'camp'); set('walkNote:' + id, '사진으로 거꾸로 만든 기록이에요');
    await add(id, 1, 4, A[0], A[1]); await add(id, 2, 5, A[0] + 0.0001, A[1]); await add(id, 3, 6, A[0], A[1] + 0.0001);
    await add(id, 4, 61, N[0], N[1], 1); await add(id, 5, 62, N[0], N[1], 1); await add(id, 6, 115, N[0], N[1]);
    const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id)));
    return d.sp.filter(s => (s.ph || []).length).map(s => s.ph.map(p => p.id.slice(-1)).join(''));
  });
  ok(r3.some(c => c === '456'), '사진으로 만든 날 같은 가게 안·밖 사진은 한 카드: ' + JSON.stringify(r3));
  // 판 -676 (사용자 데이트 기록 캡처 '이거는 왜 자리 잘못잡았어?'): 찍은 시각이 지워져 47일 뒤 저장 시각으로 들어간 사진 → 같은 장면 내 사진 옆으로 옮기자고 알림, 옛날 사진으로 짐작 안 함
  const r4 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-09-28T13:00:00+09:00').getTime(), late = t0 + 47 * 864e5;
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const draw = sc => { for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { x.fillStyle = `hsl(${(sc * 97 + i * 31 + j * 53) % 360},${40 + (i * 7 + sc * 13) % 50}%,${25 + (j * 11 + i * 5 + sc * 17) % 55}%)`; x.fillRect(i * 8, j * 8, 8, 8); } };
    const add = async (id, n, ts, sc, ll) => { draw(sc); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.95));
      await __T.photoPut({ id: id + '_' + n, t: id, ts, lat: ll ? ll[0] : null, lng: ll ? ll[1] : null, thumb: cv.toDataURL('image/jpeg', 0.95), blob: bl }); };
    const id = 'far676', A = [37.5376, 126.9443], B = [37.5813, 126.8886], tr = [];
    for (let i = 0; i <= 420; i++) { const f = i / 420; tr.push([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, t0 + i * M, 20]); }
    set('track:' + id, tr); set('walkMode:' + id, 'date');
    await add(id, 1, t0 + 33 * M, 1, A); await add(id, 2, t0 + 35 * M, 2, A); await add(id, 3, t0 + 400 * M, 3, B);
    for (let k = 0; k < 7; k++) await add(id, 10 + k, late + k * 10000, k % 2 ? 1 : 2, null);
    const far = __T.phFarOf([id], await __T.photoList(id)).map(p => p.id.split('_')[1]).sort();
    const L = await __T.tsFixFind([id]), old = (await __T.oldFind([id])).length;
    return { far, fix: L.map(o => [o.p.id.split('_')[1], Math.round((o.ts - t0) / M), o.far || 0, !!o.ll]).sort(), old };
  });
  ok(r4.far.length === 7 && r4.fix.length === 7 && r4.fix.every(f => f[2] === 1 && f[3] && (f[1] === 33 || f[1] === 35)), '찍은 시각을 모르는 사진은 같은 장면 내 사진 옆으로: ' + JSON.stringify(r4));
  ok(r4.old === 0, '찍은 시각을 모르는 사진은 옛날 사진으로 짐작 안 함: ' + JSON.stringify(r4));
  // 판 -676 빈틈 메우기(사용자 '경우의 수를 모두 따져보란 얘기야'): 다른 여행 사진 · 닮은 사진 없음 · 기록 날 안의 시각 모름 사진 · 동영상 · 파일 넣기
  const r5 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-08-02T10:00:00+09:00').getTime(), t1 = new Date('2026-09-20T10:00:00+09:00').getTime();
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const draw = sc => { for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { x.fillStyle = `hsl(${(sc * 97 + i * 31 + j * 53) % 360},${40 + (i * 7 + sc * 13) % 50}%,${25 + (j * 11 + i * 5 + sc * 17) % 55}%)`; x.fillRect(i * 8, j * 8, 8, 8); } };
    const add = async (id, n, ts, sc, o = {}) => { draw(sc); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.95));
      await __T.photoPut({ id: id + '_' + n, t: id, ts, lat: 37.5, lng: 127.0, thumb: cv.toDataURL('image/jpeg', 0.95), blob: bl, ...o }); };
    const mk = (id, ts0, nm) => { const tr = []; for (let i = 0; i <= 300; i++) tr.push([37.5 + i * 1e-4, 127.0, ts0 + i * M, 20]); set('track:' + id, tr); set('walkMode:' + id, 'date'); set('trackName:' + id, nm); };
    mk('gapA', t0, '강릉 나들이'); mk('gapB', t1, '서울 데이트');
    await add('gapA', 1, t0 + 60 * M, 11); await add('gapA', 2, t0 + 90 * M, 12);
    await add('gapB', 1, t1 + 30 * M, 21); await add('gapB', 2, t1 + 200 * M, 22);
    await add('gapB', 7, t1 + 40 * 864e5, 11);                   // 강릉 사진이 데이트에 시각 없이 들어감 → 다른 여행
    draw(0); x.fillStyle = '#ffe000'; for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) x.fillRect(i * 8, j * 8, 8, 8); else { x.fillStyle = '#101010'; x.fillRect(i * 8, j * 8, 8, 8); x.fillStyle = '#ffe000'; }
    { const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.95)); await __T.photoPut({ id: 'gapB_8', t: 'gapB', ts: t1 + 40 * 864e5 + 5, lat: 37.5, lng: 127.0, thumb: cv.toDataURL('image/jpeg', 0.95), blob: bl }); }   // 닮은 사진 없음
    await add('gapB', 9, t1 + 250 * M, 21, { nt: 1 });            // 기록 날 안이지만 시각 모름
    await add('gapB', 10, t1 + 40 * 864e5 + 9, 22, { v: 1, dur: 3 });   // 동영상
    await add('gapB', 11, t1 + 45 * M, 21, { nt: 1 });            // 시각 모름이지만 이미 같은 장면 옆(15분) → 안 물음
    const L = await __T.tsFixFind(['gapB']), g = id => L.find(o => o.p.id === 'gapB_' + id);
    const f = new File([await new Promise(z => { draw(3); cv.toBlob(z, 'image/jpeg', 0.9); })], 'KakaoTalk_1.jpg', { type: 'image/jpeg', lastModified: t1 + 100 * M });
    await __T.photoAddFiles(['gapB'], [f]); const nt = (await __T.photoList('gapB')).filter(p => !/_\d+$/.test(p.id)).map(p => p.nt || 0);
    return { other: g(7) && [g(7).to, g(7).other], nm: (L.nomatch || []).map(p => p.id), in9: g(9) && Math.round((g(9).ts - t1) / M), vid: g(10) && Math.round((g(10).ts - t1) / M), ok11: !g(11) && !(L.nomatch || []).some(p => p.id === 'gapB_11'), nt };
  });
  ok(r5.other && r5.other[0] === 'gapA' && r5.other[1] === '강릉 나들이', '다른 여행 사진은 그 여행으로: ' + JSON.stringify(r5));
  ok(r5.nm.includes('gapB_8') && r5.in9 === 30 && r5.vid === 200 && r5.ok11, '닮은 사진 없음은 따로 · 기록 날 안 시각 모름·동영상도 같은 장면 옆: ' + JSON.stringify(r5));
  ok(r5.nt.length === 1 && r5.nt[0] === 1, '파일로 넣은 사진에 찍은 시각이 없으면 시각 모름: ' + JSON.stringify(r5));
  // 판 -680 (사용자 '애초에 자리 배치하는 로직도 문제없게해. 옮길 일 없게'): 넣는 바로 그때 같은 장면 옆으로(여행을 열지 않아도)
  const r9 = await page.evaluate(async () => { const M = 6e4, t1 = new Date('2026-09-20T10:00:00+09:00').getTime(), cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const sc = 22; x.fillStyle = `hsl(${(sc * 97 + i * 31 + j * 53) % 360},${40 + (i * 7 + sc * 13) % 50}%,${25 + (j * 11 + i * 5 + sc * 17) % 55}%)`; x.fillRect(i * 8, j * 8, 8, 8); }
    const before = new Set((await __T.photoList('gapB')).map(p => p.id));
    const f = new File([await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.95))], 'KakaoTalk_2.jpg', { type: 'image/jpeg', lastModified: t1 + 47 * 864e5 });
    await __T.photoAddFiles(['gapB'], [f]); await new Promise(z => setTimeout(z, 7000));
    const p = (await __T.photoList('gapB')).find(q => !before.has(q.id)); return p ? { at: Math.round((p.ts - t1) / M), tq: p.tq || '' } : null; });
  ok(r9 && r9.at === 200 && r9.tq === 'rcv-scene', '시각 모름 사진은 넣자마자 같은 장면 옆으로: ' + JSON.stringify(r9));
  // 판 -679 (사용자 '그대로인데?' · '옮길 일 없게하는것도 너의 목표야' · '옮기기 기능은 있어야해'): 열면 묻지 않고 같은 장면 옆으로 옮기고 맨 위 '되돌리기', 되돌리면 다시 안 옮김
  await page.goto(BASE + '?my=1&t=far676&all=1'); await page.waitForFunction(() => window.__T, null, { timeout: 30000 }).catch(() => {}); await sleep(7000);
  const late6 = new Date('2026-10-01').getTime();
  const r6 = await page.evaluate(async (late) => { const ids = [...document.querySelectorAll('[data-pid]')].map(e => e.getAttribute('data-pid')).filter((v, i, A) => A.indexOf(v) === i);
    const p10 = (await __T.photoList('far676')).find(p => p.id === 'far676_10'); const line = [...document.querySelectorAll('.js-line')].map(e => e.textContent).join('|');
    return { i10: ids.indexOf('far676_10'), i3: ids.indexOf('far676_3'), moved: !!p10 && p10.ts < late, line }; }, late6);
  ok(r6.i10 >= 0 && r6.i3 >= 0 && r6.i10 < r6.i3 && r6.moved && /같은 장면 옆으로 옮겼어요/.test(r6.line), '시각 모름 사진은 열면 저절로 같은 장면 옆 + 되돌리기 줄: ' + JSON.stringify(r6).slice(0, 400));
  const r7 = await page.evaluate(async (late) => { await __T.farUndo('far676'); const p10 = (await __T.photoList('far676')).find(p => p.id === 'far676_10'); return { back: !!p10 && p10.ts > late, no: (JSON.parse(localStorage.getItem('farNo') || '[]')).includes('far676_10') }; }, late6);
  await page.goto(BASE + '?my=1&t=far676&all=1'); await page.waitForFunction(() => window.__T, null, { timeout: 30000 }).catch(() => {}); await sleep(6000);
  const r8 = await page.evaluate(async (late) => (await __T.photoList('far676')).find(p => p.id === 'far676_10').ts > late, late6);
  ok(r7.back && r7.no && r8, '되돌리면 제자리로, 다시 열어도 안 옮김: ' + JSON.stringify({ r7, r8 }));
  noErr(page, '여행 결과 카드 나누기');
});

// ─── 판 -434: 사진첩에서 지난 여행 찾기 — 집 밖 여러 날을 추천 · 기록 있는 날은 빼고 · ✕는 다시 안 보임 · 권한 안 물음 ───
// 판 -439 (사용자 서귀포 여행 '하루 여행이 아닌데 하루로 됐네'): 위치 없는 사진만 있는 앞뒤 날도 여행 날로, 그날 기록도 빠지지 않게
await test('찾은 여행: 위치 없는 날도 여행 날로', async page => {
  await page.route(u => u.hostname === 'nominatim.openstreetmap.org', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ address: { country: '대한민국', city: '서귀포시' } }) }));
  await page.addInitScript(() => {
    const D = 864e5, now = Date.now(), day = n => { const d = new Date(now - n * D); d.setHours(12, 0, 0, 0); return +d; }, ts = [], geo = [];
    for (let n = 2; n < 300; n += 3) { if (n >= 148 && n <= 154) continue; for (let i = 0; i < 4; i++) ts.push(day(n) + i * 60000); geo.push([day(n), 37.40, 127.10]); }
    for (let n = 150; n <= 152; n++) for (let i = 0; i < 25; i++) { ts.push(day(n) + i * 600000); if (n === 151 && i % 5 === 0) geo.push([day(n) + i * 600000, 33.25, 126.42]); }   // 가운데 날만 위치
    window.mdNativePhotos = { scan: async (f, t) => ({ perm: true, ts: ts.filter(x => x >= f && x <= t), geo: geo.filter(g => g[0] >= f && g[0] <= t) }), between: async () => [], blob: async () => new Blob(), range: async () => ({ items: [] }) };
  });
  await page.goto(BASE + '?my=1'); await page.evaluate(() => { const t0 = Date.now() - 30 * 864e5; localStorage.setItem('track:walk_home1', JSON.stringify([[37.4, 127.1, t0, 0], [37.41, 127.11, t0 + 3600000, 0]])); localStorage.setItem('walkMode:walk_home1', JSON.stringify('walk')); localStorage.setItem('myView', JSON.stringify('trip')); });
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const tabBtn = await page.$('button:has-text("여행")'); if (tabBtn) { await tabBtn.click(); await sleep(2500); }
  await page.click('button.ml-link:has-text("지난 사진에서 여행 찾기")'); await sleep(1200);   // 판 -458 찾은 여행은 이 창 안에
  const cards = await page.evaluate(() => [...document.querySelectorAll('.sheet .n-rc')].map(e => e.textContent));
  ok(cards.some(c => /2박 3일/.test(c) && /사진 75장/.test(c)), '앞뒤 위치 없는 날까지 3일이어야 해요: ' + cards.join(' | '));
  const r = await page.evaluate(async () => {
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const f = new File([await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.8))], 'x.jpg', { type: 'image/jpeg' });
    const P = (n, d, h, lat, lng) => ({ name: n, wall: [2024, 8, d, h, 0, 0], off: '+09:00', lat, lng, f });
    return await __T.ptMake([P('s1.jpg', 2, 10, null, null), P('s2.jpg', 2, 15, null, null), P('s3.jpg', 3, 22, 33.25, 126.42), P('s4.jpg', 4, 9, null, null)], '서귀포 시험', null);
  });
  ok(!r.err && r.n === 3 && r.days === 3 && r.ph === 4 && r.guess === 2, '위치 없는 날도 기록으로(3일, 사진 4장): ' + JSON.stringify(r));
  // 이미 하루로 만든 여행(예전 판)은 앱을 켤 때 빠진 앞뒤 날을 채워요
  const fx = await page.evaluate(async () => {
    const D = 864e5, now = Date.now(), day = n => { const d = new Date(now - n * D); d.setHours(12, 0, 0, 0); return +d; }, k = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const jb = await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.8));
    const items = []; for (const n of [152, 151, 150]) for (let i = 0; i < 3; i++) items.push({ name: `q${n}_${i}.jpg`, uri: `u${n}_${i}`, ts: day(n) + i * 3600e3, lat: n === 151 ? 33.25 : 0, lng: n === 151 ? 126.42 : 0 });
    window.mdNativePhotos.range = async () => ({ items }); window.mdNativePhotos.blob = async () => jb;
    const r0 = await __T.ptMake(items.filter(x => x.lat).map(x => ({ ...x })), '서귀포시 여행', null);
    const al0 = JSON.parse(localStorage.getItem('albums')).find(a => a.id === r0.al); delete al0.ptv;
    localStorage.setItem('albums', JSON.stringify([al0, ...JSON.parse(localStorage.getItem('albums')).filter(a => a.id !== r0.al)]));
    localStorage.setItem('tripSugGone', JSON.stringify([k(day(151)) + '~' + k(day(151))]));
    await __T.ptFixDays();
    const al = JSON.parse(localStorage.getItem('albums')).find(a => a.id === r0.al);
    return { d0: al0.days.length, d: al.days.length, ptv: al.ptv };
  });
  ok(fx.d0 === 1 && fx.d === 3 && fx.ptv === 2, '예전에 하루로 만든 여행이 3일로 채워져야 해요: ' + JSON.stringify(fx));
});
// 판 -440 (사용자 '사진 넣는 중 2/48' 뒤 창이 사라짐 · '끝났는데..'): 만들다 화면이 끊기면 다시 켤 때 이어서 끝까지
await test('찾은 여행 만들기: 끊기면 이어서', async page => {
  await page.route(u => u.hostname === 'nominatim.openstreetmap.org', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.addInitScript(() => {
    const D = 864e5, d = new Date(Date.now() - 20 * D); d.setHours(10, 0, 0, 0); const t0 = +d;
    const items = []; for (let i = 0; i < 6; i++) items.push({ name: `j${i}.jpg`, uri: 'u' + i, ts: t0 + i * 3600e3 + (i > 2 ? D : 0), lat: 36.9 + i * 0.001, lng: 126.6 });
    window.mdNativePhotos = { scan: async () => ({ perm: true, ts: [], geo: [] }), between: async () => [],
      range: async () => ({ items }), blob: async () => { const c = document.createElement('canvas'); c.width = 40; c.height = 30; return await new Promise(z => c.toBlob(z, 'image/jpeg', 0.8)); } };
    const k = t => { const x = new Date(t); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    if (!sessionStorage.getItem('jobSet')) { sessionStorage.setItem('jobSet', 1); localStorage.setItem('ptJob', JSON.stringify({ s: { key: k(t0) + '~' + k(t0 + D), a: k(t0), b: k(t0 + D), lat: 36.9, lng: 126.6, ts: t0, days: 2, ph: 6 }, nm: '당진시', at: Date.now(), n: 1 })); }
  });
  await page.goto(BASE + '?my=1'); await sleep(14000);
  const r = await page.evaluate(() => ({ job: localStorage.getItem('ptJob'), al: (JSON.parse(localStorage.getItem('albums') || '[]')).filter(a => a.name === '당진시 여행').map(a => a.days.length), url: location.search }));
  ok(r.al.length === 1 && r.al[0] === 2 && (r.job == null || r.job === 'null'), '끊긴 만들기를 이어서 이틀 여행으로 끝내야 해요: ' + JSON.stringify(r));
});
// 판 -647 (사용자 '충주 여행이 깜빡이고 있다 · 사진도 덜 찾아진 것 같아'): 만들다 끊긴 뒤 그날 기록·여행 묶음이 이미 있으면
//   이어 하기가 '있는 여행 열기'로 빠져 ptJob을 안 지워서 켤 때마다 그 여행을 다시 열었음(2~3초마다 깜빡) · 사진은 끊긴 데서 멈춤
await test('찾은 여행 만들기: 끊긴 뒤 여행이 이미 있어도 다시 열기를 되풀이하지 않고 끝까지 모음 (판 -647)', async page => {
  await page.route(u => u.hostname === 'nominatim.openstreetmap.org', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.addInitScript(() => {
    const t0 = Date.UTC(2023, 11, 16, 0), items = []; for (let i = 0; i < 40; i++) items.push({ name: `c${i}.jpg`, uri: 'u' + i, ts: t0 + i * 600e3, lat: 36.97 + i * 0.0005, lng: 127.93 });
    const jpg = () => { const c = document.createElement('canvas'); c.width = 40; c.height = 30; return new Promise(z => c.toBlob(z, 'image/jpeg', 0.8)); };
    window.mdNativePhotos = { scan: async () => ({ perm: true, ts: [], geo: [] }), between: async () => [], range: async () => ({ items }), small: jpg, blob: jpg };
    window.__items = items; sessionStorage.setItem('__loads', String(+(sessionStorage.getItem('__loads') || 0) + 1));
  });
  await page.goto(BASE + '?my=1'); await sleep(800);
  // 끊긴 상태 만들기: 앞 10장만 넣고 멈춘 여행(그날 기록 + 여행 묶음) + 남은 일(ptJob)
  const st = await page.evaluate(async () => {
    const s = { key: '2023-12-16~2023-12-16', a: '2023-12-16', b: '2023-12-16', lat: 36.97, lng: 127.93, ts: Date.UTC(2023, 11, 16, 0), days: 1, ph: 40 };
    const r = await __T.ptMake(window.__items.slice(0, 10).map(x => ({ ...x })), '충주 여행', ['2023-12-16', '2023-12-16'], () => {});
    localStorage.setItem('ptJob', JSON.stringify({ s, nm: '충주', at: Date.now() - 600e3, n: 1 }));
    // 다시 켤 때 albumHeal이 되살린 묶음처럼(출처·이름이 다름) · 앞 사진 하나엔 별표
    const A = JSON.parse(localStorage.getItem('albums')); A.forEach(a => { if (a.id === r.al) { a.src = 'heal'; a.name = '충주시 나들이'; } }); localStorage.setItem('albums', JSON.stringify(A));
    const p0 = (await __T.photoList(JSON.parse(localStorage.getItem('albums')).find(a => a.id === r.al).days[0]))[0]; await __T.phStarSet(p0.id, 1);
    return { al: r.al, ph: r.ph, star: p0.id };
  });
  ok(st.ph === 10, '시험 준비: 10장 넣고 끊긴 여행: ' + JSON.stringify(st));
  await page.evaluate(() => sessionStorage.setItem('__loads', '0'));
  await page.goto(BASE + '?my=1'); await sleep(16000);
  const r = await page.evaluate(async st => { const a = JSON.parse(localStorage.getItem('albums') || '[]').find(x => x.id === st.al); let ph = 0, star = 0; if (a) for (const t of a.days) for (const p of await __T.photoList(t)) { ph++; if (p.id === st.star && p.star) star = 1; }
    return { job: localStorage.getItem('ptJob'), loads: +sessionStorage.getItem('__loads'), ph, star, days: a && a.days.length, albums: JSON.parse(localStorage.getItem('albums') || '[]').length, url: location.search }; }, st);
  ok(r.job == null || r.job === 'null', '끝나면 남은 일(ptJob)을 지워야 해요: ' + JSON.stringify(r));
  ok(r.ph === 40 && r.days === 1, '끊긴 데서 이어 40장을 다 모아야 해요: ' + JSON.stringify(r));
  ok(r.loads <= 3, '그 여행을 되풀이해서 다시 열면 안 돼요(깜빡임): 화면 열림 ' + r.loads + '번');
  ok(r.albums === 1 && r.star === 1, '이름이 달라도 그 여행 하나에 이어 붙이고, 이미 넣은 사진의 별표는 그대로: ' + JSON.stringify(r));
  // 이어 하기가 계속 끊겨도(어느 길로 빠져도) 네 번째에서 그만
  const z = await page.evaluate(() => { localStorage.setItem('tripSugGone', JSON.stringify(['x~x'])); localStorage.setItem('ptJob', JSON.stringify({ s: { key: 'x~x', a: '2023-01-01', b: '2023-01-01' }, nm: '', at: Date.now(), n: 8 })); __T.ptJobResume(); return [localStorage.getItem('ptJob'), localStorage.getItem('tripSugGone')]; });
  ok((z[0] == null || z[0] === 'null') && !/x~x/.test(z[1]), '여덟 번 끊기면 그만 · 숨겼던 카드는 되살림: ' + JSON.stringify(z));
  noErr(page, '끊긴 여행 이어 모으기');
});
// 판 -647 (사용자 '사진 찾는 중에 내가 휴대폰을 끄거나 아니면 다른 앱을 열거나 뭐 이럴 수 있잖아'): 모으는 도중 끊기는 경우마다
//   ① 화면 꺼짐·다른 앱 갔다 오기(화면은 살아 있음) ② 앱이 닫혔다 다시 켜짐·휴대폰 다시 켜기(화면을 처음부터 다시 엶) ③ 여러 번 끊김 — 날짜로 고르는 '지난 날 기록하기'도
async function ptLib(page, n = 60) {
  await page.route(u => u.hostname === 'nominatim.openstreetmap.org', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.addInitScript(n => {
    const t0 = Date.UTC(2023, 11, 16, 0), items = []; for (let i = 0; i < n; i++) items.push(i % 4 === 3 ? { name: `k${i}.jpg`, uri: 'u' + i, ts: t0 + i * 300e3 } : { name: `k${i}.jpg`, uri: 'u' + i, ts: t0 + i * 300e3, lat: 36.97 + i * 0.0004, lng: 127.93 });   // 넷 중 하나는 위치 없음(앱은 칸을 안 줌)
    const jpg = () => new Promise(z => setTimeout(() => { const c = document.createElement('canvas'); c.width = 40; c.height = 30; c.toBlob(z, 'image/jpeg', 0.8); }, 40));   // 한 장에 조금씩 걸리게
    window.mdNativePhotos = { scan: async () => ({ perm: true, ts: [], geo: [] }), between: async () => [], range: async () => ({ items: items.map(x => ({ ...x })) }), small: jpg, blob: jpg };
    sessionStorage.setItem('__loads', String(+(sessionStorage.getItem('__loads') || 0) + 1));
  }, n);
}
async function ptStart(page) {   // 지난 날 기록하기 → 2023-12-16 하루 → 만들기
  await page.goto(BASE + '?my=1'); await sleep(600);
  await page.evaluate(() => __T.ptOpen()); await sleep(200);
  await page.fill('#pt-n', '충주 나들이'); await page.fill('#pt-f', '2023-12-16'); await page.fill('#pt-t', '2023-12-16');
  await page.click('button:has-text("이 기간 사진으로 만들기")');
}
async function ptDone(page) { return await page.evaluate(async () => { const a = JSON.parse(localStorage.getItem('albums') || '[]').filter(x => x.name === '충주 나들이'); let ph = 0; for (const x of a) for (const t of x.days) ph += (await __T.photoList(t)).length;
  return { albums: a.length, ph, job: localStorage.getItem('ptJob'), loads: +sessionStorage.getItem('__loads'), url: location.search }; }); }
const ptWait = async (page, re) => page.waitForFunction(re => new RegExp(re).test((document.querySelector('[role="status"]') || {}).textContent || ''), re, { timeout: 30000 });
await test('지난 날 사진 모으기: 화면 꺼짐·다른 앱 갔다 와도 그대로 끝까지 (판 -647)', async page => {
  await ptLib(page); await ptStart(page); await ptWait(page, '사진 넣는 중 1\\d/');
  // 화면 꺼짐 / 다른 앱으로: 화면이 숨겨졌다가(30분 넘게 나가 있던 것처럼) 돌아옴
  await page.evaluate(() => { const set = v => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: v ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); };
    set(true); window.__now0 = Date.now; const d = 40 * 60000; Date.now = () => window.__now0() + d; setTimeout(() => set(false), 1500); });
  await sleep(16000);
  const r = await ptDone(page);
  ok(r.albums === 1 && r.ph === 60 && (r.job == null || r.job === 'null'), '화면이 숨겨졌다 돌아와도 60장 다 · 남은 일 지움: ' + JSON.stringify(r));
  ok(r.loads <= 2, '되풀이해서 다시 열면 안 돼요: ' + r.loads);
  noErr(page, '화면 꺼짐');
});
await test('지난 날 사진 모으기: 앱이 닫혔다 다시 켜지면(휴대폰 다시 켜기도) 끊긴 곳부터 이어서 (판 -647)', async page => {
  await ptLib(page); await ptStart(page); await ptWait(page, '사진 넣는 중 2\\d/');
  const j = await page.evaluate(() => localStorage.getItem('ptJob'));
  ok(/"rg":1/.test(j || ''), '날짜로 모으는 일도 적어 둬요: ' + j);
  await page.reload(); await sleep(22000);
  const r = await ptDone(page);
  ok(r.albums === 1 && r.ph === 60 && (r.job == null || r.job === 'null'), '다시 켜면 이어서 60장 다 · 여행 하나: ' + JSON.stringify(r));
  ok(r.loads <= 3, '되풀이해서 다시 열면 안 돼요: ' + r.loads);
  noErr(page, '다시 켜기');
});
await test('지난 날 사진 모으기: 여러 번 끊겨도 넣은 데서 앞으로 나아가 끝까지 (판 -647)', async page => {
  await ptLib(page, 80); await ptStart(page);
  for (let k = 0; k < 4; k++) { await sleep(k ? 9500 : 2500); await page.reload(); }   // 넉 번 끊김(이어 하는 도중에도)
  await sleep(26000);
  const r = await ptDone(page);
  ok(r.albums === 1 && r.ph === 80 && (r.job == null || r.job === 'null'), '네 번 끊겨도 80장 다 · 여행 하나: ' + JSON.stringify(r));
  noErr(page, '여러 번 끊김');
});
await test('저장 칸 아끼기: 길 찾기 길은 가볍게 · 90% 넘으면 켤 때 미리 비움 (판 -443)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(() => {
    const P = []; for (let i = 0; i <= 400; i++) P.push([36.35 + i * 0.0001, 127.38 + (i > 200 ? (i - 200) * 0.0001 : 0)]);   // 곧은 길 두 토막(점 401개, 약 11m마다)
    const S = __T.ptSimplify(P, 8);
    localStorage.setItem('planRt', JSON.stringify({ a: 'x'.repeat(400000) }));
    let k = 0; try { for (;; k++) { const used = Object.keys(localStorage).reduce((n, q) => n + q.length + localStorage.getItem(q).length, 0); if (used > 4650000) break; localStorage.setItem('zz' + k, 'y'.repeat(Math.min(200000, 4650000 - used))); } } catch {}
    __T.lsRoom(); const gone = localStorage.getItem('planRt') == null;
    for (let i = 0; i <= k; i++) localStorage.removeItem('zz' + i);
    return { n: S.length, gone, log: JSON.parse(localStorage.getItem('errLog') || '[]').some(e => /미리 비움/.test(e.m)) };
  });
  ok(r.n <= 4, '곧은 길은 꺾이는 점만 남아야 해요: ' + r.n);
  ok(r.gone && r.log, '90% 넘으면 다시 만들 수 있는 길 기억(planRt)부터 비워야 해요: ' + JSON.stringify(r));
});
await test('사진으로 만든 여행: 걷는 빠르기보다 빨리 간 곳은 차 (판 -442)', async page => {
  const hits = [];
  await page.route(u => u.hostname === 'routing.openstreetmap.de', r => { const u = r.request().url(), kind = /routed-car/.test(u) ? 'car' : 'foot'; hits.push(kind);
    const m = u.match(/(-?[\d.]+),(-?[\d.]+);(-?[\d.]+),(-?[\d.]+)/), a = [+m[1], +m[2]], b = [+m[3], +m[4]], mid = [(a[0] + b[0]) / 2 + 0.001, (a[1] + b[1]) / 2];
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ routes: [{ distance: 1, geometry: { coordinates: [a, mid, b] } }], waypoints: [{ distance: 5 }, { distance: 5 }] }) }); });
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(async () => {
    const t0 = Date.parse('2026-11-01T01:00:00Z');
    const car = await __T.ptRoute({ lat: 36.35, lng: 127.38, ts: t0 }, { lat: 36.30, lng: 127.38, ts: t0 + 15 * 60000 }, {});      // 5.5km 15분 → 차
    const walk = await __T.ptRoute({ lat: 36.35, lng: 127.38, ts: t0 }, { lat: 36.343, lng: 127.38, ts: t0 + 15 * 60000 }, {});    // 780m 15분 → 걷기
    // 예전에 만든 여행(걷는 길 점 흔들림 1·고도 없음)도 화면에서 차로
    const tr = [[36.35, 127.38, t0]]; for (let k = 1; k < 50; k++) tr.push([+(36.35 - k * 0.001).toFixed(6), 127.38, t0 + k * 18000, null, 1]); tr.push([36.30, 127.38, t0 + 900000]);
    const tr2 = [[36.35, 127.38, t0]]; for (let k = 1; k < 7; k++) tr2.push([+(36.35 - k * 0.001).toFixed(6), 127.38, t0 + k * 120000, null, 1]); tr2.push([36.343, 127.38, t0 + 900000]);
    return { car: !!car, walk: !!walk, m1: __T.trackModesCalc(tr), m2: __T.trackModesCalc(tr2) };
  });
  ok(r.car && r.walk, '길 찾기: ' + JSON.stringify(r));
  ok(hits[0] === 'car' && hits[1] === 'foot', '5.5km를 15분에 간 사진 사이는 걷는 길을 찾지 말고 찻길로: ' + hits.join(','));
  ok(/^wc+$/.test(r.m1.slice(0, -1) + 'c') && r.m1.slice(1).replace(/c/g, '') === '', '예전에 만든 차 구간이 차로 보여야 해요: ' + r.m1);
  ok(!/c/.test(r.m2), '걸은 곳은 걷기 그대로: ' + r.m2);
});
await test('저장 칸이 가득 차도 기록은 저장 · 사진첩 훑은 결과 줄이기 · 오류 기록은 메모리로 (판 -441b)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const D = 864e5, t0 = Date.now() - 400 * D, geo = [];
    for (let i = 0; i < 30000; i++) geo.push([t0 + i * 1800e3 / 2, 37.4 + (i % 7) * 0.0003, 127.1]);   // 30분마다 → 수만 개(집 근처)
    localStorage.setItem('tripScan', JSON.stringify({ to: Date.now(), at: Date.now(), geo, n: {} })); localStorage.setItem('famNames', JSON.stringify({ a: 'x'.repeat(300000) }));
    const big0 = localStorage.getItem('tripScan').length;
    let k = 0; try { for (;; k++) localStorage.setItem('zfill' + k, 'y'.repeat(200000)); } catch {}   // 가득 채움
    try { for (let j = 0; ; j++) localStorage.setItem('zfine' + j, 'y'.repeat(2000)); } catch {}
    const ok = __T.ls.set('walkPlaces:walk_full', { start: 'x'.repeat(8000) });   // 판 -461: 길(track:)은 이제 큰 저장소라 작은 칸 기록 자료로 시험
    const saved = !!localStorage.getItem('walkPlaces:walk_full'), fam = localStorage.getItem('famNames') == null;
    const trOk = __T.ls.set('track:walk_full', Array.from({ length: 400 }, (_, i) => [37.5 + i * 1e-4, 127 + i * 1e-4, Date.now() + i * 1000])) && !!localStorage.getItem('track:walk_full');
    window.mpdErr('시험 오류 한 줄');
    const thin = __T.tripGeoThin(geo).length, use = __T.lsUse();
    for (let i = 0; i <= k; i++) localStorage.removeItem('zfill' + i); for (let j = 0; j < 5000; j++) localStorage.removeItem('zfine' + j);
    localStorage.removeItem('walkPlaces:walk_full'); localStorage.removeItem('track:walk_full');
    return { ok, saved, fam, trOk, big0, thin, use, mem: (window.__errMem || []).length + JSON.parse(localStorage.getItem('errLog') || '[]').filter(e => /시험 오류/.test(e.m)).length };
  });
  ok(r.ok && r.saved && r.fam && r.trOk, '가득 찼을 때 캐시를 비우고 기록을 저장해야 해요: ' + JSON.stringify(r));
  ok(r.thin < 1000, '사진첩 위치를 날마다 몇 곳만 남겨야 해요: ' + r.thin);
  ok(r.mem >= 1, '가득 차도 오류 기록은 남아야 해요');
  ok(/전체 \d+k/.test(r.use), '저장 칸 쓰임 글: ' + r.use);
  await page.evaluate(() => { const D = 864e5, t0 = Date.now() - 400 * D, geo = []; for (let i = 0; i < 20000; i++) geo.push([t0 + i * 900e3, 37.4, 127.1]); localStorage.setItem('tripScan', JSON.stringify({ to: Date.now(), at: Date.now(), geo, n: {} })); });
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const after = await page.evaluate(() => ({ n: JSON.parse(localStorage.getItem('tripScan')).geo.length, log: JSON.parse(localStorage.getItem('errLog') || '[]').some(e => /훑은 결과 줄임/.test(e.m)) }));
  ok(after.n < 1000 && after.log, '켤 때 사진첩 훑은 결과를 줄여야 해요: ' + JSON.stringify(after));
});
await test('찾은 여행 만들기: 새 앱은 원본을 안 받고 휴대폰이 줄인 사진으로 (판 -441)', async page => {
  await page.route(u => u.hostname === 'nominatim.openstreetmap.org', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.addInitScript(() => {
    const D = 864e5, d = new Date(Date.now() - 30 * D); d.setHours(10, 0, 0, 0); const t0 = +d;
    const items = []; for (let i = 0; i < 8; i++) items.push({ name: `h${i}.heic`, uri: 'u' + i, ts: t0 + i * 1800e3, lat: 36.6 + i * 0.002, lng: 126.66 });
    const cnt = (k, v) => sessionStorage.setItem(k, JSON.stringify([...JSON.parse(sessionStorage.getItem(k) || '[]'), v]));
    window.mdNativePhotos = { scan: async () => ({ perm: true, ts: [], geo: [] }), between: async () => [], range: async () => ({ items }),
      blob: async () => { cnt('__big', 1); throw new Error('원본을 받으면 안 돼요'); },
      small: async (uri, max) => { cnt('__small', max); const c = document.createElement('canvas'); c.width = 1280; c.height = 960; c.getContext('2d').fillRect(0, 0, 9, 9); return await new Promise(z => c.toBlob(z, 'image/jpeg', 0.85)); } };
    const k = t => { const x = new Date(t); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    if (!sessionStorage.getItem('jobSet')) { sessionStorage.setItem('jobSet', 1); localStorage.setItem('ptJob', JSON.stringify({ s: { key: k(t0) + '~' + k(t0), a: k(t0), b: k(t0), lat: 36.6, lng: 126.66, ts: t0, days: 1, ph: 8 }, nm: '홍성군', at: Date.now(), n: 1 })); }
  });
  await page.goto(BASE + '?my=1'); await sleep(14000);
  const r = await page.evaluate(async () => { const a = JSON.parse(localStorage.getItem('albums') || '[]').find(a => a.name === '홍성군 여행'); let ph = 0; if (a) for (const t of a.days) ph += (await __T.photoList(t)).length;
    const S = JSON.parse(sessionStorage.getItem('__small') || '[]'); return { al: !!a, ph, big: JSON.parse(sessionStorage.getItem('__big') || '[]').length, small: S.length, max: S[0] }; });
  ok(r.al && r.ph === 8 && r.big === 0 && r.small >= 8 && r.max === 1280, '휴대폰이 줄인 사진 8장으로 만들어야 해요(HEIC도): ' + JSON.stringify(r));
});
await test('사진첩에서 찾은 여행 추천', async page => {
  await page.route(u => u.hostname === 'nominatim.openstreetmap.org', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ address: { country: '일본', city: '오사카시' } }) }));
  await page.addInitScript(() => {
    const D = 864e5, now = Date.now(), day = n => { const d = new Date(now - n * D); d.setHours(12, 0, 0, 0); return +d; }, ts = [], geo = [];
    for (let n = 2; n < 300; n += 3) { for (let i = 0; i < 4; i++) ts.push(day(n) + i * 60000); geo.push([day(n), 37.40, 127.10]); }       // 집(성남): 100일
    for (let n = 120; n <= 123; n++) for (let i = 0; i < 30; i++) { ts.push(day(n) + i * 600000); if (i % 5 === 0) geo.push([day(n) + i * 600000, 34.69, 135.50]); }   // 오사카 4일
    for (let n = 200; n <= 201; n++) for (let i = 0; i < 20; i++) { ts.push(day(n) + i * 600000); if (i % 5 === 0) geo.push([day(n) + i * 600000, 33.50, 126.53]); }   // 제주 2일 (기록 있음)
    for (let i = 0; i < 3; i++) { ts.push(day(250) + i); geo.push([day(250), 35.1, 129.0]); }   // 부산 사진 3장: 너무 적음
    window.__scan = JSON.parse(sessionStorage.getItem('__scan') || '[]'); window.__day200 = day(200);   // 판 -438: 기록이 없을 때도 첫 화면에서 훑어서, 다시 불러와도 센 것을 이어요
    window.mdNativePhotos = { scan: async (f, t, ask) => { window.__scan.push(!!ask); sessionStorage.setItem('__scan', JSON.stringify(window.__scan)); return { perm: true, ts: ts.filter(x => x >= f && x <= t), geo: geo.filter(g => g[0] >= f && g[0] <= t) }; },
      between: async () => [], blob: async () => new Blob(), range: async () => ({ items: [] }) };
  });
  await page.goto(BASE + '?my=1');
  await page.evaluate(() => { const t0 = window.__day200; localStorage.setItem('track:walk_jeju', JSON.stringify([[33.5, 126.53, t0, 0], [33.51, 126.54, t0 + 3600000, 0]])); localStorage.setItem('trackName:walk_jeju', JSON.stringify('제주')); localStorage.setItem('walkMode:walk_jeju', JSON.stringify('travel')); localStorage.setItem('myView', JSON.stringify('trip')); });
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const tabBtn = await page.$('button:has-text("여행")'); if (tabBtn) { await tabBtn.click(); await sleep(2500); }
  await page.goto(BASE + '?my=1'); await sleep(1500);   // 판 -458 여행 칸엔 카드 대신 한 줄에 찾은 수 → 창 안에 카드
  const lab = await page.evaluate(() => (document.querySelector('button.ml-link') || {}).textContent || '');
  ok(/지난 사진에서 여행 찾기 · 1곳 찾음/.test(lab), '여행 칸 한 줄에 찾은 수: ' + lab);
  ok(!(await page.evaluate(() => [...document.querySelectorAll('.n-rc,.gl-big,.gl-tile')].some(e => /찾은 여행/.test(e.textContent)))), '여행 칸엔 찾은 여행 카드가 없어야 해요');   // 판 -636 여행 칸 카드는 .gl-big·.gl-tile
  await page.click('button.ml-link:has-text("지난 사진에서 여행 찾기")'); await sleep(1200); 
  const v = await page.evaluate(() => ({ head: [...document.querySelectorAll('.sheet .ml-mh')].map(e => e.textContent), cards: [...document.querySelectorAll('.sheet .n-rc')].map(e => e.textContent), ask: window.__scan }));
  ok(v.head.some(h => /^찾은 이야기 1$/.test(h)), '찾은 여행 머리글이 이상해요: ' + v.head.join('|'));
  ok(v.cards.some(c => /오사카/.test(c) && /3박 4일/.test(c) && /사진 12\d장/.test(c)), '오사카 4일 추천 카드가 없어요: ' + v.cards.join(' | '));
  ok(!v.cards.some(c => /찾은 여행/.test(c) && /1박 2일/.test(c)), '기록이 이미 있는 제주까지 추천해요');
  ok(v.ask.length && v.ask.every(a => !a), '저절로 찾을 때 권한을 물어요: ' + JSON.stringify(v.ask));
  await page.click('.sheet button[aria-label="이 추천 안 보기"]'); await sleep(300);
  await page.goto(BASE + '?my=1'); await sleep(2000); await page.click('button.ml-link:has-text("지난 사진에서 여행 찾기")'); await sleep(1200); 
  const after = await page.evaluate(() => [...document.querySelectorAll('.n-rc')].filter(e => /찾은 여행/.test(e.textContent)).length);
  ok(after === 0, '✕로 숨긴 추천이 다시 보여요');
  // 판 -436: 그 날짜 기록이 이미 있으면 누르면 새로 안 만들고 그 기록을 열고, 추천은 사라져요
  await page.evaluate(() => { localStorage.removeItem('tripSugGone'); const t0 = Date.now() - 121 * 864e5; localStorage.setItem('track:walk_osk', JSON.stringify([[34.69, 135.5, t0, 0], [34.70, 135.51, t0 + 3600000, 0]])); localStorage.setItem('trackName:walk_osk', JSON.stringify('오사카')); });
  await page.evaluate(() => { const S = JSON.parse(localStorage.getItem('tripScan')); S.at = Date.now(); localStorage.setItem('tripScan', JSON.stringify(S)); });
  await page.evaluate(() => { localStorage.removeItem('track:walk_osk'); });   // 추천이 보이게 기록을 잠깐 빼고 그린 뒤 다시 넣어요
  await page.goto(BASE + '?my=1'); await sleep(1500);
  await page.evaluate(() => { const t0 = Date.now() - 121 * 864e5; localStorage.setItem('track:walk_osk', JSON.stringify([[34.69, 135.5, t0, 0], [34.70, 135.51, t0 + 3600000, 0]])); });
  await page.click('button.ml-link:has-text("지난 사진에서 여행 찾기")'); await sleep(1200); 
  const n1 = await page.evaluate(() => [...document.querySelectorAll('.n-rc')].filter(e => /찾은 여행/.test(e.textContent)).length);
  ok(n1 === 1, '추천 카드가 안 보여요: ' + n1);
  await Promise.all([page.waitForNavigation({ timeout: 5000 }).catch(() => {}), page.evaluate(() => [...document.querySelectorAll('.n-rc')].find(e => /찾은 여행/.test(e.textContent)).click())]);
  ok(/[?&]t=walk_osk/.test(page.url()), '이미 있는 날짜를 누르면 그 기록을 열어야 해요: ' + page.url());
  ok(await page.evaluate(() => (JSON.parse(localStorage.getItem('tripSugGone') || '[]')).length === 1), '누른 추천이 만든 것으로 표시 안 됐어요');
  noErr(page, '찾은 여행');
});

// ─── 판 -438: 지난 사진에서 여행 찾기 — 폴더·고른 파일(구글 테이크아웃 짝 .json 포함) ───
await test('지난 사진에서 여행 찾기 · 테이크아웃 폴더 사진으로 여행을 찾고 만들어요 (판 -438)', async page => {
  await page.route(u => u.hostname === 'nominatim.openstreetmap.org', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ address: { country: '일본', city: '오사카시' } }) }));
  await page.goto(BASE + '?my=1'); await sleep(500);
  await page.evaluate(() => { const D = 864e5, d = n => { const x = new Date(Date.now() - n * D); x.setHours(12, 0, 0, 0); return +x; }, geo = [];
    for (let n = 2; n < 200; n += 3) geo.push([d(n), 37.40, 127.10]);   // 집(성남) — 이 휴대폰 사진첩 훑기에서 안 집
    localStorage.setItem('tripScan', JSON.stringify({ to: Date.now(), at: Date.now(), geo, n: {} })); localStorage.setItem('myView', JSON.stringify('trip')); });
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const tabBtn = await page.$('button:has-text("여행")'); if (tabBtn) { await tabBtn.click(); await sleep(800); }
  await page.click('button.ml-link:has-text("지난 사진에서 여행 찾기")'); await sleep(300);
  const rows = await page.evaluate(() => [...document.querySelectorAll('.pf-src b')].map(e => e.textContent));
  ok(rows.includes('컴퓨터 폴더') && rows.includes('사진 고르기') && !rows.includes('이 휴대폰 사진첩'), 'PC에서 보일 곳이 이상해요: ' + rows.join('|'));
  const r = await page.evaluate(async () => {
    const D = 864e5, d = n => { const x = new Date(Date.now() - n * D); x.setHours(9, 0, 0, 0); return +x; }, cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const jpg = async c => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); return new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); };
    const fs = [], add = (path, blob, type) => { const f = new File([blob], path.replace(/^.*\//, ''), { type }); Object.defineProperty(f, 'webkitRelativePath', { value: path }); fs.push(f); };
    const dir = 'Takeout/Google 포토/Photos from 2026/';
    for (let i = 0; i < 9; i++) { const nm = `IMG_${i}.jpg`, ts = d(60 - Math.floor(i / 3)) + i * 1800e3;   // 오사카 3일 · 하루 3장
      add(dir + nm, await jpg('#' + (100 + i * 90).toString(16).slice(-3)), 'image/jpeg');
      add(dir + nm + '.supplemental-metadata.json', JSON.stringify({ title: nm, photoTakenTime: { timestamp: String(Math.round(ts / 1000)) }, geoData: { latitude: 34.69 + i * 0.002, longitude: 135.50 + i * 0.002 } }), 'application/json'); }
    add('Takeout/Google 포토/오사카/IMG_0.jpg', await jpg('#123'), 'image/jpeg');   // 앨범 폴더의 같은 사진
    add('Takeout/Google 포토/오사카/IMG_0.jpg.json', JSON.stringify({ title: 'IMG_0.jpg', photoTakenTime: { timestamp: String(Math.round(d(60) / 1000)) }, geoData: { latitude: 34.69, longitude: 135.5 } }), 'application/json');
    add(dir + 'VID_1.mp4', new Blob([new Uint8Array(10)]), 'video/mp4');
    const R = await __T.pfRead(fs.map(f => ({ path: f.webkitRelativePath, f })), () => {}, () => false), L = __T.pfFind(R.items);
    const inp = document.querySelector('.sheet input[type=file]:not([webkitdirectory])'), dt = new DataTransfer(); fs.forEach(f => dt.items.add(f)); inp.files = dt.files; inp.dispatchEvent(new Event('change'));
    return { n: R.items.length, loc: R.items.filter(x => x.lat != null).length, vid: R.vid, L: L.map(g => [g.days, g.ph]) };
  });
  ok(r.n === 9 && r.loc === 9 && r.vid === 1, '테이크아웃 사진·짝 .json 읽기: ' + JSON.stringify(r));
  ok(r.L.length === 1 && r.L[0][0] === 3 && r.L[0][1] === 9, '오사카 3일 한 묶음이어야 해요: ' + JSON.stringify(r.L));
  await page.waitForSelector('.sheet .n-rc', { timeout: 8000 }); await page.waitForFunction(() => /오사카/.test((document.querySelector('.sheet .n-rc') || {}).textContent || ''), null, { timeout: 15000 }).catch(() => {});   // 판 -525 이름은 사진 자리 여러 곳으로(조금 늦게 채워짐)
  const card = await page.$eval('.sheet .n-rc', e => e.textContent);
  ok(/오사카/.test(card) && /2박 3일/.test(card) && /사진 9장/.test(card), '찾은 여행 카드: ' + card);
  await Promise.all([page.waitForNavigation({ timeout: 60000 }).catch(() => {}), page.click('.sheet .n-rc')]);
  await page.waitForURL(/[?&]t=album_/, { timeout: 60000 }).catch(() => {});
  const made = await page.evaluate(async () => { const a = JSON.parse(localStorage.getItem('albums') || '[]')[0]; if (!a) return null; let ph = 0; for (const t of a.days) ph += (await __T.photoList(t)).length; return { days: a.days.length, ph, name: a.name, gone: JSON.parse(localStorage.getItem('tripSugGone') || '[]').length }; });
  ok(made && made.days === 3 && made.ph === 9 && /오사카/.test(made.name) && made.gone === 1, '만든 여행: ' + JSON.stringify(made));
  noErr(page, '지난 사진에서 여행 찾기');
});

// ─── 판 -435: 들른 곳 이름 = 여행 계획 장소 → 외국은 근처 관광지 ───
await test('들른 곳 이름 · 여행 계획 장소 이름 먼저, 외국은 동네 이름 대신 관광지 (판 -435)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), d = new Date(), st = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    set('tripPlans', [{ id: 'pz', name: '장가계', start: st, nd: 3, it: [{ d: 0, n: '중식', lat: 29.0500, lng: 110.4800 }, { d: 0, n: '천문산', lat: 29.0510, lng: 110.4810 }] }]);
    const a = __T.planNameNear(29.0512, 110.4812, Date.now()), meal = __T.planNameNear(29.0500, 110.4800, Date.now()), far = __T.planNameNear(29.10, 110.48, Date.now()), old = __T.planNameNear(29.0512, 110.4812, Date.now() - 30 * 864e5);
    const els = [{ type: 'node', lat: 29.0, lon: 110.0, tags: { name: '新屋里', place: 'village' } }, { type: 'node', lat: 29.0003, lon: 110.0003, tags: { name: '停车场', tourism: 'attraction' } },
      { type: 'node', lat: 29.02, lon: 110.0, tags: { name: '天门山', 'name:ko': '천문산', natural: 'peak', wikidata: 'Q1' } }, { type: 'area', _in: 1, tags: { name: '天门山国家森林公园', boundary: 'protected_area' } }];
    return { a, meal, far, old, fam: __T.famPick(els, 29.0, 110.0), near: __T.famPick(els.concat({ type: 'node', lat: 29.001, lon: 110.0, tags: { name: '天门洞', tourism: 'attraction' } }), 29.0, 110.0), enc: __T.famPick([els[3]], 29.0, 110.0), none: __T.famPick([els[0]], 29.0, 110.0), kr: __T.famKr(37.5, 127), cn: __T.famKr(29.0, 110.4) }; });
  ok(r.a === '천문산' && r.meal === '천문산' && r.far === '' && r.old === '' && r.fam === '천문산' && r.near === '天门洞' && r.enc === '天门山国家森林公园' && r.none === '' && r.kr && !r.cn, '계획 이름·관광지 고르기: ' + JSON.stringify(r));
  noErr(page, '들른 곳 이름');
});

// ─── 판 -437: 여행 결과 화면 사진은 찍은 자리의 들른 곳에 ───
await test('여행 결과 화면 · 인천에서 찍은 사진은 인천 들른 곳에, 맨 뒤 길에서 찍은 사진·비행 줄로 안 감 (판 -437)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 3 * 864e5, tr = [];
    for (let i = 0; i <= 40; i++) tr.push([37.4490, 126.4510, t0 + i * 60e3]);
    for (let i = 1; i <= 200; i++) tr.push([37.449 + (29.10 - 37.449) * i / 200, 126.451 + (110.44 - 126.451) * i / 200, t0 + 40 * 60e3 + i * 60e3]);
    for (let i = 1; i <= 20; i++) tr.push([29.10, 110.44, t0 + 240 * 60e3 + i * 60e3]);
    set('track:io1', tr); set('walkSpots:io1', [{ k: 'stay', n: '인천공항', lat: 37.449, lng: 126.451, ts: t0 + 20 * 60e3, te: t0 + 36 * 60e3 }, { k: 'stay', n: '장가계 공항', lat: 29.10, lng: 110.44, ts: t0 + 241 * 60e3, te: t0 + 254 * 60e3 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['io1'], [f]); };
    await add(t0 + 1 * 60e3, 37.4492, 126.4512, '#101'); await add(t0 + 60 * 60e3, 37.4495, 126.4515, '#202');   // 인천: 들른 곳 앞 · 탑승 대기(비행 줄 시간)
    await add(t0 + 300 * 60e3, 29.1002, 110.4402, '#303');   // 장가계: 들른 곳 뒤
    const d = __T.tsDayData('io1', null, await __T.photoList('io1'));
    return { a: d.sp[0].ph.length, b: d.sp[1].ph.length, leg: d.legs.reduce((n, l) => n + (l ? l.ph.length : 0), 0), rest: d.rest.length + d.restB.length };
  });
  ok(r.a === 2 && r.b === 1 && r.leg === 0 && r.rest === 0, '사진이 찍은 자리 들른 곳에 안 붙어요: ' + JSON.stringify(r));
  const n = await page.evaluate(() => [__T.famPick([{ type: 'area', _in: 1, tags: { name: '张家界荷花国际机场', aeroway: 'aerodrome' } }, { type: 'area', _in: 1, tags: { name: '某公园', leisure: 'park', wikidata: 'Q2' } }], 29.1, 110.44)]);
  ok(n[0] === '张家界荷花国际机场', '공항 안이면 공항 이름: ' + n[0]);
  noErr(page, '사진 자리');
});

// ─── 판 -581: 시내에서 저녁 내내 찍은 사진이 한 곳 카드로 뭉치지 않게 (사용자 오사카 1일차 '이 사진 섞여있어' · '이상하지?') ───
await test('여행 결과 화면 · 같은 자리 두 들른 곳 사이에 멀리 다녀오면 따로 · 곳 사진은 300m 안만 · 시간 먼 사진은 다른 곳에 안 붙음 (판 -581)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = Date.now() - 3 * 864e5, id = 'osk577';
    const P0 = [34.6690, 135.5020], N = [34.6740, 135.5020], CF = [34.6655, 135.5020], S2 = [34.6694, 135.5020], KU = [34.6745, 135.5070], H = [34.6800, 135.5020];
    const tr = [], seg = (a, b, m0, m1) => { for (let m = m0; m < m1; m++) { const f = (m - m0) / (m1 - m0); tr.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, t0 + m * M, 10]); } };
    seg(P0, P0, 0, 11); seg(P0, N, 11, 41); seg(N, CF, 41, 76); seg(CF, CF, 76, 96); seg(CF, S2, 96, 111); seg(S2, S2, 111, 171); seg(S2, KU, 171, 201); seg(KU, KU, 201, 216); seg(KU, H, 216, 228); seg(H, H, 228, 262);
    const thin = T => T.filter((q, i, a) => !i || i === a.length - 1 || Math.hypot((q[0] - a[i - 1][0]) * 111e3, (q[1] - a[i - 1][1]) * 91e3) >= 15);   // 실제 기록처럼 15m 안 움직임엔 점 없음(2차 점검자)
    set('track:' + id, thin(tr)); set('walkMode:' + id, 'travel');
    set('walkSpots:' + id, [{ k: 'stay', n: '18:39 들른 곳', lat: P0[0], lng: P0[1], ts: t0, te: t0 + 11 * M }, { k: 'stay', n: '스키야키', un: 1, lat: S2[0], lng: S2[1], ts: t0 + 111 * M, te: t0 + 171 * M }, { k: 'stay', n: '호텔', un: 1, lat: H[0], lng: H[1], ts: t0 + 228 * M, te: t0 + 262 * M }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d'); let k = 0;
    const add = async (m, ll, tag) => { x.fillStyle = '#' + (100 + k * 37 % 800); k++; x.fillRect(0, 0, 64, 48); await __T.photoPut({ id: tag, t: id, ts: t0 + m * M, lat: ll[0], lng: ll[1], thumb: cv.toDataURL('image/jpeg'), blob: await new Promise(z => cv.toBlob(z, 'image/jpeg')) }); };
    await add(25, [34.6720, 135.5020], 'st1'); await add(41, N, 'st2'); await add(55, [34.6700, 135.5020], 'st3');   // 걸으며 찍은 거리 사진(글리코·쿠쿠루)
    await add(78, CF, 'cf1'); await add(92, CF, 'cf2');                                                           // 카페(기록은 못 잡음)
    await add(120, S2, 'sk1'); await add(150, S2, 'sk2');                                                         // 스키야키
    await add(202, KU, 'ku1'); await add(214, KU, 'ku2');                                                         // 쿠시카츠(호텔 600m 밖)
    const d = __T.tsDayData(id, null, await __T.photoList(id)), of = n => (d.sp.find(s => s.n === n) || { ph: [] }).ph.map(p => p.id).sort().join(',');
    return { n: d.sp.length, sk: of('스키야키'), h: of('호텔'), legs: d.legs.flatMap(l => l ? l.ph.map(p => p.id) : []).sort().join(','), grp: d.sp.filter(s => s.ph0).map(s => s.ph.map(p => p.id).sort().join(',')), rest: d.rest.length + d.restB.length };
  });
  ok(r.sk === 'sk1,sk2', '스키야키 카드엔 스키야키 사진만(거리·카페 사진 X): ' + JSON.stringify(r));
  ok(r.h === '', '호텔 카드에 쿠시카츠 사진이 붙으면 안 돼요: ' + JSON.stringify(r));
  ok(r.grp.includes('cf1,cf2') && r.grp.includes('ku1,ku2'), '카페·쿠시카츠는 따로 곳 카드: ' + JSON.stringify(r));
  ok(/st1/.test(r.legs) && /st2/.test(r.legs) && /st3/.test(r.legs) && r.rest === 0, '걸으며 찍은 사진은 이동 줄에: ' + JSON.stringify(r));
  // 점검자 1·2·4·6: 건물 안 GPS 흘림은 한 곳 · 공항 탑승구 사진(30분 넘게 뒤·500m)은 공항 카드 · 길게 남은 호텔 시간 안 500m 밖 식당은 따로·시간 차례
  const r2 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = Date.now() - 4 * 864e5;
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const x = cv.getContext('2d'); let k = 0;
    const add = async (id, m, ll, tag) => { x.fillStyle = '#' + (200 + k * 53 % 700); k++; x.fillRect(0, 0, 32, 24); await __T.photoPut({ id: tag, t: id, ts: t0 + m * M, lat: ll[0], lng: ll[1], thumb: cv.toDataURL('image/jpeg'), blob: await new Promise(z => cv.toBlob(z, 'image/jpeg')) }); };
    const R = [34.67, 135.50], RF = [34.673, 135.50];   // A: 식당 + 2분 동안 330m 흘림
    const trA = []; for (let m = 0; m <= 90; m++) { const f = m >= 41 && m <= 43; trA.push([f ? RF[0] : R[0], R[1], t0 + m * M, 10]); }
    set('track:dA', trA); set('walkSpots:dA', [{ k: 'stay', n: '18:00 들른 곳', lat: R[0], lng: R[1], ts: t0, te: t0 + 40 * M }, { k: 'stay', n: '18:44 들른 곳', lat: R[0], lng: R[1], ts: t0 + 44 * M, te: t0 + 90 * M }]);
    await add('dA', 20, R, 'a1'); await add('dA', 50, R, 'a2'); await add('dA', 70, R, 'a3');
    const AP = [37.449, 126.451], GT = [37.4535, 126.451], FK = [33.586, 130.451], trB = [];   // B: 공항 → 비행 → 후쿠오카
    for (let m = 0; m <= 90; m++) trB.push([AP[0], AP[1], t0 + m * M, 10]); for (let m = 91; m <= 240; m++) { const f = (m - 90) / 150; trB.push([AP[0] + (FK[0] - AP[0]) * f, AP[1] + (FK[1] - AP[1]) * f, t0 + m * M, 10000]); } for (let m = 241; m <= 270; m++) trB.push([FK[0], FK[1], t0 + m * M, 10]);
    set('track:dB', trB); set('walkSpots:dB', [{ k: 'stay', n: '인천공항', un: 1, lat: AP[0], lng: AP[1], ts: t0 + 30 * M, te: t0 + 90 * M }, { k: 'stay', n: '후쿠오카', un: 1, lat: FK[0], lng: FK[1], ts: t0 + 241 * M, te: t0 + 270 * M }]);
    await add('dB', 125, GT, 'b1');
    const H = [34.68, 135.50], FD = [34.6845, 135.50], trC = [[H[0], H[1], t0 + 60 * M, 10], [H[0], H[1], t0 + 61 * M, 10], [H[0], H[1], t0 + 299 * M, 10], [H[0], H[1], t0 + 300 * M, 10]];   // C: 길 점이 끊긴 긴 호텔
    set('track:dC', trC); set('walkSpots:dC', [{ k: 'stay', n: '호텔', un: 1, lat: H[0], lng: H[1], ts: t0 + 60 * M, te: t0 + 300 * M }]);
    await add('dC', 120, FD, 'c1'); await add('dC', 135, FD, 'c2'); await add('dC', 150, FD, 'c3'); await add('dC', 200, H, 'c4');
    const UJ = [34.6654, 135.4323], Q = [34.6735, 135.4323], trD = [[UJ[0], UJ[1], t0], [UJ[0] + .002, UJ[1], t0 + 20 * M], [Q[0], Q[1], t0 + 40 * M], [Q[0], Q[1], t0 + 110 * M], [UJ[0], UJ[1], t0 + 140 * M], [UJ[0] + .001, UJ[1] + .001, t0 + 300 * M]];   // D: 놀이공원 900m 밖 줄에서 70분 서 있음(점 없음)
    set('track:dD', trD); set('walkSpots:dD', [{ k: 'star', n: 'USJ', lat: UJ[0], lng: UJ[1], ts: t0, te: t0 + 300 * M }]);
    await add('dD', 10, UJ, 'd1'); await add('dD', 60, Q, 'd2'); await add('dD', 90, Q, 'd3'); await add('dD', 200, UJ, 'd4');
    const D = async id => __T.tsDayData(id, null, await __T.photoList(id)), A = await D('dA'), B = await D('dB'), C = await D('dC'), DD = __T.tsTidy(await D('dD'));
    return { aN: A.sp.length, aPh: A.sp.map(s => s.ph.length), aLeg: A.legs.filter(Boolean).length,
      bAp: (B.sp.find(s => s.n === '인천공항') || { ph: [] }).ph.map(p => p.id).join(','),
      cTs: C.sp.map(s => s.ts), cPh: C.sp.map(s => s.ph.map(p => p.id).join(',')), dSp: DD.sp.map(s => s.n + ':' + s.ph.map(p => p.id).join('')) };
  });
  ok(r2.aN === 1 && r2.aPh[0] === 3 && r2.aLeg === 0, '건물 안 GPS 2분 흘림은 한 곳 카드: ' + JSON.stringify(r2));
  ok(r2.bAp === 'b1', '공항 탑승구 사진은 공항 카드(판 -437 그대로): ' + JSON.stringify(r2));
  ok(r2.dSp.length === 1 && r2.dSp[0] === 'USJ:d1d2d3d4', '놀이공원 안 줄 서며 찍은 사진(점 없음)도 그 곳 한 카드: ' + JSON.stringify(r2.dSp));
  ok(r2.cTs.every((v, i, a) => !i || a[i - 1] <= v) && r2.cPh.includes('c1,c2,c3') && !r2.cPh.some(p => /c1/.test(p) && /c4/.test(p)), '긴 호텔 시간 안 식당은 따로·시간 차례: ' + JSON.stringify(r2));
  if (process.env.SHOT) { await page.evaluate(() => { localStorage.setItem('albums', JSON.stringify([{ id: 'album_577', name: '오사카', days: ['osk577'] }])); localStorage.setItem('walkAlbum:osk577', JSON.stringify('album_577')); });
    await page.setViewportSize({ width: 390, height: 844 }); await page.goto(BASE + '?my=1&t=album_577'); await sleep(3500); await page.screenshot({ path: process.env.SHOT, fullPage: true }); }
  noErr(page, '시내 사진 나누기');
});

// ─── 판 -586: 여행 결과 화면 사진 '다른 곳으로 옮기기' (사용자 '보다가 필요시 편집하기에 편하게도' → '제대로 해') ───
await test('여행 결과 화면 · 사진 다른 곳으로 옮기기(앞·뒤 곳·여기부터 새 곳·걸으며 찍은 사진) · 사진 수 그대로 · 되돌리기 (판 -586)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const u = await page.evaluate(() => { const P = (id, ts) => ({ id, ts, lat: 34.67, lng: 135.5 }), mk = () => [{ sp: [{ k: 'stay', n: 'A', ts: 0, te: 50, lat: 34.67, lng: 135.5, ph: [P('a1', 1), P('a2', 2), P('a3', 3)] }, { k: 'stay', n: 'B', ts: 100, te: 150, lat: 34.68, lng: 135.5, ph: [P('b1', 101)] }, { k: 'stay', n: '', ph0: 1, ts: 200, te: 210, lat: 34.69, lng: 135.5, ph: [P('c1', 201)] }], legs: [{ k: 'w', ph: [P('l1', 60)] }, null], rest: [], restB: [] }];
    const cnt = L => L[0].sp.reduce((q, s) => q + s.ph.length, 0) + L[0].legs.reduce((q, l) => q + (l ? l.ph.length : 0), 0), ids = L => L[0].sp.map(s => s.ph.map(p => p.id).join(''));
    const A = __T.tsMoveApply(mk(), { a2: 'new' }), B = __T.tsMoveApply(mk(), { a3: 'with:b1' }), C = __T.tsMoveApply(mk(), { a2: 'leg' }), E = __T.tsMoveApply(mk(), { l1: 'with:a1' }), F = __T.tsMoveApply(mk(), { c1: 'with:b1' }), G = __T.tsMoveApply(mk(), { l1: 'new' }), H = __T.tsMoveApply(mk(), { zz: 'new' });
    // 점검자 1·2·3: 곳 하나뿐인 날 '이동 중으로' → 길에서 찍은 사진 줄 · 마지막 사진 곳이 비면 그 앞 줄 사진은 길에서 찍은 사진 줄로 · 길에서 찍은 사진도 새 곳으로(줄 수 맞음)
    const one = () => [{ sp: [{ k: 'stay', n: 'A', ts: 0, te: 50, lat: 34.67, lng: 135.5, ph: [P('a1', 1), P('a2', 60)] }], legs: [], rest: [P('r1', 90)], restB: [] }];
    const tot = d => d.sp.reduce((q, s) => q + s.ph.length, 0) + d.legs.reduce((q, l) => q + (l ? l.ph.length : 0), 0) + d.rest.length + d.restB.length;
    const I = __T.tsMoveApply(one(), { a2: 'leg' })[0], J = __T.tsMoveApply(one(), { r1: 'new' })[0], K = __T.tsMoveApply(mk(), { c1: 'leg' })[0], Q = __T.tsMoveApply([{ sp: [], legs: [], rest: [P('r1', 5), P('r2', 9)], restB: [] }], { r1: 'new', r2: 'new' })[0];
    const al = d => d.legs.length === Math.max(0, d.sp.length - 1);
    // 2차 점검자: 한 곳을 셋으로·길에서 찍은 사진 둘을 각각 새 곳으로 해도 카드 시간 차례 · 위치 없는 사진·길 없는 날도 자리 있음 · 대상 사진이 이동 줄이면 그 줄로
    const four = () => [{ sp: [{ k: 'stay', n: 'A', ts: 0, te: 50, lat: 34.67, lng: 135.5, ph: [P('a1', 1), P('a2', 2), P('a3', 3), P('a4', 4)] }], legs: [], rest: [], restB: [P('r1', -9), P('r2', -5)] }];
    const T3 = __T.tsMoveApply(four(), { a2: 'new', a4: 'new', r1: 'new', r2: 'new' })[0], ord = d => d.sp.map(x => x.ts).every((v, i, a) => !i || a[i - 1] <= v);
    const NN = __T.tsMoveApply([{ sp: [], legs: [], rest: [{ id: 'q', ts: 5 }], restB: [] }, { sp: [{ k: 'stay', ts: 9, te: 10, lat: 35, lng: 136, ph: [P('z', 9)] }], legs: [], rest: [], restB: [] }], { q: 'new' })[0];
    const WL = __T.tsMoveApply(mk(), { a1: 'with:l1' })[0];

    const X = { I: [I.sp[0].ph.length, I.rest.map(p => p.id).join(''), tot(I)], J: [J.sp.length, J.legs.length, tot(J)], K: [K.sp.length, tot(K), al(K)], Q: [Q.sp.length, Q.legs.length, tot(Q)] };
    Object.assign(X, {}); X.T3 = [T3.sp.map(x => x.ph.map(p => p.id).join('')).join('|'), ord(T3), al(T3)]; X.NN = Number.isFinite(NN.sp[0].lat); X.WL = WL.legs[0].ph.map(p => p.id).join('');
    return { X, A: ids(A), Al: A[0].legs.length, B: ids(B), C: ids(C), Cl: C[0].legs[0].ph.map(p => p.id).join(''), E: ids(E), F: ids(F), Fl: F[0].legs.length, G: ids(G), Gl: G[0].legs.length, H: ids(H), n: [A, B, C, E, F, G, H].map(cnt) }; });
  ok(JSON.stringify(u.X.T3) === '["r1|r2|a1|a2a3|a4",true,true]' && u.X.NN === true && u.X.WL === 'a1l1', '셋으로 나누기 차례·자리 없는 새 곳·이동 줄 대상: ' + JSON.stringify(u.X));
  delete u.X.T3; delete u.X.NN; delete u.X.WL;
  ok(JSON.stringify(u.X) === '{"I":[1,"a2r1",3],"J":[2,1,3],"K":[2,6,true],"Q":[2,1,2]}', '곳 하나뿐인 날·마지막 사진 곳·길에서 찍은 사진(사진 수·줄 수 그대로): ' + JSON.stringify(u.X));
  ok(JSON.stringify(u.A) === '["a1","a2a3","b1","c1"]' && u.Al === 3, '여기부터 새 곳: ' + JSON.stringify(u));
  ok(JSON.stringify(u.B) === '["a1a2","a3b1","c1"]', '뒤 곳으로: ' + JSON.stringify(u));
  ok(JSON.stringify(u.C) === '["a1a3","b1","c1"]' && u.Cl === 'a2l1', '걸으며 찍은 사진으로: ' + JSON.stringify(u));
  ok(JSON.stringify(u.E) === '["a1a2a3l1","b1","c1"]', '이동 줄 사진을 앞 곳으로: ' + JSON.stringify(u));
  ok(JSON.stringify(u.F) === '["a1a2a3","b1c1"]' && u.Fl === 1, '사진이 다 빠진 사진 곳은 없어지고 줄 하나: ' + JSON.stringify(u));
  ok(JSON.stringify(u.G) === '["a1a2a3","l1","b1","c1"]' && u.Gl === 3, '이동 줄 사진을 새 곳으로: ' + JSON.stringify(u));
  ok(JSON.stringify(u.H) === '["a1a2a3","b1","c1"]' && u.n.every(x => x === 6), '없는 사진은 무시 · 사진 수 그대로: ' + JSON.stringify(u));
  // 실제 화면: 카페 한 곳 사진 넷 → 셋째 사진 크게 → ⋯ → 다른 곳으로 옮기기 → 여기부터 새 곳 → 카드 둘 · 되돌리기 → 카드 하나
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = Date.now() - 5 * 864e5, id = 'mv585', P = [34.67, 135.5];
    const tr = []; for (let m = 0; m <= 120; m += 5) tr.push([P[0] + (m % 2) * 1e-4, P[1], t0 + m * M, 10]);
    set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '카페 여행'); set('walkSpots:' + id, [{ k: 'stay', n: '카페', un: 1, lat: P[0], lng: P[1], ts: t0, te: t0 + 120 * M }]);
    set('albums', [{ id: 'album_585', name: '카페 여행', days: [id] }]); set('walkAlbum:' + id, 'album_585');
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const x = cv.getContext('2d');
    for (const [i, m] of [10, 30, 60, 90].entries()) { x.fillStyle = ['#a33', '#3a3', '#33a', '#aa3'][i]; x.fillRect(0, 0, 32, 24); await __T.photoPut({ id: 'm' + (i + 1), t: id, ts: t0 + m * M, lat: P[0], lng: P[1], thumb: cv.toDataURL('image/jpeg'), blob: await new Promise(z => cv.toBlob(z, 'image/jpeg')) }); } });
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(BASE + '?my=1&t=album_585&all=1'); await sleep(2500);
  const n0 = await page.locator('.ts-sc').count();
  await page.locator('.ts-sc img[data-pid="m3"]').first().click(); await sleep(500);
  await page.locator('[aria-label="더보기"]').last().click(); await sleep(300);
  await page.getByText('다른 곳으로 옮기기', { exact: true }).click(); await sleep(300);
  const opts = await page.locator('.sheet-bg').last().innerText();
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '_sheet.png' });
  await page.getByText('어디에도 안 맞아요', { exact: true }).click(); await sleep(1500);
  if (process.env.SHOT) { await page.keyboard.press('Escape'); await sleep(300); await page.screenshot({ path: process.env.SHOT + '_after.png', fullPage: true }); }
  const n1 = await page.locator('.ts-sc').count(), mv1 = await page.evaluate(() => localStorage.getItem('tsMv:album_585')), undo = await page.locator('.mv-undo').count();
  await page.locator('.mv-undo button').click(); await sleep(1500);
  const n2 = await page.locator('.ts-sc').count(), mv2 = await page.evaluate(() => localStorage.getItem('tsMv:album_585'));
  ok(n0 === 1 && n1 === 2 && n2 === 1, `카드 수 ${n0} → ${n1} → ${n2} · 창: ${opts.replace(/\n/g, ' / ')}`);
  ok(/"m3":"new"/.test(mv1) && undo === 1 && mv2 === '{}', '저장·되돌리기 줄: ' + mv1 + ' · ' + mv2);
  ok(/지금 여기에 있어요/.test(opts) && /이 사진과 뒤에 찍은 사진을 따로/.test(opts), '지금 곳 표시 · 따로 두기: ' + opts);
  ok(!/여기부터 새 곳|이동 중 찍은 사진으로|곳 카드|이동 줄|보낸 링크에 같이/.test(opts), '판 -591 복잡하다던 말·설명 줄이 남아 있어요: ' + opts);
  // 받은 링크에도 옮긴 자리 그대로(받는 쪽 사진 아이디 gv_)
  const store = new Map(), FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/';
  const fsRoute = async route => { const req = route.request(), u2 = req.url(), path = decodeURIComponent(u2.slice(FS.length).split('?')[0]);
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (req.method() === 'DELETE') { store.delete(path); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (!store.has(path)) return route.fulfill({ status: 404, body: '{}', contentType: 'application/json' });
    return route.fulfill({ status: 200, body: JSON.stringify({ fields: { d: { stringValue: store.get(path) } } }), contentType: 'application/json' }); };
  await page.route(x => x.href.startsWith(FS), fsRoute);
  const url = await page.evaluate(async () => { localStorage.setItem('tsMv:album_585', JSON.stringify({ m3: 'new' })); localStorage.setItem('walkMode:album_585', JSON.stringify('travel')); return await __T.guestLink({ t: 'album_585', hide: 0, ph: 1 }); });
  const rp = await newPage(); await rp.route(x => x.href.startsWith(FS), fsRoute);
  try { await rp.setViewportSize({ width: 390, height: 844 }); await rp.goto(url.replace(/^.*?\?/, BASE + '?')); await sleep(3500);
    const g = await rp.evaluate(() => ({ n: document.querySelectorAll('.ts-sc').length, h: !!document.querySelector('.ts-sy') }));
    ok(g.h && g.n === 2, '받은 링크에도 옮긴 자리(카드 둘): ' + JSON.stringify(g));
    const sg = await page.evaluate(() => { const a = __T.guestSig('album_585', []); localStorage.setItem('tsMv:album_585', JSON.stringify({ m3: 'new', m4: 'leg' })); return a !== __T.guestSig('album_585', []); });
    ok(sg, '링크를 보낸 뒤 옮겨도 링크가 다시 올라가요(지문에 옮긴 자리)');
  } finally { await rp.close(); }
  noErr(page, '사진 옮기기');
});

// ─── 판 -437: 지난 날 사진 한 장이 끝나지 않아도 건너뛰고 끝까지 ───
await test('지난 날 기록하기: 멈춘 사진은 건너뛰고 끝까지 만들어요', async page => {
  await page.route(u => /router\.project-osrm|open-meteo|nominatim/.test(u.hostname), r => r.fulfill({ status: 500, body: '' }));
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(async () => {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48); const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .8));
    window.mdNativePhotos = { blob: async uri => uri === 'u1' ? new Promise(() => {}) : jpg };   // 첫 사진은 영영 안 끝나요
    const t0 = Date.parse('2025-11-05T03:00:00Z'), items = [1, 2, 3].map(i => ({ name: 'p' + i + '.jpg', uri: 'u' + i, ts: t0 + i * 600000, lat: 36.89 + i * 0.001, lng: 126.63 }));
    const t1 = Date.now(); const out = await __T.ptMake(items, '당진 시험', null, () => {}); return { ph: out.ph, bad: out.bad, al: !!out.al, sec: (Date.now() - t1) / 1000 };
  });
  ok(r.al && r.ph === 2 && r.bad === 1, '멈춘 사진 때문에 여행이 안 만들어져요: ' + JSON.stringify(r));
  noErr(page, '멈춘 사진');
});

// ─── 판 -523: 여행 결과 화면엔 앱이 짐작한 곳 이름을 안 써요 (사용자 '이런 글씨 모두 제거하자. 맞출수가 없다') ───
await test('여행 결과 화면 곳 이름 · 짐작한 이름 빼고 사용자가 남긴 이름만 (판 -523)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(() => [{ k: 'stay', n: '천제연폭포' }, { k: 'stay', n: '14:05 들른 곳' }, { k: 'star', n: '우리 자리' }, { k: 'star', n: '좋았던 곳' }, { k: 'star' }, { k: 'stay', un: 1, n: '고친 이름' }].map(__T.tsOwnName));
  ok(JSON.stringify(r) === JSON.stringify(['', '', '우리 자리', '', '', '고친 이름']), '곳 이름: ' + JSON.stringify(r));
  noErr(page, '곳 이름');
});

// ─── 판 -580: 곳 카드 = 장소 이름은 사진 위, 사진 한 줄 메모는 시각 옆 따옴표 ───
await test('여행 결과 곳 카드 · 사진 한 줄 메모 (판 -580)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(() => [
    { k: 'stay', n: '타마타마', un: 1, ph: [{ ts: 2, m: '생일파티' }, { ts: 1, m: '  ' }] },
    { k: 'stay', ph: [{ ts: 1 }] },
    { k: 'stay', ph: [{ ts: 5, m: '셋째' }, { ts: 3, m: '첫째' }, { ts: 4, m: '둘째' }, { ts: 6, m: '첫째' }] }, { k: 'stay' }].map(__T.tsCardMemo));
  ok(JSON.stringify(r) === JSON.stringify(['“생일파티”', '', '“첫째” “둘째”', '']), '카드 메모: ' + JSON.stringify(r));
  noErr(page, '카드 메모');
});

// ─── 판 -445: 폴라스텝스식 한 곳 카드 · 한 곳 크게 · 옆으로 넘기기 ───
await test('여행 결과 화면 · 곳 카드, 이름 없는 들른 곳은 제목 비움, 카드 사진 누르면 그곳 사진 크게 · 넘기면 지도가 따라가요 (판 -445·-447·-531)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    for (let i = 0; i <= 200; i++) tr.push([29.10 + i * 0.001, 110.44 + i * 0.001, t0 + i * 60e3]);
    set('track:sv1', tr); set('walkAlbum:sv1', 'album_sv'); set('walkMode:sv1', 'travel'); set('trackName:sv1', '장가계 1일차');
    set('walkSpots:sv1', [{ k: 'stay', n: '천문산', lat: 29.10, lng: 110.44, ts: t0, te: t0 + 20 * 60e3 }, { k: 'stay', n: '14:05 들른 곳', lat: 29.29, lng: 110.63, ts: t0 + 190 * 60e3, te: t0 + 200 * 60e3 }]);
    set('albums', [{ id: 'album_sv', name: '장가계', days: ['sv1'], last: Date.now() - 864e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['sv1'], [f]); };
    for (let i = 0; i < 5; i++) await add(t0 + (2 + i * 3) * 60e3, 29.1001, 110.4401, '#1' + i + '1');
    await add(t0 + 195 * 60e3, 29.2901, 110.6301, '#444');
    const L = (await __T.photoList('sv1')).sort((a, b) => a.ts - b.ts); L[1].m = '생일파티'; await __T.photoPut(L[1]); });   // 판 -580 사진 한 줄 메모
  await page.goto(BASE + '?my=1&t=album_sv&all=1'); await sleep(1800);
  const r = await page.evaluate(async () => { const cards = [...document.querySelectorAll('.ts-sc')], w = z => new Promise(y => setTimeout(y, z));
    const o = { n: cards.length, when: cards.map(c => (c.querySelector('.sc-when') || {}).textContent || ''), names: cards.map(c => (c.querySelector('.sc-nm') || {}).textContent || ''), memo: (cards[0].querySelector('.sc-memo') || {}).textContent, more: (cards[0].querySelector('.sc-n') || {}).textContent, small: cards[0].querySelectorAll('.sc-two img').length };
    const img = cards[0].querySelector('.sc-big img'); img.click(); await w(500);
    o.big = !!document.querySelector('img[alt="찍은 사진"]'); o.sv = !!document.querySelector('.ts-sv'); o.cnt = (document.body.innerText.match(/\d+\s*\/\s*5\b/) || [''])[0];
    history.back(); await w(500); [...document.querySelectorAll('body > div')].forEach(d => { if (d.querySelector('img[alt="찍은 사진"]')) d.remove(); });
    // 판 -447 지도 따라가기: 둘째 곳 카드를 지도 밑으로 올리면 그 곳 핀만 크게(.cur)·지도 따라가기 표시(.ts-fol)·달리는 점, 맨 위로 가면 풀림
    const c2 = document.querySelector('.ts-sc[data-k="0-1"]'); scrollTo(0, c2.getBoundingClientRect().top + scrollY - 380); await w(500);
    o.fol = document.querySelector('.ts-map').classList.contains('ts-fol'); o.cur = document.querySelectorAll('.ts-pin.cur').length; o.go = document.querySelectorAll('.ts-go').length; o.done = document.querySelectorAll('.leaflet-tsDone-pane path').length;
    scrollTo(0, 0); await w(500); o.off = !document.querySelector('.ts-map').classList.contains('ts-fol') && !document.querySelector('.ts-pin.cur'); return o; });
  ok(r.n === 2 && r.names[0] === '' && r.names[1] === '' && r.small === 4 && r.more === undefined && r.memo === '“생일파티”' && !/“/.test(r.when[1]), '곳 카드(큰 사진+작은 사진 모두, 사진 한 줄 메모는 시각 아래(판 -631), +n 없음(판 -508), 이름 없는 곳 제목 비움): ' + JSON.stringify(r));
  ok(r.big && !r.sv && /\/\s*5$/.test(r.cnt), '곳 카드 사진을 누르면 바로 크게, 그곳 사진 5장만 넘겨 봄(한 곳 화면 안 거침): ' + JSON.stringify(r));
  ok(!r.fol && r.off, '판 -605 사진 보기에선 넘겨도 지도가 안 따라가요(따라가기는 경로 보기에서, 판 -596 시험): ' + JSON.stringify(r));
  noErr(page, '한 곳 화면');
});

// ─── 판 -631: 여행 결과 곳 카드 사진은 안 잘리고, 사진 위에 단추가 없음 (사용자 '사진을 어떻게 넣는거야. 보기 싫다') ───
await test('여행 결과 곳 카드 · 사진 통째로, 이름 남기기는 사진 밑, 작은 칸은 얼굴 자리 (판 -631)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    for (let i = 0; i <= 420; i++) tr.push([34.60 + i * 0.001, 135.50, t0 + i * 60e3, 10]);
    set('track:wp1', tr); set('walkAlbum:wp1', 'album_wp'); set('walkMode:wp1', 'travel'); set('trackName:wp1', '나들이 1일차');
    set('albums', [{ id: 'album_wp', name: '나들이', days: ['wp1'], last: Date.now() - 864e5 }]);
    const mk = async (w, h, fy, hue) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `hsl(${hue},45%,62%)`); g.addColorStop(1, `hsl(${hue},40%,28%)`); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.26, X = w / 2, Y = h * fy; x.fillStyle = '#e0a884'; x.beginPath(); x.ellipse(X, Y, R * .82, R, 0, 0, 7); x.fill(); x.fillStyle = '#2a1c16'; x.beginPath(); x.ellipse(X, Y - R * .75, R * .85, R * .4, 0, 0, 7); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.arc(X + s * R * .32, Y - R * .05, R * .08, 0, 7); x.fill(); } x.lineWidth = R * .06; x.beginPath(); x.arc(X, Y + R * .3, R * .3, .3, 2.8); x.stroke();
      const th = document.createElement('canvas'), k = 160 / Math.max(w, h); th.width = w * k; th.height = h * k; th.getContext('2d').drawImage(c, 0, 0, th.width, th.height); return { blob: await new Promise(z => c.toBlob(z, 'image/jpeg', .85)), thumb: th.toDataURL('image/jpeg', .8) }; };
    // 곳마다: 세로 셀카 한 장 · 세로+가로 두 장 · 아주 긴 사진(9:19) · 파노라마 · 여러 장(얼굴이 아래쪽)
    const G = [[[960, 1280, .62]], [[960, 1280, .6], [1280, 960, .5]], [[592, 1280, .5]], [[1280, 400, .5]], [[960, 1280, .75], [960, 1280, .8], [960, 1280, .8], [1280, 960, .5], [960, 1280, .25]]];
    set('walkSpots:wp1', G.map((_, g) => ({ lat: 34.60 + (30 + g * 80) * 0.001, lng: 135.50, ts: t0 + (30 + g * 80) * 60e3, te: t0 + (50 + g * 80) * 60e3, k: 'stay', ...(g === 1 ? { n: '냇가 식당', un: 1 } : {}) })));
    for (let g = 0; g < G.length; g++) for (let i = 0; i < G[g].length; i++) { const [w, h, fy] = G[g][i]; await __T.photoPut({ id: `wp${g}_${i}`, t: 'wp1', ts: t0 + (32 + g * 80 + i * 3) * 60e3, lat: 34.60 + (30 + g * 80) * 0.001, lng: 135.50, ...(g === 0 ? { m: '오랜만에 다 같이 나와서 고기도 굽고 하루 종일 웃다가 온 날 https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' } : {}), ...await mk(w, h, fy, 100 + g * 50 + i * 20) }); } });
  await page.goto(BASE + '?my=1&t=album_wp&all=1'); await sleep(1500);
  const look = (capH = 60) => page.evaluate(async capH => { const w = z => new Promise(y => setTimeout(y, z)); for (const c of document.querySelectorAll('.ts-sc')) { c.scrollIntoView({ block: 'center' }); await w(250); }
    const L = [...document.querySelectorAll('.ts-sc .sc-big img')].map(i => { const b = i.parentNode, s = getComputedStyle(i), r = i.naturalWidth / i.naturalHeight, q = i.clientWidth / i.clientHeight; return { id: i.dataset.pid, cut: s.objectFit === 'cover' && Math.abs(r / q - 1) > .03, blank: s.objectFit === 'contain' && Math.abs(r / q - 1) > .03 && !b.classList.contains('hfit'), h: i.clientHeight, w: i.clientWidth, full: i.clientWidth >= i.closest('.ts-sc').clientWidth - 1 }; });
    const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const over = [...document.querySelectorAll('.ts-sc .sc-add')].filter(a => [...a.closest('.ts-sc').querySelectorAll('img')].some(i => hit(a.getBoundingClientRect(), i.getBoundingClientRect()))).length;
    const small = [...document.querySelectorAll('.ts-sc .sc-two img')].map(i => ({ id: i.dataset.pid, w: i.clientWidth, h: i.clientHeight, pos: i.style.objectPosition, ar: i.naturalWidth / i.naturalHeight }));
    const cap = [...document.querySelectorAll('.ts-sc .sc-cap')].every(c => c.clientHeight <= capH) && [...document.querySelectorAll('.ts-sc .sc-when')].every(e => e.scrollWidth <= e.clientWidth + 1);
    return { L, over, cap, adds: document.querySelectorAll('.ts-sc .sc-add').length, nm: [...document.querySelectorAll('.ts-sc .sc-nm')].map(e => e.textContent), small, wide: document.documentElement.scrollWidth - innerWidth }; }, capH);
  const r = await look();
  if (process.env.SHOT) for (const g of [0, 1, 2, 3, 4]) { await page.evaluate(g => { const i = document.querySelector(`.ts-sc img[data-pid^="wp${g}_"]`); i.closest('.ts-sc').scrollIntoView({ block: 'center' }); }, g); await sleep(300); await page.screenshot({ path: `${process.env.SHOT}${g}.png` }); }
  ok(r.L.length >= 6 && r.L.every(x => !x.cut && !x.blank && x.full && x.h <= 844 * .62 + 1), '큰 사진은 안 잘리고 화면보다 길지 않아요: ' + JSON.stringify(r.L));
  ok(r.L.some(x => x.id === 'wp0_0' && x.h > x.w * 1.3), '세로 사진은 세로 칸: ' + JSON.stringify(r.L));
  ok(r.adds === 4 && r.over === 0 && r.nm.join() === '냇가 식당', '이름 남기기 단추가 사진을 안 덮어요: ' + JSON.stringify(r));
  ok(r.small.length === 4 && r.small.every(x => Math.abs(x.w - x.h) < 2) && r.small.some(x => x.ar < 1 && parseFloat(x.pos.split(' ')[1]) > 60), '작은 칸은 같은 네모, 얼굴이 아래면 아래쪽을 남겨요: ' + JSON.stringify(r.small));
  ok(r.cap, '긴 메모가 있어도 시각·단추 줄은 한 줄');
  ok(r.wide <= 0, '옆으로 안 넘쳐요: ' + r.wide);
  await page.setViewportSize({ width: 320, height: 640 }); await page.reload(); await sleep(1500); const n = await look(92);   // 아주 좁은 화면·큰 글꼴에선 단추가 다음 줄로 내려가도 됨(겹치거나 넘치지만 않게)
 
  ok(n.wide <= 0 && n.over === 0 && n.cap && n.L.every(x => !x.cut && !x.blank), '작은 휴대폰에서도: ' + JSON.stringify(n));
  await page.setViewportSize({ width: 844, height: 390 }); await sleep(500); const t = await look(); ok(t.L.every(x => !x.cut && !x.blank), '화면을 돌려도: ' + JSON.stringify(t.L));
  noErr(page, '곳 카드 사진');
});

// ─── 판 -611: 동영상만 있는 곳의 지도 동그라미(사용자 오사카 경로 보기 캡처 — 사진 없는 흰 동그라미) ───
await test('여행 결과 지도 · 동영상만 있는 곳은 첫 장면 동그라미, 첫 장면도 없으면 작은 점 (판 -611)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    for (let i = 0; i <= 400; i++) tr.push([34.60 + i * 0.001, 135.50, t0 + i * 60e3]);
    set('track:vp1', tr); set('walkAlbum:vp1', 'album_vp'); set('walkMode:vp1', 'travel'); set('trackName:vp1', '오사카 1일차');
    set('albums', [{ id: 'album_vp', name: '오사카', days: ['vp1'], last: Date.now() - 864e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48); const th = cv.toDataURL('image/jpeg', .8);
    const vb = () => new Blob([new Uint8Array(64)], { type: 'video/mp4' });
    set('walkSpots:vp1', [60, 240].map((m, i) => ({ lat: 34.60 + m * 0.001, lng: 135.50, ts: t0 + m * 60e3, te: t0 + (m + 20) * 60e3, k: 'stay', n: 'A' + i, un: 1 })));
    for (const [g, m, thumb] of [['a', 60, th], ['b', 240, '']]) for (let i = 0; i < 3; i++)
      await __T.photoPut({ id: 'vp' + g + i, t: 'vp1', ts: t0 + (m + 2 + i * 6) * 60e3, lat: 34.60 + m * 0.001, lng: 135.50, v: 1, dur: 4, blob: vb(), thumb }); });
  await page.goto(BASE + '?my=1&t=album_vp&all=1'); await sleep(1800);
  const r = await page.evaluate(() => ({ pp: [...document.querySelectorAll('.ts-map .ts-pp b')].map(b => b.style.backgroundImage.slice(0, 16)), dots: document.querySelectorAll('.ts-map .ts-pd').length, pbg: document.querySelectorAll('.ts-map [data-pbg]').length }));
  ok(r.pp.length >= 1 && r.pp.every(x => /^url\("data:image/.test(x)) && r.dots >= 1 && !r.pbg, '동영상 파일을 그림으로 넣어 빈 동그라미가 되면 안 돼요: ' + JSON.stringify(r));
  noErr(page, '동영상 곳 동그라미');
});

// ─── 판 -595: 지도 접기(사용자 '지도가 재밌는 점도 있지만, 사진 보는데 방해도 되네') ───
await test('여행 결과 화면 · 아래로 넘기면 지도가 띠로 줄고, 위로 올리거나 띠를 누르면 다시 커져요 · 넘기던 글은 안 튀어요 (판 -595)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    for (let i = 0; i <= 400; i++) tr.push([29.10 + i * 0.001, 110.44 + i * 0.001, t0 + i * 60e3]);
    set('track:mm1', tr); set('walkAlbum:mm1', 'album_mm'); set('walkMode:mm1', 'travel'); set('trackName:mm1', '장가계 1일차');
    set('albums', [{ id: 'album_mm', name: '장가계', days: ['mm1'], last: Date.now() - 864e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['mm1'], [f]); };
    for (let g = 0; g < 6; g++) for (let i = 0; i < 4; i++) await add(t0 + (g * 60 + 2 + i * 4) * 60e3, 29.10 + g * 0.06 + 0.0001, 110.44 + g * 0.06 + 0.0001, '#' + g + i + '5'); });
  await page.goto(BASE + '?my=1&t=album_mm&all=1'); await sleep(1800);
  const r = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), wr = document.querySelector('.ts-mapw'), mp = document.querySelector('.ts-map'), o = {};
    o.big0 = mp.offsetHeight; o.long = document.documentElement.scrollHeight - innerHeight;
    const step = async (to) => { const a = scrollY, n = 6; for (let i = 1; i <= n; i++) { scrollTo(0, a + (to - a) * i / n); await w(40); } };
    await step(500); await w(50); await step(900); await w(450);
    const card = [...document.querySelectorAll('.ts-sc')].find(c => c.getBoundingClientRect().top > 300);
    o.on = wr.classList.contains('mm-on'); o.small = mp.offsetHeight; o.wrapKept = wr.offsetHeight >= o.big0 - 2;
    const top0 = card && card.getBoundingClientRect().top;
    await step(820); await w(450); o.off = !wr.classList.contains('mm-on') && mp.offsetHeight >= o.big0 - 2; o.noJump = card ? Math.abs(card.getBoundingClientRect().top - top0 - 80) < 3 : false;
    await step(1100); await w(450); o.on2 = wr.classList.contains('mm-on');
    mp.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await w(450); o.tap = !wr.classList.contains('mm-on') && mp.offsetHeight >= o.big0 - 2;
    scrollTo(0, 0); await w(450); o.top = !wr.classList.contains('mm-on') && wr.style.height === ''; return o; });
  // 점검자: 기록 보기(viewMyOne)도 같게
  await page.goto(BASE + '?my=1&t=mm1'); await sleep(1800);
  const v = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), wr = document.querySelector('.vw-mapw'), mp = wr && wr.querySelector('.mapbox'); if (!wr || getComputedStyle(wr).position !== 'sticky') return { skip: 1 };
    const h0 = mp.offsetHeight, top = wr.getBoundingClientRect().top + scrollY - 60; for (let i = 1; i <= 12; i++) { scrollTo(0, top + i * 40); await w(40); } await w(450);
    return { on: wr.classList.contains('mm-on') && mp.offsetHeight < h0 * .6 && wr.offsetHeight >= h0 - 2, h0 }; });
  ok(v.skip || v.on, '기록 보기 지도도 띠로: ' + JSON.stringify(v));
  ok(r.long > 1200, '시험 화면이 충분히 길어요: ' + JSON.stringify(r));
  ok(!r.on && !r.on2, '판 -605 여행 결과 사진 보기엔 위에 붙는 지도가 없어 띠도 없어요(지도는 경로 보기): ' + JSON.stringify(r));
  noErr(page, '지도 접기');
});

// ─── 판 -601: 경로 보기 비행 = 둥근 하늘길 + 떠오르는 비행기 ───
await test('경로 보기 · 비행 구간은 곧은 줄 대신 둥근 하늘길로 비행기가 떠올랐다 내려앉아요 (판 -601)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    for (let i = 0; i < 60; i++) tr.push([37.4602 + i * 0.0002, 126.4407 + i * 0.0002, t0 + i * 60e3]);
    for (let i = 0; i < 200; i++) tr.push([34.4320 + i * 0.002, 135.2304 + i * 0.0015, t0 + (180 + i) * 60e3]);
    set('track:fl1', tr); set('walkAlbum:fl1', 'album_fl'); set('walkMode:fl1', 'travel'); set('trackName:fl1', '오사카 1일차');
    set('albums', [{ id: 'album_fl', name: '오사카', days: ['fl1'], last: Date.now() - 864e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['fl1'], [f]); };
    for (let i = 0; i < 4; i++) await add(t0 + (10 + i * 5) * 60e3, 37.4605, 126.4410, '#3a6');
    for (let i = 0; i < 4; i++) await add(t0 + (300 + i * 5) * 60e3, 34.4320 + 120 * 0.002, 135.2304 + 120 * 0.0015, '#a63'); });
  await page.goto(BASE + '?my=1&t=album_fl'); await sleep(1800);
  const r = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), o = {};
    document.querySelector('.ts-map .fs-btn').click(); await w(1200); document.querySelectorAll('.rv-c')[1].click(); await w(2200);
    const g = document.querySelector('.ts-go'); o.plane = !!(g && g.classList.contains('pl')); const tp = g && g.querySelector('.tp'); o.lift = tp ? /translateY\(-[1-9]/.test(tp.style.transform) : false;
    o.ins = !document.querySelector('.rv-ins'); o.zFly = window.__tsMap.getZoom(); await w(3500); o.sky = [...document.querySelectorAll('.leaflet-tsDone-pane path')].some(p => /#(FFD27A|F08A24)/i.test(p.getAttribute('stroke') || ''));
    await w(1800); const mm = window.__tsMap; o.zLand = mm.getZoom(); o.landKm = Math.round(mm.getCenter().distanceTo([34.672, 135.41]) / 1000); return o; });
  ok(r.plane && r.lift && r.sky, '비행기가 하늘길 위로 떠오르고, 지나온 하늘길이 빛나요: ' + JSON.stringify(r));
  ok(r.ins, '판 -612 왼쪽 위 작은 나라 지도는 없어요: ' + JSON.stringify(r));
  ok(r.zLand > r.zFly + 2 && r.landKm < 40, '내려앉으면 지도가 도착한 지역(오사카)으로 한 번 들어가요: ' + JSON.stringify(r));
  noErr(page, '비행 하늘길');
});

// ─── 판 -606: 비행기 안에서 찍은 곳은 하늘에 떠 있음 ───
await test('경로 보기 · 비행기 안에서 찍은 곳에선 내려앉지 않고 떠 있다가 이어서 날아가요 (판 -606)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    for (let i = 0; i < 60; i++) tr.push([37.4602 + i * 0.0002, 126.4407 + i * 0.0002, t0 + i * 60e3]);
    for (let i = 0; i < 200; i++) tr.push([34.4320 + i * 0.002, 135.2304 + i * 0.0015, t0 + (180 + i) * 60e3]);
    set('track:fa1', tr); set('walkAlbum:fa1', 'album_fa'); set('walkMode:fa1', 'travel'); set('trackName:fa1', '오사카 1일차');
    set('walkSpots:fa1', [{ k: 'star', n: '비행 중', lat: 35.9, lng: 130.9, ts: t0 + 110 * 60e3, te: t0 + 114 * 60e3 }, { k: 'star', n: '창밖 구름', lat: 35.8, lng: 131.2, ts: t0 + 117 * 60e3, te: t0 + 118 * 60e3 }]);
    set('albums', [{ id: 'album_fa', name: '오사카', days: ['fa1'], last: Date.now() - 864e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['fa1'], [f]); };
    for (let i = 0; i < 4; i++) await add(t0 + (10 + i * 5) * 60e3, 37.4605, 126.4410, '#3a6');
    await add(t0 + 111 * 60e3, 35.9, 130.9, '#36a');
    for (let i = 0; i < 4; i++) await add(t0 + (300 + i * 5) * 60e3, 34.4320 + 120 * 0.002, 135.2304 + 120 * 0.0015, '#a63'); });
  await page.goto(BASE + '?my=1&t=album_fa'); await sleep(1800); if (process.env.SHOT) await page.exposeFunction('__shot', () => page.screenshot({ path: process.env.SHOT }));
  const r = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), o = {}, lift = () => { const g = document.querySelector('.ts-go'), tp = g && g.querySelector('.tp'); return g && g.classList.contains('pl') && tp ? +((tp.style.transform.match(/translateY\((-?[\d.]+)px/) || [])[1] || 0) : null; };
    document.querySelectorAll('.ts-seg button')[1].click(); await w(1200); const C = () => [...document.querySelectorAll('.rv-c')]; o.n = C().length; o.names = C().map(c => c.textContent.slice(0, 12));
    const mid = C().findIndex(c => c.textContent.includes('비행 중')); o.mid = mid; if (mid < 1) return o;
    C()[mid].click(); await w(5600); o.hover = lift(); o.z = window.__tsMap.getZoom(); { const V = [...document.querySelectorAll('.ts-map .ts-pin')].filter(e => getComputedStyle(e).visibility !== 'hidden'); o.vis = V.length; o.lbs = document.querySelectorAll('.ts-pin .lb').length;
      const c = V.find(e => e.classList.contains('cur') && e.classList.contains('ts-pp')), b = c && c.querySelector('b').getBoundingClientRect(), p = document.querySelector('.ts-go .tp').getBoundingClientRect(); o.gap = b ? Math.round(p.top - b.bottom) : null; }
    if (window.__shot) await window.__shot();
    { const c = document.querySelector('.ts-pp.cur'), m = window.__tsMap, p0 = m.latLngToContainerPoint([35.9, 130.9]); m.panBy([0, p0.y - 150], { animate: false }); await w(900); const b = c.querySelector('b').getBoundingClientRect(), p = document.querySelector('.ts-go .tp').getBoundingClientRect(); o.low = Math.round(Math.max(p.top - b.bottom, b.top - p.bottom)); }
    C()[mid + 1].click(); await w(700); o.chain0 = lift(); await w(5000); o.chain = lift();   /* 점검자: 하늘 위 곳이 둘 이어져도(30km) 내려앉지 않음 */
    C()[mid + 2].click(); await w(700); o.startUp = lift(); await w(5200); o.landed = lift();
    C()[mid].click(); await w(900); o.backHover = lift(); return o; });
  ok(r.mid >= 1, '비행 중 곳 카드가 있어요: ' + JSON.stringify(r));
  ok(r.hover !== null && r.hover < -25 && r.z < 9.5, '비행기 안 곳에 닿아도 비행기는 하늘에 떠 있고 지도는 하늘길 전체 그대로: ' + JSON.stringify(r));
  ok(r.vis === 1 && r.lbs === 0 && r.gap !== null && r.gap > -14, '판 -613 나라가 보일 만큼 멀면 지금 사진만, 비행기가 사진을 안 가려요: ' + JSON.stringify(r)); ok(r.low > -14, '위에 자리가 없으면 사진은 아래로: ' + JSON.stringify(r));
  ok(r.chain0 !== null && r.chain0 < -25 && r.chain !== null && r.chain < -25, '비행기 안 곳이 둘 이어져도 그 사이는 하늘에 떠 있어요: ' + JSON.stringify(r));
  ok(r.startUp !== null && r.startUp < -20 && (r.landed === null || r.landed > -5), '다음 곳으로는 떠 있는 채로 출발해 내려앉아요: ' + JSON.stringify(r));
  ok(r.backHover !== null && r.backHover < -25, '뒤로 넘겨 비행기 안 곳에 와도 비행기가 떠 있어요: ' + JSON.stringify(r));
  noErr(page, '비행 중 곳');
});

// 판 -607b: 비행기 안 곳이 낀 비행은 하늘길 하나 — 비행기 머리가 프레임마다 확 돌지 않고, 곳에서 곳으로 넘어갈 때도 이어서
await test('경로 보기 · 비행기 안 곳을 지날 때 비행기가 떨리지 않고 한 하늘길로 이어 날아요 (판 -607b)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    for (let i = 0; i < 60; i++) tr.push([37.4602 + i * 0.0002 + (i % 2) * 0.0004, 126.4407 + i * 0.0002, t0 + i * 60e3]);   // 공항 GPS 흔들림
    for (let i = 0; i < 200; i++) tr.push([34.4320 + i * 0.002 + (i % 2) * 0.001, 135.2304 + i * 0.0015, t0 + (180 + i) * 60e3]);
    set('track:fb1', tr); set('walkAlbum:fb1', 'album_fb'); set('walkMode:fb1', 'travel'); set('trackName:fb1', '오사카 1일차');
    set('walkSpots:fb1', [{ k: 'star', n: '비행 중', lat: 35.9, lng: 130.9, ts: t0 + 110 * 60e3, te: t0 + 114 * 60e3 }, { k: 'star', n: '창밖 구름', lat: 35.2, lng: 132.6, ts: t0 + 140 * 60e3, te: t0 + 141 * 60e3 }]);
    set('albums', [{ id: 'album_fb', name: '오사카', days: ['fb1'], last: Date.now() - 864e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['fb1'], [f]); };
    for (let i = 0; i < 4; i++) await add(t0 + (10 + i * 5) * 60e3, 37.4605, 126.4410, '#3a6');
    for (let i = 0; i < 4; i++) await add(t0 + (300 + i * 5) * 60e3, 34.4320 + 120 * 0.002, 135.2304 + 120 * 0.0015, '#a63'); });
  await page.goto(BASE + '?my=1&t=album_fb'); await sleep(1800);
  const r = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), o = { dA: [], lift: [] }, C = () => [...document.querySelectorAll('.rv-c')];
    let run = true, last = null; const ang = () => { const g = document.querySelector('.ts-go.pl .tp'); const m = g && /rotate\((-?[\d.]+)deg/.exec(g.style.transform); return m ? +m[1] : null; };
    const tick = () => { if (!run) return; const a = ang(); if (a != null && last != null) o.dA.push(Math.abs(((a - last + 540) % 360) - 180)); last = a; requestAnimationFrame(tick); };
    document.querySelectorAll('.ts-seg button')[1].click(); await w(1200); const mid = C().findIndex(c => c.textContent.includes('비행 중')); o.mid = mid; if (mid < 1) return o;
    C()[mid - 1].click(); await w(3500); requestAnimationFrame(tick);
    const gap = () => { const g = document.querySelector('.ts-go'), c = document.querySelector('.leaflet-marker-icon.cur'); if (!g || !c) return null; const a = g.getBoundingClientRect(), b = c.getBoundingClientRect(); return Math.round(Math.hypot(a.x + a.width / 2 - b.x - b.width / 2, a.y + a.height / 2 - b.y - b.height / 2)); };
    C()[mid].click(); await w(5200); o.gap1 = gap(); C()[mid + 1].click(); await w(5200); o.gap2 = gap(); C()[mid + 2].click(); await w(5000); run = false;
    C()[mid - 1].click(); await w(3000); C()[mid + 1].click(); await w(400); const g0 = document.querySelector('.ts-go'); o.skipStart = g0 ? Math.round(window.__tsMap.latLngToContainerPoint(window.__tsMap.getCenter()).x) : null; await w(5200); o.gap3 = gap();
    o.max = Math.max(...o.dA); o.frames = o.dA.length; return o; });
  ok(r.mid >= 1 && r.frames > 60, '비행 장면을 지나가요: ' + JSON.stringify({ mid: r.mid, frames: r.frames }));
  ok(r.max < 14, '비행기 머리가 한 프레임에 크게 돌지 않아요(떨림 없음): 가장 큰 ' + r.max);
  ok(r.gap1 != null && r.gap1 < 24 && r.gap2 != null && r.gap2 < 24 && r.gap3 != null && r.gap3 < 24, '하늘에 떠 있는 비행기는 그 곳 핀 자리에(건너뛰어 와도): ' + JSON.stringify([r.gap1, r.gap2, r.gap3]));
  noErr(page, '하늘길 하나');
});

// ─── 판 -618: 여행 요약 한 장(사용자 '요약페이지인데. 한페이지가 아냐?' · '경로지도와 사진을 다 활용해봐' · '일본 여행이면, 한반도와 일본섬이 보여야지 않나?' → 시안 → '해봐') ───
await test('여행 요약 · 누런 방 사진은 대표가 안 되고, 다닌 도시마다 사진이 붙고, 이름은 사진 밑 · 선은 안 겹침 (판 -619)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = new Date('2025-04-01T09:00:00+09:00').getTime(), H = 36e5, id = 'walk_k0', tr = [], add = (la, ln, t) => tr.push([la, ln, t, 30, 1]);
    const O = [34.67, 135.50], K = [35.01, 135.70], P = [[O, 0], [[34.672, 135.505], 3], [[34.674, 135.501], 6], [[34.675, 135.506], 9], [K, 14]];   // 오사카 세 곳(이름 있음) · 호텔 · 교토(이름 없음)
    for (const [q, h] of P) for (let i = 0; i < 12; i++) add(q[0] + i * 1e-5, q[1], T0 + h * H + i * 5 * 6e4); tr.sort((a, b) => a[2] - b[2]); set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('walkAlbum:' + id, 'album_k'); set('walkTz:' + id, 'Asia/Seoul');
    const pic = (kind, n) => { const c = document.createElement('canvas'); c.width = 60; c.height = 80; const g = c.getContext('2d'); if (kind === 'warm') { g.fillStyle = '#b9783f'; g.fillRect(0, 0, 60, 80); g.fillStyle = '#8a5528'; for (let i = 0; i < 9; i++) g.fillRect(i * 7, 10 + i * 6, 5, 22); } else { g.fillStyle = '#6fa8ea'; g.fillRect(0, 0, 60, 30); g.fillStyle = `hsl(${n * 40 % 360} 30% 45%)`; g.fillRect(0, 30, 60, 50); g.fillStyle = '#d9a184'; g.fillRect(24 + n % 5, 34, 9, 12); } return c; };
    for (const [j, [q, h]] of P.entries()) for (let i = 0; i < 5; i++) { const c = pic(j === 3 ? 'warm' : 'sky', j * 5 + i); await __T.photoPut({ id: `k${j}_${i}`, t: id, ts: T0 + h * H + i * 9 * 6e4, lat: q[0] + i * 1e-5, lng: q[1], thumb: c.toDataURL('image/png'), blob: await new Promise(z => c.toBlob(z, 'image/png')) }); }
    const sp = (j, n) => ({ k: 'stay', un: 1, n, lat: P[j][0][0], lng: P[j][0][1], ts: T0 + P[j][1] * H, te: T0 + (P[j][1] + 1) * H }); set('walkSpots:' + id, [sp(0, '전망대'), sp(1, '토끼족 민속 박물관'), sp(2, '아주기다란이름의오래된가게본점'), sp(3, '어느 호텔')]); set('albums', [{ id: 'album_k', name: '두 도시', days: [id], last: T0 }]); set('coverAuto:album_k', { id: 'k3_2', n: 25 }); });
  await page.goto(BASE + '?my=1&t=album_k'); await page.waitForFunction(() => window.__tsSy && window.__tsSy.state.done && document.querySelector('.sy-cd.on'), null, { timeout: 12000 }); await sleep(300);
  const r = await page.evaluate(() => { const E = [...document.querySelectorAll('.sy-cd')], R = E.map(e => { const a = e.querySelector('img').getBoundingClientRect(), b = e.querySelector('b'), z = b && (() => { const g = document.createRange(); g.selectNodeContents(b); return g.getBoundingClientRect(); })(); return { id: e.dataset.sid, n: b ? b.textContent : '', un: !b || z.top >= a.bottom, inn: !b || (z.left >= 0 && z.right <= innerWidth), o: b ? b.scrollWidth <= b.clientWidth + 1 : true }; }); return { R, hero: document.querySelector('.sy-up img').dataset.pid, ca: JSON.parse(localStorage.getItem('coverAuto:album_k')) }; });
  ok(!/^k3_/.test(r.hero) && r.ca.v === 2 && r.ca.id === r.hero, '누런 호텔 방 사진이 예전에 대표로 골라졌으면 한 번 바꿔요: ' + JSON.stringify(r.ca));
  ok(r.R.some(x => /^k4_/.test(x.id)) || /^k4_/.test(r.hero), '이름을 안 남긴 다른 도시(교토)도 사진이 붙어요: ' + JSON.stringify(r.R)); ok(!r.R.some(x => /^k3_/.test(x.id)), '호텔 사진은 길 위에 안 붙어요');
  ok(r.R.length >= 3 && r.R.every(x => x.un && x.inn && x.o), '이름은 사진 밑에, 화면 안에: ' + JSON.stringify(r.R));
  await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('coverAuto:album_k')); localStorage.setItem('coverAuto:album_k', JSON.stringify({ ...a, id: 'k1_3' })); }); await page.reload(); await page.waitForFunction(() => window.__tsSy && window.__tsSy.state.done, null, { timeout: 12000 });
  ok(await page.evaluate(() => document.querySelector('.sy-up img').dataset.pid) === 'k1_3', '새로 고른 뒤에는 보여 주던 대표 사진을 그대로 둬요');
  // 판 -621: 별표 넉 장이 다 한 도시(오사카)여도 떨어진 교토 사진이 같이 · 직접 고른 대표가 누런 방 사진이면 '대표 사진 바꾸기'(누를 때만), 되돌리기
  await page.evaluate(async () => { for (const p of await __T.photoList('album_k')) if (/^k[012]_[12]$/.test(p.id)) await __T.photoPut({ ...p, star: 1 }); localStorage.setItem('walkCover:album_k', '"k3_2"'); }); await page.reload();
  await page.waitForFunction(() => window.__tsSy && window.__tsSy.state.done && document.querySelector('.sy-dq'), null, { timeout: 12000 });
  const dq = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), h = () => document.querySelector('.sy-up img').dataset.pid, o = { cd: [...document.querySelectorAll('.sy-cd')].map(e => e.dataset.sid), h0: h(), wc0: localStorage.getItem('walkCover:album_k') }; document.querySelector('.sy-dq button').click(); await w(300); o.h1 = h(); o.wc1 = localStorage.getItem('walkCover:album_k'); document.querySelector('.mv-undo button').click(); await w(600); o.h2 = h(); o.dq2 = !!document.querySelector('.sy-dq'); o.log = JSON.parse(localStorage.getItem('errLog') || '[]').some(x => /여행 요약 상태: 대표 직접/.test(x.m)); return o; });
  ok(dq.cd.some(x => /^k4_/.test(x)) && dq.cd.some(x => /^k[012]_[12]$/.test(x)), '별표가 한 도시에 몰려도 다른 도시 사진이 같이: ' + dq.cd.join());
  ok(dq.h0 === 'k3_2' && dq.wc0 === '"k3_2"' && !/^k3_/.test(dq.h1) && !dq.wc1 && dq.h2 === 'k3_2' && !dq.dq2 && dq.log, '직접 고른 대표는 누를 때만 바꾸고 되돌려요: ' + JSON.stringify(dq));
  // 점검자: 직접 고른 누런 사진이라도 호텔·공항 사진이 아니면 안 물음 · 별표는 한 곳에만 있어도 빠지지 않음 · 되돌리기가 새로 고른 대표를 안 덮음
  await page.evaluate(async () => { localStorage.removeItem('cvKeep:album_k'); const S = JSON.parse(localStorage.getItem('walkSpots:walk_k0')); localStorage.setItem('walkSpots:walk_k0', JSON.stringify(S.filter(x => !/호텔/.test(x.n)))); for (const p of await __T.photoList('album_k')) { const q = { ...p }; delete q.star; if (/^k0_/.test(p.id)) q.star = 1; if (/^k4_/.test(p.id)) { q.lat = 34.67; q.lng = 135.5; } await __T.photoPut(q); } window.__S0 = 1; localStorage.setItem('k4old', JSON.stringify(S)); }); await page.reload();
  await page.waitForFunction(() => window.__tsSy && window.__tsSy.state.done, null, { timeout: 12000 }); await sleep(1500);
  const nq = await page.evaluate(() => ({ dq: !!document.querySelector('.sy-dq'), st: [...document.querySelectorAll('.sy-cd')].map(e => e.dataset.sid) })); ok(!nq.dq, '노을·음식처럼 누런 사진을 직접 고른 것은 안 물어요'); ok(nq.st.some(x => /^k0_/.test(x)) && nq.st.length >= 3, '별표는 앞세워 붙어요: ' + nq.st.join());
  await page.evaluate(async () => { localStorage.setItem('walkSpots:walk_k0', localStorage.getItem('k4old')); localStorage.removeItem('k4old'); for (const p of await __T.photoList('album_k')) if (/^k4_/.test(p.id)) await __T.photoPut({ ...p, lat: 35.01, lng: 135.7 }); });
  const qn = await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = c.height = 8; const u = c.toDataURL(); const F = await Promise.all([...Array(300)].map((_, i) => __T.phFeat({ id: 'zz' + i, thumb: u }))); return F.filter(Boolean).length; }); ok(qn === 300, '사진 수백 장도 차례로 다 읽어요: ' + qn);
  await page.evaluate(async () => { for (const p of await __T.photoList('album_k')) if (p.star) { const q = { ...p }; delete q.star; await __T.photoPut(q); } localStorage.removeItem('walkCover:album_k'); localStorage.removeItem('cvKeep:album_k'); });
  // 점검자: 못 읽은 사진이 많으면 바꾸지도 기억하지도 않음 · 첫 화면(얕게)은 예전 대표 그대로 · 좁은 화면에서도 사진 넉 장 · 그림 글자가 안 깨짐
  const q = await page.evaluate(async () => { const P = (await __T.photoList('album_k')).filter(p => !__T.isVid(p)); await Promise.all(P.map(p => __T.phFeat(p))); localStorage.setItem('coverAuto:album_k', JSON.stringify({ id: 'k3_2', n: 25 })); const shallow = __T.coverId('album_k', P); localStorage.setItem('coverAuto:album_k', JSON.stringify({ id: 'k3_2', n: 25 })); const keep = new Map(__T.PHR); P.slice(1).forEach(p => __T.PHR.set(p.id, null)); const few = __T.coverAutoGet('album_k', P, true), mem = JSON.parse(localStorage.getItem('coverAuto:album_k')); keep.forEach((v, k) => __T.PHR.set(k, v)); const S = JSON.parse(localStorage.getItem('walkSpots:walk_k0')); S[0].n = '전망대' + '😀'.repeat(12); localStorage.setItem('walkSpots:walk_k0', JSON.stringify(S)); return { shallow, few: few.id, mem }; });
  ok(!/^k3_/.test(q.shallow), '판 -622 작은 여행은 첫 화면에서도 예전에 고른 누런 사진을 다시 봐요: ' + q.shallow); ok(q.few === 'k3_2' && !q.mem.v, '사진을 다 못 읽었으면 대표를 안 바꿔요: ' + JSON.stringify(q));
  await page.setViewportSize({ width: 320, height: 568 }); await page.reload(); await page.waitForFunction(() => window.__tsSy && window.__tsSy.state.done, null, { timeout: 12000 }); await sleep(400);
  const sm = await page.evaluate(() => [...document.querySelectorAll('.sy-cd')].map(e => e.textContent)); ok(sm.length >= 3 && !sm.some(x => /\ufffd|[\ud800-\udbff](?![\udc00-\udfff])/.test(x)), '작은 휴대폰에서도 사진이 줄지 않고 그림 글자가 안 깨져요: ' + JSON.stringify(sm));
});
await test('대표 사진 · 얼굴 찾기가 되는 앱은 빨간 다리를 사람으로 안 보고 사람 사진을 앞세움, 웹·예전 앱은 예전대로 (판 -665)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => {
    const pic = k => { const c = document.createElement('canvas'); c.width = 96; c.height = 72; const g = c.getContext('2d'); g.fillStyle = '#6fa8ea'; g.fillRect(0, 0, 96, 22);
      if (k === 'br') { g.fillStyle = '#964632'; g.fillRect(0, 22, 96, 50); g.fillStyle = '#4d7a45'; g.fillRect(0, 40, 14, 32); }   // 그늘진 붉은 철골 + 담쟁이 (성산대교 사진처럼)
      else { g.fillStyle = '#4d7a45'; g.fillRect(0, 22, 96, 50); g.fillStyle = '#d9a184'; g.fillRect(30, 26, 12, 14); g.fillRect(54, 26, 12, 14); }   // 잔디 위 두 사람
      return c; };
    const mk = async (id, k) => { const c = pic(k), blob = await new Promise(z => c.toBlob(z, 'image/jpeg', 0.92)); return { id, ts: Date.now(), thumb: c.toDataURL('image/jpeg', 0.92), blob }; };
    const w = await __T.phFeat(await mk('fcA', 'br')), web = { on: __T.faceOn(), sk: w.sk, fc: w.fc };
    let calls = 0; window.mdNativeFaces = { find: async b64 => { calls++; const im = new Image(); im.src = 'data:image/jpeg;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(Math.round(im.width * 0.37), Math.round(im.height * 0.45), 1, 1).data; return { n: d[0] > 190 ? 2 : 0, big: 0.02 }; } };   // 앱 흉내: 사람 자리에 살빛이면 얼굴 둘
    const A = await mk('fcA2', 'br'), B = await mk('fcB2', 'pp'), fa = await __T.phFeat(A), fb = await __T.phFeat(B), V = __T.coverVals([A, B]);
    localStorage.setItem('coverAuto:album_fc', JSON.stringify({ id: 'fcA2', n: 2, v: 2 }));   // 예전 살빛 셈으로 붉은 다리를 골라 둔 기억
    const re = __T.coverAutoGet('album_fc', [A, B], true).id, mem = JSON.parse(localStorage.getItem('coverAuto:album_fc')), re2 = __T.coverAutoGet('album_fc', [A, B], true).id;
    const n0 = calls; await __T.faceOf(A); const again = calls - n0; await new Promise(z => setTimeout(z, 2900)); const kv = await __T.trGet('faces');
    window.mdNativeFaces = { find: () => new Promise(() => {}) };   // 점검자: 휴대폰이 답을 안 줘도 사진 읽기는 끝나요
    const t0 = Date.now(), hang = await __T.phFeat(await mk('fcH', 'pp')), hangMs = Date.now() - t0;
    window.mdNativeFaces = { find: async () => { throw new Error('"MdApp.faces()" is not implemented on android'); } };
    const old = await __T.faceOf(await mk('fcC', 'br'));
    return { web, fa: [fa.sk, fa.fc, fa.sk0], fb: [fb.sk, fb.fc], V, calls, again, kv: kv && [kv.fcA2, kv.fcB2], old, off: __T.faceOn(), re, re2, mem, hang: !!hang && hang.fc == null, hangMs };
  });
  ok(r.hang && r.hangMs < 15000, '얼굴 답이 안 와도 사진 읽기는 12초 안에 끝나요: ' + JSON.stringify([r.hang, r.hangMs]));
  ok(r.re === 'fcB2' && r.re2 === 'fcB2' && r.mem.fc === 1, '살빛으로 골라 둔 대표는 얼굴로 한 번 다시 보고 그 뒤엔 그대로: ' + JSON.stringify([r.re, r.re2, r.mem]));
  ok(!r.web.on && r.web.sk > 0.1 && r.web.fc == null, '웹은 얼굴 찾기 없이 예전 살빛 셈(붉은 철골도 살빛): ' + JSON.stringify(r.web));
  ok(r.fa[1] === 0 && r.fa[0] <= 0.01 && r.fa[2] > 0.1, '얼굴이 없는 붉은 다리 사진은 사람 점수 0: ' + JSON.stringify(r.fa));
  ok(r.fb[1] === 2 && r.fb[0] >= 0.06, '얼굴이 있는 사진은 사람 사진: ' + JSON.stringify(r.fb));
  ok(r.V[1] > r.V[0], '대표 점수: 사람 사진이 붉은 다리보다 높아요: ' + JSON.stringify(r.V));
  ok(r.calls === 2 && r.again === 0 && r.kv && r.kv[0] === 0 && r.kv[1] === 2, '얼굴은 한 번만 세고 휴대폰에 남겨요: ' + JSON.stringify(r));
  ok(r.old === null && !r.off, '예전 판 앱(얼굴 찾기 없음)은 예전 방식으로 돌아가요: ' + JSON.stringify([r.old, r.off]));
});

await test('대표 사진 · 하루 기록도 첫 화면·내 MPD·기록 화면에서 예전에 고른 물건 사진을 다시 보고, 직접 고른 건 그대로 (판 -622)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = new Date(Date.now() - 3 * 864e5).setHours(12, 0, 0, 0);   // 자정에 걸치면 이틀 여행 화면이 열려서 낮 12시로
    const pic = k => { const c = document.createElement('canvas'); c.width = 80; c.height = 60; const g = c.getContext('2d'); if (k) { g.fillStyle = '#b9783f'; g.fillRect(0, 0, 80, 60); g.fillStyle = '#8a5528'; for (let i = 0; i < 9; i++) g.fillRect(i * 8, 10 + i * 4, 5, 22); } else { g.fillStyle = '#6fa8ea'; g.fillRect(0, 0, 80, 24); g.fillStyle = '#4d7a45'; g.fillRect(0, 24, 80, 36); g.fillStyle = '#d9a184'; g.fillRect(34, 30, 9, 10); } return c; };
    for (const [n, id] of [[0, 'walk_o1'], [1, 'walk_o2']]) { const t0 = T0 - n * 864e5, tr = []; for (let i = 0; i < 40; i++) tr.push([36.5 + i * 2e-4, 128.7 + n * .1, t0 + i * 6e4, 30, 1]); set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '하루 여행 ' + (n + 1)); set('walkTz:' + id, 'Asia/Seoul');
      for (let k = 0; k < 7; k++) { const c = pic(k !== 5), b = await new Promise(z => c.toBlob(z, 'image/jpeg', .9)); await __T.photoPut({ id: id + '_' + k, t: id, ts: t0 + k * 3e5, lat: 36.5 + k * 1e-3, lng: 128.7 + n * .1, blob: b, thumb: c.toDataURL('image/jpeg', .9) }); } set('coverAuto:' + id, { id: id + '_3', n: 7 }); }
    set('walkCover:walk_o2', 'walk_o2_2'); set('homeStyle', 'map'); set('homeMapNew', 1); });
  const want = await page.evaluate(async () => { const o = {}; for (const id of ['walk_o1_5', 'walk_o1_3', 'walk_o2_2']) { const t = id.slice(0, 7); o[id] = (await __T.photoList(t)).find(p => p.id === id).thumb; } return o; });
  await page.goto(BASE); await page.waitForFunction(() => document.querySelector('.c-st[data-t="walk_o1"] .im'), null, { timeout: 12000 });
  const bg = t => page.evaluate(t => document.querySelector(`.c-st[data-t="${t}"] .im`).style.backgroundImage, t);
  ok((await bg('walk_o1')).includes(want['walk_o1_5']), '첫 화면 하루 기록 카드는 풍경 사진'); ok((await bg('walk_o2')).includes(want['walk_o2_2']), '직접 고른 대표는 첫 화면에서도 그대로');
  ok(await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('coverAuto:walk_o1')); return a.id === 'walk_o1_5' && a.v === 2; }), '한 번 다시 보고 기억해요');
  await page.evaluate(() => localStorage.setItem('coverAuto:walk_o1', JSON.stringify({ id: 'walk_o1_3', n: 7 }))); await page.goto(BASE + '?my=1&t=walk_o1'); await page.waitForFunction(() => document.querySelector('.sy-up img'), null, { timeout: 9000 });
  ok(await page.evaluate(() => document.querySelector('.sy-up img').dataset.pid) === 'walk_o1_5', '기록 화면 맨 위도 풍경 사진');
  await page.evaluate(() => localStorage.removeItem('coverAuto:walk_o1')); await page.goto(BASE + '?my=1'); await page.waitForFunction(() => { const a = JSON.parse(localStorage.getItem('coverAuto:walk_o1') || 'null'); return a && a.id === 'walk_o1_5'; }, null, { timeout: 15000 });
  ok(await page.evaluate(() => !localStorage.getItem('coverAuto:walk_o2')?.includes('"v":2')), '직접 고른 기록은 건드리지 않아요');
  const seen = await page.evaluate(() => { const P = [...Array(60)].map((_, i) => ({ id: 'q' + i, t: 'walk_q', ts: i })); localStorage.setItem('coverAuto:walk_q', JSON.stringify({ id: 'q3', n: 60 })); const a = __T.cvShow('walk_q', P).id; localStorage.setItem('coverAuto:walk_q', JSON.stringify({ id: 'q9', n: 60, v: 2 })); const b = __T.cvShow('walk_q', P).id; localStorage.setItem('walkCover:walk_q', '"q20"'); const c = __T.cvShow('walk_q', P).id; localStorage.removeItem('walkCover:walk_q'); localStorage.removeItem('coverAuto:walk_q'); return [a, b, c].join(); });
  ok(seen === 'q3,q3,q20', '보고 있는 목록의 사진은 저절로 안 바뀌고 직접 고르면 바로: ' + seen);
});
await test('대표 사진 · 방 안 물건 사진 두 장만 대표에서 한 번 풀고, 다른 직접 고른 대표는 그대로, 되돌리기 (판 -623)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = new Date('2025-04-01T09:00:00+09:00').getTime(), days = [];
    const pic = k => { const c = document.createElement('canvas'); c.width = 80; c.height = 60; const g = c.getContext('2d'); if (k) { g.fillStyle = '#b9783f'; g.fillRect(0, 0, 80, 60); g.fillStyle = '#8a5528'; for (let i = 0; i < 9; i++) g.fillRect(i * 8, 10 + i * 4, 5, 22); } else { g.fillStyle = '#6fa8ea'; g.fillRect(0, 0, 80, 24); g.fillStyle = '#4d7a45'; g.fillRect(0, 24, 80, 36); g.fillStyle = '#d9a184'; g.fillRect(34, 30, 9, 10); } return c; };
    for (let d = 0; d < 2; d++) { const id = 'walk_f' + d, t0 = T0 + d * 864e5, tr = []; for (let i = 0; i < 40; i++) tr.push([29.1 + i * 2e-3, 110.4 + d * .05, t0 + i * 6e4, 30, 1]); set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('walkTz:' + id, 'Asia/Seoul'); set('walkAlbum:' + id, 'album_f'); days.push(id);
      for (let k = 0; k < 5; k++) { const c = pic(k === 2), b = await new Promise(z => c.toBlob(z, 'image/jpeg', .9)); await __T.photoPut({ id: d === 1 && k === 2 ? 't8kj44f9g6' : id + '_' + k, t: id, ts: t0 + k * 5e5, lat: 29.1 + k * 1e-2, lng: 110.4 + d * .05, blob: b, thumb: c.toDataURL('image/jpeg', .9) }); } }
    set('albums', [{ id: 'album_f', name: '장가계', days, createdAt: T0 }]); set('walkCover:album_f', 't8kj44f9g6'); set('cvKeep:album_f', 't8kj44f9g6'); set('walkCover:walk_f0', 'walk_f0_1'); set('coverAuto:album_f', { id: 't8kj44f9g6', n: 10 }); localStorage.removeItem('cvFree623'); });
  await page.goto(BASE + '?my=1&t=album_f'); await page.waitForFunction(() => window.__tsSy && window.__tsSy.state.done && document.querySelector('.mv-undo button'), null, { timeout: 12000 });
  await page.reload(); await page.waitForFunction(() => window.__tsSy && window.__tsSy.state.done && document.querySelector('.mv-undo button'), null, { timeout: 12000 });   // 한 번 놓쳐도 다시 뜸
  const r = await page.evaluate(async () => { const h = () => document.querySelector('.sy-up img').dataset.pid, o = { h1: h(), wc: localStorage.getItem('walkCover:album_f'), other: localStorage.getItem('walkCover:walk_f0') }; document.querySelector('.mv-undo button').click(); await new Promise(z => setTimeout(z, 600)); o.h2 = h(); return o; });
  ok(r.h1 !== 't8kj44f9g6' && !r.wc && r.other === '"walk_f0_1"' && r.h2 === 't8kj44f9g6', '그 사진만 풀고 되돌리기도 돼요: ' + JSON.stringify(r));
  await page.reload(); await page.waitForFunction(() => window.__tsSy && window.__tsSy.state.done, null, { timeout: 12000 }); ok(await page.evaluate(() => document.querySelector('.sy-up img').dataset.pid) === 't8kj44f9g6', '되돌린 뒤엔 다시 안 풀어요');
});
await test('대표 사진 · 고른 사진이 지워졌으면 다시 골라요 · 새 판 글은 최신이면 안 남아요 (판 -624)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const pic = k => { const c = document.createElement('canvas'); c.width = 80; c.height = 60; const g = c.getContext('2d'); if (k) { g.fillStyle = '#b9783f'; g.fillRect(0, 0, 80, 60); g.fillStyle = '#8a5528'; for (let i = 0; i < 9; i++) g.fillRect(i * 8, 10 + i * 4, 5, 22); } else { g.fillStyle = '#6fa8ea'; g.fillRect(0, 0, 80, 24); g.fillStyle = '#4d7a45'; g.fillRect(0, 24, 80, 36); g.fillStyle = '#d9a184'; g.fillRect(34, 30, 9, 10); } return c.toDataURL('image/jpeg', .9); };
    const go = async (n, hand) => { const t = 'album_g' + n + (hand || ''), P = [...Array(n)].map((_, i) => ({ id: t + i, t, ts: 1e12 + i * 6e5, thumb: pic(i % 7 !== 5) })), set = (k, v) => localStorage.setItem(k, JSON.stringify(v)); set('coverAuto:' + t, { id: P[0].id, n }); if (hand) set('walkCover:' + t, hand === 'has' ? P[1].id : hand); await __T.coverPrep(t, P, 8000, true); const id = __T.coverId(t, P); return id === null ? null : id === P[0].id ? 'old' : (P.findIndex(p => p.id === id) % 7 === 5 ? 'view' : 'hand'); };
    return [await go(10, 'gone1'), await go(60, 'gone2'), await go(10, 'has'), await go(10, 'none'), localStorage.getItem('walkCover:album_g10gone1')]; });
  ok(JSON.stringify(r) === JSON.stringify(['view', 'view', 'hand', null, '"gone1"']), '지워진 대표는 다시 고르고, 있는 대표·일부러 뺀 것은 그대로: ' + JSON.stringify(r));
  const u = await page.evaluate(() => { const V = window.MPD_VER, f = o => { localStorage.setItem('mdUpErr', typeof o === 'string' ? o : JSON.stringify(o)); return __T.updErrNote(); }, a = [f('받기 · Failed to fetch'), f({ v: V, at: Date.now() - 2 * 864e5, l: Date.now() - 2 * 864e5 + 1e5, n: 5 }), f({ v: V, at: Date.now(), l: Date.now(), n: 9 }), f({ v: 'x', at: 1, l: 1e12, n: 9 }), f({ v: V, at: Date.now() - 2 * 864e5, l: Date.now(), n: 4 })]; localStorage.removeItem('mdUpErr'); __T.updFail(); __T.updFail(); a.push(JSON.parse(localStorage.getItem('mdUpErr')).n); localStorage.removeItem('mdUpErr'); return a; });
  ok([0, 1, 3].every(i => u[i] === '') && /다시 받기/.test(u[2]) && /다시 받기/.test(u[4]) && u[5] === 2, '방금 못 받았으면 바로 다시 받기, 지난 일·다른 판 것은 안 남아요(판 -691): ' + JSON.stringify(u));
});
await test('하루짜리 여행·데이트·일상도 요약 한 장 · 운동과 사진 없는 하루·여행에 묶인 하루는 예전 화면 (판 -626)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = new Date('2026-10-04T10:00:00+09:00').getTime(), c = document.createElement('canvas'); c.width = 80; c.height = 60; const g = c.getContext('2d'); g.fillStyle = '#6fa8ea'; g.fillRect(0, 0, 80, 60); const th = c.toDataURL('image/jpeg'), b = await (await fetch(th)).blob();
    for (const [t, m, ph] of [['walk_d1', 'travel', 1], ['walk_d2', 'date', 1], ['walk_d3', 'run', 1], ['walk_d4', 'travel', 0], ['walk_d5', 'travel', 1], ['walk_d6', 'trek', 1], ['walk_d7', 'trek', 0]]) { s('track:' + t, [...Array(90)].map((_, i) => [37.5 + i * .0004, 126.9 + i * .0003, T0 + i * 6e4, 20, 1])); s('walkMode:' + t, m); s('trackName:' + t, '시험 ' + t); s('walkTz:' + t, 'Asia/Seoul'); if (ph) for (const k of [10, 12, 60, 62]) await __T.photoPut({ id: t + k, t, ts: T0 + k * 6e4, lat: 37.5 + k * .0004, lng: 126.9 + k * .0003, blob: b, thumb: th }); }
    s('walkAlbum:walk_d5', 'album_zz'); s('modeUndo', { t: 'walk_d2', k: 'run', at: Date.now() }); });
  const at = async t => { await page.goto(BASE + '?my=1'); await page.goto(BASE + '?my=1&t=' + t); await page.waitForFunction(() => document.querySelector('.ts-sy h1, .vw-ttl'), null, { timeout: 15000 }); await sleep(500); return !!(await page.$('.ts-sy')); };
  const r = []; for (const t of ['walk_d3', 'walk_d4', 'walk_d5', 'walk_d7', 'walk_d6', 'walk_d1', 'walk_d2']) r.push(await at(t));
  ok(JSON.stringify(r) === '[false,false,false,false,true,true,true]', '여행·데이트만 요약으로: ' + JSON.stringify(r));
  await page.click('.sy-more'); await sleep(300); const M = await page.evaluate(() => document.querySelector('.sheet-bg').innerText); ok(/종류 되돌리기/.test(M) && /이 기록 지우기/.test(M) && /수정하기/.test(M) && /기록 자세히/.test(M) && !/여행 지우기/.test(M), '예전 화면 메뉴가 다 있어요: ' + M.slice(0, 200)); await page.keyboard.press('Escape'); await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(e => e.remove()));
  await page.click('.sy-nav .t'); await sleep(600); const B = await page.evaluate(() => document.querySelector('.ts-tl').innerText); ok(/10월 4일/.test(B) && !/1일차|여행 시작|여행 끝/.test(B), '하루짜리엔 1일차·여행 시작 줄이 없어요: ' + B.slice(0, 200));
  // 밤 12시를 넘긴 데이트도 하루로 · 여러 줄 메모는 사진 보기에 전체 · '기록 자세히'로 예전 숫자 화면
  await page.evaluate(() => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = new Date('2026-10-04T23:20:00+09:00').getTime(); s('track:walk_d2', [...Array(90)].map((_, i) => [37.5 + i * .0004, 126.9 + i * .0003, T0 + i * 6e4, 20, 1])); s('walkNote:walk_d2', '첫 줄이에요\n둘째 줄이에요'); });
  ok(await at('walk_d2'), '밤 12시를 넘긴 데이트도 요약으로'); await page.click('.sy-nav .t'); await sleep(600); const N = await page.evaluate(() => document.querySelector('.ts-tl').innerText); ok(/둘째 줄이에요/.test(N) && !/2일차|1일차/.test(N), '메모 전체·하루로 한 번만: ' + N.slice(0, 200));
  await page.goto(BASE + '?my=1&t=walk_d2&full=1'); await page.waitForFunction(() => document.querySelector('.vw-ttl'), null, { timeout: 9000 }); ok((await page.getAttribute('.vw-bar a.vb-ib', 'href')).includes('t=walk_d2'), '자세히에서 ‹는 요약으로');
});
// 판 -772: 화면을 그리는 동안(사진 읽기 등을 기다리는 사이) 휴대폰이 보내는 열림 알림(pageshow)이 오면, 예전엔 '화면이 없다'며 듣기를 그만둬서
//   그 뒤로 여행에 묶여도 여행 화면으로 안 바뀌었음(느린 시험 컴퓨터에서 판 749·759 등 가끔 실패)
await test('하루 화면을 그리는 사이 열림 알림이 와도 여행에 묶이면 여행 화면으로 (판 -772)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = new Date('2026-05-10T10:00:00+09:00').getTime(), c = document.createElement('canvas'); c.width = 80; c.height = 60; const g = c.getContext('2d'); g.fillStyle = '#e0a46f'; g.fillRect(0, 0, 80, 60); const th = c.toDataURL('image/jpeg'), bl = await (await fetch(th)).blob();
    for (const [t, d] of [['walk_g1', 0], ['walk_g0', -1]]) { s('track:' + t, [...Array(60)].map((_, i) => [37.3 + i * .0004, 126.6 + i * .0003, T0 + d * 864e5 + i * 6e4, 20, 1])); s('walkMode:' + t, d ? 'travel' : 'daily'); s('trackName:' + t, '시험 하루 둘'); s('walkTz:' + t, 'Asia/Seoul');
      for (const k of [10, 30, 50]) await __T.photoPut({ id: t + k, t, ts: T0 + d * 864e5 + k * 6e4, lat: 37.3 + k * .0004, lng: 126.6 + k * .0003, blob: bl, thumb: th }); } });   // 사진 있는 하루라야 이 결과 화면으로 열려요(점검자)
  await page.addInitScript(() => { const iv = setInterval(() => { if (document.documentElement.classList.contains('ts-on') && !document.querySelector('.ts-page')) { clearInterval(iv); window.__early = 1; dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false })); } }, 0); setTimeout(() => clearInterval(iv), 15000); });
  await page.goto(BASE + '?my=1&t=walk_g1'); await page.waitForFunction(() => document.querySelector('.ts-page'), null, { timeout: 15000 }); await sleep(500);
  const early = await page.evaluate(() => !!window.__early);
  ok(early, '시험 전제: 화면을 그리는 사이(ts-on은 켜졌고 .ts-page는 아직 없을 때) 열림 알림을 보냈어야 해요');   /* 점검: 못 보낸 실행이 그냥 통과하지 않게 */
  await page.evaluate(() => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('walkAlbum:walk_g1', 'album_g'); s('walkAlbum:walk_g0', 'album_g'); s('albums', [...JSON.parse(localStorage.getItem('albums') || '[]'), { id: 'album_g', name: '시험 하루 둘', mode: 'travel', days: ['walk_g0', 'walk_g1'], at: Date.now(), last: Date.now() }]);
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });
  const moved = await page.waitForFunction(() => /t=album_g/.test(location.search), null, { timeout: 8000 }).then(() => true, () => false);
  ok(moved, '그리는 사이 알림이 왔어도 여행 화면으로 바뀌어야 해요 (그리는 사이 알림 보냄: ' + early + ')');
});

await test('하루 기록이 그새 여행에 묶였으면 뒤로 와도 여행 화면으로 (판 -687)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = new Date('2026-05-10T10:00:00+09:00').getTime(), c = document.createElement('canvas'); c.width = 80; c.height = 60; const g = c.getContext('2d'); g.fillStyle = '#6fa8ea'; g.fillRect(0, 0, 80, 60); const th = c.toDataURL('image/jpeg'), b = await (await fetch(th)).blob();
    for (const [t, d] of [['walk_e1', 0], ['walk_e0', -1]]) { s('track:' + t, [...Array(90)].map((_, i) => [37.3 + i * .0004, 126.6 + i * .0003, T0 + d * 864e5 + i * 6e4, 20, 1])); s('walkMode:' + t, d ? 'travel' : 'daily'); s('trackName:' + t, '시험 하루'); s('walkTz:' + t, 'Asia/Seoul');
      for (const k of [10, 40, 70]) await __T.photoPut({ id: t + k, t, ts: T0 + d * 864e5 + k * 6e4, lat: 37.3 + k * .0004, lng: 126.6 + k * .0003, blob: b, thumb: th }); } });
  await page.goto(BASE + '?my=1&t=walk_e1'); await page.waitForFunction(() => document.querySelector('.ts-page'), null, { timeout: 15000 }); await sleep(500);
  ok(/t=walk_e1/.test(page.url()), '처음엔 하루 기록 화면');
  // 다른 곳(사진 넣기 창의 앞뒤 날 더하기)에서 이 기록이 여행에 묶임 → 뒤로 와서 다시 보임
  await page.evaluate(() => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('walkAlbum:walk_e1', 'album_e'); s('walkAlbum:walk_e0', 'album_e'); s('albums', [...JSON.parse(localStorage.getItem('albums') || '[]'), { id: 'album_e', name: '시험 하루', mode: 'travel', days: ['walk_e0', 'walk_e1'], at: Date.now(), last: Date.now() }]);
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });
  await page.waitForFunction(() => /t=album_e/.test(location.search), null, { timeout: 8000 });
  await page.waitForFunction(() => document.querySelector('.ts-page'), null, { timeout: 15000 }); await sleep(600);
  const tl = await page.evaluate(async () => { const b = document.querySelectorAll('.sy-nav .t')[0]; if (b) b.click(); await new Promise(z => setTimeout(z, 600)); return (document.querySelector('.ts-tl') || {}).innerText || ''; });
  ok(/1일차/.test(tl) && /2일차/.test(tl) && /5월 9일/.test(tl), '여행 화면엔 더한 날(5월 9일)도 보여요: ' + tl.slice(0, 200));
  noErr(page, '여행으로 바꿔 열기');
});
await test('여행 요약 · 영수증 사진은 안 붙고, 이미 붙어 있으면 다시 고름 · 별표는 그대로 (판 -627)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const run = async star => { await page.goto(BASE + '?my=1'); await page.evaluate(async star => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = new Date('2026-10-04T10:00:00+09:00').getTime(), t = 'walk_p' + star; const pic = async (a, b) => { const c = document.createElement('canvas'); c.width = 80; c.height = 80; const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 80, 80); g.fillStyle = b; g.fillRect(14, 14, 52, 52); const th = c.toDataURL('image/jpeg', .95); return [th, await (await fetch(th)).blob()]; };
    s('track:' + t, [...Array(180)].map((_, i) => [37.5 + i * .0006, 126.9 + i * .0004, T0 + i * 6e4, 20, 1])); s('walkMode:' + t, 'travel'); s('trackName:' + t, '시험'); s('walkTz:' + t, 'Asia/Seoul'); let n = 0;
    for (const [k, rc] of [[10, 0], [12, 0], [60, 0], [62, 1], [64, 1], [120, 0], [122, 0], [160, 1], [162, 1], [100, 2], [101, 2]].map(q => star === 2 ? [q[0], 2] : q)) { const [th, b] = rc === 2 ? await pic('#d9dadc', '#c9cbcf') : rc ? await pic('#4a3a2c', '#f2f2f0') : await pic('#5f9be0', '#4d7a45'); await __T.photoPut({ id: t + '_' + k + (rc ? 'R' : ''), t, ts: T0 + k * 6e4, lat: 37.5 + k * .0006, lng: 126.9 + k * .0004, blob: b, thumb: th, ...(star === 1 && k === 160 ? { star: 1 } : {}) }); } }, star);
    await page.goto(BASE + '?my=1&t=walk_p' + star); await page.waitForFunction(t => localStorage.getItem('sumPick:' + t), 'walk_p' + star, { timeout: 15000 }); const a = await page.evaluate(t => JSON.parse(localStorage.getItem('sumPick:' + t)), 'walk_p' + star); return a; };
  const A = await run(0); ok(A.r.length && A.r.every(x => !/R$/.test(x)), '영수증은 안 붙어요: ' + JSON.stringify(A.r));
  await page.evaluate(A => { A.r = ['walk_p0_160R']; localStorage.setItem('sumPick:walk_p0', JSON.stringify(A)); }, A); await page.reload(); await page.waitForFunction(() => !/160R/.test(localStorage.getItem('sumPick:walk_p0') || '160R'), null, { timeout: 15000 });
  const F = await run(2); ok(F.r.length && F.fog, '안개 사진뿐인 여행도 사진이 붙어요(판 -628): ' + JSON.stringify(F));
  const B = await run(1); const cv = await page.evaluate(() => (JSON.parse(localStorage.getItem('coverAuto:walk_p1') || 'null') || {}).id); ok(B.r.includes('walk_p1_160R') || cv === 'walk_p1_160R', '별표한 영수증은 그대로: ' + JSON.stringify([B.r, cv]));
});
await test('여행 요약 한 장 · 대표 사진 + 간 나라 지도 + 돋보기 길 위 사진, 넘기거나 내리지 않고 다 보이고, 사진·경로로 들어갔다 뒤로 오면 요약 (판 -618)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = new Date('2025-03-01T09:00:00+09:00').getTime(), al = [];
    const mk = async (aid, name, at, per, air) => { const days = []; for (let d = 0; d < per.length; d++) { const id = 'walk_' + aid + d, t0 = T0 + d * 864e5, tr = []; if (!d && air) tr.push([37.46, 126.45, t0 - 3 * 36e5, 30, 1], [37.4605, 126.4505, t0 - 2.9 * 36e5, 30, 1]); for (let i = 0; i < 60; i++) tr.push([at[0] + d * .05 + i * .0005, at[1] + i * .0005, t0 + i * 6e5, 30, 1]);
        set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('walkAlbum:' + id, 'album_' + aid); set('trackName:' + id, `${name} ${d + 1}일차`); set('walkTz:' + id, 'Asia/Seoul'); days.push(id);
        for (let k = 0; k < per[d]; k++) { const cv = document.createElement('canvas'); cv.width = k % 2 ? 48 : 64; cv.height = k % 2 ? 64 : 48; const x = cv.getContext('2d'); x.fillStyle = `hsl(${(d * 83 + k * 47) % 360},${40 + k * 7 % 50}%,${30 + k * 11 % 50}%)`; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fff'; x.fillRect(k * 5 % 40, k * 9 % 40, 14, 14);
          const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)), q = tr[(!d && air ? 2 : 0) + Math.min(57, (k >> 2) * 20 + k % 4)]; await __T.photoPut({ id: `${aid}_${d}_${k}`, t: id, ts: q[2] + 1000, lat: q[0], lng: q[1], blob: b, thumb: cv.toDataURL('image/jpeg', .8) }); } }
      al.push({ id: 'album_' + aid, name, days, last: T0 }); };
    await mk('s1', '하루', [36.35, 127.38], [8]); await mk('s3', '며칠 · 일본', [34.6, 135.5], [8, 2, 0, 8], 1); await mk('s9', '아주 아주 이름이 긴 가족 여행', [33.4, 126.5], [4, 4, 0, 4, 4, 4, 1, 4]); await mk('s0', '사진 없음', [36.35, 127.38], [0, 0]); await mk('sp', '태평양', [34.05, -118.25], [8], 1);
    set('walkSpots:walk_s30', [{ k: 'stay', un: 1, n: '내가 쓴 식당', lat: 34.6, lng: 135.5, ts: T0, te: T0 + 36e5 }, { k: 'stay', n: '짐작한 가게', lat: 34.61, lng: 135.51, ts: T0 + 14e6, te: T0 + 18e6 }]); set('walkNote:album_s3', '다섯이 처음\n둘째 줄'); set('albums', al); });
  const see = async (id, q = '') => { await page.goto(BASE + '?my=1&t=album_' + id + q); await sleep(1200); await page.evaluate(async () => { for (let i = 0; i < 60 && window.__tsSy && !window.__tsSy.state.done; i++) await new Promise(z => setTimeout(z, 100)); }); await sleep(250); return page.evaluate(() => { const V = s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length), R = V('.sy-cd').map(e => e.getBoundingClientRect()), N = document.querySelector('.sy-nav').getBoundingClientRect(), T = document.querySelector('.sy-tx').getBoundingClientRect(), M = window.__tsSy; let ov = 0;
    R.forEach((a, i) => { R.slice(i + 1).forEach(b => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) ov++; }); if (a.bottom > N.top || a.left < 0 || a.right > innerWidth || (a.top < T.bottom && a.left < T.right)) ov += 10; });
    return { nav: V('.sy-nav .t').map(b => b.textContent).join('|'), play: V('.sy-play').length, tx: document.querySelector('.sy-tx').textContent, cd: V('.sy-cd').map(e => e.dataset.sid), nm: V('.sy-cd b').map(e => e.textContent), hero: (document.querySelector('.sy-up img') || { dataset: {} }).dataset.pid, ov, cc: M && M.cc, lab: M && M.state.lab, lens: V('.sy-lens.on').length, scroll: document.documentElement.scrollHeight > innerHeight + 2, tl: V('.ts-tl').length, seg: V('.ts-seg').length, no: V('.sy-no').map(e => e.textContent).join(), wide: document.documentElement.scrollWidth <= innerWidth }; }); };
  const b = await see('s3'); ok(b.nav === '사진 보기|경로 보기' && b.play === 0 && !b.tl && !b.seg && !b.scroll && b.wide && b.lens === 1 && b.ov === 0, '한 장에 다 들어오고(넘기기·내리기 없음) 들어가는 곳은 사진 보기·경로 보기 둘: ' + JSON.stringify(b));
  ok(b.cc.join() === 'JP,KR' && b.lab.includes('일본') && b.lab.includes('한국'), '일본 여행이면 한국과 일본이 보여요: ' + JSON.stringify(b.lab));
  ok(b.cd.length >= 2 && b.cd.length <= 4 && !b.cd.includes(b.hero) && b.nm.join() === '내가 쓴 식당', '길 위 사진은 넉 장까지, 대표 사진과 다른 것, 직접 남긴 이름만: ' + JSON.stringify(b));
  ok(/2025\. 3\. 1 – 4 · 다섯이 처음$/.test(b.tx) && !/일차|곳|km/.test(b.tx), '이름·날짜·메모 첫 줄만, 일차·숫자 없음: ' + b.tx);
  const nav = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), o = {}, H = document.documentElement, pg = () => document.querySelector('.ts-page').classList.contains('m-ph') ? 'ph' : 'sum', vis = s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, B = () => document.querySelectorAll('.sy-nav .t');
    B()[0].click(); await w(300); o.ph = pg() === 'ph' && !vis('.ts-sy') && vis('.ts-tl') && !H.classList.contains('ts-syon'); history.back(); await w(500); o.b1 = pg() === 'sum' && vis('.ts-sy') && vis('.sy-cd.on');
    B()[1].click(); await w(900); o.rt = H.classList.contains('ts-route') && !vis('.ts-sy'); history.back(); await w(500); o.b2 = !H.classList.contains('ts-route') && pg() === 'sum' && vis('.ts-sy'); B()[1].click(); await w(900); document.querySelectorAll('.ts-seg button')[0].click(); await w(600); o.s = pg(); history.back(); await w(500); o.b3 = pg(); o.here = location.search;
    document.querySelector('.sy-cd').click(); await w(500); o.big = !!document.querySelector('.sheet-bg'); history.back(); await w(500); o.b4 = !document.querySelector('.sheet-bg') && pg() === 'sum'; return o; });
  ok(nav.ph && nav.b1 && nav.rt && nav.b2 && nav.s === 'ph' && nav.b3 === 'sum' && /album_s3/.test(nav.here), '사진·경로로 들어갔다 뒤로 오면 요약, 앱 밖으로 안 나가요: ' + JSON.stringify(nav));
  ok(nav.big && nav.b4, '길 위 사진을 누르면 크게: ' + JSON.stringify(nav));
  const b2 = await see('s3'); ok(b2.cd.join() === b.cd.join(), '다시 열어도 같은 사진: ' + b2.cd.join());
  // 사람이 고르기(⋯ 요약 사진 고르기)
  const ch = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)); document.querySelector('.sy-more').click(); await w(300); [...document.querySelectorAll('.sheet-bg .n-row')].find(e => /요약 사진 고르기/.test(e.textContent)).click(); await w(300); const g = [...document.querySelectorAll('.sy-grid .cv-it')]; g.filter(e => e.classList.contains('on')).forEach(e => e.click()); g.slice(4, 6).forEach(e => e.click()); const want = g.slice(4, 6).map(e => e.dataset.sid).sort().join(); [...document.querySelectorAll('.sheet-bg button')].find(e => e.textContent === '이대로 붙이기').click(); await w(900); return { want, got: [...document.querySelectorAll('.sy-cd.on')].map(e => e.dataset.sid).sort().join(), kv: localStorage.getItem('sumPh:album_s3') }; });
  ok(ch.want && ch.got === ch.want && ch.kv, '고른 사진이 바로 붙어요: ' + JSON.stringify(ch)); ok((await see('s3')).cd.slice().sort().join() === ch.want, '다시 열어도 고른 사진');
  // 판 -639 박스를 꾹 눌러 그 박스 하나만 바꾸기 → 나머지는 그대로 · 되돌리기
  const sw = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), cds = () => [...document.querySelectorAll('.sy-cd.on')].map(e => e.dataset.sid), o = { before: cds() }, old = o.before[0], im = document.querySelector(`.sy-cd[data-sid="${old}"] img`), r = im.getBoundingClientRect(), at = { bubbles: true, button: 0, isPrimary: true, clientX: r.left + 5, clientY: r.top + 5, pointerType: 'touch' };
    im.dispatchEvent(new PointerEvent('pointerdown', at)); await w(650); im.dispatchEvent(new PointerEvent('pointerup', at)); await w(400);
    const row = [...document.querySelectorAll('.sheet-bg .n-row')].find(e => /이 자리 사진 바꾸기/.test(e.textContent)); o.row = !!row; if (!row) return o; row.click(); await w(400);
    const g = [...document.querySelectorAll('.sy-grid .cv-it')]; o.n = g.length; o.dup = g.some(e => o.before.includes(e.dataset.sid) || e.dataset.sid === (document.querySelector('.sy-up img') || { dataset: {} }).dataset.pid); const nw = g[0] && g[0].dataset.sid; o.nw = nw; g[0].click(); await w(1200);
    o.after = cds(); o.kv = JSON.parse(localStorage.getItem('sumPh:album_s3') || 'null'); o.bar = !!document.querySelector('.mv-undo');
    const u = [...document.querySelectorAll('.mv-undo button')].find(e => e.textContent === '되돌리기'); if (u) u.click(); await w(1200); o.back = cds(); o.kv2 = JSON.parse(localStorage.getItem('sumPh:album_s3') || 'null'); return o; });
  ok(sw.row && sw.n > 0 && !sw.dup, '요약 박스를 꾹 누르면 \'이 자리 사진 바꾸기\', 이미 붙은 사진·대표 사진은 안 나와요: ' + JSON.stringify(sw));
  ok(sw.kv && sw.kv.length === sw.before.length && sw.kv.includes(sw.nw) && !sw.kv.includes(sw.before[0]) && sw.before.slice(1).every(x => sw.kv.includes(x)) && sw.after.includes(sw.nw) && sw.bar, '누른 박스 하나만 바뀌고 나머지는 그대로: ' + JSON.stringify(sw));
  ok(sw.back.slice().sort().join() === sw.before.slice().sort().join() && sw.kv2 && sw.kv2.slice().sort().join() === sw.before.slice().sort().join(), '되돌리기로 처음 사진: ' + JSON.stringify(sw));

  // 판 -639 (사용자 '꾹눌러수정하기 모두 적용했는데 여긴 왜 빠졌는지? 또 빠진데 없는지?'): 칸마다 꾹 누르면 그 칸에서 하고 싶은 일이 맨 위에
  const hold = async (url, sels, prep) => { await page.goto(BASE + url); await sleep(1500); if (prep) { await page.evaluate(prep); await sleep(1200); }
    return page.evaluate(async sels => { const w = z => new Promise(y => setTimeout(y, z)), out = {};
      for (const s of sels) { const e = [...document.querySelectorAll(s)].find(x => { const r = x.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight; }); if (!e) { out[s] = '(없음)'; continue; }
        e.scrollIntoView({ block: 'center' }); await w(150); const r = e.getBoundingClientRect(), at = { bubbles: true, button: 0, isPrimary: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerType: 'touch' }, t = document.elementFromPoint(at.clientX, at.clientY) || e;
        const n0 = document.querySelectorAll('.sheet-bg').length; t.dispatchEvent(new PointerEvent('pointerdown', at)); await w(650); t.dispatchEvent(new PointerEvent('pointerup', at)); await w(450);
        const sb = [...document.querySelectorAll('.sheet-bg')]; out[s] = sb.length > n0 ? [...sb[sb.length - 1].querySelectorAll('.n-row')].map(x => x.textContent).join(' / ') : ''; sb.slice(n0).forEach(x => x.remove()); await w(100); }
      return out; }, sels); };
  const h1 = await hold('?my=1&t=album_s3', ['.sy-up img', '.sy-tx h1']);
  ok(/^대표 사진 바꾸기/.test(h1['.sy-up img']) && /여행 이름·날짜 고치기/.test(h1['.sy-up img']) && !/대표 사진으로 설정/.test(h1['.sy-up img']) && /이름·날짜 고치기/.test(h1['.sy-tx h1']), '요약 표지를 꾹: 대표 사진 바꾸기·이름 날짜 고치기(지금 대표에 \'대표로 설정\' 안 나옴): ' + JSON.stringify(h1));
  const h2 = await hold('?my=1&t=album_s3', ['.rv-c img'], () => document.querySelectorAll('.sy-nav .t')[1].click());
  ok(/사진 지우기/.test(h2['.rv-c img']), '경로 보기 사진 카드도 꾹 누르면 사진 메뉴: ' + JSON.stringify(h2));
  const h3 = await hold('?my=1&t=album_s3', ['.ts-sc .sc-nm', '.ts-sc .sc-add'], () => document.querySelectorAll('.sy-nav .t')[0].click());
  ok(Object.values(h3).some(v => /이름 바꾸기|이곳 이름 남기기/.test(v)), '곳 이름 칸도 꾹 누르면 이름 바꾸기: ' + JSON.stringify(h3));
  const h4 = await hold('?my=1&t=walk_s30&full=1', ['h1']);
  ok(/수정하기/.test(h4.h1), '기록 화면 이름도 꾹 누르면 수정하기: ' + JSON.stringify(h4));  const a = await see('s1'); ok(a.cc.join() === 'KR' && !a.lab.includes('한국') && a.cd.length >= 1 && a.ov === 0 && /2025\. 3\. 1$/.test(a.tx), '국내 하루 여행: 우리나라 지도, 나라 이름은 안 씀: ' + JSON.stringify(a));
  const c = await see('s9'); ok(c.ov === 0 && c.cd.length >= 2 && !/일차/.test(c.tx), '긴 여행·긴 이름: ' + JSON.stringify(c)); ok(await page.evaluate(() => { const h = document.querySelector('.sy-tx h1'); return h.classList.contains('l') && h.getBoundingClientRect().top > innerHeight * .25; }), '긴 이름은 작게(얼굴을 안 가리게)');
  const sp = await see('sp'); ok(sp.cc.join() === 'US,KR' && sp.cd.length >= 1 && sp.lab.includes('미국'), '태평양을 건너도 길과 사진이 이어져요: ' + JSON.stringify(sp));
  const z = await see('s0'); ok(z.nav === '날마다 보기|경로 보기' && /사진 넣기/.test(z.no) && !z.cd.length && z.lens === 1, '사진 없는 여행: 길과 사진 넣기: ' + JSON.stringify(z));
  // 판 -615: 표지(0)와 몇 분 사이인데 그림은 안 닮은(0.74 아래) 하늘 좋은 사진(1)이 점수 1등이어도 날 카드엔 10분 밖 것이, 모두 10분 안이면 안 닮은 것이 먼저
  const cv = await page.evaluate(async () => {
    const L = await __T.photoList('album_s1'), pic = (sky, seed) => { const c = document.createElement('canvas'); c.width = 64; c.height = 48; const g = c.getContext('2d'); g.fillStyle = '#777'; g.fillRect(0, 0, 64, 48); if (sky) { g.fillStyle = '#5aa0ee'; g.fillRect(0, 0, 64, 24); }
      for (let k = 0; k < 14; k++) { g.fillStyle = `hsl(${(seed * 67 + k * 5) % 360} 55% ${25 + (k * 31 + seed * 17) % 50}%)`; g.fillRect((k * 23 + seed * 19) % 60, 24 + (k * 7 + seed * 5) % 20, 12, 9); } return c.toDataURL('image/jpeg', 0.95); };
    const mk = (id, sky, seed, m) => ({ ...L[0], id, thumb: pic(sky, seed), blob: null, ts: 1.7e12 + m * 6e4 });
    const A = [mk('a0', 0, 1, 0), mk('a1', 1, 2, 2), mk('a2', 0, 3, 40), mk('a3', 0, 4, 80), mk('a4', 0, 5, 120)], B = [mk('b0', 1, 1, 0), mk('b1', 1, 1, 1), mk('b2', 1, 1, 2), mk('b3', 1, 1, 3), mk('b4', 0, 6, 4), mk('b5', 0, 7, 5), mk('b6', 0, 8, 6)];
    const s = async (a, b) => __T.phSim(await __T.phFeat(a), await __T.phFeat(b)), r = async (P, n) => (await __T.sumPick(P, n, P[0])).R.map(x => x[0]);
    return { A: await r(A, 3), B: await r(B, 2), sa: await s(A[0], A[1]), sb: await s(B[0], B[1]), sc: await s(B[0], B[4]) }; });
  ok(cv.sa < 0.74 && cv.sb > 0.74 && cv.sc < 0.74, '시험 사진이 뜻대로예요: ' + JSON.stringify(cv));
  ok(cv.A.length === 3 && !cv.A.includes('a1') && !cv.A.includes('a0'), '표지와 10분 안에 찍은 같은 장면은 날 카드에 안 나와요(판 -615): ' + cv.A.join());
  ok(cv.B.length === 2 && cv.B.every(x => /b[456]/.test(x)), '그날 사진이 모두 표지와 10분 안이면 안 닮은 것부터예요(판 -615): ' + cv.B.join());
  // 점검자: 나라 자세한 모양이 빠지지 않게(호주) · 작은 나라(마카오) · 튄 점 · 작은 섬 · 낮은 가로 화면 · 동영상만
  const gg = await page.evaluate(async () => { const W = await __T.geoGet('w'), A = R => R.reduce((s, r) => s + Math.abs(r.reduce((q, p, i) => { const z = r[(i + 1) % r.length]; return q + p[0] * z[1] - z[0] * p[1]; }, 0)) / 2, 0), bad = []; for (const c of ['KR', 'JP', 'CN', 'AU', 'US', 'ES', 'FR', 'TH', 'VN', 'NZ', 'GB', 'IT', 'TW']) { const a = A(await __T.geoGet(c)), b = A(W[c]); if (!(a > b * .7 && a < b * 1.4)) bad.push(c); }
    const P = __T.sumPath([[36.35, 127.38, 1e6], [0, 0, 2e6], [36.351, 127.381, 3e6], [999, 999, 4e6], [36.352, 127.382, 5e6], [40, 130, 6e6], [36.353, 127.383, 7e6]]); return { bad, cc: [[113.55, 22.19], [114.17, 22.32], [103.85, 1.29], [126.45, 37.46], [135.23, 34.43], [151.2, -33.87], [28.2, -29.5]].map(q => __T.geoCC(W, q[0], q[1])).join(), n: P.P.length, air: P.air }; });
  ok(!gg.bad.length && gg.cc === 'MO,HK,SG,KR,JP,AU,LS', '나라 모양과 나라 알아보기: ' + JSON.stringify(gg)); ok(gg.n === 4 && gg.air === 0, '(0,0)·(999,999)·혼자 튄 점은 길에서 뺌: ' + JSON.stringify(gg));
  // 판 -641 이름 없는 자리 사진엔 400m·4시간 안 사람이 남긴 이름
  { const r = await page.evaluate(async () => { localStorage.removeItem('sumPick:album_s3'); const P = (await __T.photoList('walk_s30')).filter(p => !p.v); const p = P[P.length - 1], k = 'walkSpots:walk_s30', W = JSON.parse(localStorage.getItem(k) || '[]'); localStorage.setItem('wsBak640', JSON.stringify(W)); W.push({ k: 'star', n: '시험 전망대', un: 1, lat: p.lat + .0015, lng: p.lng, ts: p.ts + 6e5, te: p.ts + 9e5 }); localStorage.setItem(k, JSON.stringify(W)); localStorage.setItem('sumPh:album_s3', JSON.stringify([p.id])); return p.id; });
    await see('s3'); const nm = await page.evaluate(id => (document.querySelector(`.sy-cd[data-sid="${id}"]`) || {}).textContent || '', r);
    await page.evaluate(() => { localStorage.setItem('walkSpots:walk_s30', localStorage.getItem('wsBak640')); localStorage.removeItem('wsBak640'); localStorage.removeItem('sumPh:album_s3'); });
    ok(/시험 전망대/.test(nm), '이름 없는 자리 사진에 가까이 남긴 이름이 붙음: ' + JSON.stringify(nm)); }
  // 판 -641 비행기 안 점은 들른 곳이 아님: 인천 → (안후이 하늘 위 GPS·사진 점) → 장가계, 내린 뒤 시각이 한 시간 어긋난 하늘 위 사진 점도
  { const f = await page.evaluate(() => { const h = 36e5, t0 = 1e12, L = [[37.46, 126.44, t0], [37.461, 126.441, t0 + 6e5], [33.5, 120.5, t0 + 1.2 * h], [31.8, 117.2, t0 + 1.6 * h], [29.10, 110.44, t0 + 2.6 * h], [29.11, 110.45, t0 + 2.7 * h], [31.7, 117.1, t0 + 2.75 * h], [29.12, 110.46, t0 + 2.8 * h], [29.13, 110.47, t0 + 3 * h]], P = __T.sumPath(L); const K = []; for (let i = 0; i <= 60; i++) K.push([36 + i * .027, 127, t0 + i * 6e4]); return { air: P.air, mid: P.P.filter(p => !p[3] && p[1] > 30 && p[1] < 36).length, ktx: __T.sumPath(K).air }; });
    ok(f.air === 1 && f.mid === 0 && f.ktx === 0, '비행기 안 점·어긋난 하늘 위 사진 점은 길에 내려앉지 않음(하늘길 하나), 시속 180km 기차는 땅길: ' + JSON.stringify(f)); }
  await page.evaluate(async () => { const A = JSON.parse(localStorage.getItem('albums')), id = 'walk_ud0', t0 = Date.UTC(2025, 2, 1, 1), tr = []; for (let i = 0; i < 60; i++) tr.push([33.50 + .006 * Math.sin(i / 9), 126.953 + .006 * Math.cos(i / 9), t0 + i * 6e4, 30, 1]); const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)); set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('walkAlbum:' + id, 'album_ud'); A.push({ id: 'album_ud', name: '우도', days: [id], last: t0 }); set('albums', A);
    const b = new Blob([new Uint8Array(9)], { type: 'video/mp4' }), th = (await __T.photoList('album_s1'))[0].thumb; for (let i = 0; i < 3; i++) await __T.photoPut({ id: 'uv' + i, t: id, ts: t0 + 1000 + i * 12e5, lat: tr[i * 20][0], lng: tr[i * 20][1], blob: b, thumb: th, v: 1, dur: 5 }); });
  const ud = await see('ud'); ok(ud.hero === 'uv0' && ud.cd.length >= 1 && !ud.cd.includes('uv0') && await page.evaluate(() => !window.__tsSy.state.sea && !!document.querySelector('.sy-cd .v')), '우도도 섬 모양이 보이고(판 -630 자료), 동영상만 있으면 첫 장면으로: ' + JSON.stringify(ud));
  // 판 -630 도·구 경계와 이름
  const rg = await page.evaluate(async () => { const K = await __T.geoGet('r-KR'), at = (x, y, G = K) => { const r = __T.regAt(G, x, y); return r ? r.n + '/' + r.gn + '/' + G.T[r.t].n : '-'; }, bad = [], W = await __T.geoGet('w'); for (const c of __T.REG_CC) { const G = await __T.geoGet('r-' + c).catch(() => null); if (!G || !G.L.length || !W[c] || G.R.some(r => !r.L.length) || G.T.some(t => t.n && !G.R.some(r => G.T[r.t] === t && r.L.length))) bad.push(c); }
    const J = await __T.geoGet('r-JP'), V = await __T.geoGet('r-VN'); return { bad, k: [at(127.385, 36.35), at(127.0276, 37.4979), at(126.45, 37.46), at(127.0286, 37.2636), at(126.85, 35.16), at(126.56, 33.25), at(129.16, 35.16), at(130.87, 37.5)], T: K.T.map(t => t.n).sort().join(), o: [at(135.5, 34.69, J), at(108.33, 15.88, V)] }; });
  ok(!rg.bad.length && rg.k.join() === '서구/대전/충남,강남구/서울/경기,영종구/인천/경기,팔달구/수원/경기,서구/광주/전남,서귀포시/서귀포/제주,해운대구/부산/경남,울릉군/울릉/경북' && rg.T === '강원,경기,경남,경북,전남,전북,제주,충남,충북' && rg.o.join() === '오사카/오사카/간사이,다낭/다낭/다낭', '행정 경계 자료: ' + JSON.stringify(rg));
  const rh = await page.evaluate(async () => { const W = await __T.geoGet('w'), n = async (c, x, y) => (__T.regAt(await __T.geoGet('r-' + c), x, y) || {}).n; return { n: [await n('TW', 121.565, 25.034), await n('DE', 13.4, 52.52), await n('CZ', 14.42, 50.08), await n('AT', 16.37, 48.2), await n('MY', 101.69, 3.14), await n('CN', 91.1, 29.65), await n('CN', 87.6, 43.8), await n('KR', 131.8698, 37.2402), await n('KR', 131.8648, 37.2422)].join(), c: [[124.71, 37.95], [125.7, 37.665], [130.9, 37.48], [131.867, 37.241], [125.19, 34.68], [126.55, 37.97], [145.3, 44.0]].map(q => __T.geoCC(W, q[0], q[1])).join() }; });
  ok(rh.n === '타이베이,베를린,프라하,빈,쿠알라룸푸르,티베트,신장,울릉군,울릉군' && rh.c === 'KR,KR,KR,KR,KR,KP,JP', '둘러싸인 도시·서해 다섯 섬·울릉도·독도도 맞게: ' + JSON.stringify(rh));
  const g1 = await see('s1'), g3 = await see('s3'); ok(['경기', '강원', '경북', '전남'].every(n => g1.lab.includes(n)) && g1.lab.some(n => /구$/.test(n)) && new Set(g1.lab).size === g1.lab.length, '국내는 도 이름과 다녀온 구 이름: ' + JSON.stringify(g1.lab)); ok(g3.lab.includes('일본') && !g3.lab.includes('경기') && g3.lab.some(n => /큐슈|주부|간토|도호쿠/.test(n)), '일본 여행은 일본 지방 이름, 한국 도 이름은 안 나와요: ' + JSON.stringify(g3.lab));
  // 판 -638 요약 한 장에 동영상: 저절로 붙는 건 사진만, 사람이 고르면 동영상도 지도 카드·맨 위에(첫 장면 + 소리 없이 재생)
  { const vs = await page.evaluate(async () => { const P = await __T.photoList('walk_s30'), p = P.find(x => !x.v), cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const th = cv.toDataURL('image/jpeg', .8);
      for (const k of [1, 2]) await __T.photoPut({ id: 'vid_s3_' + k, t: 'walk_s30', ts: p.ts + k * 60000, lat: p.lat + k * .002, lng: p.lng, v: 1, dur: 9000, blob: new Blob([new Uint8Array(64)], { type: 'video/mp4' }), thumb: th }); return 1; });
    const a0 = await see('s3'); ok(a0.cd.length && !a0.cd.some(x => /^vid_/.test(x)), '저절로 붙는 사진엔 동영상이 안 끼어요: ' + JSON.stringify(a0.cd));
    await page.evaluate(() => { localStorage.setItem('sumPh:album_s3', JSON.stringify(['vid_s3_1'])); localStorage.setItem('sumTop:album_s3', JSON.stringify('vid_s3_2')); });
    const a1 = await see('s3'), m = await page.evaluate(() => ({ up: (document.querySelector('.sy-up img') || {}).src || '', vcd: !!document.querySelector('.sy-cd[data-sid="vid_s3_1"] i.v') }));
    { const w = await page.evaluate(async () => { const wc = localStorage.getItem('walkCover:album_s3'); window.dispatchEvent(new Event('photo-changed')); await new Promise(z => setTimeout(z, 1500)); return { up: document.querySelectorAll('.sy-up video').length, wc }; }); ok(w.up <= 1 && w.wc == null, '맨 위 동영상은 하나만 · 첫 화면 대표 사진(walkCover)은 그대로: ' + JSON.stringify(w)); }
    ok(a1.hero === 'vid_s3_2' && /^data:image/.test(m.up) && a1.cd.join() === 'vid_s3_1' && m.vcd, '고른 동영상이 맨 위(첫 장면)와 지도 카드(▶)에: ' + JSON.stringify([a1.hero, a1.cd, m.vcd]));
    await page.evaluate(async () => { localStorage.removeItem('sumPh:album_s3'); localStorage.removeItem('sumTop:album_s3'); for (const k of [1, 2]) await __T.photoDel('vid_s3_' + k).catch(() => {}); }); }
  // 판 -635 돋보기 안 큰 도시 이름(점) · 위 지도 도 이름이 돋보기에 또 안 나옴 · 한반도는 북한까지 같은 땅 빛
  { const j = await see('s3'), px = await page.evaluate(() => { const M = window.__tsSy.state, U = M.U, c = document.querySelector('.sy-c'), g = c.getContext('2d'), r = c.width / c.clientWidth, at = (x, y) => { const X = ((x - U.x) * U.k * U.z + U.cx) * r, Y = ((U.y - y) * U.z + U.cy) * r; return [...g.getImageData(X | 0, Y | 0, 1, 1).data]; }; return { s: at(127.0, 37.3), n: at(126.8, 38.6) }; });
    ok(j.lab.includes('오사카') && new Set(j.lab).size === j.lab.length, '돋보기에 큰 도시 이름, 같은 이름 두 번 없음: ' + JSON.stringify(j.lab));
    ok(px.n[2] > px.s[2] * .7 && px.n[3] > 0, '북한도 남한과 같은 땅 빛: ' + JSON.stringify(px)); }
  await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); }); await page.ctx.route('**/geo/r-*.json*', r => r.abort()); const nr = await see('s1'); ok(nr.lens === 1 && nr.cd.length >= 1 && !nr.lab.includes('경기'), '경계 자료만 못 받으면 예전 지도 그대로: ' + JSON.stringify(nr.lab)); await page.ctx.unroute('**/geo/r-*.json*');
  // 지도 자료를 못 받아도(인터넷 없음) 길과 사진은 보여요
  await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); }); await page.ctx.route('**/geo/*.json*', r => r.abort()); const of = await see('s3'); ok(of.lens === 1 && of.cd.length >= 1 && of.ov === 0, '나라 모양을 못 받아도 길과 사진은 보여요: ' + JSON.stringify(of)); await page.ctx.unroute('**/geo/*.json*');
  // 새로 고쳐도 사진 보기, ‹ 두 번 눌러도 여행 안 · 받은 사진은 그 여행에서만
  await see('s3'); await page.click('.sy-nav .t'); await sleep(400); await page.reload(); await sleep(2200);
  const rl = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), P = () => document.querySelector('.ts-page').classList.contains('m-ph') ? 'ph' : 'sum', o = { a: P() }; document.querySelector('.ts-bk').click(); document.querySelector('.ts-home').click(); await w(60); document.querySelector('.ts-home').click(); await w(700); o.b = P(); o.here = location.search; return o; });
  ok(rl.a === 'ph' && rl.b === 'sum' && /album_s3/.test(rl.here), '새로 고쳐도 사진 보기, ‹ 두 번 눌러도 요약에: ' + JSON.stringify(rl));
  await page.evaluate(() => sessionStorage.setItem('rcvNew', '["s1_0_2"]')); const o3 = await see('s3'), o1 = await see('s1'); ok(!o3.tl && o1.tl === 1, '받은 사진은 그 사진이 든 여행만 사진 보기로: ' + o3.tl + ',' + o1.tl);
  for (const [w, h] of [[320, 568], [360, 640], [430, 932], [900, 700], [740, 360], [780, 290], [640, 190]]) { await page.setViewportSize({ width: w, height: h }); const q = await see('s3'); ok((h < 250 || q.ov === 0) && q.wide && !q.scroll, `${w}×${h} 화면에서도 안 겹치고 한 장: ` + JSON.stringify(q)); }
  // 판 -687 (사용자 '여기서 뒤로가기 누르면 어디 가야되? 지금 너무 불편'): ‹ = 휴대폰 뒤로처럼 방금 있던 곳, 그 뒤 휴대폰 뒤로가 여행으로 안 되돌아옴 · 내 MPD는 방금 본 카드에 테두리
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + '?my=1'); await sleep(1500); const hl0 = await page.evaluate(() => history.length);
  await page.evaluate(() => { location.href = './?my=1&t=album_s3'; }); await page.waitForFunction(() => document.querySelector('.sy-top .ts-home'), null, { timeout: 9000 }).catch(() => {}); await sleep(800);
  await page.evaluate(() => document.querySelector('.sy-top .ts-home').click()).catch(() => {}); await page.waitForFunction(() => !/t=/.test(location.search), null, { timeout: 6000 }).catch(() => {}); await sleep(1400);
  const bk = await page.evaluate(() => ({ q: location.search, nav: (performance.getEntriesByType('navigation')[0] || {}).type, card: !!document.querySelector('#app a[href$="t=album_s3"]'), hi: !!document.querySelector('#app a.bk-hi'), fwd: history.length }));
  ok(bk.q === '?my=1' && bk.nav === 'back_forward' && (!bk.card || bk.hi), '여행 요약 ‹ 는 방금 있던 내 MPD로 되돌아가고(새로 쌓지 않음) 방금 본 카드에 테두리: ' + JSON.stringify(bk) + ' 처음 ' + hl0);
  // 판 -687 점검자: 첫 화면(./)이 내 MPD(판 -670)일 때도 ‹ 로 돌아오면 방금 본 카드에 테두리
  await page.goto(BASE); await sleep(1500);
  { const homeCard = await page.evaluate(() => !!document.querySelector('#app a[href$="t=album_s3"]'));
    await page.evaluate(() => { location.href = './?my=1&t=album_s3'; }); await page.waitForFunction(() => document.querySelector('.sy-top .ts-home'), null, { timeout: 9000 }).catch(() => {}); await sleep(800);
    await page.evaluate(() => document.querySelector('.sy-top .ts-home').click()).catch(() => {}); await page.waitForFunction(() => !/t=/.test(location.search), null, { timeout: 6000 }).catch(() => {}); await sleep(1400);
    const h = await page.evaluate(() => ({ q: location.search, nav: (performance.getEntriesByType('navigation')[0] || {}).type, hi: !!document.querySelector('#app a.bk-hi'), left: sessionStorage.getItem('mdBackHi') }));
    ok(h.q === '' && h.nav === 'back_forward' && (!homeCard || h.hi), '첫 화면에서 연 여행의 ‹ 는 첫 화면으로, 내 MPD 첫 화면이면 카드에 테두리: ' + JSON.stringify([homeCard, h])); }
  { const fp = await page.ctx.newPage(); await fp.goto(BASE + '?my=1&t=album_s3'); await fp.waitForFunction(() => document.querySelector('.sy-top .ts-home'), null, { timeout: 9000 }).catch(() => {}); await sleep(600);
    const n0 = await fp.evaluate(() => history.length); await fp.evaluate(() => document.querySelector('.sy-top .ts-home').click()).catch(() => {}); await fp.waitForFunction(() => !/t=/.test(location.search), null, { timeout: 6000 }).catch(() => {}); await sleep(600);
    const r = await fp.evaluate(() => ({ q: location.search, n: history.length })); ok(r.q === '?my=1' && r.n === n0, '앞 화면 없이 연 여행의 ‹ 는 내 MPD로 바꿔 가요(휴대폰 뒤로가 여행으로 안 되돌아옴): ' + JSON.stringify(r) + ' ' + n0); await fp.close(); }
  { const fp = await page.ctx.newPage(); await fp.addInitScript(() => { window.MD_NATIVE = true; }); await fp.goto(BASE + '?my=1&t=album_s3'); await sleep(800);
    const cdp = await page.ctx.newCDPSession(fp); await cdp.send('Page.resetNavigationHistory'); await fp.reload(); await sleep(2000);   // 앱을 새로 켠 것처럼 앞 칸이 없게
    const a = await fp.evaluate(() => ({ n: history.length, q: location.search, up: !!sessionStorage.getItem('mdUp') })); await fp.evaluate(() => history.back()).catch(() => {}); await fp.waitForFunction(() => !/t=/.test(location.search), null, { timeout: 6000 }).catch(() => {}); await sleep(1500);
    const b = await fp.evaluate(() => ({ q: location.search, app: !!document.querySelector('#app'), st: history.state }));
    ok(a.n === 2 && /t=album_s3/.test(a.q) && b.q === '?my=1' && b.app && !(b.st && b.st.mdUp), '앱을 새로 켜 여행부터 열려도 휴대폰 뒤로 = 내 MPD(앱이 안 닫힘): ' + JSON.stringify([a, b])); await fp.close(); }
  noErr(page, '여행 요약');
});

// ─── 판 -605: 사진 보기 | 경로 보기 ───
await test('여행 결과 · 맨 위 사진|경로 두 단추로 오가고, 왼쪽으로 밀어도 경로 보기, 보던 곳이 이어져요 (판 -605)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    for (let i = 0; i <= 400; i++) tr.push([34.66 + i * 0.0003, 135.50 + i * 0.0003, t0 + i * 60e3]);
    set('track:tm1', tr); set('walkAlbum:tm1', 'album_tm'); set('walkMode:tm1', 'travel'); set('trackName:tm1', '오사카 1일차');
    set('albums', [{ id: 'album_tm', name: '오사카', days: ['tm1'], last: Date.now() - 864e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['tm1'], [f]); };
    for (let g = 0; g < 5; g++) for (let i = 0; i < 4; i++) { const j = g * 80 + 2 + i * 4; await add(t0 + j * 60e3, 34.66 + j * 0.0003 + 0.00005, 135.50 + j * 0.0003, '#' + g + i + '7'); } });
  await page.goto(BASE + '?my=1&t=album_tm&all=1'); await sleep(2000);
  const r = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), o = {}, H = document.documentElement, sg = () => [...document.querySelectorAll('.ts-seg button')];
    o.n = sg().length; o.ph0 = sg()[0] && sg()[0].classList.contains('on') && sg()[0].textContent === '사진'; o.sticky = getComputedStyle(document.querySelector('.ts-mapw')).position;
    const cards = [...document.querySelectorAll('.ts-page .ts-tl [data-k]')]; const c3 = cards[3]; o.k3 = c3 && c3.dataset.k; scrollTo(0, c3.getBoundingClientRect().top + scrollY - 140); await w(400);
    sg()[1].click(); await w(900); o.route = H.classList.contains('ts-route'); o.rt1 = sg()[1].classList.contains('on'); o.cur = (document.querySelector('.rv-c.on') || {}).dataset; o.cur = o.cur && o.cur.k;
    const b = sg()[1].getBoundingClientRect(), at = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); o.segTop = !!(at && at.closest('.ts-seg'));
    o.fsHid = getComputedStyle(document.querySelector('.ts-map .fs-btn')).display === 'none';
    const c5 = document.querySelectorAll('.rv-c')[1]; c5.click(); await w(1500); const kR = c5.dataset.k;
    sg()[0].click(); await w(900); o.back = !H.classList.contains('ts-route') && sg()[0].classList.contains('on'); const cb = document.querySelector(`.ts-tl [data-k="${kR}"]`); o.sync = cb ? Math.round(cb.getBoundingClientRect().top) : -1;
    const page = document.querySelector('.ts-page'), tch = (t, x, y) => { const tt = new Touch({ identifier: 1, target: page, clientX: x, clientY: y }); page.dispatchEvent(new TouchEvent(t, { bubbles: true, touches: t === 'touchend' ? [] : [tt], changedTouches: [tt] })); };
    tch('touchstart', 300, 400); tch('touchend', 150, 410); await w(900); o.swipe = H.classList.contains('ts-route'); sg()[0].click(); await w(600); return o; });
  ok(r.n === 2 && r.ph0 && r.sticky !== 'sticky', '처음엔 사진 보기(사진 단추가 켜짐), 위에 붙는 지도 없음: ' + JSON.stringify(r));
  ok(r.route && r.rt1 && r.segTop && r.fsHid, '경로 단추로 경로 보기, 단추는 지도 위 같은 자리에 보여요: ' + JSON.stringify(r));
  ok(r.cur === r.k3, '경로 보기는 사진 보기에서 보던 곳부터: ' + JSON.stringify(r));
  ok(r.back && r.sync > 0 && r.sync < 260, '사진 단추로 돌아오면 경로 보기에서 보던 곳 카드로: ' + JSON.stringify(r));
  ok(r.swipe, '사진 보기에서 왼쪽으로 밀면 경로 보기: ' + JSON.stringify(r));
  await page.setViewportSize({ width: 320, height: 700 }); await sleep(400);   /* 점검자: 좁은 휴대폰에서 단추가 공유·작은 지도와 안 겹치게 */
  const q = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), hit = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom, R = s => { const e = document.querySelector(s); return e && e.getBoundingClientRect(); };
    const o = { share: [...document.querySelectorAll('.vw-bar .vb-r > *, .vw-bar .vb-ib')].some(e => hit(R('.ts-seg'), e.getBoundingClientRect())) }; document.querySelectorAll('.ts-seg button')[1].click(); await w(900); o.ins = hit(R('.ts-seg'), R('.rv-ins')); document.querySelectorAll('.ts-seg button')[0].click(); await w(500); return o; });
  ok(!q.share && !q.ins, '320px 휴대폰에서도 사진|경로 단추가 공유 단추·작은 지도와 안 겹쳐요: ' + JSON.stringify(q));
  noErr(page, '사진|경로');
});

// ─── 판 -604: 여행 결과 지도 지명은 한글 한 줄 ───
await test('여행 결과 지도 · 漢 설정을 켜 둬도 지명은 한글 한 줄(첫 화면과 같게) (판 -604)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(async () => { const src = await (await fetch(location.pathname)).text(); return { line: /mdTileLayer\(\{\s*keep:\s*true,\s*sat:\s*outd,\s*light:\s*!outd,\s*ko:\s*true\s*\}\)/.test(src), args: JSON.stringify(__T.mapHzArgs ? __T.mapHzArgs({ ko: true }) : null) }; });
  ok(r.line && (r.args === 'null' || r.args === '["kr","off"]'), '여행 결과 지도가 한글 한 줄(ko)로 그려져요: ' + JSON.stringify(r));
  noErr(page, '여행 결과 지명');
});

// ─── 판 -603: 경로 보기 동네 단위 ───
await test('경로 보기 · 같은 동네 안에선 지도가 가만히, 기차로 다른 동네로 가면 넓게 보였다가 새 동네로 들어가요 (판 -603)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    const A = [34.6650, 135.5000], B = [35.0030, 135.7700];
    for (let i = 0; i <= 60; i++) tr.push([A[0] + i * 0.0001, A[1] + i * 0.0001, t0 + i * 60e3]);   /* 난바에서 걸음 */
    for (let i = 1; i <= 40; i++) tr.push([A[0] + .006 + (B[0] - A[0] - .006) * i / 40, A[1] + .006 + (B[1] - A[1] - .006) * i / 40, t0 + (60 + i) * 60e3]);   /* 기차 */
    for (let i = 1; i <= 60; i++) tr.push([B[0] + i * 0.0001, B[1] + i * 0.0001, t0 + (100 + i) * 60e3]);   /* 교토에서 걸음 */
    set('track:hd1', tr); set('walkAlbum:hd1', 'album_hd'); set('walkMode:hd1', 'travel'); set('trackName:hd1', '오사카 2일차');
    set('albums', [{ id: 'album_hd', name: '오사카', days: ['hd1'], last: Date.now() - 864e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['hd1'], [f]); };
    const P = [[2, A, 0], [50, A, .005], [110, B, 0], [155, B, .0055]];
    for (const [j, c, dd] of P) for (let i = 0; i < 4; i++) await add(t0 + (j + i * 3) * 60e3, c[0] + dd, c[1] + dd, '#' + j % 10 + i + '7'); });
  await page.goto(BASE + '?my=1&t=album_hd'); await sleep(1800);
  const r = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), o = {}, m = () => window.__tsMap;
    document.querySelector('.ts-map .fs-btn').click(); await w(1000); const C = () => document.querySelectorAll('.rv-c'); o.n = C().length;
    C()[0].click(); await w(2200); C()[1].click(); await w(2600); const zA = m().getZoom(); C()[1].click(); await w(300);
    o.zA = zA; C()[2].click(); await w(1400); o.zWide = m().getZoom(); await w(3600); o.zB = m().getZoom(); o.bKm = Math.round(m().getCenter().distanceTo([35.006, 135.773]) / 1000 * 10) / 10;
    C()[3].click(); await w(2400); o.zB2 = m().getZoom(); C()[0].click(); await w(1400); o.zBack = m().getZoom(); o.backKm = Math.round(m().getCenter().distanceTo([34.668, 135.503]) / 100) / 10; return o; });
  ok(r.n >= 4 && r.zWide < r.zA - 1.5, '다른 동네로 가는 동안은 넓게 보여요: ' + JSON.stringify(r));
  ok(r.zB > r.zWide + 1.5 && r.bKm < 2, '닿으면 새 동네(교토)로 들어가요: ' + JSON.stringify(r));
  ok(r.zB2 === r.zB, '같은 동네 안에선 지도가 그대로예요: ' + JSON.stringify(r));
  ok(r.zBack > r.zWide + 1.5 && r.backKm < 2, '뒤로 넘기면 멀리 안 빠지고 바로 그 동네로(점검자): ' + JSON.stringify(r));
  noErr(page, '동네 단위');
});

// ─── 판 -596: 경로 보기(사용자 '경로보기 전용 모드를 따로 두는 건 어떨까?' → '해봐') ───
await test('여행 결과 화면 · 지도를 누르면 경로 보기(화면 가득 지도 + 곳 카드), 넘기면 지도가 따라가고 뒤로 닫혀요 (판 -596)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 4 * 864e5, tr = [];
    for (let i = 0; i <= 400; i++) tr.push([34.66 + i * 0.0003, 135.50 + i * 0.0003, t0 + i * 60e3]);
    set('track:rv1', tr); set('walkAlbum:rv1', 'album_rv'); set('walkMode:rv1', 'travel'); set('trackName:rv1', '오사카 1일차');
    set('albums', [{ id: 'album_rv', name: '오사카', days: ['rv1'], last: Date.now() - 864e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles(['rv1'], [f]); };
    for (let g = 0; g < 4; g++) for (let i = 0; i < 4; i++) { const j = g * 100 + 2 + i * 4; await add(t0 + j * 60e3, 34.66 + j * 0.0003 + 0.00005, 135.50 + j * 0.0003, '#' + g + i + '7'); } });
  await page.goto(BASE + '?my=1&t=album_rv'); await sleep(1800);
  const r = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), o = {};
    const b = document.querySelector('.ts-map .fs-btn'); o.lab = b && b.textContent; b.click(); await w(700);
    const mp = document.querySelector('.ts-map'), cs = mp.getBoundingClientRect();
    o.on = document.documentElement.classList.contains('ts-route') && mp.classList.contains('map-full'); o.full = cs.height > innerHeight * .9;
    o.cards = document.querySelectorAll('.rv-c').length; o.play = !!document.querySelector('.rv-play');
    const c1 = document.querySelectorAll('.rv-c')[1]; c1.click(); await w(1500); const z1 = window.__tsMap ? window.__tsMap.getZoom() : null, ctr1 = window.__tsMap ? window.__tsMap.getCenter() : null;
    const c2 = document.querySelectorAll('.rv-c')[2]; c2.click(); await w(1200);
    if (window.__tsMap) { const z2 = window.__tsMap.getZoom(); o.zoomSame = z1 === z2; o.moved = ctr1 ? Math.round(window.__tsMap.getCenter().distanceTo(ctr1)) : -1; }   /* 판 -601 같은 날 안에선 확대 그대로 */
    o.sel = c2.classList.contains('on'); o.cur = document.querySelectorAll('.ts-pin.cur').length; o.done = document.querySelectorAll('.leaflet-tsDone-pane path').length;
    document.querySelector('.rv-play').click(); await w(400); history.back(); await w(700); o.off = !document.documentElement.classList.contains('ts-route') && !mp.classList.contains('map-full') && !document.querySelector('.rv-bar');
    o.lock = mp.style.touchAction === 'pan-y';
    const tp = (t, x, y) => mp.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: y, pointerType: 'touch' })), ty = mp.getBoundingClientRect().top + 60;
    tp('pointerdown', 200, ty); tp('pointerup', 230, ty); await w(500); o.dragNo = !document.documentElement.classList.contains('ts-route');   // 끌기(30px)는 안 열림
    tp('pointerdown', 200, ty); tp('pointerup', 203, ty); await w(700); o.unlock = mp.style.touchAction === '';
    o.tapOpen = document.documentElement.classList.contains('ts-route');
    history.back(); await w(600); { const wr = document.querySelector('.ts-mapw'); scrollTo(0, 0); await w(300); o.band = !wr.classList.contains('mm-on');   /* 판 -605 띠 없음: 작은 지도 카드 위 단추 */
      const fb = mp.querySelector('.fs-btn'); fb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); await w(60); o.btnStay = wr.classList.contains('mm-on'); fb.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' })); fb.click(); await w(700);
      o.bandBtn = document.documentElement.classList.contains('ts-route') && !wr.classList.contains('mm-on'); }   /* 판 -600 점검자: 띠 위 단추를 손가락으로 눌러도 열림 */ const on0 = (document.querySelector('.rv-c.on') || {}).dataset; const k0 = on0 && on0.k; await w(4200);
    o.noGhost = document.querySelectorAll('.rv-bar').length === 1 && ((document.querySelector('.rv-c.on') || {}).dataset || {}).k === k0 && document.querySelector('.rv-play').getAttribute('aria-label') === '따라가기'; return o; });
  ok(r.lab === '⤢ 경로 보기' && r.on && r.full && r.cards >= 3 && r.play, '경로 보기 = 화면 가득 지도 + 곳 카드 + 따라가기: ' + JSON.stringify(r));
  ok(r.zoomSame === true, '같은 날 안에서 곳을 넘겨도 지도 확대는 그대로예요(판 -601): ' + JSON.stringify(r));
  ok(r.sel && r.cur === 1 && r.done >= 2, '카드를 고르면 지도가 그 곳까지 길을 따라가요: ' + JSON.stringify(r));
  ok(r.off && r.tapOpen, '휴대폰 뒤로 닫히고, 지도를 누르면 다시 열려요: ' + JSON.stringify(r));
  ok(r.lock && r.dragNo && r.unlock, '여행 결과 지도는 끌리지 않고(화면 넘김), 톡 누르면 경로 보기·그 안에서만 끌림(판 -600): ' + JSON.stringify(r));
  ok(r.band && r.bandBtn, '작은 지도 카드 위 경로 보기 단추를 손가락으로 눌러도 열려요(판 -600·-605): ' + JSON.stringify(r));
  ok(r.noGhost, '따라가기 중에 닫았다 다시 열어도 예전 따라가기가 혼자 안 돌아요(점검자): ' + JSON.stringify(r));
  noErr(page, '경로 보기');
});

// ─── 판 -612: 경로 보기 = 도시 여행은 밝은 그림 지도 · 걷고 타는 여행은 위성, 겹친 사진은 벌리기 ───
await test('경로 보기 · 도시 여행은 밝은 지도, 자전거·트래킹은 위성 — 겹친 사진은 벌려서 선으로, 그날 것만, 갈 길은 점선 (판 -612)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 5 * 864e5; const S = [[34.6746, 135.5068, '호텔'], [34.6704, 135.50294, '타마타마'], [34.66926, 135.50263, '도톤보리'], [34.6692, 135.5027, '돈키호테'], [34.66914, 135.5013, '강변'], [34.6682, 135.50223, '스키야키'], [34.67329, 135.50343, '마에다야']];
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; let h = 0;
    for (const [id, dd] of [['lt1', 0], ['lt2', 864e5]]) { const tr = [], sp = []; let j = 0;
      S.forEach((s, i) => { const n = S[i + 1], ts = t0 + dd + j * 60e3; for (let q = 0; q < 40; q++, j++) tr.push([s[0], s[1] + (q % 2) * .00001, t0 + dd + j * 60e3, 5]); sp.push({ k: 'stay', n: s[2] + (dd ? '2' : ''), un: 1, lat: s[0], lng: s[1], ts, te: t0 + dd + (j - 1) * 60e3 }); if (n) for (let q = 1; q < 15; q++, j++) tr.push([s[0] + (n[0] - s[0]) * q / 15, s[1] + (n[1] - s[1]) * q / 15, t0 + dd + j * 60e3, 5]); });
      set('track:' + id, tr); set('walkSpots:' + id, sp); set('walkAlbum:' + id, 'album_lt'); set('walkMode:' + id, 'travel'); set('trackName:' + id, '오사카 ' + (dd ? 2 : 1) + '일차');
      for (const s of sp) for (let i = 0; i < 4; i++) { const x = cv.getContext('2d'); x.fillStyle = `hsl(${(h += 47) % 360} 60% 50%)`; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: s.ts + (3 + i * 5) * 60e3 }); f.mdLL = [s.lat, s.lng]; await __T.photoAddFiles([id], [f]); } }
    set('albums', [{ id: 'album_lt', name: '오사카', days: ['lt1', 'lt2'], last: t0 + 2 * 864e5 }]); });
  await page.goto(BASE + '?my=1&t=album_lt'); await sleep(2000);
  if (process.env.SHOT) await page.exposeFunction('__shot', () => page.screenshot({ path: process.env.SHOT }));
  await page.evaluate(() => localStorage.setItem('cityAt', JSON.stringify(Object.fromEntries([[34.67,135.5],[34.67,135.51],[34.68,135.5],[34.67,135.49]].map(([a, b]) => [a.toFixed(2) + '_' + b.toFixed(2), ['일본', '오사카부', '오사카']])))));
  const r = await page.evaluate(async () => { const w = z => new Promise(y => setTimeout(y, z)), o = { light: document.documentElement.classList.contains('ts-light') };
    document.querySelectorAll('.ts-seg button')[1].click(); await w(1200); const C = [...document.querySelectorAll('.rv-c')]; o.n = C.length; const c = C[2]; c.click(); await w(4500);
    const vis = [...document.querySelectorAll('.ts-map .ts-pp')].filter(e => getComputedStyle(e).visibility !== 'hidden'); o.vis = vis.length; o.oth = document.querySelectorAll('.ts-map .ts-pp.oth').length;
    const B = vis.map(e => { const b = e.querySelector('b').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width / 2, cur: e.classList.contains('cur') }; }); o.cur = B.filter(b => b.cur).map(b => Math.round(b.r * 2))[0];
    o.over = 0; B.forEach((a, i) => B.slice(i + 1).forEach(b => { if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r) o.over++; }));
    const bar = document.querySelector('.rv-bar').getBoundingClientRect(); o.under = B.filter(b => b.y + b.r > bar.top + 4 || b.x - b.r < 0 || b.x + b.r > innerWidth).length;
    o.ld = document.querySelectorAll('.ts-pin.sp .ld').length; const lb = [...document.querySelectorAll('.ts-pin .lb')].map(e => e.getBoundingClientRect()); o.lb = lb.length; o.lbHit = lb.filter(q => B.some(b => Math.hypot(Math.max(q.left, Math.min(b.x, q.right)) - b.x, Math.max(q.top, Math.min(b.y, q.bottom)) - b.y) < b.r - 1)).length;
    o.rest = [...document.querySelectorAll('.leaflet-tsDone-pane path')].filter(p => p.getAttribute('stroke-dasharray') === '0.1 8').length; const pb = document.querySelector('.rv-play').getBoundingClientRect(), cb = c.getBoundingClientRect(); o.play = pb.left > cb.left && pb.right < cb.right && pb.bottom < cb.bottom && pb.top > cb.top;
    { const b = document.querySelector('.rv-x').getBoundingClientRect(); o.bkHit = B.filter(q => Math.hypot(q.x - b.left - b.width / 2, q.y - b.top - b.height / 2) < q.r + b.width / 2 - 2).length; } o.wh = (document.querySelector('.rv-wh') || {}).textContent;
    if (window.__shot) await window.__shot(); document.querySelectorAll('.ts-seg button')[0].click(); await w(700); o.clean = !document.querySelector('.ts-pin.oth, .ts-pin.sp, .ts-pin .lb') && ![...document.querySelectorAll('.leaflet-tsDone-pane path')].some(p => p.getAttribute('stroke-dasharray') === '0.1 8'); return o; });
  ok(r.light, '도시 여행은 밝은 그림 지도: ' + JSON.stringify(r));
  ok(r.vis >= 6 && r.oth >= 6 && r.over === 0 && r.under === 0 && r.ld >= 2, '그날 사진만, 서로 안 겹치고 카드·화면 끝에 안 걸리고, 찍은 자리와 선으로: ' + JSON.stringify(r));
  ok(r.lb >= 1 && r.lbHit === 0, '남긴 이름은 빈 자리에만: ' + JSON.stringify(r));
  ok(r.rest >= 1 && r.play && r.cur >= 80, '갈 길 점선 · ▶는 카드 안 · 지금 곳은 크게: ' + JSON.stringify(r));
  ok(r.wh === '일본 오사카' && r.bkHit === 0, '판 -617 위에 나라·도시, 뒤로 단추 밑에 사진 없음: ' + JSON.stringify(r));
  ok(r.clean, '사진 보기로 돌아오면 벌린 것·점선이 없어요: ' + JSON.stringify(r));
  const k = await page.evaluate(() => { const T = __T.tsOutdoor, t0 = 1.7e12, set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), line = (n, st, dt, al) => Array.from({ length: n }, (_, i) => [42 + i * st, -5, t0 + i * dt, al ? al(i) : 0]);
    set('walkMode:zb', 'bike'); set('walkMode:zh', 'hike'); set('walkMode:zt', 'travel');
    const camino = { id: 'zt', tr: line(400, .0005, 45e3), sp: [] }, city = { id: 'zt', tr: Array.from({ length: 800 }, (_, i) => [34.67 + Math.sin(i / 60) * .008, 135.5 + Math.cos(i / 45) * .008, t0 + i * 60e3, 10]), sp: [] }, mt = { id: 'zt', tr: line(200, .0003, 60e3, i => 300 + i * 5), sp: [] }, drive = { id: 'zt', tr: line(300, .01, 60e3, i => i * 4), sp: [] };
    return { bike: T([{ id: 'zb', tr: city.tr, sp: [] }]), hike: T([{ id: 'zh', tr: city.tr, sp: [] }]), camino: T([camino, camino, drive]), mt: T([drive, mt, mt, city, drive]), city: T([city, city]), drive: T([drive, drive]), slow: T([Object.assign({}, camino, { modes: camino.tr.map(() => 'c') })]), one: T([city, city, mt]), mt6: T([drive, mt, mt, city, city, drive]), none: T([]) }; });
  ok(k.bike && k.hike && k.camino && k.mt && k.mt6 && !k.city && !k.drive && !k.slow && !k.one && !k.none, '자전거·등산·순례길·산 여행은 위성, 도시·차 여행은 밝은 지도: ' + JSON.stringify(k));
  const q = await page.evaluate(() => { const L = [{ id: 'background', type: 'background' }, { id: 'water', type: 'fill' }, { id: 'building', type: 'fill' }, { id: 'road_motorway_casing', type: 'line' }, { id: 'road_motorway', type: 'line' }, { id: 'bridge_motorway', type: 'line' }, { id: 'boundary_3', type: 'line' }, { id: 'poi_r1', type: 'symbol' }, { id: 'label_city', type: 'symbol' }, { id: 'md_peak13', type: 'symbol' }], hide = [], pt = {};
    const mm = { isStyleLoaded: () => true, getStyle: () => ({ layers: L }), setLayoutProperty: (i, k, v) => { if (v === 'none') hide.push(i); }, setPaintProperty: (i, k, v) => { pt[i + '.' + k] = v; }, getSource: () => 1, getLayer: () => null, addLayer: l => { L.push(l); } }; __T.lightWire(mm, { getCenter: () => ({ lat: 35.01, lng: 135.68 }), on() {} }); return { hide, road: pt['road_motorway.line-color'], br: pt['bridge_motorway.line-color'], water: pt['water.fill-color'], st: L.filter(l => l.id === 'lt_station').length, pk: JSON.stringify(pt['md_peak13.text-opacity'] || '').includes('name:ko') }; });
  ok(q.hide.join() === 'building,road_motorway_casing,boundary_3,poi_r1' && q.road === '#FFFFFF' && q.br === '#FFFFFF' && q.water === '#B9DCEA', '밝은 지도엔 물·흰 길·지명만: ' + JSON.stringify(q));
  const wn = await page.evaluate(() => { const W = __T.whereName, css = [...document.querySelectorAll('style')].map(x => x.textContent).join(''), g = c => (css.match(new RegExp('\\n?\\' + c + '\\{[^}]*\\}')) || [''])[0];
    return { l: [W({ c: '일본', s: '교토부', n: '교토' }), W({ c: '일본', s: '후쿠오카현', n: '다자이후' }), W({ c: '대한민국', s: '제주특별자치도', n: '서귀포' }), W({ c: '대한민국', s: '', n: '서울' }), W({ c: '베트남', s: '', n: '호찌민' }), W({ c: '중국', s: '湖南省', n: '张家界市' }, 29.12, 110.48), W({ c: '일본', s: '교토부', n: '교토' }, 0, 0, { 'c:교토': '교토 아라시야마' }), W(null), W({ c: '싱가포르', s: '', n: '싱가포르' }), W({ c: '중국', s: '', n: '张家界市' }, 29.12, 110.48, { 'c:张家界市': '장가계' }), W({ c: '태국', s: '', n: 'อำเภอเมือง' }, 13.75, 100.5)], css: [g('.rv-x'), g('.rv-wh'), g('.rv-bar'), g('.rv-play')].map(x => x.length > 20 && !/safe-area/.test(x)) }; });
  ok(wn.l.join('|') === '일본 교토|일본 후쿠오카 · 다자이후|제주 · 서귀포|서울|베트남 호찌민|중국 장가계|일본 교토 · 교토 아라시야마||싱가포르|중국 장가계|태국 방콕' && wn.css.every(Boolean), '나라·도시 글, 휴대폰 시계 줄 높이를 두 번 안 더함(map-full이 이미 비켜 있음): ' + JSON.stringify(wn));
  ok(q.st === 1 && q.pk, '역 이름은 한글로, 일본에선 못 읽는 산 이름 숨김: ' + JSON.stringify(q));
  noErr(page, '밝은 경로 지도');
});

// ─── 판 -448: 받아 둔 새 판 글은 지금보다 새것일 때만 ───
await test('첫 화면 판 글 · 예전 판을 받아 둠이라고 안 보여요 (판 -448)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(() => { localStorage.setItem('mdWebNextV', '2026.11.28-402-x'); const a = __T.updNote(), gone = localStorage.getItem('mdWebNextV') === null;
    localStorage.setItem('mdWebNextV', '2099.01.01-9999-x'); const b = __T.updNote(); return { a, gone, b }; });
  ok(r.a === '' && r.gone && /새 판 9999 받아 둠/.test(r.b), '판 글: ' + JSON.stringify(r));
  noErr(page, '판 글');
});

// ─── 판 -518: 받아 둔 새 판 폴더가 지워졌으면 다시 받고, 지워지지 않는 webn/에 둬요 ───
await test('앱 새 판 받기 · 받아 둔 판 폴더가 없으면 표시를 지우고 webn/에 다시 받아 다음에 켤 판으로 적어요 (판 -518)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(async () => {
    const files = {}, calls = [];
    const FS = { stat: async ({ path }) => { if (!(path in files)) throw new Error('없음'); return {}; },
      writeFile: async ({ path, data }) => { files[path] = data; }, getUri: async ({ path }) => ({ uri: 'file:///data/' + path }),
      readdir: async ({ path }) => ({ files: [...new Set(Object.keys(files).filter(k => k.startsWith(path + '/')).map(k => k.split('/')[1]))].map(name => ({ name })) }),
      rmdir: async ({ path }) => { for (const k of Object.keys(files)) if (k.startsWith(path + '/')) delete files[k]; calls.push(['rm', path]); } };
    const MA = { setWeb: async o => calls.push(['web', o.path]), setWebNext: async o => calls.push(['next', o.path]) };
    window.Capacitor = { Plugins: { Filesystem: FS, MdApp: MA } }; window.MD_APP = { h: '0'.repeat(64) }; window.MD_WEB_BASE = location.origin + location.pathname.replace(/[^/]*$/, '');
    const of = window.fetch; window.fetch = (u, o) => /^\/(native\.js|icon|apple)/.test(String(u)) ? Promise.resolve(new Response('// n')) : of(u, o);   // 앱 속 파일 흉내
    dispatchEvent(new Event('pointerdown'));   // 만진 뒤 → 지금 화면은 안 바꾸고 다음에 켤 때
    files['webn/ffffffffffffffff/index.html'] = 'old';   // 예전에 받아 두고 이젠 안 쓰는 폴더
    localStorage.setItem('mdWebNext', 'a'.repeat(64)); localStorage.removeItem('mdUpAt');   // 받아 둠 표시만 있고 폴더는 지워진 상태(판 487로 되돌아간 휴대폰)
    await __T.recUpdate(true);
    const nx = localStorage.getItem('mdWebNext'), dir = 'webn/' + (nx || '').slice(0, 16);
    return { nx, has: !!files[dir + '/index.html'], inj: /window\.MD_APP=/.test(files[dir + '/index.html'] || ''), next: calls.filter(c => c[0] === 'next').map(c => c[1]), web: calls.filter(c => c[0] === 'web').length, old: !!files['webn/ffffffffffffffff/index.html'], v: localStorage.getItem('mdWebNextV'), er: localStorage.getItem('mdUpErr'), base: window.MD_WEB_BASE, at: localStorage.getItem('mdUpAt') };
  });
  ok(r.nx && r.nx !== 'a'.repeat(64) && r.has && r.inj, '새로 받아 webn/에 둠: ' + JSON.stringify(r));
  ok(r.next.length === 1 && /\/webn\//.test(r.next[0]) && r.web === 0, '다음에 켤 판은 webn/ 폴더, 만진 뒤라 지금 화면은 그대로: ' + JSON.stringify(r));
  ok(!r.old && /514|-\d+/.test(r.v || ''), '안 쓰는 webn/ 폴더는 지우고 판 글을 남김: ' + JSON.stringify(r));
  noErr(page, '새 판 받기');
});

// ─── 판 -691: 느린 인터넷에서 받는 중 화면을 옮기면 처음부터 다시 받아 끝까지 못 받던 것 ───
await test('앱 새 판 받기 · 받는 중 화면을 옮겨도 이어서 받고, 못 받으면 판 번호 옆 다시 받기 (판 -691)', async page => {
  const files = {}, calls = []; let dl = 0, html = '', bad = false;   // 휴대폰: 파일은 화면과 따로 살아 있어요
  const F = { stat: a => { const f = files[a.path]; if (!f) throw new Error('없음'); return { size: Buffer.byteLength(f.d), mtime: f.m }; }, readFile: a => { const f = files[a.path]; if (!f) throw new Error('없음'); return { data: a.encoding ? String(f.d) : Buffer.from(f.d).toString('base64') }; },
    writeFile: a => { files[a.path] = { d: a.data, m: Date.now() }; }, deleteFile: a => { delete files[a.path]; }, getUri: a => ({ uri: 'file:///data/' + a.path }), readdir: () => ({ files: [] }), rmdir: () => {},
    downloadFile: a => { dl++; if (bad) throw new Error('timeout'); files[a.path] = { d: html.slice(0, 200000), m: Date.now() }; return new Promise(() => {}); } };   // 앞부분만 받고 있는 중
  await page.exposeFunction('__phFS', async (m, a) => { try { return { v: await F[m](a) }; } catch (e) { return { e: e.message }; } }); await page.exposeFunction('__phMA', (m, a) => { calls.push([m, a.path]); });
  const set = () => page.evaluate(() => { const FS = {}, MA = {}; for (const m of ['stat', 'readFile', 'writeFile', 'deleteFile', 'getUri', 'readdir', 'rmdir', 'downloadFile']) FS[m] = async a => { const r = await window.__phFS(m, a); if (r.e) throw new Error(r.e); return r.v; }; for (const m of ['setWeb', 'setWebNext']) MA[m] = a => window.__phMA(m, a);
    window.Capacitor = { Plugins: { Filesystem: FS, MdApp: MA } }; window.MD_APP = { h: '0'.repeat(64) }; window.MD_WEB_BASE = location.origin + location.pathname.replace(/[^/]*$/, ''); dispatchEvent(new Event('pointerdown'));
    const of = window.fetch; window.__idx = 0; window.fetch = (u, o) => /^\/(native\.js|icon|apple)/.test(String(u)) ? Promise.resolve(new Response('// n')) : /index\.html\?u=/.test(String(u)) ? (window.__idx++, Promise.reject(new Error('Failed to fetch'))) : of(u, o); });
  await page.goto(BASE + '?my=1'); await sleep(300); html = await page.evaluate(async () => (await fetch(location.pathname.replace(/[^/]*$/, '') + 'index.html', { cache: 'no-store' })).text());
  await set(); await page.evaluate(() => { localStorage.removeItem('mdUpAt'); localStorage.removeItem('mdWebNext'); __T.recUpdate(true); }); await sleep(1500);
  await page.goto(BASE + '?my=1'); await sleep(300); await set();   // 받는 중에 화면을 옮김
  const P = page.evaluate(async () => { await __T.recUpdate(true); return { nx: localStorage.getItem('mdWebNext'), job: localStorage.getItem('mdUpDl'), idx: window.__idx }; });
  await sleep(1500); const k = Object.keys(files).find(x => /\.tmp$/.test(x)); if (k) files[k] = { d: html, m: Date.now() };   // 휴대폰이 마저 받음
  const r = await P, dir = 'webn/' + (r.nx || '').slice(0, 16);
  ok(dl === 1 && r.idx === 0 && r.nx && !!files[dir + '/index.html'] && calls.some(c => c[0] === 'setWebNext' && c[1].endsWith(dir)), '화면을 옮겨도 하나로 이어서 받아요: ' + JSON.stringify([dl, r, calls]));
  ok(r.job === null && !files[k], '다 받으면 임시 파일을 치워요: ' + JSON.stringify([r.job, k]));
  bad = true; const b = await page.evaluate(async () => { localStorage.removeItem('mdWebNext'); localStorage.removeItem('mdWebNextV'); localStorage.removeItem('mdUpAt'); await __T.recUpdate(true); return __T.updErrNote(); });
  ok(/다시 받기/.test(b), '못 받으면 바로 알려요: ' + b);
  bad = false; F.downloadFile = a => { dl++; files[a.path] = { d: html, m: Date.now() }; return {}; }; dl = 0;
  files['mpdup-old.tmp'] = { d: html.replace(/const UI_VER = '[^']+'/, "const UI_VER = '2026.01.01-100'"), m: Date.now() - 540000 };   // 점검자: 앞 화면이 남긴 예전 판 파일 · 시계가 앞섰다 돌아온 휴대폰
  const c = await page.evaluate(async () => { localStorage.setItem('mdUpDl', JSON.stringify({ f: 'mpdup-old.tmp', t: Date.now() - 540000 })); localStorage.setItem('mdUpLatest', window.MD_APP.h); localStorage.setItem('mdUpAt', String(Date.now() + 30 * 864e5)); await __T.recUpdate(); await __T.recUpdate(true); return { nx: localStorage.getItem('mdWebNext'), v: localStorage.getItem('mdWebNextV') }; });
  ok(c.nx === r.nx && !/-100$/.test(c.v || '') && dl === 1, '남은 예전 판 파일은 버리고 새로 받아요: ' + JSON.stringify([c, dl]));
  ok(/<\/html>\s*$/.test(html), 'index.html은 </html>로 끝나야 해요(앱이 온전히 받았는지 보는 표시)');
  noErr(page, '이어 받기');
});

// ─── 판 -610: 다음에 켤 판이 지워진 폴더를 가리켜 APK 속 예전 판으로 돌아가지 않게 ───
await test('앱 새 판 받기 · 받아 둔 판이 없어도 다음에 켤 판은 지금 판 폴더(지워질 수 있는 폴더를 가리키지 않아요) (판 -610)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(async () => {
    const files = {}, calls = [];
    const FS = { stat: async ({ path }) => { if (!(path in files)) throw new Error('없음'); return {}; },
      writeFile: async ({ path, data }) => { files[path] = data; }, getUri: async ({ path }) => ({ uri: 'file:///data/' + path }),
      readdir: async ({ path }) => ({ files: [...new Set(Object.keys(files).filter(k => k.startsWith(path + '/')).map(k => k.split('/')[1]))].map(name => ({ name })) }),
      rmdir: async ({ path }) => { for (const k of Object.keys(files)) if (k.startsWith(path + '/')) delete files[k]; } };
    const MA = { setWeb: async o => calls.push(['web', o.path]), setWebNext: async o => calls.push(['next', o.path]) };
    window.Capacitor = { Plugins: { Filesystem: FS, MdApp: MA } }; window.MD_WEB_BASE = location.origin + location.pathname.replace(/[^/]*$/, '');
    const txt = await (await fetch(window.MD_WEB_BASE + 'index.html?u=' + Date.now(), { cache: 'no-store' })).text();
    const H = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)))].map(b => b.toString(16).padStart(2, '0')).join('');
    window.MD_APP = { h: H }; dispatchEvent(new Event('pointerdown'));
    files['web/' + H.slice(0, 16) + '/index.html'] = 'cur'; files['web/' + H.slice(0, 16) + '/native.js'] = 'n';   // 지금 판은 앱 속 native.js가 받은 web/ 폴더에
    localStorage.setItem('mdWebNext', 'b'.repeat(64)); localStorage.removeItem('mdUpAt');   // 없는 폴더를 가리키는 받아 둠 표시
    await __T.recUpdate(true);
    const a = { next: calls.filter(c => c[0] === 'next').map(c => c[1]), web: calls.filter(c => c[0] === 'web').length, nx: localStorage.getItem('mdWebNext') };
    calls.length = 0; const Z = 'c'.repeat(64); files['web/' + Z.slice(0, 16) + '/index.html'] = 'next'; localStorage.setItem('mdWebNext', Z); localStorage.removeItem('mdUpAt');   // 점검자: native가 받은 web/ 판(예전 APK cleanWeb이 지울 수 있음)은 받아 둔 판으로 안 씀
    await __T.recUpdate(true);
    const b = { next: calls.filter(c => c[0] === 'next').map(c => c[1]), nx: localStorage.getItem('mdWebNext') };
    return { H: H.slice(0, 16), a, b, Z: Z.slice(0, 16) };
  });
  ok(r.a.next.length >= 1 && r.a.next.every(x => x.includes('/web/' + r.H)) && r.a.web === 0 && r.a.nx === null, '받아 둔 판이 없으면 다음에 켤 판 = 지금 판 폴더: ' + JSON.stringify(r.a));
  ok(!r.b.next.some(x => x.includes('/web/' + r.Z)) && r.b.next.some(x => x.includes('/web/' + r.H)), 'web/에만 있는 받아 둔 판은 가리키지 않고 지금 판 폴더로: ' + JSON.stringify(r.b));
  noErr(page, '새 판 지키기');
});

// ─── 판 -642: 예전 판 표시로 바꾸다 그 폴더가 지워져 'localhost 웹페이지를 사용할 수 없음' ───
await test('앱 새 판 · 받아 둔 판이 지금보다 예전이면 다시 열 때 그 판으로 안 바꾸고, 받기·바꾸기는 한 번에 하나 (판 -642)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(async () => {
    const files = {}, calls = [];
    const FS = { stat: async ({ path }) => { if (!(path in files)) throw new Error('없음'); return {}; },
      readFile: async ({ path }) => { if (!(path in files)) throw new Error('없음'); return { data: files[path] }; },
      writeFile: async ({ path, data }) => { files[path] = data; }, getUri: async ({ path }) => ({ uri: 'file:///data/' + path }),
      readdir: async ({ path }) => ({ files: [...new Set(Object.keys(files).filter(k => k.startsWith(path + '/')).map(k => k.split('/')[1]))].map(name => ({ name })) }),
      rmdir: async ({ path }) => { await new Promise(r => setTimeout(r, 5)); for (const k of Object.keys(files)) if (k.startsWith(path + '/')) delete files[k]; calls.push(['rm', path]); } };
    const MA = { setWeb: async o => { calls.push(['web', o.path, !!files[o.path.replace('/data/', '') + '/index.html']]); }, setWebNext: async o => calls.push(['next', o.path]) };
    window.Capacitor = { Plugins: { Filesystem: FS, MdApp: MA } }; window.MD_WEB_BASE = location.origin + location.pathname.replace(/[^/]*$/, '');
    const txt = await (await fetch(window.MD_WEB_BASE + 'index.html?u=' + Date.now(), { cache: 'no-store' })).text();
    const H = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)))].map(b => b.toString(16).padStart(2, '0')).join('');
    window.MD_APP = { h: H }; dispatchEvent(new Event('pointerdown'));
    files['webn/' + H.slice(0, 16) + '/index.html'] = 'cur'; files['webn/' + H.slice(0, 16) + '/native.js'] = 'n';
    const O = 'd'.repeat(64); files['webn/' + O.slice(0, 16) + '/index.html'] = "<script>const UI_VER = '2026.12.18-640-x';</script>"; files['webn/' + O.slice(0, 16) + '/native.js'] = 'n';
    localStorage.setItem('mdWebNext', O); localStorage.removeItem('mdWebNextV'); localStorage.removeItem('mdUpAt');   // 켜자마자 새 판으로 바꿔서 예전 판 표시가 남은 휴대폰
    await Promise.all([__T.updResume(true), __T.recUpdate(true)]);   // 아침에 다시 열 때 둘이 같이 돌아요
    await new Promise(r => setTimeout(r, 50));
    const first = calls.slice(), nx1 = localStorage.getItem('mdWebNext');
    const N = 'e'.repeat(64); files['webn/' + N.slice(0, 16) + '/index.html'] = "<script>const UI_VER = '2099.01.01-9999-x';</script>"; localStorage.setItem('mdWebNext', N);
    const P = 'f'.repeat(64); files['webn/' + P.slice(0, 16) + '/index.html'] = 'x'; localStorage.setItem('mdWebNext', P); const rf = FS.readFile; FS.readFile = async () => { throw new Error('못 읽음'); };   // 판을 못 읽으면 안 바꿔요(점검자)
    calls.length = 0; await __T.updResume(true); const noVer = calls.filter(c => c[0] === 'web').length; FS.readFile = rf;
    localStorage.setItem('mdWebNext', N);
    calls.length = 0; await __T.updResume(true); await __T.recUpdate(true);   // 바꾸기 시작한 뒤엔 이 화면에서 지우기 안 함(점검자)
    return { first, nx1, H, noVer, after: calls.slice() };
  });
  ok(!r.first.some(c => c[0] === 'web'), '예전 판 폴더로 바꾸지 않아요: ' + JSON.stringify(r.first));
  ok(r.nx1 === r.H && r.first.filter(c => c[0] === 'next').every(c => c[1].includes('/webn/' + r.H.slice(0, 16))), '받아 둔 판 표시 = 지금 판, 다음에 켤 판도 지금 판: ' + JSON.stringify(r));
  ok(r.after.some(c => c[0] === 'web' && c[1].includes('/webn/eeee') && c[2]), '받아 둔 판이 새 판이면 다시 열 때 바꿔요: ' + JSON.stringify(r.after));
  ok(r.noVer === 0, '받아 둔 판의 판 번호를 못 읽으면 안 바꿔요: ' + r.noVer);
  ok(!r.after.some(c => c[0] === 'rm'), '바꾸기 시작한 뒤엔 폴더를 안 지워요: ' + JSON.stringify(r.after));
  noErr(page, '예전 판 표시');
});

// ─── 판 -584: 여행 결과 그날 끝 '○○에서 묵음' ───
await test('여행 결과 · 날 사이에 묵은 숙소 한 줄(계획 숙소 이름, 없으면 숙소) (판 -584)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    ['nA', 'nB', 'nC'].forEach((id, i) => { const t0 = new Date(`2026-12-1${1 + i}T10:00:00+09:00`).getTime(), tr = [];
      for (let j = 0; j <= 40; j++) tr.push([34.66 + j * 0.001, 135.50 + j * 0.001, t0 + j * 5 * 60e3]);
      set('track:' + id, tr); set('walkAlbum:' + id, 'album_ns'); set('walkMode:' + id, 'travel'); set('walkTz:' + id, 'Asia/Tokyo'); set('trackName:' + id, '오사카 ' + (i + 1) + '일차'); });
    { const t0 = new Date('2026-12-14T10:00:00+09:00').getTime(), tr = []; for (let j = 0; j <= 40; j++) tr.push([35.68 + j * 0.001, 139.76, t0 + j * 5 * 60e3]);   // 밤 비행기·버스로 도쿄(25km 넘게 옮김) → 그 밤은 묵음 없음
      set('track:nD', tr); set('walkAlbum:nD', 'album_ns'); set('walkMode:nD', 'travel'); set('walkTz:nD', 'Asia/Tokyo'); }
    set('albums', [{ id: 'album_ns', name: '오사카 자유', days: ['nA', 'nB', 'nC', 'nD'], last: Date.now() }]);
    __T.planSave({ id: 'pl_ns', name: '오사카 자유', start: '2026-12-11', nd: 4, it: [{ id: 'i1', k: 'stay', d: 0, n: '난바 호텔' }, { id: 'i2', k: 'spot', d: 1, n: '오사카성' }, { id: 'i3', k: 'stay', d: 2, n: '후보 호텔', cands: ['후보 호텔', '다른 호텔'], hfix: 0 }] });
  });
  await page.evaluate(async () => { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 240;
    for (const [i, id] of ['nA', 'nB'].entries()) for (let k = 0; k < 2; k++) { const x = cv.getContext('2d'); x.fillStyle = ['#d98a4b', '#3f7fb5', '#5a9b5a', '#c44'][i * 2 + k]; x.fillRect(0, 0, 320, 240);
      const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)), ts = new Date(`2026-12-1${1 + i}T10:00:00+09:00`).getTime() + (150 + k * 20) * 60e3, f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts });
      f.mdTs = ts; await __T.photoAddFiles([id], [f]); } });
  await page.evaluate(() => { location.href = './?my=1&t=album_ns'; }); await sleep(1800);
  const n = await page.evaluate(() => [...document.querySelectorAll('.ts-night')].map(e => e.textContent));
  if (process.env.SHOT) { await page.evaluate(() => document.querySelector('.ts-night').scrollIntoView({ block: 'center' })); await sleep(600); await page.screenshot({ path: process.env.SHOT }); }
  ok(n.length === 2, '날 사이 두 번(밤새 25km 넘게 옮긴 밤·마지막 날 뒤엔 없음): ' + JSON.stringify(n));
  ok(/난바 호텔에서 묵음/.test(n[0] || '') && /^🌙?숙소에서 묵음$/.test(n[1] || ''), '첫 밤은 계획 숙소 이름, 계획에 숙소가 없거나 아직 후보뿐인 밤은 이름 짐작 없이 숙소: ' + JSON.stringify(n));
  noErr(page, '묵은 숙소');
});

// ─── 판 -449: 길 없는 날 사진도 여행 결과 화면에 ───
await test('여행 결과 화면 · 길 없이 사진만 있는 날(출발 공항)도 나와요, 같은 날짜면 그날에 붙어요 (판 -449)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = new Date('2026-02-27T10:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i <= 100; i++) tr.push([32.80 + i * 0.002, 130.70 + i * 0.004, t0 + i * 5 * 60e3]);
    set('track:kA', tr); set('track:kB', []); set('track:kC', []);
    ['kA', 'kB', 'kC'].forEach(id => { set('walkAlbum:' + id, 'album_ky'); set('walkMode:' + id, 'travel'); set('walkTz:' + id, 'Asia/Seoul'); });
    set('albums', [{ id: 'album_ky', name: '큐슈', days: ['kA', 'kB', 'kC'], last: Date.now() }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48;
    const add = async (id, ts, la, ln, c) => { const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], 'p.jpg', { type: 'image/jpeg', lastModified: ts }); f.mdLL = [la, ln]; await __T.photoAddFiles([id], [f]); };
    for (let i = 0; i < 3; i++) await add('kB', new Date('2026-02-27T07:00:00+09:00').getTime() + i * 4 * 60e3, 37.449, 126.451, '#a' + i + '0');   // 인천공항(길 없는 날, 같은 날짜)
    await add('kA', t0 + 60 * 60e3, 32.824, 130.748, '#0b0');
    for (let i = 0; i < 2; i++) await add('kC', new Date('2026-03-01T09:00:00+09:00').getTime() + i * 60e3, 33.59, 130.40, '#00' + i);   // 다른 날짜, 길 없음
    set('track:kD', []); set('walkAlbum:kD', 'album_ky'); set('walkMode:kD', 'travel'); const A = JSON.parse(localStorage.getItem('albums')); A[0].days.push('kD'); set('albums', A);
    for (let i = 0; i < 2; i++) { const x = cv.getContext('2d'); x.fillStyle = '#c' + i + 'c'; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); await __T.photoAddFiles(['kD'], [new File([b], 'n.jpg', { type: 'image/jpeg', lastModified: new Date('2026-03-02T09:00:00+09:00').getTime() + i * 60e3 })]); }   // 위치 없는 사진만 있는 날
  });
  const r = await page.evaluate(async () => { location.href = './?my=1&t=album_ky'; });
  await sleep(1800);
  const o = await page.evaluate(() => ({ days: new Set([...document.querySelectorAll('.ts-dl')].map(e => e.dataset.dn)).size, imgs: document.querySelectorAll('.ts-body img, .ts-sc img, .ts-ph img').length, nums: [...document.querySelectorAll('b')].map(b => b.textContent).slice(0, 8) }));
  const html = await page.evaluate(() => document.body.innerText);
  ok(o.imgs >= 8, '사진 8장이 다 보여요(위치 없는 날도): ' + JSON.stringify(o));
  ok(o.days === 3, '날은 셋(큐슈 하루 + 다른 날짜 하루 + 위치 없는 날): ' + JSON.stringify(o));
  noErr(page, '길 없는 날');
});

// ─── 판 -629: 이동 중 사진도 빠짐없이 ───
await test('여행 사진 화면 · 이동 중에 찍은 사진이 12장을 넘어도 모두, 세 장씩 줄로 보여요 (판 -629·-632)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = new Date('2026-03-10T09:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i <= 120; i++) tr.push([33.30 + i * 0.0005, 126.40 + i * 0.0005, t0 + i * 60e3]);
    set('track:sa', tr); set('walkMode:sa', 'travel'); set('walkTz:sa', 'Asia/Seoul'); set('walkAlbum:sa', 'album_sa');
    set('track:sb', tr.map(q => [q[0], q[1], q[2] + 864e5])); set('walkMode:sb', 'travel'); set('walkTz:sb', 'Asia/Seoul'); set('walkAlbum:sb', 'album_sa');
    set('albums', [{ id: 'album_sa', name: '이동 사진', days: ['sa', 'sb'], last: Date.now() }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d'), F = [];
    for (let i = 0; i < 30; i++) { const k = 5 + i * 2; x.fillStyle = `rgb(${i * 8},${255 - i * 8},90)`; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); const f = new File([b], i + '.jpg', { type: 'image/jpeg', lastModified: t0 + k * 60e3 }); f.mdLL = [33.30 + k * 0.0005, 126.40 + k * 0.0005]; F.push(f); }
    await __T.photoAddFiles(['sa', 'sb'], F);
  });
  await page.goto(BASE + '?my=1&t=album_sa&all=1'); await page.waitForSelector('.ts-dl', { timeout: 15000, state: 'attached' }); await sleep(1500);
  const r = await page.evaluate(async () => { const all = (await __T.photoList('sa')).map(p => String(p.id)), S = new Set([...document.querySelectorAll('.ts-body [data-pid], .ts-ph [data-pid], .ts-sc [data-pid]')].map(e => e.dataset.pid));
    return { all: all.length, miss: all.filter(i => !S.has(i)).length, row: Math.max(...[...document.querySelectorAll('.ts-ph')].map(b => b.querySelectorAll('[data-pid]').length)), plus: document.querySelectorAll('.ts-ph-n').length }; });
  ok(r.all === 30 && r.row > 12 && r.miss === 0 && r.plus === 0, '사진 30장이 하나도 빠짐없이 보여요: ' + JSON.stringify(r));
  await page.evaluate(() => { const b = [...document.querySelectorAll('.ts-ph')].sort((p, q) => q.children.length - p.children.length)[0]; b.lastElementChild.scrollIntoView({ block: 'center', inline: 'center' }); }); await sleep(900);
  ok(await page.evaluate(() => { const b = [...document.querySelectorAll('.ts-ph')].sort((p, q) => q.children.length - p.children.length)[0], im = b.lastElementChild; return im.complete && im.naturalWidth > 0; }), '줄 맨 끝 사진도 넘기면 그림이 보여요');
  const g = await page.evaluate(() => { const b = [...document.querySelectorAll('.ts-ph')].sort((p, q) => q.children.length - p.children.length)[0], R = [...b.children].map(e => e.getBoundingClientRect()); return { over: b.scrollWidth - b.clientWidth, cols: new Set(R.map(r => Math.round(r.left))).size, right: Math.max(...R.map(r => r.right)), vw: innerWidth }; });
  ok(g.over <= 1 && g.cols === 3 && g.right <= g.vw, '옆으로 밀지 않아도 세 장씩 줄로 다 보여요 (판 -632): ' + JSON.stringify(g));
  noErr(page, '이동 중 사진 모두');
});

await test('기록 찾기 · 기록이 50개를 넘어도 모두 나와요 (판 -629)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 200 * 864e5;
    for (let i = 0; i < 70; i++) { set('track:q' + i, [[37.5, 127, t0 + i * 864e5], [37.501, 127.001, t0 + i * 864e5 + 6e5], [37.502, 127.002, t0 + i * 864e5 + 12e5]]); set('walkMode:q' + i, 'walk'); set('trackName:q' + i, '산책 ' + i); } });
  await page.goto(BASE + '?my=1'); await sleep(1200);
  await page.click('[aria-label="기록 찾기"]'); await page.waitForSelector('input[type=search]'); await sleep(300);
  const r = await page.evaluate(() => { const b = document.querySelector('input[type=search]').closest('.sheet'); return { n: b.querySelectorAll('.c-ev a').length, tx: b.innerText.match(/전체 (\d+)개/)?.[1] }; });
  ok(r.n === 70 && +r.tx === 70, '적힌 수만큼 목록에도 다 나와요: ' + JSON.stringify(r));
  noErr(page, '기록 찾기 모두');
});

// ─── 판 -450: 오래 머문 시간이 섞여도 차로 간 길은 차 ───
await test('여행 결과 화면 · 오래 머문 뒤 차로 간 이동은 차, 시간은 움직인 시간 (판 -450)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(() => { const t0 = Date.now() - 864e5, tr = [];
    for (let i = 0; i < 300; i++) tr.push([33.25 + (i % 2) * 0.00002, 126.40, t0 + i * 60e3]);   // 5시간 같은 자리(점 많음)
    for (let i = 1; i <= 30; i++) tr.push([33.25 + i * 0.006, 126.40 + i * 0.004, t0 + 300 * 60e3 + i * 60e3]);   // 30분 동안 약 24km
    const modes = 'w'.repeat(tr.length);
    const car = __T.tsLegKind(tr, 0, tr.length - 1, modes), walk = __T.tsLegKind(tr.slice(0, 40).concat([[33.252, 126.401, t0 + 60 * 60e3]]), 0, 40, 'w'.repeat(41));
    const pm = []; for (let i = 0; i <= 60; i++) pm.push([33.25 + i * 0.002, 126.40 + i * 0.001, t0 + i * 6 * 60e3]);   // 사진으로 만든 길(고도 없음) 14km를 6시간에 고르게
    const made = __T.tsLegKind(pm, 0, 60, 'w'.repeat(61)), real = __T.tsLegKind(pm.map(q => [q[0], q[1], q[2], 50]), 0, 60, 'w'.repeat(61));
    return { k: car.k, min: Math.round(car.ms / 60000), wk: walk.k, made: made.k, mmin: Math.round(made.ms / 60000), real: real.k }; });
  ok(r.k === 'c' && r.min >= 25 && r.min <= 40 && r.wk === 'w' && r.made === 'c' && r.mmin < 60 && r.real === 'w', '이동 종류·시간: ' + JSON.stringify(r));
  noErr(page, '이동 종류');
});

await test('여행 결과 화면 · 가까운 두 곳 사이 GPS 튐은 걷기, 먼 곳은 그대로 차 (판 -584)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(() => { const t0 = Date.now() - 864e5, J = [], F = [];
    for (let i = 0; i <= 12; i++) J.push([34.6687 + (i % 2 ? 0.004 : 0) + i * 0.00002, 135.5010 + (i % 3 ? 0.003 : 0), t0 + i * 30e3, 20]);   // 도톤보리 빌딩 사이: 6분 동안 수백 m씩 튀고 제자리(두 곳 곧은 거리 약 30m)
    J[12] = [34.6690, 135.5012, t0 + 12 * 30e3, 20];
    for (let i = 0; i <= 20; i++) F.push([34.6687 + i * 0.006, 135.5010, t0 + i * 60e3, 20]);   // 20분에 13km — 진짜 탈것
    const L = []; for (let i = 0; i <= 30; i++) { const u = i <= 15 ? i : 30 - i; L.push([34.6687 + u * 0.002, 135.5010 + u * 0.001, t0 + i * 60e3, 20]); }   // 차로 3km 나갔다 제자리 근처로 돌아옴
    const S = J.map(q => q.slice()), a = __T.tsLegKind(J, 0, 12, 'w'.repeat(13)), b = __T.tsLegKind(F, 0, 20, 'w'.repeat(21)), c = __T.tsLegKind(L, 0, 30, 'w'.repeat(31)), e = __T.tsLegKind(S, 0, 12, 'c'.repeat(13));
    return { near: a.k, min: Math.round(a.ms / 60000), far: b.k, loop: c.k, sensor: e.k }; });
  ok(r.near === 'w' && r.min <= 2 && r.far === 'c', '가까운 두 곳은 걷기(시간은 걷는 빠르기)·먼 곳은 차: ' + JSON.stringify(r));
  ok(r.loop === 'c' && r.sensor === 'w', '멀리 갔다 돌아온 차는 그대로 차, 가까운 두 곳 사이는 차 조각 표시가 있어도 걷기(판 -585 — 그 표시도 GPS 튐이었음): ' + JSON.stringify(r));
  noErr(page, '가까운 두 곳 이동');
});

// ─── 판 -478: 포토북 — 사진 밑은 시각 대신 곳 이름, 지도 번호는 곳마다, 차·비행기로 간 날은 걸은 거리 없음·도착지에 지도 맞춤 ───
await test('포토북 · 곳 이름·곳 번호·걸은 거리 (판 -478)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const id = 'walk_pbook1', set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = new Date('2026-02-26T08:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i < 10; i++) tr.push([37.46 + i * 1e-4, 126.44, t0 + i * 60e3, 10]);                              // 인천공항(출발)
    for (let i = 0; i < 120; i++) tr.push([33.59 + i * 4e-4, 130.40 + i * 6e-4, t0 + 4 * 36e5 + i * 60e3, 20]);       // 후쿠오카 → 버스로 멀리(시속 15km 넘음)
    set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '큐슈 시험');
    set('walkSpots:' + id, [{ k: 'stay', un: 1, n: '다자이후 텐만구', lat: 33.59, lng: 130.40, ts: t0 + 4 * 36e5, te: t0 + 4.5 * 36e5 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const P = [[37.46, 126.44, 5], [33.5901, 130.4001, 245], [33.5902, 130.4002, 250], [33.62, 130.45, 300], [33.63, 130.46, 305], [33.6302, 130.4602, 310]];
    for (let i = 0; i < P.length; i++) { x.fillStyle = `hsl(${i * 50},70%,50%)`; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
      await __T.photoPut({ id: 'pb' + i, t: id, ts: t0 + P[i][2] * 60e3, lat: P[i][0], lng: P[i][1], blob: b, thumb: '' }); }
    await __T.photoBook(id);
    for (let k = 0; k < 60 && !(__T.photoBook._last && __T.photoBook._last.book.children.length); k++) await new Promise(z => setTimeout(z, 500));
    const L = __T.photoBook._last, d = L.days[0], cap = L.capFor;
    return { foot: d.foot, win: !!d.win, nos: d.rest.map(r => r._g && r._g.no || 0), caps: d.rest.map(cap), pages: L.book.children.length, title: d.title };
  });
  ok(r.pages >= 3, '쪽이 만들어져야 해요: ' + JSON.stringify(r));
  ok(r.foot === false, '여행 기록은 걸은 거리를 쓰지 않아요: ' + JSON.stringify(r));
  ok(r.win, '비행기로 간 날은 도착한 곳에 지도를 맞춰요: ' + JSON.stringify(r));
  ok(!r.caps.some(c => /오전|오후|\d{1,2}:\d{2}/.test(c)), '사진 밑에 시각이 없어야 해요: ' + JSON.stringify(r.caps));
  ok(r.caps.includes('다자이후 텐만구'), '직접 붙인 곳 이름이 사진 밑에(판 -524 짐작한 이름은 안 씀): ' + JSON.stringify(r.caps));
  ok(r.nos.filter(Boolean).length >= 1 && new Set(r.nos.filter(Boolean)).size < r.nos.filter(Boolean).length + 1, '곳 번호: ' + JSON.stringify(r.nos));
  noErr(page, '포토북');
});

// ─── 판 -482: 웹 포토북 — 동영상이 그 칸에서 재생, PDF엔 첫 장면(▶)으로 ───
await test('웹 포토북 · 동영상 칸·PDF는 필요할 때 (판 -482)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const id = 'walk_pbvid1', set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = new Date('2026-03-01T10:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i < 60; i++) tr.push([33.24 + i * 1e-4, 131.60 + i * 1e-4, t0 + i * 60e3, 20]);
    set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '벳푸 시험');
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    for (let i = 0; i < 5; i++) { x.fillStyle = `hsl(${i * 60},70%,50%)`; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
      await __T.photoPut({ id: 'pv' + i, t: id, ts: t0 + i * 10 * 60e3, lat: 33.24 + i * 1e-3, lng: 131.60, blob: b, thumb: '' }); }
    const th = cv.toDataURL('image/jpeg', .8);
    await __T.photoPut({ id: 'vv1', t: id, ts: t0 + 25 * 60e3, lat: 33.242, lng: 131.60, v: 1, blob: new Blob([new Uint8Array(64)], { type: 'video/mp4' }), thumb: th });
    await __T.photoBook(id);
    for (let k = 0; k < 60 && !(__T.photoBook._last && __T.photoBook._last.book.children.length); k++) await new Promise(z => setTimeout(z, 500));
    const L = __T.photoBook._last, bk = L.book, before = L.S.pages.length;
    const P = await L.pdfPages();
    return { pages: bk.children.length, vids: bk.querySelectorAll('video').length, chip: bk.textContent.includes('동영상 1'), pdfBefore: before, pdf: P.length, cover: !!bk.children[0].querySelector('img') };
  });
  ok(r.pages >= 4, '표지·날 첫 쪽·사진 쪽·다녀온 길: ' + JSON.stringify(r));
  ok(r.vids === 1 && r.chip, '동영상 칸이 있어야 해요: ' + JSON.stringify(r));
  ok(r.pdfBefore === 0 && r.pdf >= 3, 'PDF는 처음엔 안 그리고, 필요할 때 그려요: ' + JSON.stringify(r));
  ok(r.cover, '표지 사진: ' + JSON.stringify(r));
  noErr(page, '웹 포토북');
});

// ─── 판 -484: 포토북 — 같은 날 기록은 한 날로, 차로 간 기록은 '달린 거리'에 안 넣음, 거의 같은 사진은 한 장 ───
await test('포토북 · 같은 날 합치기·닮은 사진 한 장 (판 -484)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = new Date('2026-10-17T07:00:00+09:00').getTime();
    const A = 'walk_pbday_a', B = 'walk_pbday_b', ta = [], tb = [];
    for (let i = 0; i < 60; i++) ta.push([36.99 - i * 0.008, 126.9 - i * 0.004, t0 + i * 60e3, 20]);                 // 차로 1시간(시속 50km 넘음)
    for (let i = 0; i < 301; i++) tb.push([36.52 + i * 0.0003 + (i % 3) * 2e-6, 126.35 + (i % 5) * 3e-6, t0 + 2 * 36e5 + i * 12e3, 10 + (i % 7) * 1.3, 1]);   // 10km 달리기(진짜 GPS처럼 고도·흔들림)
    set('track:' + A, ta); set('walkMode:' + A, 'run'); set('track:' + B, tb); set('walkMode:' + B, 'run');
    set('albums', [{ id: 'album_pbday', name: '태안 시험', mode: 'run', days: [A, B], at: Date.now() }]); set('walkAlbum:' + A, 'album_pbday'); set('walkAlbum:' + B, 'album_pbday');
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const pic = async (h, k) => { x.fillStyle = `hsl(${h},70%,50%)`; x.fillRect(0, 0, 64, 48); x.fillStyle = '#fff'; x.fillRect(k * 8, 10, 14, 20); return [await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)), cv.toDataURL('image/jpeg', .8)]; };
    const P = [[0, 1, 10], [0, 1, 10.5], [120, 4, 30], [240, 6, 50]];   // 앞 둘은 30초 사이 같은 사진
    for (let i = 0; i < P.length; i++) { const [b, th] = await pic(P[i][0], P[i][1]); await __T.photoPut({ id: 'pd' + i, t: B, ts: t0 + 2 * 36e5 + P[i][2] * 60e3, lat: 36.52 + P[i][2] * 0.0015, lng: 126.35, blob: b, thumb: th }); }
    await __T.photoBook('album_pbday');
    for (let k = 0; k < 60 && !(__T.photoBook._last && __T.photoBook._last.book.children.length); k++) await new Promise(z => setTimeout(z, 500));
    const L = __T.photoBook._last, d = L.days[0];
    return { nDays: L.days.length, sub: L.S.sub, ph: d.ph.length, twin: d.twin, foot: d.foot, walk: Math.round(d.walk) };
  });
  ok(r.nDays === 1, '같은 날 기록 둘은 한 날: ' + JSON.stringify(r));
  ok(!/박/.test(r.sub || ''), '하루 여행에 n박 m일이 붙으면 안 돼요: ' + JSON.stringify(r));
  ok(r.ph === 3 && r.twin === 1, '30초 사이 같은 사진은 한 장: ' + JSON.stringify(r));
  ok(r.foot && r.walk > 8000 && r.walk < 12000, '달린 거리는 달린 기록만(차로 간 길 빼고): ' + JSON.stringify(r));
  noErr(page, '포토북 같은 날');
});

// ─── 판 -486: 포토북 — 앱이 붙인 '거꾸로 만든 기록' 글은 안 씀, 뺀 사진은 안 넣음, 차로 간 길은 지도 맞추기에서 뺌 ───
await test('포토북 · 앱 글 빼기·뺀 사진·차 길 지도 (판 -486)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = new Date('2026-10-18T09:00:00+09:00').getTime(), id = 'walk_pb486', tr = [];
    for (let i = 0; i < 60; i++) tr.push([36.99 - i * 0.008, 126.9 - i * 0.004, t0 + i * 60e3, 20, 0]);                                   // 차로 1시간
    for (let i = 0; i < 200; i++) tr.push([36.51 + i * 2e-5 + (i % 3) * 2e-6, 126.66 + (i % 5) * 3e-6, t0 + 4 * 36e5 + i * 30e3, 10 + (i % 7), 1]);   // 그다음 걷기
    set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '앱 글 시험'); set('walkNote:' + id, '📷 사진 3장으로 거꾸로 만든 기록이에요(위치 있는 사진 3장).');
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    for (let i = 0; i < 4; i++) { x.fillStyle = `hsl(${i * 80},70%,50%)`; x.fillRect(0, 0, 64, 48); x.fillStyle = '#000'; x.fillRect(i * 12, 5, 10, 30); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
      await __T.photoPut({ id: 'p486_' + i, t: id, ts: t0 + 4 * 36e5 + (10 + i * 20) * 60e3, lat: 36.51 + i * 1e-3, lng: 126.66, blob: b, thumb: cv.toDataURL('image/jpeg', .8) }); }
    set('pbHide:' + id, ['p486_2']);
    await __T.photoBook(id);
    for (let k = 0; k < 60 && !(__T.photoBook._last && __T.photoBook._last.book.children.length); k++) await new Promise(z => setTimeout(z, 500));
    const L = __T.photoBook._last, d = L.days[0];
    return { story: L.S.story, text: d.text, picks: d.pick.map(r => r.id), win: !!d.win };
  });
  ok(!/거꾸로/.test((r.story || '') + (r.text || '')), "앱이 붙인 글은 포토북 글로 안 써요: " + JSON.stringify(r));
  ok(!r.picks.includes('p486_2') && r.picks.length === 3, '뺀 사진은 안 넣어요: ' + JSON.stringify(r));
  ok(r.win, '차로 간 길은 지도 맞추기에서 빼요: ' + JSON.stringify(r));
  noErr(page, '포토북 486');
});

await test('사진첩 동영상도 기록·여행에 (판 -487)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 2 * 864e5, id = 'walk_vid487';
    set('track:' + id, [[36.75, 126.3, t0], [36.76, 126.31, t0 + 3 * 3600e3]]); set('walkMode:' + id, 'travel'); set('trackName:' + id, '동영상 시험');
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; cv.getContext('2d').fillRect(0, 0, 32, 24);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)), vid = new Blob([new Uint8Array(2048)], { type: 'video/mp4' });
    const G = [{ uri: 'p1', ts: t0 + 600e3, name: 'a.jpg', type: 'image/jpeg', lat: 36.751, lng: 126.301 },
      { uri: 'v1', ts: t0 + 1200e3, name: 'b.mp4', type: 'video/mp4', v: 1, dur: 12000, size: 2048, lat: 36.752, lng: 126.302 },
      { uri: 'v2', ts: t0 + 1800e3, name: 'c.mp4', type: 'video/mp4', v: 1, dur: 600000, size: 400 * 1048576 }];
    const calls = [];
    window.mdNativePhotos = { range: async (a, b) => ({ items: G.filter(x => !x.v && x.ts >= a && x.ts <= b) }), blob: async u => u[0] === 'v' ? vid : jpg, small: async () => jpg, between: async () => [] };
    window.Capacitor = { convertFileSrc: u => u, Plugins: { MdApp: { photosRange: async o => { calls.push(!!o.vid); return { items: G.filter(x => (o.vid || !x.v) && x.ts >= o.from && x.ts <= o.to).map(x => ({ ...x })) }; } } } };
    await __T.galleryOffer([id], true);
    const ps = await __T.photoList(id), v = ps.find(p => p.v);
    await __T.galleryOffer([id], true);
    const again = (await __T.photoList(id)).length;
    const pk = await __T.phPickList([id]);
    // 지난 여행 만들기(ptMake)도 동영상을 넣어요
    const items = __T.galTime(G.slice(0, 2).map(x => ({ ...x, ts: x.ts + 30 * 864e5 })));
    const m = await __T.ptMake(items, '동영상 여행', null);
    const made = []; for (const d of (JSON.parse(localStorage.getItem('albums') || '[]').find(a => a.id === m.al) || {}).days || []) made.push(...await __T.photoList(d));
    delete window.Capacitor; delete window.mdNativePhotos;
    return { n: ps.length, vid: v ? { v: v.v, thumb: !!v.thumb, type: v.blob && v.blob.type, lat: v.lat } : null, big: ps.some(p => p.ts === t0 + 1800e3), again, calls: calls.length && calls.every(Boolean),
      pick: { L: pk.L.length, fresh: pk.L.filter(o => !o.rec).length, bigVid: pk.bigVid }, made: made.map(p => !!p.v).sort(), ots: items[1].ots === items[1].ts };
  });
  ok(r.n === 2 && r.vid && r.vid.v === 1 && r.vid.thumb && r.vid.type === 'video/mp4' && r.vid.lat === 36.752, '사진첩 동영상이 진짜 위치·첫 장면과 함께 들어가야 해요: ' + JSON.stringify(r));
  ok(!r.big, '200MB 넘는 동영상은 빼요: ' + JSON.stringify(r));
  ok(r.again === 2 && r.calls, '다시 해도 동영상이 겹치면 안 되고, 동영상도 달라고 해야 해요: ' + JSON.stringify(r));
  ok(r.pick.L === 2 && r.pick.fresh === 0 && r.pick.bigVid === 1, "'+' 창은 넣은 동영상을 이미 들어 있는 것으로 알아봐요: " + JSON.stringify(r));
  ok(r.made.join() === 'false,true' && r.ots, '사진으로 만드는 여행에도 동영상이 들어가요: ' + JSON.stringify(r));
  noErr(page, '동영상 487');
});

await test('포토북 링크 · 받은 사람도 같은 포토북으로 (판 -488)', async page => {
  const store = new Map(), FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/';
  const fsRoute = async route => { const req = route.request(), u = req.url(), path = decodeURIComponent(u.slice(FS.length).split('?')[0]);
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (req.method() === 'DELETE') { store.delete(path); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (!store.has(path)) return route.fulfill({ status: 404, body: '{}', contentType: 'application/json' });
    return route.fulfill({ status: 200, body: JSON.stringify({ fields: { d: { stringValue: store.get(path) } } }), contentType: 'application/json' }); };
  await page.route(u => u.href.startsWith(FS), fsRoute);
  await page.goto(BASE + '?my=1'); await sleep(800);
  const url = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), days = [];
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    for (let d = 0; d < 2; d++) { const id = 'walk_kyu' + d, t0 = new Date(`2025-03-${String(10 + d).padStart(2, '0')}T10:00:00+09:00`).getTime(), tr = [];
      for (let i = 0; i < 40; i++) tr.push([33.59 + i * 0.0003 + d * 0.02, 130.40 + i * 0.0002, t0 + i * 60000, 10, 1]);
      set('track:' + id, tr); set('trackName:' + id, '큐슈 ' + (d + 1) + '일차'); set('walkMode:' + id, 'travel'); set('walkAlbum:' + id, 'album_kyu'); days.push(id);
      for (let i = 0; i < 3; i++) { x.fillStyle = `hsl(${d * 120 + i * 40},70%,50%)`; x.fillRect(0, 0, 64, 48); x.fillStyle = '#000'; x.fillRect(i * 15, 4, 12, 30);
        const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); await __T.photoPut({ id: `k${d}_${i}`, t: id, ts: t0 + (5 + i * 10) * 60000, lat: 33.59 + d * 0.02 + i * 0.003, lng: 130.40, blob: b, thumb: cv.toDataURL('image/jpeg', .8) }); } }
    set('albums', [{ id: 'album_kyu', name: '큐슈 여행', mode: 'travel', days, at: Date.now() }]); set('walkMode:album_kyu', 'travel');
    set('pbBook:album_kyu', { title: '뚱꼬떡 큐슈 대작전', story: '', end: '', dt: [null, null], cv: '' }); set('pbHide:album_kyu', ['k1_2']);
    return await __T.guestLink({ t: 'album_kyu', hide: 0, ph: 1 });
  });
  const rp = await newPage(); await rp.route(u => u.href.startsWith(FS), async r => { if (process.env.SHOT && /\/p\//.test(r.request().url())) await sleep(700); return fsRoute(r); });
  try {
    await rp.goto(url.replace(/^.*?\?/, BASE + '?').replace('#', '&pb=1#'));
    const lt = await (await rp.waitForFunction(() => { const e = document.querySelector('.pbg-t') || document.querySelector('.pbw-t'); return e && e.textContent; }, null, { timeout: 15000, polling: 20 })).jsonValue();   // 판 -498 받는 화면은 표지 사진만 받으면 바로 포토북으로 넘어가요
    ok(lt === '뚱꼬떡 큐슈 대작전', '받는 화면에 포토북 제목이 보여야 해요(판 -490): ' + lt);
    await rp.waitForFunction(() => window.__T && __T.photoBook._last && __T.photoBook._last.book.children.length, null, { timeout: 30000 });
    const r = await rp.evaluate(() => { const L = __T.photoBook._last; return { title: L.S.title, picks: L.days.flatMap(d => d.pick.map(p => String(p.rec && p.rec.id || p.id))), book: !!document.querySelector('.pbw-book'), badge: document.querySelectorAll('.pbw-m .pbw-no').length }; });
    ok(r.badge === 0, '사진 위 곳 번호는 안 보여요(판 -492): ' + r.badge);
    // 판 -510 받은 사람이 처음 열면 표지에 보는 팁 · 넘기면 사라지고 다시 열 땐 안 나와요
    const tip = await rp.evaluate(() => ({ L: [...document.querySelectorAll('.pbw-tip > div')].map(x => x.textContent), sw: document.querySelectorAll('.pbw-swipe').length }));
    ok(tip.L.length === 3 && /흐린 사진/.test(tip.L[1]) && /깜짝 선물/.test(tip.L[2]) && tip.sw === 0, '받은 사람 첫 열기엔 표지에 보는 법(판 -512): ' + JSON.stringify(tip));
    ok(r.book && r.title === '뚱꼬떡 큐슈 대작전', '받은 링크가 포토북으로 열리고 보낸 제목이 보여야 해요: ' + JSON.stringify(r));
    ok(r.picks.length === 5 && !r.picks.some(id => /k1_2/.test(id)), '보낸 사람이 뺀 사진은 받은 쪽에서도 빠져요: ' + JSON.stringify(r));
    noErr(rp, '포토북 링크');
    // 판 -493 다시 열면 사진을 서버에서 다시 받지 않아요(이 브라우저에 기억)
    // 판 -498 아래로 내려 보기 · 흐린 작은 그림은 큰 사진이 오면 바뀜
    const v = await rp.evaluate(async () => { const b = document.querySelector('.pbw-book'); b.scrollLeft = b.clientWidth; await new Promise(z => setTimeout(z, 1500));   /* 판 -525 표지엔 지도가 없어 둘째 장(여행 전체 길)에서 봄 */ const cs = getComputedStyle(b), pg = b.children[1], mp = document.querySelector('.pbw-book .leaflet-container'); return { snap: cs.scrollSnapType, full: pg && Math.abs(pg.offsetWidth - b.clientWidth) < 4, grab: mp ? getComputedStyle(mp).touchAction : 'pan-y', down: b.scrollHeight > b.clientHeight * 1.5, side: b.scrollWidth > b.clientWidth + 4, lo: document.querySelectorAll('.pbw-book img.pbw-lo').length, img: document.querySelectorAll('.pbw-book img[data-pid]').length }; });
    ok(v.side && /x/.test(v.snap) && v.full && /pan-x/.test(v.grab), '포토북은 옆으로 한 장씩 넘기고 지도는 손가락을 안 붙잡아요(판 -500): ' + JSON.stringify(v));
    const f3 = await rp.evaluate(() => { const b = document.querySelector('.pbw-book'), L = b.lastElementChild; return { last: L.classList.contains('pbw-f3'), btn: !!L.querySelector('.pbw-3b') }; });
    ok(f3.last && f3.btn, '포토북 맨 끝 장은 하늘에서 다시 보기(판 -501): ' + JSON.stringify(f3));
    const tg = await rp.evaluate(async () => { const b = document.querySelector('.pbw-book'); b.scrollLeft = b.clientWidth; await new Promise(z => setTimeout(z, 900)); return { n: document.querySelectorAll('.pbw-tip').length, k: Object.keys(localStorage).some(k => /^mpdPbTip:/.test(k)) }; });
    ok(tg.n === 0 && tg.k, '한 장 넘기면 팁이 사라지고 기억해요(판 -510): ' + JSON.stringify(tg));
    ok(v.img > 0 && v.lo === 0, '사진을 다 받으면 흐린 그림이 남지 않아요(판 -498): ' + JSON.stringify(v));
    let again = 0, manA = 0; await rp.unroute(u => true).catch(() => {}); await rp.route(u => u.href.startsWith(FS), r => { const u2 = r.request().url(); if (/\/p\//.test(u2)) again++; if (/\/m\/\d/.test(u2)) manA++; return fsRoute(r); });
    await rp.evaluate(() => { __T.photoBook._last = null; }); await rp.reload();
    await rp.waitForFunction(() => window.__T && __T.photoBook._last && __T.photoBook._last.book.children.length, null, { timeout: 30000 });
    ok(again === 0, '다시 열 땐 사진 조각을 새로 안 받아요: ' + again);
    ok(!(await rp.evaluate(() => !!document.querySelector('.pbw-tip'))), '다시 열면 팁은 안 나와요(판 -510)');
    ok(manA === 0, '다시 열 땐 본문도 새로 안 받아요(판 -498): ' + manA);
    const myKeys = await rp.evaluate(() => Object.keys(localStorage).filter(k => /^track:|^albums$/.test(k)).length);
    ok(myKeys === 0, '받은 사진 기억은 받은 사람 MPD 자료와 따로예요: ' + myKeys);
    // 판 -498 사진이 느리게 와도 표지 사진만 받으면 포토북이 먼저 열려요
    const sp = await newPage(); let slow = 0; await sp.route(u => u.href.startsWith(FS), async r => { if (/\/p\//.test(r.request().url())) { slow++; if (slow > 1) await sleep(4000); } return fsRoute(r); });
    try { await sp.goto(url.replace(/^.*?\?/, BASE + '?').replace('#', '&pb=1#')); const t0 = Date.now();
      await sp.waitForFunction(() => window.__T && __T.photoBook._last && __T.photoBook._last.book.children.length, null, { timeout: 20000 });
      ok(Date.now() - t0 < 9000, '사진을 다 받기 전에 포토북이 열려야 해요(판 -498): ' + (Date.now() - t0) + 'ms'); } finally { await sp.ctx.close(); }
  } finally { await rp.ctx.close(); }
  // 판 -512 보내는 쪽: 그림 예고편 없이 보내기 창에 보는 법 · 링크 단추가 켜지고 · 창이 포토북 위
  const sd = await page.evaluate(async () => { await __T.photoBook('album_kyu'); const L = __T.photoBook._last; let txt = ''; navigator.share = async o => { txt = o.text; };
    L.share(); const t0 = Date.now(); let st = ''; while (Date.now() - t0 < 25000) { const btn = [...document.querySelectorAll('.sheet button')].find(x => /링크 복사|^📖 포토북 보내기/.test(x.textContent)); if (btn && !btn.disabled) { st = 'ok'; btn.click(); break; } await new Promise(z => setTimeout(z, 200)); }
    await new Promise(z => setTimeout(z, 300));
    return { st, how: (document.querySelector('.pb-how') || {}).textContent || '', teaser: !!document.querySelector('.sheet img[alt="예고편"]'), txt, z: +getComputedStyle(document.querySelector('.pb-how').closest('.sheet-bg')).zIndex }; });
  ok(sd.st === 'ok' && !sd.teaser && /와이파이/.test(sd.how) && sd.z > 4300, '보내기 창: 예고편 그림 없이 보는 법·링크 단추, 포토북 위(판 -512): ' + JSON.stringify(sd));
  ok(/이렇게 보면 더 좋아요/.test(sd.txt) && /와이파이/.test(sd.txt) && /흐린 사진/.test(sd.txt) && /&pb=1/.test(sd.txt), '보내는 글에 보는 법과 링크(판 -512): ' + sd.txt);
  noErr(page, '포토북 보내기');
});

// ─── 판 -574: 여행 날 사진도 하루 전체 (사용자 오사카 1일차 '지금 보이는 사진 이후로 더 많은데 안보임') ───
await test('여행 날 사진 · 기록이 끊긴 뒤 찍은 것도 그날 하루 전체 · 집 둘레·지운 것·겹침·먼 시각 위치 없는 사진 빼고 · 맨 위 한 줄 (판 -574)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = 864e5, H = 3600e3, m = new Date(); m.setHours(0, 0, 0, 0); const d0 = m.getTime() - 20 * D;
    for (let i = 0; i < 6; i++) { const t = d0 - (i + 3) * D + 9 * H; set('track:hm' + i, [[37.50, 127.03, t], [37.51, 127.04, t + H]]); set('walkMode:hm' + i, 'daily'); set('trackName:hm' + i, '동네 ' + i); }   // 집 = 서울
    const mk = (id, day) => { const t = d0 + day * D + 15 * H; set('track:' + id, [[34.67, 135.50, t], [34.672, 135.502, t + H], [34.673, 135.503, t + 3 * H]]); set('walkMode:' + id, 'travel'); set('trackName:' + id, '오사카 ' + (day + 1) + '일차'); set('walkAlbum:' + id, 'album_p572'); };
    mk('pa1', 0); mk('pa2', 1); set('albums', [{ id: 'album_p572', name: '오사카 여행', days: ['pa1', 'pa2'], mode: 'travel', last: d0 + D }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; cv.getContext('2d').fillRect(0, 0, 64, 48); const jb = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
    const P = [{ uri: 'p1', ts: d0 + 16 * H, lat: 34.671, lng: 135.501 },          // 기록 시간 안
      { uri: 'p2', ts: d0 + 21 * H, lat: 34.668, lng: 135.497 },                    // 기록 끝(18시) 뒤 밤 — 이번 고장
      { uri: 'p3', ts: d0 + 8 * H, lat: 37.505, lng: 127.035 },                     // 떠나는 날 아침 집
      { uri: 'p4', ts: d0 + D + 23 * H, name: 'x.jpg' },                            // 위치 없음, 기록 끝 5시간 뒤 → 뺌
      { uri: 'p5', ts: d0 + D + 19 * H, name: 'y.jpg' },                            // 위치 없음, 기록 끝 1시간 뒤 → 넣음
      { uri: 'p6', ts: d0 + 22 * H, lat: 34.66, lng: 135.49 }];                     // 지운 사진
    __T.phGoneTsAdd({ x6: ['pa1', d0 + 22 * H] });
    window.mdNativePhotos = { range: async (a, b) => ({ items: P.filter(x => x.ts >= a && x.ts <= b).map(x => ({ type: 'image/jpeg', name: 'a.jpg', ...x })) }), blob: async () => jb, between: async () => [] };
    const a1 = await __T.phAutoDay(['pa1', 'pa2'], 'album_p572');
    const ts = []; for (const d of ['pa1', 'pa2']) (await __T.photoList(d)).forEach(p => ts.push(Math.round((p.ts - d0) / H)));
    const a2 = await __T.phAutoDay(['pa1', 'pa2'], 'album_p572');   // 끝난 여행은 한 번만
    localStorage.removeItem('phScan'); const a3 = await __T.phAutoDay(['pa1', 'pa2'], 'album_p572');   // 다시 해도 겹침 없음
    const one = await __T.phAutoDay(['hm0'], 'hm0');   // 여행 아닌 기록은 안 함
    return { a1, ts: ts.sort((a, b) => a - b), a2, a3, one, A: JSON.parse(localStorage.getItem('vidAdded:album_p572')) };
  });
  ok(r.a1 && r.a1.pn === 3 && JSON.stringify(r.ts) === '[16,21,43]', '판 -574 기록 끝난 뒤 밤 사진·가까운 위치 없는 사진 넣고 집·지운·먼 것 빼기: ' + JSON.stringify(r));
  ok(r.a2 === null && r.a3 && r.a3.pn === 0 && r.one === null, '판 -574 한 번만·겹침 없음·여행 아닌 기록 안 함: ' + JSON.stringify(r));
  ok(r.A && r.A.ph === 3 && r.A.ids.length === 3, '판 -574 맨 위 한 줄 자료(사진 3장): ' + JSON.stringify(r.A));
  await page.goto(BASE + '?my=1&t=album_p572&all=1'); await sleep(3000);
  const line = await page.evaluate(() => [...document.querySelectorAll('.js-line')].map(e => e.textContent).join(' | '));
  ok(/사진첩 사진 3장을 이 여행에 넣었어요/.test(line) && /빼기/.test(line), '판 -574 여행 화면 맨 위 한 줄: ' + line);
  noErr(page, '여행 날 사진');
});

// ─── 판 -505: 여행을 열면 그 날 사진첩 동영상을 앱이 찾아 넣고 여행 결과에 보여요 (사용자 '여기도 동영상 넣자 · 찾아서 넣어줘' → '앱기능을 그렇게 설계하란 얘기') ───
await test('동영상 저절로 · 지난 여행도 그 날 하루 동영상을 찾아 넣고 · 겹침·지운 것·큰 것 빼고 · 예전 앱 안내 · 여행 결과에 ▶ (판 -505)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = 864e5, m = new Date(); m.setHours(0, 0, 0, 0); const d0 = m.getTime() - 30 * D, H = 3600e3;
    const mk = (id, day) => { const t = d0 + day * D + 10 * H; set('track:' + id, [[33.25, 126.56, t], [33.26, 126.57, t + H], [33.27, 126.58, t + 3 * H]]); set('walkMode:' + id, 'travel'); set('trackName:' + id, '제주 ' + (day + 1) + '일차'); set('walkAlbum:' + id, 'album_v505'); };
    mk('vd1', 0); mk('vd2', 1); set('albums', [{ id: 'album_v505', name: '제주 여행', days: ['vd1', 'vd2'], mode: 'travel', last: d0 + D }]);
    const vid = new Blob([new Uint8Array(2048)], { type: 'video/mp4' });
    const G = [{ uri: 'v1', ts: d0 + 11 * H, name: 'a.mp4', type: 'video/mp4', v: 1, dur: 15, size: 2048, lat: 33.255, lng: 126.565 },
      { uri: 'v3', ts: d0 + D + 7 * H, name: 'b.mp4', type: 'video/mp4', v: 1, dur: 40, size: 2048 },   // 기록 시작 3시간 전(그 날)
      { uri: 'v2', ts: d0 + 12 * H, name: 'c.mp4', type: 'video/mp4', v: 1, dur: 600, size: 400 * 1048576 }];
    let OLD = false;
    window.mdNativePhotos = { range: async () => ({ items: [] }), blob: async () => vid, small: async () => null, between: async () => [] };
    window.Capacitor = { convertFileSrc: u => u, Plugins: { MdApp: { photosRange: async o => { const items = G.filter(x => x.ts >= o.from && x.ts <= o.to).map(x => ({ ...x })); return OLD ? { items: [] } : { items, vid: true }; } } } };
    const a1 = await __T.vidAuto(['vd1', 'vd2'], 'album_v505');
    const n1 = (await __T.photoList('vd1')).filter(p => p.v).length + (await __T.photoList('vd2')).filter(p => p.v).length;
    const a2 = await __T.vidAuto(['vd1', 'vd2'], 'album_v505');   // 7일 안엔 다시 안 찾음
    // 판 -599 열흘 안 여행: 30분 지나면 새 동영상을 다시 찾아요(예전엔 7일 동안 안 찾아 저녁에 찍은 동영상이 빠졌음)
    const now = Date.now(); set('track:vf1', [[34.66, 135.50, now - 5 * H], [34.67, 135.51, now - 4 * H]]); set('walkMode:vf1', 'travel'); set('trackName:vf1', '오사카 3일차');
    G.push({ uri: 'vf_a', ts: now - 4.5 * H, name: 'f1.mp4', type: 'video/mp4', v: 1, dur: 4, size: 2048, lat: 34.665, lng: 135.505 });
    const f1 = await __T.vidAuto(['vf1'], 'vf1');
    G.push({ uri: 'vf_b', ts: now - 4.2 * H, name: 'f2.mp4', type: 'video/mp4', v: 1, dur: 3, size: 2048, lat: 34.666, lng: 135.506 });
    const f2 = await __T.vidAuto(['vf1'], 'vf1');   // 방금 찾았으니 아직 안 찾음
    const S9 = JSON.parse(localStorage.getItem('vidScan')); S9.vf1 = now - 31 * 60e3; set('vidScan', S9);
    const f3 = await __T.vidAuto(['vf1'], 'vf1'), fN = (await __T.photoList('vf1')).filter(p => p.v).length;
    // 판 -602 사진첩에서 나눈 동영상: 조각들은 원본과 찍은 시각이 같아요 → 길이가 다르면 다른 동영상(하나는 이미 MPD에 있어도 다른 조각을 넣음)
    const ts9 = now - 4.8 * H; await __T.photoPut({ id: 'vsp1', t: 'vf1', ts: ts9, lat: 34.665, lng: 135.505, v: 1, dur: 5, blob: vid, thumb: '' });
    G.push({ uri: 'sp_a', ts: ts9, name: 's1.mp4', type: 'video/mp4', v: 1, dur: 5200, size: 2048 }, { uri: 'sp_b', ts: ts9, name: 's2.mp4', type: 'video/mp4', v: 1, dur: 6100, size: 2048 });
    const S8 = JSON.parse(localStorage.getItem('vidScan')); S8.vf1 = now - 31 * 60e3; set('vidScan', S8);
    const f4 = await __T.vidAuto(['vf1'], 'vf1'), sp = (await __T.photoList('vf1')).filter(p => p.v && Math.abs(p.ts - ts9) < 3000).length;
    // 판 -602 점검자: 원본을 먼저 뺐어도(지운 표시에 길이가 남음) 같은 시각 조각은 들어오고, 길이 없는 예전 지운 표시는 그대로 막아요
    const ts7 = now - 4.6 * H, ts6 = now - 4.7 * H; await __T.photoPut({ id: 'vsq', t: 'vf1', ts: ts7, lat: 34.665, lng: 135.505, v: 1, dur: 11, blob: vid, thumb: '' }); await __T.photoDel('vsq');
    const tomb = (__T.ls.get('phGoneTs', {}) || {}).vsq; const GT = __T.ls.get('phGoneTs', {}); GT.old6 = ['vf1', ts6]; __T.ls.set('phGoneTs', GT);
    G.push({ uri: 'sq_a', ts: ts7, name: 'q1.mp4', type: 'video/mp4', v: 1, dur: 4000, size: 2048 }, { uri: 'sq_b', ts: ts7, name: 'q2.mp4', type: 'video/mp4', v: 1, dur: 7000, size: 2048 }, { uri: 'old_c', ts: ts6, name: 'q3.mp4', type: 'video/mp4', v: 1, dur: 3000, size: 2048 });
    const S7 = JSON.parse(localStorage.getItem('vidScan')); S7.vf1 = now - 31 * 60e3; set('vidScan', S7);
    await __T.vidAuto(['vf1'], 'vf1'); const LQ = (await __T.photoList('vf1')).filter(p => p.v), sq = LQ.filter(p => Math.abs(p.ts - ts7) < 3000).length, o6 = LQ.filter(p => Math.abs(p.ts - ts6) < 3000).length;
    window.__fresh = { f1: f1 && f1.n, f2, f3: f3 && f3.n, fN, f4: f4 && f4.n, sp, tomb, sq, o6 };
    localStorage.removeItem('vidScan'); const a3 = await __T.vidAuto(['vd1', 'vd2'], 'album_v505');   // 다시 찾아도 겹침 없음
    const A = JSON.parse(localStorage.getItem('vidAdded:album_v505')); for (const [id] of A.ids) await __T.photoDel(id);
    localStorage.removeItem('vidScan'); const a4 = await __T.vidAuto(['vd1', 'vd2'], 'album_v505');   // 뺀 건 다시 안 넣음
    localStorage.removeItem('vidScan'); localStorage.removeItem('vidAdded:album_v505'); await __T.vidAuto(['vd1', 'vd2'], 'album_v505');   // (지운 묘비 때문에 0)
    OLD = true; localStorage.removeItem('vidScan'); const a5 = await __T.vidAuto(['vd1', 'vd2'], 'album_v505');
    return { a1, n1, a2, a3, a4, a5 };
  });
  ok(r.a1 && r.a1.n === 2 && r.a1.big === 1 && r.n1 === 2, '그 날 하루 동영상 2개(기록 시간 밖 것도), 너무 큰 것 빼기: ' + JSON.stringify(r));
  ok(r.a2 === null && r.a3.n === 0 && r.a4.n === 0, '다시 찾아도 겹치지 않고, 뺀 건 다시 안 넣어요: ' + JSON.stringify(r));
  ok(r.a5 && r.a5.old === 1, '예전 앱이면 새 앱 안내: ' + JSON.stringify(r));
  const fr = await page.evaluate(() => window.__fresh);
  ok(fr && fr.f1 === 1 && (fr.f2 == null || fr.f2.n === undefined) && fr.f3 === 1 && fr.fN === 2, '판 -599 여행 중엔 30분 뒤 새로 찍은 동영상도 들어와요: ' + JSON.stringify(fr));
  ok(fr.f4 === 1 && fr.sp === 2, '판 -602 사진첩에서 나눈 동영상(같은 찍은 시각·다른 길이)도 빠짐없이 들어와요: ' + JSON.stringify(fr));
  ok(Array.isArray(fr.tomb) && fr.tomb[3] === 11 && fr.sq === 2 && fr.o6 === 0, '판 -602 점검자: 원본을 먼저 빼도 나눈 조각은 들어오고(지운 표시에 길이), 길이 없는 예전 지운 표시는 막아요: ' + JSON.stringify(fr));
  // 여행 결과 화면: 동영상이 ▶ 길이와 함께
  await page.evaluate(async () => { const vid = new Blob([new Uint8Array(64)], { type: 'video/mp4' }); const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; cv.getContext('2d').fillRect(0, 0, 32, 24);
    const D = 864e5, m = new Date(); m.setHours(0, 0, 0, 0); const d0 = m.getTime() - 30 * D, H = 3600e3, th = cv.toDataURL('image/jpeg');
    await __T.photoPut({ id: 'vp1', t: 'vd1', ts: d0 + 10.5 * H, lat: 33.2551, lng: 126.5651, blob: await new Promise(z => cv.toBlob(z, 'image/jpeg')), thumb: th });
    await __T.photoPut({ id: 'vv505', t: 'vd1', ts: d0 + 10.6 * H, lat: 33.2552, lng: 126.5652, v: 1, dur: 15, blob: vid, thumb: th }); delete window.Capacitor; delete window.mdNativePhotos; });
  await page.goto(BASE + '?my=1&t=album_v505&all=1'); await sleep(3500);
  const v = await page.evaluate(() => ({ play: [...document.querySelectorAll('.ts-v i, .sc-play')].map(e => e.textContent) }));
  ok(v.play.some(t => /▶ 0:15/.test(t)), '여행 결과에 동영상 ▶ 길이: ' + JSON.stringify(v));
  noErr(page, '동영상 저절로');
});

// ─── 판 -506: 여행 결과 화면 동영상은 보이면 소리 없이 저절로 재생 (사용자 '동영상 자동 재생되고 있으면 좋겠다') ───
await test('동영상 저절로 재생 · 보이면 소리 없이 되풀이 · 안 보이면 멈춤 · 한 번에 둘까지 · 누르기는 그대로 (판 -506)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), D = 864e5, H = 3600e3, m = new Date(); m.setHours(0, 0, 0, 0); const d0 = m.getTime() - 40 * D;
    const mk = (id, day) => { const t = d0 + day * D + 10 * H; set('track:' + id, [[33.25, 126.56, t], [33.26, 126.57, t + H], [33.27, 126.58, t + 3 * H]]); set('walkMode:' + id, 'travel'); set('trackName:' + id, '제주 ' + (day + 1) + '일차'); set('walkAlbum:' + id, 'album_v506'); };
    mk('ve1', 0); mk('ve2', 1); set('albums', [{ id: 'album_v506', name: '제주 여행', days: ['ve1', 've2'], mode: 'travel', last: d0 + D }]); set('vidScan', { album_v506: Date.now() });
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d'); const st = cv.captureStream(20), rec = new MediaRecorder(st, { mimeType: 'video/webm' }), ch = [];
    rec.ondataavailable = e => ch.push(e.data); let k = 0; const iv = setInterval(() => { x.fillStyle = `hsl(${k++ * 20},70%,50%)`; x.fillRect(0, 0, 64, 48); }, 50); rec.start(); await new Promise(z => setTimeout(z, 900)); rec.stop(); await new Promise(z => rec.onstop = z); clearInterval(iv);
    const vid = new Blob(ch, { type: 'video/webm' }), th = cv.toDataURL('image/jpeg'), pb = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
    await __T.photoPut({ id: 'wp1', t: 've1', ts: d0 + 10.5 * H, lat: 33.2551, lng: 126.5651, blob: pb, thumb: th });
    for (let i = 0; i < 4; i++) await __T.photoPut({ id: 'wv' + i, t: 've1', ts: d0 + (10.6 + i * .05) * H, lat: 33.2552, lng: 126.5652, v: 1, dur: 1, blob: vid, thumb: th });
  });
  await page.goto(BASE + '?my=1&t=album_v506&all=1'); await sleep(3500);
  await page.evaluate(() => { const v = document.querySelector('video.vlive'); v && v.closest('.ts-sc, .ts-ph').scrollIntoView({ block: 'center' }); }); await sleep(2500);
  const r = await page.evaluate(() => { const V = [...document.querySelectorAll('video.vlive')]; return { n: V.length, muted: V.every(v => v.muted && v.loop && v.playsInline), pe: V.every(v => getComputedStyle(v).pointerEvents === 'none'), playing: V.filter(v => !v.paused && v.isConnected).length, badge: document.querySelectorAll('.ts-v i, .sc-play').length }; });
  ok(r.n >= 2 && r.muted && r.pe, '동영상 칸에 소리 없는 되풀이 동영상, 손가락은 안 받음: ' + JSON.stringify(r));
  ok(r.playing >= 1 && r.playing <= 2, '보이는 동영상은 재생, 둘까지만: ' + JSON.stringify(r));
  ok(r.badge > 0, '▶ 길이 표시는 그대로: ' + JSON.stringify(r));
  await page.evaluate(() => { document.querySelectorAll('video.vlive').forEach(v => { const b = v.closest('.ts-sc, .ts-ph'); b && (b.style.marginTop = '300vh'); }); window.scrollTo(0, 0); }); await sleep(2600);
  const off = await page.evaluate(() => [...document.querySelectorAll('video.vlive')].filter(v => !v.paused).length);
  ok(off === 0, '화면 밖이면 멈춰요: ' + off);
  noErr(page, '동영상 저절로 재생');
});

// ─── 판 -508: 비행기 안에서 찍은 사진은 '들른 곳'이 아니라 비행 줄에 (사용자 '비행기에서 촬영한 사진인데...명칭을 이상하게 하네') ───
await test('비행기 창밖 사진 · 들른 곳 카드·땅 이름 없이 비행 줄로 · 공항 사진은 그대로 (판 -508)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = new Date('2025-03-10T09:00:00+09:00').getTime(), M = 6e4, id = 'fly507';
    // 사진으로 만든 길처럼: 인천공항 → (하늘) → 후쿠오카 공항
    const P = [[37.4602, 126.4407, 0], [37.4605, 126.4410, 12], [37.4601, 126.4405, 20], [36.68, 126.84, 127], [35.2, 126.6, 150], [34.4, 126.7, 156], [34.1, 127.1, 159], [33.5859, 130.4508, 210], [33.5862, 130.4512, 225]];
    set('track:' + id, P.map(([a, b, m]) => [a, b, t0 + m * M])); set('walkMode:' + id, 'travel'); set('trackName:' + id, '큐슈 1일차');
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    for (const [i, [a, b, m]] of P.entries()) { x.fillStyle = i > 2 && i < 7 ? '#6fa8dc' : '#b45f06'; x.fillRect(0, 0, 64, 48); const th = cv.toDataURL('image/jpeg'), bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'f507_' + i, t: id, ts: t0 + m * M, lat: a, lng: b, thumb: th, blob: bl }); }
    const d = __T.tsDayData(id, null, await __T.photoList(id));
    const mv = __T.phMoving([{ id: 'a', ts: 0, lat: 37.46, lng: 126.44 }, { id: 'b', ts: 30 * M, lat: 36.0, lng: 126.7 }]);   // 공항 사진 하나 뒤 30분 비행 사진 하나뿐 = 모름
    return { n: d.sp.length, names: d.sp.map(s => s.ph.map(p => p.id).join(',')), leg: d.legs.map(l => l && { k: l.k, ph: l.ph.map(p => p.id) }), rest: d.rest.length + d.restB.length, lone: mv.size };
  });
  ok(r.n === 2, '들른 곳은 두 공항만(비행 사진마다 카드가 생기면 안 돼요): ' + JSON.stringify(r));
  ok(r.leg.length === 1 && r.leg[0] && r.leg[0].k === 'f' && r.leg[0].ph.length === 4, '비행 사진 넷은 비행 줄에: ' + JSON.stringify(r));
  ok(r.rest === 0 && r.lone === 0, '남는 사진 없음 · 한쪽만 먼 사진은 움직임으로 안 봄: ' + JSON.stringify(r));
  noErr(page, '비행기 창밖 사진');
});

await test('받은 링크·포토북에도 동영상 (판 -504)', async page => {
  const store = new Map(), vst = new Map(), FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/', ST = 'https://firebasestorage.googleapis.com/v0/b/map-photo-diary.firebasestorage.app/o';
  const fsRoute = async route => { const req = route.request(), u = req.url(), path = decodeURIComponent(u.slice(FS.length).split('?')[0]);
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (req.method() === 'DELETE') { store.delete(path); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (!store.has(path)) return route.fulfill({ status: 404, body: '{}', contentType: 'application/json' });
    return route.fulfill({ status: 200, body: JSON.stringify({ fields: { d: { stringValue: store.get(path) } } }), contentType: 'application/json' }); };
  let auth = 0, badAuth = 0;
  const stRoute = async route => { const req = route.request(), u = new URL(req.url());
    if (req.method() === 'POST') { if (!/^Firebase /.test(req.headers()['authorization'] || '')) badAuth++; const name = u.searchParams.get('name'); vst.set(name, { b: req.postDataBuffer(), ct: req.headers()['content-type'] }); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    const name = decodeURIComponent(u.pathname.split('/o/')[1] || '');
    if (req.method() === 'DELETE') { vst.delete(name); return route.fulfill({ status: 204, body: '' }); }
    const f = vst.get(name); if (!f) return route.fulfill({ status: 404, body: '{}' });
    return route.fulfill({ status: 200, body: f.b, contentType: f.ct }); };
  const idRoute = r => { auth++; return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ idToken: 'tok', refreshToken: 'rt', localId: 'uidTEST01', expiresIn: '3600' }) }); };
  const wire = async pg => { await pg.route(u => u.href.startsWith(FS), fsRoute); await pg.route(u => u.href.startsWith(ST), stRoute); await pg.route(u => /identitytoolkit|securetoken/.test(u.href), idRoute); };
  await wire(page);
  await page.goto(BASE + '?my=1'); await sleep(800);
  const url = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), id = 'walk_vd1', t0 = new Date('2025-03-10T10:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i < 40; i++) tr.push([33.59 + i * 0.0003, 130.40 + i * 0.0002, t0 + i * 60000, 10, 1]);
    set('track:' + id, tr); set('trackName:' + id, '동영상 나들이'); set('walkMode:' + id, 'travel');
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    for (let i = 0; i < 2; i++) { x.fillStyle = `hsl(${i * 90},70%,50%)`; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
      await __T.photoPut({ id: 'vp' + i, t: id, ts: t0 + (5 + i * 10) * 60000, lat: 33.59 + i * 0.003, lng: 130.40, blob: b, thumb: cv.toDataURL('image/jpeg', .8) }); }
    // 진짜 동영상 하나(캔버스 녹화 2초)
    const c2 = document.createElement('canvas'); c2.width = 160; c2.height = 120; const g = c2.getContext('2d'), st = c2.captureStream(20), type = ['video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(st, { mimeType: type }), parts = []; rec.ondataavailable = e => parts.push(e.data); let f = 0; const iv = setInterval(() => { g.fillStyle = `hsl(${f++ * 9},70%,50%)`; g.fillRect(0, 0, 160, 120); }, 50);
    rec.start(); await new Promise(z => setTimeout(z, 2000)); rec.stop(); await new Promise(z => rec.onstop = z); clearInterval(iv);
    await __T.photoPut({ id: 'vv1', t: id, ts: t0 + 12 * 60000, lat: 33.592, lng: 130.401, v: 1, dur: 2, blob: new Blob(parts, { type }), thumb: cv.toDataURL('image/jpeg', .8) });
    set('pbBook:' + id, { title: '동영상 포토북', story: '', end: '', dt: [null], cv: '' });
    return await __T.guestLink({ t: id, hide: 0, ph: 1 });
  });
  // 사진·글이 먼저, 동영상은 뒤에서(2초 뒤) 올라가고 본문이 다시 올라가요
  await page.waitForFunction(() => { const g = (JSON.parse(localStorage.getItem('guestLinks') || '{}') || {}).walk_vd1; return g && g.vd && g.vd.vv1 && g.vd.vv1.vs; }, null, { timeout: 20000 });
  await sleep(2500);
  ok(vst.size === 1 && badAuth === 0, '동영상 하나가 창고에 올라가요(익명 로그인 표와 함께): ' + vst.size + '/' + badAuth);
  const path = [...vst.keys()][0];
  ok(/^gv\/gv[a-z0-9]+\/uidTEST01\/[a-z0-9]{18}$/.test(path) && /^video\//.test(vst.get(path).ct), '창고 주소는 gv/방/익명 번호/무작위, 종류는 동영상: ' + path + ' ' + vst.get(path).ct);
  const rp = await newPage(); await wire(rp);
  try {
    await rp.goto(url.replace(/^.*?\?/, BASE + '?').replace('#', '&pb=1#'));
    await rp.waitForFunction(() => window.__T && __T.photoBook._last && __T.photoBook._last.book.children.length, null, { timeout: 30000 });
    const r = await rp.evaluate(async () => { const L = __T.photoBook._last, vids = [...L.book.querySelectorAll('video')];
      // 동영상이 든 쪽으로 넘겨요
      const pg = vids[0] && vids[0].closest('.pbw-pg'), b = L.book; if (pg) { b.scrollLeft = pg.offsetLeft; await new Promise(z => setTimeout(z, 1500)); }
      return { n: vids.length, src: vids[0] ? vids[0].getAttribute('src') || '' : '', ph: L.days.flatMap(d => d.pick).filter(p => !p.v).length }; });
    ok(r.n === 1, '받은 포토북에 동영상 칸이 있어요: ' + JSON.stringify(r));
    ok(r.src.includes(encodeURIComponent(path)) && r.src.includes('alt=media'), '동영상 쪽에 오면 창고 주소로 바로 재생해요(통째로 받지 않음): ' + r.src.slice(0, 160));
    ok(r.ph === 2, '사진은 그대로 2장: ' + r.ph);
    const mine = await rp.evaluate(() => Object.keys(localStorage).filter(k => /^guestLinks$|^track:/.test(k)).length);
    ok(mine === 0, '받은 쪽 MPD 자료는 안 건드려요: ' + mine);
    const pv = await rp.evaluate(async () => { const b = __T.photoBook._last.book, pl = b.querySelector('.pbw-play');
      b.scrollTo({ left: 0 }); await new Promise(z => setTimeout(z, 400)); const i0 = Math.round(b.scrollLeft / b.clientWidth), t = b.querySelector('.pbw-pg') || b;
      const tch = (type, y) => t.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: t, clientX: 200, clientY: y })], changedTouches: [new Touch({ identifier: 1, target: t, clientX: 200, clientY: y })] }));
      tch('touchstart', 600); tch('touchend', 420); await new Promise(z => setTimeout(z, 900)); return { pl: !!pl, i0, i1: Math.round(b.scrollLeft / b.clientWidth) }; });
    ok(pv.pl, '받은 포토북 동영상 칸에 가운데 큰 ▶ 단추(판 -535)');
    ok(pv.i1 === pv.i0 + 1, '포토북은 위로 밀어도 다음 장(판 -535): ' + JSON.stringify(pv));
    noErr(rp, '동영상 링크');
  } finally { await rp.ctx.close(); }
  // 보낸 사람이 동영상을 지우면 창고에서도 지워요
  await page.evaluate(async () => { await __T.photoDel('vv1'); await __T.guestLink({ t: 'walk_vd1', hide: 0, ph: 1 }); });
  ok(vst.size === 0, '지운 동영상은 창고에서도 지워요: ' + vst.size);
  const src = await page.evaluate(() => [...document.scripts].map(s => s.textContent).join(''));
  ok(/const gvVidNet = \(\) =>/.test(src) && /GV_VID_MAX_S = 300/.test(src), '데이터 요금·긴 동영상 막는 코드가 빠졌어요');
});

await test('포토북 사진 쪽 배치: 큰 사진 하나는 안 자르고 · 작은 칸은 같은 크기 · 여백은 고르게 · 사진 빠짐 없음 (판 -509)', async page => {
  await page.setViewportSize({ width: 412, height: 860 });
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), id = 'walk_pbg', t0 = new Date('2025-08-25T10:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i < 40; i++) tr.push([33.30 + i * 0.0003, 126.40 + i * 0.0002, t0 + i * 60000, 10, 1]);
    set('track:' + id, tr); set('trackName:' + id, '제주 3일차'); set('walkMode:' + id, 'travel');
    // 실제 휴대폰 사진 모양: 세로 3:4·9:16, 가로 4:3이 섞임 · 곳 셋(6장씩)
    const AR = [0.75, 0.75, 0.5625, 0.75, 1.333, 0.5625, 0.75, 0.75, 0.5625, 0.75, 1.333, 0.5625, 0.75, 0.75, 0.5625, 0.75, 0.75, 1.333], ids = [];
    for (let i = 0; i < AR.length; i++) { const cv = document.createElement('canvas'); cv.width = Math.round(300 * AR[i]); cv.height = 300; const x = cv.getContext('2d');
      x.fillStyle = `hsl(${i * 25},60%,55%)`; x.fillRect(0, 0, cv.width, cv.height); for (let k = 0; k < 40; k++) { x.fillStyle = `hsl(${(i * 25 + k * 9) % 360},70%,${30 + k % 40}%)`; x.fillRect((k * 37 + i * 11) % cv.width, (k * 53 + i * 7) % cv.height, 20, 20); }
      const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9));
      await __T.photoPut({ id: 'pg' + i, t: id, ts: t0 + (2 + i * 2) * 60000, lat: 33.30 + Math.floor(i / 6) * 0.05 + i * 0.0001, lng: 126.40, blob: b, thumb: cv.toDataURL('image/jpeg', .7) }); ids.push('pg' + i); }
    await __T.photoBook(id);
    for (let k = 0; k < 100 && !(__T.photoBook._last && __T.photoBook._last.book.children.length); k++) await new Promise(z => setTimeout(z, 100));
    await new Promise(z => setTimeout(z, 1500));
    const L = __T.photoBook._last; window.__tw = L.days.map(d => d.twin); const out = [], seen = new Set([...L.book.querySelectorAll('img[data-pid]')].map(i => i.dataset.pid));
    for (const pg of L.book.children) { const gr = pg.querySelector('.pbw-lay'); if (!gr) continue;
      const g = gr.getBoundingClientRect(), cells = [...gr.querySelectorAll('.pbw-c')], bx = cells.map(c => c.querySelector('.pbw-m').getBoundingClientRect());
      const top = Math.min(...bx.map(q => q.top)) - g.top, bot = g.bottom - Math.max(...cells.map(c => c.getBoundingClientRect().bottom));
      const rows = [...gr.querySelectorAll('.pbw-row')].map(rw => { const cs = [...rw.children].map(c => c.getBoundingClientRect()); return [Math.min(...cs.map(c => c.left)) - g.left, g.right - Math.max(...cs.map(c => c.right))]; });
      const heroImg = cells[0].querySelector('img'), hb = bx[0];
      const crop = heroImg && heroImg.naturalWidth ? Math.abs(hb.width / hb.height - heroImg.naturalWidth / heroImg.naturalHeight) / (heroImg.naturalWidth / heroImg.naturalHeight) : 0;
      const tiles = [...gr.querySelectorAll('.pbw-tile .pbw-m')].map(m => { const q = m.getBoundingClientRect(); return Math.round(q.width) + 'x' + Math.round(q.height); });
      out.push({ n: cells.length, top: Math.round(top), bot: Math.round(bot), rows: rows.map(x => x.map(Math.round)), crop: +crop.toFixed(3), tiles: [...new Set(tiles)], over: Math.round(gr.scrollHeight - gr.clientHeight) }); }
    return { out, miss: ids.filter(i => !seen.has(i)), tw: window.__tw }; });
  console.log(JSON.stringify(r));
  const pages = r.out; ok(pages.length > 0, '사진 쪽이 있어야 해요');
  ok(r.miss.length === r.tw.reduce((x, y) => x + y, 0), '사진은 빠짐없이 포토북에 들어가요(몇 초 사이 거의 같은 사진만 한 장으로, 판 -484): ' + JSON.stringify(r));
  ok(pages.every(p => p.over <= 1), '쪽 밖으로 넘치는 사진이 없어요: ' + JSON.stringify(pages.map(p => p.over)));
  ok(pages.every(p => Math.abs(p.top - p.bot) <= 4), '위아래 여백은 똑같아요: ' + JSON.stringify(pages.map(p => [p.top, p.bot])));
  ok(pages.every(p => p.rows.every(([l, rr]) => Math.abs(l - rr) <= 3)), '줄마다 양옆 여백이 똑같아요(가운데): ' + JSON.stringify(pages.map(p => p.rows)));
  ok(pages.every(p => p.crop < 0.03), '큰 사진은 자르지 않아요(칸 모양 = 사진 모양): ' + JSON.stringify(pages.map(p => p.crop)));
  ok(pages.every(p => p.tiles.length <= 1), '한 쪽의 작은 칸은 모두 같은 크기: ' + JSON.stringify(pages.map(p => p.tiles)));
  ok(pages.some(p => p.n >= 3), '사진이 많은 곳은 크게 1 + 작게 여러 장: ' + JSON.stringify(pages.map(p => p.n)));
});

await test('여행 대표 사진은 사진을 보고 고르고 사진이 늘어도 안 바뀜 · 직접 고른 대표가 먼저 (판 -574)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const mk = (i, kind) => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const x = cv.getContext('2d');
      if (kind === 'out') { x.fillStyle = '#5a9be0'; x.fillRect(0, 0, 64, 26); x.fillStyle = '#4c8a3a'; x.fillRect(0, 26, 64, 38); x.fillStyle = '#e7b48f'; x.fillRect(22 + i % 5, 22, 20, 26); }
      else { x.fillStyle = '#3a2a1c'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#7a4a2c'; x.beginPath(); x.arc(32, 34, 22 + i % 4, 0, 7); x.fill(); x.fillStyle = '#d9c7a6'; x.fillRect(20, 30, 10 + i % 6, 8); }
      return cv.toDataURL('image/jpeg', .9); };
    const ps = []; for (let i = 0; i < 21; i++) ps.push({ id: 'cv' + i, t: 'album_cv', ts: 1e12 + i * 6e4, thumb: mk(i, i === 3 ? 'out' : 'food') });
    const mid = ps[10].id; await __T.coverPrep('album_cv', ps, 8000); const a = __T.coverId('album_cv', ps);
    // 여행 중 사진이 조금 늘어도(두 배 안 됨) 그대로
    const more = ps.concat([0, 1, 2, 3, 4].map(i => ({ id: 'cm' + i, t: 'album_cv', ts: 1e12 + (30 + i) * 6e4, thumb: mk(i, 'food') })));
    await __T.coverPrep('album_cv', more, 8000); const b = __T.coverId('album_cv', more);
    localStorage.setItem('walkCover:album_cv', JSON.stringify('cv7')); const c = __T.coverId('album_cv', more);
    return { mid, a, b, c }; });
  ok(r.a === 'cv3', '가운데 음식 사진(' + r.mid + ')이 아니라 바깥 풍경·사람 사진을 골라요: ' + r.a);
  ok(r.b === r.a, '사진이 조금 늘어도 대표 사진은 그대로: ' + r.b);
  ok(r.c === 'cv7', '직접 고른 대표 사진이 늘 먼저: ' + r.c);
});

await test('사진첩과 맞추기: 편집한 동영상도 새 모습으로 · 새 번호(예전 것은 묘비) · 대표 사진 따라감 · 되돌리기 · 나눈 동영상 · 처음 맞대도 크기가 다르면 (판 -590)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), id = 'walk_gv1', t0 = new Date('2025-11-02T10:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i < 30; i++) tr.push([34.69 + i * 0.0003, 135.50, t0 + i * 6e4, 10, 1]); set('track:' + id, tr); set('trackName:' + id, '오사카'); set('walkMode:' + id, 'travel');
    const vb = n => new Blob([new Uint8Array(n)], { type: 'video/mp4' }), vts = t0 + 5 * 6e4;
    await __T.photoPut({ id: 'v1', t: id, ts: vts, lat: 34.69, lng: 135.5, v: 1, dur: 11, blob: vb(1000), thumb: '', m: '기차', star: 1 });
    await __T.photoPut({ id: 'v2', t: id, ts: vts + 6e4, lat: 34.69, lng: 135.5, v: 1, dur: 4, blob: vb(3000), thumb: '' });
    await __T.photoPut({ id: 'v3', t: id, ts: vts + 12e4, lat: 34.69, lng: 135.5, v: 1, dur: 4, blob: vb(5000), thumb: '' });
    const shot = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    await __T.photoPut({ id: 'v4', t: id, ts: vts + 18e4, lat: 34.69, lng: 135.5, v: 1, dur: 4, blob: vb(7000), thumb: shot(64, 36).toDataURL('image/jpeg', .8) });   // 처음 맞대는데 돌리기만(크기 같음)
    set('walkCover:' + id, 'v1');
    // 판 -602: 시각이 조금 다른 짧은 동영상은 사본으로 짐작하지 않음(v5·v6·v6c 그대로) · v8은 사진첩에서 둘로 나눔(조각 v8a는 이미 MPD에, 다른 조각은 아직)
    await __T.photoPut({ id: 'v5', t: id, ts: vts + 24e4, lat: 34.69, lng: 135.5, v: 1, dur: 11, blob: vb(9000), thumb: '' });
    await __T.photoPut({ id: 'v6', t: id, ts: vts + 30e4, lat: 34.69, lng: 135.5, v: 1, dur: 11, blob: vb(11000), thumb: '', m: '기차 창밖', star: 1 });
    await __T.photoPut({ id: 'v6c', t: id, ts: vts + 30e4 + 6000, lat: 34.69, lng: 135.5, gs: 1, v: 1, dur: 5, blob: vb(6000), thumb: '' });
    await __T.photoPut({ id: 'v7', t: id, ts: vts + 36e4, lat: 34.69, lng: 135.5, v: 1, dur: 11, blob: vb(13000), thumb: '' });
    await __T.photoPut({ id: 'v8', t: id, ts: vts + 42e4, lat: 34.69, lng: 135.5, v: 1, dur: 11, blob: vb(15000), thumb: '', m: '나누기 전', star: 1 });
    await __T.photoPut({ id: 'v8a', t: id, ts: vts + 42e4, lat: 34.69, lng: 135.5, gs: 1, v: 1, dur: 5, blob: vb(5100), thumb: '' });
    // 판 -602 점검자: v9는 다른 사람·기기가 같은 때 찍은 짧은 동영상(사진첩엔 더 긴 내 동영상) · v10은 일행이 보낸 동영상 → 둘 다 '지운 것' 아님
    await __T.photoPut({ id: 'v9', t: id, ts: vts + 48e4, lat: 34.69, lng: 135.5, v: 1, dur: 5, blob: vb(16000), thumb: '' });
    await __T.photoPut({ id: 'v10', t: id, ts: vts + 54e4, lat: 34.69, lng: 135.5, v: 1, dur: 11, blob: vb(17000), thumb: '', rcv: 1, by: '민준' });
    set('walkPhOrder:' + id, ['v3', 'v1', 'v2']); set('pbHide:' + id, ['v2']); set('tsMv:' + id, { v1: 'leg', v3: 'with:v1' });
    let gal = { gm: 1, vid: true, items: [] }; const sizes = {};
    const tall = await new Promise(z => shot(36, 64).toBlob(z, 'image/jpeg', .8));
    window.mdNativePhotos = { range: async () => gal, small: async u => u === 'c://4' ? tall : new Blob([1], { type: 'image/jpeg' }), blob: async u => vb(sizes[u] || 10) };
    const mk = (u, ts, size, mod) => { sizes[u] = size; return { uri: u, ts, v: 1, size, mod, type: 'video/mp4' }; };
    gal.items = [mk('c://1', vts, 1000, vts + 2000), mk('c://2', vts + 6e4, 3000, vts + 6e4 + 2000)];
    const R0 = await __T.galSync([id], id, true);
    // 사진첩에서 v1을 돌림(고친 때가 새로·크기 바뀜) · v2는 사본으로 저장(같은 찍은 시각 둘) · v3은 처음 맞대는데 크기가 다름
    gal.items = [mk('c://1', vts, 1400, vts + 10 * 60000), mk('c://2', vts + 6e4, 3000, vts + 6e4 + 2000), mk('c://2b', vts + 6e4 + 500, 2500, vts + 4 * 36e5), mk('c://3', vts + 12e4, 4200, vts + 5 * 36e5), mk('c://4', vts + 18e4, 7000, vts + 5 * 36e5),
      Object.assign(mk('c://5', vts + 24e4, 9000, vts + 24e4 + 2000), { dur: 11000 }), Object.assign(mk('c://5b', vts + 24e4 + 6000, 4000, vts + 6 * 36e5), { dur: 5000 }),
      Object.assign(mk('c://6', vts + 30e4, 11000, vts + 30e4 + 2000), { dur: 11000 }), Object.assign(mk('c://6b', vts + 30e4 + 6000, 6000, vts + 6 * 36e5), { dur: 5000 }),
      Object.assign(mk('c://7', vts + 36e4, 13000, vts + 36e4 + 2000), { dur: 11000 }), Object.assign(mk('c://7b', vts + 36e4 + 8000, 8000, vts + 6 * 36e5), { dur: 6000 }),
      Object.assign(mk('c://8a', vts + 42e4, 5100, vts + 6 * 36e5), { dur: 5000 }), Object.assign(mk('c://8b', vts + 42e4, 5200, vts + 6 * 36e5), { dur: 6000 }),
      Object.assign(mk('c://9', vts + 48e4, 30000, vts + 48e4 + 2000), { dur: 20000 }), Object.assign(mk('c://10', vts + 54e4, 6100, vts + 54e4 + 2000), { dur: 5000 })];   // v8 원본은 없어지고 같은 시각 조각 둘   // v7: 원본 끝을 넘는 동영상(이어 찍음·일행) — 사본 아님
    const R = await __T.galSync([id], id, true);
    const L = await __T.photoList(id), vid = L.filter(p => p.v), sz = vid.map(p => p.blob.size).sort((a, b) => a - b);
    const n1 = vid.find(p => p.blob.size === 1400) || {};
    const old1 = await __T.phGet('v1'), cover = JSON.parse(localStorage.getItem('walkCover:' + id));
    const ord = JSON.parse(localStorage.getItem('walkPhOrder:' + id)), hid = JSON.parse(localStorage.getItem('pbHide:' + id)), mvv = JSON.parse(localStorage.getItem('tsMv:' + id));
    const split = { v8ask: (R.gone || []).includes('v8'), v8still: !!(await __T.phGet('v8')), v8a: !!(await __T.phGet('v8a')), notGone: !(R.gone || []).includes('v8a'), other: !(R.gone || []).includes('v9') && !(R.gone || []).includes('v10') && !!(await __T.phGet('v9')) };
    const v6c = await __T.phGet('v6c'), span = { v7: !!(await __T.phGet('v7')), v5gone: !(await __T.phGet('v5')), n5: vid.filter(p => p.blob.size === 4000).map(p => p.ts - vts), v6gone: !(await __T.phGet('v6')), v6c: v6c && [v6c.m, v6c.star, !v6c.gs], tomb: Object.values(__T.ls.get('phGoneTs', {})).some(v => Array.isArray(v) && Math.abs(v[1] - (vts + 30e4)) < 3000) };
    const idOf = sz => (vid.find(p => p.blob.size === sz) || {}).id, turned = !(await __T.phGet('v4')), moved = ord.join() === [idOf(4200), idOf(1400), 'v2'].join() && hid[0] === 'v2' && mvv[idOf(1400)] === 'leg' && mvv[idOf(4200)] === 'with:' + idOf(1400);
    const tsFree = !Object.values(__T.ls.get('phGoneTs', {})).some(v => Array.isArray(v) && Math.abs(v[1] - vts) < 3000);
    const mount = document.createElement('div'); document.body.append(mount); await __T.galSyncLine([id], id, mount);
    const line = [...document.querySelectorAll('.js-line')].map(x => x.textContent).find(x => /편집한/.test(x)) || '';
    const goneLine = [...document.querySelectorAll('.js-line')].map(x => x.textContent).find(x => /사진첩에서 지운/.test(x)) || '';
    const undo = [...document.querySelectorAll('.js-line .a')].find(b => b.textContent === '되돌리기' && /편집한/.test(b.parentElement.textContent)); undo && undo.click(); await new Promise(z => setTimeout(z, 900));
    const back = (await __T.photoList(id)).filter(p => p.v).map(p => p.blob.size).sort((a, b) => a - b);
    await __T.galSync([id], id, true); const back2 = (await __T.photoList(id)).filter(p => p.v).map(p => p.blob.size).sort((a, b) => a - b);
    return { ed0: R0 && R0.ed.length, ed: R && R.ed.length, edV: R && R.edV, sz, n1: { ts: n1.ts, m: n1.m, star: n1.star, dur: n1.dur, gm: n1.gm > 0 }, old1: !!old1, coverNew: cover === n1.id, moved, turned, span, split, goneLine, tsFree, line, back, back2 };
  });
  console.log(JSON.stringify(r));
  ok(r.ed0 === 0, '처음 맞댈 땐 크기가 같으면 아무것도 안 바꿔요: ' + r.ed0);
  ok(r.span.v7 && !r.span.v5gone && !r.span.v6gone && r.span.v6c && JSON.stringify(r.span.n5) === '[]', '판 -602 시각이 조금 다른 짧은 동영상은 사본으로 보지 않아 아무것도 안 지워요: ' + JSON.stringify(r.span));
  ok(/사진첩에서 지운 동영상 1개를 MPD에서도 뺐어요/.test(r.goneLine), '판 -602 지운 원본 동영상은 묻지 않고 빼고 맨 위 줄로 알려요: ' + r.goneLine);
  ok(r.split.v8ask && r.split.v8still && r.split.v8a && r.split.notGone && r.split.other, '판 -602 사진첩에서 나눈 동영상: 사진첩에 없는 원본은 저절로 안 지우고 \'지운 것\'으로 물어봐요(처음 보는 동영상이어도), 조각은 그대로: ' + JSON.stringify(r.split));
  if (0) ok(r.span.v5gone && JSON.stringify(r.span.n5) === '[246000]' && r.span.v6gone && JSON.stringify(r.span.v6c) === '["기차 창밖",1,true]' && r.span.tomb, '판 -597 사본으로 저장(시각이 다름): 사본으로 바꾸거나, 따로 들어온 사본만 남기고 메모·별표·자리를 옮기고 원본은 다시 안 들어와요: ' + JSON.stringify(r.span));
  ok(r.ed === 3 && r.edV === 3 && JSON.stringify(r.sz) === '[1400,3000,4200,5100,6000,7000,9000,11000,13000,15000,16000,17000]' && r.turned, '돌린 동영상·크기가 바뀐 동영상·처음 맞대는데 돌리기만 한 동영상은 새 모습으로, 같은 시각 둘·나눈 원본은 저절로 안 바꿔요: ' + JSON.stringify([r.ed, r.sz]));
  ok(r.n1.ts > 0 && r.n1.m === '기차' && r.n1.star === 1 && r.n1.gm, '시각·메모·별표는 그대로: ' + JSON.stringify(r.n1));
  ok(!r.old1 && r.coverNew && r.tsFree, '예전 것은 새 번호로 바뀌고(묘비), 대표 사진이 따라가고, 같은 시각이 막히지 않아요: ' + JSON.stringify([r.old1, r.coverNew, r.tsFree]));
  ok(r.moved, '사진 차례·포토북 뺀 것·옮긴 자리도 새 번호로 따라가요(점검 2)');
  ok(/동영상 3개를/.test(r.line), '맨 위 줄에 동영상이라고 알려요: ' + r.line);
  ok(JSON.stringify(r.back) === '[1000,3000,5000,5100,6000,7000,9000,11000,13000,16000,17000]' && JSON.stringify(r.back2) === '[1000,3000,5000,5100,6000,7000,9000,11000,13000,16000,17000]', '되돌리면 예전 파일로 돌아오고 다시 안 바꿔요: ' + JSON.stringify([r.back, r.back2]));
});
await test('사진첩과 맞추기: 편집한 사진은 바꾸고 · 지운 사진은 묻지 않고 빼고 되돌리기 · 많이 지우면 그대로 · 일부만 허락이면 안 봄 · MPD 카메라 사진 빼기 (판 -574)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), id = 'walk_gs1', t0 = new Date('2025-11-01T10:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i < 30; i++) tr.push([34.69 + i * 0.0003, 135.50, t0 + i * 6e4, 10, 1]); set('track:' + id, tr); set('trackName:' + id, '오사카'); set('walkMode:' + id, 'travel');
    const img = (c) => { const cv = document.createElement('canvas'); cv.width = 40; cv.height = 30; const x = cv.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 40, 30); return cv; };
    const blobOf = c => new Promise(z => img(c).toBlob(z, 'image/jpeg', .9));
    for (let i = 0; i < 10; i++) await __T.photoPut({ id: 'g' + i, t: id, ts: t0 + (i + 1) * 6e4, lat: 34.69, lng: 135.5, blob: await blobOf('#3a7'), thumb: img('#3a7').toDataURL('image/jpeg', .8), ...(i === 9 ? { cam: 1 } : {}) });
    let gal = { gm: 1, vid: true, items: [] };
    window.mdNativePhotos = { range: async () => gal, small: async () => blobOf('#d33'), blob: async () => blobOf('#d33') };
    const mk = (i, x) => Object.assign({ uri: 'content://g/' + i, ts: t0 + (i + 1) * 6e4, mod: t0 + (i + 1) * 6e4 + 2000 }, x || {});
    // 판 -575: 처음 맞댈 때는 사진첩에서 본 사진을 적어만 둬요 · g8은 다른 기기·컴퓨터에서 온 사진이라 이 사진첩엔 처음부터 없음 · g1은 받은 원본(고친 때가 찍은 때보다 훨씬 뒤)
    gal.items = [0, 1, 2, 3, 4, 5, 6, 7].map(i => mk(i, i === 1 ? { mod: t0 + 50 * 36e5 } : {}));
    const R0 = await __T.galSync([id], id, true);
    // 그 뒤 사진첩: g2·g5를 지움, g3은 편집함(고친 때가 새로), g4는 즐겨찾기 · g9는 MPD 카메라 사진, g8은 처음부터 없던 사진
    gal.items = [0, 1, 3, 4, 6, 7].map(i => mk(i, i === 1 ? { mod: t0 + 50 * 36e5 } : i === 3 ? { mod: t0 + 3 * 36e5 } : i === 4 ? { fav: 1 } : {}));
    const R = await __T.galSync([id], id, true);
    const g3 = await __T.phGet('g3'), g4 = await __T.phGet('g4');
    const col = await new Promise(z => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 4; c.height = 4; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 4, 4); z(Array.from(x.getImageData(1, 1, 1, 1).data.slice(0, 3))); }; im.src = URL.createObjectURL(g3.blob); });
    // 줄과 창
    const mount = document.createElement('div'); document.body.append(mount); await __T.galSyncLine([id], id, mount);
    const lines = [...document.querySelectorAll('.js-line')].map(x => x.textContent);
    const sheetN = document.querySelectorAll('.sheet .gs-grid').length;   // 판 -602 묻는 창 없이 바로 빼요
    const after = (await __T.photoList(id)).map(p => p.id).sort();
    // 판 -609 '보기' → 뺀 것을 그림으로 → 하나 골라 되살리고, 남은 것 모두 되살리기
    const see = [...document.querySelectorAll('.js-line .a')].find(b => b.textContent === '보기' && /뺐어요/.test(b.parentElement.textContent)); see && see.click(); await new Promise(z => setTimeout(z, 500));
    const gvN = document.querySelectorAll('.gs-rv .gs-c').length, gvImg = [...document.querySelectorAll('.gs-rv .gs-c img')].every(i => !!i.getAttribute('src')), gvT = [...document.querySelectorAll('.gs-rv .gs-t')].every(x => /^\d{1,2}\/\d{1,2} \d\d:\d\d$/.test(x.textContent));
    document.querySelector('.gs-rv .gs-c') && document.querySelector('.gs-rv .gs-c').click(); const one = [...document.querySelectorAll('.sheet .btn.primary')].find(b => /고른 1개 되살리기/.test(b.textContent)); one && one.click(); await new Promise(z => setTimeout(z, 800));
    const mid = (await __T.photoList(id)).length, rowLeft = [...document.querySelectorAll('.js-line')].some(x => /1개를 MPD에서도 뺐어요/.test(x.textContent));
    const see2 = [...document.querySelectorAll('.js-line .a')].find(b => b.textContent === '보기'); see2 && see2.click(); await new Promise(z => setTimeout(z, 500));
    const undo = [...document.querySelectorAll('.sheet .btn.primary')].find(b => /모두 되살리기/.test(b.textContent)); undo && undo.click(); await new Promise(z => setTimeout(z, 800));
    window.__gv609 = { gvN, gvImg, gvT, mid, rowLeft, one: !!one, undo: !!undo };
    const back = (await __T.photoList(id)).length;
    // 되살린 사진은 새 번호라 다음 맞대기에서 또 '지운 사진'으로 뜨지 않아요
    const R1 = await __T.galSync([id], id, true);
    const noBack = (JSON.parse(localStorage.getItem('gsNo:' + id) || '[]')).length;   // 판 -602 점검자: 되살린 새 번호도 다시 안 빼게 적어 둠
    // 판 -602 점검자: 예전에 맞대 본 결과(오래됨)로는 빼지 않아요 — 그새 사진첩에 되살렸으면 그대로
    gal.items = [0, 1, 2, 3, 4, 5, 6, 7].map(i => mk(i)); await __T.galSync([id], 'k5', true); gal.items = [0, 1, 2, 3, 4, 5, 7].map(i => mk(i)); const R5 = await __T.galSync([id], 'k5', true);
    localStorage.setItem('gsRes:k5', JSON.stringify(Object.assign({}, R5, { at: Date.now() - 20 * 60e3 }))); localStorage.setItem('gsAt', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('gsAt') || '{}'), { k5: Date.now() - 60e3 })));
    gal.items = [0, 1, 2, 3, 4, 5, 6, 7].map(i => mk(i));   // 사진첩 휴지통에서 되살림
    const n5a = (await __T.photoList(id)).length, mount5 = document.createElement('div'); document.body.append(mount5); await __T.galSyncLine([id], 'k5', mount5);
    const stale = { gone: R5.gone.length, kept: (await __T.photoList(id)).length === n5a };
    // 판 -602 점검자: 두 화면이 같이 빼도 되돌리기 목록에 같은 사진이 두 번 안 들어가요
    const L6 = (await __T.photoList(id)).slice(0, 1); const [d1, d2] = await Promise.all([__T.gsGoneDo(L6, 'k6'), __T.gsGoneDo(L6, 'k6')]);
    const U6 = await __T.trGet('gsUndo:k6'), dup = { d: d1 + d2, u: (U6 && U6.gone || []).length };
    // 많이 지움(절반 넘게) → 묻지 않음
    gal.items = [0, 1, 2, 3, 4, 5, 6, 7].map(i => mk(i)); await __T.galSync([id], 'k2', true); gal.items = [0, 1].map(i => mk(i)); const R2 = await __T.galSync([id], 'k2', true);
    gal = { gm: 1, vid: true, part: true, items: [] }; const R3 = await __T.galSync([id], 'k3', true);
    return { first: R0 && R0.gone.length, ed0: R0 && R0.ed.length, again: R1 && R1.gone.length, gone: R.gone.slice().sort(), ed: R.ed, gm: g3.gm, col, fav: !!g4.fav, lines, sheetN, after, back, many: R2 && R2.many, part: R3, noBack, stale, dup };
  });
  console.log(JSON.stringify(r));
  ok(r.first === 0 && r.ed0 === 0, '처음 맞댈 때는 아무것도 지운 것·편집한 것으로 보지 않아요(판 -575): ' + JSON.stringify([r.first, r.ed0]));
  ok(JSON.stringify(r.gone) === '["g2","g5"]', '사진첩에서 본 적 있는 사진이 사라진 것만 찾아요(MPD 카메라·다른 기기 사진 빼고, 판 -575): ' + JSON.stringify(r.gone));
  ok(!r.ed.includes('g1'), '받은 원본(처음부터 고친 때가 늦음)은 편집으로 안 봐요(판 -575)');
  ok(r.again === 0, '되살린 사진이 또 지운 사진으로 뜨지 않아요(판 -575): ' + r.again);
  ok(r.ed.includes('g3') && r.gm > 0 && r.col[0] > 150 && r.col[1] < 120, '편집한 사진은 새 모습으로 바꿔요: ' + JSON.stringify([r.ed, r.col]));
  ok(r.fav, '사진첩 즐겨찾기를 알아요');
  ok(r.lines.some(t => /편집한 사진 1장/.test(t)) && r.lines.some(t => /지운 사진 2장을 MPD에서도 뺐어요/.test(t)), '맨 위 한 줄로 알려요: ' + JSON.stringify(r.lines));
  ok(r.sheetN === 0 && !r.after.includes('g2') && !r.after.includes('g5') && r.after.length === 8, '판 -602 사진첩에서 지운 사진은 묻지 않고 그 사진만 빼요: ' + JSON.stringify(r.after));
  ok(r.back === 10, '빼기 되돌리기: ' + r.back);
  const g609 = await page.evaluate(() => window.__gv609);
  ok(g609 && g609.gvN === 2 && g609.gvImg && g609.gvT && g609.one && g609.mid === 9 && g609.rowLeft && g609.undo, '판 -609 뺀 것 보기: 그림 2개 · 하나만 골라 되살리면 하나 남은 줄 · 나머지 모두 되살리기: ' + JSON.stringify(g609));
  ok(r.noBack >= 4, '판 -602 되살린 사진(새 번호)도 다시 빼지 않게 적어 둬요: ' + r.noBack);
  ok(r.stale.gone === 1 && r.stale.kept, '판 -602 오래된 맞대기 결과로는 빼지 않고 다시 맞대 봐요(사진첩에 되살린 사진은 그대로): ' + JSON.stringify(r.stale));
  ok(r.dup.d === 1 && r.dup.u === 1, '판 -602 같이 두 번 빼도 한 번만·되돌리기 목록에 한 번만: ' + JSON.stringify(r.dup));
  ok(r.many === 1, '절반 넘게 사라지면 용량 비우기로 보고 묻지 않아요');
  ok(r.part === null, "'일부 사진만 허락'이면 맞대 보지 않아요");
});

await test('받은 사진 제자리 찾기: 여행 뒤 받은 사진 한 줄 · 같은 장면 · 차례 · 상관없는 묶음은 안 물음 · 넣기·되돌리기 (판 -579)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), id = 'walk_rc1', t0 = Math.floor((Date.now() - 12 * 864e5) / 6e4) * 6e4, tr = [];
    for (let i = 0; i < 60; i++) tr.push([33.59 + i * 0.0004, 130.40 + i * 0.0003, t0 + i * 6e4, 10, 1]); set('track:' + id, tr); set('trackName:' + id, '후쿠오카'); set('walkMode:' + id, 'travel');
    const pic = (kind, j) => { const c = document.createElement('canvas'); c.width = 64; c.height = 48; const x = c.getContext('2d');
      if (kind === 'park') { x.fillStyle = '#5b9bd5'; x.fillRect(0, 0, 64, 18); x.fillStyle = '#3c8d2f'; x.fillRect(0, 18, 64, 30); x.fillStyle = '#c0392b'; x.fillRect(20 + j, 22, 14, 18); }
      else if (kind === 'temple') { x.fillStyle = '#f4e3c1'; x.fillRect(0, 0, 64, 48); x.fillStyle = '#8b1e1e'; x.fillRect(8, 10, 48, 6); x.fillRect(14 + j, 16, 6, 30); x.fillRect(44 + j, 16, 6, 30); }
      else if (kind === 'night') { x.fillStyle = '#0b0c10'; x.fillRect(0, 0, 64, 48); return c; }
      else if (kind === 'food') { x.fillStyle = '#222'; x.fillRect(0, 0, 64, 48); x.fillStyle = '#e8d6a0'; x.beginPath(); x.arc(32 + j, 26, 16, 0, 7); x.fill(); }
      else { x.fillStyle = `hsl(${(j * 97) % 360},70%,${30 + (j % 3) * 15}%)`; x.fillRect(0, 0, 64, 48); x.fillStyle = '#fff'; x.fillRect((j * 13) % 50, 5, 10, 38); }
      const sd = { park: 11, temple: 23, food: 37 }[kind] || j * 5 + 3;   // 결이 있는 사진(밋밋한 사진은 닻으로 안 씀)
      for (let i = 0; i < 260; i++) { const q = (i * 7919 + sd * 131) % 3001; x.fillStyle = `rgba(${q % 255},${(q * 3) % 255},${(q * 7) % 255},.55)`; x.fillRect(q % 63, (q >> 6) % 47, 2, 2); }
      if (j) { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, 0, 64, 48); }   // 다른 사람이 찍은 같은 장면(조금 밝고 자리가 다름)
      return c; };
    const blobOf = c => new Promise(z => c.toBlob(z, 'image/jpeg', .9));
    // 내 사진: 10:05 공원 · 10:30 절 · 10:50 식당
    const own = [['park', 5], ['temple', 30], ['food', 50], ['night', 56]];
    for (const [k, m] of own) { const c = pic(k, 0); await __T.photoPut({ id: 'own_' + k, t: id, ts: t0 + m * 6e4, lat: 33.59 + m * 0.0004, lng: 130.40 + m * 0.0003, blob: await blobOf(c), thumb: c.toDataURL('image/jpeg', .8) }); }
    const end = t0 + 59 * 6e4, U = {};
    const add = (u, kind, j) => { U[u] = pic(kind, j); };
    // A: 여행 끝나고 3일 뒤 저장한, 찍은 시각이 남은 사진(10:20) · B1: 2일 뒤 받은 카톡 묶음 셋(공원과 같은 장면 1장 + 차례로) · B2: 상관없는 묶음 둘
    add('c://a1', 'temple', 9); add('c://b1', 'other', 1); add('c://b2', 'park', 4); add('c://b3', 'other', 2); add('c://x1', 'other', 7); add('c://x2', 'other', 8); U['c://y1'] = pic('food', 0); U['c://z1'] = pic('night', 0); U['c://z2'] = pic('night', 0);
    const dt = new Date(t0 + 20 * 6e4 + 9 * 36e5), p2 = v => String(v).padStart(2, '0'), A1 = { uri: 'c://a1', ts: t0 + 20 * 6e4 + 123, name: 'IMG_1020.jpg', mod: end + 3 * 864e5, ex: 1, dto: `${dt.getUTCFullYear()}:${p2(dt.getUTCMonth() + 1)}:${p2(dt.getUTCDate())} ${p2(dt.getUTCHours())}:${p2(dt.getUTCMinutes())}:00`, oto: '+09:00' };
    const kb = end + 2 * 864e5, B = [['c://b1', kb], ['c://b2', kb + 1000], ['c://b3', kb + 2000]].map(([u, ts], i) => ({ uri: u, ts, name: 'KakaoTalk_2026100' + i + '.jpg', ex: 1, mod: ts }));
    const X = [['c://x1', end + 9 * 864e5], ['c://x2', end + 9 * 864e5 + 1000]].map(([u, ts]) => ({ uri: u, ts, name: 'KakaoTalk_x.jpg', ex: 1, mod: ts }));
    const Y = [['c://y1', end + 5 * 864e5]].map(([u, ts]) => ({ uri: u, ts, name: 'KakaoTalk_y.jpg', ex: 1, mod: ts }));   // 내가 단톡에 올린 사진을 다시 저장
    const Z = [['c://z1', end + 6 * 864e5], ['c://z2', end + 6 * 864e5 + 1000]].map(([u, ts]) => ({ uri: u, ts, name: 'KakaoTalk_z.jpg', ex: 1, mod: ts }));   // 밋밋한 밤 사진·캡처
    window.mdNativePhotos = { range: async (a, b) => ({ gm: 1, vid: true, items: [A1, ...B, ...X, ...Y, ...Z].filter(x => x.ts >= a && x.ts <= b) }), small: async u => blobOf(U[u] || pic('other', 99)), blob: async u => blobOf(U[u]) };
    const PL = await __T.recvPlace([...B].map(x => ({ ...x, nt: 1 })), [id]);
    const R = await __T.recvFind([id], id, true);
    const got = R.plan.map(o => [o.x.uri, o.how, Math.round((o.ts - t0) / 6e4)]);
    const mount = document.createElement('div'); document.body.append(mount);
    __T.ls.set('rcvAt', {}); await __T.recvLine([id], id, mount); await new Promise(z => setTimeout(z, 300));
    const line = [...document.querySelectorAll('.js-line')].map(x => x.textContent).join('|');
    const ids = await __T.recvInsert(R.plan, [id], id, '민준');
    const recs = (await __T.photoList(id)).filter(p => p.rcv);
    // 다시 찾으면 이미 넣은 사진은 안 나와요
    const R2 = await __T.recvFind([id], id, true);
    // 되돌리기 줄
    document.querySelectorAll('.js-line').forEach(e => e.remove()); __T.ls.set('rcvAt', { [id]: Date.now() });
    await __T.recvLine([id], id, mount); const ub = [...document.querySelectorAll('.js-line .a')].find(b => b.textContent === '되돌리기'); ub && ub.click(); await new Promise(z => setTimeout(z, 800));
    const after = (await __T.photoList(id)).filter(p => p.rcv).length;
    const R3 = await __T.recvFind([id], id, true);
    return { got, line, n: ids.length, by: recs.map(p => p.by), rcv: recs.length, nt: recs.filter(p => p.nt).length, again: R2.plan.length, after, back: R3.plan.length };
  });
  console.log(JSON.stringify(r));
  const g = Object.fromEntries(r.got.map(x => [x[0], x]));
  ok(g['c://a1'] && g['c://a1'][1] === 'exif' && g['c://a1'][2] === 20, '찍은 시각이 남은 받은 사진은 그 시각(10:20) 자리로: ' + JSON.stringify(r.got));
  ok(g['c://b2'] && g['c://b2'][1] === 'scene' && Math.abs(g['c://b2'][2] - 5) <= 1, '시각 없는 사진은 같은 장면(공원 10:05) 자리로: ' + JSON.stringify(r.got));
  ok(g['c://b1'] && g['c://b3'] && g['c://b1'][1] === 'order' && g['c://b3'][1] === 'order' && g['c://b1'][2] <= g['c://b2'][2] && g['c://b3'][2] >= g['c://b2'][2], '같은 묶음의 나머지는 받은 차례로 앞뒤에: ' + JSON.stringify(r.got));
  ok(!g['c://x1'] && !g['c://x2'], '장면이 하나도 안 맞는 카톡 묶음은 묻지 않아요: ' + JSON.stringify(r.got));
  ok(!g['c://y1'], '내가 올린 사진을 다시 받은 것(거의 같은 그림)은 묻지 않아요(판 -579 점검자): ' + JSON.stringify(r.got));
  ok(!g['c://z1'] && !g['c://z2'], '밋밋한 밤 사진끼리 닮은 건 같은 장면으로 안 봐요(판 -579 점검자): ' + JSON.stringify(r.got));
  ok(/여행 뒤에 받은 사진 4장/.test(r.line), '여행 맨 위 한 줄로 알려요: ' + r.line);
  ok(r.n === 4 && r.rcv === 4 && r.by.every(b => b === '민준') && r.nt === 3, '넣기: 받은 사진 표시·보낸 사람·시각 짐작 표시: ' + JSON.stringify(r));
  ok(r.again === 0, '이미 넣은 사진은 다시 묻지 않아요: ' + r.again);
  ok(r.after === 0 && r.back === 0, '되돌리기로 빼면 다시 묻지 않아요: ' + JSON.stringify([r.after, r.back]));
});

await test('일행에게 받은 사진 찾기: 몇 년 전 산행도 · 사진 넣기 창 한 줄 · 90일은 손으로만 (판 -687)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), id = 'walk_rc667', t0 = Math.floor((Date.now() - 900 * 864e5) / 6e4) * 6e4, tr = [];
    for (let i = 0; i < 60; i++) tr.push([37.65 + i * 0.0004, 126.98 + i * 0.0003, t0 + i * 6e4, 300, 1]); set('track:' + id, tr); set('trackName:' + id, '북한산'); set('walkMode:' + id, 'hike');
    const pic = (kind, j) => { const c = document.createElement('canvas'); c.width = 64; c.height = 48; const x = c.getContext('2d');
      if (kind === 'rock') { x.fillStyle = '#6aa7e0'; x.fillRect(0, 0, 64, 20); x.fillStyle = '#8a7f72'; x.fillRect(0, 20, 64, 28); x.fillStyle = '#2f6b2a'; x.fillRect(30 + j, 8, 18, 22); }
      else { x.fillStyle = `hsl(${(j * 97) % 360},70%,${30 + (j % 3) * 15}%)`; x.fillRect(0, 0, 64, 48); x.fillStyle = '#fff'; x.fillRect((j * 13) % 50, 5, 10, 38); }
      const sd = kind === 'rock' ? 17 : j * 5 + 3; for (let i = 0; i < 260; i++) { const q = (i * 7919 + sd * 131) % 3001; x.fillStyle = `rgba(${q % 255},${(q * 3) % 255},${(q * 7) % 255},.55)`; x.fillRect(q % 63, (q >> 6) % 47, 2, 2); }
      if (j) { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, 0, 64, 48); } return c; };
    const blobOf = c => new Promise(z => c.toBlob(z, 'image/jpeg', .9));
    { const c = pic('rock', 0); await __T.photoPut({ id: 'own_rock', t: id, ts: t0 + 10 * 6e4, lat: 37.654, lng: 126.983, blob: await blobOf(c), thumb: c.toDataURL('image/jpeg', .8) }); }
    const end = t0 + 59 * 6e4, U = { 'c://k1': pic('rock', 3), 'c://k2': pic('rock', 5), 'c://own': pic('rock', 0) };
    const K1 = { uri: 'c://k1', ts: end + 2 * 864e5, name: 'KakaoTalk_1.jpg', ex: 1, mod: end + 2 * 864e5 };   // 산행 이틀 뒤 카톡으로 받아 저장(찍은 시각 없음)
    const K2 = { uri: 'c://k2', ts: end + 60 * 864e5, name: 'KakaoTalk_2.jpg', ex: 1, mod: end + 60 * 864e5 };   // 두 달 뒤 저장
    const OWN = { uri: 'c://own', ts: t0 + 10 * 6e4, name: 'IMG_1.jpg', mod: t0 + 10 * 6e4 };
    window.mdNativePhotos = { range: async (a, b) => ({ gm: 1, vid: true, items: [OWN, K1, K2].filter(x => x.ts >= a && x.ts <= b) }), small: async u => blobOf(U[u] || pic('other', 99)), blob: async u => blobOf(U[u] || pic('other', 99)) };
    __T.ls.set('rcvAt', {});
    const R = await __T.recvFind([id], id, true), R2 = await __T.recvFind([id], id, true, true);
    // 산행(하루 기록)에도 맨 위 한 줄
    const mount = document.createElement('div'); document.body.append(mount); __T.ls.set('rcvAt', {});
    await __T.recvLine([id], id, mount); await new Promise(z => setTimeout(z, 300));
    const line = [...document.querySelectorAll('.js-line')].map(x => x.textContent).join('|'); document.querySelectorAll('.js-line').forEach(e => e.remove());
    // 사진 넣기(+) 창 아래 '일행에게 받은 사진 찾기' → 받은 사진 창
    await __T.tripPhotoPick([id]); await new Promise(z => setTimeout(z, 300));
    const bt = [...document.querySelectorAll('.pp-sheet button')].find(b => /일행에게 받은 사진 찾기/.test(b.textContent));
    bt && bt.click(); let h = ''; for (let i = 0; i < 40 && !h; i++) { await new Promise(z => setTimeout(z, 150)); h = [...document.querySelectorAll('.sheet h2')].map(x => x.textContent).join('|'); }
    const cells = document.querySelectorAll('.sheet .gs-c').length; document.querySelectorAll('.sheet-bg').forEach(e => e.remove());
    // 찾을 게 없으면 '안 됐어요' 창(까닭·할 일)
    window.mdNativePhotos = { range: async (a, b) => ({ gm: 1, vid: true, items: [OWN].filter(x => x.ts >= a && x.ts <= b) }), small: async u => blobOf(U[u] || pic('other', 99)), blob: async u => blobOf(U[u] || pic('other', 99)) };
    await __T.tripPhotoPick([id]); await new Promise(z => setTimeout(z, 300));
    const bt2 = [...document.querySelectorAll('.pp-sheet button')].find(b => /일행에게 받은 사진 찾기/.test(b.textContent)); bt2 && bt2.click();
    let f = ''; for (let i = 0; i < 40 && !f; i++) { await new Promise(z => setTimeout(z, 150)); f = [...document.querySelectorAll('.save-fail')].map(x => x.textContent).join('|'); if (!/찾지 못했어요/.test(f)) f = ''; }
    document.querySelectorAll('.sheet-bg').forEach(e => e.remove());
    return { a: R.plan.map(o => o.x.uri), b: R2.plan.map(o => o.x.uri), line, bt: !!bt, h, cells, f };
  });
  console.log(JSON.stringify(r));
  ok(r.a.includes('c://k1') && !r.a.includes('c://k2'), '몇 년 전 산행도 끝난 뒤 30일 안에 받은 사진을 찾아요(예전엔 지금이 31일 안일 때만): ' + JSON.stringify(r.a));
  ok(r.b.includes('c://k1') && r.b.includes('c://k2'), '손으로 찾으면 90일 안까지: ' + JSON.stringify(r.b));
  ok(/받은 사진 1장/.test(r.line), '산행(하루 기록)에도 맨 위 한 줄: ' + r.line);
  ok(r.bt && /일행에게 받은 사진/.test(r.h) && r.cells >= 2, '사진 넣기 창의 한 줄을 누르면 받은 사진 창: ' + JSON.stringify(r));
  ok(/찾지 못했어요/.test(r.f), '못 찾으면 까닭과 할 일 창: ' + r.f);
});

// ─── 판 -587: 사진 크게 보기 아래에 그 시각을 어떻게 정했는지 ───
await test('사진 크게 보기: 시각을 어떻게 정했는지 한 줄 · 사진첩 넣기·클라우드에도 까닭이 남음 (판 -587)', async page => {
  const t = await seed(page);
  const r = await page.evaluate(async t => {
    const H = __T.phTimeHow, b = new Blob(['x'], { type: 'image/jpeg' }), T0 = Math.floor(Date.now() / 1000) * 1000 + 437;
    const L = [H({ ts: T0, ots: T0 - 9e5 }), H({ ts: T0 }), H({ ts: T0 - 437 }), H({ ts: T0, tq: 'exif' }), H({ ts: T0, nt: 1 }), H({ ts: T0, nt: 1, tq: 'route' }), H({ ts: T0, _tqv: 'near' }),
      H({ ts: T0, rcv: 1 }), H({ ts: T0, rcv: 1, nt: 1, tq: 'rcv-scene' }), H({ ts: T0, rcv: 1, nt: 1, tq: 'rcv-order' }), H({ ts: T0, rcv: 1, nt: 1, tq: 'rcv-day' }), H({ ts: T0 - 437, cam: 1 }), H({ ts: null })];
    const p = { id: 'ph_tq1', t, ts: T0, lat: 37.4, lng: 127.3, nt: 1, rcv: 1, by: '민준', tq: 'rcv-scene', gs: 1, blob: b, thumb: '' }, p2 = { id: 'ph_tq2', t, ts: T0, lat: 37.4, lng: 127.3, blob: b, thumb: '' };
    __T.showPhoto(p, [p, p2]); await new Promise(z => setTimeout(z, 200));
    const tq = document.querySelector('.ph-tqv'), one = tq && tq.style.display !== 'none' ? tq.textContent : '', capOk = /민준님이 보낸 사진/.test(document.body.innerText);
    document.querySelector('button[aria-label="다음 사진"]').click(); await new Promise(z => setTimeout(z, 200));
    const two = tq && tq.style.display !== 'none' ? tq.textContent : '';
    // 사진첩에서 넣을 때 까닭(tq·nt)이 사진 기록에 남는지 — 사진첩 흉내
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; cv.getContext('2d').fillRect(0, 0, 30, 30);
    const jb = await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.8)), f = new File([jb], 'KakaoTalk_1.jpg', { type: 'image/jpeg' }); f.mdTs = T0 - 3e5; f.mdTq = 'near'; f.mdNt = 1; f.mdOts = T0;
    await __T.addPhotos(t, [f]).catch(e => String(e)); await new Promise(z => setTimeout(z, 300));
    const got = (await __T.photoList(t)).find(q => q.ts === T0 - 3e5);
    return { L, one, two, capOk, saved: got ? [got.tq, got.nt, got.ots] : null };
  }, t);
  const want = ['', '', '사진에 적힌 시각 · 받은 사진이면 받은 때일 수 있어요', '사진 속 찍은 시각으로 바로잡음', '사진 속 시각이 없어 받은(저장한) 때', '사진 속 시각이 없어 다닌 길 사이로 짐작', '받은 사진 같아 같은 자리 사진 바로 뒤로 짐작',
    '사진에 적힌 시각', '사진 속 시각이 없어 같은 장면 사진 옆으로 짐작', '사진 속 시각이 없어 같이 받은 사진 차례로 짐작', '시각을 몰라 그날 끝에 둠', '', ''];
  want.forEach((w, i) => ok(r.L[i] === w, `시각 까닭 ${i}: '${r.L[i]}' ≠ '${w}'`));
  ok(r.capOk, '크게 보기 위 글에 보낸 사람이 안 보여요');
  ok(r.one === '시각: 사진 속 시각이 없어 같은 장면 사진 옆으로 짐작 · 자리는 짐작', '시각 까닭 줄: ' + r.one);
  ok(r.two === '', '평소 사진에도 시각 까닭 줄이 보여요: ' + r.two);
  ok(r.saved && r.saved[0] === 'near' && r.saved[1] === 1, '사진첩에서 넣은 사진에 까닭(tq·nt)이 안 남아요: ' + JSON.stringify(r.saved));
  noErr(page, '시각 까닭');
});

await test('영상 사진은 찍은 곳에서 입체로 일어섬 (판 -499)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const src = await page.evaluate(() => [...document.scripts].map(s => s.textContent).join(''));
  ok(/let stand = null;/.test(src) && /if \(box && !stand\)/.test(src), '사진 카드가 찍은 곳에서 서는 코드가 빠졌어요');
  ok(/const IM = \[\]; let ww0 = 0;/.test(src), '여러 장은 화면에 크게 들어가는 만큼만 세워야 해요');
});

await test('사진 찍은 곳 이름에 옆 가게 이름이 안 붙음 (판 -497)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(500);
  const r = await page.evaluate(() => {
    const jp = (cat, name, nd) => __T.revPick({ category: cat, name, namedetails: nd || {}, address: { country_code: 'jp', city: '후쿠오카시' } });
    const kr = (cat, name) => __T.revPick({ category: cat, name, address: { country_code: 'kr', city: '서울특별시' } });
    return { don: jp('shop', 'ドン・キホーテ'), cvs: jp('shop', 'ローソン'), food: jp('amenity', '一蘭'), bld: jp('building', '天神ビル'), park: jp('leisure', '大濠公園', { 'name:ko': '오호리 공원' }), krShop: kr('shop', 'GS25'), krPark: kr('leisure', '남산공원') };
  });
  if (r.don !== '후쿠오카시' || r.cvs !== '후쿠오카시' || r.food !== '후쿠오카시' || r.bld !== '후쿠오카시') throw new Error('가게 이름이 붙음 ' + JSON.stringify(r));
  if (r.park !== '오호리 공원' || r.krShop !== '서울특별시' || r.krPark !== '남산공원') throw new Error('이름난 곳 이름이 빠짐 ' + JSON.stringify(r));
});

await test('포토북 날 첫 쪽 사진 모음·사진 다·안 자름·비행 길 (판 -494)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    // 큐슈 1일차처럼: 인천공항 → (사진으로 만든 찻길 + 바다 건너 곧은 줄, 3시간에 640km) → 다자이후 → 벳푸
    const t0 = new Date('2026-02-26T09:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i <= 300; i++) tr.push([37.45 - i * 0.0078, 126.45 + i * 0.0088, t0 + i * 30e3, null, 0]);   // 인천 → 부산 찻길(시속 약 150km)
    for (let i = 1; i <= 4; i++) tr.push([35.1 - i * 0.37, 129.1 + i * 0.3, t0 + 2.5 * 36e5 + i * 6e5, null, 0]);   // 바다 건너 곧은 줄
    const tA = tr[tr.length - 1][2];
    for (let i = 1; i <= 60; i++) tr.push([33.62 - i * 0.0017, 130.29 + i * 0.004, tA + i * 6e4, null, 1]);
    const md = __T.trackModes(tr, 15), fly = (md.slice(1, 300).match(/f/g) || []).length;
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), A = 'walk_pb494';
    set('track:' + A, tr); set('walkMode:' + A, 'travel'); set('trackName:' + A, '큐슈 시험');
    const cv = document.createElement('canvas'); const x = cv.getContext('2d'); let n = 0;
    const pic = async (w, h, hue, sky) => { cv.width = w; cv.height = h; x.fillStyle = `hsl(${hue},60%,45%)`; x.fillRect(0, 0, w, h); if (sky) { x.fillStyle = '#4A90E2'; x.fillRect(0, 0, w, h * .35); } x.fillStyle = '#fff'; x.fillRect((n * 7) % (w - 10), h * .5, 10, 10); n++; return [await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)), cv.toDataURL('image/jpeg', .8)]; };
    const spots = [[37.45, 126.45, 0.2], [33.52, 130.53, 4.2], [33.52, 130.531, 4.5], [33.521, 130.532, 4.8], [33.28, 131.5, 7.5], [33.28, 131.501, 8], [33.281, 131.502, 8.5]];
    let k = 0; for (const [la, ln, hr] of spots) for (let j = 0; j < 6; j++) { const port = j % 2 === 0, [b, th] = await pic(port ? 48 : 64, port ? 64 : 48, (k * 37) % 360, j === 1);
      await __T.photoPut({ id: 'pb494_' + k, t: A, ts: t0 + hr * 36e5 + j * 6e4, lat: la, lng: ln + j * (hr === 1 ? 0.03 : 1e-5), blob: b, thumb: th }); k++; }
    await __T.photoBook(A);
    for (let q = 0; q < 60 && !(__T.photoBook._last && __T.photoBook._last.book.children.length); q++) await new Promise(z => setTimeout(z, 500));
    const L = __T.photoBook._last, d = L.days[0];
    const cells = [...document.querySelectorAll('.pbw-row .pbw-m')].map(m => { const r = m.getBoundingClientRect(); return r.width / r.height; });
    return { fly, picks: d.pick.length, total: k, mos: (d.mos || []).length, mosDom: document.querySelectorAll('.pbw-mos .pbw-mc').length, mapDay: document.querySelectorAll('.pbw-fwrap .pbw-fmap').length, mapPh: (d.mapPh || []).length, rows: cells.length, win: !!d.win, cmap: !!document.querySelector('.pbw-book > .pbw-pg:nth-child(2) > .pbw-fmap'), dn: document.querySelector('.pbw-dn2') ? document.querySelector('.pbw-dn2').textContent : '', rep: /그날의 사진/.test(document.querySelector('.pbw-book').textContent), wow: [...document.querySelectorAll('.pbw-st2 b')].map(b => b.textContent) };
  });
  ok(r.fly > 250, '3시간에 640km 간 사진 찻길은 비행으로 봐요: ' + JSON.stringify(r));
  ok(r.win, '비행으로 나뉜 날 지도는 사진 찍은 곳에 맞춰요: ' + JSON.stringify(r));
  ok(r.picks > 30, '사진은 24장으로 줄이지 않고 다 넣어요(닮은 사진만 한 장): ' + JSON.stringify(r));
  ok(r.mos >= 3, '날 첫 쪽 사진 모음을 골라요: ' + JSON.stringify(r));
  ok(r.mapDay === 1 && r.mapPh >= 2, '멀리 움직인 날(다자이후→벳푸)은 날 첫 쪽이 큰 지도와 길 위 사진(판 -496): ' + JSON.stringify(r));
  ok(r.rows >= r.picks - 1, '모음 밖 사진은 쪽에 다 들어가요: ' + JSON.stringify(r));
  ok(!r.cmap, '하루짜리 포토북은 여행 전체 길 장을 따로 안 넣어요(날 첫 쪽 지도와 같음, 판 -526): ' + JSON.stringify(r));
  ok(!r.rep, "쪽마다 '그날의 사진'을 되풀이하지 않아요(판 -495)");
  ok(r.wow.length >= 1 && /km/.test(r.wow[0]), '마지막 쪽 깜짝 숫자(함께 움직인 거리): ' + JSON.stringify(r.wow));
  noErr(page, '포토북 날 첫 쪽');
});

await test('포토북 새 디자인 · 도시 이름·작은 지도·고치기 · 여행 이름은 지역으로 (판 -525)', async page => {
  // 사용자 '지명이 어색해. 일본 큐슈여행이었는데' · '틀리면 거기서 바로 수정하게 할 수 있나? 사용자가'
  await page.goto(BASE + '?my=1'); await sleep(800);
  const u = await page.evaluate(() => { const T = __T; return {
    a: T.areaName([{ c: '일본', s: '후쿠오카현', n: '다자이후' }, { c: '일본', s: '오이타현', n: '벳푸' }, { c: '일본', s: '구마모토현', n: '구마모토' }, { c: '대한민국', s: '', n: '인천' }]),
    b: T.areaName([{ c: '일본', s: '오사카부', n: '오사카' }, { c: '일본', s: '오사카부', n: '오사카' }]),
    c: T.areaName([{ c: '대한민국', s: '제주특별자치도', n: '서귀포' }, { c: '대한민국', s: '제주특별자치도', n: '제주' }]),
    d: T.areaName([{ c: '일본', s: '교토부', n: '교토' }, { c: '일본', s: '오사카부', n: '오사카' }]),
    e: T.areaName([{ c: '일본', s: '도쿄도', n: '도쿄' }, { c: '일본', s: '오사카부', n: '오사카' }]),
    s: [T.cityShort('다자이후시'), T.cityShort('인천광역시'), T.cityShort('아소군'), T.cityShort('기야마초')],
    kr: [T.regionOf('대한민국', '경상남도'), T.regionOf('대한민국', '제주특별자치도'), T.regionOf('대한민국', '강원특별자치도'), T.areaName([{ c: '대한민국', s: '경상남도', n: '통영' }, { c: '대한민국', s: '경상남도', n: '거제' }])],
    big: [(T.bigNear(33.52, 130.53, 100) || [])[0], (T.bigNear(34.85, 128.43, 100) || [])[0], T.bigNear(-70, 0, 100)] }; });
  ok(u.kr.join() === '경남,제주,강원,경남', '우리나라 도 이름은 줄임말(판 -526): ' + JSON.stringify(u.kr));
  ok(u.big[0] === '후쿠오카' && u.big[1] === '통영' && u.big[2] === null, '가까운 큰 도시 표(판 -526): ' + JSON.stringify(u.big));
  ok(u.a === '일본 큐슈', '여러 도시 일본 여행은 지역 이름(큐슈): ' + JSON.stringify(u));
  ok(u.b === '일본 오사카' && u.c === '제주' && u.d === '일본 간사이' && u.e === '일본', '한 도시·한 지역·넓은 곳: ' + JSON.stringify(u));
  ok(u.s.join() === '다자이후,인천,아소,기야마초', "도시 이름은 '시·군' 없이: " + JSON.stringify(u.s));
  await page.goto(BASE + '?my=1'); await sleep(800);
  const r = await page.evaluate(async () => {
    const t0 = new Date('2026-02-26T09:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i <= 300; i++) tr.push([37.45 - i * 0.0078, 126.45 + i * 0.0088, t0 + i * 30e3, null, 0]);
    for (let i = 1; i <= 4; i++) tr.push([35.1 - i * 0.37, 129.1 + i * 0.3, t0 + 2.5 * 36e5 + i * 6e5, null, 0]);
    const tA = tr[tr.length - 1][2]; for (let i = 1; i <= 60; i++) tr.push([33.62 - i * 0.0017, 130.29 + i * 0.004, tA + i * 6e4, null, 1]);
    for (let i = 1; i <= 60; i++) tr.push([33.52 - i * 0.004, 130.53 + i * 0.016, tA + 3 * 36e5 + i * 6e4, null, 1]);
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), A = 'walk_pb525';
    set('track:' + A, tr); set('walkMode:' + A, 'travel'); set('trackName:' + A, '일본 아소군 여행');
    const C = {}; [[36.51, 127.15, '대한민국', '충청남도', '공주'], [37.45, 126.45, '대한민국', '', '인천'], [33.52, 130.53, '일본', '후쿠오카현', '다자이후'], [33.28, 131.5, '일본', '오이타현', '벳푸']].forEach(([la, ln, c, s0, n]) => { for (const dl of [0, 0.01]) C[__T.cityKey(la + 0, ln + dl)] = [c, s0, n]; C[__T.cityKey(la, ln)] = [c, s0, n]; });
    set('cityAt', C);
    const cv = document.createElement('canvas'), x = cv.getContext('2d'); let n = 0;
    const pic = async (w, h, hue) => { cv.width = w; cv.height = h; x.fillStyle = `hsl(${hue},60%,45%)`; x.fillRect(0, 0, w, h); x.fillStyle = '#4A90E2'; x.fillRect(0, 0, w, h * .35); x.fillStyle = '#fff'; x.fillRect((n * 7) % (w - 10), h * .5, 10, 10); n++; return [await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)), cv.toDataURL('image/jpeg', .8)]; };
    const spots = [[37.45, 126.45, -0.3], [36.51, 127.15, 1.0], [33.52, 130.53, 4.2], [33.52, 130.531, 4.5], [33.28, 131.5, 7.5], [33.28, 131.501, 8]];   // 1시간째 = 비행기 창밖 사진(판 -526 '서울에서 제주도.!!!')
    let k = 0; for (const [la, ln, hr] of spots) for (let j = 0; j < 5; j++) { const [b, th] = await pic(j % 2 ? 64 : 48, j % 2 ? 48 : 64, (k * 37) % 360);
      await __T.photoPut({ id: 'pb525_' + k, t: A, ts: t0 + hr * 36e5 + j * 6e4, lat: la, lng: ln + j * (hr === 1 ? 0.03 : 1e-5), blob: b, thumb: th }); k++; }
    __T.photoBook._last = null; await __T.photoBook(A);
    for (let q = 0; q < 60 && !(__T.photoBook._last && __T.photoBook._last.book.children.length); q++) await new Promise(z => setTimeout(z, 500));
    const bk = __T.photoBook._last.book, txt = q => [...bk.querySelectorAll(q)].map(e => e.textContent);
    bk.scrollLeft = bk.clientWidth; await new Promise(z => setTimeout(z, 3000));   // 하루짜리라 둘째 장이 날 첫 쪽 지도(판 -526)
    const lbl0 = txt('.pbw-bc').concat(txt('.pbw-cn')).concat(txt('.pbw-cl'));
    bk.scrollLeft = bk.clientWidth * 2; await new Promise(z => setTimeout(z, 1200));
    const mz = [...bk.querySelectorAll('.pbw-mini img.leaflet-tile')].map(i => +((/\/tile\/(\d+)\//.exec(i.src) || [])[1])).filter(Number.isFinite); window.__mz525 = mz;
    const hd = txt('.pbw-hdt b'), area = txt('.pbw-area'), big = txt('.pbw-big'), minis = bk.querySelectorAll('.pbw-mini').length, st = txt('.pbw-st2 b'), k3 = txt('.pbw-k3'), lbl = lbl0;
    // 쪽 위 도시 이름을 눌러 고치기
    const b0 = [...bk.querySelectorAll('.pbw-hdt b.pbw-ed')].find(e => /다자이후/.test(e.textContent)); b0.click(); await new Promise(z => setTimeout(z, 200));
    const sh = [...document.querySelectorAll('.sheet-bg')].pop(), zi = +getComputedStyle(sh).zIndex; sh.querySelector('input').value = '다자이후 텐만구'; sh.querySelector('.btn.primary').click(); await new Promise(z => setTimeout(z, 400));
    const hd2 = txt('.pbw-hdt b'), B = JSON.parse(localStorage.getItem('pbBook:' + A) || '{}');
    // 표지 제목을 눌러 고치기(추천 이름 + 기록 이름도)
    __T.photoBook._last.book.querySelector('.pbw-t.pbw-ed').click(); await new Promise(z => setTimeout(z, 200));
    const sh2 = [...document.querySelectorAll('.sheet-bg')].pop(), sug = [...sh2.querySelectorAll('.pbw-sug')].map(e => e.textContent); sh2.querySelector('.pbw-sug').click(); sh2.querySelector('.btn.primary').click(); await new Promise(z => setTimeout(z, 400));
    const tn = JSON.parse(localStorage.getItem('trackName:' + A)), B2 = JSON.parse(localStorage.getItem('pbBook:' + A) || '{}'), t2 = __T.photoBook._last.book.querySelector('.pbw-t').textContent;
    document.querySelectorAll('.pb-bg').forEach(e => e.remove());
    return { hd, area, big, minis, st, zi, hd2, fx: B.fx, sug, tn, bt: B2.title, t2, k3, lbl };
  });
  ok(r.area.some(a => /일본 · 큐슈/.test(a)), "표지 알약은 '일본 · 큐슈': " + JSON.stringify(r));
  ok(r.big.some(b => /다자이후 → 벳푸/.test(b)), "지도 장 제목은 도시 차례: " + JSON.stringify(r.big));
  ok(r.hd.some(h => h === '일본 후쿠오카 · 다자이후') && r.hd.some(h => h === '대한민국 · 인천') && r.minis >= 2, "사진 쪽 머리 = 작은 지도 + '일본 후쿠오카 · 다자이후'·'대한민국 · 인천'(판 -526): " + JSON.stringify(r.hd) + ' mini ' + r.minis);
  ok(r.st.some(v => /개 도시|벳푸|다자이후/.test(v)) || r.st.length >= 2, '마지막 장 큰 숫자: ' + JSON.stringify(r.st));
  ok(r.zi > 4300, '고치기 창이 포토북 위에 떠요: ' + r.zi);
  { const mz = await page.evaluate(() => window.__mz525 || []); ok(mz.length && Math.max(...mz) <= 6 && Math.min(...mz) >= 4, '해외 여행 작은 지도는 나라가 보이게(줌 4~6): ' + JSON.stringify(mz.slice(0, 6))); }
  { const S = await page.evaluate(() => { const t = 1.7e12, M = 6e4, L = [
      { id: 'walk1', ts: t, lat: 35, lng: 129 }, { id: 'walk2', ts: t + 12 * M, lat: 35.004, lng: 129 },
      { id: 'bus1', ts: t + 40 * M, lat: 35.1, lng: 129.1 }, { id: 'bus2', ts: t + 44 * M, lat: 35.13, lng: 129.12 },
      { id: 'one', ts: t + 300 * M, lat: 36, lng: 128 }, { id: 'memo', ts: t + 500 * M, lat: 37, lng: 127, mark: true },
      { id: 'gps', ts: t + 700 * M, lat: 37.5, lng: 127.5 },
      { id: 'gps2', ts: t + 800 * M, lat: 37.6, lng: 127.6 },   // GPS는 머문 동안 점이 거의 없음: 앞 790분·뒤 815분 점만
      { id: 'b1', ts: t + 900 * M, lat: 37.7, lng: 127.7 }, { id: 'b2', ts: t + 900 * M + 5e4, lat: 37.7001, lng: 127.7 },   // 한 곳에서 50초 사이 두 장
      { id: 'w1', ts: t + 1000 * M, lat: 37.8, lng: 127.8 }, { id: 'w2', ts: t + 1000 * M + 5e4, lat: 37.81, lng: 127.8 }];   // 창밖 50초 사이 1.1km
      const tr = [0, 1, 2, 3, 4, 5, 6].map(i => [37.5 + i * 1e-5, 127.5, t + (697 + i) * M, 30]).concat([[37.6001, 127.6, t + 790 * M, 30], [37.6002, 127.6, t + 815 * M, 30]]);
      const st = __T.phStayed(L, [tr]); return L.map(p => p.id + ':' + (st.has(p.id) ? 1 : 0)).join(','); });
    ok(S === 'walk1:1,walk2:1,bus1:0,bus2:0,one:0,memo:1,gps:1,gps2:1,b1:1,b2:1,w1:0,w2:0', '머문 것이 확인된 사진만 장소로(걷기·메모·GPS 머묾 ○, 차창 밖·혼자 한 장 ✕)(판 -526): ' + S); }
  ok(![...r.big, ...r.hd].some(x => /공주/.test(x)), '비행기 창밖 사진 자리(공주)는 도시 이름으로 안 써요(판 -526): ' + JSON.stringify([r.big, r.hd]));
  ok(r.k3.some(k => /일본/.test(k)), "지도 장 위 작은 글에 나라 이름(판 -526): " + JSON.stringify(r.k3));
  ok(r.lbl.length >= 1, '지도 위 나라·큰 도시·다녀온 도시 이름표(판 -526): ' + JSON.stringify(r.lbl));
  ok(r.hd2.some(h => /다자이후 텐만구/.test(h)) && r.fx && r.fx['c:다자이후'] === '다자이후 텐만구', '고친 도시 이름은 그 자리에 바로·포토북 기억(fx): ' + JSON.stringify([r.hd2, r.fx]));
  ok(r.sug.some(x => /일본 큐슈 여행/.test(x)) && r.tn === '일본 큐슈 여행' && r.bt === '일본 큐슈 여행' && r.t2 === '일본 큐슈 여행', '표지 제목 추천 · 누르면 기록 이름도: ' + JSON.stringify(r));
  noErr(page, '포토북 새 디자인');
});

// ─── 판 -526 (사용자 제주 포토북 '제주여행인데. 나라이름 붙에야되나?'): 국내 여행엔 '대한민국'을 안 붙이고 지역 이름만 ───
await test("국내 여행 포토북엔 '대한민국' 없이 지역 이름 (판 -526)", async page => {
  await page.goto(BASE); await page.waitForFunction(() => window.__T && window.__T.photoBook, null, { timeout: 30000 });
  const r = await page.evaluate(async () => {
    const t0 = new Date('2026-03-10T09:00:00+09:00').getTime(), tr = [];
    for (let i = 0; i <= 120; i++) tr.push([33.25 + i * 0.0021, 126.56 - i * 0.00025, t0 + i * 18e4, 20, 0]);
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), A = 'walk_pbdom';
    set('track:' + A, tr); set('walkMode:' + A, 'travel'); set('trackName:' + A, '제주 여행');
    const C = {}; [[33.25, 126.56, '대한민국', '제주특별자치도', '서귀포'], [33.5, 126.53, '대한민국', '제주특별자치도', '제주']].forEach(([la, ln, c, s0, n]) => { for (const dl of [0, 0.01]) C[__T.cityKey(la, ln + dl)] = [c, s0, n]; });
    set('cityAt', C);
    const cv = document.createElement('canvas'), x = cv.getContext('2d'); let k = 0;
    for (const [la, ln, hr] of [[37.558, 126.79, -1.5], [33.25, 126.56, 0.5], [33.5, 126.53, 5.5]]) for (let j = 0; j < 4; j++)   /* 김포공항 사진(머묾) + 제주 — 서울→제주 비행기 여행(점검자) */ { cv.width = 48; cv.height = 64; x.fillStyle = `hsl(${k * 40},60%,45%)`; x.fillRect(0, 0, 48, 64);
      const b = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); await __T.photoPut({ id: 'pbdom_' + k, t: A, ts: t0 + hr * 36e5 + j * 24e4, lat: la, lng: ln + j * 1e-5, blob: b, thumb: cv.toDataURL('image/jpeg', .7) }); k++; }
    __T.photoBook._last = null; await __T.photoBook(A);
    for (let q = 0; q < 60 && !(__T.photoBook._last && __T.photoBook._last.book.children.length); q++) await new Promise(z => setTimeout(z, 500));
    const bk = __T.photoBook._last.book; let all = '';
    for (let i = 0; i < Math.min(6, bk.children.length); i++) { bk.scrollLeft = bk.clientWidth * i; await new Promise(z => setTimeout(z, 900)); all += ' | ' + bk.textContent; }
    const hd = [...bk.querySelectorAll('.pbw-hdt b')].map(e => e.textContent), k3 = [...bk.querySelectorAll('.pbw-k3')].map(e => e.textContent), area = [...bk.querySelectorAll('.pbw-area')].map(e => e.textContent);
    const mz = [...bk.querySelectorAll('.pbw-mini img.leaflet-tile')].map(i => +((/\/tile\/(\d+)\//.exec(i.src) || [])[1])).filter(Number.isFinite);
    __T.photoBook._last.close && __T.photoBook._last.close(); return { kr: /대한민국/.test(all), hd, k3, area, mz };
  });
  ok(!r.kr, "국내 여행 포토북 어디에도 '대한민국'이 없어요: " + JSON.stringify(r));
  ok(r.hd.some(h => h === '제주 · 서귀포') && r.hd.some(h => h === '제주'), "사진 쪽 머리 '제주 · 서귀포': " + JSON.stringify(r.hd));
  ok(r.mz.length && Math.min(...r.mz) >= 7, "작은 지도는 제주도가 꽉 차게(줌 7 넘게, 예전엔 4.5 나라 크기): " + JSON.stringify(r.mz.slice(0, 6)));
  noErr(page, '국내 여행 포토북');
});

await test('말로 묻기 · 중계가 없으면 마이크 없음 · 답하고 화면 열기 · 한도는 안 됐어요 창 (판 -490)', async page => {
  let calls = [], mode = 'tool';
  await page.route(u => u.href.startsWith('https://ai.test/'), async route => { const b = JSON.parse(route.request().postData() || '{}'); calls.push(b);
    if (mode === 'limit') return route.fulfill({ status: 429, body: '{"error":"limit"}', contentType: 'application/json', headers: { 'x-left': '0', 'access-control-allow-origin': '*' } });
    const content = mode === 'tool' ? [{ type: 'text', text: '큐슈 여행을 열게요' }, { type: 'tool_use', id: 't1', name: 'open_record', input: { no: 1 } }] : [{ type: 'text', text: '세 번 걸었어요' }];
    return route.fulfill({ status: 200, body: JSON.stringify({ content, usage: { input_tokens: 10, output_tokens: 5 } }), contentType: 'application/json', headers: { 'x-left': '29', 'access-control-allow-origin': '*', 'access-control-expose-headers': 'x-left' } }); });
  await seed(page); await page.goto(BASE); await sleep(1200);
  const off = await page.evaluate(() => ({ ready: __T.askReady(), mic: !!document.querySelector('[aria-label="말로 묻기"]') }));
  ok(!off.ready && !off.mic, '중계 주소가 없으면 마이크가 안 보여야 해요: ' + JSON.stringify(off));
  const t0 = await page.evaluate(() => { __T.askCfg('https://ai.test'); __T.askOpen(); return true; });
  await page.waitForSelector('.ask-log'); mode = 'say';
  await page.fill('input[aria-label="물어볼 말"]', '올해 몇 번 걸었어?'); await page.press('input[aria-label="물어볼 말"]', 'Enter');
  await page.waitForFunction(() => [...document.querySelectorAll('.ask-b.ai')].some(b => /세 번/.test(b.textContent)), null, { timeout: 8000 });
  if (process.env.SHOT) { await sleep(400); await page.screenshot({ path: process.env.SHOT }); }
  const c1 = calls[calls.length - 1];
  ok(c1 && /기록 목록/.test(c1.system) && c1.d && c1.tools.length === 4 && !/"track|lat/.test(JSON.stringify(c1)), '보내는 것: 기록 목록 글·기기 번호·도구 넷, 길·위치는 안 보냄: ' + JSON.stringify(c1 || {}).slice(0, 300));
  mode = 'limit'; await page.fill('input[aria-label="물어볼 말"]', '하나 더'); await page.press('input[aria-label="물어볼 말"]', 'Enter');
  await page.waitForFunction(() => /안 됐어요/.test(document.body.innerText) && /횟수/.test(document.body.innerText), null, { timeout: 8000 });
  ok(true, '한도 넘으면 안 됐어요 창');
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(b => b.remove()));
  mode = 'tool'; await page.evaluate(() => __T.askOpen()); await page.waitForSelector('input[aria-label="물어볼 말"]');
  await page.fill('input[aria-label="물어볼 말"]', '그 여행 보여 줘'); await page.press('input[aria-label="물어볼 말"]', 'Enter');
  await page.waitForURL(/my=1&t=/, { timeout: 8000 });
  ok(/my=1&t=/.test(page.url()), '도구로 기록 화면을 열어야 해요: ' + page.url());
});

// ─── 판 -521: 같은 사람 묶기(유진·jin) · 묶음 풀기 ───
await test('일행 권한 · 같은 사람 묶기와 풀기', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  await page.evaluate(() => { const t = Date.now();
    localStorage.setItem('tripMe', '"ownr"'); localStorage.setItem('nick', '"민석"');
    __T.planSave({ id: 'pmrg1', name: '부산', start: '2026-12-20', nd: 2, room: { code: 'tpermmerge00001', mk: 'x' }, shOn: 1,
      mem: [{ id: 'm1', n: '민석' }, { id: 'm2', n: '민준', fl: 'KE1' }, { id: 'm3', n: 'jun', from: '서울' }], it: [], at: t, u: t });
    localStorage.setItem('tripPermC:tpermmerge00001', JSON.stringify({ own: { by: 'ownr', nm: '민석' }, perm: { by: 'ownr', m: { u1: { r: 1, w: 1, ai: 0 }, u2: { r: 1, w: 0, ai: 0 } }, def: { r: 1, w: 1, ai: 0 } },
      tk: [{ by: 'u1', nm: '민준', t: t - 3600e3 }, { by: 'u2', nm: 'jun', t: t - 60e3 }, { by: 'u3', nm: '아빠폰', t: t - 30e3 }] })); });
  page.errs = [];
  await page.evaluate(() => __T.permSheet(__T.planAll().find(x => x.id === 'pmrg1'), () => {})); await sleep(700);
  const n0 = await page.$$eval('.pm-tb tbody tr', trs => trs.length);
  await page.click('.pm-tb tr:has-text("jun") .pm-tnb'); await sleep(400);
  await page.click('button:has-text("jun = 민준")'); await sleep(600);
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(b => { if (/안 됐어요/.test(b.innerText)) b.remove(); }));
  const rows = await page.$$eval('.pm-tb tbody tr', trs => trs.map(tr => tr.innerText.replace(/\s+/g, ' ')));
  ok(rows.length === n0 - 1, '묶으면 한 줄이 줄어야 해요 ' + JSON.stringify(rows));
  ok(rows.some(r => /민준/.test(r) && /기기 2대/.test(r) && /묶음/.test(r)), "'민준 · 기기 2대 · 묶음' 줄이 없어요 " + JSON.stringify(rows));
  let mem = await page.evaluate(() => __T.planAll().find(x => x.id === 'pmrg1').mem);
  ok(!mem.some(m => m.n === 'jun') && mem.find(m => m.n === '민준').from === '서울', "함께 가는 사람에서 jun이 민준으로 합쳐져야 해요(빈칸 채움) " + JSON.stringify(mem));
  // 주인 다른 기기도 주인과 묶기
  await page.click('.pm-tb tr:has-text("아빠폰") .pm-tnb'); await sleep(400);
  await page.click('button:has-text("(주인)")'); await sleep(600);
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(b => { if (/안 됐어요/.test(b.innerText)) b.remove(); }));
  ok(/주인 · 기기 2대/.test(await page.innerText('.pm-tb tr.own')), '주인 줄이 기기 2대가 돼야 해요');
  ok(!(await page.$('.pm-tb tr:has-text("아빠폰")')), '아빠폰 줄은 주인 줄로 들어가야 해요');
  // 묶음 풀기
  await page.click('.pm-tb tr:has-text("민준") .pm-tnb'); await sleep(400);
  await page.click('button:has-text("묶음 풀기")'); await sleep(600);
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(b => { if (/안 됐어요/.test(b.innerText)) b.remove(); }));
  ok(await page.$('.pm-tb tr:has-text("jun")'), '묶음을 풀면 jun 줄이 다시 나와야 해요');
  mem = await page.evaluate(() => __T.planAll().find(x => x.id === 'pmrg1').mem);
  ok(mem.some(m => m.n === 'jun'), '묶음을 풀면 함께 가는 사람에 jun이 돌아와야 해요');
  noErr(page, '같은 사람 묶기');
});

await test('여행 계획 · 여행 정보·장소 창에 갔다 돌아오면 보던 날·자리 그대로 (판 -522)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(800);
  await page.evaluate(() => { const t = Date.now(), it = []; for (let d = 0; d < 3; d++) for (let k = 0; k < 9; k++) it.push({ id: 'i' + d + k, d, t: (9 + k) + ':00', n: '곳 ' + (d + 1) + '-' + (k + 1), k: 'food', lat: 34.68 + k * 0.01, lng: 135.5 + d * 0.01 });
    __T.planSave({ id: 'pscr1', name: '오사카', start: '2026-03-11', nd: 3, it, at: t, u: t }); });
  await page.goto(BASE + '?plan=1&p=pscr1'); await sleep(2200);
  const tab = await page.evaluate(() => { const b = [...document.querySelectorAll('.pn-days button')]; b[1] && b[1].click(); return b.length; });
  if (tab < 2) throw new Error('날 탭이 없음');
  await sleep(500);
  const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const Y = Math.min(900, H - 10); if (Y < 300) throw new Error('일정이 짧음 ' + H);
  await page.evaluate(y => window.scrollTo(0, y), Y); await sleep(600);
  const seen = () => page.evaluate(() => [...document.querySelectorAll('.tv-n')].filter(b => { const r = b.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }).map(b => b.textContent).join('|'));   // 지금 보이는 곳 이름(위쪽 글이 늦게 늘면 브라우저가 스크롤을 같이 밀어 같은 곳이 보임)
  const S0 = await seen(); if (!S0) throw new Error('보이는 곳 없음');
  // ① 휴대폰 뒤로 가기
  await page.evaluate(() => { location.href = './?plan=1&p=pscr1&info=1'; }); await sleep(1500);
  await page.goBack(); await sleep(2500);
  let r = await page.evaluate(() => ({ y: scrollY, on: [...document.querySelectorAll('.pn-days button')].findIndex(b => b.classList.contains('on')) }));
  r.s = await seen(); if (r.s !== S0 || r.y < 300 || r.on !== 1) throw new Error('뒤로 가기 후 ' + JSON.stringify(r) + ' 기대 ' + S0);
  // ② 여행 정보 화면 맨 위 ‹ (앞 화면이 계획이면 뒤로 가기처럼)
  await page.evaluate(() => { location.href = './?plan=1&p=pscr1&info=1'; }); await sleep(1500);
  const n0 = await page.evaluate(() => history.length);
  await page.click('.tv-topbar a.n-ib'); await sleep(2500);
  r = await page.evaluate(() => ({ y: scrollY, u: location.search, n: history.length })); r.s = await seen();
  r.S0 = S0; r.n0 = n0;
  if (r.s !== S0 || r.u !== '?plan=1&p=pscr1' || r.n !== n0) throw new Error('‹ 후 ' + JSON.stringify(r));
  // ③ 장소 창을 열어 둔 채 휴대폰이 창을 다시 열면(새로 고침) 그 창도 다시
  await page.evaluate(() => { const b = [...document.querySelectorAll('.tv-n')].find(x => /곳 2-4/.test(x.textContent)); b.click(); }); await sleep(900);
  await page.reload(); await sleep(3000);
  r = await page.evaluate(() => ({ y: scrollY, sh: (document.querySelector('.sheet-bg .sheet') || {}).textContent || '' }));
  if (r.y < 300 || !/곳 2-4/.test(r.sh)) throw new Error('새로 고침 후 ' + r.y + ' / ' + r.sh.slice(0, 40));
  // ④ 처음 여는 건 맨 위부터(다른 화면에서 새로 들어옴)
  await page.goto(BASE + '?my=1'); await sleep(800);
  await page.evaluate(() => { location.href = './?plan=1&p=pscr1'; }); await sleep(2500);
  r = await page.evaluate(() => ({ y: scrollY, sh: !!document.querySelector('.sheet-bg') }));
  if (r.y > 5 || r.sh) throw new Error('처음 열기인데 ' + JSON.stringify(r));
  noErr(page, '계획 돌아오기');
});

// ─── 판 -537: AI에게 묻기 창은 대화가 주인 (사용자 'MPD 챗봇기능 불편하다. 화면이 복잡해서') · 일본 계획엔 비짓재팬웹 ───
await test('AI 묻기 창 단순 · 비짓재팬웹', async page => {
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const r = await page.evaluate(async () => {
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    __T.ls.set('claudeKey', 'sk-test');
    const p = { id: 'pl_ai1', name: '오사카 3일', start: '2026-12-11', nd: 3, it: [{ id: 'i1', d: 0, t: '10:00', n: '오사카성', k: 'spot', lat: 34.687, lng: 135.526 }] };
    __T.planSave(p);
    __T.ls.set('planMake:pl_ai1', [{ r: 'u', x: '3일차 짜 줘', t: 1 }, { r: 'a', x: '이렇게 해 보세요', items: [], ch: [], t: 2 }, { r: 'u', x: '공항 얼마나 걸려?', t: 3 }, { r: 'a', x: '40분쯤이에요', t: 4 }]);
    __T.planMakeSheet(p); await new Promise(r => setTimeout(r, 400));
    const sh = document.querySelector('.sheet-bg:last-child .sheet'), txt = sh.innerText;
    const list = [...sh.children].find(c => c.scrollHeight && /40분쯤/.test(c.textContent) && c.children.length >= 4);
    const chips = [...sh.querySelectorAll('button')].filter(b => /맛집 추천/.test(b.textContent)).some(b => b.offsetParent);
    const o = { lim: !!sh.querySelector('.ai-lim'), shl: !!sh.querySelector('.ai-sh'), sw: /길 안내로/.test(txt), sends: /예약번호는 안 보내요/.test(txt), chips, ratio: list ? list.getBoundingClientRect().height / sh.getBoundingClientRect().height : 0, ai: (txt.match(/AI 추천 · 일반 지식/g) || []).length };
    sh.querySelector('[aria-label="더보기"]').click(); await new Promise(r => setTimeout(r, 300));
    const m = document.querySelector('.sheet-bg:last-child').innerText; o.menu = ['길 안내로 바꾸기', '대화 지우기', 'AI가 못 하는 것', '예약번호는 안 보내요'].every(w => m.includes(w));
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    __T.ls.set('planMake:pl_ai1', []); __T.planMakeSheet(p); await new Promise(r => setTimeout(r, 300));
    o.chips0 = [...document.querySelectorAll('.sheet-bg:last-child button')].filter(b => /맛집 추천/.test(b.textContent)).some(b => b.offsetParent);
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    __T.ls.set('planGuide:pl_ai1', [{ r: 'u', x: '어디야?', t: 1 }, { r: 'a', x: '오사카성 앞', t: 2 }]); __T.planGuideSheet(p); await new Promise(r => setTimeout(r, 300));
    const g = document.querySelector('.sheet-bg:last-child .sheet'); o.g = { lim: !!g.querySelector('.ai-lim'), more: !!g.querySelector('[aria-label="더보기"]'), sw: /일정 짜기로/.test(g.innerText), chips: [...g.querySelectorAll('button')].some(b => /근처 화장실/.test(b.textContent) && b.offsetParent) };
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    const ids = q => __T.planPrepList(q, null).S.flatMap(S => S.it || []).map(x => x.id);
    o.jp = ids(p).includes('vjw');
    o.cn = ids({ id: 'pl_ai2', name: '장가계', start: '2026-12-11', nd: 3, it: [{ id: 'c1', d: 0, n: '천문산', k: 'spot', lat: 29.05, lng: 110.48 }] }).includes('vjw');
    return o;
  });
  ok(!r.lim && !r.shl && !r.sw && !r.sends, '창 위·아래에 고정 안내가 남아 있어요 ' + JSON.stringify(r));
  ok(!r.chips, '대화가 있는데 추천 단추 줄이 보여요');
  ok(r.chips0, '빈 대화에 추천 단추 줄이 안 보여요');
  ok(r.ratio > 0.55, '대화 칸이 창의 절반이 안 돼요 ' + r.ratio);
  ok(r.ai === 0, '고를 곳 없는 답에도 AI 추천 글이 붙어요');
  ok(r.menu, '⋯ 안에 바꾸기·대화 지우기·한계·보내는 정보가 없어요');
  ok(!r.g.lim && r.g.more && !r.g.sw && r.g.chips, '길 안내 창: 예전 모양이거나 걸으며 누를 단추가 숨었어요 ' + JSON.stringify(r.g));
  ok(r.jp && !r.cn, '비짓재팬웹: 일본 ' + r.jp + ' · 중국 ' + r.cn);
  noErr(page, 'AI 묻기 창');
});

// ─── 판 -538: 계획 장소를 구글 내 지도용 KML로 (사용자 '구글맵에서 표시해두는 기능' → '1번 해봐') ───
await test('계획 장소 KML', async page => {
  await page.goto(BASE + '?my=1'); await sleep(1500);
  const r = await page.evaluate(async () => {
    const p = { id: 'pl_kml', name: '오사카 & 교토', start: '2026-12-11', nd: 2, it: [
      { id: 'm0', d: 0, n: '공항에서 이동', k: 'move' },
      { id: 'a', d: 0, t: '10:00', n: '오사카성', m: '메모\f줄', k: 'spot', lat: 34.687, lng: 135.526 },
      { id: 'b', d: 0, n: '이동', k: 'move' },
      { id: 'c', d: 1, n: '위치 없음 카페', k: 'cafe' },
      { id: 'e', d: 1, t: '12:00', n: '<도톤보리>', k: 'food', lat: 34.6687, lng: 135.5013, ap: 1 }],
      wish: [{ id: 'w_x', n: '우메다 스카이', lat: 34.705, lng: 135.49, u: 1 }] };
    const K = __T.planKml(p), doc = new DOMParser().parseFromString(K.kml, 'application/xml');
    const o = { n: K.n, w: K.w, err: !!doc.querySelector('parsererror'), pm: doc.querySelectorAll('Placemark').length, names: [...doc.querySelectorAll('Placemark > name')].map(x => x.textContent), approx: /위치는 대략/.test(K.kml) };
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    __T.planKmlSheet(p); await new Promise(r => setTimeout(r, 200));
    o.sheet = /일정 2곳과 가볼 곳 1곳/.test(document.querySelector('.sheet-bg:last-child').innerText);
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    __T.planKmlSheet({ id: 'pl_k0', name: '빈', nd: 1, it: [{ id: 'z', d: 0, n: '어딘가' }] }); await new Promise(r => setTimeout(r, 200));
    o.fail = /넣을 장소가 없어요/.test(document.body.innerText);
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    return o;
  });
  ok(!r.err && r.n === 2 && r.w === 1 && r.pm === 3, 'KML 장소 수가 이상해요 ' + JSON.stringify(r));
  ok(r.names[0] === '1일차 1. 오사카성' && r.names[1] === '2일차 2. <도톤보리>', '핀 이름: ' + r.names.join(' / '));
  ok(r.approx && r.sheet && r.fail, '안내·대략 위치·빈 계획 창 ' + JSON.stringify(r));
  noErr(page, '계획 KML');
});

// ─── 판 -540 공개 전 점검 ───
// ① 앱(안드로이드)은 처음 위치를 쓰기 전에 무엇에 쓰는지 먼저 보이고, '위치 켜기'를 눌러야 위치를 받음 · '나중에'면 안 받음 · 예전부터 쓰던 휴대폰은 묻지 않음
await test('앱 첫 실행: 위치 안내를 먼저 · 누른 뒤에만 위치 (판 -540)', async page => {
  await page.addInitScript(() => { window.MD_NATIVE = true; window.MD_APP = { mode: '', name: 'MPD', noti: '다닌 길' }; window.__geo = 0;
    navigator.geolocation.watchPosition = () => { window.__geo++; return 77; }; navigator.geolocation.getCurrentPosition = () => { window.__geo++; }; navigator.geolocation.clearWatch = () => {}; });
  await page.goto(BASE); await sleep(3500);
  const a = await page.evaluate(() => ({ sheet: !!document.querySelector('.loc-intro'), geo: window.__geo, txt: (document.querySelector('.loc-intro') || {}).innerText || '' }));
  ok(a.sheet && a.geo === 0 && /위치 켜기/.test(a.txt) && /개인정보 처리방침/.test(a.txt), '권한 전에 안내가 먼저 떠야 하고 위치는 아직 안 받아야 해요: ' + JSON.stringify(a));
  const b = await page.evaluate(async () => { [...document.querySelectorAll('.loc-intro button')].find(x => x.textContent === '나중에').click(); await new Promise(z => setTimeout(z, 300));
    return { geo: window.__geo, ok: __T.locOk(), sheet: !!document.querySelector('.loc-intro') }; });
  ok(b.geo === 0 && !b.ok && !b.sheet, "'나중에'면 위치를 받지 않아야 해요: " + JSON.stringify(b));
  await page.goto(BASE + '?walk=1&mode=trek'); await sleep(2500);   // 기록 화면은 사람이 골라 왔으니 다시 물어요
  const c = await page.evaluate(async () => { const s = document.querySelector('.loc-intro'); if (!s) return { sheet: false };
    [...s.querySelectorAll('button')].find(x => x.textContent === '위치 켜기').click(); await new Promise(z => setTimeout(z, 300)); return { sheet: true, geo: window.__geo, ok: __T.locOk() }; });
  ok(c.sheet && c.geo > 0 && c.ok, "기록 화면에선 다시 묻고, '위치 켜기'를 누르면 위치를 받아야 해요: " + JSON.stringify(c));
});
await test('앱: 위치 안내를 ✕로 닫아도 기다리던 요청이 멈춰 있지 않음 (판 -540)', async page => {
  await page.addInitScript(() => { window.MD_NATIVE = true; window.MD_APP = { mode: '', name: 'MPD', noti: '다닌 길' }; window.__geo = 0;
    navigator.geolocation.watchPosition = () => { window.__geo++; return 77; }; navigator.geolocation.getCurrentPosition = () => { window.__geo++; }; navigator.geolocation.clearWatch = () => {}; });
  await page.goto(BASE); await sleep(3500);
  const r = await page.evaluate(async () => { const x = document.querySelector('.loc-intro .sh-x, .loc-intro [aria-label="닫기"]'); if (!x) return { x: false }; x.click(); await new Promise(z => setTimeout(z, 300));
    let err = 0; navigator.geolocation.getCurrentPosition(() => {}, () => { err = 1; }); await new Promise(z => setTimeout(z, 100));
    return { x: true, sheet: !!document.querySelector('.loc-intro'), err, geo: window.__geo }; });
  ok(r.x && !r.sheet && r.err === 1 && r.geo === 0, '✕로 닫으면 나중에와 같아야 해요(다시 띄우지 않고 위치 안 받음): ' + JSON.stringify(r));
});
await test('앱: 예전부터 쓰던 휴대폰은 위치 안내 없이 그대로 (판 -540)', async page => {
  await page.addInitScript(() => { window.MD_NATIVE = true; window.MD_APP = { mode: '', name: 'MPD', noti: '다닌 길' }; window.__geo = 0;
    if (!localStorage.getItem('locMig')) localStorage.setItem('lastMode', JSON.stringify('trek'));
    navigator.geolocation.watchPosition = () => { window.__geo++; return 77; }; navigator.geolocation.getCurrentPosition = () => { window.__geo++; }; navigator.geolocation.clearWatch = () => {}; });
  await page.goto(BASE); await sleep(3500);
  const a = await page.evaluate(() => ({ sheet: !!document.querySelector('.loc-intro'), geo: window.__geo, ok: __T.locOk() }));
  ok(!a.sheet && a.ok && a.geo > 0, '예전부터 쓰던 휴대폰엔 안내 없이 위치를 받아야 해요: ' + JSON.stringify(a));
});
// ② 로그인 모음에 동영상도: 올리기(창고+목록) → 다른 휴대폰은 주소로 받음 → 지우면 창고·목록에서도 → 계정 지우기는 클라우드를 다 비우고 계정도
await test('맞추기: 동영상도 클라우드에 · 다른 휴대폰은 주소로 · 지우면 창고에서도 · 계정 지우기 (판 -540)', async page => {
  const store = new Map(), vst = new Map(), cnt = { up: 0, del: 0, acct: 0 }, FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/', ST = 'https://firebasestorage.googleapis.com/v0/b/map-photo-diary.firebasestorage.app/o';
  await page.route(u => u.href.startsWith(FS), async route => { const req = route.request(), u = req.url(), path = decodeURIComponent(u.slice(FS.length).split('?')[0]);
    const J = (o, st) => route.fulfill({ status: st || 200, body: JSON.stringify(o), contentType: 'application/json' });
    if (req.method() === 'PATCH') { const f = JSON.parse(req.postData() || '{}').fields || {}; store.set(path, f.d ? f.d.stringValue : ''); return J({}); }
    if (req.method() === 'DELETE') { store.delete(path); return J({}); }
    if (/^users\/[^/]+\/[^/]+$/.test(path)) return J({ documents: [...store.keys()].filter(k => k.startsWith(path + '/') && k.split('/').length === path.split('/').length + 1).map(k => ({ name: FS + k, fields: { d: { stringValue: store.get(k) }, t: { integerValue: '1' } } })) });
    if (!store.has(path)) return J({}, 404);
    return J({ fields: { d: { stringValue: store.get(path) } } }); });
  await page.route(u => u.href.startsWith(ST), async route => { const req = route.request(), u = new URL(req.url());
    if (req.method() === 'POST') { cnt.up++; vst.set(u.searchParams.get('name'), 1); return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); }
    if (req.method() === 'DELETE') { cnt.del++; vst.delete(decodeURIComponent(u.pathname.split('/o/')[1])); return route.fulfill({ status: 204, body: '' }); }
    return route.fulfill({ status: 404, body: '' }); });
  await page.route(u => u.href.includes('identitytoolkit.googleapis.com/v1/accounts:delete'), route => { cnt.acct++; return route.fulfill({ status: 200, body: '{}', contentType: 'application/json' }); });
  await page.addInitScript(() => { window.__mdAuthStub = { onChange: f => setTimeout(() => f({ uid: 'u1', getIdToken: async () => 'tok', providerData: [], displayName: '시험' }), 0), signIn: async () => {}, signOut: async () => {} }; });
  const t = await seed(page); await sleep(4000); await page.mouse.click(5, 5); await sleep(300);
  const r = await page.evaluate(async t => {
    const vb = new Blob([new Uint8Array(3000)], { type: 'video/mp4' });
    await __T.photoPut({ id: 'vd_cl1', t, ts: Date.now(), lat: 37.4, lng: 127.29, v: 1, dur: 4, blob: vb, thumb: 'data:image/jpeg;base64,AA' });
    await __T.cloudSync(true); await new Promise(z => setTimeout(z, 300));
    const up = JSON.parse(localStorage.getItem('cloudVid') || '{}');
    // 다른 휴대폰: 이 기기에서 동영상 파일이 없어짐(지운 표시 없이) + 이 기기 올린 표시도 없음
    const db = await new Promise(res => { const q = indexedDB.open('baldojang', 1); q.onsuccess = () => res(q.result); });
    await new Promise(res => { const tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').delete('vd_cl1'); tx.oncomplete = res; });
    localStorage.setItem('cloudVid', '{}'); localStorage.setItem('cloudAt', '0');
    await __T.cloudSync(true); await new Promise(z => setTimeout(z, 300));
    const got = (await __T.photoList(t)).find(p => p.id === 'vd_cl1');
    const bk = await __T.backupWrite();   // 파일 없는 동영상은 백업에서 오류 없이 빠짐
    return { up, got: got ? { vs: got._vs, blob: !!got.blob, v: got.v, th: got.thumb } : null, last: JSON.parse(localStorage.getItem('cloudLast')), bk: bk && bk.put };
  }, t);
  ok(cnt.up === 1 && /^u\/u1\/v\//.test(r.up.vd_cl1 || '') && [...store.keys()].some(k => k.endsWith('/vid/vd_cl1')) && [...store.keys()].some(k => k.endsWith('/x/vidx')), '동영상이 창고·목록에 올라가야 해요: ' + JSON.stringify({ cnt, r, keys: [...store.keys()] }));
  ok(r.got && /^u\/u1\/v\//.test(r.got.vs) && !r.got.blob && r.got.v === 1 && r.got.th, '다른 휴대폰은 파일 없이 창고 주소로 받아야 해요: ' + JSON.stringify(r));
  ok(r.last && r.last.vd === 1, '맞추기 결과에 동영상 수: ' + JSON.stringify(r.last));
  // 점검자 1번: 기록이 지워졌다(합치기로 옮김 등)는 것만으로 창고 파일을 지우지 않음 — 지운 동영상(묘비)일 때만
  const g = await page.evaluate(async t => { const G = JSON.parse(localStorage.getItem('recGone') || '{}'); G[t] = Date.now(); localStorage.setItem('recGone', JSON.stringify(G));
    localStorage.setItem('cloudAt', '0'); await __T.cloudSync(true); await new Promise(z => setTimeout(z, 300));
    const out = { gone: JSON.parse(localStorage.getItem('phGone') || '{}').vd_cl1 ? 1 : 0 };
    delete G[t]; localStorage.setItem('recGone', JSON.stringify(G)); return out; }, t);
  ok(cnt.del === 0 && [...store.keys()].some(k => k.endsWith('/vid/vd_cl1')) && !g.gone, '기록만 지워졌을 땐 클라우드 동영상을 지우면 안 돼요: ' + JSON.stringify({ cnt, g }));
  await page.evaluate(async t => { await __T.photoPut({ id: 'vd_cl1', t, ts: Date.now(), v: 1, _vs: 'u/u1/v/x', thumb: '' }); await __T.photoDel('vd_cl1'); localStorage.setItem('cloudAt', '0'); await __T.cloudSync(true); await new Promise(z => setTimeout(z, 300)); }, t);
  ok(cnt.del === 1 && !vst.size && ![...store.keys()].some(k => k.endsWith('/vid/vd_cl1')), '지운 동영상은 창고·목록에서도 지워져야 해요: ' + JSON.stringify({ cnt, vst: [...vst.keys()] }));
  const d = await page.evaluate(async () => { await __T.acctDel(); return { last: localStorage.getItem('cloudLast'), on: localStorage.getItem('cloudOn') }; });
  ok(cnt.acct === 1 && ![...store.keys()].some(k => k.startsWith('users/u1/')), '계정 지우기는 클라우드를 다 비우고 계정도 지워야 해요: ' + JSON.stringify({ cnt, keys: [...store.keys()], d }));
  noErr(page, '동영상 맞추기');
});
await test('계정 지우기: 계정 단계가 막혀도 로그아웃해서 지운 자료가 다시 올라가지 않음 (판 -540)', async page => {
  const FS = 'https://firestore.googleapis.com/v1/projects/map-photo-diary/databases/(default)/documents/'; let puts = 0;
  await page.route(u => u.href.startsWith(FS), route => { if (route.request().method() === 'PATCH') puts++; return route.fulfill({ status: route.request().method() === 'GET' && !/\/(recs|ph|vid|x)(\?|$)/.test(route.request().url()) ? 404 : 200, body: '{}', contentType: 'application/json' }); });
  await page.route(u => u.href.includes('accounts:delete'), route => route.fulfill({ status: 400, body: JSON.stringify({ error: { message: 'CREDENTIAL_TOO_OLD_LOGIN_AGAIN' } }), contentType: 'application/json' }));
  await page.addInitScript(() => { window.__mdAuthStub = { onChange: f => setTimeout(() => f({ uid: 'u1', getIdToken: async () => 'tok', providerData: [], displayName: '시험' }), 0), signIn: async () => {}, signOut: async () => {} }; });
  await seed(page); await sleep(4000); await page.mouse.click(5, 5);
  const r = await page.evaluate(async () => { let err = ''; try { await __T.acctDel(); } catch (e) { err = String(e.message); }
    const p0 = 0; await __T.cloudSync(true); return { err, on: localStorage.getItem('cloudOn') }; });
  const p1 = puts; await sleep(500);
  ok(/CREDENTIAL_TOO_OLD/.test(r.err) && r.on === 'false' && puts === p1, '계정 지우기가 막히면 오류를 알리고 로그아웃해야 해요: ' + JSON.stringify({ r, puts }));
});
// ③ 처리방침: 앱이 실제로 쓰는 바깥 곳이 다 적혀 있고, 계정 지우기 웹 주소가 있음
await test('개인정보 처리방침이 실제와 맞음 (판 -540)', async page => {
  await page.goto(BASE + 'privacy.html');
  const t = await page.evaluate(() => document.body.innerText);
  for (const w of ['Google 지도', '카카오톡 공유', '가족 앨범', 'Claude 열쇠', '사진첩 훑기', '파일 창고', '계정과 클라우드 자료 지우기', 'acct=del', 'Google Maps Platform', 'Delete your account', '대중교통 길찾기', 'transit directions', '추천 목록 가져오기', 'importing a recommended list']) ok(t.includes(w), '처리방침에 빠짐: ' + w);
  ok(!/파크골프|Park Golf/.test(t), '없어진 파크골프 앱이 아직 적혀 있어요');
});

// ─── 판 -546: 가는 방법을 안 정한 먼 구간 = 대중교통과 견줘 추천 · 실제 노선 모양 ───
const OSM546 = () => ({ elements: [{ type: 'relation', id: 9, tags: { type: 'route', route: 'subway', 'name:ko': '오사카고속전기궤도 미도스지선 (에사카 => 나카모즈)', colour: 'E5171F' }, members: [
  { type: 'node', ref: 1, role: 'stop', lat: 34.6850, lon: 135.5240 }, { type: 'node', ref: 11, role: 'platform', lat: 34.6851, lon: 135.5241 },
  { type: 'node', ref: 2, role: 'stop', lat: 34.6770, lon: 135.5130 }, { type: 'node', ref: 3, role: 'stop', lat: 34.6700, lon: 135.5030 },
  { type: 'way', ref: 5, role: '', geometry: [{ lat: 34.6850, lon: 135.5240 }, { lat: 34.6810, lon: 135.5190 }, { lat: 34.6770, lon: 135.5130 }] },
  { type: 'way', ref: 6, role: '', geometry: [{ lat: 34.6770, lon: 135.5130 }, { lat: 34.6735, lon: 135.5075 }, { lat: 34.6700, lon: 135.5030 }] }] }] });
await test('계획 구간 · 대중교통 길 읽기(구글·OSM)와 추천 고르기 (판 -546)', async page => {
  await page.goto(BASE); await page.waitForFunction(() => window.__T && __T.planOsmRailFrom, null, { timeout: 15000 });
  const r = await page.evaluate(OS => { const T = __T, a = { id: 'a', n: '오사카성', d: 0, lat: 34.6873, lng: 135.5262 }, b = { id: 'b', n: '도톤보리', d: 0, lat: 34.6687, lng: 135.5013 };
    const o = T.planOsmRailFrom(OS, a, b), none = T.planOsmRailFrom({ elements: [] }, a, b);
    const g = T.planGTrParse({ routes: [{ duration: '1500s', distanceMeters: 3100, legs: [{ steps: [{ travelMode: 'WALK', polyline: { encodedPolyline: '_p~iF~ps|U_ulLnnqC' } },
      { travelMode: 'TRANSIT', polyline: { encodedPolyline: '_p~iF~ps|U_ulLnnqC_mqNvxq`@' }, transitDetails: { stopCount: 3, transitLine: { nameShort: '2호선', color: '#00A84D', vehicle: { type: 'SUBWAY' }, agencies: [{ name: '서울교통공사', uri: 'http://www.seoulmetro.co.kr' }] } } }] }] }] });
    const gw = T.planGTrParse({ routes: [{ duration: '900s', legs: [{ steps: [{ travelMode: 'WALK' }] }] }] });
    T.planRtGet(a, b); const c = T.planRtGet.c, k = 'tr:' + T.planRtKey(a, b), p = { it: [a, b], nd: 1 };
    delete c[k]; const m0 = T.planLegMode(a, b, p);          // 아직 모름: 걷기 40분 넘으면 택시
    c[k] = o; const m1 = T.planLegMode(a, b, p), I1 = T.planLegInfo(a, b, p);
    c[k] = { none: 1 }; const m2 = T.planLegMode(a, b, p), I2 = T.planLegInfo(a, b, p);
    const b2 = Object.assign({}, b, { lm: 'walk', lmf: 'a' }), m3 = T.planLegMode(a, b2, { it: [a, b2], nd: 1 }), au3 = T.planLegAuto(a, b2, { it: [a, b2], nd: 1 }) && !b2.lm;
    const hk = T.planLegMode(a, b, { it: [a, b], nd: 1, hike: { on: 1 } });
    c[k] = Object.assign({}, o, { s: 'g', at: Date.now() - 26 * 864e5 }); const old = T.planTrGet(a, b); delete c[k];
    const kyo = { id: 'k', n: '교토', d: 0, lat: 34.9858, lng: 135.7588 }, hiro = { id: 'h', n: '히로시마', d: 0, lat: 34.3978, lng: 132.4753 }, mK = T.planLegMode(kyo, hiro, { it: [kyo, hiro], nd: 1 });
    const se = { id: 's', n: '서울', d: 0, lat: 37.55, lng: 126.97 }, gn = { id: 'g', n: '강릉', d: 0, lat: 37.75, lng: 128.9 }, mG = T.planLegMode(se, gn, { it: [se, gn], nd: 1 });
    return { o: { n: o.n, ln: o.ln, col: o.col, v: o.v, pts: o.c[1].pts.length, mn: o.mn }, none: !!none.none, g: g && { n: g.n, ln: g.ln, v: g.v, ag: g.ag, mn: g.mn, segs: g.c.map(x => x.w) }, gw, m0, m1, t1: I1.t, n1: I1.note, m2, n2: I2.note, m3, au3, hk, old, mK, mG }; }, OSM546());
  ok(r.o.n === 2 && r.o.ln === '미도스지선' && r.o.col === '#E5171F' && r.o.v === 'subway' && r.o.pts >= 3, 'OSM 한 노선 읽기: ' + JSON.stringify(r.o));
  ok(r.none, 'OSM 노선 없으면 none');
  ok(r.g && r.g.n === 3 && r.g.ln === '2호선' && r.g.v === 'subway' && r.g.ag[0].n === '서울교통공사' && r.g.mn === 25 && r.g.segs.join() === '1,0', '구글 대중교통 읽기: ' + JSON.stringify(r.g));
  ok(r.gw === null, '구글이 걷는 길만 주면 대중교통 없음');
  ok(r.m0 === 'car', '대중교통을 아직 모르면 2.9km는 택시 추천: ' + r.m0);
  ok(r.m1 === 'rail' && /지하철 약/.test(r.t1) && /미도스지선 2정거장/.test(r.t1) && /추천/.test(r.n1), '대중교통이 빠르면 지하철 추천: ' + JSON.stringify([r.m1, r.t1, r.n1]));
  ok(r.m2 === 'car' && /추천/.test(r.n2), '바로 가는 노선이 없으면 택시 추천(길찾기는 대중교통): ' + JSON.stringify([r.m2, r.n2]));
  ok(r.m3 === 'walk', '사람이 고른 방법은 그대로: ' + r.m3);
  ok(r.hk === 'walk', '산행 계획은 예전대로 걷기: ' + r.hk);
  ok(r.old === null, '구글 결과는 25일 지나면 다시 받음');
  ok(r.mK === 'rail' && r.mG === 'car', '외국 먼 도시 사이는 기차 짐작, 우리나라는 차: ' + r.mK + '/' + r.mG);
});
await test('계획 지도 · 먼 구간이 직선 대신 노선 모양 선 + 구간 줄 추천·바꾸기 창 (판 -546)', async page => {
  await page.route(/routes\.googleapis\.com/, r => r.fulfill({ contentType: 'application/json', body: '{}' }));
  await page.route(/overpass/, r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(OSM546()) }));
  await G530(page, true); await sleep(2500);
  for (let i = 0; i < 30 && !(await page.evaluate(() => [...document.querySelectorAll('.tv-leg')].some(x => /정거장/.test(x.textContent)))); i++) await sleep(300);
  const v = await page.evaluate(() => { const L = [...document.querySelectorAll('.tv-leg')].map(x => x.textContent), red = [...document.querySelectorAll('path.leaflet-interactive')].filter(x => (x.getAttribute('stroke') || '').toUpperCase() === '#E5171F').length;
    const dash = [...document.querySelectorAll('path.leaflet-interactive')].filter(x => x.getAttribute('stroke-dasharray') === '6 6').length; return { L, red, dash }; });
  ok(v.L.some(t => /지하철 약 .*미도스지선 2정거장.*추천/.test(t)), '구간 줄에 지하철 추천: ' + JSON.stringify(v.L));
  if (process.env.SHOT) { await page.evaluate(() => window.scrollTo(0, 0)); await sleep(500); await page.screenshot({ path: process.env.SHOT }); await page.evaluate(() => { const e = [...document.querySelectorAll('.tv-leg')].find(x => /정거장/.test(x.textContent)); e && e.scrollIntoView({ block: 'center' }); }); await sleep(400); await page.screenshot({ path: process.env.SHOT.replace('.png', '-list.png') }); }
  ok(v.red >= 1 && v.dash <= 1, '지도에 노선 색 선, 먼 구간 직선 점선 없음(시험엔 인터넷이 없어 짧은 걷는 길 하나만 점선): ' + JSON.stringify(v));
  await page.evaluate(() => [...document.querySelectorAll('.tv-leg .tv-lgt')].find(x => /정거장/.test(x.textContent)).click()); await sleep(400);
  const sh = await page.evaluate(() => document.querySelector('.sheet-bg') && document.querySelector('.sheet-bg').textContent);
  ok(/앱이 추천한 '대중교통'/.test(sh || '') && /OpenStreetMap/.test(sh || ''), '바꾸기 창에 추천 안내·자료 출처: ' + (sh || '').slice(0, 200));
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg button')].find(x => /걸어서/.test(x.textContent)).click()); await sleep(600);
  const L2 = await page.evaluate(() => [...document.querySelectorAll('.tv-leg')].map(x => x.textContent));
  ok(L2.some(t => /도보/.test(t)) && !L2.some(t => /정거장.*추천/.test(t)), '걸어서로 바꾸면 그대로: ' + JSON.stringify(L2));
  noErr(page, '계획 화면');
});

// ─── 판 -547: 구글 가게 = 구글 정보 · 구글 지도 공유 링크만 와도 · 외국 먼 구간은 전철 ───
const GP547 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/gplace_marumann.json'), 'utf8'));
await test('구글 가게 정보·공유 링크 읽기·외국 15km 넘으면 전철 (판 -547)', async page => {
  await page.goto(BASE); await page.waitForFunction(() => window.__T && __T.gPlaceView, null, { timeout: 15000 });
  const r = await page.evaluate(J => { const T = __T, v = T.gPlaceView(J, Date.parse('2026-12-11T01:00:00Z'));
    const L = T.gLinkParse('https://www.google.com/maps/place/%EA%B3%A0%EC%B9%B4%EC%9D%B4%ED%83%80%EC%B9%98+%EC%8A%A4%EC%8B%9C+%EB%82%9C%EB%B0%94%EB%82%9C%EC%B9%B4%EC%9D%B4%EB%8F%84%EB%A6%AC%EC%A0%90/@34.6651556,135.5023139,17z/data=!3m1!4b1!4m6!3m5!1s0x6000e76b71a821bf:0xf8835080f30e9f0c!8m2!3d34.6651556!4d135.5023139!16s%2Fg%2F1thq9rg7');
    const Q = T.gLinkParse('https://maps.google.com/maps?q=%EB%A7%88%EB%A3%A8%EB%A7%8C,+Kyoto&ftid=0x1:0x2'), O = T.gLinkParse('https://maps.app.goo.gl/x', '<meta property="og:title" content="고카이타치 스시 · 12-34 Nanba">');
    const N = T.wishShareNames('고카이타치 스시 난바난카이도리점 · 豪快立ち寿司～難波南海通り店～\n★★★★☆ · 스시/초밥집 · 12-34 Nanbasennichimae, Chuo Ward, Osaka\nhttps://maps.app.goo.gl/AbCd'), lk = T.gLinkOf('보세요 https://maps.app.goo.gl/AbCd?g_st=ac');
    const ky = { id: 'k', n: '마루만', d: 0, lat: 35.0045, lng: 135.7699 }, su = { id: 's', n: '아사히 맥주 스이타 공장', d: 0, lat: 34.7744, lng: 135.5175 }, mJ = T.planLegMode(ky, su, { it: [ky, su], nd: 1 });
    const c = T.planRtGet.c || (T.planRtGet(ky, su), T.planRtGet.c), k = 'tr:' + T.planRtKey(ky, su);
    c[k] = { none: 1, s: 'g', at: Date.now() }; const mJ2 = T.planLegMode(ky, su, { it: [ky, su], nd: 1 }); delete c[k];
    const dn = { id: 'dn', n: '다낭', d: 0, lat: 16.054, lng: 108.202 }, ha = { id: 'ha', n: '호이안', d: 0, lat: 15.880, lng: 108.335 }, k2 = 'tr:' + T.planRtKey(dn, ha); c[k2] = { none: 1, s: 'g', at: Date.now() }; const mG = T.planLegMode(dn, ha, { it: [dn, ha], nd: 1 }); delete c[k2];
    const na = { id: 'n', n: '나하', d: 0, lat: 26.21, lng: 127.68 }, ch = { id: 'c', n: '추라우미', d: 0, lat: 26.69, lng: 127.88 }, mO = T.planLegMode(na, ch, { it: [na, ch], nd: 1 });
    const v2 = T.gPlaceView(Object.assign({}, J, { currentOpeningHours: Object.assign({}, J.currentOpeningHours, { nextOpenTime: '2026-12-12T09:00:00Z' }), priceRange: { endPrice: { currencyCode: 'JPY', units: '2000' } } }), Date.parse('2026-12-11T01:00:00Z'));
    const Q2 = T.gLinkParse('https://maps.google.com/?q=34.66,135.50'), O2 = T.gLinkParse('https://x', '<meta content="마루만 · 교토" property="og:title">');
    const N2 = T.wishShareNames('마루만 · 丸萬 · 돈카츠 전문점\n★4.7 · 스시/초밥집');
    return { v, L, Q, O, N, lk, mJ, mJ2, mG, mO, v2, Q2, O2, N2 }; }, GP547);
  ok(r.v.rate === '★ 4.7 (941)' && r.v.kind === '스시/초밥집' && r.v.price === '¥3,000~6,000' && r.v.open === false && /오후 6:00에 열어요/.test(r.v.openTx) && r.v.today === '오후 6:00~10:00' && r.v.telI === '+81752210927', '구글 정보 글: ' + JSON.stringify(r.v));
  ok(r.L.n === '고카이타치 스시 난바난카이도리점' && Math.abs(r.L.lat - 34.6651556) < 1e-6, '구글 지도 가게 주소 읽기: ' + JSON.stringify(r.L));
  ok(r.Q.n === '마루만' && r.O.n === '고카이타치 스시', 'q= 주소·og:title 읽기: ' + JSON.stringify([r.Q, r.O]));
  ok(r.N.includes('고카이타치 스시 난바난카이도리점') && !r.N.some(x => /Nanba|★|스시\/초밥집|goo\.gl/.test(x)), '이름·주소가 한 줄이어도 이름만: ' + JSON.stringify(r.N));
  ok(r.lk === 'https://maps.app.goo.gl/AbCd?g_st=ac', '공유 글 속 구글 지도 링크: ' + r.lk);
  ok(r.mJ === 'rail', '교토→스이타 42km는 택시가 아니라 전철: ' + r.mJ);
  ok(r.mG === 'car' && r.mO === 'car' && r.mJ2 === 'rail', '구글이 대중교통 주는 나라(다낭)에서 없음·오키나와는 차 · 일본은 구글 없음이어도 전철(판 -567): ' + r.mG + '/' + r.mO + '/' + r.mJ2);
  ok(/내일 오후 6:00에 열어요/.test(r.v2.openTx) && r.v2.price === '~¥2,000', '며칠 뒤 여는 날·최고 가격만: ' + JSON.stringify([r.v2.openTx, r.v2.price]));
  ok(Math.abs(r.Q2.lat - 34.66) < 1e-9 && !r.Q2.n && r.O2.n === '마루만', 'q=위도,경도·og:title 앞뒤: ' + JSON.stringify([r.Q2, r.O2]));
  ok(r.N2.length === 1 && r.N2[0] === '마루만', '한 줄엔 이름 하나만: ' + JSON.stringify(r.N2));
});
await test('장소 창 · 구글 가게는 맨 위 구글 정보·구글 지도에서 보기, 둘레 위키 사진·빈 안내·개발 글 없음 (판 -547)', async page => {
  await page.route(/places\.googleapis\.com\/v1\/places\/GM1\?/, r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(GP547) }));
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(() => localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pgm', name: '교토 시험', start: '2027-03-02', nd: 1, at: 1, u: 1, it: [
    { id: 'a1', d: 0, t: '12:00', n: '기온', k: 'spot', lat: 35.0037, lng: 135.7750, m: '' }, { id: 'a2', d: 0, t: '', n: '마루만', k: 'food', lat: 35.0045, lng: 135.7699, m: '', gid: 'GM1', gat: Date.now() }] }])));
  await page.goto(BASE + '?plan=1&p=pgm'); await sleep(1500);
  await page.evaluate(() => { const e = document.querySelector('.tv-tl .tv-it[data-iid="a2"] .tv-c > *'); e.scrollIntoView({ block: 'center' }); }); await sleep(200);
  const b2 = await page.evaluate(() => { const e = document.querySelector('.tv-tl .tv-it[data-iid="a2"] .tv-c > *'); const r = e.getBoundingClientRect(); return { x: r.left + 30, y: r.top + 12 }; });
  await page.mouse.click(b2.x, b2.y); await sleep(900);
  const v = await page.evaluate(() => { const s = document.querySelector('.sheet-bg'); const a = s && s.querySelector('.gp-go'); return { t: s ? s.textContent : '', href: a && a.getAttribute('href') }; });
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  ok(/★ 4\.7 \(941\)/.test(v.t) && /¥3,000~6,000/.test(v.t) && /영업 종료/.test(v.t) && /전화 075-221-0927/.test(v.t), '구글 정보: ' + v.t.slice(0, 200));
  ok(v.href === GP547.googleMapsUri, '구글 지도에서 보기 = 그 가게 구글 화면: ' + v.href);
  ok(!/위키미디어|설명이 없어요|localhost|판 20/.test(v.t), '둘레 위키 사진·빈 안내·개발 글 없음: ' + v.t.slice(0, 300));
  noErr(page, '구글 가게 장소 창');
});

await test('가볼 곳 · 동네 이름이 가게 이름 안에 있어도 같은 곳으로 안 봄 (판 -549)', async page => {
  await page.goto(BASE); await page.waitForFunction(() => window.__T && __T.wishInPlan, null, { timeout: 15000 });
  const r = await page.evaluate(() => { const W = __T.wishInPlan, p = { it: [{ id: 'n', d: 1, n: '난바', k: 'spot', lat: 34.6659, lng: 135.5013 }, { id: 'm', d: 1, n: '마루만', k: 'food', lat: 35.0045, lng: 135.7699, gid: 'GM1' }, { id: 'i', d: 0, n: '이치란 도톤보리점', k: 'food', lat: 34.6687, lng: 135.5025 }] };
    return { sushi: W(p, { n: '고카이타치 스시 난바난카이도리점', gid: 'GS1', lat: 34.66516, lng: 135.50231 }), same: !!W(p, { n: '마루만', gid: 'GM1', lat: 35.0045, lng: 135.7699 }), other: W(p, { n: '마루만', gid: 'GX', lat: 35.0045, lng: 135.7699 }),
      ichi: !!W(p, { n: '이치란 도톤보리 점!'   /* '!' 하나만 달라도 비슷한 이름 → 막지 않음 */, lat: 34.6688, lng: 135.5026 }), same2: !!W(p, { n: '이치란 도톤보리점', lat: 34.6687, lng: 135.5025 }), one: !!W(p, { n: '이치란 도톤보리점', gid: 'GI9', lat: 34.6687, lng: 135.5025 }), nm: W(p, { n: '난바 파크스', lat: 34.6618, lng: 135.5023 }), castle: !!W({ it: [{ d: 0, n: '오사카성', k: 'spot', lat: 34.6873, lng: 135.5262 }] }, { n: '오사카성 공원', lat: 34.6835, lng: 135.5300 }) }; });
  ok(r.same2 && r.one, '똑같은 이름·같은 자리는 이미 있음(한쪽만 장소 번호여도): ' + JSON.stringify(r));
  ok(!r.castle, '비슷한 이름은 막지 않음(판 -550): ' + JSON.stringify(r));
  ok(!r.sushi, '스시집이 \'난바\' 일정으로 잡힘: ' + JSON.stringify(r.sushi));
  ok(r.same && !r.other, '구글 장소 번호가 같을 때만 같은 곳: ' + JSON.stringify(r));
  ok(!r.ichi && !r.nm, '번호 없으면 똑같은 이름·100m 안만(판 -550): ' + JSON.stringify(r));
});

await test('구글 링크 속 이름에 붙은 주소 떼기 (판 -551)', async page => {
  await page.goto(BASE); await page.waitForFunction(() => window.__T && __T.gNameClean, null, { timeout: 15000 });
  const r = await page.evaluate(() => ['타마타마 白ビル 1階 2 Chome-7-11 Higashishinsaibashi, Chuo Ward, Osaka, 542-0083 일본', '551 호라이 본점', '이치란 도톤보리점', 'Ichiran Dotonbori, 1 Chome-4-16 Dotonbori', '551 Horai Honten, 3 Chome-6-3 Namba, Chuo Ward, Osaka, 542-0076, Japan', '551蓬莱 本店 3 Chome-6-3 Namba', 'Hotel 1-2-3 Tokyo', 'Cafe 85°C 1-2'].map(__T.gNameClean));
  ok(JSON.stringify(r) === JSON.stringify(['타마타마', '551 호라이 본점', '이치란 도톤보리점', 'Ichiran Dotonbori', '551 Horai Honten', '551蓬莱 本店', 'Hotel 1-2-3 Tokyo', 'Cafe 85°C 1-2']), '이름만: ' + JSON.stringify(r));
});

await test('여행 동안 구글 찾기 한도 300번 · 날이 지나면 60번 · 안 됐어요 창에 같은 안내 한 번 (판 -555)', async page => {
  await page.goto(BASE); await page.waitForFunction(() => window.__T && __T.gfDay, null, { timeout: 15000 });
  const r = await page.evaluate(() => { const real = Date.now, till = __T.G_CAP_TILL, o = {};
    Date.now = () => till - 1000; o.hi = [__T.gfDay(), __T.gDetDay()];
    Date.now = () => till + 1000; o.lo = [__T.gfDay(), __T.gDetDay()]; Date.now = real;
    __T.failSheet('가볼 곳에 담지 못했어요', '시험', ['잠시 뒤 다시 공유해 주세요', '그래도 안 되면 알려 주세요 (오류 기록은 저절로 보내요)']);
    o.li = [...document.querySelectorAll('.save-fail li')].map(x => x.textContent); return o; });
  ok(r.hi.join() === '300,300', '여행 동안 300: ' + r.hi);
  ok(r.lo.join() === '60,60', '그 뒤 60: ' + r.lo);
  ok(r.li.length === 2 && r.li.filter(t => /그래도 안 되면/.test(t)).length === 1, '안내 한 번: ' + JSON.stringify(r.li));
});

await test('사진 찍은 곳 = 구글 지도 · 둘레 가게 이름을 여행 기록에 (판 -557·-559)', async page => {
  let body = null;
  await page.route(/places\.googleapis\.com\/v1\/places:searchNearby/, r => { body = JSON.parse(r.request().postData() || '{}'); return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ places: [
    { id: 'GM1', displayName: { text: '마에다야 별저' }, location: { latitude: 34.6731, longitude: 135.5072 }, types: ['restaurant', 'food'], rating: 4.3, userRatingCount: 900 },
    { id: 'GR', displayName: { text: '길' }, location: { latitude: 34.6730, longitude: 135.5071 }, types: ['route'] },
    { id: 'GN', displayName: { text: '옆 편의점' }, location: { latitude: 34.6733, longitude: 135.5075 }, types: ['convenience_store', 'store'] }] }) }); });
  await page.goto(BASE); await page.waitForFunction(() => window.__T && __T.photoPlanAdd, null, { timeout: 15000 });
  const r = await page.evaluate(async () => { localStorage.removeItem('gFindN'); const t = new Date(); const ymd = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pp', name: '오사카 시험', start: ymd, nd: 3, at: 1, u: 1, it: [{ id: 'a1', d: 0, t: '', n: '도톤보리', k: 'spot', lat: 34.6687, lng: 135.5013, m: '' }] }]));
    __T.photoWhere({ id: 'x', t: 'r9', lat: 34.6731, lng: 135.5072, ts: Date.now() });
    return { gmap: (document.querySelector('a[href*="google.com/maps/search/?api=1&query=34.673100,135.507200"]') || {}).textContent || '' }; });
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT.replace('.png', '_1.png') });
  Object.assign(r, await page.evaluate(async () => { const o = {};
    [...document.querySelectorAll('button')].find(b => b.textContent === '이 곳 이름 남기기').click();
    for (let i = 0; i < 40 && !document.querySelector('.gf-one'); i++) await new Promise(z => setTimeout(z, 100));
    o.rows = [...document.querySelectorAll('.gf-one .gf-nm')].map(x => x.textContent); o.no = [...document.querySelectorAll('.gf-one button')].map(b => b.textContent).join('|'); o.list = document.querySelectorAll('.gf-row').length; o.title = [...document.querySelectorAll('.gf-sheet h2')].map(x => x.textContent).join('|');
    o.manual = !![...document.querySelectorAll('.gf-sheet .link')].find(b => b.textContent === '지도에서 직접 찍기'); return o; }));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT.replace('.png', '_2.png') });
  Object.assign(r, await page.evaluate(async () => { const o = {};
    [...document.querySelectorAll('.gf-one button')].find(b => b.textContent === '네, 이 곳이에요').click(); await new Promise(z => setTimeout(z, 300));
    o.sp = JSON.parse(localStorage.getItem('walkSpots:r9') || '[]'); o.it = JSON.parse(localStorage.getItem('tripPlans'))[0].it.length;
    o.undo = !!document.querySelector('.rn-undo'); [...document.querySelectorAll('.rn-undo button')].forEach(b => b.click());
    o.sp2 = JSON.parse(localStorage.getItem('walkSpots:r9') || '[]').length; return o; }));
  ok(r.gmap === '구글 지도에서 열기', '구글 지도 앱 링크: ' + r.gmap);
  ok(body && body.rankPreference === 'DISTANCE' && body.locationRestriction.circle.radius === 120 && !body.includedTypes, '사진 둘레 가까운 차례: ' + JSON.stringify(body));
  ok(JSON.stringify(r.rows) === JSON.stringify(['마에다야 별저']) && r.list === 0 && /둘레 다른 곳 보기/.test(r.no), '가장 가까운 가게 하나 먼저 · 길은 빼고 · 다른 가게는 아니요 뒤에 (판 -572): ' + JSON.stringify(r));
  ok(/여행 기록에 이름 남기기/.test(r.title) && !r.manual, '기록에 이름 남기기 창: ' + r.title + ' ' + r.manual);
  ok(r.sp.length === 1 && r.sp[0].n === '마에다야 별저' && r.sp[0].un === 1 && r.sp[0].k === 'stay' && r.sp[0].gid === 'GM1' && r.sp[0].ph === 1 && r.it === 1, '기록에 남고 계획은 그대로: ' + JSON.stringify(r.sp) + r.it);
  ok(r.undo && r.sp2 === 0, '되돌리기: ' + r.undo + r.sp2);
});

await test('이름 남기기 = 가게가 아닌 넓은 곳도 (판 -576)', async page => {
  const bodies = [];
  await page.route(/places\.googleapis\.com\/v1\/places:searchNearby/, r => { const b = JSON.parse(r.request().postData() || '{}'); bodies.push(b);
    const TB = ['place_of_worship', 'establishment', 'point_of_interest', 'natural_feature', 'food', 'store'];   // 구글 Table B(요청에 쓰면 400)
    if ((b.includedTypes || []).some(t => TB.includes(t))) return r.fulfill({ status: 400, contentType: 'application/json', body: '{"error":{"message":"Unsupported types"}}' });
    if (globalThis.__wideFail) return (b.includedTypes || []).includes('shinto_shrine') ? r.fulfill({ status: 500, contentType: 'application/json', body: '{}' }) : r.fulfill({ contentType: 'application/json', body: '{"places":[]}' });
    if (globalThis.__allNone) return r.fulfill({ contentType: 'application/json', body: '{"places":[]}' });
    const wide = (b.includedTypes || []).includes('shinto_shrine');
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ places: wide ? [
      { id: 'GS', displayName: { text: '노노미야 신사' }, location: { latitude: 35.0180, longitude: 135.6740 }, types: ['place_of_worship', 'tourist_attraction'] },
      { id: 'GP', displayName: { text: '아라시야마 공원' }, location: { latitude: 35.0130, longitude: 135.6780 }, types: ['park'] }]
      : bodies.length === 1 ? [{ id: 'GR', displayName: { text: '길' }, location: { latitude: 35.0170, longitude: 135.6716 }, types: ['route'] }]
      : [{ id: 'GC', displayName: { text: '옆 카페' }, location: { latitude: 35.0171, longitude: 135.6717 }, types: ['cafe'] }] }) }); });
  await page.goto(BASE); await page.waitForFunction(() => window.__T && __T.photoWhere, null, { timeout: 15000 });
  const open = async () => page.evaluate(async () => { document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    __T.photoWhere({ id: 'x', t: 'r7', lat: 35.0170, lng: 135.6716, ts: Date.now() });
    [...document.querySelectorAll('button')].find(b => b.textContent === '이 곳 이름 남기기').click();
    for (let i = 0; i < 40 && !document.querySelector('.gf-one') && !/못 찾았/.test(document.querySelector('.gf-list') ? document.querySelector('.gf-list').textContent : ''); i++) await new Promise(z => setTimeout(z, 100));
    return { one: [...document.querySelectorAll('.gf-one .gf-nm')].map(x => x.textContent), head: (document.querySelector('.gf-head') || {}).textContent || '', btn: [...document.querySelectorAll('.gf-one button')].map(b => b.textContent).join('|') }; });
  const r = await open();
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  ok(JSON.stringify(r.one) === JSON.stringify(['노노미야 신사']) && /이 곳이 맞나요/.test(r.head) && /네, 이 곳이에요/.test(r.btn), '120m 안에 길만 있으면 넓은 곳 먼저: ' + JSON.stringify(r));
  ok(bodies.length === 2 && bodies[1].locationRestriction.circle.radius === 1000 && bodies[1].rankPreference === 'DISTANCE', '넓은 곳은 1km 가까운 차례: ' + JSON.stringify(bodies[1]));
  const r2 = await open();   // 두 번째: 120m 안에 카페 → 카페 먼저, 아니요 → 카페 빼고 신사·공원
  const r3 = await page.evaluate(async () => { [...document.querySelectorAll('.gf-one button')].find(b => /둘레 다른 곳/.test(b.textContent)).click();
    for (let i = 0; i < 40 && !document.querySelector('.gf-row'); i++) await new Promise(z => setTimeout(z, 100));
    return [...document.querySelectorAll('.gf-row .gf-nm')].map(x => x.textContent); });
  ok(JSON.stringify(r2.one) === JSON.stringify(['옆 카페']), '가까운 가게가 있으면 그것 먼저: ' + JSON.stringify(r2));
  ok(JSON.stringify(r3) === JSON.stringify(['노노미야 신사', '아라시야마 공원']), '다른 곳 보기에 넓은 곳: ' + JSON.stringify(r3));
  globalThis.__allNone = 1; const r4 = await open(); const t4 = await page.evaluate(() => document.querySelector('.gf-list').textContent); globalThis.__allNone = 0;
  ok(!r4.one.length && /1km 안에서 이름 있는 곳을 못 찾았어요/.test(t4), '1km 안에도 없으면 이름으로 찾기 안내: ' + t4);
  globalThis.__wideFail = 1; const r5 = await open(); const t5 = await page.evaluate(() => [...document.querySelectorAll('.sheet-bg')].map(x => x.textContent).join('|')); globalThis.__wideFail = 0;
  ok(/안 됐어요|답하지 않았어요/.test(t5) && !r5.one.length, '넓은 곳 찾기가 안 되면 안 됐어요 창: ' + t5.slice(0, 200));
  const n0 = bodies.length; await page.evaluate(async () => { document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); const t = new Date(); const ymd = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pp', name: '교토 시험', start: ymd, nd: 2, at: 1, u: 1, it: [{ id: 'a1', d: 0, t: '', n: '아라시야마', k: 'spot', lat: 35.0094, lng: 135.6668, m: '' }] }]));
    __T.photoWhere({ id: 'x', t: 'r7', lat: 35.0170, lng: 135.6716, ts: Date.now() }); const b = [...document.querySelectorAll('button')].find(b => b.textContent === '여행 계획에 넣기'); if (b) b.click(); await new Promise(z => setTimeout(z, 800)); });
  ok(bodies.slice(n0).every(b => !(b.includedTypes || []).includes('shinto_shrine')), '계획에 넣기에선 넓은 곳 안 찾음: ' + JSON.stringify(bodies.slice(n0)));
  ok(!page.errs.length, '오류 없음: ' + page.errs.join(' | '));
});

await test('여행 중 계획에 없는 곳에 머물면 기록에 이름 남길지 물어봄 (판 -558·-559)', async page => {
  let body = null;
  await page.route(/places\.googleapis\.com\/v1\/places:searchNearby/, r => { body = JSON.parse(r.request().postData() || '{}'); return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ places: [
    { id: 'GK1', displayName: { text: '쿠시카츠 가게' }, location: { latitude: 34.6801, longitude: 135.5101 }, types: ['restaurant'], rating: 4.1, userRatingCount: 300 }] }) }); });
  await page.goto(BASE); await page.waitForFunction(() => window.__T && __T.stayPlanTick, null, { timeout: 15000 });
  const r = await page.evaluate(async () => { const t = new Date(); const ymd = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pp', name: '오사카 시험', start: ymd, nd: 3, at: 1, u: 1, it: [{ id: 'a1', d: 0, t: '', n: '도톤보리', k: 'spot', lat: 34.6687, lng: 135.5013, m: '' }] }]));
    const now = Date.now(), pts = [];
    for (let i = 0; i < 25; i++) pts.push([34.6687 + i * 1e-6, 135.5013, now - 3 * 3600e3 + i * 60000]);   // 계획 장소(도톤보리)에 24분 → 안 물음
    for (let i = 0; i < 25; i++) pts.push([34.6800 + i * 1e-6, 135.5100, now - 70 * 60000 + i * 60000]);   // 계획에 없는 곳 24분(끝난 지 46분) → 물음
    for (let i = 0; i < 5; i++) pts.push([34.6900 + i * 2e-3, 135.5200, now - 40 * 60000 + i * 60000]);   // 걸어감
    localStorage.setItem('track:r1', JSON.stringify(pts)); localStorage.setItem('walkNow', JSON.stringify('r1')); localStorage.setItem('trackName:r1', JSON.stringify('오사카 시험 1일차'));
    const o = { stays: __T.stayPlanFind(pts).length };
    __T.stayPlanTick(); const bar = document.querySelector('.stay-ask'); o.bar = bar ? bar.textContent : ''; return o; });
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  Object.assign(r, await page.evaluate(async () => { const o = {}, bar = document.querySelector('.stay-ask');
    [...bar.querySelectorAll('button')].find(b => b.textContent === '이름 남기기').click();
    for (let i = 0; i < 40 && !document.querySelector('.gf-one'); i++) await new Promise(z => setTimeout(z, 100));
    o.title = [...document.querySelectorAll('.gf-sheet')].map(x => x.textContent).join('|').slice(0, 200);
    o.rows = [...document.querySelectorAll('.gf-one .gf-nm')].map(x => x.textContent);
    [...document.querySelectorAll('.gf-one button')].find(b => b.textContent === '네, 이 곳이에요').click(); await new Promise(z => setTimeout(z, 200)); o.sp = JSON.parse(localStorage.getItem('walkSpots:r1') || '[]').map(x => x.n + ':' + x.un);
    document.querySelectorAll('.sheet-bg,.toast').forEach(x => x.remove()); __T.stayPlanTick(); o.again = !!document.querySelector('.stay-ask');
    const tr = JSON.parse(localStorage.getItem('track:r1')), n2 = Date.now();   // 같은 곳(100m 옆) 다시 머묾 → 자리로 기억해 안 물음
    for (let i = 0; i < 25; i++) tr.push([34.6809, 135.5100, n2 - 30 * 60000 + i * 60000]); localStorage.setItem('track:r1', JSON.stringify(tr));
    __T.stayPlanTick(); o.again2 = !!document.querySelector('.stay-ask'); return o; }));
  ok(r.stays === 2, '머문 곳 둘: ' + r.stays);
  ok(/24분 머문 곳/.test(r.bar) && /여행 기록에 이 곳 이름을 남길까요/.test(r.bar), '물음: ' + r.bar);
  ok(/이 곳이 맞나요/.test(r.title) && r.rows.includes('쿠시카츠 가게'), '둘레 가게 목록: ' + JSON.stringify(r));
  ok(JSON.stringify(r.sp) === JSON.stringify(['쿠시카츠 가게:1']), '고른 이름이 기록 들른 곳으로: ' + JSON.stringify(r.sp));
  ok(body && Math.abs(body.locationRestriction.circle.center.latitude - 34.6801) < 0.001, '머문 자리 둘레로 찾음');
  ok(!r.again && !r.again2, '답한 곳(옆자리 포함)은 다시 안 물음: ' + r.again + r.again2);
});
// ─── 판 -563: 추천 목록(구글 지도 목록) · 내 둘레 · 다녀왔어요 ───
const P554 = async (page, tiles, wish) => {
  const PLC = { '이치란 도톤보리점': ['GA', '이치란 도톤보리점', 34.6688, 135.5026, ['ramen_restaurant', 'restaurant'], '라멘 전문점'], '구로몬 시장': ['GB', '구로몬 시장', 34.6652, 135.5068, ['market'], '시장'],
    'Ichiran Dotonbori': ['GA', '이치란 도톤보리점', 34.6688, 135.5026, ['ramen_restaurant', 'restaurant'], '라멘 전문점'], '카페 시험': ['GC', '카페 시험', 34.6700, 135.5010, ['cafe'], '카페'], '교토 우동': ['GD', '교토 우동', 35.0040, 135.7680, ['restaurant'], '우동 전문점'] };
  await page.route(/places\.googleapis\.com\/v1\/places:searchText/, r => { const q = (JSON.parse(r.request().postData() || '{}').textQuery || ''), k = Object.keys(PLC).find(n => q.startsWith(n)), v = k && PLC[k];
    page.__lq = (page.__lq || 0) + 1; return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ places: v ? [{ id: v[0], displayName: { text: v[1] }, location: { latitude: v[2], longitude: v[3] }, types: v[4], primaryTypeDisplayName: { text: v[5] }, rating: 4.3 }] : [] }) }); });
  await page.route(/places\.googleapis\.com\/v1\/places:searchNearby/, r => r.fulfill({ contentType: 'application/json', body: '{"places":[]}' }));
  await page.route(/places\.googleapis\.com\/v1\/places\/G/, r => r.fulfill({ contentType: 'application/json', body: '{"displayName":{"text":"x"},"rating":4.3}' }));
  if (tiles) { await page.route(/tile\.googleapis\.com\/v1\/createSession/, r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ session: 'S1', expiry: String(Math.floor(Date.now() / 1000) + 864000) }) }));
    await page.route(/tile\.googleapis\.com\/v1\/2dtiles/, r => r.fulfill({ contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') }));
    await page.route(/tile\.googleapis\.com\/tile\/v1\/viewport/, r => r.fulfill({ contentType: 'application/json', body: '{"copyright":"Map data ©2026 Google"}' })); }
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(wish => { const d = new Date(), t = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    localStorage.removeItem('gTileSess'); localStorage.removeItem('gFindN'); localStorage.removeItem('gListN');
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pr', name: '오사카 교토', start: t, nd: 3, at: 1, u: 1, wish: wish || [], it: [
      { id: 'a1', d: 0, t: '', n: '오사카성', k: 'spot', lat: 34.6873, lng: 135.5262, m: '' }, { id: 'a2', d: 0, t: '', n: '도톤보리', k: 'spot', lat: 34.6687, lng: 135.5013, m: '' },
      { id: 'a3', d: 1, t: '', n: '교토역', k: 'spot', lat: 34.9858, lng: 135.7588, m: '' }] }])); }, wish);
  await page.goto(BASE + '?plan=1&p=pr'); await sleep(1300);
  await page.evaluate(() => { window.open = u => { window.__op = u; return null; }; const b = document.querySelector('.pw-mapbtn'); b && b.click(); }); await sleep(700);
};
await test('추천 목록 · 붙여 넣은 이름 한꺼번에·중복·못 찾은 이름·링크 확인 · 내 둘레 가까운 순·범위·종류 · 길찾기 · 다녀왔어요 소감 (판 -563)', async page => {
  await page.addInitScript(() => { try { navigator.geolocation.getCurrentPosition = ok => setTimeout(() => ok({ coords: { latitude: 34.6690, longitude: 135.5020, accuracy: 15 } }), 30); } catch {} });
  await P554(page, false);
  const f = await page.evaluate(() => [__T.wlIsList('https://www.google.com/maps/@34.6,135.5,12z/data=!4m3!11m2!2sAbC!3e3'), __T.wlIsList('https://maps.app.goo.gl/x', 'Google 지도에서 이 목록 보기: 26 Osaka https://maps.app.goo.gl/x'), __T.wlIsList('https://maps.app.goo.gl/y', 'List Coffee 리스트 커피\nhttps://maps.app.goo.gl/y'), __T.wishInTrip({ nd: 2 }), __T.wlIsList('https://www.google.com/maps/place/Ichiran/@34.6,135.5,17z'),
    __T.wlNameFromShare('Google 지도에서 이 목록 보기: 26 Osaka https://maps.app.goo.gl/x'), __T.wishCat({ k: 'food', tn: '카페' }), __T.wishCat({ k: 'food', tn: '라멘 전문점' }), __T.wishCat({ k: 'spot', tn: '시장' }), __T.wishCat({ k: 'spot', tn: '성' }),
    __T.wlPasteList('1. 이치란\n- 이치란\n구로몬 시장').map(q => q.n)]);
  ok(JSON.stringify(f) === JSON.stringify([true, true, false, false, false, '26 Osaka', 'cafe', 'food', 'shop', 'sight', ['이치란', '구로몬 시장']]), '목록 링크 알아보기·이름·종류: ' + JSON.stringify(f));
  ok(await page.evaluate(() => !!document.querySelector('.wl-imp') && /추천 목록 가져오기/.test(document.querySelector('.pw-empty').textContent)), '빈 가볼 곳에 추천 목록 가져오기');
  await page.evaluate(() => document.querySelector('.wl-imp').click()); await sleep(300);
  const sh = () => [...document.querySelectorAll('.sheet-bg')].find(b => /추천 목록 가져오기/.test(b.textContent));
  await page.evaluate(() => { const b = [...document.querySelectorAll('.sheet-bg')].find(b => /추천 목록 가져오기/.test(b.textContent)); b.querySelector('details').open = true; const I = b.querySelectorAll('input[type=text]'), ta = b.querySelector('textarea');
    const set = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    set(I[0], 'https://example.com/list'); set(I[1], '26 Osaka'); set(I[2], '민준'); set(ta, '이치란 도톤보리점\n구로몬 시장\nIchiran Dotonbori\n카페 시험\n교토 우동\n없는 가게 이름\n구로몬 시장'); });
  const gt = await page.evaluate(() => [...document.querySelectorAll('.sheet-bg')].find(b => /추천 목록 가져오기/.test(b.textContent)).querySelector('.wl-go').textContent);
  ok(gt === '구글에서 찾아 6곳 담기', '같은 이름은 한 번만 셈: ' + gt);
  await page.evaluate(() => [...document.querySelectorAll('.sheet-bg')].find(b => /추천 목록 가져오기/.test(b.textContent)).querySelector('.wl-go').click()); await sleep(400);
  ok(await page.evaluate(() => /구글 지도 목록 링크가 아니에요/.test(document.body.innerText) && !(__T.planAll()[0].wl || []).length), '구글 지도 링크가 아니면 안 됐어요 창 · 아무것도 안 바뀜');
  await page.evaluate(() => { [...document.querySelectorAll('.sheet-bg')].filter(b => /링크를 남기지 못했어요/.test(b.textContent)).forEach(b => b.remove());
    const b = [...document.querySelectorAll('.sheet-bg')].find(b => /추천 목록 가져오기/.test(b.textContent)), I = b.querySelectorAll('input[type=text]'); I[0].value = 'https://maps.app.goo.gl/TestList1'; b.querySelector('.wl-go').click(); });
  await sleep(2200);
  const D = await page.evaluate(() => { const p = __T.planAll()[0], l = (p.wl || [])[0] || {}; return { l: [l.n, l.by, l.url, (l.miss || []).join('/'), l.rd], W: __T.wishAll(p).map(w => w.gid + ':' + (w.wl === l.id) + ':' + w.src).sort(), fail: /1곳은 못 담았어요/.test(document.body.innerText) && /이미 가볼 곳에 1곳/.test(document.body.innerText),
    nL: JSON.parse(localStorage.getItem('gListN') || '{}').n, nF: JSON.parse(localStorage.getItem('gFindN') || '{}').n || 0 }; });
  ok(JSON.stringify(D.l) === JSON.stringify(['26 Osaka', '민준', 'https://maps.app.goo.gl/TestList1', '없는 가게 이름', 6]), '목록 이름·추천한 사람·원본 링크·못 찾은 이름: ' + JSON.stringify(D.l));
  ok(D.W.join() === 'GA:true:list,GB:true:list,GC:true:list,GD:true:list', '같은 가게(다른 이름) 한 번만·목록 표시: ' + D.W.join());
  ok(D.fail, '못 찾은 이름은 안 됐어요 창에 · 이미 있는 곳은 따로 셈');
  ok(D.nL === 6 && D.nF <= 2, '목록 가져오기는 근처 추천 한도와 따로 셈(근처 추천만 gFindN): ' + JSON.stringify(D));
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(b => b.remove())); await sleep(300);
  const V = await page.evaluate(() => ({ row: (document.querySelector('.wl-row') || {}).textContent, mode: (document.querySelector('.wl-mode .on') || {}).textContent, base: (document.querySelector('.wl-base-l') || {}).textContent,
    names: [...document.querySelectorAll('.pw-row .gf-nm')].map(e => e.textContent), d0: (document.querySelector('.wl-m') || {}).textContent, go: (document.querySelector('.pw-row .pw-go') || {}).textContent }));
  ok(/26 Osaka/.test(V.row) && /민준 추천/.test(V.row) && /4곳 담음/.test(V.row) && /원본 목록 열기/.test(V.row) && /못 찾은 이름 1/.test(V.row), '목록 줄: ' + V.row);
  ok(/내 둘레/.test(V.mode) && /지금 내 위치/.test(V.base), '여행 중이면 내 둘레 · 내 위치 기준: ' + JSON.stringify(V));
  ok(V.names.slice(0, 4).join() === '이치란 도톤보리점,카페 시험,구로몬 시장,교토 우동' && /^직선 \d+m$/.test(V.d0) && V.go === '길찾기', '가까운 순·직선 거리·길찾기: ' + JSON.stringify(V));
  const chip = t => page.evaluate(t => [...document.querySelectorAll('.gf-chip')].find(b => b.textContent === t).click(), t);
  const rows = () => page.evaluate(() => [...document.querySelectorAll('.pw-row .gf-nm')].map(e => e.textContent).join());
  await chip('500m'); await sleep(200); const r500 = await rows(); await chip('카페'); await sleep(200); const rCafe = await rows(); await chip('3km'); await chip('맛집'); await sleep(200); const rFood = await rows(); await chip('전체 거리'); await chip('전체'); await sleep(200);
  ok(r500 === '이치란 도톤보리점,카페 시험' && rCafe === '카페 시험' && rFood === '이치란 도톤보리점', '범위·종류: ' + JSON.stringify([r500, rCafe, rFood]));
  await page.evaluate(() => document.querySelector('.pw-row .pw-go').click()); await sleep(100);
  const op = await page.evaluate(() => window.__op || '');
  ok(/maps\/dir\/\?api=1&destination=34\.668800,135\.502600&destination_place_id=GA&travelmode=walking/.test(op), '길찾기 = 구글 지도 걷기 길: ' + op);
  await page.evaluate(() => document.querySelector('.pw-row .pw-main').click()); await sleep(500);
  const S1 = await page.evaluate(() => { const b = [...document.querySelectorAll('.sheet-bg')].pop(); return b ? b.textContent : ''; });
  ok(/직선 \d+m/.test(S1) && /지금 내 위치에서/.test(S1) && /길찾기/.test(S1) && /다녀왔어요/.test(S1) && /26 Osaka · 민준 추천/.test(S1), '한 곳 창: ' + S1.slice(0, 200));
  await page.evaluate(() => [...[...document.querySelectorAll('.sheet-bg')].pop().querySelectorAll('button')].find(b => /다녀왔어요/.test(b.textContent)).click()); await sleep(300);
  await page.evaluate(() => { const b = [...document.querySelectorAll('.sheet-bg')].pop(); b.querySelector('textarea').value = '국물이 진해요'; [...b.querySelectorAll('button')].find(x => /다녀왔어요/.test(x.textContent)).click(); }); await sleep(600);
  const Dn = await page.evaluate(() => { const p = __T.planAll()[0], x = p.it.find(y => y.gid === 'GA'); return { x: x && [x.d, x.ok, x.rv, !!x.wl, x.okT > 0], W: __T.wishAll(p).map(w => w.gid).sort().join(), gone: !!(p.wishGone || {}).w_GA }; });
  ok(JSON.stringify(Dn.x) === JSON.stringify([0, true, '국물이 진해요', true, true]) && Dn.W === 'GB,GC,GD' && Dn.gone, '다녀왔어요 → 오늘 일정에 ✓·소감·목록 · 가볼 곳에선 빠짐: ' + JSON.stringify(Dn));
  const hid = await rows(); await page.evaluate(() => document.querySelector('.wl-nd input').click()); await sleep(200); const shown = await page.evaluate(() => [...document.querySelectorAll('.pw-row')].map(r => r.querySelector('.gf-nm').textContent + ((r.querySelector('.wl-badge') || {}).textContent || '')).join('|'));
  ok(!/이치란/.test(hid) && /이치란 도톤보리점✓ 다녀옴 · 💬 국물이 진해요/.test(shown), '다녀온 곳 빼기 끄면 ✓ 다녀옴으로 보임: ' + JSON.stringify([hid, shown]));
  ok(/목록 4곳 중|4곳 담음/.test(await page.evaluate(() => document.querySelector('.wl-row').textContent)) && /다녀옴 1/.test(await page.evaluate(() => document.querySelector('.wl-row').textContent)), '목록 줄에 다녀옴 수');
  await page.evaluate(() => [...document.querySelectorAll('.wl-row button')].find(b => /못 찾은 이름 1/.test(b.textContent)).click()); await sleep(300);
  await page.evaluate(() => { const b = [...document.querySelectorAll('.sheet-bg')].pop(); b.querySelector('textarea').value = '교토 우동'; [...b.querySelectorAll('button')].find(x => x.textContent === '다시 찾기').click(); }); await sleep(900);
  const mi = await page.evaluate(() => ({ miss: (__T.planAll()[0].wl[0].miss || []).length, row: /못 찾은 이름/.test(document.querySelector('.wl-row').textContent) }));
  ok(mi.miss === 0 && !mi.row, '못 찾은 이름 → 고쳐서 다시 찾기: ' + JSON.stringify(mi));
  await page.evaluate(() => [...document.querySelectorAll('.pn-days button')].find(b => /^오늘/.test(b.textContent)).click()); await sleep(400);
  const card = await page.evaluate(() => document.body.innerText);
  ok(/💬 국물이 진해요/.test(card) && /📥 26 Osaka · 민준 추천/.test(card), '일정 칸에 소감·추천 목록');
  noErr(page, '추천 목록');
});
await test('추천 목록 · 위치를 못 받으면 오늘 일정 기준 · 많으면 지도에 작은 점 (판 -563)', async page => {
  await page.addInitScript(() => { try { navigator.geolocation.getCurrentPosition = (ok, err) => setTimeout(() => err && err({ code: 1 }), 30); } catch {} });
  const W = Array.from({ length: 95 }, (_, i) => ({ id: 'w' + i, n: '가게 ' + i, lat: 34.62 + i * 0.001, lng: 135.48 + (i % 5) * 0.002, k: 'food', src: 'list', wl: 'wlT', wln: '26 Osaka', u: 1 }));
  await P554(page, true, W);
  for (let i = 0; i < 40 && await page.evaluate(() => __T.PG.ok == null); i++) await sleep(150);
  await sleep(600);
  const r = await page.evaluate(() => ({ base: (document.querySelector('.wl-base-l') || {}).textContent, rows: document.querySelectorAll('.pw-row .wl-m').length, more: document.body.innerText.match(/가까운 \d+곳만[^\n]*/)?.[0], xs: document.querySelectorAll('.pw-pin.xs').length, ok: __T.PG.ok }));
  ok(/위치를 못 받아 '오사카성' 기준/.test(r.base) && r.rows === 60 && /가까운 60곳만/.test(r.more || ''), '위치 없으면 오늘 일정 기준·직선 거리: ' + JSON.stringify(r));
  ok(r.ok === true && r.xs === 95, '가볼 곳 30곳 넘으면(95곳) 멀리 볼 땐 작은 점: ' + JSON.stringify(r));
  await page.evaluate(() => [...document.querySelectorAll('.wl-base-l button')].find(b => /기준 바꾸기/.test(b.textContent)).click()); await sleep(300);
  await page.evaluate(() => [...document.querySelectorAll('.wl-base')].find(b => /교토역/.test(b.textContent)).click()); await sleep(300);
  const b2 = await page.evaluate(() => (document.querySelector('.wl-base-l') || {}).textContent);
  ok(/교토역 둘레/.test(b2), '기준 바꾸기 → 일정 장소: ' + b2);
  noErr(page, '추천 목록 위치 없음');
});

await test('추천 목록 · 구글 저장 컬렉션 공유 링크 바로 읽기 · 가게 번호로 확인 · 체인점은 둘째 판 · 같은 자리 두 번 찍은 칸은 한 곳 (판 -563)', async page => {
  const hx = n => '0x' + BigInt(n).toString(16), A = (nm, cid) => `<a href="https://www.google.com/maps/place/${encodeURIComponent(nm).replace(/%20/g, '+')}/data=!4m2!3m1!1s0x6001090024055c41:${hx(cid)}">${nm}</a>`;
  const HTML = `<html><head><meta property="og:title" content="26 Osaka"><title>26 Osaka - 저장됨</title></head><body><div role="img" aria-label="민준님과 공유됨" class="x"></div><div>항목 6개 · 3개월 전</div>
    ${A('이치란 도톤보리점', '111')}${A('이치란 도톤보리점', '111')}${A('구로몬 시장', '222')}<a href="/maps/search/34.982982,135.751007">p</a><a href="/maps/search/34.982982,135.751007">p</a>${A('카페 시험', '333')}
    <div role="img" aria-label="별 5개 중 5개"></div><a href="https://www.google.com/maps/search/34.9829722,135.751">p</a>${A('Momo', '444')}<a href="https://www.google.com/maps/about">x</a></body></html>`;
  await page.route(/www\.google\.com\/collections\/s\/list\//, r => r.fulfill({ contentType: 'text/html; charset=utf-8', headers: { 'Access-Control-Allow-Origin': '*' }, body: HTML }));
  await page.addInitScript(() => { try { navigator.geolocation.getCurrentPosition = ok => setTimeout(() => ok({ coords: { latitude: 34.6690, longitude: 135.5020, accuracy: 15 } }), 30); } catch {} });
  const PL = { '이치란 도톤보리점': [['GA', 34.6688, 135.5026, '111']], '구로몬 시장': [['GB', 34.6652, 135.5068, '222']], '카페 시험': [['GZ', 34.70, 135.50, '999'], ['GC', 34.6700, 135.5010, '333']], 'Momo': [['GX', 34.8, 135.6, '555'], ['GY', 34.81, 135.6, '556']] };
  let n2 = 0;
  await page.route(/places\.googleapis\.com\/v1\/places:searchText/, r => { const b = JSON.parse(r.request().postData() || '{}'), q = b.textQuery || ''; let v = PL[Object.keys(PL).find(k => q.startsWith(k))] || [];
    if (q.startsWith('Momo') && b.pageSize >= 20) { n2++; v = v.concat([['GM', 34.6705, 135.5015, '444']]); }   // 체인점: 둘째 판(20곳)에서만 그 지점이 나옴
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ places: v.map(x => ({ id: x[0], displayName: { text: q.startsWith('Momo') ? 'Momo' : q }, location: { latitude: x[1], longitude: x[2] }, types: ['restaurant'], googleMapsUri: 'https://maps.google.com/?cid=' + x[3] })) }) }); });
  await page.route(/places\.googleapis\.com\/v1\/places:searchNearby/, r => r.fulfill({ contentType: 'application/json', body: '{"places":[]}' }));
  await page.route(/places\.googleapis\.com\/v1\/places\/G/, r => r.fulfill({ contentType: 'application/json', body: '{"displayName":{"text":"x"}}' }));
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(() => { const d = new Date(), t = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); localStorage.removeItem('gListN');
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pr', name: '오사카 교토', start: t, nd: 3, at: 1, u: 1, wish: [], it: [{ id: 'a2', d: 0, t: '', n: '도톤보리', k: 'spot', lat: 34.6687, lng: 135.5013, m: '' }] }])); });
  await page.goto(BASE + '?plan=1&p=pr'); await sleep(1300);
  const P = await page.evaluate(h => { const c = __T.wlColParse(h); return { t: c.title, cnt: c.cnt, by: c.by, dup: c.dup, n: c.places.map(q => q.pin ? 'PIN' : q.n + ':' + q.cid), col: [__T.wlIsCol('https://www.google.com/collections/s/list/abc/def'), __T.wlIsCol('https://www.google.com/maps/place/x')] }; }, HTML);
  ok(JSON.stringify(P) === JSON.stringify({ t: '26 Osaka', cnt: 6, by: '민준', dup: 1, n: ['이치란 도톤보리점:111', '구로몬 시장:222', 'PIN', '카페 시험:333', 'Momo:444'], col: [true, false] }), '공유 페이지 읽기(이름·가게 번호·찍은 자리·만든 사람·항목 수): ' + JSON.stringify(P));
  await page.evaluate(() => { const b = document.querySelector('.pw-mapbtn'); b && b.click(); }); await sleep(600);
  await page.evaluate(() => document.querySelector('.wl-imp').click()); await sleep(300);
  await page.evaluate(() => { const b = [...document.querySelectorAll('.sheet-bg')].find(b => /추천 목록 가져오기/.test(b.textContent)), I = b.querySelector('input[type=text]'); I.value = 'https://www.google.com/collections/s/list/srAbc/xyz'; [...b.querySelectorAll('button')].find(x => x.textContent === '링크에서 장소 읽기').click(); });
  await sleep(900);
  const S = await page.evaluate(() => { const b = [...document.querySelectorAll('.sheet-bg')].find(b => /추천 목록 가져오기/.test(b.textContent)); const I = b.querySelectorAll('input[type=text]'); return { cnt: (b.querySelector('.wl-cnt') || {}).textContent, chips: b.querySelectorAll('.wl-chip').length, dup: /두 번 찍은 1곳/.test(b.textContent), warn: !!b.querySelector('.wl-nms .wl-warn'), nm: I[1].value, by: I[2].value, go: [...b.querySelectorAll('.btn.primary')].find(x => /담기/.test(x.textContent)).textContent, lb: [...b.querySelectorAll('.btn.primary')].find(x => /장소 읽기/.test(x.textContent)).style.display }; });
  ok(/목록에 적힌 장소 6곳/.test(S.cnt) && /공유 페이지에서 읽은 곳 5곳/.test(S.cnt) && S.chips === 5 && S.dup && !S.warn && S.nm === '26 Osaka' && S.by === '민준' && S.go === '구글에서 찾아 5곳 담기' && S.lb === 'none', '링크 붙여 넣고 읽기: ' + JSON.stringify(S));
  await page.evaluate(() => [...[...document.querySelectorAll('.sheet-bg')].find(b => /추천 목록 가져오기/.test(b.textContent)).querySelectorAll('.btn.primary')].find(x => /담기/.test(x.textContent)).click()); await sleep(1800);
  const D = await page.evaluate(() => { const p = __T.planAll()[0], l = (p.wl || [])[0] || {}; return { W: __T.wishAll(p).map(w => (w.gid || 'pin') + ':' + (w.cid || '') + ':' + (w.wl === l.id)).sort(), l: [l.n, l.by, l.url, (l.miss || []).length, (l.chk || []).length], fail: /못 담았어요/.test(document.body.innerText), nL: JSON.parse(localStorage.getItem('gListN') || '{}').n }; });
  ok(D.W.join() === 'GA:111:true,GB:222:true,GC:333:true,GM:444:true,pin::true' && !D.fail, '가게 번호가 같은 지점만 담음(카페는 둘째 후보·Momo는 둘째 판) · 찍은 자리 한 곳: ' + JSON.stringify(D));
  ok(JSON.stringify(D.l) === JSON.stringify(['26 Osaka', '민준', 'https://www.google.com/collections/s/list/srAbc/xyz', 0, 0]) && n2 === 1 && D.nL === 5, '목록·확인할 곳 없음·둘째 판 한 번·찾기 5번: ' + JSON.stringify([D.l, n2, D.nL]));
  const Q = await page.evaluate(() => { const c = __T.wlColParse('<meta property="og:title" content="Jisu&#39;s C++ list"><a href="/maps/place/McDonald&#39;s+Namba/data=!4m2!3m1!1s0x1:0xa">x</a><a href="/maps/place/Kura\\u0027s+Sushi/data=!4m2!3m1!1s0x1:0xb">y</a>'); return [c.title, ...c.places.map(q => q.n + ':' + q.cid)]; });
  ok(JSON.stringify(Q) === JSON.stringify(["Jisu's C++ list", "McDonald's Namba:10", "Kura's Sushi:11"]), '작은따옴표 든 이름·제목도 읽음: ' + JSON.stringify(Q));
  noErr(page, '컬렉션 링크');
});

await test('외국 길찾기 = 구글 지도 · 오늘은 지금 위치에서 · 가게 이름과 장소 번호 (판 -568)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(() => {
    const U = []; window.open = u => { U.push(String(u)); return null; };
    const a = { n: '호텔 닛코 오사카', lat: 34.6745, lng: 135.4985, gid: 'ChIJhotel' }, b = { n: '이치란 도톤보리점', lat: 34.6687, lng: 135.5023, gid: 'ChIJichiran' }, c = { n: '이름만 있는 곳', lat: 34.67, lng: 135.5 };
    const fA = { n: '하카타역', lat: 33.5902, lng: 130.4207 }, fB = { n: '캐널시티', lat: 33.5897, lng: 130.4110 };
    const kA = { n: '서울역', lat: 37.5547, lng: 126.9707 }, kB = { n: '남산', lat: 37.5512, lng: 126.9882 };
    __T.planGo(b); __T.planLegGo(a, b, 'walk', true); __T.planLegGo(a, b, 'rail', false); __T.planLegGo(a, c, 'car'); __T.planLegGo(fA, fB, 'walk'); __T.planGo(fB); __T.naverOpen({ n: '도톤보리', lat: 34.6687, lng: 135.5013 }); __T.planLegGo(kA, kB, 'walk'); __T.planGo(kB); __T.naverOpen({ n: '천문산', lat: 29.05, lng: 110.48 });
    return U;
  });
  const q = u => new URL(u).searchParams;
  ok(r.length === 10, '열린 주소 10개: ' + r.length);
  ok(/amap\.com/.test(r[9]), '중국 장소는 가오더: ' + r[9]);
  const g0 = q(r[0]); ok(/google\.com\/maps\/dir/.test(r[0]) && !g0.has('origin') && g0.get('destination') === '이치란 도톤보리점' && g0.get('destination_place_id') === 'ChIJichiran', '일본 장소 길찾기는 구글 · 지금 위치에서 · 가게 이름+장소 번호: ' + r[0]);
  const g1 = q(r[1]); ok(!g1.has('origin') && g1.get('travelmode') === 'walking' && g1.get('destination_place_id') === 'ChIJichiran', '여행 중 오늘 구간은 출발 = 지금 위치: ' + r[1]);
  const g2 = q(r[2]); ok(g2.get('origin') === '호텔 닛코 오사카' && g2.get('origin_place_id') === 'ChIJhotel' && g2.get('travelmode') === 'transit', '다른 날 구간은 앞 장소에서 · 이름+장소 번호: ' + r[2]);
  ok(q(r[3]).get('destination') === '34.67,135.5', '장소 번호가 없으면 좌표: ' + r[3]);
  ok(/google\.com\/maps\/dir/.test(r[4]) && /google\.com\/maps\/dir/.test(r[5]), '후쿠오카도 구글(예전엔 우리나라로 봐 네이버): ' + r[4] + ' ' + r[5]);
  ok(/google\.com\/maps\/dir/.test(r[6]), '네이버 길찾기 단추도 외국이면 구글: ' + r[6]);
  ok(/map\.naver\.com/.test(r[7]) && /map\.naver\.com/.test(r[8]), '우리나라는 그대로 네이버: ' + r[7] + ' ' + r[8]);
  await page.evaluate(() => { const d = new Date(), t = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pg', name: '오사카', start: t, nd: 2, at: 1, u: 1, it: [{ id: 'g1', d: 0, t: '10:00', n: '호텔 닛코 오사카', k: 'stay', lat: 34.6745, lng: 135.4985, gid: 'ChIJhotel' }, { id: 'g2', d: 0, t: '12:00', n: '이치란 도톤보리점', k: 'food', lat: 34.6687, lng: 135.5023, gid: 'ChIJichiran' }] }])); });
  await page.goto(BASE + '?plan=1&p=pg'); await sleep(1200);
  const L = await page.evaluate(() => { const U = []; window.open = u => { U.push(String(u)); return null; }; const B = [...document.querySelectorAll('.tv-lgo')]; B.forEach(b => b.click()); return { n: B.length, U }; });
  const last = L.U.find(u => /ChIJichiran/.test(u)) || '';
  ok(L.n >= 2 && last && !q(last).has('origin') && L.U.every(u => /google\.com\/maps\/dir/.test(u)), '오늘 일정 화면 구간 줄 길찾기 = 구글 · 지금 위치에서: ' + JSON.stringify(L));
  noErr(page, '구글 길찾기');
});

await test('외국 가게 창 = 그 나라 말 이름·주소 · 누르면 크게 (판 -569)', async page => {
  await page.route(/places\.googleapis\.com\/v1\/places\/GM1\?/, r => /languageCode=ja/.test(r.request().url())
    ? r.fulfill({ contentType: 'application/json', body: JSON.stringify({ displayName: { text: '丸萬' }, formattedAddress: '日本、〒605-0074 京都府京都市東山区祇園町南側' }) })
    : r.fulfill({ contentType: 'application/json', body: JSON.stringify(GP547) }));
  await page.goto(BASE + '?my=1'); await sleep(400);
  const L = await page.evaluate(() => [__T.gLocLang(35.0045, 135.7699), __T.gLocLang(33.59, 130.42), __T.gLocLang(37.55, 126.97), __T.gLocLang(35.1, 129.04), __T.gLocLang(25.03, 121.56), __T.gLocLang(22.28, 114.16), __T.gLocLang(29.05, 110.48), __T.gLocLang(16.05, 108.2), __T.gLocLang(13.75, 100.5), __T.gLocLang(31.6, 130.56), __T.gLocLang(26.21, 127.68), __T.gLocLang(34.39, 132.46), __T.gLocLang(32.75, 129.87), __T.gLocLang(34.2, 129.29), __T.gLocLang(45.75, 126.65), __T.gLocLang(41.8, 123.4), __T.gLocLang(37.24, 131.87), __T.gLocLang(43.06, 141.35), __T.gLocLang(31.23, 121.47)]);
  ok(JSON.stringify(L) === JSON.stringify(['ja', 'ja', '', '', 'zh-TW', 'zh-HK', 'zh-CN', 'vi', 'th', 'ja', 'ja', 'ja', 'ja', 'ja', 'zh-CN', 'zh-CN', '', 'ja', 'zh-CN']), '나라 말 고르기(교토·후쿠오카·가고시마·나하·히로시마·나가사키·쓰시마·삿포로 일본어, 서울·부산·독도 없음, 하얼빈·선양·상하이 중국어, 대만·홍콩·다낭·방콕): ' + JSON.stringify(L));
  await page.evaluate(() => localStorage.setItem('tripPlans', JSON.stringify([{ id: 'pgm', name: '교토 시험', start: '2027-03-02', nd: 1, at: 1, u: 1, it: [
    { id: 'a1', d: 0, t: '12:00', n: '기온', k: 'spot', lat: 35.0037, lng: 135.7750, m: '' }, { id: 'a2', d: 0, t: '', n: '마루만', k: 'food', lat: 35.0045, lng: 135.7699, m: '', gid: 'GM1', gat: Date.now() }] }])));
  await page.goto(BASE + '?plan=1&p=pgm'); await sleep(1500);
  await page.evaluate(() => { const e = document.querySelector('.tv-tl .tv-it[data-iid="a2"] .tv-c > *'); e.scrollIntoView({ block: 'center' }); }); await sleep(200);
  const b2 = await page.evaluate(() => { const e = document.querySelector('.tv-tl .tv-it[data-iid="a2"] .tv-c > *'); const r = e.getBoundingClientRect(); return { x: r.left + 30, y: r.top + 12 }; });
  await page.mouse.click(b2.x, b2.y); await sleep(1200);
  const v = await page.evaluate(() => { const b = document.querySelector('.sheet-bg .gp-loc'); return b && { t: b.textContent, lang: b.getAttribute('lang'), before: !!(b.nextElementSibling && b.nextElementSibling.classList.contains('gp-go')) }; });
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  ok(v && /일본어 이름/.test(v.t) && /丸萬/.test(v.t) && /京都府/.test(v.t) && v.lang === 'ja' && v.before, '구글 정보 밑에 일본어 이름·주소: ' + JSON.stringify(v));
  await page.click('.sheet-bg .gp-loc'); await sleep(300);
  const g = await page.evaluate(() => { const b = document.querySelector('.gp-big'); return b && { t: b.textContent, fs: parseFloat(getComputedStyle(b.querySelector('.gp-bign')).fontSize), top: [...document.querySelectorAll('.sheet-bg')].pop() === b }; });
  if (process.env.SHOT2) await page.screenshot({ path: process.env.SHOT2 });
  ok(g && /丸萬/.test(g.t) && g.fs >= 40 && g.top, '누르면 화면 가득 크게: ' + JSON.stringify(g));
  await page.click('.gp-big'); await sleep(200);
  ok(await page.evaluate(() => !document.querySelector('.gp-big') && !!document.querySelector('.sheet-bg .gp-loc')), '누르면 닫히고 장소 창은 그대로');
  noErr(page, '현지어 이름');
});

// ─── 2026-12-27: 규칙은 지침(CLAUDE.md)·방향·점검 셋 + 기능마다 정한 것 (예전 '규칙 메모 한 장' 시험 대신) ───
await test('규칙 문서 셋 · CLAUDE.md 200줄 아래 · 꼭 있을 말 · 적힌 함수가 코드에 있음 · 기능마다 정한 것이 안 사라짐', async page => {
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
  const c = rd('CLAUDE.md'), n = c.split('\n').length, src = rd('index.html') + rd('runapp/native.js');
  ok(n < 200, 'CLAUDE.md는 200줄 아래여야 해요. 기능 이야기는 docs/기능결정.md로: ' + n);
  const long = c.split('\n').filter(l => l.length > 400); ok(!long.length, 'CLAUDE.md 한 줄이 너무 길어요(400자까지): ' + long.map(l => l.slice(0, 40)).join(' / '));
  const must = ['물었으면', '멈추라고 했으면', '되돌리기를 넣어라', '직접 확인한 것만', '제대로 해', '제대로 했어?', '경고', 'docs/방향.md', 'docs/점검.md', 'docs/기능결정.md', '점검자', 'UI_VER', 'UI_NOTES', 'recMerge', 'photoPut', 'planSave', 'failSheet', 'recOff', 'debug.keystore', 'hideEnds', 'here-native', 'rooms/mpderr'];
  const lost = must.filter(w => !c.includes(w)); ok(!lost.length, 'CLAUDE.md에 꼭 있어야 할 말이 빠졌어요: ' + lost.join(' / '));
  const tab = c.slice(c.indexOf('## 새로 짤 때 꼭 쓰는 함수')), fn = [...tab.matchAll(/`(?:await )?([A-Za-z]\w{3,})/g)].map(m => m[1]), gone = fn.filter(f => !src.includes(f));
  ok(fn.length > 20 && !gone.length, 'CLAUDE.md 표의 함수가 코드에 없어요(이름이 바뀌었으면 표도): ' + gone.join(' / '));
  ok(/## 1\. 왜 만드나/.test(rd('docs/방향.md')) && /하지 않기로 한 것/.test(rd('docs/방향.md')), 'docs/방향.md가 비었거나 바뀌었어요');
  ok((rd('docs/점검.md').match(/^- \[ \]/gm) || []).length >= 30, 'docs/점검.md의 확인할 것이 줄었어요');
  const d = rd('docs/기능결정.md'), k = (d.match(/^- /gm) || []).length; ok(k >= 240, '기능마다 정한 것이 줄었어요(지우지 말고 고칠 것): ' + k);
  const dead = [rd('.claude/settings.json'), rd('.claude/hooks/recall.py'), rd('.claude/hooks/warn-rule.py')].filter(t => /정한것\.md|일하는법-/.test(t)), rv = rd('.github/workflows/revert.yml'); ok(!dead.length, '없어진 문서를 읽는 장치가 있어요');
  ok(rv.includes("':(exclude)정한것.md'") && !rv.includes('일하는법-') && />> docs\/기록\.md/.test(rv), '되돌리기: 지운 정한것.md가 예전 판에서 되살아나지 않고, 되돌림 줄은 docs/기록.md에');
});

await test('다시 켜지 말 것·바꾸지 말 것 지킴이 (다음 갈 곳·짐작 이름·여행 목록 400·옛 키 목록·집 가리기·서명 열쇠)', async page => {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ok(/^var NEXT_OFF = true;/m.test(src), '다음 갈 곳은 꺼 둬야 해요(판 -560, 사용자가 원할 때만 켬)');
  ok(/^var PB_GUESS = false;/m.test(src), '짐작한 장소 이름은 꺼 둬야 해요(판 -524)');
  const am = src.match(/^var ALB_MAX = (\d+);/m); ok(am && +am[1] >= 400, '여행 목록은 400개까지 남겨야 해요(판 -458)');
  ok(!/ls\.set\('albums',[^\n]*\.slice\(0, \d+\)/.test(src), '여행 목록을 숫자로 잘라 저장하면 오래된 여행이 사라져요(판 -458, ALB_MAX로)');
  ok(src.includes("var MD_KEYS_OLD = ['track:', 'trackName:', 'walkMode:', 'walkPlaces:', 'walkSpots:', 'walkGuide:', 'walkAlbum:', 'walkNote:', 'walkSplits:', 'walkSteps:', 'walkGoal:', 'walkGoalDone:', 'walkSplitSteps:', 'trackOrig:', 'walkGolf:', 'walkForm:', 'walkWatch:', 'walkOfficial:', 'walkHr:', 'walkSeries:', 'walkCover:', 'walkWhere:', 'walkWx:', 'walkTarget:', 'walkSummits:', 'walkPhOrder:'];"), 'MD_KEYS_OLD는 고치지 말 것(판 -339)');
  ok(!/ls\.get\('hideEnds', false\)/.test(src) && (src.match(/ls\.get\('hideEnds', true\)/g) || []).length >= 3, '집 가리기는 기본으로 켜져 있어야 해요');
  const ks = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'runapp/debug.keystore'))).digest('hex');
  ok(ks === '54290b318338342bd91ff0bb0029b2c741432025bea9ddfddabe026653d0f55e', '앱 서명 열쇠(runapp/debug.keystore)가 바뀌면 예전 앱 위에 새 APK가 설치되지 않아요(일부러 바꿀 땐 사용자에게 묻고 이 해시도 같이)');
});

// ─── 판 -646 여행 완성판: 숨김 기본 · 결제 다리 없으면 '준비 중' · 산 여행만 열쇠 없이 중계 /book으로 포토북 글 ───
await test('여행 완성판 · 숨김 기본 · 결제 다리 없으면 준비 중 · 산 여행만 중계로 포토북 글 (판 -646)', async page => {
  let sent = null;
  await page.route(u => /run\.app\/book$/.test(u.href), async route => { sent = JSON.parse(route.request().postData() || '{}');
    return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ content: [{ type: 'text', text: '{"title":"큐슈"}' }], usage: {} }) }); });
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => {
    const off = __T.fullSheet('trip1') === null && !__T.fullAi('trip1');
    __T.fullCfg(true);
    const noBridge = await __T.fullBuy('trip1'), failTxt = document.body.innerText.includes('아직 살 수 없어요'); document.querySelectorAll('.sheet-bg').forEach(b => b.remove());
    window.MD_BILL = { buy: async () => ({ cancel: 1 }) }; const cancel = await __T.fullBuy('trip1'), cancelQuiet = !document.querySelector('.sheet-bg');
    window.MD_BILL = { buy: async o => ({ ok: true, token: 'tok_' + o.sku + '_' + 'a'.repeat(24) }) };
    const sh = __T.fullSheet('trip1'), price = sh && /4,900원에 완성판 열기/.test(sh.innerText); if (sh) sh.remove();
    const bought = await __T.fullBuy('trip1'), own = __T.fullOwn('trip1'), ai = __T.fullAi('trip1'), other = __T.fullAi('trip2');
    const res = await __T.fullBookAi('trip1', [{ type: 'text', text: '포토북 글' }]);
    __T.fullCfg(false);
    return { off, noBridge, failTxt, cancel, cancelQuiet, price, bought, own, ai, other, title: res.content[0].text };
  });
  ok(r.off, '기본은 숨김(완성판 창·AI 없음)');
  ok(r.noBridge === false && r.failTxt, '결제 다리가 없으면 사지 않고 준비 중 창: ' + JSON.stringify(r));
  ok(r.cancel === false && r.cancelQuiet, '결제를 그만두면 창 없이 그대로');
  ok(r.price && r.bought && r.own && r.ai && !r.other, '산 여행만 열림(다른 여행은 아님): ' + JSON.stringify(r));
  ok(sent && /^tok_trip_full_a+$/.test(sent.tok) && /^f[a-z0-9]{1,16}$/.test(sent.pid || '') && sent.content[0].text === '포토북 글' && sent.d && /큐슈/.test(r.title), '중계 /book에 구매 토큰과 글을 보냄: ' + JSON.stringify(sent));
  ok(!page.errs.length, '오류: ' + page.errs.join(' | '));
});

// ─── 판 -649 완성판 시험: 개발자 계정으로 로그인한 휴대폰에만 보이고 결제 없이 '시험으로 열기' · 다른 사람은 그대로 숨김 ───
await test('여행 완성판 시험 · 개발자 계정에만 보임 · 결제 없이 시험으로 열기 (판 -649)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => {
    const before = { vis: __T.fullVis(), sheet: __T.fullSheet('trip7') === null };
    localStorage.setItem('cloudRt', JSON.stringify({ uid: 'u1', email: 'someone@example.com' })); const other = __T.fullTester();
    localStorage.setItem('cloudRt', JSON.stringify({ uid: 'u2', email: 'SeongsikGo69@gmail.com' }));
    const me = __T.fullTester(), sh = __T.fullSheet('trip7'), btn = sh && [...sh.querySelectorAll('button')].find(b => /시험으로 열기/.test(b.textContent)), note = sh && /개발자 계정에만 보여요/.test(sh.innerText);
    window.__pbOpened = 0; if (btn) { try { btn.click(); } catch {} }
    const own = __T.fullOwn('trip7'), ai = __T.fullAi('trip7'), test = (JSON.parse(localStorage.getItem('fullOwn') || '{}').trip7 || {}).token;
    localStorage.removeItem('cloudRt');
    return { before, other, me, btn: !!btn, note, own, ai, test, after: __T.fullVis() };
  });
  ok(!r.before.vis && r.before.sheet, '로그인 안 한 휴대폰엔 숨김: ' + JSON.stringify(r.before));
  ok(!r.other && r.me, '개발자 계정만 시험 대상(대소문자 무시): ' + JSON.stringify([r.other, r.me]));
  ok(r.btn && r.note && r.own && r.ai && r.test === 'test', '결제 없이 시험으로 열기 → 이 여행 열림: ' + JSON.stringify(r));
  ok(!r.after, '로그아웃하면 다시 숨김');
});

// ─── 판 -633 옛날 사진: 앨범을 넘기며 다시 찍은 사진 짐작 · 그때로 옮기기 · 다른 기능(목록 밖 pastTrips)에서 빠짐 · 원래 자리로 되돌리기 ───
await test('옛날 사진 · 다시 찍은 사진은 짐작만 하고 누를 때 그때로 · 지도·통계에선 빠짐 · 되돌리기 (판 -633)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-03-12T10:00:00+09:00').getTime(), home = [37.50, 127.03];
    const A = 'alb632', P = 'pr632', B = 'br632', tr = (id, a) => { const L = []; for (let i = 0; i <= 40; i++) L.push([home[0], home[1] + i * 1e-6, a + i * M]); set('track:' + id, L); set('walkMode:' + id, 'daily'); set('trackName:' + id, id); };
    tr(P, t0); tr(B, t0 + 864e5);
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 72; const x = cv.getContext('2d');
    const draw = (seed, same) => { const R = n => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 * n; };
      x.fillStyle = same ? '#7a8a6a' : `hsl(${R(360)},${30 + R(50)}%,${25 + R(50)}%)`; x.fillRect(0, 0, 96, 72);
      for (let k = 0; k < 7; k++) { x.fillStyle = same ? `hsl(${100 + k * 3},40%,${40 + k}%)` : `hsl(${R(360)},${R(80)}%,${R(90)}%)`; same ? x.fillRect(10 + k * 10 + R(2), 10, 8, 50) : x.fillRect(R(80), R(60), 10 + R(50), 10 + R(40)); } };
    const put = async (id, t, ts, seed, same, h) => { draw(seed, same); const c2 = document.createElement('canvas'); c2.width = 640; c2.height = h || 480; c2.getContext('2d').drawImage(cv, 0, 0, 640, c2.height); const bl = await new Promise(z => c2.toBlob(z, 'image/jpeg', 0.9)); await __T.photoPut({ id, t, ts, lat: home[0], lng: home[1], thumb: cv.toDataURL('image/jpeg', 0.8), blob: bl }); };
    const N = 'nw683'; tr(N, t0 + 2 * 864e5); for (let i = 0; i < 8; i++) await put('on' + i, N, t0 + 2 * 864e5 + i * 25000, 17 + i * 131, false);   // 판 -683 같은 사진이라도 자르지 않은(카메라 비율) 요즘 사진 = 밥상 사진
    const fn = (await __T.oldFind([N])).length;
    for (let i = 0; i < 8; i++) await put('op' + i, P, t0 + i * 25000, 17 + i * 131, false, [410, 556, 395, 590, 457, 510, 410, 556][i]);          // 앨범을 넘기며 다시 찍고 손으로 잘라 낸 서로 다른 사진
    for (let i = 0; i < 8; i++) await put('ob' + i, B, t0 + 864e5 + i * 25000, 5, true);             // 같은 장면 연속 사진(짐작하면 안 됨)
    const fp = (await __T.oldFind([P])).map(p => p.id).sort(), fb = (await __T.oldFind([B])).map(p => p.id);
    const ps = await __T.photoList(P), id = await __T.oldMake(ps, { y: 1985, m: 5, p: 'm' }, '큰집 잔치');
    const moved = await __T.photoList(id), left = await __T.photoList(P);
    const elsewhere = (await __T.phElsewhere(ps.map(p => p.id), P)).size;   // 클라우드 맞추기가 옮긴 사진을 '잃은 사진'으로 보지 않게
    const inList = __T.pastTrips().some(y => y.t === id), inMine = __T.pastTrips({ old: 1 }).some(y => y.t === id);
    const yr = moved.map(p => new Date(p.ts).getFullYear()), gone = __T.phGoneTsOf(P), blocks = ps.every(p => gone.some(h => Math.abs(h - p.ts) < 3000));
    const isOld = __T.isOld(id), when = __T.oldInfo(id), back = await __T.oldBack(id), again = await __T.photoList(P);
    return { fn, fp, fb, id, isOld, when, elsewhere, gone2: __T.isOld(id), moved: moved.length, left: left.length, inList, inMine, yr, noLL: moved.every(p => p.lat == null), ots: moved.every(p => p.ots > 1.7e12),
      blocks, back, again: again.length, againTs: again.every(p => p.ts >= t0 && p.ts < t0 + 864e5 && p.lat != null && !p.old), freed: !__T.phGoneTsOf(P).some(h => ps.some(p => Math.abs(h - p.ts) < 3000)) };
  });
  ok(r.fp.length === 8, '앨범을 넘기며 다시 찍은 서로 다른 사진 8장은 옛날 사진 같다고 짐작해야 해요: ' + r.fp.length);
  ok(r.fn === 0, '자르지 않은 요즘 사진은 서로 달라도 옛날 사진으로 짐작하면 안 돼요(판 -683): ' + r.fn);
  ok(r.fb.length === 0, '같은 장면 연속 사진은 옛날 사진으로 짐작하면 안 돼요: ' + r.fb.length);
  ok(r.isOld && r.when.y === 1985 && r.moved === 8 && r.left === 0, '옛날 기록으로 옮겨야 해요: ' + JSON.stringify([r.isOld, r.when, r.moved, r.left]));
  ok(!r.inList && r.inMine, '옛날 기록은 지도·통계(pastTrips())엔 안 나오고 내 MPD 목록(pastTrips({old:1}))에만: ' + JSON.stringify([r.inList, r.inMine]));
  ok(r.yr.every(y => y === 1985) && r.noLL && r.ots, '옛날 사진은 그때 시각·다시 찍은 자리 없이·다시 찍은 시각은 ots로: ' + JSON.stringify(r.yr));
  ok(r.blocks, '원래 기록에 사진첩이 다시 넣지 않게 다시 찍은 시각을 막아야 해요');
  ok(r.elsewhere === 8, '옮긴 사진은 다른 기록에 있다고 알아야 클라우드 맞추기가 원래 여행으로 되돌리지 않아요: ' + r.elsewhere);
  ok(r.back === null && r.again === 8 && r.againTs && r.freed, '되돌리면 원래 기록·시각·자리로, 막아 둔 시각도 풀어야 해요: ' + JSON.stringify([r.back, r.again, r.againTs, r.freed]));
  await page.goto(BASE + '?my=1'); await sleep(300);
  const id2 = await page.evaluate(async () => { const ps = await __T.photoList('pr632'); return __T.oldMake(ps, { y: 1985, p: 'y' }, ''); });
  await page.goto(BASE + '?my=1&t=' + id2); await sleep(700);
  const v = await page.evaluate(() => ({ h: (document.querySelector('.od-h') || {}).textContent, n: document.querySelectorAll('.od-g img').length, txt: document.body.innerText }));
  ok(v.n === 8 && /1985년/.test(v.txt) && !/°/.test(v.txt), '옛날 기록 화면엔 그때 연도와 사진, 날씨 없이: ' + JSON.stringify([v.h, v.n]));
  ok(!page.errs.length, '오류: ' + page.errs.join(' | '));
});

// ─── 판 -645 옛날 사진 '앨범 한 권 30분': 여러 장을 넣으면 같은 날 사진끼리 묶어 묶음마다 언제 · 뺀 사진은 다음 묶음 · 방금 넣은 해 ───
await test('옛날 사진 · 같은 날끼리 묶음마다 언제 · 뺀 사진은 다음 묶음으로 · 방금 넣은 해 (판 -645)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const g = await page.evaluate(async () => { const cv = document.createElement('canvas'); cv.width = 96; cv.height = 72; const x = cv.getContext('2d'), t0 = new Date('2026-12-19T10:00:00+09:00').getTime();
    const mk = async (id, i, hue, k) => { x.fillStyle = `hsl(${hue},45%,55%)`; x.fillRect(0, 0, 96, 72); x.fillStyle = `hsl(${hue + 8},50%,30%)`; x.fillRect(20 + k * 3, 14, 40, 44); x.fillStyle = '#eee'; x.fillRect(0, 60, 96, 12);
      const blob = await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.9)); return { id, ts: t0 + i * 20000, blob, thumb: cv.toDataURL('image/jpeg', 0.8) }; };
    const L = []; for (let i = 0; i < 4; i++) L.push(await mk('ga' + i, i, 25, i)); for (let i = 0; i < 4; i++) L.push(await mk('gb' + i, 4 + i, 215, i));
    window.__oldL = L; const G = await __T.oldGroups(L);
    // 서로 다른 인화 사진만(닮은 것 없음) → 예전처럼 한 묶음
    const R = []; for (let i = 0; i < 6; i++) R.push(await mk('gr' + i, 20 + i, (i * 67) % 360, (i * 5) % 9));
    const one = await __T.oldGroups(R.map((p, i) => ({ ...p, ts: p.ts + i * 600000 })));
    return { G: G.map(x => x.map(p => p.id).join(',')), one: one.length };
  });
  ok(g.G.length === 2 && g.G[0] === 'ga0,ga1,ga2,ga3' && g.G[1] === 'gb0,gb1,gb2,gb3', '닮은 사진끼리 두 묶음: ' + JSON.stringify(g.G));
  ok(g.one === 1, '서로 멀리 떨어져 찍은 사진은 한 장짜리 묶음으로 쪼개지 않고 한 번에(예전처럼): ' + g.one);
  await page.evaluate(() => { localStorage.setItem('oldYears', JSON.stringify([])); __T.oldSort(window.__oldL, { files: 1 }); });
  await page.waitForFunction(() => /같은 날 사진 같아요 · 4장/.test(document.querySelector('.sheet h2')?.textContent || ''), null, { timeout: 15000 });
  const s1 = await page.evaluate(() => ({ sub: document.querySelector('.sheet .sub')?.textContent || '', tiles: document.querySelectorAll('.od-sg .od-t.on').length, btn: [...document.querySelectorAll('.sheet button')].map(b => b.textContent).join('|') }));
  ok(/8장 중 1번째 묶음/.test(s1.sub) && /모두 2묶음/.test(s1.sub) && s1.tiles === 4 && /넣고 다음 묶음/.test(s1.btn), '첫 묶음 화면: ' + JSON.stringify(s1));
  await page.evaluate(() => { document.querySelectorAll('.od-sg .od-t')[3].click(); const y = document.querySelector('.sheet input[aria-label="연도"]'); y.value = '1985'; y.dispatchEvent(new Event('input')); [...document.querySelectorAll('.sheet button')].find(b => b.textContent === '넣고 다음 묶음').click(); });
  await page.waitForFunction(() => /같은 날 사진 같아요 · 1장/.test(document.querySelector('.sheet h2')?.textContent || ''), null, { timeout: 8000 });
  const s2 = await page.evaluate(() => ({ chip: [...document.querySelectorAll('.sheet .od-c')].some(b => b.textContent === '1985년'), id: document.querySelector('.od-sg img')?.dataset.pid }));
  ok(s2.chip && s2.id === 'ga3', '뺀 사진은 바로 다음 묶음(그 사진만) · 방금 넣은 해 1985년: ' + JSON.stringify(s2));
  await page.evaluate(() => [...document.querySelectorAll('.sheet button')].find(b => b.textContent === '언제인지 모르겠어요').click());
  await page.waitForFunction(() => /같은 날 사진 같아요 · 4장/.test(document.querySelector('.sheet h2')?.textContent || '') && document.querySelector('.od-sg img')?.dataset.pid === 'gb0', null, { timeout: 8000 });
  await page.evaluate(() => { [...document.querySelectorAll('.sheet .od-c')].find(b => b.textContent === '1985년').click(); [...document.querySelectorAll('.sheet button')].find(b => b.textContent === '옛날 사진으로 넣기').click(); });
  await page.waitForURL(/[?&]t=old_/, { timeout: 8000 }); await sleep(500);
  const r = await page.evaluate(async () => { const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k.startsWith('walkOld:')) continue; const t = k.slice(8); out.push({ w: JSON.parse(localStorage.getItem(k)), n: (await __T.photoList(t)).length }); }
    return out.sort((a, b) => (a.w.y || 0) - (b.w.y || 0) || a.n - b.n); });
  ok(JSON.stringify(r.map(x => [x.w.u ? 'u' : x.w.y, x.n])) === JSON.stringify([['u', 1], [1985, 3], [1985, 4]]), '묶음마다 옛날 기록 하나(사건) · 모르는 건 모음에: ' + JSON.stringify(r));
  ok(!page.errs.length, '오류: ' + page.errs.join(' | '));
});

await test('여행 결과 · 가게 가는 길 거리 사진은 가게 카드에 안 섞임 (판 -583)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-11T17:00:00+09:00').getTime(), id = 'osk581', tr = [];
    const G = [34.6688, 135.5011], R = [34.6688, 135.5050];   // 글리코 앞 → 350m 동쪽 스키야키 가게
    for (let i = 0; i <= 150; i++) { const f = Math.min(1, Math.max(0, (i - 30) / 70)); tr.push([G[0], G[1] + (R[1] - G[1]) * f, t0 + i * M, 5]); }
    set('track:' + id, tr); set('walkMode:' + id, 'travel');
    set('walkSpots:' + id, [{ k: 'stay', n: '글리코', lat: G[0], lng: G[1], ts: t0, te: t0 + 30 * M }, { k: 'stay', n: '스키야키', lat: R[0], lng: R[1], ts: t0 + 100 * M, te: t0 + 150 * M }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, la, ln) => { x.fillStyle = '#' + ((n * 4321 + 7) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'o581_' + n, t: id, ts: t0 + m * M, lat: la, lng: ln, thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    await add(1, 10, G[0], G[1]);                       // 글리코에서
    await add(2, 88, R[0], R[1] - 0.0019); await add(3, 95, R[0], R[1] - 0.0018);   // 가게 15분 앞 · 두 곳 사이 거리(양쪽 160m 넘게)
    await add(4, 110, R[0], R[1]); await add(5, 130, R[0] + 0.0004, R[1]);         // 가게 안(실내 GPS 조금 튐)
    const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id)));
    const card = n => (d.sp.find(s => s.n === n) || { ph: [] }).ph.map(p => p.id.slice(5)).sort().join();
    return { glico: card('글리코'), sukiyaki: card('스키야키'), leg: d.legs.flatMap(l => l ? l.ph.map(p => p.id.slice(5)) : []).sort().join() };
  });
  ok(r.sukiyaki === '4,5', '가게 카드엔 가게 안 사진만: ' + JSON.stringify(r));
  ok(r.leg === '2,3' && r.glico === '1', '가는 길 거리 사진은 이동 줄에: ' + JSON.stringify(r));
  // 점검자 1: 그날 마지막 곳(저녁 가게)을 나와 8·12분 뒤 200m 거리 사진 · 첫 곳 들어가기 10분 전 200m 사진도 곳 카드에 안 들어감
  const r2 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-11T19:00:00+09:00').getTime(), id = 'osk583e', tr = [];
    const R = [34.6688, 135.5050]; for (let i = 0; i <= 60; i++) tr.push([R[0], R[1], t0 + i * M, 5]);
    set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('walkSpots:' + id, [{ k: 'stay', n: '저녁', lat: R[0], lng: R[1], ts: t0 + 10 * M, te: t0 + 60 * M }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, la, ln) => { x.fillStyle = '#' + ((n * 2711 + 3) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'e583_' + n, t: id, ts: t0 + m * M, lat: la, lng: ln, thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    await add(1, 0, R[0], R[1] - 0.0022);                 // 들어가기 10분 전 200m
    await add(2, 30, R[0], R[1]);                          // 가게 안
    await add(3, 68, R[0], R[1] + 0.0022); await add(4, 72, R[0], R[1] + 0.0025);   // 나와서 8·12분 뒤 200~230m
    const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id)));
    const all = d.sp.flatMap(s => s.ph).concat(d.legs.flatMap(l => l ? l.ph : []), d.rest, d.restB).map(p => p.id).length;
    return { card: (d.sp.find(s => s.n === '저녁') || { ph: [] }).ph.map(p => p.id.slice(5)).join(), all };
  });
  ok(r2.card === '2' && r2.all === 4, '첫·마지막 곳도 가게 안 사진만, 사진은 안 빠짐: ' + JSON.stringify(r2));
  noErr(page, '가게 카드 사진');
});

await test('여행 결과 · 시내 밤: 한 가게는 한 카드, 저녁 가게 카드엔 저녁 사진만, 거리 사진은 이동 줄 (판 -585)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-11T17:00:00+09:00').getTime(), id = 'osk585';
    const E = [34.6690, 135.5030], S = [34.6688, 135.5050], A = [34.6740, 135.5040], W = i => [34.6688 + 0.0004 * Math.sin(i), 135.5050 + 0.0030 * Math.cos(i / 2)];   // 에비스 간판 · 스키야키 · 아게텐카 · 저녁 뒤 거리 걷기(가게에서 100~300m)
    const tr = []; for (let m = 90; m <= 362; m++) { const q = m < 100 ? E : m < 165 ? S : m < 325 ? W(m) : A; tr.push([q[0], q[1], t0 + m * M, 5]); }
    set('track:' + id, tr); set('walkMode:' + id, 'travel');
    set('walkSpots:' + id, [{ k: 'stay', lat: E[0], lng: E[1], ts: t0 + 94 * M, te: t0 + 95 * M }, { k: 'stay', lat: E[0] + 0.0016, lng: E[1], ts: t0 + 95.5 * M, te: t0 + 99 * M },
      { k: 'stay', lat: S[0], lng: S[1], ts: t0 + 100 * M, te: t0 + 327 * M },   // 저녁 + 그 앞 거리를 걸은 시간까지 한 머묾으로 합쳐짐(실제 오사카 6:40~10:27)
      { k: 'stay', lat: A[0], lng: A[1], ts: t0 + 327.5 * M, te: t0 + 335 * M }, { k: 'stay', lat: A[0] + 0.0017, lng: A[1], ts: t0 + 337 * M, te: t0 + 350 * M }, { k: 'stay', lat: A[0] + 0.0003, lng: A[1], ts: t0 + 357 * M, te: t0 + 360 * M }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, q) => { x.fillStyle = '#' + ((n.charCodeAt(0) * 911 + n.length * 7 + m * 13) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'k585_' + n, t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    await add('e1', 94, E); await add('e2', 95, E); await add('e3', 96.5, E);
    for (let i = 0; i < 6; i++) await add('d' + i, 105 + i * 10, [S[0] + (i % 2) * 0.0001, S[1]]);
    for (let i = 0; i < 6; i++) await add('w' + i, 175 + i * 25, W(175 + i * 25));
    await add('a1', 328, A); await add('a2', 330, A); await add('a3', 338, A); await add('a4', 340, A); await add('a5', 345, A);
    const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id)));
    const cardOf = n => d.sp.findIndex(s => (s.ph || []).some(p => p.id === 'k585_' + n));
    const cardIds = n => ((d.sp[cardOf(n)] || {}).ph || []).map(p => p.id.slice(5)).sort().join();
    const legIds = d.legs.flatMap(l => l ? l.ph.map(p => p.id.slice(5)) : []).concat(d.rest.map(p => p.id.slice(5)));
    const all = d.sp.flatMap(s => s.ph || []).concat(d.legs.flatMap(l => l ? l.ph : []), d.rest, d.restB).length;
    return { din: cardIds('d0'), walkInLeg: ['w0', 'w1', 'w2', 'w3', 'w4', 'w5'].filter(n => legIds.includes(n)).length, a: new Set(['a1', 'a3', 'a5'].map(cardOf)).size, e: new Set(['e1', 'e3'].map(cardOf)).size, all,
      kinds: d.legs.map(l => l ? l.k : '-').join(''), sps: d.sp.map(s => new Date(s.ts).toISOString().slice(11, 16) + ':' + (s.ph || []).length).join(' '), n: d.sp.length };
  });
  if (process.env.SHOT) { await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)); set('track:osk585b', [[34.67, 135.50, new Date('2026-12-12T10:00:00+09:00').getTime(), 5], [34.671, 135.501, new Date('2026-12-12T11:00:00+09:00').getTime(), 5]]);
      ['osk585', 'osk585b'].forEach(i => { set('walkAlbum:' + i, 'album_585'); set('walkMode:' + i, 'travel'); set('walkTz:' + i, 'Asia/Tokyo'); }); set('albums', [{ id: 'album_585', name: '오사카', days: ['osk585', 'osk585b'], last: Date.now() }]); location.href = './?my=1&t=album_585'; });
    await sleep(2500);
    await page.evaluate(() => { const e = document.querySelector('.ts-sc'); e && e.scrollIntoView({ block: 'start' }); }); await sleep(800);
    await page.screenshot({ path: process.env.SHOT, fullPage: true }); }
  ok(r.sps.split(' ').filter(x => !/:0$/.test(x)).length === 3, '사진 카드는 에비스·스키야키·아게텐카 셋(그날 마지막 사진 없는 곳은 숙소일 수 있어 따로 둠 — 점검자 6): ' + r.sps);
  // 점검자 1·4: 놀이공원처럼 넓은 곳(머문 시간 안 사진이 무리 앞뒤로 흩어짐)은 그대로 · 100m 떨어진 옆 가게(20분 뒤)는 따로
  const r3 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-12T10:00:00+09:00').getTime(), id = 'usj585';
    const P = [34.6654, 135.4323], K1 = [34.6680, 135.5000], K2 = [34.6698, 135.5000];
    const at = m => m < 150 ? [P[0] + 0.003 * Math.sin(((m - 10) / 20) * 2), P[1] + 0.003 * Math.cos(((m - 10) / 20) * 3)] : m < 200 ? [P[0] + 0.002, P[1] + 0.002] : [P[0] - 0.003 * Math.sin((m - 200) / 30), P[1] - 0.003 * Math.cos((m - 200) / 30)];   // 놀이공원 안을 사진 찍은 곳 따라 돌아다님
    const tr = []; for (let m = 0; m <= 600; m++) { const q = m < 420 ? at(m) : m < 500 ? K1 : K2; tr.push([q[0], q[1], t0 + m * M, 5]); }
    set('track:' + id, tr); set('walkMode:' + id, 'travel');
    set('walkSpots:' + id, [{ k: 'stay', lat: P[0], lng: P[1], ts: t0, te: t0 + 420 * M }, { k: 'stay', lat: K1[0], lng: K1[1], ts: t0 + 460 * M, te: t0 + 500 * M }, { k: 'stay', lat: K2[0], lng: K2[1], ts: t0 + 515 * M, te: t0 + 560 * M }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, q) => { x.fillStyle = '#' + ((n.length * 99991 + m * 7919) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'u585_' + n, t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    for (let i = 0; i < 6; i++) await add('p' + i, 10 + i * 20, [P[0] + 0.003 * Math.sin(i * 2), P[1] + 0.003 * Math.cos(i * 3)]);
    for (let i = 0; i < 5; i++) await add('h' + i, 150 + i * 5, [P[0] + 0.002, P[1] + 0.002]);   // 해리 포터 구역(무리)
    for (let i = 0; i < 6; i++) await add('q' + i, 200 + i * 30, [P[0] - 0.003 * Math.sin(i), P[1] - 0.003 * Math.cos(i)]);
    await add('k1a', 470, K1); await add('k1b', 480, K1); await add('k2a', 520, K2); await add('k2b', 530, K2);
    const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id)));
    const cardOf = n => d.sp.findIndex(s => (s.ph || []).some(p => p.id === 'u585_' + n));
    return { park: (d.sp[cardOf('h0')] || { ph: [] }).ph.length, shops: cardOf('k1a') !== cardOf('k2a') };
  });
  ok(r3.park === 5 && r3.shops, '넓은 곳은 머문 구역(해리 포터 5장)만 카드, 돌아다니며 찍은 사진은 이동 줄(판 -592 사용자 \'일반화해봐\')·옆 가게는 따로: ' + JSON.stringify(r3)); ok(r.din === 'd0,d1,d2,d3,d4,d5', '저녁 가게 카드엔 저녁 사진만: ' + JSON.stringify(r));
  ok(r.walkInLeg === 6, '저녁 뒤 거리 사진은 이동 줄로: ' + JSON.stringify(r));
  ok(r.a === 1 && r.e === 1, '한 가게는 한 카드(실내 GPS 튐으로 나뉘지 않음): ' + JSON.stringify(r));
  ok(r.all === 20 && !/c/.test(r.kinds), '사진은 안 빠지고, 가까운 가게 사이는 차가 아님: ' + JSON.stringify(r));
  noErr(page, '시내 밤 카드');
});

await test('개발자에게 보내기 · 사진 그림 없이 길·머문 곳·사진 자리만 (판 -588)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(300);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), t0 = Date.now() - 864e5;
    set('track:dg1', [[34.66, 135.5, t0, 5], [34.67, 135.51, t0 + 6e5, 5]]); set('walkMode:dg1', 'travel'); set('trackName:dg1', '오사카 1일차'); set('walkAlbum:dg1', 'album_dg');
    set('walkSpots:dg1', [{ k: 'stay', lat: 34.66, lng: 135.5, ts: t0, te: t0 + 3e5 }]); set('albums', [{ id: 'album_dg', name: '오사카', days: ['dg1'], last: Date.now() }]);
    const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
    await __T.photoPut({ id: 'dgp1', t: 'dg1', ts: t0 + 1e5, lat: 34.661, lng: 135.501, thumb: cv.toDataURL('image/jpeg'), blob: bl, star: 1 });
    const o = await __T.diagData('album_dg'), txt = JSON.stringify(o);
    return { n: o.recs.length, tr: o.recs[0].tr.length, sp: o.recs[0].spots.length, ph: o.recs[0].ph[0], noImg: !/data:image|thumb|blob/.test(txt), album: o.album && o.album.name };
  });
  ok(r.n === 1 && r.tr === 2 && r.sp === 1 && r.album === '오사카', '여행 날·길·머문 곳이 들어감: ' + JSON.stringify(r));
  ok(r.ph && r.ph.lat === 34.661 && r.ph.star === 1 && r.noImg, '사진은 시각·자리만, 그림은 안 들어감: ' + JSON.stringify(r));
  noErr(page, '개발자에게 보내기');
});

await test('여행 결과 · 카드에서 바로 이름 남기기 → 곧바로 그 카드 제목, 되돌리기, 카드 묶음은 그대로 (판 -589)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-11T17:00:00+09:00').getTime(), id = 'osk589';
    const E = [34.6690, 135.5030], S = [34.6688, 135.5050], A = [34.6740, 135.5040], W = i => [34.6688 + 0.0004 * Math.sin(i), 135.5050 + 0.0030 * Math.cos(i / 2)];
    const tr = []; for (let m = 90; m <= 362; m++) { const q = m < 100 ? E : m < 165 ? S : m < 325 ? W(m) : A; tr.push([q[0], q[1], t0 + m * M, 5]); }
    set('track:' + id, tr); set('walkMode:' + id, 'travel');
    set('walkSpots:' + id, [{ k: 'stay', lat: E[0], lng: E[1], ts: t0 + 94 * M, te: t0 + 95 * M }, { k: 'stay', lat: E[0] + 0.0016, lng: E[1], ts: t0 + 95.5 * M, te: t0 + 99 * M },
      { k: 'stay', lat: S[0], lng: S[1], ts: t0 + 100 * M, te: t0 + 327 * M },
      { k: 'stay', lat: A[0], lng: A[1], ts: t0 + 327.5 * M, te: t0 + 335 * M }, { k: 'stay', lat: A[0] + 0.0017, lng: A[1], ts: t0 + 337 * M, te: t0 + 350 * M }, { k: 'stay', lat: A[0] + 0.0003, lng: A[1], ts: t0 + 357 * M, te: t0 + 360 * M }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, q) => { x.fillStyle = '#' + ((n.charCodeAt(0) * 911 + n.length * 7 + m * 13) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'k589_' + n, t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    await add('e1', 94, E); await add('e2', 95, E); await add('e3', 96.5, E);
    for (let i = 0; i < 6; i++) await add('d' + i, 105 + i * 10, [S[0] + (i % 2) * 0.0001, S[1]]);
    for (let i = 0; i < 6; i++) await add('w' + i, 175 + i * 25, W(175 + i * 25));
    await add('a1', 328, A); await add('a2', 330, A); await add('a3', 338, A); await add('a4', 340, A); await add('a5', 345, A);
    const look = async () => { const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id)));
      const card = n => d.sp.find(s => (s.ph || []).some(p => p.id === 'k589_' + n)) || {};
      return { din: (card('d0').ph || []).map(p => p.id.slice(5)).sort().join(), dn: __T.tsOwnName(card('d0')), an: __T.tsOwnName(card('a1')), en: __T.tsOwnName(card('e1')), cards: d.sp.filter(s => (s.ph || []).length).length, thin: d.sp.filter(s => !(s.ph || []).length && __T.tsOwnName(s)).length }; };
    const before = await look();
    // 저녁 가게 카드에서 남김 = 화면이 하는 것과 같은 값(그 카드 사진 시각·사진 가운데)
    const pick = async (n, nm) => { const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id))), c = d.sp.find(s => (s.ph || []).some(p => p.id === 'k589_' + n)), T = c.ph.map(p => p.ts), R = c.ph;
      const la = R.map(p => +p.lat).sort((x, y) => x - y)[R.length >> 1], ln = R.map(p => +p.lng).sort((x, y) => x - y)[R.length >> 1];
      return __T.recNameAt(id, { lat: la, lng: ln, ts: Math.min(...T), te: Math.max(...T), fr: 1 }, { n: nm, gid: 'g_' + n }); };
    let ev = 0; addEventListener('rec-named', () => ev++);
    const ok1 = await pick('d0', '스키야키 가게'), mid = await look();
    await pick('a1', '아게텐카'); const ok2 = await pick('a1', '아게텐카 본점'); const two = await look();
    const autoNamed = (JSON.parse(localStorage.getItem('walkSpots:' + id)) || []).filter(s => !s.fr && s.un).length, frN = (JSON.parse(localStorage.getItem('walkSpots:' + id)) || []).filter(s => s.fr).length;
    document.querySelector('.rn-undo button').click(); const undone = await look();
    return { before, mid, two, undone, ok1, ok2, ev, autoNamed, frN };
  });
  ok(r.ok1 && r.ok2 && r.mid.dn === '스키야키 가게', '카드에서 남긴 이름이 그 카드 제목: ' + JSON.stringify(r.mid));
  ok(r.mid.din === r.before.din && r.mid.cards === r.before.cards && !r.mid.thin, '이름을 남겨도 카드 사진·카드 수 그대로, 따로 이름 줄 없음: ' + JSON.stringify(r));
  ok(r.two.an === '아게텐카 본점' && r.frN === 2 && r.autoNamed === 0, '같은 카드에 다시 남기면 이름만 바뀜(이름표 하나), 저절로 남은 머묾은 안 건드림: ' + JSON.stringify(r));
  ok(r.undone.an === '아게텐카' && r.ev >= 4, '되돌리기는 앞 이름으로, 남기기·되돌리기마다 다시 그리라는 알림: ' + JSON.stringify(r));
  // 화면: 이름 없는 카드엔 '📍 이곳 이름 남기기', 남기면 다시 열지 않아도 곧바로 카드 제목
  await page.evaluate(() => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)); const W0 = JSON.parse(localStorage.getItem('walkSpots:osk589')).filter(s => !s.fr); set('walkSpots:osk589', W0);
    set('track:osk589b', [[34.67, 135.50, new Date('2026-12-12T10:00:00+09:00').getTime(), 5], [34.671, 135.501, new Date('2026-12-12T11:00:00+09:00').getTime(), 5]]);
    ['osk589', 'osk589b'].forEach(i => { set('walkAlbum:' + i, 'album_589'); set('walkMode:' + i, 'travel'); set('walkTz:' + i, 'Asia/Tokyo'); }); set('albums', [{ id: 'album_589', name: '오사카', days: ['osk589', 'osk589b'], last: Date.now() }]); location.href = './?my=1&t=album_589'; });
  await sleep(2500);
  if (process.env.SHOT0) { await page.evaluate(() => { const e = [...document.querySelectorAll('.ts-sc')].find(e => e.querySelector('img[data-pid="k589_d0"]')); e.scrollIntoView({ block: 'center' }); }); await sleep(500); await page.screenshot({ path: process.env.SHOT0 }); }
  const u = await page.evaluate(async () => { const adds = document.querySelectorAll('.ts-sc .sc-add').length;
    const c = [...document.querySelectorAll('.ts-sc')].find(e => e.querySelector('img[data-pid="k589_d0"]')); c.scrollIntoView({ block: 'start' });
    const btn = c.querySelector('.sc-add'), bt = btn && btn.textContent;
    const d = __T.tsTidy(__T.tsDayData('osk589', null, await __T.photoList('osk589'))), s = d.sp.find(q => (q.ph || []).some(p => p.id === 'k589_d0')), T = s.ph.map(p => p.ts);
    __T.recNameAt('osk589', { lat: s.ph[0].lat, lng: s.ph[0].lng, ts: Math.min(...T), te: Math.max(...T), fr: 1 }, { n: '스키야키 가게' });
    await new Promise(z => setTimeout(z, 900));
    const c2 = [...document.querySelectorAll('.ts-sc')].find(e => e.querySelector('img[data-pid="k589_d0"]'));
    return { adds, bt, title: c2 && (c2.querySelector('.sc-nm') || {}).textContent, still: !!(c2 && c2.querySelector('.sc-add')) }; });
  if (process.env.SHOT) { await page.evaluate(() => { const e = [...document.querySelectorAll('.ts-sc')].find(e => e.querySelector('img[data-pid="k589_d0"]')); e.scrollIntoView({ block: 'center' }); }); await sleep(500); await page.screenshot({ path: process.env.SHOT }); }
  ok(u.adds >= 2 && /이곳 이름 남기기/.test(u.bt || ''), '이름 없는 카드엔 이름 남기기: ' + JSON.stringify(u));
  ok(u.title === '스키야키 가게' && !u.still, '남기면 곧바로 카드 제목(다시 열지 않아도): ' + JSON.stringify(u));
  // 점검자 1·2: 한 카드로 합쳐지던 머묾 둘 사이에 이름표가 껴도 카드가 안 쪼개짐 · 길 점이 거의 없는 날(사진만)도 이름이 카드에
  const r2 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-13T12:00:00+09:00').getTime(), B = [34.70, 135.49];
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (id, n, m, q) => { x.fillStyle = '#' + ((n.charCodeAt(1) * 7919 + m * 131) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'm589_' + id + n, t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    const tr = []; for (let m = 0; m <= 120; m++) tr.push([B[0] + (m > 30 && m < 60 ? 0.0008 : 0), B[1], t0 + m * M, 5]);
    set('track:m589a', tr); set('walkMode:m589a', 'travel');
    set('walkSpots:m589a', [{ k: 'stay', lat: B[0], lng: B[1], ts: t0 + 5 * M, te: t0 + 30 * M }, { k: 'stay', lat: B[0] + 0.0008, lng: B[1], ts: t0 + 31 * M, te: t0 + 60 * M }]);
    for (let i = 0; i < 6; i++) await add('m589a', 'p' + i, 8 + i * 9, [B[0] + (i > 2 ? 0.0008 : 0), B[1]]);
    set('track:m589b', [[B[0], B[1], t0, 5]]); set('walkMode:m589b', 'travel');
    for (let i = 0; i < 4; i++) await add('m589b', 'q' + i, 10 + i * 5, B);
    const look = async id => { const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id))); return d.sp.map(s => (s.ph || []).length + (__T.tsOwnName(s) ? ':' + __T.tsOwnName(s) : '')).join('|'); };
    const pick = async (id, n, nm) => { const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id))), c = d.sp.find(s => (s.ph || []).some(p => p.id === 'm589_' + id + n)), T = c.ph.map(p => p.ts);
      return __T.recNameAt(id, { lat: c.ph[0].lat, lng: c.ph[0].lng, ts: Math.min(...T), te: Math.max(...T), fr: 1 }, { n: nm }); };
    const a0 = await look('m589a'); await pick('m589a', 'p0', '라멘집'); const a1 = await look('m589a');
    const b0 = await look('m589b'); await pick('m589b', 'q0', '카페'); const b1 = await look('m589b');
    return { a0, a1, b0, b1 }; });
  ok(r2.a1 === r2.a0.split('|').map(x => x === '6' ? '6:라멘집' : x).join('|') && /6:라멘집/.test(r2.a1), '머묾 사이 이름표가 카드를 안 쪼갬: ' + JSON.stringify(r2));
  ok(/4:카페/.test(r2.b1) && r2.b1.split('|').length === r2.b0.split('|').length, '길 점 없는 날도 이름이 카드에: ' + JSON.stringify(r2));
  noErr(page, '카드 이름 남기기');
});

// ─── 판 -591: 여행 결과에서 연 사진 ⋯ '지금 대표 사진이에요'가 그 곳 사진 몇 장으로 셈해 틀렸음 (사용자 '오사카 여행 대표사진으로 하고 싶은데') ───
await test('사진 ⋯ 여행 대표 사진 · 곳 사진 몇 장으로 셈하지 않음 · 누르면 여행 대표로 (판 -591)', async page => {
  const t = await seed(page);
  const r = await page.evaluate(async t => {
    const b = new Blob(['x'], { type: 'image/jpeg' }), mk = n => ({ id: 'c587_' + n, t, ts: Date.now() + n * 1000, lat: 34.68, lng: 135.52, blob: b, thumb: '' });
    const p1 = mk(1), p2 = mk(2), A = 'alb587';
    __T.ls.set('coverAuto:' + A, { id: 'c587_9', n: 30, v: 2 }); localStorage.removeItem('walkCover:' + A);
    const menu = async () => { __T.showPhoto(p1, [p1], A, { move: () => {} }); await new Promise(z => setTimeout(z, 200));
      document.querySelector('button[aria-label="더보기"]').click(); await new Promise(z => setTimeout(z, 200));
      const btn = [...document.querySelectorAll('.n-row')].find(e => /대표 사진/.test(e.textContent)); return btn; };
    let btn = await menu(); const t1 = btn ? btn.textContent : '', auto = (__T.ls.get('coverAuto:' + A) || {}).id;
    btn.click(); await new Promise(z => setTimeout(z, 200)); const set = __T.ls.get('walkCover:' + A);
    document.querySelectorAll('.sheet-bg').forEach(e => e.remove()); [...document.body.children].filter(e => e.querySelector && e.querySelector('button[aria-label="더보기"]')).forEach(e => e.remove());
    btn = await menu(); const t2 = btn ? btn.textContent : '';
    return { t1, auto, set, t2 };
  }, t);
  ok(r.t1 === '여행 대표 사진으로 설정', '곳 사진 한 장뿐인데 이미 여행 대표라고 보여요: ' + r.t1);
  ok(r.auto === 'c587_9', '사진 메뉴를 열었다고 저절로 고른 여행 대표 기억이 바뀌어요: ' + r.auto);
  ok(r.set === 'c587_1' && /지금 여행 대표 사진이에요/.test(r.t2), '눌러도 여행 대표 사진이 안 돼요: ' + JSON.stringify(r));
  noErr(page, '여행 대표 사진');
  // 옮기기 창: 앞·뒤 묶음은 사진 한 장으로 보이고 고를 것은 셋까지 (사용자 '이거 복잡한데?')
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = Date.now() - 5 * 864e5, id = 'mv587', A = [34.687, 135.526], B = [34.70, 135.50];
    const tr = []; for (let m = 0; m <= 180; m += 5) { const q = m < 90 ? A : B; tr.push([q[0] + (m % 2) * 1e-4, q[1], t0 + m * M, 10]); }
    set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '성 여행'); set('walkSpots:' + id, [{ k: 'stay', n: '성', un: 1, lat: A[0], lng: A[1], ts: t0, te: t0 + 80 * M }, { k: 'stay', n: '시장', un: 1, lat: B[0], lng: B[1], ts: t0 + 100 * M, te: t0 + 180 * M }]);
    set('albums', [{ id: 'album_587', name: '성 여행', days: [id] }]); set('walkAlbum:' + id, 'album_587');
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const x = cv.getContext('2d');
    for (const [i, m] of [10, 30, 50, 120, 150].entries()) { const q = m < 90 ? A : B; x.fillStyle = ['#a33', '#3a3', '#33a', '#aa3', '#3aa'][i]; x.fillRect(0, 0, 32, 24); await __T.photoPut({ id: 'k' + (i + 1), t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: await new Promise(z => cv.toBlob(z, 'image/jpeg')) }); } });
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(BASE + '?my=1&t=album_587&all=1'); await sleep(2500);
  await page.locator('.ts-sc img[data-pid="k4"]').first().click(); await sleep(500);
  await page.locator('[aria-label="더보기"]').last().click(); await sleep(300);
  await page.getByText('다른 곳으로 옮기기', { exact: true }).click(); await sleep(300);
  const sh = page.locator('.sheet-bg').last(), txt = await sh.innerText(), imgs = await sh.locator('.n-row img').count(), rows = await sh.locator('.n-row').count();
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '_587.png' });
  ok(imgs === 4 && rows === 4 && /다른 여행으로 옮기기/.test(txt) && /지금 여기에 있어요/.test(txt) && /어디에도 안 맞아요/.test(txt) && !/앞 사진들|따로 떼기/.test(txt), '그날 곳이 사진으로 · 지금 곳 표시: ' + imgs + ' · ' + txt.replace(/\n/g, ' / '));
  await page.locator('.sheet-bg').last().getByText('성', { exact: true }).click(); await sleep(1500);
  const mv = await page.evaluate(() => localStorage.getItem('tsMv:album_587'));
  ok(/"k4":"with:k/.test(mv), '곳을 눌러도 안 옮겨져요: ' + mv);
  // 2차 점검자 1: 이미 옮긴 사진은 '따로 떼기' 없이 '처음대로'
  await page.evaluate(() => { document.querySelectorAll('.mv-undo').forEach(e => e.remove()); const im = document.querySelector('img[data-pid="k4"]'); im.scrollIntoView({ block: 'center' }); im.click(); }); await sleep(600);
  await page.locator('[aria-label="더보기"]').last().click(); await sleep(300);
  await page.getByText('다른 곳으로 옮기기', { exact: true }).click(); await sleep(300);
  const txt2 = await page.locator('.sheet-bg').last().innerText();
  ok(!/어디에도 안 맞아요/.test(txt2) && /처음대로/.test(txt2), '옮긴 사진 창: ' + txt2.replace(/\n/g, ' / '));
  // 2차 점검자 3: 곳 첫 사진을 이동 중으로 빼면 그 곳 앞 이동 줄로
  const lg = await page.evaluate(() => { const P = (id, ts) => ({ id, ts, lat: 34.6, lng: 135.5 }), S = (ts, ph) => ({ k: 'stay', ts, te: ts + 9, lat: 34.6, lng: 135.5, ph });
    const L = [{ sp: [S(0, [P('a1', 1)]), S(100, [P('b1', 100), P('b2', 110)]), S(200, [P('c1', 200)])], legs: [{ k: 'w', ph: [] }, { k: 'w', ph: [] }], restB: [], rest: [] }];
    const o = __T.tsMoveApply(L, { b1: 'leg' })[0]; return o.legs.map(l => (l && l.ph || []).map(p => p.id).join('')).join('|'); });
  ok(lg === 'b1|', '곳 첫 사진을 빼면 앞 이동 줄로: ' + lg);
});

// ─── 판 -593: 옮기기 창에 그날(3일차) 곳만 나와 다른 날로 못 옮겼음 (사용자 '3일차만 나오는 게 문제') ───
await test('사진 옮기기 창 · 여행 모든 날의 곳이 날짜별로 · 다른 날 곳으로 옮기기 (판 -593)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, D = 864e5, base = new Date(); base.setHours(9, 0, 0, 0);
    const days = [], cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const x = cv.getContext('2d');
    for (let d = 0; d < 3; d++) { const id = 'mvd' + d, t0 = base.getTime() - (8 - d) * D, P = [34.67 + d * 0.02, 135.5];
      const tr = []; for (let m = 0; m <= 120; m += 5) tr.push([P[0] + (m % 2) * 1e-4, P[1], t0 + m * M, 10]);
      set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '오사카 ' + (d + 1) + '일차');
      set('walkSpots:' + id, [{ k: 'stay', n: '곳' + (d + 1), un: 1, lat: P[0], lng: P[1], ts: t0, te: t0 + 120 * M }]); set('walkAlbum:' + id, 'album_593'); days.push(id);
      for (const m of [20, 60]) { x.fillStyle = '#' + (d * 3 + 3) + (m === 20 ? 'a' : '5') + '3'; x.fillRect(0, 0, 32, 24);
        await __T.photoPut({ id: 'd' + d + '_' + m, t: id, ts: t0 + m * M, lat: P[0], lng: P[1], thumb: cv.toDataURL('image/jpeg'), blob: await new Promise(z => cv.toBlob(z, 'image/jpeg')) }); } }
    set('albums', [{ id: 'album_593', name: '오사카 여행', days }]); });
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(BASE + '?my=1&t=album_593&all=1'); await sleep(2500);
  await page.evaluate(() => { const im = document.querySelector('img[data-pid="d0_60"]'); im.scrollIntoView({ block: 'center' }); im.click(); }); await sleep(600);
  await page.locator('[aria-label="더보기"]').last().click(); await sleep(300);
  await page.getByText('다른 곳으로 옮기기', { exact: true }).click(); await sleep(400);
  const sh = page.locator('.sheet-bg').last(), txt = await sh.innerText(), heads = await sh.locator('.mv-dh').allInnerTexts();
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '_593.png' });
  ok(heads.length === 3 && /^1일차/.test(heads[0]) && /^3일차/.test(heads[2]), '날 머리글이 모든 날 나와야 해요: ' + JSON.stringify(heads) + ' · ' + txt.replace(/\n/g, ' / '));
  ok(/곳3/.test(txt) && /곳2/.test(txt) && /지금 여기에 있어요/.test(txt), '다른 날 곳도 보여야 해요: ' + txt.replace(/\n/g, ' / '));
  await sh.getByText('곳3', { exact: true }).click(); await sleep(1500);
  const mv = await page.evaluate(() => localStorage.getItem('tsMv:album_593'));
  ok(/"d0_60":"with:d2_/.test(mv), '3일차 곳으로 안 옮겨져요: ' + mv);
  noErr(page, '다른 날로 옮기기');
});

await test('이름 남기기 창 · 이름을 쓰면 찾기 없이 바로 그 이름으로 (판 -592)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { let got = null; __T.planFindSheet(null, -1, null, null, '', { lat: 34.67, lng: 135.50, n: '사진 찍은 곳', pick: g => { got = g; return true; } });
    await new Promise(z => setTimeout(z, 300)); document.querySelectorAll('.sheet-bg').forEach(b => { if (!b.classList.contains('gf-sheet')) b.remove(); });
    const sh = document.querySelector('.gf-sheet'), q = sh.querySelector('input[type=search]'), btn = sh.querySelector('.gf-own');
    const hid0 = btn ? btn.hidden : null; q.value = '할머니 국숫집'; q.dispatchEvent(new Event('input'));
    const txt = btn && btn.textContent, hid1 = btn && btn.hidden; btn && btn.click();
    return { ph: q.placeholder, hid0, hid1, txt, got: got && got.n, gone: !document.querySelector('.gf-sheet') }; });
  ok(r.hid0 === true && r.hid1 === false && /할머니 국숫집/.test(r.txt || '') && r.got === '할머니 국숫집' && r.gone, '쓰면 바로 남기기 단추, 누르면 그 이름: ' + JSON.stringify(r));
  noErr(page, '이름 바로 쓰기');
});

await test('여행 결과 · 거리 사진·카페·식당이 한 머묾에 섞여도 머문 곳마다 카드, 거리 사진은 이동 줄 (판 -592)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-11T17:00:00+09:00').getTime(), id = 'dt590';
    const C = [34.6687, 135.5025], D = [34.6692, 135.5062], st = i => [34.6686 + 0.0006 * Math.sin(i), 135.5010 + 0.0009 * i];   // 카페 · 스키야키 · 도톤보리 거리(걸으며 90m씩)
    const tr = []; for (let m = 0; m <= 240; m++) { const q = m < 30 ? st(m / 6) : m < 60 ? C : m < 90 ? st(5 + (m - 60) / 6) : m < 180 ? D : st(10 + (m - 180) / 6); tr.push([q[0], q[1], t0 + m * M, 5]); }
    set('track:' + id, tr); set('walkMode:' + id, 'travel');
    set('walkSpots:' + id, [{ k: 'stay', lat: 34.6689, lng: 135.5040, ts: t0, te: t0 + 240 * M }]);   // 기록이 저녁 내내 한 머묾으로 합침(실제 오사카)
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, q) => { x.fillStyle = '#' + ((n.charCodeAt(0) * 997 + m * 7919) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'd590_' + n, t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    for (let i = 0; i < 4; i++) await add('s' + i, 2 + i * 7, st(i * 1.1));
    for (let i = 0; i < 3; i++) await add('c' + i, 35 + i * 8, [C[0] + i * 0.00005, C[1]]);
    for (let i = 0; i < 3; i++) await add('t' + i, 63 + i * 9, st(5.5 + i * 1.3));
    for (let i = 0; i < 6; i++) await add('k' + i, 95 + i * 14, [D[0] + (i % 2) * 0.0001, D[1]]);
    for (let i = 0; i < 4; i++) await add('u' + i, 185 + i * 12, st(10.5 + i * 1.4));
    const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id)));
    const card = n => d.sp.findIndex(s => (s.ph || []).some(p => p.id === 'd590_' + n)), ids = i => ((d.sp[i] || {}).ph || []).map(p => p.id.slice(5)).sort().join();
    const legs = d.legs.flatMap(l => l ? l.ph.map(p => p.id.slice(5)) : []).concat(d.rest.map(p => p.id.slice(5)), d.restB.map(p => p.id.slice(5)));
    const all = d.sp.flatMap(s => s.ph || []).length + d.legs.flatMap(l => l ? l.ph : []).length + d.rest.length + d.restB.length;
    return { cafe: ids(card('c0')), dinner: ids(card('k0')), street: ['s0', 's1', 's2', 's3', 't0', 't1', 't2', 'u0', 'u1', 'u2', 'u3'].filter(n => legs.includes(n)).length, all }; });
  ok(r.cafe === 'c0,c1,c2' && r.dinner === 'k0,k1,k2,k3,k4,k5', '카페·식당은 따로 카드, 그 사진만: ' + JSON.stringify(r));
  ok(r.street === 11 && r.all === 20, '거리 사진은 모두 이동 줄, 사진은 안 빠짐: ' + JSON.stringify(r));
  // 점검자 1·2·3: 같은 식탁에서 늦게 찍은 디저트 2장은 그 가게 카드 · 비행 앞 공항은 안 나눔 · 걸으며 찍은 별표 사진은 가까운 카드에
  const r2 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-12T17:00:00+09:00').getTime();
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (id, n, m, q, o) => { x.fillStyle = '#' + ((n.charCodeAt(0) * 131 + n.length * 7 + m * 7919) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut(Object.assign({ id: 'e590_' + id + n, t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }, o || {})); };
    const D = [34.6692, 135.5062], st = i => [34.6686 + 0.0006 * Math.sin(i), 135.5010 + 0.0009 * i];
    const tr = []; for (let m = 0; m <= 200; m++) { const q = m < 30 || m > 190 ? st(m / 7) : D; tr.push([q[0], q[1], t0 + m * M, 5]); }
    set('track:ds590', tr); set('walkMode:ds590', 'travel'); set('walkSpots:ds590', [{ k: 'stay', lat: D[0], lng: D[1], ts: t0, te: t0 + 200 * M }]);
    for (let i = 0; i < 3; i++) await add('ds590', 'w' + i, 3 + i * 9, st(i * 1.2), i === 1 ? { star: 1 } : null);
    for (let i = 0; i < 4; i++) await add('ds590', 'k' + i, 40 + i * 5, D);
    await add('ds590', 'z0', 100, [D[0] + 0.0001, D[1]]); await add('ds590', 'z1', 104, [D[0] + 0.0001, D[1]]);
    for (let i = 0; i < 3; i++) await add('ds590', 'u' + i, 192 + i * 3, st(28 + i * 1.5));
    const A = [37.4602, 126.4407], F = [33.586, 130.451], tA = [];
    for (let m = 0; m <= 150; m++) tA.push([A[0] + 0.002 * Math.sin(m / 9), A[1] + 0.002 * Math.cos(m / 11), t0 + m * M, 5]);
    for (let m = 151; m <= 230; m++) { const f = (m - 150) / 80; tA.push([A[0] + (F[0] - A[0]) * f, A[1] + (F[1] - A[1]) * f, t0 + m * M, 9000]); }
    for (let m = 231; m <= 300; m++) tA.push([F[0], F[1], t0 + m * M, 5]);
    set('track:ap590', tA); set('walkMode:ap590', 'travel'); set('walkSpots:ap590', [{ k: 'stay', lat: A[0], lng: A[1], ts: t0, te: t0 + 150 * M }, { k: 'stay', lat: F[0], lng: F[1], ts: t0 + 231 * M, te: t0 + 300 * M }]);
    for (let i = 0; i < 7; i++) await add('ap590', 'a' + i, 5 + i * 9, [A[0] + 0.002 * Math.sin(i * 2), A[1] + 0.002 * Math.cos(i * 3)]);
    for (let i = 0; i < 4; i++) await add('ap590', 'l' + i, 80 + i * 5, [A[0] + 0.0015, A[1] + 0.0015]);
    for (let i = 0; i < 2; i++) await add('ap590', 'f' + i, 240 + i * 10, F);
    const look = async id => { const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id))); return d; };
    const d1 = await look('ds590'), c1 = d1.sp.find(s => (s.ph || []).some(p => p.id === 'e590_ds590k0')), k1 = (c1.ph || []).map(p => p.id.slice(10)).sort().join();
    const star = d1.sp.some(s => (s.ph || []).some(p => p.id === 'e590_ds590w1'));
    const d2 = await look('ap590'), c2 = d2.sp.find(s => (s.ph || []).some(p => p.id === 'e590_ap590l0'));
    return { k1, star, ap: c2 ? c2.ph.length : 0 }; });
  ok(r2.k1 === 'k0,k1,k2,k3,w1,z0,z1' || r2.k1 === 'k0,k1,k2,k3,z0,z1', '같은 식탁 늦은 디저트도 그 카드: ' + JSON.stringify(r2));
  ok(r2.star && r2.ap === 11, '걸으며 찍은 별표 사진은 카드에 · 비행 앞 공항 사진은 한 카드: ' + JSON.stringify(r2));
  noErr(page, '거리·식당 나누기');
});

await test('여행 결과 · 가게 앞 줄 서기 사진과 안에서 먹은 사진은 한 카드, 남긴 이름도 그 카드 (판 -592)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-12T09:00:00+09:00').getTime(), id = 'sp590';
    const Q = [34.6655, 135.5060], R = [34.6661, 135.5064], H = [34.6700, 135.5000], N = [34.6640, 135.5120];   // 가게 앞(줄) · 가게 안(GPS 70m 튐) · 숙소 · 다음 곳(1km)
    const tr = []; for (let m = 0; m <= 200; m++) { const q = m < 30 ? H : m < 38 ? [H[0] + (Q[0] - H[0]) * (m - 30) / 8, H[1] + (Q[1] - H[1]) * (m - 30) / 8] : m < 62 ? Q : m < 120 ? R : m < 135 ? [R[0] + (N[0] - R[0]) * (m - 120) / 15, R[1] + (N[1] - R[1]) * (m - 120) / 15] : N; tr.push([q[0], q[1], t0 + m * M, 5]); }
    set('track:' + id, tr); set('walkMode:' + id, 'travel');
    set('walkSpots:' + id, [{ k: 'stay', lat: H[0], lng: H[1], ts: t0, te: t0 + 30 * M }, { k: 'stay', lat: Q[0], lng: Q[1], ts: t0 + 38 * M, te: t0 + 62 * M }, { k: 'stay', lat: R[0], lng: R[1], ts: t0 + 80 * M, te: t0 + 120 * M }, { k: 'stay', lat: N[0], lng: N[1], ts: t0 + 135 * M, te: t0 + 200 * M }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, q) => { x.fillStyle = '#' + ((n.charCodeAt(0) * 313 + m * 7919) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'q590_' + n, t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    for (let i = 0; i < 5; i++) await add('q' + i, 40 + i * 4, Q);   // 줄 서며 간판·메뉴 모형
    for (let i = 0; i < 4; i++) await add('r' + i, 85 + i * 8, R);   // 안에서 식사
    for (let i = 0; i < 3; i++) await add('n' + i, 140 + i * 10, N);
    const look = async () => { const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id))); const c = d.sp.find(s => (s.ph || []).some(p => p.id === 'q590_q0'));
      return { n: c ? c.ph.length : 0, name: __T.tsOwnName(c), other: d.sp.some(s => s !== c && (s.ph || []).some(p => p.id === 'q590_n0')), cards: d.sp.filter(s => (s.ph || []).length).length }; };
    const a = await look();
    __T.recNameAt(id, { lat: R[0], lng: R[1], ts: t0 + 85 * M, te: t0 + 109 * M, fr: 1 }, { n: '신파치 식당' });   // 안에서 찍은 쪽에서 이름을 남김
    const b = await look();
    // 점검자 2차 1: 서로 다른 이름을 남긴 옆 가게 둘(78m·27분)은 따로
    const E = [34.6900, 135.5000], F = [34.6907, 135.5000], tr2 = []; for (let m = 0; m <= 120; m++) { const q = m < 50 ? E : F; tr2.push([q[0], q[1], t0 + m * M, 5]); }
    set('track:sq590', tr2); set('walkMode:sq590', 'travel'); set('walkSpots:sq590', [{ k: 'stay', lat: E[0], lng: E[1], ts: t0, te: t0 + 50 * M }, { k: 'stay', lat: F[0], lng: F[1], ts: t0 + 70 * M, te: t0 + 120 * M }]);
    for (let i = 0; i < 4; i++) { x.fillStyle = '#' + (i * 333331 + 99).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg')); await __T.photoPut({ id: 'q590_e' + i, t: 'sq590', ts: t0 + (5 + i * 9) * M, lat: E[0], lng: E[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); }
    for (let i = 0; i < 4; i++) { x.fillStyle = '#' + (i * 77773 + 9).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg')); await __T.photoPut({ id: 'q590_f' + i, t: 'sq590', ts: t0 + (59 + i * 8) * M, lat: F[0], lng: F[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); }
    __T.recNameAt('sq590', { lat: E[0], lng: E[1], ts: t0 + 5 * M, te: t0 + 32 * M, fr: 1 }, { n: '라멘집' }); __T.recNameAt('sq590', { lat: F[0], lng: F[1], ts: t0 + 59 * M, te: t0 + 83 * M, fr: 1 }, { n: '디저트집' });
    const d2 = __T.tsTidy(__T.tsDayData('sq590', null, await __T.photoList('sq590'))), names = d2.sp.filter(s => (s.ph || []).length).map(s => __T.tsOwnName(s)).join('|');
    return { a, b, names }; });
  ok(r.names === '라멘집|디저트집', '서로 다른 이름을 남긴 옆 가게는 따로: ' + JSON.stringify(r));
  ok(r.a.n === 9 && r.a.other && r.a.cards === 2, '가게 앞·안 사진이 한 카드, 1km 다음 곳은 따로: ' + JSON.stringify(r));
  ok(r.b.n === 9 && r.b.name === '신파치 식당', '안쪽에서 남긴 이름이 합친 카드 제목: ' + JSON.stringify(r));
  noErr(page, '가게 앞·안 한 카드');
});

await test('여행 결과 · 사진에서 남긴 이름은 그 사진 카드에 · 이동 줄 속 한자리 사진은 카드 · 흩어진 두 장은 카드 아님 (판 -594)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-12T13:00:00+09:00').getTime(), id = 'rl593';
    const A = [35.0177, 135.6743], B = [35.0188, 135.6762], H = [34.6749, 135.5067], G = [34.6733, 135.5033];   // 대나무 숲 · 그 옆 정원 · (밤) 호텔 앞 · 튀김집
    const tr = []; for (let m = 0; m <= 600; m += 2) { const q = m < 70 ? (m < 30 ? A : [A[0] + (B[0] - A[0]) * (m - 30) / 40, A[1] + (B[1] - A[1]) * (m - 30) / 40]) : m < 90 ? B : m < 520 ? [35.0 - (m - 90) * 0.0008, 135.67 - (m - 90) * 0.0004] : m < 540 ? H : G; tr.push([q[0], q[1], t0 + m * M, 5]); }
    set('track:' + id, tr); set('walkMode:' + id, 'travel');
    set('walkSpots:' + id, [{ k: 'stay', lat: A[0], lng: A[1], ts: t0, te: t0 + 25 * M, n: 'Bamboo Trail', un: 1 },
      { k: 'stay', lat: G[0], lng: G[1], ts: t0 + 545 * M, te: t0 + 545 * M, n: '튀김집', un: 1, ph: 1 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, q) => { x.fillStyle = '#' + ((n.charCodeAt(0) * 5701 + m * 7919) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'r593_' + n, t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    for (let i = 0; i < 6; i++) await add('a' + i, 2 + i * 3, A);
    for (let i = 0; i < 6; i++) await add('b' + i, 72 + i * 3, [B[0] + (i % 2) * 0.0001, B[1]]);   // 정원 15분(기록은 이동 중이라 머묾 없음)
    await add('h0', 527, H); await add('h1', 535, [34.6741, 135.5044]);   // 호텔 앞·걸어가며(230m 떨어짐)
    for (let i = 0; i < 5; i++) await add('g' + i, 545 + i * 5, G);
    const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id))), card = n => d.sp.find(s => (s.ph || []).some(p => p.id === 'r593_' + n));
    const nm = n => card(n) ? __T.tsOwnName(card(n)) : null, cnt = n => card(n) ? card(n).ph.length : 0;
    const all = d.sp.flatMap(s => s.ph || []).length + d.legs.flatMap(l => l ? l.ph : []).length + d.rest.length + d.restB.length;
    return { a: nm('a0'), b: cnt('b0'), sameAB: card('a0') === card('b0'), h: !!card('h0'), g: nm('g0'), gn: cnt('g0'), named: d.sp.filter(s => __T.tsOwnName(s) === '튀김집').length, all }; });
  ok(r.b === 6 && !r.sameAB && r.a === 'Bamboo Trail', '이동 줄 속 한자리 15분 사진은 따로 카드: ' + JSON.stringify(r));
  ok(!r.h && r.g === '튀김집' && r.gn === 5 && r.named === 1, '흩어진 두 장은 카드 아님, 사진에서 남긴 이름은 그 사진 카드에 한 번: ' + JSON.stringify(r));
  ok(r.all === 19, '사진은 안 빠짐: ' + JSON.stringify(r));
  // 점검자: GPS 튄 사진 한 장으로 카드가 사라지지 않음 · 사진 없는 숙소 이름은 옆 카페로 안 감 · 걷다 찍은 사진 한 장에 남긴 이름도 카드로
  const r2 = await page.evaluate(async () => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, t0 = new Date('2026-12-13T09:00:00+09:00').getTime(), id = 'rx594';
    const R = [34.70, 135.50], Hm = [34.71, 135.51], C = [34.7118, 135.51], W = m => [34.72 + m * 0.0004, 135.52];
    const tr = []; for (let m = 0; m <= 300; m += 2) { const q = m < 60 ? R : m < 100 ? Hm : m < 140 ? C : W(m); tr.push([q[0], q[1], t0 + m * M, 5]); }
    set('track:' + id, tr); set('walkMode:' + id, 'travel');
    set('walkSpots:' + id, [{ k: 'stay', lat: Hm[0], lng: Hm[1], ts: t0 + 60 * M, te: t0 + 95 * M, n: '내 숙소', un: 1 }, { k: 'stay', lat: W(200)[0], lng: W(200)[1], ts: t0 + 200 * M, te: t0 + 200 * M, n: '길가 가게', un: 1, ph: 1 }]);
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
    const add = async (n, m, q) => { x.fillStyle = '#' + ((n.charCodeAt(0) * 3301 + m * 7919) % 0xffffff).toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 48); const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg'));
      await __T.photoPut({ id: 'x594_' + n, t: id, ts: t0 + m * M, lat: q[0], lng: q[1], thumb: cv.toDataURL('image/jpeg'), blob: bl }); };
    for (let i = 0; i < 8; i++) await add('r' + i, 2 + i, R); await add('rj', 6.5, [R[0] + 0.0018, R[1]]);   // 식당 8분 8장 + GPS 튄 한 장(200m)
    for (let i = 0; i < 5; i++) await add('c' + i, 115 + i * 4, C);   // 숙소 나와 20분 뒤 카페
    await add('w0', 160, W(160)); await add('w1', 200, W(200)); await add('w2', 240, W(240));   // 걸으며 · 가운데 한 장에 이름
    const d = __T.tsTidy(__T.tsDayData(id, null, await __T.photoList(id))), card = n => d.sp.find(s => (s.ph || []).some(p => p.id === 'x594_' + n));
    const all = d.sp.flatMap(s => s.ph || []).length + d.legs.flatMap(l => l ? l.ph : []).length + d.rest.length + d.restB.length;
    return { r: card('r0') ? card('r0').ph.length : 0, c: card('c0') ? __T.tsOwnName(card('c0')) : null, hotel: d.sp.some(s => !(s.ph || []).length && __T.tsOwnName(s) === '내 숙소'), w: card('w1') ? __T.tsOwnName(card('w1')) : null, all }; });
  ok(r2.r >= 8 && r2.c === '' && r2.hotel && r2.w === '길가 가게' && r2.all === 17, '튄 사진 한 장·사진 없는 숙소·걷다 남긴 이름: ' + JSON.stringify(r2));
  noErr(page, '실제 오사카 고침');
});

// ─── 판 -676 (사용자 하루 기록 캡처 '이거 따로 해야하는데...방법이 없네' · '이게 왜 묶인가지부터 봐봐' · '여러장 한꺼번에 옴겨야지') ───
const seed676 = page => page.evaluate(async () => { const S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), M = 6e4, T0 = Date.parse('2026-09-06T13:29:00+09:00');
  const P = [[0, 37.5, 126.91], [0.3, 37.5, 126.91], [1, 37.5, 126.91], [75, 37.49, 126.9], [242, 37.46, 126.87], [243, 37.46, 126.87], [253, 37.45, 126.86], [277, 37.45, 126.86], [286, 33.25, 126.43], [295, 33.25, 126.43], [296, 33.25, 126.43], [406, 33.25, 126.43], [483, 33.25, 126.43]];
  S('track:walk_o1', P.map(p => [p[1], p[2], T0 + p[0] * M])); S('walkMode:walk_o1', 'daily'); S('trackName:walk_o1', '9월 6일 서울'); S('walkTz:walk_o1', 'Asia/Seoul'); S('walkNote:walk_o1', '📷 사진 13장으로 거꾸로 만든 기록이에요(위치 있는 사진 13장). 내가 쓴 글');
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d');
  for (const [i, p] of P.entries()) { x.fillStyle = `hsl(${i * 27},60%,50%)`; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg')); await __T.photoPut({ id: 'po_' + i, t: 'walk_o1', ts: T0 + p[0] * M + 7, lat: p[1], lng: p[2], blob: b, thumb: cv.toDataURL('image/jpeg') }); } });
const look676 = page => page.evaluate(async () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('track:')) { const t = k.slice(6); o[t] = [(await __T.photoList(t)).length, JSON.parse(localStorage.getItem('trackName:' + t)), JSON.parse(localStorage.getItem('walkMode:' + t)), localStorage.getItem('walkAlbum:' + t)]; } } return { o, alb: JSON.parse(localStorage.getItem('albums') || '[]').length, line: [...document.querySelectorAll('.js-line')].map(e => e.innerText).join('|') }; });
await test('하루 기록 · 같은 때 갈 수 없는 먼 곳 사진은 한 번에 따로 빼고 되돌리기 (판 -676)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400); await seed676(page); page.errs = [];
  await page.goto(BASE + '?my=1&t=walk_o1&all=1'); await sleep(3000);
  const a = await look676(page); ok(/사진 5장이 섞여 있어요/.test(a.line) && /따로 빼기/.test(a.line), '하루 기록에서도 섞인 사진을 알려 줘요: ' + JSON.stringify(a));
  await page.click('.js-line .a'); await sleep(5000);
  const b = await look676(page), nid = Object.keys(b.o).find(t => t !== 'walk_o1');
  ok(nid && b.o.walk_o1[0] === 8 && b.o[nid][0] === 5 && b.o[nid][2] === 'daily' && !b.o[nid][3] && b.alb === 0, '8장은 남고 5장은 새 하루 기록으로(여행 묶음은 안 만듦): ' + JSON.stringify(b));
  ok(await page.evaluate(() => /내가 쓴 글/.test(localStorage.getItem('walkNote:walk_o1'))), '쓴 메모는 그대로');
  await page.click('.js-line .a'); await sleep(3000); await page.reload(); await sleep(2000);
  const c = await look676(page); ok(Object.keys(c.o).join() === 'walk_o1' && c.o.walk_o1[0] === 13 && c.o.walk_o1[1] === '9월 6일 서울', '되돌리면 그대로, 빈 기록이 안 남아요: ' + JSON.stringify(c));
  const j = await page.evaluate(() => { const T = 1.79e12, H = 36e5, s = [37.5, 126.9], n = [33.25, 126.43], mk = L => L.map(([p, h], i) => ({ id: i, lat: p[0], lng: p[1], ts: T + h * H })); return {
    fly: __T.mixJump(mk([[s, 0], [s, 1], [n, 4], [n, 5], [n, 6]])).length, back: __T.mixJump(mk([[s, 0], [s, .1], [n, .2], [s, .3], [s, .4]])).length, far: __T.mixJump(mk([[s, 0], [s, .1], [s, .2], [n, .3], [n, .4]])).length, jp: __T.mixJump(mk([[s, 0], [s, .1], [s, .2], [[34.69, 135.5], .3], [[34.69, 135.5], .4]])).length }; });
  ok(j.fly === 0 && j.back === 0 && j.far === 2 && j.jp === 0, '비행기로 갈 수 있는 시간·되돌아온 것·외국(시차 착각)은 안 건드려요: ' + JSON.stringify(j));
  const w = await page.evaluate(() => { const T = 1.79e12, M = 6e4; return __T.mixJump([[37.55, 126.8, 0], [37.55, 126.8, 9], [37.4, 126.75, 40], [33.7, 126.45, 85], [33.5, 126.5, 100], [33.5, 126.5, 130]].map((p, i) => ({ id: i, lat: p[0], lng: p[1], ts: T + p[2] * M }))).length; });
  ok(w === 0, '비행기 창밖을 찍은 평범한 제주행은 섞인 사진이 아니에요: ' + w);
  noErr(page, '하루 기록 따로 빼기');
  // 점검자: 원래 기록을 지운 뒤 되돌리면 사진이 안 보이는 곳으로 가던 것
  await page.evaluate(() => localStorage.removeItem('jsLineNo')); await page.reload(); await sleep(3000); await page.click('.js-line .a'); await sleep(5000);
  const g = await page.evaluate(async () => { localStorage.setItem('recGone', JSON.stringify({ ...JSON.parse(localStorage.getItem('recGone') || '{}'), walk_o1: 20700 })); const r = await __T.mixUndoDo(); return { r, w: /원래 있던 기록을 지우셔서/.test(document.body.innerText) }; });
  const h = await look676(page), k = Object.keys(h.o).find(t => t !== 'walk_o1'); ok(g.r === false && g.w && k && h.o[k][0] === 5, '되돌릴 곳이 없으면 아무것도 안 바꿔요: ' + JSON.stringify([g, h.o]));
});
await test('사진 여러 장 한꺼번에 옮기기 · 남는 사진은 그대로 · undefined 없음 (판 -676)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400); await seed676(page); page.errs = [];
  await page.goto(BASE + '?my=1&t=walk_o1&all=1'); await sleep(2500);
  const cards = () => page.evaluate(() => [...document.querySelectorAll('.ts-sc')].map(e => [...new Set([...e.querySelectorAll('[data-hp]')].map(x => +x.dataset.hp.slice(3)))].sort((p, q) => p - q).join()).join('|'));
  const c0 = await cards(); ok(c0 === '0,1,2|3|4,5|6,7|8,9,10,11,12', '처음 카드: ' + c0);
  const pickRow = async t => { await page.evaluate(t => [...document.querySelectorAll('.sheet-bg .n-row')].find(e => new RegExp(t).test(e.textContent)).click(), t); await sleep(1300); };
  await page.evaluate(() => __tsMove('po_8')); await sleep(500);
  for (const k of [9, 10]) await page.click(`[data-mv="po_${k}"]`);
  ok(/사진 3장을 같이 옮겨요/.test(await page.evaluate(() => document.querySelector('.sheet-bg').innerText)), '몇 장인지 보여요');
  await pickRow('^오후 1:29'); const c1 = await cards(); ok(c1 === '0,1,2,8,9,10|3|4,5|6,7|11,12', '세 장이 한 번에: ' + c1);
  await page.click('.mv-undo button'); await sleep(1200); ok((await cards()) === c0, '되돌리기도 한 번에');
  await page.evaluate(() => __tsMove('po_9')); await sleep(500); await page.click('[data-mv="po_10"]'); await pickRow('이 사진들만 따로');
  const c2 = await cards(); ok(c2.split('|').includes('9,10') && c2.split('|').includes('8,11,12'), '고른 둘만 따로, 남는 셋은 있던 곳에: ' + c2);
  await page.click('.mv-undo button'); await sleep(1200);
  // 점검자: 곳의 앞 사진들을 따로 뒀다가 '처음대로' · 묶음 첫 사진만 다시 옮겨도 나머지는 그 자리
  await page.evaluate(() => __tsMove('po_8')); await sleep(500); await page.click('[data-mv="po_9"]'); await pickRow('이 사진들만 따로');
  await page.evaluate(() => __tsMove('po_8')); await sleep(500); await page.click('[data-mv="po_9"]'); await pickRow('^처음대로');
  ok((await cards()) === c0, '처음대로 누르면 처음 자리: ' + await cards());
  await page.evaluate(() => __tsMove('po_9')); await sleep(500); for (const k of [10, 11]) await page.click(`[data-mv="po_${k}"]`); await pickRow('이 사진들만 따로');
  await page.evaluate(() => __tsMove('po_9')); await sleep(500); await pickRow('^오후 1:29');
  const c4 = (await cards()).split('|'); ok(c4.includes('0,1,2,9') && c4.includes('10,11'), '하나만 옮기면 나머지는 안 따라가요: ' + c4.join('|'));
  await page.evaluate(() => { localStorage.removeItem('tsMv:walk_o1'); dispatchEvent(new Event('photo-changed')); }); await sleep(1200); await page.evaluate(() => document.querySelectorAll('.mv-undo').forEach(e => e.remove()));
  await page.evaluate(() => __tsMove('po_6')); await sleep(500); await page.click('[data-mv="po_7"]'); await pickRow('^오후 5:31');
  ok(!(await page.evaluate(() => /undefined/.test(document.body.innerText))), '사진이 다 빠진 곳에 undefined가 안 나와요'); ok((await cards()) === '0,1,2|3|4,5,6,7|8,9,10,11,12', '빈 곳은 없어져요: ' + await cards());
  noErr(page, '여러 장 옮기기');
});
await test('그날 이야기 만들기 · 받은 먼 곳 사진은 같은 날 다른 기록으로 (판 -676)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const b = await new Promise(z => cv.toBlob(z, 'image/jpeg')), T = Date.parse('2026-08-02T10:00:00+09:00'), M = 6e4;
    const L = []; for (let i = 0; i < 8; i++) L.push({ name: 'a' + i + '.jpg', ts: T + i * 9 * M, lat: 37.5, lng: 126.9, f: b }); for (let i = 0; i < 4; i++) L.push({ name: 'k' + i + '.jpg', ts: T + (75 + i * 3) * M, lat: 33.25, lng: 126.43, f: b });
    const go = () => __T.ptMake(L.map(x => ({ ...x })), '8월 2일 서울', ['2026-08-02', '2026-08-02'], () => {}, null, { solo: 1, daily: 1 }); const q = await go(); await go();
    const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('track:')) o.push([JSON.parse(localStorage.getItem('trackName:' + k.slice(6))), (await __T.photoList(k.slice(6))).length]); } return { al: !!q.al, err: q.err, o: o.sort((x, y) => y[1] - x[1]) }; });
  ok(r.al && !r.err && r.o.length === 2 && r.o[0][0] === '8월 2일 서울' && r.o[0][1] === 8 && r.o[1][1] === 4 && /^(2026년 )?8월 2일/.test(r.o[1][0])   /* 올해가 아니면 이름 앞에 해가 붙어요(dayLabel) */, '내 사진 8장과 받은 4장이 따로, 이어 만들어도 둘뿐: ' + JSON.stringify(r));
});

// ─── 판 -677 (사용자 전체 탭 캡처 '제주여행도 당일이 아닌데'): 저장 칸이 가득 찼을 때 만든 여행은 사진만 남고 길이 없는 날이 있어 3박 4일이 하루로 보였음 ───
await test('사진만 남은 여행 날 되살리기 · 지운 날과 다시 만든 날은 그대로 (판 -677)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(400);
  const r = await page.evaluate(async () => { const S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T = k => Date.parse(k + 'T10:00:00+09:00'), D = ['2026-08-02', '2026-08-03', '2026-08-04', '2026-08-05', '2026-08-06'];
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const b = await new Promise(z => cv.toBlob(z, 'image/jpeg')), put = (id, t, ts, lat, lng) => __T.photoPut({ id, t, ts, lat, lng, blob: b, thumb: cv.toDataURL('image/jpeg') });
    for (const [i, k] of D.entries()) for (let j = 0; j < 4; j++) await put(`h${i}_${j}`, 'walk_h' + i, T(k) + j * 24e5, 33.25 + j * 0.0002, 126.43); for (let j = 0; j < 4; j++) { await put('hk' + j, 'walk_hk', T('2025-05-01') + j * 6e5, 33.3, 126.5); await put('hz' + j, 'walk_hz', T('2025-05-01') + j * 6e5, 33.3, 126.5); }
    S('albums', [{ id: 'album_h', name: '제주 여행', mode: 'travel', days: D.map((k, i) => 'walk_h' + i), src: 'photos', ptv: 2, at: 1 }, { id: 'album_hk', name: '예전 여행', mode: 'travel', days: ['walk_hk'], src: 'photos', ptv: 2, at: 1 }]); S('recGone', { walk_h4: 20700 });
    S('track:walk_h0', [[33.25, 126.43, T(D[0])], [33.26, 126.43, T(D[0]) + 36e5]]); S('walkMode:walk_h0', 'travel'); S('walkAlbum:walk_h0', 'album_h'); S('trackName:walk_h0', '서귀포 여행 4일차'); S('trackName:walk_h2', '우도 가족사진'); S('walkTz:walk_h0', 'Asia/Seoul');
    S('track:walk_hz', [[33.3, 126.5, T('2025-05-01')], [33.3, 126.5, T('2025-05-01') + 36e5]]); S('walkMode:walk_hz', 'daily'); S('trackName:walk_hz', '다시 만든 것');
    const b0 = __T.albumInfo('album_h').durText, n = await __T.dayHeal(), n2 = await __T.dayHeal();
    return { b0, n, n2, dur: __T.albumInfo('album_h').durText, nm: ['h0', 'h1', 'h2', 'h3', 'h4', 'hk'].map(d => localStorage.getItem('trackName:walk_' + d)), ph: (await __T.photoList('walk_h2')).length }; });
  ok(!r.b0 && r.n === 3 && r.n2 === 0 && r.dur === '3박 4일' && r.ph === 4, '하루로 보이던 여행이 3박 4일로, 두 번 하지 않음: ' + JSON.stringify(r));
  ok(/서귀포 여행 4일차/.test(r.nm[0]) && /제주 여행 2일차/.test(r.nm[1]) && /우도 가족사진/.test(r.nm[2]) && /제주 여행 4일차/.test(r.nm[3]) && r.nm[4] === null && r.nm[5] === null, '날 이름은 날짜대로, 지운 날과 다른 기록으로 다시 만든 날은 안 살아나요: ' + JSON.stringify(r.nm));
  noErr(page, '빠진 날 되살리기');
});

await test('사진 저장 · 사진첩 원본, 없으면 찍은 시각·위치를 붙여 저장 (판 -598)', async page => {
  await page.goto(BASE + '?my=1');
  const r = await page.evaluate(async () => {
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 128; cv.getContext('2d').fillRect(0, 0, 40, 40);
    const bl = await new Promise(z => cv.toBlob(z, 'image/jpeg', 0.9)), ts = Date.parse('2026-12-13T22:55:07+09:00');
    const p = { id: 's597', t: 'r597', ts, lat: 37.4602, lng: 126.4407, blob: bl };
    const a = await __T.famExif(await __T.photoSaveBlob(p, false));            // 웹: 시각·위치를 붙임
    const g = await __T.famExif(await __T.photoSaveBlob({ ...p, gs: 1 }, false));   // 짐작 자리는 위치 빼고 시각만
    const twice = await __T.photoSaveBlob({ ...p, blob: await __T.photoSaveBlob(p, false) }, false);   // 이미 EXIF가 있으면 그대로
    const c2 = document.createElement('canvas'); c2.width = 960; c2.height = 1280; const j2 = await new Promise(z => c2.toBlob(z, 'image/jpeg'));
    const c3 = document.createElement('canvas'); c3.width = 1280; c3.height = 960; const j3 = await new Promise(z => c3.toBlob(z, 'image/jpeg'));
    const big = new Blob([j2, new Uint8Array(300000)], { type: 'image/jpeg' }), wide = new Blob([j3, new Uint8Array(300000)], { type: 'image/jpeg' });   // 앱: 사진첩 원본(같은 찍은 시각) · 모양 다른 사진
    let pick = big;
    window.mdNativePhotos = { range: async (s, e) => ({ items: ts >= s && ts <= e ? [{ uri: 'u1', name: 'KakaoTalk_1.jpg', ts: ts + 1000 }] : [] }), blob: async () => pick };
    const o = await __T.photoSaveBlob(p);
    pick = wide; const ow = await __T.photoSaveBlob(p); pick = big;   // 모양이 다르면(연사·지운 원본) 원본 아님
    const orc = await __T.photoSaveBlob({ ...p, rcv: 1 });   // 남이 보낸 사진은 내 사진첩 사진으로 안 바꿈
    const saved = []; window.mdNativeSave = async (b, n) => { saved.push([b, n]); };
    await __T.savePhotos([p, { ...p, id: 's597b', ts: ts + 1000000 }], 'x');
    delete window.mdNativePhotos; delete window.mdNativeSave;
    return { a, g, sameLen: twice.size === (await __T.photoSaveBlob(p, false)).size, orig: o === big, notWide: ow !== wide && ow !== big, notRcv: orc !== big, n: saved.length, s0: saved[0] && saved[0][0] === big, s1: saved[1] ? (await __T.famExif(saved[1][0])).ts === ts + 1000000 : false };
  });
  const want = Date.parse('2026-12-13T22:55:07+09:00');
  ok(r.a.ts === want && Math.abs(r.a.lat - 37.4602) < 1e-4 && Math.abs(r.a.lng - 126.4407) < 1e-4, '시각·위치를 사진에 붙임: ' + JSON.stringify(r.a));
  ok(r.g.ts === want && r.g.lat == null, '짐작 자리는 위치 안 붙임: ' + JSON.stringify(r.g));
  ok(r.sameLen, '이미 붙은 사진에 두 번 안 붙임');
  ok(r.orig && r.notWide && r.notRcv && r.n === 2 && r.s0 && r.s1, '앱은 사진첩 원본을, 원본이 없으면 시각 붙인 사진을 저장: ' + JSON.stringify(r));
  noErr(page, '사진 저장');
});

// ─── 판 -620: 꾹 누르면 고치기·지우기(사용자 '3일차.4일차 다 지우려면?' → '꾹 누르면 지우거나 수정하기 뜨는게 보통아닌가?' → '모든 곳에 다 적용해') ───
async function hold620(page, sel, i = 0) {   // 실제 손가락(touch)으로 0.7초
  const b = await page.evaluate(([s, n]) => { const e = [...document.querySelectorAll(s)].filter(x => x.getClientRects().length)[n]; if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 120), y: r.top + r.height / 2 }; }, [sel, i]);
  ok(b, '꾹 누를 칸이 없어요: ' + sel); await sleep(250);
  const c = await page.ctx.newCDPSession(page), pt = [{ x: b.x, y: b.y }];
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt }); await sleep(700); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(450);
  return page.evaluate(() => [...document.querySelectorAll('.sheet-bg .n-row')].map(e => e.textContent));
}
const menu620 = (page, re) => page.evaluate(r => { const e = [...document.querySelectorAll('.sheet-bg .n-row')].find(x => new RegExp(r).test(x.textContent)); if (!e) throw new Error('메뉴에 없어요 ' + r); e.click(); }, re.source);
async function seed620(page) {
  await page.goto(BASE + '?my=1'); await sleep(300);
  await page.evaluate(async () => { const S = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = Date.parse('2025-09-15T10:00:00+09:00'), days = [];
    for (let d = 0; d < 4; d++) { const id = 'walk_h' + d, t0 = T0 + d * 864e5, tr = []; for (let i = 0; i < 40; i++) tr.push([36.35 + i * .0004, 127.38 + d * .01, t0 + i * 3e5, 30, 1]);
      S('track:' + id, tr); S('walkMode:' + id, 'travel'); S('walkAlbum:' + id, 'album_h'); S('trackName:' + id, `시험 여행 ${d + 1}일차`); S('walkTz:' + id, 'Asia/Seoul'); days.push(id);
      for (let k = 0; k < (d === 3 ? 0 : 3); k++) { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const x = cv.getContext('2d'); x.fillStyle = `hsl(${d * 90 + k * 30},60%,50%)`; x.fillRect(0, 0, 64, 48); const b = await new Promise(z => cv.toBlob(z, 'image/jpeg')); const q = tr[5 + k * 3];
        await __T.photoPut({ id: `phh_${d}_${k}`, t: id, ts: q[2] + 1000, lat: q[0], lng: q[1], blob: b, thumb: cv.toDataURL('image/jpeg'), ...(k ? {} : { m: '메모' + d }) }); } }
    S('walkPhOrder:walk_h2', ['phh_2_2', 'phh_2_0', 'phh_2_1']); S('walkCover:album_h', 'phh_2_1'); S('albums', [{ id: 'album_h', name: '시험 여행', mode: 'travel', days, at: T0, last: T0 }]); });
}
const days620 = page => page.evaluate(() => [...document.querySelectorAll('.ts-dl')].map(e => e.textContent.replace(/ ·.*월 /, ' ').slice(0, 8)));
await test('여행 하루만 지우기 · 날짜 칸을 꾹 누르면 수정하기·이날 지우기, 되돌리면 사진·차례·대표까지 (판 -620)', async page => {
  await seed620(page); await page.goto(BASE + '?my=1&t=album_h&all=1'); await sleep(1800);
  // 짧게 누르거나 밀면 안 뜸
  await page.evaluate(() => document.querySelectorAll('.ts-dl')[2].scrollIntoView({ block: 'center' })); await page.mouse.click(120, 420); await sleep(200);
  ok(!(await page.evaluate(() => document.querySelector('.sheet-bg .n-row'))), '짧게 누르면 메뉴가 안 떠요');
  const m = await hold620(page, '.ts-dl', 2); ok(m.length === 3 && /^수정하기/.test(m[0]) && /^종류 바꾸기/.test(m[1]) && /^이날 지우기/.test(m[2]) && /사진 3장/.test(m[2]), '꾹 누르면 수정하기·종류 바꾸기(판 -675)·이날 지우기: ' + JSON.stringify(m));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-menu.png' });
  await menu620(page, /이날 지우기/); await sleep(3000);
  const a = await page.evaluate(async () => ({ n: document.querySelectorAll('.ts-dl').length, bar: (document.querySelector('.mv-undo') || {}).textContent || '', days: JSON.parse(localStorage.getItem('albums'))[0].days.join(), tr: localStorage.getItem('track:walk_h2'), ph: (await __T.photoList('walk_h2')).length, gone: 'walk_h2' in JSON.parse(localStorage.getItem('recGone')), pg: 'phh_2_0' in JSON.parse(localStorage.getItem('phGone')), other: (await __T.photoList('album_h')).length }));
  ok(a.n === 3 && a.days === 'walk_h0,walk_h1,walk_h3' && a.tr === null && a.ph === 0 && a.gone && a.pg && a.other === 6 && /9월 17일.*지웠어요.*되돌리기/.test(a.bar), '3일차만 지워지고 아래에 되돌리기: ' + JSON.stringify(a));
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-undo.png' });
  ok(await page.evaluate(() => { const r = document.querySelectorAll('.ts-dl')[2].getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }), '지운 뒤 맨 위로 튀지 않고 지운 자리가 보여요');
  // 다른 기기의 예전 목록이 와도 안 붙음
  const g = await page.evaluate(() => { __T.albumsMergeIn([{ id: 'album_h', name: 'x', days: ['walk_h0', 'walk_h1', 'walk_h2', 'walk_h3'] }]); return JSON.parse(localStorage.getItem('albums'))[0].days.join(); }); ok(g === 'walk_h0,walk_h1,walk_h3', '지운 날이 다른 기기 목록에서 다시 붙지 않아요 ' + g);
  await page.evaluate(() => document.querySelector('.mv-undo button').click()); await sleep(3000);
  const b = await page.evaluate(async () => { const A = JSON.parse(localStorage.getItem('albums'))[0], id = A.days[2], L = await __T.photoList(id); return { n: document.querySelectorAll('.ts-dl').length, k: A.days.length, nid: id !== 'walk_h2', len: JSON.parse(localStorage.getItem('track:' + id) || '[]').length, ms: L.map(p => p.m || '-').join(), cv: L.some(p => p.id === JSON.parse(localStorage.getItem('walkCover:album_h'))), nm: JSON.parse(localStorage.getItem('trackName:' + id)), left: __T.dayGoneList('album_h').length, ts: Object.keys(JSON.parse(localStorage.getItem('phGoneTs') || '{}')).length }; });
  ok(b.n === 4 && b.k === 4 && b.nid && b.len === 40 && b.ms === '-,메모2,-' && b.cv && b.nm === '시험 여행 3일차' && !b.left && !b.ts, '되돌리면 길·사진 차례·메모·대표 사진까지 그대로: ' + JSON.stringify(b));
  // 3·4일차를 다 지우고, 막대가 사라진 뒤에도 ⋯에서 되돌리기
  for (let i = 0; i < 2; i++) { await hold620(page, '.ts-dl', 2); await menu620(page, /이날 지우기/); await sleep(2600); }
  ok((await page.evaluate(() => document.querySelectorAll('.ts-dl').length)) === 2, '3·4일차를 다 지우면 이틀만 남아요');
  await page.reload(); await sleep(1500); await page.evaluate(() => document.querySelector('.vb-ib[aria-label="더보기"]').click()); await sleep(300); await menu620(page, /지운 날 되돌리기/); await sleep(300);
  const l = await page.evaluate(() => [...document.querySelectorAll('.sheet-bg .n-row')].map(e => e.textContent)); ok(l.length === 2, '지운 날 둘이 목록에: ' + JSON.stringify(l)); await menu620(page, /9월 18일/); await sleep(2600);
  ok((await page.evaluate(() => document.querySelectorAll('.ts-dl').length)) === 3, '고른 날만 되돌아와요'); noErr(page, '하루 지우기');
});
await test('여행 하루 지우기 · 되돌릴 자료를 못 남기면 아무것도 안 지움, 30일 지나면 비움, 기록 중인 날은 안 지움 (판 -620)', async page => {
  await seed620(page);
  const r = await page.evaluate(async () => { const o = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { if (String(k).startsWith('dayDel:')) throw new Error('full'); return o.apply(this, arguments); };
    const k = await __T.dayDelDo('album_h', ['walk_h2'], '3일차'); IDBObjectStore.prototype.put = o; return { k, d: JSON.parse(localStorage.getItem('albums'))[0].days.length, p: (await __T.photoList('walk_h2')).length, s: (document.querySelector('.sheet-bg') || {}).textContent || '', g: localStorage.getItem('dayGone') }; });
  ok(r.k === null && r.d === 4 && r.p === 3 && /지우지 않았어요/.test(r.s) && !r.g, '못 남기면 그대로 두고 알려요: ' + JSON.stringify(r));
  const q = await page.evaluate(async () => { localStorage.setItem('walkNow', '"walk_h3"'); const live = await __T.dayDelDo('album_h', ['walk_h3'], '4일차'); localStorage.removeItem('walkNow'); await __T.dayDelDo('album_h', ['walk_h2'], '3일차');
    const L = JSON.parse(localStorage.getItem('dayGone')); L[0].at -= 31 * 864e5; localStorage.setItem('dayGone', JSON.stringify(L)); await __T.dayDelClean();
    const left = await new Promise(z => { const o = indexedDB.open('mpdTrip', 1); o.onsuccess = () => { const g = o.result.transaction('kv').objectStore('kv').getAllKeys(); g.onsuccess = () => z(g.result.filter(k => String(k).startsWith('dayDel:')).length); }; }); return { live, left, ls: localStorage.getItem('dayGone') }; });
  ok(q.live === null && q.left === 0 && q.ls === '[]', '기록 중인 날은 안 지우고, 30일 지난 것은 비워요: ' + JSON.stringify(q));
});
await test('꾹 누르기는 어디서나 · 내 MPD 칸·사진·여행 계획·일정 칸·첫 화면 이야기 (판 -620)', async page => {
  await seed620(page); page.on('dialog', d => d.accept());
  await page.evaluate(() => { const p = { id: 'pl_h', name: '오사카 1안', start: '2027-03-01', nd: 2, it: [{ id: 'i1', d: 0, n: '시장', k: 'spot', t: '', lat: 34.66, lng: 135.5 }, { id: 'i2', d: 0, n: '성', k: 'spot', t: '', lat: 34.68, lng: 135.52 }, { id: 'i3', d: 1, n: '공원', k: 'spot', t: '', lat: 34.65, lng: 135.51 }] }; __T.planSave(JSON.parse(JSON.stringify(p))); __T.planSave({ ...JSON.parse(JSON.stringify(p)), id: 'pl_h2', name: '오사카 2안' }); });
  // 사진
  await page.goto(BASE + '?my=1&t=album_h&all=1'); await sleep(1800);
  const ph = await hold620(page, '.ts-tl [data-pid], .ts-tl [data-hp]'); ok(/한 줄 메모/.test(ph[0]) && ph.some(x => /^다른 곳으로 옮기기/.test(x)) && ph.some(x => /^사진 지우기/.test(x)) && !(await page.evaluate(() => document.querySelector('.ph-mm'))), '사진을 꾹 누르면 사진 메뉴(크게 열리지 않음): ' + JSON.stringify(ph));
  await menu620(page, /사진 지우기/); await sleep(900); ok((await page.evaluate(async () => (await __T.photoList('album_h')).length)) === 8, '사진 한 장만 지워져요');
  // 기록 하루 화면으로 가는 링크는 여행 안에선 그날 메뉴
  // 내 MPD 목록
  await page.goto(BASE + '?my=1'); await sleep(1500); const li = await hold620(page, 'a[href*="my=1&t=album_h"]'); ok(li.length === 3 && /^수정하기/.test(li[0]) && /^앨범에 올리기/.test(li[1]) && /^이 여행 지우기/.test(li[2]) && /4일치/.test(li[2]) && /my=1$/.test(page.url()), '목록 여행 칸을 꾹 누르면 메뉴(열리지 않음): ' + JSON.stringify(li) + page.url());
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-list.png' });
  // 첫 화면 이야기 카드
  await page.goto(BASE); await sleep(2500); const st = await hold620(page, 'a.c-st'); ok(/^수정하기/.test(st[0]), '첫 화면 이야기 카드도: ' + JSON.stringify(st));
  // 계획 목록 · 이름 비슷한 둘 중 누른 것만
  await page.goto(BASE + '?plan=1'); await sleep(1200); const pl = await page.evaluate(() => [...document.querySelectorAll('a.n-row,a.n-rc')].findIndex(e => /2안/.test(e.textContent))); const pm = await hold620(page, 'a.n-row,a.n-rc', pl); ok(/이름 · 날짜/.test(pm[0]) && /이 계획 지우기/.test(pm[1]), '계획 칸: ' + JSON.stringify(pm));
  await menu620(page, /이 계획 지우기/); await sleep(1500); ok((await page.evaluate(() => __T.planAll().map(p => p.id).join())) === 'pl_h', '누른 계획만 지워져요');
  // 일정 칸: 꾹 눌렀다 떼면 메뉴, 순서는 그대로
  await page.goto(BASE + '?plan=1&p=pl_h'); await sleep(2500); const it = await hold620(page, '.tv-it[data-iid="i2"]'); ok(/^수정하기/.test(it[0]) && /^일정에서 빼기/.test(it[1]), '일정 칸: ' + JSON.stringify(it));
  ok((await page.evaluate(() => __T.planAll()[0].it.map(x => x.id).join())) === 'i1,i2,i3', '꾹 누르기만 하면 순서는 안 바뀌어요'); await menu620(page, /일정에서 빼기/); await sleep(500);
  ok((await page.evaluate(() => __T.planAll()[0].it.map(x => x.id).join())) === 'i1,i3', '누른 칸만 빠져요'); noErr(page, '꾹 누르기');
});
await test('하루 기록을 지우면 여행 묶음에서도 빠짐 (판 -620)', async page => {   // 예전엔 walkAlbum 칸을 지운 뒤 읽어서 지운 날 번호가 여행에 남았음
  await seed620(page); page.on('dialog', d => d.accept());
  const d = await page.evaluate(async () => { await __T.recDelAsk('walk_h1'); return JSON.parse(localStorage.getItem('albums'))[0].days.join(); }); ok(d === 'walk_h0,walk_h2,walk_h3', d);
});
await test('여행 하루 지우기 · 지우다·되돌리다 앱이 꺼져도, 여행을 합쳐도, 다른 기기에서도 맞음 (판 -620 점검자)', async page => {
  await seed620(page); const S = f => page.evaluate(f);
  // 사진을 지우다 멈춤 → 목록에 다시 안 나타나고, 다음에 마저 지움
  await S(() => { const o = IDBObjectStore.prototype.delete; let n = 0; IDBObjectStore.prototype.delete = function (k) { if (String(k).startsWith('phh_') && ++n > 1) { return new Promise(() => {}), (() => { throw new Error('stop'); })(); } return o.apply(this, arguments); }; return __T.dayDelDo('album_h', ['walk_h2'], '9월 17일').catch(() => {}); });
  await page.goto(BASE + '?my=1&full=1'); const a = await S(async () => { const tr = localStorage.getItem('track:walk_h2'); await __T.dayDelClean(); const n = await new Promise(z => { const q = indexedDB.open('baldojang'); q.onsuccess = () => { const g = q.result.transaction('photos').objectStore('photos').getAllKeys(); g.onsuccess = () => z(g.result.filter(k => /^phh_2/.test(k)).length); }; }); return { tr, n, L: __T.dayGoneList('album_h').length }; });
  ok(a.tr === null && a.n === 0 && a.L === 1, '지우다 멈춰도 기록은 이미 없고 사진은 다음에 마저: ' + JSON.stringify(a));
  // 되돌리다 멈춤 → 다시 해도 한 벌
  await S(async () => { const k = __T.dayGoneList('album_h')[0].k, o = IDBObjectStore.prototype.put; let n = 0; IDBObjectStore.prototype.put = function (v) { if (v && v.blob && ++n > 2) { IDBObjectStore.prototype.delete = () => { throw new Error('dead'); }; throw new Error('stop'); } return o.apply(this, arguments); }; try { await __T.dayDelUndo('album_h', k); } catch {} });
  await page.goto(BASE + '?my=1&full=1'); const b = await S(async () => { await __T.dayDelUndo('album_h', __T.dayGoneList('album_h')[0].k); let tk = 0; for (let i = 0; i < localStorage.length; i++) if (/^track:walk_/.test(localStorage.key(i))) tk++; return { tk, d: JSON.parse(localStorage.getItem('albums'))[0].days.length, p: (await __T.photoList('album_h')).length }; });
  ok(b.tk === 4 && b.d === 4 && b.p === 9, '되돌리다 끊겨 다시 해도 한 벌: ' + JSON.stringify(b));
  // 여행 번호가 바뀌어도(합치기) 되돌릴 수 있음
  const c = await S(async () => { const d = JSON.parse(localStorage.getItem('albums'))[0].days; await __T.dayDelDo('album_h', [d[3]], '9월 18일'); const A = JSON.parse(localStorage.getItem('albums'))[0]; A.id = 'album_n'; A.days.forEach(x => localStorage.setItem('walkAlbum:' + x, '"album_n"')); localStorage.setItem('albums', JSON.stringify([A])); await __T.dayDelClean(); const L = __T.dayGoneList('album_n'); const r = L[0] && await __T.dayDelUndo('album_n', L[0].k); const N = JSON.parse(localStorage.getItem('albums'))[0].days; return { n: L.length, r: !!r, d: N.length, w: JSON.parse(localStorage.getItem('walkAlbum:' + N[3])) }; });
  ok(c.n === 1 && c.r && c.d === 4 && c.w === 'album_n', '합친 여행에서도 되돌리기: ' + JSON.stringify(c));
  // 다른 기기에서 지운 날은 여행 묶음에서도
  const e = await S(async () => { const id = JSON.parse(localStorage.getItem('albums'))[0].days[1]; await __T.recWipe(id, true); return JSON.parse(localStorage.getItem('albums'))[0].days.length; }); ok(e === 3, '다른 기기에서 지운 날 번호가 남지 않아요 ' + e);
  // 보낸 링크 지우기는 끊겨도 할 일로 남음
  const g = await S(async () => { localStorage.setItem('guestDropQ', JSON.stringify([{ r: 'gvx', mn: 1, ph: {}, at: Date.now() }])); await __T.guestDropRun(); const a = JSON.parse(localStorage.getItem('guestDropQ')).length, f = window.fetch; window.fetch = async () => new Response('{"idToken":"t","refreshToken":"r","localId":"u","expiresIn":"3600"}', { status: 200 }); await __T.guestDropRun(); window.fetch = f; return [a, JSON.parse(localStorage.getItem('guestDropQ')).length].join(); }); ok(g === '1,0', '서버에서 못 지운 링크는 남겨 뒀다가 지워요 ' + g);
});
await test('여행 ⋯ 하루만 지우기 · 지운 마지막 날을 다시 넣으라고 권하지 않음 (판 -620 점검자)', async page => {
  await seed620(page); await page.goto(BASE + '?my=1&t=album_h&all=1'); await sleep(1500); await page.evaluate(() => document.querySelector('.vb-ib[aria-label="더보기"]').click()); await sleep(300); await menu620(page, /하루만 지우기/); await sleep(300); await menu620(page, /^3일차/); await sleep(2600);
  const r = await page.evaluate(async () => { const d = JSON.parse(localStorage.getItem('albums'))[0].days; await __T.dayDelDo('album_h', ['walk_h3'], '9월 18일'); const T = Date.parse('2025-09-17T11:00:00+09:00'), X = [0, 1, 2, 3].map(i => ({ uri: 'u' + i, name: i + '.jpg', ts: T + i * 6e5 + (i > 1 ? 864e5 : 0), lat: 36.36, lng: 127.4 })); window.mdNativePhotos = { range: async (a, b) => ({ items: X.filter(x => x.ts >= a && x.ts <= b) }), blob: async () => new Blob() };
    const P = await __T.phEdge(['walk_h0', 'walk_h1']); return { d: d.length, c: P ? P.cand.length : 0 }; });
  ok(r.d === 3 && r.c === 0, '⋯에서도 하루만 지우고, 일부러 지운 날은 다시 안 권해요: ' + JSON.stringify(r));
});
await test('켜는 동안 화면은 첫 화면 모양 · 켜면 거둠 (판 -636)', async page => {
  await seed(page); await page.evaluate(() => { localStorage.setItem('homeStyle', JSON.stringify('map')); localStorage.setItem('homeMapNew', 'true'); localStorage.setItem('homeMyNew', 'true'); });
  // 앱 코드를 1.5초 늦게 줘서 켜는 동안 화면을 붙잡아 봄
  HOLD = 1500; try {
  const go = page.goto(BASE); await sleep(700);
  const a = await page.evaluate(() => ({ cls: document.documentElement.className, sheet: !!document.querySelector('#app .bt-sheet'), bg: getComputedStyle(document.body).backgroundImage }));
  ok(/md-boot-home/.test(a.cls) && a.sheet && a.bg === 'none', '켜는 동안 지도 바탕 + 아래 판, 하늘·산 그림 없음: ' + JSON.stringify(a));
  await go; await sleep(800);
  const b = await page.evaluate(() => ({ cls: document.documentElement.className, sheet: !!document.querySelector('.bt-sheet,.bt-stuck'), done: !!(window.__mdBoot && window.__mdBoot.done), home: !!document.querySelector('.mh-sheet') }));
  ok(!/md-boot/.test(b.cls) && !b.sheet && b.done && b.home, '켜지면 거두고 첫 화면: ' + JSON.stringify(b));
  // 첫 화면이 아닌 주소는 글만(지도 모양 아님)
  const go2 = page.goto(BASE + '?my=1'); await sleep(700);
  const c = await page.evaluate(() => ({ cls: document.documentElement.className, sheet: !!document.querySelector('.bt-sheet'), txt: document.querySelector('#app').textContent }));
  ok(/md-boot/.test(c.cls) && !/md-boot-home/.test(c.cls) && !c.sheet && /불러오는 중/.test(c.txt), '다른 주소는 글만: ' + JSON.stringify(c));
  await go2;
  // 기록이 하나도 없는 처음 쓰는 사람은 첫 화면이 지도가 아니라서 지도 모양을 안 보임
  await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^walkMode:/.test(k)) localStorage.removeItem(k); });
  const go3 = page.goto(BASE); await sleep(700);
  const e = await page.evaluate(() => ({ cls: document.documentElement.className, sheet: !!document.querySelector('.bt-sheet') }));
  ok(!/md-boot-home/.test(e.cls) && !e.sheet, '처음 쓰는 사람은 지도 모양 아님: ' + JSON.stringify(e));
  await go3; } finally { HOLD = 0; } noErr(page, '켜는 동안 화면');
  // 판 -670 첫 화면이 내 MPD면 켜는 동안도 내 MPD 모양(여행 칸이면 어둡게)
  await seed(page); await page.evaluate(() => { localStorage.setItem('homeStyle', JSON.stringify('my')); localStorage.setItem('homeMyNew', 'true'); localStorage.setItem('myView', JSON.stringify('trip')); });
  HOLD = 1500; const go4 = page.goto(BASE); await sleep(700); HOLD = 0;   /* 이미 연 요청에만 걸림 */
  const f = await page.evaluate(() => ({ cls: document.documentElement.className, my: !!document.querySelector('#app .bt-my') }));
  ok(/md-boot-my/.test(f.cls) && /md-boot-dk/.test(f.cls) && f.my, '내 MPD 첫 화면은 켜는 동안도 그 모양: ' + JSON.stringify(f));
  await go4; await sleep(800);
  ok(await page.evaluate(() => !/md-boot/.test(document.documentElement.className) && !document.querySelector('.bt-my') && document.documentElement.classList.contains('mm-home')), '켜지면 거두고 내 MPD 첫 화면');
});
// ─── 판 -651: 국내 여행에 딸이 보낸 뉴질랜드 사진·여행 끝난 뒤 집 근처 모임 사진이 섞임 (사용자 '이런 경우를 해결해야해' · '딸의 여행도 따로 정리해' · '여행 끝나고 다른 이벤트를 같은 날에 할 경우도 있어' · '같이 묶더라도, 분리하기 편하게 만들면되') ───
await test('섞인 사진 나누기 · 같은 때 먼 곳 사진은 새 여행으로 · 여행 끝난 뒤 집 근처 사진 · 되돌리기 (판 -651)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), H = 3600e3, D = 864e5, T0 = Date.UTC(2023, 9, 2, 23);   // 10월 3일 08시(한국)
    set('tripScan', { geo: [0, 1, 2, 3, 4, 5, 6].map(i => [Date.UTC(2023, 8, 1 + i * 3, 3), 37.26, 127.03]), n: {} });   // 집: 수원
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; cv.getContext('2d').fillRect(0, 0, 32, 24);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); let ci = 0;
    const thumbOf = () => { const c = document.createElement('canvas'); c.width = 32; c.height = 24; const g = c.getContext('2d'); ci++; g.fillStyle = `rgb(${ci * 37 % 255},${ci * 91 % 255},${ci * 53 % 255})`; g.fillRect(0, 0, 32, 24); return c.toDataURL(); };   // 사진마다 다른 그림(똑같으면 겹친 사진 정리 phDedupe가 지움)
    const KR = [[37.75, 128.88], [37.13, 128.19], [37.88, 127.73]], NZ = [[-36.85, 174.76], [-38.14, 176.25], [-45.03, 168.66]], days = [];
    for (let d = 0; d < 3; d++) { const id = 'mx' + d, tr = []; days.push(id);
      for (let h = 0; h < 8; h++) { const q = KR[d], ts = T0 + d * D + h * H + 123; tr.push([q[0] + h * .001, q[1], ts]); await __T.photoPut({ id: `k${d}_${h}`, t: id, ts, lat: q[0] + h * .001, lng: q[1], blob: jpg, thumb: thumbOf() }); }
      for (let h = 0; h < 4; h++) { const q = NZ[d], ts = T0 + d * D + h * 2 * H + 30 * 60000; tr.push([q[0], q[1], ts]); await __T.photoPut({ id: `n${d}_${h}`, t: id, ts, lat: q[0], lng: q[1] + h * .001, blob: jpg, thumb: thumbOf() }); }
      tr.sort((a, b) => a[2] - b[2]); set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, `뉴질랜드 여행 ${d + 1}일차`); set('walkAlbum:' + id, 'album_mx'); set('walkTz:' + id, 'Asia/Seoul');
      set('walkNote:' + id, '📷 사진 12장으로 거꾸로 만든 기록이에요(위치 있는 사진 12장).'); }
    for (let h = 0; h < 4; h++) await __T.photoPut({ id: 'e' + h, t: 'mx2', ts: T0 + 2 * D + (11 + h * .3) * H + 7, lat: 37.27, lng: 127.04, blob: jpg, thumb: thumbOf() });   // 마지막 날 저녁 집 근처 모임
    set('albums', [{ id: 'album_mx', name: '뉴질랜드 여행', mode: 'travel', days, at: Date.now(), src: 'photos' }]);
  });
  // 화면 그림(GitHub 시험 결과에 shots로 남음): 여행 화면 안내 줄 → 나누기 창
  await page.goto(BASE + '?my=1&t=album_mx'); await sleep(3500);
  const l0 = await page.evaluate(() => [...document.querySelectorAll('.js-line')].map(e => e.textContent).join(' / '));
  ok(/같은 때 멀리 떨어진 곳 사진 12장이 섞여 있어요/.test(l0), '여행 화면에 먼 곳 사진 나누기 줄(다른 줄보다 먼저): ' + l0);
  fs.mkdirSync(path.join(ROOT, 'tests/shots'), { recursive: true });
  await page.evaluate(() => { const l = [...document.querySelectorAll('.js-line')].find(e => /섞여 있어요/.test(e.textContent)); l.scrollIntoView({ block: 'center' }); });
  await page.screenshot({ path: path.join(ROOT, 'tests/shots/mix-line.png') });
  if (process.env.CI) console.log('SHOT mix-line ' + fs.readFileSync(path.join(ROOT, 'tests/shots/mix-line.png')).toString('base64'));   // 결과 파일을 못 받는 곳에서도 그림을 볼 수 있게
  await page.evaluate(() => [...document.querySelectorAll('.js-line')].find(e => /섞여 있어요/.test(e.textContent)).querySelector('.a').click());
  for (let k = 0; k < 30 && !(await page.evaluate(() => [...document.querySelectorAll('.sheet h2')].some(h => h.textContent === '사진 나누기'))); k++) await sleep(500);
  const sh = await page.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].find(x => x.querySelector('h2') && x.querySelector('h2').textContent === '사진 나누기'); return s ? { on: s.querySelectorAll('.pp-t:not(.off)').length, keep: s.querySelector('[aria-label="남는 여행 이름"]').value, go: s.querySelector('.btn.primary').textContent } : null; });
  ok(sh && sh.on === 12 && /사진 12장을 새 여행으로 옮기기/.test(sh.go), '나누기 창: 먼 곳 사진 12장이 골라져 있음: ' + JSON.stringify(sh));
  await page.screenshot({ path: path.join(ROOT, 'tests/shots/mix-sheet.png') });
  if (process.env.CI) console.log('SHOT mix-sheet ' + fs.readFileSync(path.join(ROOT, 'tests/shots/mix-sheet.png')).toString('base64'));
  const dy = await page.evaluate(async () => { const s = [...document.querySelectorAll('.sheet')].find(x => x.querySelector('h2') && x.querySelector('h2').textContent === '사진 나누기');
    s.querySelector('.pp-more').click(); const h = [...s.querySelectorAll('.pp-have .pp-more')].find(b => /이날 모두 고르기/.test(b.textContent)); h.click(); await new Promise(z => setTimeout(z, 100));
    const go = s.querySelector('.btn.primary'), r = go.getBoundingClientRect(); return { go: go.textContent, h: h.textContent, vis: r.bottom <= innerHeight + 1 && r.top >= 0 }; });
  ok(/사진 2[0-9]장을 새 여행으로/.test(dy.go) && /이날 모두 빼기/.test(dy.h) && dy.vis, '날 이름을 누르면 그날 사진을 한꺼번에 고르고, 옮기기 단추는 늘 화면 안에(판 -662): ' + JSON.stringify(dy));
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(e => e.remove()));
  const r = await page.evaluate(async () => {
    const G = await __T.mixFind('album_mx');
    const who = G.find(g => g.kind === 'who'), end = G.find(g => g.kind === 'end');
    const x = await __T.mixDo('album_mx', who.ids, '뉴질랜드 여행', '강원 여행', () => {});
    const al = JSON.parse(localStorage.getItem('albums')), A = al.find(a => a.id === 'album_mx'), B = al.find(a => a.id === x.al);
    const inA = (await __T.photoList('album_mx')).map(p => p.id), inB = (await __T.photoList(x.al)).map(p => p.id);
    const tr0 = JSON.parse(localStorage.getItem('track:mx0')), far = tr0.some(p => p[0] < 0);
    const names = B.days.map(d => JSON.parse(localStorage.getItem('trackName:' + d))), namesA = A.days.map(d => JSON.parse(localStorage.getItem('trackName:' + d)));
    const G2 = await __T.mixFind('album_mx');
    return { G: G.map(g => [g.kind, g.ids.length]), whoNz: who.ids.every(id => id[0] === 'n'), endE: end && end.ids.every(id => id[0] === 'e'), x, A: { name: A.name, n: A.days.length }, B: { name: B.name, n: B.days.length },
      inA: inA.filter(id => id[0] === 'n').length, inB: inB.length, inBk: inB.filter(id => id[0] !== 'n').length, far, names, namesA, G2: G2.map(g => g.kind) };
  });
  ok(JSON.stringify(r.G) === '[["who",12],["end",4]]' && r.whoNz && r.endE, '먼 곳 사진 12장·여행 끝난 뒤 4장을 알아봄: ' + JSON.stringify(r));
  ok(r.A.name === '강원 여행' && r.A.n === 3 && r.B.name === '뉴질랜드 여행' && r.B.n === 3 && r.inA === 0 && r.inB === 12 && r.inBk === 0, '먼 곳 사진은 새 여행(사흘)으로, 남는 여행 이름도 바뀜: ' + JSON.stringify(r));
  ok(!r.far, '남는 여행 길에서 뉴질랜드로 가는 선이 사라짐: ' + JSON.stringify(r));
  ok(r.names.join('|') === '뉴질랜드 여행 1일차|뉴질랜드 여행 2일차|뉴질랜드 여행 3일차' && r.namesA.join('|') === '강원 여행 1일차|강원 여행 2일차|강원 여행 3일차', '날 이름도 새 차례로: ' + JSON.stringify(r));
  ok(JSON.stringify(r.G2) === '["end"]', '나눈 뒤엔 여행 끝난 뒤 사진만 남아 물음: ' + JSON.stringify(r.G2));
  await page.goto(BASE + '?my=1&t=album_mx'); await sleep(3000);
  const l = await page.evaluate(() => [...document.querySelectorAll('.js-line')].map(e => e.textContent).join(' / '));
  ok(/여행이 끝난 뒤 찍은 사진 4장이 섞여 있어요/.test(l), '여행 화면에 나누기 줄: ' + l);
  const u = await page.evaluate(async () => { const b = await __T.mixUndoDo(); const al = JSON.parse(localStorage.getItem('albums')), A = al.find(a => a.id === 'album_mx');
    return { b, n: al.length, name: A.name, nz: (await __T.photoList('album_mx')).filter(p => p.id[0] === 'n').length, tr: JSON.parse(localStorage.getItem('track:mx0')).some(p => p[0] < 0), nm: JSON.parse(localStorage.getItem('trackName:mx1')) }; });
  ok(u.b === 'album_mx' && u.n === 1 && u.name === '뉴질랜드 여행' && u.nz === 12 && u.tr && u.nm === '뉴질랜드 여행 2일차', '되돌리면 처음 그대로: ' + JSON.stringify(u));
  noErr(page, '섞인 사진 나누기');
});
await test('하루뿐인 여행 나누기 · 곳 카드 꾹 누르기 · 집 생일 동영상은 안 섞음 (판 -659)', async page => {
  // 사용자 캡처: 회사 단체 사진(낮 1시) 하루 여행에 그날 밤 9시 집 생일 동영상 셋이 섞였는데 나눌 길이 없었음('여행 나누기'는 날이 둘 넘어야 보였음)
  await page.goto(BASE + '?my=1'); await sleep(600);
  const r = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), H = 3600e3, T0 = Date.UTC(2025, 2, 7, 4, 16);   // 3월 7일 13:16(한국)
    set('tripScan', { geo: [0, 1, 2, 3, 4, 5, 6].map(i => [Date.UTC(2025, 1, 1 + i * 3, 12), 37.40, 127.10]), n: {} });   // 집
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; cv.getContext('2d').fillRect(0, 0, 32, 24);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); let ci = 0;
    const thumbOf = () => { const c = document.createElement('canvas'); c.width = 32; c.height = 24; const g = c.getContext('2d'); ci++; g.fillStyle = `rgb(${ci * 37 % 255},${ci * 91 % 255},${ci * 53 % 255})`; g.fillRect(0, 0, 32, 24); return c.toDataURL(); };
    const O = [37.48, 127.03];   // 회사(집에서 10km 남짓)
    set('track:pv0', [[O[0], O[1], T0], [O[0] + .0002, O[1], T0 + 4 * 60000]]); set('walkMode:pv0', 'travel'); set('trackName:pv0', '회사 팀 1일차'); set('walkAlbum:pv0', 'album_pv'); set('walkTz:pv0', 'Asia/Seoul');
    for (let i = 0; i < 4; i++) await __T.photoPut({ id: 'o' + i, t: 'pv0', ts: T0 + i * 60000 + 123, lat: O[0], lng: O[1], blob: jpg, thumb: thumbOf() });
    for (let i = 0; i < 3; i++) await __T.photoPut({ id: 'b' + i, t: 'pv0', ts: T0 + 7.9 * H + i * 60000, lat: 37.4001, lng: 127.1001, v: 1, dur: 30000, blob: jpg, thumb: thumbOf() });   // 21:09 집 생일 동영상
    await __T.photoPut({ id: 'b3', t: 'pv0', ts: T0 + 8 * H, v: 1, dur: 20000, blob: jpg, thumb: thumbOf() });   // 위치 없는 동영상 하나
    set('albums', [{ id: 'album_pv', name: '회사 팀', mode: 'travel', days: ['pv0'], at: Date.now(), src: 'photos' }]);
    // 넣는 쪽: 집에서·기록과 다른 때 찍은 동영상은 안 넣음, 기록 시간 안·먼 곳은 넣음
    const RT = [[T0, T0 + 4 * 60000]], Hm = [37.40, 127.10];
    const keep = { nightNoLoc: __T.vidKeep({ ts: T0 + 7.9 * H }, RT, Hm, true), nightHome: __T.vidKeep({ ts: T0 + 7.9 * H, lat: 37.401, lng: 127.10 }, RT, Hm, false),
      dayNoLoc: __T.vidKeep({ ts: T0 + 30 * 60000 }, RT, Hm, true), farNight: __T.vidKeep({ ts: T0 + 9 * H, lat: 34.69, lng: 135.50 }, RT, Hm, false) };
    const G = await __T.mixFind('album_pv');
    return { keep, G: G.map(g => [g.kind, g.ids.length, g.ids.every(id => id[0] === 'b')]) };
  });
  ok(!r.keep.nightNoLoc && !r.keep.nightHome && r.keep.dayNoLoc && r.keep.farNight, '동영상 거르기: 밤 집 동영상은 빼고, 기록 시간 안·먼 곳은 넣음: ' + JSON.stringify(r.keep));
  ok(JSON.stringify(r.G) === '[["vid",4,true]]', '예전에 섞여 들어온 동영상 넷을 알아봄: ' + JSON.stringify(r.G));
  await page.goto(BASE + '?my=1&t=album_pv'); await sleep(3500);
  const l0 = await page.evaluate(() => [...document.querySelectorAll('.js-line')].map(e => e.textContent).join(' / '));
  ok(/다른 때 찍은 동영상 4개가 섞여 있어요/.test(l0), '여행 화면 맨 위 한 줄: ' + l0);
  // 곳 카드 꾹 누르기 메뉴 맨 위 '이 곳 사진 따로 빼기'
  const hold = await page.evaluate(async () => { const c = [...document.querySelectorAll('.ts-sc')].find(x => x.querySelector('[data-hp="b0"]')); if (!c) return 'no card';
    const im = c.querySelector('[data-hp="b0"] img'); const R = im.getBoundingClientRect(); const o = { bubbles: true, clientX: R.x + 5, clientY: R.y + 5, pointerId: 1, isPrimary: true, button: 0 };
    im.dispatchEvent(new PointerEvent('pointerdown', o)); await new Promise(z => setTimeout(z, 900)); im.dispatchEvent(new PointerEvent('pointerup', o));
    await new Promise(z => setTimeout(z, 300)); const s = [...document.querySelectorAll('.sheet-bg')].pop(); return s ? s.textContent : 'no menu'; });
  ok(/이 곳 사진 따로 빼기/.test(hold), '곳 카드 꾹 누르기 메뉴에 따로 빼기: ' + String(hold).slice(0, 200));
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(e => e.remove()));
  // ⋯ 여행 나누기(하루뿐) → 사진 골라 빼기 창
  await page.evaluate(() => __T.albumSplitOpen('album_pv'));
  for (let k = 0; k < 20 && !(await page.evaluate(() => [...document.querySelectorAll('.sheet h2')].some(h => h.textContent === '사진 옮기기'))); k++) await sleep(400);
  ok(await page.evaluate(() => [...document.querySelectorAll('.sheet h2')].some(h => h.textContent === '사진 옮기기')), '하루뿐인 여행 나누기는 사진 고르기 창으로');
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(e => e.remove()));
  const x = await page.evaluate(async () => { const y = await __T.mixDo('album_pv', ['b0', 'b1', 'b2'], '3월 7일 생일', '회사 팀', () => {});
    const al = JSON.parse(localStorage.getItem('albums')), B = al.find(a => a.id === y.al), nd = B && B.days[0], tr = nd ? JSON.parse(localStorage.getItem('track:' + nd)) : null;
    return { fail: y.fail, inA: (await __T.photoList('album_pv')).map(p => p.id).sort().join(), inB: y.al ? (await __T.photoList(y.al)).map(p => p.id).sort().join() : '', tr: tr && tr.length, near: tr && Math.abs(tr[0][0] - 37.40) < .01 }; });
  ok(!x.fail && x.inA === 'b3,o0,o1,o2,o3' && x.inB === 'b0,b1,b2' && x.tr >= 2 && x.near, '집 동영상 셋을 새 기록으로: ' + JSON.stringify(x));
  const u = await page.evaluate(async () => { await __T.mixUndoDo(); return (await __T.photoList('album_pv')).map(p => p.id).sort().join(); });
  ok(u === 'b0,b1,b2,b3,o0,o1,o2,o3', '되돌리면 처음 그대로: ' + u);
  const z = await page.evaluate(async () => { const y = await __T.mixDo('album_pv', ['b3'], '밤', '회사 팀', () => {}); if (y.fail) return { fail: y.fail };
    const B = JSON.parse(localStorage.getItem('albums')).find(a => a.id === y.al), tr = JSON.parse(localStorage.getItem('track:' + B.days[0])); await __T.mixUndoDo(); return { lat: tr[0][0] }; });
  ok(!z.fail && Math.abs(z.lat - 37.48) < .01, '위치 없는 동영상만 골라도 새 기록으로(자리는 그날 길에서): ' + JSON.stringify(z));
  noErr(page, '하루뿐인 여행 나누기');
});
// ─── 판 -663: 뉴질랜드 여행 사진 몇 장을 같은 때 처가집 여행으로 바로 (사용자 '처가집으로 바꾸려면?' → '편하게 해. 직관적이게') ───
await test('사진 다른 여행으로 옮기기 · 같은 날 기록에 · 날째로 · 창에 옮길 곳 · 되돌리기 (판 -663)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), H = 3600e3, D = 864e5, T0 = Date.UTC(2023, 9, 2, 23);
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; cv.getContext('2d').fillRect(0, 0, 32, 24);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); let ci = 0;
    const thumbOf = () => { const c = document.createElement('canvas'); c.width = 32; c.height = 24; const g = c.getContext('2d'); ci++; g.fillStyle = `rgb(${ci * 37 % 255},${ci * 91 % 255},${ci * 53 % 255})`; g.fillRect(0, 0, 32, 24); return c.toDataURL(); };
    const mk = async (al, name, pre, n, at, dayIds) => { const days = [];
      for (let d = 0; d < n; d++) { const id = pre + d, tr = []; days.push(id); const q = at[d % at.length];
        for (let h = 0; h < 5; h++) { const ts = T0 + d * D + h * H + 123; tr.push([q[0] + h * .001, q[1], ts]); await __T.photoPut({ id: `${pre}${d}_${h}`, t: id, ts, lat: q[0] + h * .001, lng: q[1], blob: jpg, thumb: thumbOf() }); }
        set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, `${name} ${d + 1}일차`); set('walkAlbum:' + id, al); set('walkTz:' + id, 'Asia/Seoul');
        set('walkNote:' + id, '📷 사진 5장으로 거꾸로 만든 기록이에요(위치 있는 사진 5장).'); }
      return days; };
    const nz = await mk('album_nz', '뉴질랜드 여행', 'nz', 4, [[-36.85, 174.76], [-38.14, 176.25]]);
    const cg = await mk('album_cg', '처가집', 'cg', 3, [[35.1, 129.0]]);
    set('albums', [{ id: 'album_nz', name: '뉴질랜드 여행', mode: 'travel', days: nz, at: Date.now() }, { id: 'album_cg', name: '처가집', mode: 'travel', days: cg, at: Date.now() }]);
  });
  // 창: 사진 한 장을 골라 열면 '어디로 옮길까요?'에 처가집이 먼저, 고르기 전엔 단추가 옮길 곳을 물음
  await page.goto(BASE + '?my=1&t=album_nz'); await sleep(2500);
  await page.evaluate(() => { __T.mixSheet('album_nz', { kind: 'pick', ids: ['nz1_0'] }); });
  for (let k = 0; k < 20 && !(await page.evaluate(() => !!document.querySelector('[data-to]'))); k++) await sleep(300);
  const s0 = await page.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].find(x => x.querySelector('[data-to]')); return s && { h: s.querySelector('h2').textContent, rows: [...s.querySelectorAll('[data-to]')].map(b => b.textContent), go: s.querySelector('.btn.primary').textContent, dis: s.querySelector('.btn.primary').disabled, names: s.querySelector('[aria-label="새 여행 이름"]').closest('.stack').parentElement.hidden }; });
  ok(s0 && s0.h === '사진 옮기기' && /처가집/.test(s0.rows[0]) && /새 여행으로/.test(s0.rows[s0.rows.length - 1]) && s0.dis && /옮길 곳을 골라/.test(s0.go) && s0.names, '창: 옮길 곳에 처가집 먼저·새 여행 맨 아래·고르기 전엔 단추가 물음·이름 칸 숨김: ' + JSON.stringify(s0));
  const s2 = await page.evaluate(() => { const b = document.querySelector('.sheet .btn.primary'), r = b.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0; });
  ok(s2, '옮기기 단추는 옮길 곳 목록이 있어도 늘 화면 안에(판 -662 아래 붙은 단추)');
  await page.evaluate(() => document.querySelector('[data-to="album_cg"]').click());
  const s1 = await page.evaluate(() => { const b = document.querySelector('.sheet .btn.primary'); return { t: b.textContent, dis: b.disabled }; });
  ok(!s1.dis && s1.t === "사진 1장을 '처가집'(으)로 옮기기", '처가집을 누르면 단추가 그곳 이름으로: ' + JSON.stringify(s1));
  fs.mkdirSync(path.join(ROOT, 'tests/shots'), { recursive: true });
  await page.screenshot({ path: path.join(ROOT, 'tests/shots/mix-to.png') });
  if (process.env.CI) console.log('SHOT mix-to ' + fs.readFileSync(path.join(ROOT, 'tests/shots/mix-to.png')).toString('base64'));
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(e => e.remove()));
  // 옮기기: 1일차 두 장은 처가집 같은 날 기록으로, 4일차(처가집엔 없는 날)는 날째로 처가집에
  const r = await page.evaluate(async () => {
    const x = await __T.mixDoTo('album_nz', ['nz1_0', 'nz1_1', 'nz3_0', 'nz3_1', 'nz3_2', 'nz3_3', 'nz3_4'], 'album_cg', () => {});
    const al = JSON.parse(localStorage.getItem('albums')), A = al.find(a => a.id === 'album_nz'), C = al.find(a => a.id === 'album_cg');
    const p0 = await __T.phGet('nz1_0');
    return { x, n: al.length, A: A.days, C: C.days, t0: p0 && p0.t, inC: (await __T.photoList('album_cg')).length, inA: (await __T.photoList('album_nz')).length, wa: JSON.parse(localStorage.getItem('walkAlbum:nz3')), nm: JSON.parse(localStorage.getItem('trackName:nz3')),
      trCg: JSON.parse(localStorage.getItem('track:cg1')).some(p => p[0] < 0) };
  });
  ok(!r.x.fail && r.x.n === 7 && r.n === 2 && r.t0 === 'cg1' && r.inC === 22 && r.inA === 13 && r.A.join() === 'nz0,nz1,nz2' && r.C.includes('nz3') && r.wa === 'album_cg' && r.nm === '처가집 4일차', '같은 날은 처가집 그날 기록에·없는 날은 날째로·새 여행은 안 생김: ' + JSON.stringify(r));
  ok(r.trCg, '사진으로 만든 처가집 그날 길도 옮긴 사진까지 다시 그림: ' + JSON.stringify(r));
  // 처가집 화면 ⋯에서도 되돌리기가 보이고, 되돌리면 처음 그대로
  const u = await page.evaluate(async () => { const M = JSON.parse(localStorage.getItem('mixUndo')); const b = await __T.mixUndoDo(); const al = JSON.parse(localStorage.getItem('albums'));
    const p0 = await __T.phGet('nz1_0');
    return { d: M.d, b, n: al.length, A: al.find(a => a.id === 'album_nz').days, C: al.find(a => a.id === 'album_cg').days, t0: p0.t, wa: JSON.parse(localStorage.getItem('walkAlbum:nz3')), nm: JSON.parse(localStorage.getItem('trackName:nz3')), inC: (await __T.photoList('album_cg')).length,
      trCg: JSON.parse(localStorage.getItem('track:cg1')).some(p => p[0] < 0) }; });
  ok(u.d === 'album_cg' && u.b === 'album_nz' && u.n === 2 && u.A.join() === 'nz0,nz1,nz2,nz3' && u.C.join() === 'cg0,cg1,cg2' && u.t0 === 'nz1' && u.wa === 'album_nz' && u.nm === '뉴질랜드 여행 4일차' && u.inC === 15 && !u.trCg, '되돌리면 처음 그대로: ' + JSON.stringify(u));
  // 하루 기록으로: 다른 날 사진은 둘을 한 여행으로 묶고, 되돌리면 풂
  const w = await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = Date.UTC(2023, 9, 2, 23);
    set('track:dy1', [[35.1, 129.0, T0 + 864e5], [35.11, 129.0, T0 + 864e5 + 36e5]]); set('walkMode:dy1', 'daily'); set('trackName:dy1', '10월 4일 부산');
    const Q = await __T.mixDests('album_nz', [{ ts: T0 }, { ts: T0 + 3 * 864e5 }]);
    const x = await __T.mixDoTo('album_nz', ['nz0_4', 'nz1_2', 'nz3_0', 'nz3_1', 'nz3_2', 'nz3_3', 'nz3_4'], 'dy1', () => {});
    const W = JSON.parse(localStorage.getItem('walkAlbum:dy1')), al = JSON.parse(localStorage.getItem('albums')), B = al.find(a => a.id === W);
    const p = await __T.phGet('nz1_2'), p0 = await __T.phGet('nz0_4'), r1 = { Q: Q.map(q => q.t), x, W, B: B && B.days, name: B && B.name, t: p.t, t0: p0.t, t0in: !!(B && B.days.includes(p0.t)) };
    await __T.mixUndoDo(); const al2 = JSON.parse(localStorage.getItem('albums'));
    return { ...r1, after: { n: al2.length, wa: localStorage.getItem('walkAlbum:dy1'), t: (await __T.phGet('nz1_2')).t, A: al2.find(a => a.id === 'album_nz').days } };
  });
  ok(w.Q.includes('album_cg') && w.Q.includes('dy1') && !w.Q.includes('album_nz') && !w.Q.includes('nz0'), '옮길 곳: 앞뒤 날 여행·하루 기록(여행 안 하루·지금 여행은 빼고): ' + JSON.stringify(w.Q));
  ok(w.t0 !== 'dy1' && w.t0in, '하루 기록과 다른 날 사진은 그 기록에 안 넣고 묶은 여행의 새 날로: ' + JSON.stringify(w));
  ok(!w.x.fail && w.t === 'dy1' && w.name === '10월 4일 부산' && w.B && w.B.includes('dy1') && w.B.includes('nz3'), '하루 기록으로: 사진은 그 기록에, 날째로는 둘을 한 여행으로: ' + JSON.stringify(w));
  ok(w.after.n === 2 && w.after.wa == null && w.after.t === 'nz1' && w.after.A.join() === 'nz0,nz1,nz2,nz3', '되돌리면 묶은 여행도 풂: ' + JSON.stringify(w.after));
  noErr(page, '사진 다른 여행으로 옮기기');
});
// ─── 판 -664: 처가집 여행에 섞인 뉴질랜드 사진을 한 장씩 옮겨야 했음 (사용자 '되긴하는데 되게 귀찮네 · 이렇게 이동하는 일 안 생기게 조치해 · 생긴건 조치편하게') ───
await test('같은 때 다른 여행 곳 사진 · 저절로 안 넣음 · 섞인 것은 한 번에 옮기기 · 되돌리기 (판 -664)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  const u = await page.evaluate(() => { const T = Date.UTC(2023, 9, 4, 3), H = 36e5;
    const nzOther = [[-38.14, 176.25, T - H], [-38.15, 176.26, T + H]], kr = [[35.1, 129.0, T - H], [35.1, 129.01, T + H]];
    return { nz: __T.mixAwayHit({ lat: -38.14, lng: 176.25, ts: T }, kr, nzOther),   // 한국 여행 한가운데 뉴질랜드 사진 → 그곳 여행 것
      fly: __T.mixAwayHit({ lat: 37.46, lng: 126.44, ts: T }, [[34.69, 135.5, T - 5 * H]], [[37.55, 126.98, T - 2 * H], [37.56, 126.97, T + H]]),   // 오사카에서 날아와 인천공항 사진(집 둘레 하루 기록 있음) → 내 여행 그대로
      jeju: __T.mixAwayHit({ lat: 33.51, lng: 126.49, ts: T }, [[37.56, 126.80, T - 55 * 60e3], [33.50, 126.52, T + 20 * 60e3]], [[37.55, 126.85, T - 3 * H]]),   // 점검자 1: 김포→제주 55분, 착륙 사진(김포 둘레에 다른 하루 기록) → 내 사진
      none: __T.mixAwayHit({ lat: -38.14, lng: 176.25, ts: T }, kr, []) }; });   // 그곳 여행이 없으면 안 거름(누구 사진인지 모름)
  ok(u.nz && !u.fly && !u.jeju && !u.none,'그곳 여행 것만 거름: ' + JSON.stringify(u));
  await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), H = 3600e3, D = 864e5, T0 = Date.UTC(2023, 9, 2, 23);
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; cv.getContext('2d').fillRect(0, 0, 32, 24);
    const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); let ci = 0;
    const thumbOf = () => { const c = document.createElement('canvas'); c.width = 32; c.height = 24; const g = c.getContext('2d'); ci++; g.fillStyle = `rgb(${ci * 37 % 255},${ci * 91 % 255},${ci * 53 % 255})`; g.fillRect(0, 0, 32, 24); return c.toDataURL(); };
    const mk = async (al, name, pre, at) => { const days = [];
      for (let d = 0; d < 3; d++) { const id = pre + d, tr = []; days.push(id);
        for (let h = 0; h < 5; h++) { const ts = T0 + d * D + h * H + 123; tr.push([at[0] + h * .001, at[1], ts]); await __T.photoPut({ id: `${pre}${d}_${h}`, t: id, ts, lat: at[0] + h * .001, lng: at[1], blob: jpg, thumb: thumbOf() }); }
        set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, `${name} ${d + 1}일차`); set('walkAlbum:' + id, al); set('walkTz:' + id, 'Asia/Seoul'); }
      return days; };
    const cg = await mk('album_cg', '처가집', 'cg', [35.1, 129.0]), nz = await mk('album_nz', '뉴질랜드 여행', 'nz', [-38.14, 176.25]);
    await __T.photoPut({ id: 'stray', t: 'cg1', ts: T0 + 864e5 + 2.5 * H, lat: -38.141, lng: 176.251, blob: jpg, thumb: thumbOf() });   // 처가집 2일차에 섞인 뉴질랜드 사진 한 장
    set('albums', [{ id: 'album_cg', name: '처가집', mode: 'travel', days: cg, at: Date.now() }, { id: 'album_nz', name: '뉴질랜드 여행', mode: 'travel', days: nz, at: Date.now() }]);
  });
  const f = await page.evaluate(async () => ({ cg: (await __T.mixFind('album_cg')).map(g => [g.kind, g.ids.join(), g.to || '']), nz: (await __T.mixFind('album_nz')).map(g => g.kind) }));
  ok(JSON.stringify(f.cg[0]) === '["to","stray","album_nz"]' && !f.nz.includes('to'), '섞인 한 장을 알아보고 옮길 곳은 뉴질랜드 여행: ' + JSON.stringify(f));
  await page.goto(BASE + '?my=1&t=album_cg'); await sleep(3500);
  const l = await page.evaluate(() => { const r = [...document.querySelectorAll('.js-line')].find(e => /섞여 있어요/.test(e.textContent)); return r ? r.textContent : ''; });
  ok(/‘뉴질랜드 여행’ 사진 1장이 섞여 있어요/.test(l) && /옮기기/.test(l), '여행 맨 위 한 줄: ' + l);
  await page.evaluate(() => [...document.querySelectorAll('.js-line')].find(e => /섞여 있어요/.test(e.textContent)).querySelector('.a').click());
  await sleep(4000);
  const a = await page.evaluate(async () => ({ t: (await __T.phGet('stray')).t, line: [...document.querySelectorAll('.js-line')].map(e => e.textContent).join(' / ') }));
  ok(a.t === 'nz1' && /사진 1장을 ‘뉴질랜드 여행’\(으\)로 옮겼어요/.test(a.line) && /되돌리기/.test(a.line), '한 번 누르면 뉴질랜드 같은 날로·되돌리기 줄: ' + JSON.stringify(a));
  await page.evaluate(() => [...document.querySelectorAll('.js-line')].find(e => /옮겼어요/.test(e.textContent)).querySelector('.a').click());
  await sleep(3500);
  const b = await page.evaluate(async () => ({ t: (await __T.phGet('stray')).t, line: [...document.querySelectorAll('.js-line')].map(e => e.textContent).join(' / ') }));
  ok(b.t === 'cg1' && !/옮겼어요/.test(b.line), '되돌리면 처음 자리: ' + JSON.stringify(b));
  noErr(page, '같은 때 다른 여행 곳 사진');
});
await test('켜다 멈추면 12초 뒤 오래 걸려요 안내 · 다시 열기 (판 -636)', async page => {
  HOLD = 20000;   // 앱 코드가 끝내 안 옴
  page.goto(BASE).catch(() => {}); await sleep(13000); HOLD = 0;
  const a = await page.evaluate(() => ({ t: (document.querySelector('.bt-stuck') || {}).textContent || '', btn: !!document.querySelector('.bt-stuck button'), log: localStorage.getItem('errLog') || '' }));
  ok(/오래 걸려요/.test(a.t) && /인터넷/.test(a.t) && /기록은 그대로/.test(a.t) && a.btn, '안내·까닭·다시 열기: ' + a.t);
  ok(/켜기 멈춤: code\(화면 파일 받는 중\)/.test(a.log), '오류 기록에 어디서 멈췄는지: ' + a.log.slice(0, 200));
});
await test('큰 저장소가 늦게 열려도 길을 버리지 않고 기다림 · 느린 켜기는 오류 기록에 (판 -636)', async page => {
  const id = await seed(page); await page.goto(BASE + '?my=1'); await sleep(500);
  ok(await page.evaluate(i => !!localStorage.getItem('track:' + i), id), '처음엔 길이 있음');
  await page.addInitScript(() => { const o = indexedDB.open.bind(indexedDB); indexedDB.open = function (n, v) { const r = o(n, v); if (n !== 'mpdBig') return r;
    const w = {}; ['onsuccess', 'onerror', 'onupgradeneeded'].forEach(k => Object.defineProperty(r, k, { set(f) { w[k] = f; }, get() { return w[k]; }, configurable: true }));
    r.addEventListener('success', e => setTimeout(() => w.onsuccess && w.onsuccess(e), 5000)); r.addEventListener('error', e => w.onerror && w.onerror(e)); r.addEventListener('upgradeneeded', e => w.onupgradeneeded && w.onupgradeneeded(e)); return r; }; });
  await page.goto(BASE + '?my=1'); await sleep(500);
  const a = await page.evaluate(i => ({ tr: !!localStorage.getItem('track:' + i), big: window.__mdBoot && window.__mdBoot.big, log: localStorage.getItem('errLog') || '' }), id);
  ok(a.tr && a.big >= 1, '5초 늦게 열려도 길이 보여요(예전엔 4초 뒤 길 없이 열었음): ' + JSON.stringify({ tr: a.tr, big: a.big }));
  ok(/켜기 느림 [\d.]+초: .*길 읽기 [5-9]\./.test(a.log), '어디서 오래 걸렸는지 오류 기록에: ' + a.log.slice(0, 300));
  noErr(page, '늦은 큰 저장소');
});
// ─── 판 -658: 경로 보기에서 손으로 키운 뒤 길 선이 안 보였음 (사용자 순례길 캡처 '내가 걸은 경로가 왜 안나오지?') ───
await test('경로 보기 · 손으로 키우면 길 선을 다시 그림 · 그래도 없으면 오류 기록 (판 -658)', async page => {
  await page.goto(BASE + '?my=1'); await sleep(600);
  await page.evaluate(async () => {
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), T0 = Date.UTC(2018, 9, 5, 6), id = 'rv654', tr = [];
    for (let i = 0; i <= 120; i++) tr.push([42.60 - i * .0002, -5.62 - i * .0003, T0 + i * 60000]);   // 두 시간 동안 남서쪽으로 걸음
    set('track:' + id, tr); set('walkMode:' + id, 'travel'); set('trackName:' + id, '길 시험 1일차'); set('walkAlbum:' + id, 'album_rv'); set('walkTz:' + id, 'Europe/Madrid');
    set('albums', [{ id: 'album_rv', name: '길 시험', mode: 'travel', days: [id], at: Date.now(), src: 'photos' }]);
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; cv.getContext('2d').fillRect(0, 0, 32, 24); const jpg = await new Promise(z => cv.toBlob(z, 'image/jpeg', .9)); let n = 0;
    for (const i of [10, 60, 110]) for (let k = 0; k < 4; k++) { const c = document.createElement('canvas'); c.width = 32; c.height = 24; const g = c.getContext('2d'); n++; g.fillStyle = `rgb(${n * 37 % 255},${n * 91 % 255},${n * 53 % 255})`; g.fillRect(0, 0, 32, 24);
      await __T.photoPut({ id: `rv${i}_${k}`, t: id, ts: T0 + (i + k * 4) * 60000, lat: tr[i][0], lng: tr[i][1], blob: jpg, thumb: c.toDataURL() }); }
  });
  await page.goto(BASE + '?my=1&t=album_rv'); await sleep(3000);
  const seen = () => page.evaluate(() => { const box = document.querySelector('.map-full').getBoundingClientRect(); return [...document.querySelectorAll('.map-full .leaflet-tsDone-pane path')].filter(p => { const r = p.getBoundingClientRect(); return (p.getAttribute('d') || '').length > 4 && r.right > box.left && r.left < box.right && r.bottom > box.top && r.top < box.bottom; }).length; });
  await page.evaluate(() => document.querySelector('.ts-map .fs-btn').click()); await sleep(1500);
  const cs = await page.evaluate(() => document.querySelectorAll('.rv-c').length); ok(cs >= 2, '경로 보기 카드: ' + cs);
  await page.evaluate(() => document.querySelectorAll('.rv-c')[1].click()); await sleep(5000);
  const a = await seen(); ok(a > 0, '둘째 곳에 오면 길 선이 보임: ' + a);
  // 선이 사라진 상황을 만들고(휴대폰에서 생긴 일) 손으로 키움 → 다시 그려야 함
  await page.evaluate(async () => { document.querySelectorAll('.map-full .leaflet-tsDone-pane path').forEach(p => p.remove()); const m = window.__tsMap, e = m.getContainer();
    e.dispatchEvent(new Event('touchstart', { bubbles: true })); m.setZoom(m.getZoom() + 1.5, { animate: false }); });
  await sleep(800);
  const b = await seen(); ok(b > 0, '손으로 키운 뒤 길 선을 다시 그림: ' + b);
  // 선이 그려져도 안 보이는 경우 → 오류 기록 한 줄
  await page.evaluate(() => { document.querySelector('.map-full .leaflet-tsDone-pane').style.display = 'none'; const m = window.__tsMap; m.getContainer().dispatchEvent(new Event('touchstart', { bubbles: true })); m.panBy([30, 0], { animate: false }); });
  await sleep(800);
  const log = await page.evaluate(() => localStorage.getItem('errLog') || '');
  ok(/경로 보기 선 안 보임: .* z[\d.]+ 길 121점 .*칸 none/.test(log), '오류 기록에 그때 상태: ' + log.slice(0, 300));
  noErr(page, '경로 보기 다시 그리기');
});
// 판 -671 💾 저장 공간 시험(?lab=store): 재기만 하고 자료를 안 바꿈 · 클라우드 재생이 막혀도 오류 없이 '재생 못 함' · 결과 한 줄이 오류 기록에
await test('저장 공간 시험 · 재기만 하고 자료 그대로', async page => {
  const id = await seed(page);
  await page.evaluate(async id => {
    await __T.photoPut({ id: 'ls_v1', t: id, ts: 1761958800000, v: 1, dur: 12, blob: new Blob([new Uint8Array(3 * 1048576)], { type: 'video/mp4' }), thumb: '' });
    await __T.photoPut({ id: 'ls_v2', t: id, ts: 1761958900000, v: 1, dur: 20, blob: new Blob([new Uint8Array(2 * 1048576)], { type: 'video/mp4' }), thumb: '' });
    await __T.photoPut({ id: 'ls_p1', t: id, ts: 1761959000000, blob: new Blob([new Uint8Array(300 * 1024)], { type: 'image/jpeg' }), thumb: 'data:image/jpeg;base64,AAAA' });
    localStorage.setItem('cloudVid', JSON.stringify({ ls_v2: 'u/test/v/abc' }));
  }, id);
  const before = await page.evaluate(async id => (await __T.photoList(id)).map(p => p.id + ':' + (p.blob ? p.blob.size : 0)).sort().join(','), id);
  await page.goto(BASE + '?lab=store'); await sleep(2000);
  const txt = await page.evaluate(() => document.body.innerText);
  ok(/동영상 \(MPD 안 사본\)\s*2개 · 5\.0MB/.test(txt), '동영상 2개 5MB: ' + txt.slice(0, 400));
  ok(/클라우드에 이미 올라간 동영상\s*1개 · 2\.0MB/.test(txt), '올라간 동영상 1개');
  ok(/☁ /.test(await page.evaluate(() => document.querySelector('select').options[0].text)), '올라간 동영상이 먼저 골라짐');
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /^3 · /.test(b.textContent)).click()); await sleep(1500);
  ok(/재생 시작까지\s*재생 못 함/.test(await page.evaluate(() => document.body.innerText)), '창고가 막히면 재생 못 함으로');
  const log = await page.evaluate(() => localStorage.getItem('errLog') || '');
  ok(/저장 공간 시험: 동영상 2개 5\.0MB/.test(log), '오류 기록 한 줄: ' + log.slice(-300));
  const after = await page.evaluate(async id => (await __T.photoList(id)).map(p => p.id + ':' + (p.blob ? p.blob.size : 0)).sort().join(','), id);
  ok(before === after && /ls_v1:3145728/.test(after), '자료 그대로: ' + after);
  noErr(page, '저장 공간 시험');
});
await test('가족 앨범 · 모임 앨범 (판 -680)', page => albumTest(page, { BASE, ok, noErr, sleep, newPage }));
await browser.close();
server.close();
console.log(`\n결과: 통과 ${pass} · 실패 ${fail}` + (fails.length ? '\n실패: ' + fails.join(', ') : ''));
process.exit(fail ? 1 : 0);
