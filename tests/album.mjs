// 판 -680 가족 앨범 · 모임 앨범: 두 사람이 가짜 서버로 만들기 → 초대 → 올리기(끊김 포함) → 댓글 → 원본 → 내리기
import { famStore } from './famstore.mjs';
export async function albumTest(page, { BASE, ok, noErr, sleep, newPage }) {
  const S = famStore(), re = /firestore\.googleapis\.com/, txt = p => p.evaluate(() => document.getElementById('app').innerText);
  const until = async (p, fn, msg, ms = 12000) => { const t = Date.now(); for (;;) { if (await fn()) return; if (Date.now() - t > ms) ok(false, msg + ' · ' + (await txt(p)).slice(0, 200)); await sleep(150); } };
  const pk = f => S.keys('albums/').filter(k => f.test(k));
  const open = async (p, u, uid, nick) => { await p.goto(BASE + 'privacy.html'); await p.goto(BASE + u); await p.evaluate(([i, n]) => { __T.ls.set('nick', n); __T.setCloud({ uid: i, displayName: n, providerData: [], getIdToken: async () => i }); }, [uid, nick]); };
  await page.ctx.route(re, S.route); page.on('dialog', d => d.accept());
  await page.goto(BASE + '?my=1');
  await page.evaluate(async () => {
    const N = Date.now() - 5 * 864e5, days = [0, 1, 2].map(d => 'walk_fa' + d);
    const pic = c => { const v = document.createElement('canvas'); v.width = 320; v.height = 240; const g = v.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 320, 240); return v; };
    days.forEach((t, d) => { __T.ls.set('track:' + t, Array.from({ length: 20 }, (_, i) => [33.3 + i * .001, 126.4, N + d * 864e5 + i * 6e5])); __T.ls.set('trackName:' + t, `바다 여행 ${d + 1}일차`); __T.ls.set('walkMode:' + t, 'travel'); __T.ls.set('walkAlbum:' + t, 'album_fa'); });
    __T.ls.set('albums', [{ id: 'album_fa', name: '바다 여행', mode: 'travel', days, at: 1 }]);
    for (let i = 0; i < 6; i++) { const v = pic(['#357', '#573', '#735', '#753', '#375', '#537'][i]); await __T.photoPut({ id: 'fap' + i, t: days[i % 3], ts: N + (i % 3) * 864e5 + i * 1000 + 777, lat: 33.31, lng: 126.4, blob: await new Promise(z => v.toBlob(z, 'image/jpeg')), thumb: v.toDataURL('image/jpeg', .5) }); }
    await new Promise(z => setTimeout(z, 800));
  });
  await open(page, '?album=1', 'uidA', '민석');
  await page.getByText('가족 앨범 만들기').click(); await until(page, async () => (await txt(page)).includes('아직 올린 이야기가 없어요'), '가족 앨범이 만들어짐');
  const aid = /a=([a-z0-9]+)/.exec(page.url())[1]; ok(S.get(`albums/${aid}/b/_info`).q.k === 'fam', '가족 종류');
  // 올리기: 사진 한 장 빼고, 도중에 서버가 끊김 → 안 됐어요 창 → 이어서 겹침 없이
  await page.evaluate(() => __T.famFromMD('album_fa', '바다 여행')); await page.locator('.fm-pk button').nth(2).click();
  ok((await page.locator('.fm-sheet .fm-btn').last().innerText()) === '사진 5장 올리기', '뺀 만큼 줄어듦');
  S.ST.slow = 120; await page.locator('.fm-sheet .fm-btn').last().click(); await until(page, () => pk(/\/p\//).length >= 1, '올리기 시작'); S.ST.down = true;
  await until(page, () => page.evaluate(() => document.body.innerText.includes('남은 사진만 저절로')), '끊기면 안 됐어요 창'); S.ST.down = false; S.ST.slow = 0;
  await page.evaluate(() => { document.querySelectorAll('.save-fail').forEach(x => x.remove()); __T.famJobRun(); });
  await until(page, () => (S.get(`albums/${aid}/b/s_album_fa`) || { q: {} }).q.c === 5, '이어서 5장'); ok(pk(/\/p\//).length === 5 && pk(/\/i\//).length === 5, '겹쳐 올리지 않음: ' + pk(/\/p\//).length);
  await until(page, async () => /바다 여행[\s\S]*사진 5장 · 내가 올림/.test(await txt(page)), '이야기 카드');
  await page.goto(BASE + '?my=1'); await until(page, async () => await page.locator('[aria-label="가족 앨범에 올림"]').count() > 0, '카드에 가족 표시'); ok(await page.locator('.fm-ask').count() === 0, '올린 여행은 다시 안 물음');
  // 초대받은 사람: 멤버가 되고, 이야기 → 사진 → 댓글 → 원본 부탁
  const B = await newPage(); await B.ctx.route(re, S.route); await open(B, `?album=1#j=${aid}.${S.get('albums/' + aid).code}`, 'uidB', '민준');
  await until(B, async () => /2명이 같이 봐요[\s\S]*민석 님이 올림/.test(await txt(B)), '초대로 들어옴'); await B.locator('.fm-big').first().click();
  await until(B, async () => await B.locator('.fm-ph').count() === 5, '사진 다섯 장'); await B.locator('.fm-ph').first().click();
  await B.locator('.fa-in').fill('여기 좋았지'); await B.getByText('보내기', { exact: true }).click(); await until(B, () => pk(/\/c\//).length === 1, '댓글');
  await B.getByText('원본 보기').click(); await until(B, () => pk(/\/b\/r_/).length === 1, '원본 부탁');
  await open(page, `?album=1#a=${aid}`, 'uidA', '민석'); await page.evaluate(() => __T.famOrigServe()); await until(page, () => pk(/_o0$/).length === 1 && S.get(pk(/\/b\/r_/)[0]).q.done === 1, '올린 사람이 원본을 보냄');
  // 멤버가 아니면 못 봄
  const C = await newPage(); await C.ctx.route(re, S.route); await open(C, `?album=1#a=${aid}`, 'uidC', '모르는'); await until(C, async () => (await txt(C)).includes('이 앨범에 들어갈 수 없어요'), '멤버만'); ok(!(await txt(C)).includes('바다 여행'), '이름도 안 보임');
  // 예전 판이 올린 사진(이야기 줄 없음)도 보임
  const f = JSON.parse(JSON.stringify(S.D.get(pk(/\/p\//)[0]))); f.mdId = { stringValue: 'walk_old' }; f.mdName = { stringValue: '지난 나들이' }; S.D.set(`albums/${aid}/p/poldone`, f);
  await open(page, `?album=1#a=${aid}`, 'uidA', '민석'); await until(page, async () => /지난 나들이/.test(await txt(page)), '예전 사진도 이야기로');
  // 내리기: 서버에서도 사라지고 표시도 빠짐, 내 사진은 그대로
  await page.locator('.fm-big', { hasText: '바다 여행' }).click(); await until(page, async () => await page.locator('.fm-ph').count() === 5, '이야기 열림');
  await page.getByLabel('이 이야기 메뉴').click(); await page.getByText('앨범에서 내리기').click();
  await until(page, () => pk(/\/p\//).length === 1, '서버에서 지움'); await until(page, () => page.evaluate(() => !(localStorage.getItem('famOn') || '').includes('album_fa')), '표시 빠짐');
  ok(await page.evaluate(async () => (await __T.photoList('album_fa')).length) === 6, '내 사진은 그대로');
  noErr(page, '앨범(올린 사람)'); noErr(B, '앨범(받은 사람)'); await B.ctx.close(); await C.ctx.close();
}
