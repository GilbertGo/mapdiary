// 웹에 올릴 화면 만들기(원본 index.html은 안 바꿈). 처음 여는 사람이 화면 파일(1.6MB)을 다 받기 전에 먼저 보게, 여는 데 쓰는 기능을 앞에 둠
// 쓰기: node tools/web/build.mjs <원본> <쓰는 기능 목록 json> <만들 파일>
// - 이미 쓰던 사람, 설치한 앱, 시험: 다 받은 뒤 원본과 같은 차례의 모듈 하나로 켬(예전과 같음)
// - 받은 여행 링크(?v=gv…): 앞부분으로 먼저 켜고, 뒤에 오는 기능은 다 받은 뒤에 실행. 첫 화면과 World Live는 저절로 도는 일이 뒤 기능을 불러 보던 화면이 다시 열려서 뺌(점검자)
import fs from 'node:fs'; import { parse } from 'acorn';
export function build(src, used) {
  const OPEN = '<script type="module">', mi = src.lastIndexOf(OPEN), me = src.lastIndexOf('</script>'); if (mi < 0 || me < mi) throw new Error('앱 코드를 못 찾음');
  const js = src.slice(mi + OPEN.length, me), U = new Set(used), A = parse(js, { ecmaVersion: 'latest', sourceType: 'module' }); if (/<!--|<\/script/i.test(js)) throw new Error('코드 안에 <!-- 나 </script 가 있음');
  let a = '', b = '', s1 = '', s2 = '', w = ''; const late = [], lateA = [];
  for (const n of A.body) { const t = js.slice(n.start, n.end) + '\n';
    if (n.type === 'FunctionDeclaration') { if (U.has(n.id.name)) a += t; else { b += t; (n.async && !n.generator ? lateA : late).push(n.id.name); } continue; }
    if (/^(Import|Export)/.test(n.type)) throw new Error('import/export가 있음');
    if (n.type === 'ExpressionStatement' && n.expression.type === 'AwaitExpression') { if (w) throw new Error('맨 바깥 await가 둘'); w = js.slice(n.expression.argument.start, n.expression.argument.end); continue; }
    if (w) s2 += t; else s1 += t; }
  if (!w) throw new Error('맨 바깥 await를 못 찾음'); if (!a) throw new Error('앞에 둘 기능이 없음');
  let head = src.slice(0, mi), mq = ''; const m0 = head.indexOf('<script>/*! MQTT'), m1 = head.indexOf('</script>', m0) + 9; if (m0 > 0) { mq = head.slice(m0, m1); head = head.slice(0, m0) + head.slice(m1); if (!mq.includes('if (!window.mqtt) window.mqtt =')) throw new Error('MQTT를 못 찾음'); mq = mq.replace('if (!window.mqtt) window.mqtt =', 'if (!window.mqtt || window.mqtt.__md) window.mqtt ='); }
  /* 판 번호를 글로 읽는 곳(sw.js, 앱의 새 판 받기)은 맨 처음 나오는 것을 읽음 → 맨 앞에 진짜 판 번호를 둠 */
  const RV = /const UI_VER = '([^']+)'/, v = (/^const UI_VER = '([^']+)'/m.exec(js) || [])[1], hd = head.indexOf('<head>') + 6; if (!v || hd < 6) throw new Error('판 번호를 못 찾음'); head = head.slice(0, hd) + `<!-- const UI_VER = '${v}' -->` + head.slice(hd);
  for (const [n, t] of [['앞', a + s1], ['가운데', s2], ['뒤', b]]) try { parse('"use strict";\n' + t, { ecmaVersion: 'latest', sourceType: 'script' }); } catch (e) { throw new Error(n + ' 부분을 보통 스크립트로 못 읽음: ' + e.message); }
  const T = (id, t) => `<script type="text/plain" id="${id}">${t}</script>\n`;
  const one = `<script>
(() => { const tx = id => document.getElementById(id).textContent, run = (t, mod) => { const e = document.createElement('script'); if (mod) e.type = 'module'; e.textContent = t; document.head.append(e); }, q = location.search; let first = false;
  try { first = !window.Capacitor && !(navigator.serviceWorker && navigator.serviceWorker.controller) && !sessionStorage.getItem('mdFull') && /^\\?v=gv[a-z0-9]+(&[a-z]+=[^&]*)*$/.test(q); } catch {}
  window.__mdFirst = first ? 1 : 0; window.__mdFull = () => run(tx('md-a') + tx('md-b') + tx('md-1') + 'await ' + tx('md-w') + ';\\n' + tx('md-2'), 1); if (!first) return;
  let ok, need = '', chip, redo = null, again = 0; const LATE = new Promise(r => { ok = r; }), S = '"use strict";\\n';
  const say = t => { if (!chip) { chip = document.createElement('div'); chip.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:99999;background:#1f2937;color:#fff;padding:10px 16px;border-radius:20px;font-size:14px;white-space:nowrap'; document.body.append(chip); } chip.textContent = t; };
  let hand = 0; for (const t of ['pointerdown', 'keydown', 'change']) addEventListener(t, () => { hand = 1; }, true);
  /* 누른 것: 다 받은 뒤 한 번 더 누름. 고르기나 글쓰기: 다시 해 달라고 알림. 여는 중에 빠진 것: 아직 안 만졌을 때만 다 받은 뒤 다시 엶 */
  const wait = n => { const ev = window.event, y = ev && ev.isTrusted !== undefined && ev.type, t = y === 'click' && ev.target; (window.__mdNeed = window.__mdNeed || []).push(n); if (t && t.closest) { if (!redo) { redo = t; say('나머지를 받는 중이에요…'); } } else if (/^(change|input|submit|key|pointer|touch|drop|paste)/.test(y || '')) again = 1; else need = need || n; };
  const lateDo = n => function (...a) { return LATE.then(() => window[n].apply(this, a)); }, lateNow = n => function (...a) { if (window.__mdLateOk) return window[n].apply(this, a); wait(n); throw new Error('아직 못 받은 기능 ' + n); };
  for (const n of ${JSON.stringify(lateA)}) window[n] = lateDo(n); for (const n of ${JSON.stringify(late)}) window[n] = lateNow(n);
  window.__mdLate = () => { run(S + tx('md-b')); window.__mdLateOk = 1; if (need) try { window.mpdErr && window.mpdErr('먼저 열기에서 빠진 기능: ' + need); } catch {}
    if (need && (!hand || /여는 중이에요/.test((document.getElementById('app') || document.body).textContent))) { try { sessionStorage.setItem('mdFull', '1'); } catch {} if (sessionStorage.getItem('mdFull')) return location.reload(); } ok(); if (chip) { chip.remove(); chip = null; } if (redo && redo.isConnected) redo.click(); if (again) { say('다 받았어요. 방금 한 것을 다시 해 주세요'); setTimeout(() => chip && chip.remove(), 5000); } };
  /* 위치 공유 도구(MQTT)는 뒤에 옴. 여는 중에 만든 연결은 부탁(on, subscribe…)을 적어 두었다가 도구가 오면 진짜 연결에 차례대로 이어 줌 */
  if (!window.mqtt) window.mqtt = { __md: 1, connect(...a) { let real = null; const Q = []; LATE.then(() => { real = window.mqtt.connect(...a); for (const [m, x] of Q.splice(0)) real[m](...x); }); return new Proxy({}, { get: (o, m) => real ? (typeof real[m] === 'function' ? real[m].bind(real) : real[m]) : m === 'connected' ? false : m === 'then' ? undefined : (...x) => { Q.push([m, x]); } }); } };
  window.__mdGo = () => run(S + tx('md-2')); run(S + tx('md-a') + tx('md-1') + '(' + tx('md-w') + ').then(__mdGo);'); })();
</script>\n`;
  const two = `<script>window.__mdFirst ? window.__mdLate() : window.__mdFull();</script>`;
  const out = head + T('md-a', a) + T('md-1', s1) + T('md-w', w) + T('md-2', s2) + one + mq + '\n' + T('md-b', b) + two + src.slice(me + 9); if ((RV.exec(out) || [])[1] !== v || out.indexOf('<script') < out.indexOf('UI_VER')) throw new Error('판 번호가 맨 앞에 없음');
  return { html: out, early: head.length + a.length + s1.length + s2.length + one.length, late: late.length + lateA.length };
}
if (process.argv[2] && process.argv[4]) { const r = build(fs.readFileSync(process.argv[2], 'utf8'), JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))); fs.writeFileSync(process.argv[4], r.html); console.log('만듦', r.html.length, '뒤에 둔 기능', r.late); }
