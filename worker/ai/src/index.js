// MPD 말로 묻기 중계 (판 -490, 사용자 'MPD 사용자도 당신하고 대화할 수 있으면 좋겠다' → 요금은 MPD가 '2번')
// 앱이 보낸 대화를 Claude API로 넘겨요. 열쇠(ANTHROPIC_KEY)는 여기에만 있고 앱에는 없어요.
//   POST /chat {d: 기기 번호, system, messages, tools} → Claude 대답 그대로 (+ 머리 x-left: 오늘 남은 횟수)
//   요금이 새지 않게: 모델·대답 길이는 여기서 정하고, 글만 넘기고(사진 X), 기기마다·전체 하루 횟수를 R2에 세요
const ORIGINS = ['https://gilbertgo.github.io', 'https://localhost', 'http://localhost', 'capacitor://localhost'];
const cors = req => { const o = req.headers.get('origin') || ''; return { 'access-control-allow-origin': ORIGINS.includes(o) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(o) ? o : ORIGINS[0],
  'access-control-allow-methods': 'POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-expose-headers': 'x-left', 'access-control-max-age': '86400', vary: 'origin' }; };
const DEV = /^[A-Za-z0-9_-]{8,40}$/, MAXB = 60000;
const day = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);   // 한국 날짜로 하루
async function bump(env, k) { const o = await env.CNT.get(k), n = o ? (+(await o.text()) || 0) : 0; await env.CNT.put(k, String(n + 1)); return n + 1; }
async function count(env, k) { const o = await env.CNT.get(k); return o ? (+(await o.text()) || 0) : 0; }
const textOnly = c => typeof c === 'string' ? c.slice(0, 4000) : Array.isArray(c) ? c.filter(b => b && (b.type === 'text' || b.type === 'tool_use' || b.type === 'tool_result'))
  .map(b => b.type === 'text' ? { type: 'text', text: String(b.text || '').slice(0, 4000) } : b.type === 'tool_use' ? { type: 'tool_use', id: String(b.id), name: String(b.name), input: b.input || {} }
    : { type: 'tool_result', tool_use_id: String(b.tool_use_id), content: typeof b.content === 'string' ? b.content.slice(0, 4000) : '' }) : '';
export default {
  async fetch(req, env) {
    const H = cors(req), out = (body, st, more) => new Response(body, { status: st, headers: Object.assign({ 'content-type': 'application/json' }, H, more || {}) });
    if (req.method === 'OPTIONS') return out(null, 204);
    const u = new URL(req.url);
    if (req.method !== 'POST' || u.pathname !== '/chat') return out('{"error":"not found"}', 404);
    if (!env.ANTHROPIC_KEY) return out('{"error":"nokey"}', 503);
    const raw = await req.text(); if (raw.length > MAXB) return out('{"error":"too big"}', 413);
    let b; try { b = JSON.parse(raw); } catch { return out('{"error":"bad"}', 400); }
    if (!DEV.test(String(b.d || '')) || !Array.isArray(b.messages) || !b.messages.length) return out('{"error":"bad"}', 400);
    const D = day(), per = +env.PER_DEVICE || 30, all = +env.PER_DAY || 300;
    if (await count(env, `c/${D}/_all`) >= all) return out('{"error":"day"}', 429, { 'x-left': '0' });
    const mine = await count(env, `c/${D}/${b.d}`); if (mine >= per) return out('{"error":"limit"}', 429, { 'x-left': '0' });
    const body = { model: env.MODEL || 'claude-haiku-5-5', max_tokens: 700, system: String(b.system || '').slice(0, 20000),
      messages: b.messages.slice(-12).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: textOnly(m.content) })),
      ...(Array.isArray(b.tools) && b.tools.length ? { tools: b.tools.slice(0, 12).map(t => ({ name: String(t.name), description: String(t.description || '').slice(0, 600), input_schema: t.input_schema || { type: 'object', properties: {} } })) } : {}) };
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_KEY, 'anthropic-version': '2023-06-01' }, body: JSON.stringify(body) });
    const txt = await r.text();
    if (r.ok) { await bump(env, `c/${D}/${b.d}`); await bump(env, `c/${D}/_all`); }
    return out(txt, r.status, { 'x-left': String(Math.max(0, per - mine - (r.ok ? 1 : 0))) });
  }
};
