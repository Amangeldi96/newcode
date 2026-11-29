const mem = { 'kodust4:lang': '"ru"' };
globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
globalThis.document = { documentElement: {} };
const g = await import(new URL('../src/data/gens.js', import.meta.url));
const KY = /[өүңӨҮҢ]/;
for (const [name, f] of [['jsd', g.jsDrill], ['wd', g.webDrill]]) {
  let bad = 0, ky = 0;
  for (let i = 0; i < 250; i++) { const q = f(i); if (!q || q.a < 0 || q.a >= q.o.length) bad++; const t = [q.q, q.c || '', ...q.o, q.why].join(' '); if (KY.test(t)) { ky++; if (ky < 6) console.log(name, i, t.slice(0, 160)); } }
  console.log(name, 'bad', bad, 'kyrgyz', ky);
}
const { FMT_SRC } = await import(new URL('../src/lib/fmt.js', import.meta.url));
const fmt = new Function(FMT_SRC + '; return __fmt;')();
let mism = 0;
for (let i = 0; i < 250; i++) {
  const q = g.jsDrill(i); if (!q.c || /setTimeout|Promise|document/.test(q.c)) continue;
  const out = []; const con = { log: (...a) => out.push(a.map(x => fmt(x, true)).join(' ')) };
  try { new Function('console', q.c)(con); } catch (e) { out.push('ERR:' + e.name); }
  const ans = q.o[q.a], got = out.join(' ');
  const ok = ans === got || ans === out.join('') || (ans.startsWith('Ошибка') && got.includes('ERR:' + (ans.match(/\((\w+)\)/) || [])[1])) || /\(/.test(ans) && ans.includes('строк') || (/ERR:/.test(got) && /Ошибка/.test(ans));
  if (!ok) { mism++; if (mism < 10) console.log('MISMATCH', i, JSON.stringify(ans), '| got', JSON.stringify(got), '|', q.c.replace(/\n/g, ' ⏎ ').slice(0, 90)); }
}
console.log('jsd code mismatches', mism);
