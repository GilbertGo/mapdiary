// 카톡 카드·링크 미리보기 그림(loc/og.png, 1200×630). 앱 첫 화면 그림(index.html usArt)의 지구·사람·기와집을 그대로 가져다 가로로 놓음
// 쓰기: node tools/og/loc-og.mjs  → loc/og.png 를 새로 만듦. 그림이 바뀌면 loc.html 과 index.html usKakao 의 og.png?v= 숫자도 올릴 것(카톡이 예전 그림을 기억함)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), src = fs.readFileSync(R + '/index.html', 'utf8');
const i = src.indexOf('function usArt(big)'), fn = src.slice(i, src.indexOf('\n// 홈 화면', i)), kr = /<path class="us-kr"[^>]*\/>/.exec(fn)[0];
const P = new Function(fn.replace(/\n\s*if \(big\) return[\s\S]*$/, '\n  return { say, a, b, home, land, ball }; }') + '\nreturn usArt(true);')();
const K = 1.95, X = 470, Y = -238, g = t => `<g transform="translate(${X} ${Y}) scale(${K})">${t}</g>`, at = (x, y) => [X + x * K, Y + y * K];
const [ex, ey] = at(136, 272), [kx, ky] = at(292, 372);
const tail = (x, y, tx, ty) => { const d = Math.hypot(tx - x, ty - y), nx = -(ty - y) / d * 26, ny = (tx - x) / d * 26; return `<path d="M${x + nx} ${y + ny}L${tx} ${ty}L${x - nx} ${y - ny}Z" fill="#fff"/>`; };
const face = (x, y, k, bg, f) => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="96" fill="#fff"/><g clip-path="url(#usCp)"><circle r="82" fill="${bg}"/>${f}</g></g>`;
const say = (x, y, t, w = 84) => `<g transform="translate(${x} ${y}) scale(2.25)">${P.say(0, 0, w, t)}</g>`;
const HX = 1030, HY = 322, HK = 1.95, home = P.home.replace(/transform="translate\([^)]*\)"/, `transform="translate(${HX} ${HY}) scale(${HK})"`);
const A = [592, 200], B = [838, 184], T = (y, s, w, c, t, o) => `<text x="56" y="${y}" font-size="${s}" font-weight="${w}" fill="${c}" stroke="#DCD3FF" stroke-width="${o}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
const tower = `<g transform="translate(${ex - 24} ${ey - 6})">${/<path d="M-2-100h4.*?<\/g>/.exec(fn)[0]}`;
const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" font-family="Noto Sans CJK KR"><defs><clipPath id="usCp"><circle r="82"/></clipPath><clipPath id="usHm"><path d="M-51-20H51V38a3 3 0 0 1-3 3H-48a3 3 0 0 1-3-3Z"/></clipPath><clipPath id="nt"><path d="M960-20Q800 250 742 650H1220V-20Z"/></clipPath></defs>
<rect width="1200" height="630" fill="#DCD3FF"/>${g(`<g fill="#8ED6F8">${P.ball}</g><path d="${P.land}" fill="#8CCB6B" stroke="#8CCB6B" stroke-width="1.6" stroke-linejoin="round"/>`)}
<g clip-path="url(#nt)"><rect width="1200" height="630" fill="#1D2A5E"/><g fill="#fff"><circle cx="1010" cy="42" r="4"/><circle cx="1172" cy="140" r="4"/><circle cx="1168" cy="560" r="4"/><circle cx="960" cy="120" r="3"/></g>${g(`<g fill="#2F4590">${P.ball}</g><path d="${P.land}" fill="#4F69BC" stroke="#4F69BC" stroke-width="1.6" stroke-linejoin="round"/>`)}<path d="M1128 30a34 34 0 1 0 28 50 30 30 0 0 1-28-50z" fill="#FFE27A"/></g>${g(kr)}
<g fill="none" stroke-linecap="round" stroke-dasharray=".1 27"><path id="r" d="M${kx - 14} ${ky + 22}C${kx - 120} ${ky + 120} ${ex + 20} ${ey + 250} ${ex} ${ey}" stroke="#fff" stroke-width="19"/><path d="M${kx - 14} ${ky + 22}C${kx - 120} ${ky + 120} ${ex + 20} ${ey + 250} ${ex} ${ey}" stroke="#8263E9" stroke-width="12"/></g>
${tower}${tail(...A, ex - 58, ey + 6)}${tail(...B, ex, ey)}${face(...A, .88, '#FF8A75', P.a)}${face(...B, .88, '#8263E9', P.b)}${home}${say(A[0] - 4, 62, '맑아!')}${say(B[0] + 4, 48, '봐 봐!')}${say(HX - 12, 172, '거긴 어때?', 102)}
${T(186, 50, 900, '#8263E9', 'MPD', 12)}${T(312, 128, 900, '#211B3A', 'World', 20)}${T(434, 128, 900, '#211B3A', 'Live', 20)}${T(508, 40, 700, '#211B3A', '세계의 지금을 봐요', 14)}</svg>`;
const { chromium } = createRequire(R + '/tests/')('playwright'), b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<!doctype html><meta charset=utf-8><style>*{margin:0}body{overflow:hidden}svg{display:block}</style>${svg}`); await p.screenshot({ path: process.argv[2] || R + '/loc/og.png' }); await b.close();
