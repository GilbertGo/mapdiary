// 여행 요약 지도에 쓰는 나라 모양(geo/)을 만드는 도구 — 앱은 만들어진 파일만 읽어요.
// 자료: Natural Earth(자유 이용) 1:50m·1:10m, world-atlas 2.0.2 묶음. 만들기: node build.cjs <world-atlas 폴더> <topojson-client.js> <i18n-iso-countries/codes.json>
//   geo/w.json   모든 나라(멀리서 볼 때) { 나라 두 글자: [둘레…] }  · 둘레 = 0.01도 단위 정수, 첫 점 다음은 앞 점과의 차이
//   geo/{나라}.json 그 나라 자세한 모양(돋보기) [둘레…] 0.001도 단위
const fs = require('fs'), path = require('path'), [, , WA, TJ, ISO] = process.argv, tj = require(path.resolve(TJ)), out = path.join(__dirname, '../../geo');
const n3 = {}; for (const [a2, , n] of JSON.parse(fs.readFileSync(ISO, 'utf8'))) n3[n] = a2;
const dp = (p, e) => { const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]]; while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; const [x0, y0] = p[a], dx = p[b][0] - x0, dy = p[b][1] - y0, L = Math.hypot(dx, dy);
  for (let i = a + 1; i < b; i++) { const d = L < 1e-9 ? Math.hypot(p[i][0] - x0, p[i][1] - y0) : Math.abs(dy * (p[i][0] - x0) - dx * (p[i][1] - y0)) / L; if (d > m) { m = d; k = i; } } if (m > e) { keep[k] = 1; st.push([a, k], [k, b]); } } return p.filter((_, i) => keep[i]); };
const area = r => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const pack = (g, e, u, min) => { const P = g.type === 'Polygon' ? [g.coordinates] : g.coordinates, R = P.map(x => x[0]).map(r => r.some((q, i) => i && Math.abs(q[0] - r[i - 1][0]) > 180) ? r.map(q => [q[0] < 0 ? q[0] + 360 : q[0], q[1]]) : r).sort((a, b) => area(b) - area(a));
  return R.filter((r, i) => i === 0 || area(r) > min).map(r => { const q = dp(r, e), o = []; let x = 0, y = 0; for (const p of q) { const X = Math.round(p[0] * u), Y = Math.round(p[1] * u); if (o.length && X === x && Y === y) continue; o.push(X - x, Y - y); x = X; y = Y; } return o; }).filter(o => o.length >= 6); };
const feats = f => { const W = JSON.parse(fs.readFileSync(path.join(WA, f), 'utf8')); return tj.feature(W, W.objects.countries).features; };
fs.mkdirSync(out, { recursive: true }); const w = {}; let k = 0, sum = 0, big = [];
feats('countries-50m.json').forEach(f => { if (f.properties.name === 'Antarctica') return; const c = n3[f.id] || '_' + (k++); w[c] = (w[c] || []).concat(pack(f.geometry, 0.035, 100, 0.01)); });
fs.writeFileSync(path.join(out, 'w.json'), JSON.stringify(w));
const by = {}; feats('countries-10m.json').forEach(f => { const c = n3[f.id]; if (c && c !== 'AQ') (by[c] = by[c] || []).push(f.geometry); });   // 같은 나라 번호를 쓰는 작은 섬이 나라 파일을 덮어쓰지 않게(호주) 모아서 한 번에
for (const c in by) { const R = by[c].flatMap(g => pack(g, /^(CA|RU|US|AU|BR|CN|NO|ID|GL|CL)$/.test(c) ? 0.012 : 0.005, 1000, /^(CA|RU|NO|GL|ID|CL)$/.test(c) ? 0.002 : 0.00008)).sort((a, b) => b.length - a.length), s = JSON.stringify(R); fs.writeFileSync(path.join(out, c + '.json'), s); sum += s.length; big.push([c, s.length]); }
console.log('w', fs.statSync(path.join(out, 'w.json')).size, '나라', big.length, '모두', sum, big.sort((a, b) => b[1] - a[1]).slice(0, 8).join(' '));
