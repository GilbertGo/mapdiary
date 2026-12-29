// 판 -757: MQTT가 index.html 안에 들어가서, 시험이 진짜 위치 공유 서버에 붙지 않게 모든 창에 가짜를 먼저 넣음. 'playwright'를 쓰는 시험 파일은 맨 위에서 이것을 부름
import { chromium } from 'playwright';
export const MQ = () => { if (window.mqtt) return; window.mqtt = { connect() { const c = { connected: false }; for (const k of ['on', 'once', 'off', 'subscribe', 'unsubscribe', 'publish', 'end', 'removeListener', 'removeAllListeners']) c[k] = () => c; return c; } }; };
const L = chromium.launch.bind(chromium);
chromium.launch = async (...a) => { const b = await L(...a), n = b.newContext.bind(b); b.realContext = n; b.newContext = async (...o) => { const c = await n(...o); await c.addInitScript(MQ); return c; }; b.newPage = async (...o) => (await b.newContext(...o)).newPage(); return b; };
