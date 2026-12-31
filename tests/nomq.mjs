// 판 -758: MQTT가 index.html 안에 들어가서, 시험이 진짜 위치 공유 서버에 붙지 않게 모든 창에 가짜를 먼저 넣음. 'playwright'를 쓰는 시험 파일은 맨 위에서 이것을 부름
import { chromium } from 'playwright';
export const MQ = () => { if (window.mqtt) return; window.mqtt = { connect() { const c = { connected: false }; for (const k of ['on', 'once', 'off', 'subscribe', 'unsubscribe', 'publish', 'end', 'removeListener', 'removeAllListeners']) c[k] = () => c; return c; } }; };
const L = chromium.launch.bind(chromium);
chromium.launch = async (...a) => { const b = await L(...a), n = b.newContext.bind(b); b.realContext = n; b.newContext = async (...o) => { const c = await n(...o); await c.addInitScript(MQ); return c; }; b.newPage = async (...o) => (await b.newContext(...o)).newPage(); return b; };
// 웹에 올리는 모양(tools/web/build.mjs로 순서를 바꾼 화면)으로도 같은 시험을 돌림: MD_BUILT=1 node us.mjs
if (process.env.MD_BUILT) { const { build } = await import('../tools/web/build.mjs'), fs = await import('node:fs'), http = await import('node:http'), U = JSON.parse(fs.readFileSync(new URL('../tools/web/first-list.json', import.meta.url), 'utf8')), M = new Map(), E = http.ServerResponse.prototype.end;
  let N = 0; process.on('exit', () => { console.log(`순서를 바꾼 화면으로 ${N}번 엶`); if (!N) process.exitCode = 1; });
  http.ServerResponse.prototype.end = function (d, ...a) { if (d && d.length > 1e6) { const t = String(d); if (t.includes('const UI_VER =') && /<\/html>\s*$/.test(t)) { let o = M.get(t); if (!o) { if (M.size > 40) M.clear(); try { o = build(t, U).html; } catch (e) { console.log('❌ 순서 바꾸기', String(e)); process.exitCode = 1; o = t; } M.set(t, o); } if (!this.getHeader('content-length')) { d = o; N++; } } } return E.call(this, d, ...a); }; }
