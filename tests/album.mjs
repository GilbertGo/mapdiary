// 판 -681 가족 앨범 · 모임 앨범: 두 사람이 가짜 서버로 만들기 → 초대 → 올리기(끊김 포함) → 댓글 → 원본 → 내리기
import { famStore } from './famstore.mjs';
export async function albumTest(page, { BASE, ok, noErr, sleep, newPage }) {
  const S = famStore(), re = /firestore\.googleapis\.com/, txt = p => p.evaluate(() => document.getElementById('app').innerText);
  const until = async (p, fn, msg, ms = 12000) => { const t = Date.now(); for (;;) { if (await fn()) return; if (Date.now() - t > ms) ok(false, msg + ' · ' + (await txt(p)).slice(0, 200)); await sleep(150); } };
  const pk = f => S.keys('albums/').filter(k => f.test(k));
  const open = async (p, u, uid, nick) => { await p.goto(BASE + 'privacy.html'); await p.goto(BASE + u); await p.evaluate(([i, n]) => { __T.ls.set('nick', n); __T.setCloud({ uid: i, displayName: n, providerData: [], getIdToken: async () => i }); }, [uid, nick]); };
  const login = (p, uid, nick) => p.evaluate(([i, n]) => __T.setCloud({ uid: i, displayName: n, providerData: [], getIdToken: async () => i }), [uid, nick]);
  const tripIn = async (p, uid, nick) => { await until(p, async () => /[?&]v=al\./.test(p.url()) && await p.evaluate(() => !!window.__T).catch(() => false), '여행 화면으로'); await login(p, uid, nick); await until(p, async () => await p.locator('.ts-page').count() > 0, '여행 화면이 열림', 20000); };
  await page.ctx.route(re, S.route); page.on('dialog', d => d.accept());
  await page.goto(BASE + '?my=1');
  await page.evaluate(async () => {
    const N = Date.now() - 5 * 864e5, days = [0, 1, 2].map(d => 'walk_fa' + d);
    const pic = c => { const v = document.createElement('canvas'); v.width = 320; v.height = 240; const g = v.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 320, 240); return v; };
    days.forEach((t, d) => { __T.ls.set('track:' + t, Array.from({ length: 20 }, (_, i) => [33.3 + i * .001, 126.4, N + d * 864e5 + i * 6e5])); __T.ls.set('trackName:' + t, `바다 여행 ${d + 1}일차`); __T.ls.set('walkMode:' + t, 'travel'); __T.ls.set('walkAlbum:' + t, 'album_fa'); });
    __T.ls.set('albums', [{ id: 'album_fa', name: '바다 여행', mode: 'travel', days, at: 1 }]);
    for (let i = 0; i < 6; i++) { const v = pic(['#357', '#573', '#735', '#753', '#375', '#537'][i]); await __T.photoPut({ id: 'fap' + i, t: days[i % 3], ts: N + (i % 3) * 864e5 + i * 1000 + 777 + (i === 5 ? 28 * 864e5 : 0), lat: 33.31, lng: 126.4, blob: await new Promise(z => v.toBlob(z, 'image/jpeg')), thumb: v.toDataURL('image/jpeg', .5) }); }
    await new Promise(z => setTimeout(z, 800));
  });
  await open(page, '?album=1', 'uidA', '민석');
  await page.getByText('가족 앨범 만들기').click(); await until(page, async () => (await txt(page)).includes('아직 올린 여행이 없어요'), '가족 앨범이 만들어짐');
  const aid = /a=([a-z0-9]+)/.exec(page.url())[1]; ok(S.get(`albums/${aid}/b/_info`).q.k === 'fam', '가족 종류');
  // 올리기: 사진 한 장 빼고, 도중에 서버가 끊김 → 안 됐어요 창 → 이어서 겹침 없이
  await page.evaluate(() => __T.famFromMD('album_fa', '바다 여행')); await page.locator('.fm-pk button').nth(2).click();
  ok((await page.locator('.fm-sheet .fm-btn').last().innerText()) === '사진 5장 올리기', '뺀 만큼 줄어듦');
  S.ST.slow = 120; await page.locator('.fm-sheet .fm-btn').last().click(); await until(page, () => pk(/\/p\//).length >= 1, '올리기 시작'); S.ST.down = true;
  await until(page, () => page.evaluate(() => document.body.innerText.includes('남은 사진만 저절로')), '끊기면 안 됐어요 창'); S.ST.down = false; S.ST.slow = 0;
  await page.evaluate(() => { document.querySelectorAll('.save-fail').forEach(x => x.remove()); __T.famJobRun(); });
  await until(page, () => (S.get(`albums/${aid}/b/s_album_fa`) || { q: {} }).q.c === 5, '이어서 5장'); ok(pk(/\/p\//).length === 5 && pk(/\/i\/p/).length === 5, '겹쳐 올리지 않음: ' + pk(/\/p\//).length);
  await until(page, async () => /바다 여행[\s\S]*사진 5장/.test(await txt(page)), '이야기 카드');
  await open(page, '?my=1', 'uidA', '민석'); await until(page, async () => await page.locator('[aria-label="가족 앨범에 올림"]').count() > 0, '카드에 가족 표시'); ok(await page.locator('.fm-ask').count() === 0, '올린 여행은 다시 안 물음');
  // 사진만이 아니라 여행 통째로: 길·메모·이름이 본문에, 뺀 사진과 심박수는 없음
  await until(page, () => !!((S.get(`albums/${aid}/b/s_album_fa`) || { q: {} }).q.tr), '여행 본문'); { const q = S.get(`albums/${aid}/b/s_album_fa`).q, man = await page.evaluate(async ([a, tr]) => __T.famTripRead(a, tr), [aid, q.tr]);
    ok(q.rt.includes(' ') && Object.keys(man.kv).filter(k => k.startsWith('track:')).length === 3, '사흘 길'); ok(man.ph.length === 5 && !JSON.stringify(man).includes('fap1'), '뺀 사진은 본문에도 없음'); ok(!Object.keys(man.kv).some(k => k.startsWith('walkHr')), '심박수 없음'); }
  // 내 기록에서 이름·메모를 고치면 앨범에도, 바뀐 게 없으면 다시 안 올림
  { const v0 = S.get(`albums/${aid}/b/s_album_fa`).q.tr.v; await page.evaluate(() => __T.famTripSync('album_fa')); ok(S.get(`albums/${aid}/b/s_album_fa`).q.tr.v === v0, '그대로면 안 올림'); await page.evaluate(() => { __T.ls.set('walkNote:walk_fa0', '파도가 높던 날'); return __T.famTripSync('album_fa'); }); const q = S.get(`albums/${aid}/b/s_album_fa`).q; ok(q.tr.v !== v0 && q.c === 5, '고친 메모 반영'); ok(pk(/\/i\/t/).length === q.tr.n, '예전 본문은 지움'); }
  // 다시 열면: 뺐던 사진은 뺀 채, 올린 사진은 ✓, 새로 올릴 것 없음 · 앨범에서 지운 사진도 되돌아 올라가지 않음
  await page.evaluate(() => __T.famFromMD('album_fa', '바다 여행')); await until(page, async () => await page.locator('.fm-pk button').count() === 6, '다시 열기');
  ok(await page.locator('.fm-pk button.in').count() === 5 && await page.locator('.fm-pk button.off').count() === 1, '뺐던 사진은 뺀 채'); ok(await page.locator('.fm-sheet .fm-btn').last().isDisabled(), '새로 올릴 것 없음'); await page.locator('.fm-sheet .fm-ib').click();
  { const k = pk(/\/p\//)[0], v = S.D.get(k); S.D.delete(k); await page.evaluate(() => __T.famFromMD('album_fa', '바다 여행')); await until(page, async () => await page.locator('.fm-pk button.off').count() === 2, '앨범에서 지운 사진도 뺀 채'); await page.locator('.fm-sheet .fm-ib').click(); S.D.set(k, v); }
  // 이 기기가 모르는 앨범 이야기면(다른 휴대폰) 안 올라간 것은 모두 뺀 채로
  await page.evaluate(async () => { const m = await __T.trGet('famSeen:album_fa'); await __T.trSet('famSeen:album_fa', undefined); await __T.famFromMD('album_fa', '바다 여행'); window.__off = document.querySelectorAll('.fm-pk button.off').length; document.querySelector('.fm-sh').remove(); await __T.trSet('famSeen:album_fa', m); }); ok(await page.evaluate(() => __off) === 1, '모르는 기기에선 뺀 채');
  // 나간 앨범이 끼어 있거나 못 여는 사진이 있어도 나머지는 올라감
  await page.evaluate(async () => { const v = document.createElement('canvas'); v.width = v.height = 60; const N = Date.now() - 9 * 864e5; __T.ls.set('track:walk_fb', [[33.3, 126.4, N], [33.31, 126.4, N + 6e5], [33.32, 126.4, N + 12e5]]); __T.ls.set('trackName:walk_fb', '들길'); __T.ls.set('walkMode:walk_fb', 'daily');
    await __T.photoPut({ id: 'fbx', t: 'walk_fb', ts: N + 1777, blob: new Blob(['깨진 파일'], { type: 'image/jpeg' }), thumb: v.toDataURL() }); await __T.photoPut({ id: 'fby', t: 'walk_fb', ts: N + 9777, blob: await new Promise(z => v.toBlob(z, 'image/jpeg')), thumb: v.toDataURL() }); });
  S.D.set('albums/adeadalbum1', { owner: { stringValue: 'uidZ' }, name: { stringValue: '예전 모임' } });
  await page.evaluate(a => { __T.ls.set('famJobs', [{ t: 'walk_fb', nm: '들길', aids: ['adeadalbum1', a], ids: ['fbx', 'fby'], at: 5e12, n: 0, uid: 'uidA', mine: [] }]); return __T.famJobRun(); }, aid);
  ok((S.get(`albums/${aid}/b/s_walk_fb`) || { q: {} }).q.c === 1, '성한 사진은 올라감'); ok(await page.evaluate(() => __T.ls.get('famJobs', []).length === 0 && document.body.innerText.includes('나갔거나 없어진 앨범')), '일이 남지 않고, 안 된 앨범은 알림'); await page.evaluate(() => document.querySelectorAll('.save-fail').forEach(x => x.remove()));
  // 올리는 중에 다시 열어 남은 사진을 빼면 그 사진은 안 올라감
  await page.evaluate(async () => { const v = document.createElement('canvas'); v.width = v.height = 60; const N = Date.now() - 12 * 864e5; __T.ls.set('track:walk_fc', [[33.3, 126.4, N], [33.31, 126.4, N + 6e5], [33.32, 126.4, N + 12e5]]); __T.ls.set('trackName:walk_fc', '숲길'); __T.ls.set('walkMode:walk_fc', 'daily'); const b = await new Promise(z => v.toBlob(z, 'image/jpeg')); for (let i = 0; i < 12; i++) await __T.photoPut({ id: 'fc' + String(i).padStart(2, '0'), t: 'walk_fc', ts: N + 1777 + i * 5000, blob: b, thumb: v.toDataURL() }); });
  const fcN = () => pk(/\/p\//).filter(k => S.get(k).mdId === 'walk_fc').length; S.ST.slow = 250;
  await page.evaluate(() => __T.famFromMD('walk_fc', '숲길')); await page.locator('.fm-sheet .fm-btn').last().click(); await until(page, () => fcN() >= 1, '숲길 올리기 시작'); await page.evaluate(() => __T.famFromMD('walk_fc', '숲길')); await page.locator('.fm-pk button').nth(11).click(); await page.locator('.fm-sheet .fm-btn').last().click();
  await until(page, async () => fcN() === 11 && await page.evaluate(() => !__T.ls.get('famJobs', []).length), '하나 빼고 다 올라감', 30000); S.ST.slow = 0; await sleep(400); ok(fcN() === 11, '뺀 사진은 안 올라감'); ok(S.get(`albums/${aid}/b/s_walk_fc`).q.c === 11, '장수도 맞음');
  // 인터넷이 끊긴 채 열면: 확인 못 했다고 알리고 올리지 않음
  S.ST.down = true; await page.evaluate(() => __T.famFromMD('walk_fc', '숲길')); ok(await page.locator('.fm-sheet').count() === 0 && await page.evaluate(() => document.body.innerText.includes('확인하지 못했어요')), '확인 못 하면 안 올림'); S.ST.down = false; await page.evaluate(() => document.querySelectorAll('.save-fail').forEach(x => x.remove()));
  for (const k of S.keys(`albums/${aid}/`)) if ((S.get(k).mdId || S.get(k).q && S.get(k).q.md) === 'walk_fc') S.D.delete(k);
  // 다른 계정의 올리기는 건드리지 않음
  ok(await page.evaluate(async a => { __T.ls.set('famJobs', [{ t: 'walk_fb', nm: '들길', aids: [a], ids: ['fby'], at: Date.now(), n: 0, uid: 'uidQ', mine: [] }]); await __T.famJobRun(); const n = __T.ls.get('famJobs', []).length; __T.ls.set('famJobs', []); return n; }, aid) === 1, '다른 계정 것은 기다림');
  for (const k of S.keys(`albums/${aid}/`)) if ((S.get(k).mdId || S.get(k).q && S.get(k).q.md) === 'walk_fb') S.D.delete(k);
  // 판 -693 카드 날짜 = 여행한 날짜(마지막 사진은 한 달 뒤 받은 때 시각)
  const row = `albums/${aid}/b/s_album_fa`, span = await page.evaluate(() => { const x = __T.ls.get('track:walk_fa0'), y = __T.ls.get('track:walk_fa2'); return [x[0][2], y[y.length - 1][2]]; });
  const right = () => { const q = S.get(row).q; return q.a === span[0] && q.e === span[1] && q.d === 1; }, wrong = () => { const f = S.D.get(row).q.mapValue.fields; f.e = { integerValue: String(span[1] + 28 * 864e5) }; delete f.d; };
  ok(right(), '올리면 카드 날짜는 여행한 날짜: ' + JSON.stringify([S.get(row).q.a, S.get(row).q.e, span])); wrong();
  await open(page, `?album=1#a=${aid}`, 'uidA', '민석'); await until(page, right, '예전에 잘못 적힌 날짜는 앨범을 열면 바로잡힘');
  { const d = new Date(span[1]).getDate() + '일 · 사진 5장'; await until(page, async () => (await txt(page)).includes(d), '카드에도 여행 끝날'); } await page.goto(BASE + 'privacy.html'); wrong();
  // 초대받은 사람: 멤버가 되고, 이야기 → 사진 → 댓글 → 원본 부탁
  const B = await newPage(); await B.ctx.route(re, S.route); await open(B, `?album=1#j=${aid}.${S.get('albums/' + aid).code}`, 'uidB', '민준');
  await until(B, async () => /2명이 같이 봐요[\s\S]*민석 님이 올림/.test(await txt(B)), '초대로 들어옴'); await until(B, right, '기록이 없는 기기에서도 본문을 보고 바로잡힘'); await B.locator('.fm-big').first().click();
  await tripIn(B, 'uidB', '민준');
  ok(await B.evaluate(async () => (await __T.photoList('album_fa')).length === 5 && document.body.innerText.includes('바다 여행')), '받은 사람도 여행 화면'); ok(await B.evaluate(() => JSON.parse(localStorage.getItem('albums') || '[]').length) === 0, '받은 사람 기록에는 안 섞임');
  await B.goto(B.url() + '&all=1'); await tripIn(B, 'uidB', '민준'); await until(B, async () => (await txt(B)).includes('파도가 높던 날') || await B.evaluate(() => __T.ls.get('walkNote:walk_fa0', '') === '파도가 높던 날'), '메모도 같이'); await until(B, async () => await B.locator('.ts-tl img[data-pid]').count() > 0, '사진 화면'); await B.locator('.ts-tl img[data-pid]').first().click();
  await B.locator('.fa-in').fill('여기 좋았지'); await B.getByText('보내기', { exact: true }).click(); await until(B, () => pk(/\/c\//).length === 1, '댓글');
  await B.getByText('원본 보기').click(); await until(B, () => pk(/\/b\/r_/).length === 1, '원본 부탁');
  await B.locator('.fa-x').click(); await until(B, async () => /댓글 1개[\s\S]*여기 좋았지/.test(await txt(B)), '여행 화면 아래 댓글 모음'); await B.getByLabel('앨범으로').first().evaluate(x => x.click()); await until(B, async () => /album=1/.test(B.url()), '앨범으로 돌아감');
  await open(page, `?album=1#a=${aid}`, 'uidA', '민석'); { const f = S.D.get(pk(/\/b\/r_/)[0]); await page.evaluate(() => __T.famOrigServe()); ok(!pk(/_o0$/).length && !S.get(pk(/\/b\/r_/)[0]).q.no, '컴퓨터·웹은 하루 동안 휴대폰 앱을 기다림'); f.q.mapValue.fields.t = { integerValue: String(Date.now() - 2 * 864e5) }; }
  await page.evaluate(() => __T.famOrigServe()); await until(page, () => pk(/_o0$/).length === 1 && S.get(pk(/\/b\/r_/)[0]).q.done === 1, '올린 사람이 원본을 보냄');
  // 멤버가 아니면 못 봄
  const C = await newPage(); await C.ctx.route(re, S.route); await open(C, `?album=1#a=${aid}`, 'uidC', '모르는'); await until(C, async () => (await txt(C)).includes('이 앨범에 들어갈 수 없어요'), '멤버만'); ok(!(await txt(C)).includes('바다 여행'), '이름도 안 보임');
  // 예전 판이 올린 사진(이야기 줄 없음)도 보임
  const f = JSON.parse(JSON.stringify(S.D.get(pk(/\/p\//)[0]))); f.mdId = { stringValue: 'walk_old' }; f.mdName = { stringValue: '지난 나들이' }; S.D.set(`albums/${aid}/p/poldone`, f);
  await open(page, `?album=1#a=${aid}`, 'uidA', '민석'); await until(page, async () => /지난 나들이/.test(await txt(page)), '예전 사진도 이야기로');
  // 판 -694 맨 위 여행 = 사진 + 다닌 길, 초대 = 로그인 없이 바로 보는 링크
  await until(page, async () => await page.locator('.fm-hero .fm-hm').count() === 1 && await page.locator('.fm-add').count() === 1 && await page.locator('.fm-up').count() === 0, '맨 위 여행에 다닌 길, 올리기는 작은 글로');
  await until(page, () => page.locator('.fm-hm[data-at]').count(), '버튼 자리');   // 판 -695 버튼이 길·사진을 덜 가리는 구석으로
  ok(await page.evaluate(async () => { const h = await (await fetch('./index.html')).text(), i = h.indexOf('function famBtnAt('), g = new Function(h.slice(i, h.indexOf('\nfunction ', i + 9)) + '; return famBtnAt;')(), f = (D, L) => g({ D, R: 54, L }); return f([[300, 420]], [[[270, 400], [600, 100]]]) === 'tl' && f([[200, 420]], [[[60, 60], [200, 430]]]) === 'tr' && f([[600, 100]], [[[600, 100], [700, 200]]]) === 'bl'; }), '버튼은 길과 사진을 덜 가리는 구석(실제 태안 여행 모양·대각선·오른쪽 위)');
  await until(page, () => !!S.get(`albums/${aid}/b/s_album_fa`).q.pkn, '맨 위 여행 사진 고르기'); if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-home.png' });
  await page.evaluate(() => { Object.defineProperty(navigator, 'share', { configurable: true, value: async d => { window.__sh = d.text; } }); }); await page.getByText('초대', { exact: true }).click(); const send = page.getByText('다른 앱으로 보내기 · 링크 복사'); await until(page, async () => await send.isEnabled(), '초대 카드 준비', 30000); if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-invite.png' });
  await send.click(); const inv = await page.evaluate(() => __sh), iu = BASE + '?' + /\?(v=gv\S+)/.exec(inv)[1], room = /v=(gv[a-z0-9]+)/.exec(iu)[1], inR0 = () => S.keys(`rooms/${room}/`); let inR = inR0; ok(inv.includes('바다 여행') && iu.includes('&rv=1#k=') && inR().some(k => k.includes('/m/h')), '보내는 글: ' + inv);
  { const V = await newPage(); await V.ctx.route(re, S.route); await V.goto(BASE + 'privacy.html'); await V.goto(iu); await until(V, () => V.evaluate(() => document.documentElement.classList.contains('ts-route') && !!document.querySelector('.rv-c')), '로그인 없이 경로 보기로 바로', 30000); if (process.env.SHOT) await V.screenshot({ path: process.env.SHOT + '-route.png' });
    ok(await V.evaluate(async () => { const L = await __T.photoList('album_fa'); return L.length === 5 && !L.some(p => p.id === 'gv_fap1'); }), '앨범에 있는 사진만(뺀 사진 없음)'); ok(await V.locator('a', { hasText: '앨범에 들어가기' }).getAttribute('href') === `./?album=1#j=${aid}.${S.get('albums/' + aid).code}`, '다 본 자리에 앨범에 들어가기'); ok(!(await V.evaluate(() => document.body.innerText)).includes('내 사진도 보태기'), '딴 곳으로 가는 사진 보태기는 없음');
    ok(await V.evaluate(() => { const T = __T.ls.get('track:walk_fa0', []), Z = __T.ls.get('track:walk_fa2', []); return T.length > 1 && T[0][0] > 33.3044 && Z[Z.length - 1][0] < 33.3146; }), '가족 앨범도 링크에선 출발·도착 500m를 가림');
    ok(await V.evaluate(() => !JSON.parse(localStorage.getItem('albums') || '[]').length), '받은 사람 기록에 안 섞임');
    await V.goto(iu.replace('&rv=1', '&all=1')); await until(V, async () => await V.locator('.ts-tl img[data-pid]').count() > 0, '사진 보기로 바로'); }
  await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(x => x.remove()));
  // 초대 링크를 새로 만들면 예전 방은 지워지고, 준비하는 사이 다른 기기에서 내리면 올리던 방도 남지 않음
  { page.on('dialog', () => {}); await page.getByLabel('앨범 설정').click(); await page.getByText('초대 링크 새로 만들기').click(); await until(page, () => !inR().length, '새 초대 링크 → 예전 방 지움');
    const row0 = S.D.get(`albums/${aid}/b/s_album_fa`), rooms = () => S.keys('rooms/gv').filter(k => /\/(m|p)\//.test(k)); await until(page, async () => !(await page.locator('.sheet-bg').count()), '설정 닫힘'); S.ST.slow = 200; await page.getByText('초대', { exact: true }).click(); await until(page, () => rooms().length > 0, '다시 준비 시작', 20000);
    const gone = JSON.parse(JSON.stringify(row0)); gone.q.mapValue.fields.c = { integerValue: '0' }; delete gone.q.mapValue.fields.tr; S.D.set(`albums/${aid}/b/s_album_fa`, gone); await until(page, () => page.evaluate(() => document.body.innerText.includes('초대 카드 만들기')), '안 됐어요 창', 30000); S.ST.slow = 0; await until(page, () => !rooms().length, '올리던 방도 지움'); S.D.set(`albums/${aid}/b/s_album_fa`, row0); await page.evaluate(() => document.querySelectorAll('.save-fail,.sheet-bg').forEach(x => x.remove()));
    const iq = S.D.get(`albums/${aid}/b/inv_s_album_fa`); ok(!iq || !JSON.stringify(iq).includes('"k"'), '여는 열쇠도 안 남음');
    await open(page, `?album=1#a=${aid}`, 'uidA', '민석'); await page.getByText('초대', { exact: true }).click(); await until(page, async () => await page.getByText('다른 앱으로 보내기 · 링크 복사').isEnabled(), '다시 초대', 30000); await until(page, () => rooms().some(k => k.endsWith('/m/h')), '새 방'); await page.evaluate(() => document.querySelectorAll('.sheet-bg').forEach(x => x.remove())); inR = rooms; }
  // 내리기: 서버에서도 사라지고 표시도 빠짐, 내 사진은 그대로
  await page.locator('.fm-big', { hasText: '바다 여행' }).click(); await tripIn(page, 'uidA', '민석');
  const faTr = S.get(`albums/${aid}/b/s_album_fa`).q.tr.v;
  await page.locator('[aria-label="이 여행 메뉴"]').first().evaluate(x => x.click()); await page.getByText('앨범에서 내리기').click();
  await until(page, () => pk(/\/p\//).length === 1, '서버에서 지움'); await until(page, () => !pk(/\/i\/t/).some(k => k.includes(faTr)), '여행 본문도 지움'); await until(page, () => !inR().length, '초대로 보낸 방도 지움'); await until(page, () => /album=1/.test(page.url()), '앨범으로 돌아감'); await open(page, `?album=1#a=${aid}`, 'uidA', '민석'); await until(page, () => page.evaluate(() => !(localStorage.getItem('famOn') || '').includes('album_fa')), '표시 빠짐'); await until(page, () => !pk(/\/c\//).length && !pk(/_o0$/).length, '댓글·보내 둔 원본도 지움');
  ok(await page.evaluate(async () => (await __T.photoList('album_fa')).length) === 6, '내 사진은 그대로');
  // 뒤로: 링크로 바로 연 앨범 → 이야기 → 휴대폰 뒤로 → ‹ 한 번이면 목록
  await open(page, `?album=1#a=${aid}`, 'uidA', '민석'); await page.locator('.fm-big').first().click(); await until(page, async () => await page.locator('.fm-ph').count() > 0, '이야기'); await page.goBack(); await until(page, async () => /지난 나들이/.test(await txt(page)) && !page.url().includes('&s='), '휴대폰 뒤로');
  await page.getByLabel('뒤로').click(); await until(page, async () => !page.url().includes('#a=') && await page.evaluate(() => !!window.__T).catch(() => false), '‹ 한 번에 목록 주소'); await page.evaluate(() => __T.setCloud({ uid: 'uidA', providerData: [], getIdToken: async () => 'uidA' })); await until(page, async () => (await txt(page)).includes('새 모임 앨범 만들기'), '‹ 한 번에 목록');
  // 사진 없는 기록도 길만으로 올라가고, 동영상은 고른 것만 창고로 · 내리면 저절로 다시 올라가지 않음
  const V = []; await page.ctx.route(/firebasestorage/, r => { V.push(r.request().method()); return r.fulfill({ status: 200, body: '{}' }); }); await page.ctx.route(/identitytoolkit/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"idToken":"x","refreshToken":"y","expiresIn":"3600","localId":"anon1234"}' }));
  await open(page, '?my=1', 'uidA', '민석'); await page.evaluate(async () => { const N = Date.now() - 16 * 864e5, v = document.createElement('canvas'); v.width = v.height = 40; __T.ls.set('track:walk_fd', Array.from({ length: 30 }, (_, i) => [37 + i * .002, 127, N + i * 6e4])); __T.ls.set('trackName:walk_fd', '언덕길'); __T.ls.set('walkMode:walk_fd', 'daily'); });
  await page.evaluate(() => __T.famFromMD('walk_fd', '언덕길')); ok((await page.locator('.fm-sheet .fm-btn').last().innerText()) === '이 기록 올리기', '사진 없는 기록'); await page.locator('.fm-sheet .fm-btn').last().click(); await until(page, () => !!((S.get(`albums/${aid}/b/s_walk_fd`) || { q: {} }).q.tr), '길만 올라감');
  await page.evaluate(async () => { const v = document.createElement('canvas'); v.width = v.height = 40; for (const i of [1, 2]) await __T.photoPut({ id: 'vd' + i, t: 'walk_fd', ts: Date.now() - 16 * 864e5 + i * 3e5, v: 1, dur: 4, blob: new Blob(['동영상' + i], { type: 'video/mp4' }), thumb: v.toDataURL() }); await __T.famFromMD('walk_fd', '언덕길'); });
  await page.locator('.fm-pk button').nth(1).click(); ok((await page.locator('.fm-sheet .fm-btn').last().innerText()) === '동영상 1개 올리기', '동영상 하나만'); await page.locator('.fm-sheet .fm-btn').last().click(); await until(page, () => S.get(`albums/${aid}/b/s_walk_fd`).q.nv === 1, '동영상 하나'); ok(V.filter(x => x === 'POST').length === 1, '고른 것만 올림');
  await page.evaluate(() => __T.famFromMD('walk_fd', '언덕길')); await page.locator('.fm-pk button').first().click(); ok((await page.locator('.fm-sheet .fm-btn').last().innerText()) === '동영상 1개 내리기', '동영상 내리기 ' + await page.evaluate(() => document.querySelector('.fm-sheet').innerText + [...document.querySelectorAll('.fm-pk button')].map(b => b.className))); await page.locator('.fm-sheet .fm-btn').last().click(); await until(page, () => S.get(`albums/${aid}/b/s_walk_fd`).q.nv === 0 && V.includes('DELETE'), '창고에서도 지움');
  // 사진과 길을 새로 올린 것을 되돌리면 길·본문까지 없어짐
  await page.evaluate(async () => { const N = Date.now() - 12 * 864e5; __T.ls.set('track:walk_fe', Array.from({ length: 30 }, (_, i) => [37 + i * .002, 127, N + i * 6e4])); __T.ls.set('trackName:walk_fe', '되돌릴 길'); __T.ls.set('walkMode:walk_fe', 'daily'); const v = document.createElement('canvas'); v.width = v.height = 40; v.getContext('2d').fillRect(0, 0, 9, 9); await __T.photoPut({ id: 'fe1', t: 'walk_fe', ts: N + 6e5, blob: await new Promise(z => v.toBlob(z, 'image/jpeg')), thumb: v.toDataURL('image/jpeg') }); await __T.famFromMD('walk_fe', '되돌릴 길'); });
  await page.locator('.fm-sheet .fm-btn').last().click(); await until(page, async () => !!((S.get(`albums/${aid}/b/s_walk_fe`) || { q: {} }).q.tr) && await page.locator('.fm-chip button', { hasText: '되돌리기' }).count() > 0, '올림', 20000); const feV = S.get(`albums/${aid}/b/s_walk_fe`).q.tr.v; await page.locator('.fm-chip button', { hasText: '되돌리기' }).click(); await until(page, () => { const q = S.get(`albums/${aid}/b/s_walk_fe`).q; return !q.tr && !q.c && !pk(/\/i\/t/).some(k => k.includes(feV)); }, '되돌리면 길도 없어짐'); ok(!(await page.evaluate(() => __T.ls.get('famOn', {}).walk_fe)), '올림 표시도 없음');
  // 가족 앨범은 안 가리고, 모임 앨범으로 바꾸면 출발·도착 100m만 가림 · 심박 자료는 어느 앨범에도 없음 · 두 기기가 번갈아도 그대로면 안 올림
  { const k = `albums/${aid}/b/s_walk_fd`, info = `albums/${aid}/b/_info`, rd = () => page.evaluate(([a, tr]) => __T.famTripRead(a, tr), [aid, S.get(k).q.tr]), i0 = S.D.get(info);
    await page.evaluate(() => { __T.ls.set('walkSeries:walk_fd', [[0, 140]]); __T.ls.set('walkWatch:walk_fd', { hr: 151 }); __T.ls.set('walkHr:walk_fd', { avg: 140 }); return __T.famTripSync('walk_fd'); });
    let m = await rd(); ok(JSON.parse(m.kv['track:walk_fd']).length === 30, '가족에겐 안 가림'); ok(!Object.keys(m.kv).some(x => /^walk(Hr|Series|Watch):/.test(x)), '심박 없음');
    S.D.set(info, { q: { mapValue: { fields: { k: { stringValue: 'grp' } } } } }); await page.evaluate(() => __T.famTripSync('walk_fd')); m = await rd(); { const n = JSON.parse(m.kv['track:walk_fd']).length; ok(n === 28, '모임은 양 끝 100m만 ' + n); }
    if (i0) S.D.set(info, i0); else S.D.delete(info); await page.evaluate(() => __T.famTripSync('walk_fd')); const v = S.get(k).q.tr.v; for (let i = 0; i < 2; i++) await page.evaluate(() => __T.famTripSync('walk_fd')); ok(S.get(k).q.tr.v === v, '그대로면 그대로'); }
  // 인터넷이 끊긴 채 올리면 '안 됐어요'가 뜨고, 다음에 이어서 올라감
  await page.evaluate(() => { const N = Date.now() - 14 * 864e5; __T.ls.set('track:walk_fg', Array.from({ length: 30 }, (_, i) => [37 + i * .002, 127, N + i * 6e4])); __T.ls.set('trackName:walk_fg', '끊긴 길'); __T.ls.set('walkMode:walk_fg', 'daily'); return __T.famFromMD('walk_fg', '끊긴 길'); });
  S.ST.down = true; await page.locator('.fm-sheet .fm-btn').last().click(); await until(page, async () => await page.evaluate(() => document.body.innerText.includes('안 됐어요')), '못 올렸다고 알림'); S.ST.down = false; await page.evaluate(() => __T.famTripSync('walk_fg')); ok(!!S.get(`albums/${aid}/b/s_walk_fg`).q.tr && !(await page.evaluate(() => (__T.ls.get('famWant', {}) || {}).walk_fg)), '이어서 올라감');
  { const k = `albums/${aid}/b/s_walk_fd`, d = S.D.get(k); d.q.mapValue.fields.c = { integerValue: '0' }; delete d.q.mapValue.fields.tr; await page.evaluate(() => { __T.ls.set('walkNote:walk_fd', '고침'); return __T.famTripSync('walk_fd'); }); ok(!S.get(k).q.tr, '내린 여행은 저절로 다시 안 올라감'); }
  noErr(page, '앨범(올린 사람)'); noErr(B, '앨범(받은 사람)'); await B.ctx.close(); await C.ctx.close();
}
