// 처음 여는 데 쓰는 기능 뽑기: 여러 링크를 열고 눌러 보며 쓰인 기능 이름을 모음. 쓰기: node tools/web/list.mjs <만들 json>
import fs from 'node:fs'; import path from 'node:path'; import { parse } from 'acorn'; import { ROOT, HT, BASE, phone, tap, sleep, links, add, done } from './lab.mjs';
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), mi = src.lastIndexOf('<script type="module">') + 22, F = new Set(parse(src.slice(mi, src.lastIndexOf('</script>')), { ecmaVersion: 'latest', sourceType: 'module' }).body.filter(n => n.type === 'FunctionDeclaration').map(n => n.id.name)), U = new Set(['toast', 'failSheet', 'askText', 'showPhoto'].filter(x => F.has(x)));
try { const L = await links(src); HT.html = src;
  for (const [n, q] of Object.entries(L)) { const g = await phone(), a = U.size; await g.coverage.startJSCoverage({ resetOnNavigation: false }); await g.goto(BASE + q); await g.waitForFunction(() => window.__mdBoot && window.__mdBoot.done); await sleep(4000); for (let y = 0; y < 8; y++) { await g.mouse.wheel(0, 700); await sleep(200); }
    if (/^\?v=/.test(q)) for (const l of ['경로 보기', '사진', '경로', '사진 보기', '요약으로']) if (await tap(g, l)) await sleep(1500);
    if (n === '사흘' || n === '하루') { console.log('  보태기', await add(g)); await sleep(2500); }
    if (n === '포토북') for (const l of ['사진 크게 보기']) if (await tap(g, l)) await sleep(1500);
    for (const x of (await g.coverage.stopJSCoverage()).filter(x => x.url.startsWith(BASE))) for (const f of x.functions) if (F.has(f.functionName) && f.ranges[0].count > 0) U.add(f.functionName); console.log(n, '+' + (U.size - a), (await g.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 60), g.errs.join()); await g.context().close(); }
  if (U.size < 80) throw new Error('너무 적음 ' + U.size); fs.writeFileSync(process.argv[2], JSON.stringify([...U].sort(), null, 0)); console.log('쓰는 기능', U.size, '/', F.size); await done(0);
} catch (e) { console.log('실패', e); await done(1); }
