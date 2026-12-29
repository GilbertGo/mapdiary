// 카톡 카드·링크 미리보기 그림(loc/og.png, 1200×630). 앱 첫 화면 그림(index.html usArt)의 지구와 CCTV 화면을 그대로 가져다 가로로 놓음
// 쓰기: node tools/og/loc-og.mjs  → loc/og.png 를 새로 만듦. 그림이 바뀌면 loc.html 과 index.html usKakao 의 og.png?v= 숫자도 올릴 것(카톡이 예전 그림을 기억함)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), src = fs.readFileSync(R + '/index.html', 'utf8');
const i = src.indexOf('function usArt(big)'), fn = src.slice(i, src.indexOf('\n// 홈 화면', i));
const P = new Function(fn.replace(/\n\s*if \(big === 2\) return[\s\S]*$/, '\n  return { globe, lvs, lvc, cctv }; }') + '\nreturn usArt(true);')();
const T = (y, s, w, c, t) => `<text x="56" y="${y}" font-size="${s}" font-weight="${w}" fill="${c}">${t}</text>`;
const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" font-family="Noto Sans CJK KR"><defs>${P.lvc}</defs><rect width="1200" height="630" fill="#DCD3FF"/>${P.globe(832, 330, 1.95)}${P.lvs([[655, 196, 2.02], [1000, 196, 2.02], [655, 446, 2.02], [1000, 446, 2.02]])}
${T(150, 50, 900, '#8263E9', 'MPD')}${T(254, 104, 900, '#211B3A', 'World')}${T(358, 104, 900, '#211B3A', 'Live')}${T(462, 104, 900, '#211B3A', 'Camera')}${T(540, 40, 700, '#211B3A', '세계의 지금을 봐요')}</svg>`;
const { chromium } = createRequire(R + '/tests/')('playwright'), b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<!doctype html><meta charset=utf-8><style>*{margin:0}body{overflow:hidden}svg{display:block}</style>${svg}`); await p.screenshot({ path: process.argv[2] || R + '/loc/og.png' }); await b.close();
