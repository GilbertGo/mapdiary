// 판 -773 포토북 동영상은 처음부터 소리와 함께. 돌리기: node photobook-sound.mjs (SHOT=파일 이면 화면도 찍음)
import './nomq.mjs';
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); let H = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), bad = 0;
{ const k = H.lastIndexOf('</script>'); H = H.slice(0, k) + '\n;window.__X={photoPut,photoBook,link(){GV={photos:[],kv:new Map()}}};\n' + H.slice(k); }
const ok = (n, c, x) => { console.log((c ? '✅ ' : '❌ ') + n + (c ? '' : ' — ' + JSON.stringify(x).slice(0, 400))); if (!c) bad++; };
const sv = http.createServer((q, r) => { const p = q.url.split('?')[0]; if (p === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(H); }
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200); r.end(fs.readFileSync(f)); });
await new Promise(r => sv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${sv.address().port}/`;
// 앱(WebView)은 누르지 않아도 소리가 되고, 브라우저로 연 링크는 누르기 전엔 막힘
for (const [nm, pol] of [['앱', 'no-user-gesture-required'], ['누르기 전 브라우저', 'document-user-activation-required']]) {
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), ignoreDefaultArgs: ['--mute-audio'], args: ['--no-sandbox', '--autoplay-policy=' + pol, '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--no-proxy-server'] });
  try {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul', serviceWorkers: 'block' }), g = await c.newPage(), errs = []; g.on('pageerror', e => errs.push(e.message));
    const link = nm !== '앱'; let vid = null;
    if (link) {   // 시험 도구의 evaluate는 '누른 것'으로 쳐서 안 막힘 → 진짜로 누르기 전엔 소리 나는 재생을 막음. 동영상은 받은 링크처럼 서버 주소로
      await g.addInitScript(() => { addEventListener('click', e => { if (e.isTrusted) window.__tap = 1; }, true); const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { return this.muted || window.__tap ? o.call(this) : Promise.reject(new DOMException('막힘', 'NotAllowedError')); }; });
      await g.route(u => u.href.includes('firebasestorage'), q => vid && /pbsvid/.test(q.request().url()) ? q.fulfill({ status: 200, contentType: 'video/webm', body: vid }) : q.abort()); }
    await g.goto(BASE + '?my=1'); await g.waitForFunction(() => window.__X, null, { timeout: 60000 });
    const b64 = await g.evaluate(async link => { const t0 = new Date('2025-02-03T09:00:00+09:00').getTime(), t = 'walk_pbs', T = []; for (let i = 0; i <= 120; i++) T.push([35.1 + i * 1e-4, 129 + i * 1e-4, t0 + i * 6e4, 10, 0]);
      const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)); set('track:' + t, T); set('walkMode:' + t, 'walk');
      const k = document.createElement('canvas'); k.width = 320; k.height = 240; const x = k.getContext('2d'), dr = h => { for (let j = 0; j < 30; j++) { x.fillStyle = `hsl(${(h * 47 + j * 31) % 360},60%,50%)`; x.fillRect((h * 97 + j * 53) % 320, (h * 61 + j * 89) % 240, 90, 60); } };
      dr(0); const ac = new AudioContext(), ds = ac.createMediaStreamDestination(), os = ac.createOscillator(); os.connect(ds); os.start(); const st = k.captureStream(15); ds.stream.getAudioTracks().forEach(a => st.addTrack(a));
      const mr = new MediaRecorder(st, { mimeType: 'video/webm' }), L = []; mr.ondataavailable = e => L.push(e.data); mr.start(); let n = 0; const iv = setInterval(() => dr(++n), 60); await new Promise(z => setTimeout(z, 2500)); clearInterval(iv); await new Promise(z => { mr.onstop = z; mr.stop(); }); const vb = new Blob(L, { type: 'video/webm' });
      for (let i = 0; i < 8; i++) { dr(i * 7); const bl = await new Promise(z => k.toBlob(z, 'image/jpeg', .7)), q = T[10 + i * 13], v = i === 3 || i === 5; await __X.photoPut({ id: 'pb' + i, t, ts: q[2], lat: q[0], lng: q[1], blob: bl, thumb: k.toDataURL('image/jpeg', .6), ...(v ? link ? { v: 1, blob: null, _vs: 'gv/pbsvid' + i, dur: 2.5 } : { v: 1, blob: vb, dur: 2.5 } : {}) }); }
      const u8 = new Uint8Array(await vb.arrayBuffer()); let z = ''; for (const c of u8) z += String.fromCharCode(c); return btoa(z); }, link); vid = Buffer.from(b64, 'base64');
    await g.evaluate(() => { __X.photoBook('walk_pbs'); }); await g.waitForFunction(() => document.querySelectorAll('.pbw-book video').length >= 2, null, { timeout: 40000 }); await g.waitForTimeout(4000); if (link) await g.evaluate(() => { __X.link(); });
    const st = () => g.evaluate(() => [...document.querySelectorAll('.pbw-book video')].map(v => ({ p: v.paused, m: v.muted, i: v._snd && v._snd.textContent })));
    const goV = n => g.evaluate(n => { const k = document.querySelector('.pbw-book'); k.scrollLeft = n < 0 ? 0 : k.querySelectorAll('video')[n].closest('.pbw-pg').offsetLeft; }, n).then(() => g.waitForTimeout(1200));
    let s = await st(); ok(nm + ': 표지에서는 동영상 소리가 없음', s.every(v => v.p), s);
    await goV(0); s = await st();
    if (nm === '앱') {
      ok(nm + ': 그 장에 오면 소리와 함께 재생', !s[0].p && !s[0].m && s[0].i === '🔊', s); if (process.env.SHOT) await g.screenshot({ path: process.env.SHOT });
      await g.evaluate(() => { const d = document.createElement('div'); d.id = 'cv'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#fff'; document.body.append(d); }); await g.waitForTimeout(500); s = await st(); ok(nm + ': 위에 다른 창이 뜨면 멈춤', s[0].p, s);
      await g.evaluate(() => document.getElementById('cv').remove()); await g.waitForTimeout(700); s = await st(); ok(nm + ': 창을 닫으면 소리와 함께 이어짐', !s[0].p && !s[0].m, s);
      await g.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); s = await st(); ok(nm + ': 앱을 나가면 멈춤', s[0].p, s);
      await g.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }); await g.waitForTimeout(500); s = await st(); ok(nm + ': 돌아오면 이어짐', !s[0].p && !s[0].m, s);
      // 진짜 ⋯ 메뉴와 사진 크게 보기가 포토북 앞에 보이고, 그동안 멈춤
      const top = () => g.evaluate(() => { const L = [...document.querySelectorAll('.sheet-bg')].pop(), t = document.elementFromPoint(195, 800); return !L.classList.contains('pb-bg') && L.contains(t); });
      await g.locator('.pbw-top [aria-label="더보기"]').click(); await g.waitForTimeout(500); s = await st(); ok(nm + ': ⋯ 메뉴가 앞에 보이고 동영상은 멈춤', await top() && s[0].p, s);
      await g.mouse.click(195, 30); await g.waitForTimeout(600); s = await st(); ok(nm + ': 메뉴를 닫으면 이어짐', !s[0].p && !s[0].m, s);
      await g.evaluate(() => { const k = document.querySelector('.pbw-book'), m = [...k.querySelectorAll('.pbw-m')].find(x => !x.querySelector('video')); k.scrollLeft = m.closest('.pbw-pg').offsetLeft; m.id = 'ph1'; }); await g.waitForTimeout(700); await g.locator('#ph1').click(); await g.waitForTimeout(700);
      ok(nm + ': 사진 크게 보기가 앞에 보임', await top(), 0); await g.evaluate(() => { [...document.querySelectorAll('.sheet-bg')].pop().remove(); }); await g.waitForTimeout(300);
      await goV(1); s = await st(); ok(nm + ': 다음 동영상도 소리 · 앞 동영상은 멈춤', s[0].p && !s[1].p && !s[1].m, s);
      await g.locator('.pbw-snd').nth(1).click(); s = await st(); ok(nm + ': 누르면 소리 꺼짐', !s[1].p && s[1].m && s[1].i === '🔇', s);
      await goV(0); s = await st(); ok(nm + ': 끄면 다른 동영상도 소리 없이 재생', !s[0].p && s[0].m, s);
      await g.locator('.pbw-snd').nth(0).click(); s = await st(); ok(nm + ': 다시 누르면 켜짐', !s[0].p && !s[0].m, s);
      await g.evaluate(() => { window.__v = [...document.querySelectorAll('.pbw-book video')]; document.querySelector('.pbw-top [aria-label="닫기"]').click(); }); await g.waitForTimeout(400); ok(nm + ': 포토북을 닫으면 멈춤', await g.evaluate(() => __v.every(v => v.paused)), 0);
    } else {
      ok(nm + ': 막히면 소리 없이라도 재생', !s[0].p && s[0].m && s[0].i === '🔇', s);
      await g.mouse.click(200, 90); await g.waitForTimeout(600); s = await st(); ok(nm + ': 화면을 한 번 누르면 소리가 켜짐', !s[0].p && !s[0].m && s[0].i === '🔊', s);
      await goV(1); s = await st(); ok(nm + ': 그 뒤 동영상은 누르지 않아도 소리', !s[1].p && !s[1].m, s);
    }
    ok(nm + ': 오류 없음', !errs.length, errs);
  } catch (e) { ok(nm + ': 시험이 끝까지 돌아감', false, String(e.stack)); }
  await b.close();
}
sv.close(); console.log(bad ? `❌ ${bad}개 실패` : '모두 통과'); process.exit(bad ? 1 : 0);
