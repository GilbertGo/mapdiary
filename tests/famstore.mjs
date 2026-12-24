// 앨범 시험용 가짜 Firestore(메모리): 문서 읽기·목록·조건 찾기·세기·commit만. ctx.route로 끼워 써요
export function famStore() {
  const D = new Map(), P = 'projects/map-photo-diary/databases/(default)/documents/', LOG = [], ST = { down: false, slow: 0 };
  const val = v => !v ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? +v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, val(x)])) : null;
  const doc = (k, sel) => { const f = D.get(k); return { name: P + k, fields: sel ? Object.fromEntries(sel.filter(s => f[s]).map(s => [s, f[s]])) : f }; };
  const at = (f, path) => path.split('.').reduce((o, k) => o == null ? null : o[k], Object.fromEntries(Object.entries(f).map(([k, v]) => [k, val(v)])));
  const kids = col => [...D.keys()].filter(k => k.startsWith(col + '/') && !k.slice(col.length + 1).includes('/'));
  const js = (r, o, status = 200) => r.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(o) });
  async function route(r) {
    const q = r.request(), u = new URL(q.url()); if (q.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (ST.down) return r.abort(); if (ST.slow) await new Promise(s => setTimeout(s, ST.slow));
    let p = decodeURIComponent(u.pathname).split('/documents')[1].replace(/^\//, ''); const body = q.postData() ? JSON.parse(q.postData()) : null; LOG.push(q.method() + ' ' + p);
    { const a = /^albums\/([a-z0-9]+)/.exec(p), me = (q.headers().authorization || '').slice(7); if (a && D.has('albums/' + a[1]) && !D.has(`albums/${a[1]}/m/${me}`)) return js(r, { error: {} }, 403); }   // 멤버만(토큰 = 계정 번호)
    if (p === ':commit') {
      for (const w of body.writes) if (w.currentDocument && w.currentDocument.exists === false && D.has(w.update.name.slice(P.length))) return js(r, { error: {} }, 409);
      for (const w of body.writes) { if (w.delete) { D.delete(w.delete.slice(P.length)); continue; } const k = w.update.name.slice(P.length), f = w.update.fields || {};
        if (!w.updateMask) D.set(k, f); else { const o = Object.assign({}, D.get(k)); for (const m of w.updateMask.fieldPaths) { const s = m.split('.').map(x => x.replace(/`/g, '')); if (s.length === 1) { if (f[s[0]]) o[s[0]] = f[s[0]]; else delete o[s[0]]; } else { const mp = Object.assign({}, (o[s[0]] && o[s[0]].mapValue.fields) || {}), nv = f[s[0]] && f[s[0]].mapValue.fields[s[1]]; if (nv) mp[s[1]] = nv; else delete mp[s[1]]; o[s[0]] = { mapValue: { fields: mp } }; } }
          for (const t of w.updateTransforms || []) o[t.fieldPath] = { integerValue: String((val(o[t.fieldPath]) || 0) + +t.increment.integerValue) }; D.set(k, o); } }
      return js(r, {}); }
    const m = /^(.*):(runQuery|runAggregationQuery)$/.exec(p);
    if (m) { const Q = m[2] === 'runQuery' ? body.structuredQuery : body.structuredAggregationQuery.structuredQuery, col = m[1] + '/' + Q.from[0].collectionId, w = Q.where && Q.where.fieldFilter;
      const L = kids(col).filter(k => { if (!w) return true; const a = at(D.get(k), w.field.fieldPath), b = val(w.value); return w.op === 'EQUAL' ? a === b : a != null && a > b; });
      return js(r, m[2] === 'runQuery' ? L.length ? L.map(k => ({ document: doc(k, Q.select && Q.select.fields.map(f => f.fieldPath)) })) : [{}] : [{ result: { aggregateFields: { n: { integerValue: String(L.length) } } } }]); }
    if (q.method() === 'DELETE') { D.delete(p); return js(r, {}); }
    if (q.method() === 'PATCH') { D.set(p, body.fields); return js(r, doc(p)); }
    if (p.split('/').length % 2) return js(r, { documents: kids(p).map(k => doc(k)) });
    return D.has(p) ? js(r, doc(p)) : js(r, { error: {} }, 404);
  }
  return { D, LOG, ST, route, val, get: k => { const f = D.get(k); return f && Object.fromEntries(Object.entries(f).map(([a, b]) => [a, val(b)])); }, keys: pre => [...D.keys()].filter(k => k.startsWith(pre)) };
}
