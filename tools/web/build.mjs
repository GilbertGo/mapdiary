// 웹에 올릴 화면 만들기(원본 index.html은 안 바꿈). 처음 여는 사람이 화면 파일(1.6MB)을 다 받기 전에 먼저 보게, 여는 데 쓰는 기능을 앞에 둠
// 쓰기: node tools/web/build.mjs <원본> <쓰는 기능 목록 json> <만들 파일>
// - 이미 쓰던 사람, 설치한 앱, 시험: 다 받은 뒤 원본과 같은 차례의 모듈 하나로 켬(예전과 같음)
// - 받은 여행 링크(?v=gv…)와 처음 온 사람: 앞부분으로 먼저 켜고, 뒤에 오는 기능은 다 받은 뒤에 실행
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
  let head = src.slice(0, mi), mq = ''; const m0 = head.indexOf('<script>/*! MQTT'), m1 = head.indexOf('</script>', m0) + 9; if (m0 > 0) { mq = head.slice(m0, m1); head = head.slice(0, m0) + head.slice(m1); }
  const T = (id, t) => `<script type="text/plain" id="${id}">${t}</script>\n`;
  const one = `<script>
(() => { const tx = id => document.getElementById(id).textContent, run = (t, mod) => { const e = document.createElement('script'); if (mod) e.type = 'module'; e.textContent = t; document.head.append(e); }, q = location.search; let first = false;
  try { first = !window.Capacitor && !(navigator.serviceWorker && navigator.serviceWorker.controller) && !sessionStorage.getItem('mdFull') && (/^\\?v=gv[a-z0-9]+(&[a-z]+=[^&]*)*$/.test(q) || (localStorage.length === 0 && !location.hash && (q === '' || q === '?us=1'))); } catch {}
  window.__mdFirst = first ? 1 : 0; window.__mdFull = () => run(tx('md-a') + tx('md-b') + tx('md-1') + 'await ' + tx('md-w') + ';\\n' + tx('md-2'), 1); if (!first) return;
  let ok, need = '', chip; const LATE = new Promise(r => { ok = r; }), S = '"use strict";\\n';
  const wait = n => { const ev = window.event, t = ev && ev.type === 'click' && ev.target; (window.__mdNeed = window.__mdNeed || []).push(n); if (t && t.closest) { if (!chip) { chip = document.createElement('div'); chip.textContent = '나머지를 받는 중이에요…'; chip.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:99999;background:#1f2937;color:#fff;padding:10px 16px;border-radius:20px;font-size:14px'; document.body.append(chip); LATE.then(() => { chip.remove(); if (!need && t.isConnected) t.click(); }); } } else need = n; };
  const lateDo = n => function (...a) { return LATE.then(() => window[n].apply(this, a)); }, lateNow = n => function (...a) { if (window.__mdLateOk) return window[n].apply(this, a); wait(n); throw new Error('아직 못 받은 기능 ' + n); };
  for (const n of ${JSON.stringify(lateA)}) window[n] = lateDo(n); for (const n of ${JSON.stringify(late)}) window[n] = lateNow(n);
  window.__mdLate = () => { run(S + tx('md-b')); window.__mdLateOk = 1; if (need) { try { sessionStorage.setItem('mdFull', '1'); } catch {} try { window.mpdErr && window.mpdErr('먼저 열기에서 빠진 기능: ' + need); } catch {} if (sessionStorage.getItem('mdFull')) return location.reload(); } ok(); };
  window.__mdGo = () => run(S + tx('md-2')); run(S + tx('md-a') + tx('md-1') + '(' + tx('md-w') + ').then(__mdGo);'); })();
</script>\n`;
  const two = `<script>window.__mdFirst ? window.__mdLate() : window.__mdFull();</script>`;
  return { html: head + T('md-a', a) + T('md-1', s1) + T('md-w', w) + T('md-2', s2) + one + mq + '\n' + T('md-b', b) + two + src.slice(me + 9), early: head.length + a.length + s1.length + s2.length + one.length, late: late.length + lateA.length };
}
if (process.argv[2] && process.argv[4]) { const r = build(fs.readFileSync(process.argv[2], 'utf8'), JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))); fs.writeFileSync(process.argv[4], r.html); console.log('만듦', r.html.length, '뒤에 둔 기능', r.late); }
