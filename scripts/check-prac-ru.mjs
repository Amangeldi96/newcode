/* Russian check: every JS practice task and CSS game level has no Kyrgyz text, and every function task's solution passes its own cases. */
const mem = { 'kodust4:lang': '"ru"' };
globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
globalThis.document = { documentElement: {} };
const g = await import(new URL('../src/data/gens.js', import.meta.url));
const KY = /[өүңӨҮҢ]/;
let ky = 0;
for (let i = 0; i < 250; i++) {
  const t = g.practiceTask(i), txt = [t.title, t.goal, t.hint, t.html || '', t.starter, t.sol].join(' | ');
  if (KY.test(txt)) { ky++; if (ky < 8) console.log('prac', i, txt.match(/[^|]*[өүңӨҮҢ][^|]*/)[0].slice(0, 140)); }
}
console.log('practice kyrgyz', ky);
let cky = 0; for (let i = 0; i < 250; i++) { const l = g.cssLevel(i); if (KY.test(l.html)) { cky++; if (cky < 5) console.log('css', i, l.html.slice(0, 100)); } }
console.log('css kyrgyz', cky);
let fails = 0, n = 0;
for (let i = 0; i < 250; i++) {
  const t = g.practiceTask(i); if (!/^function /.test(t.title)) continue; n++;
  const name = t.title.slice(9), fn = new Function(t.sol + '; return ' + name + ';')();
  const res = await t.check({ win: { [name]: fn }, ok: (ok, msg) => ({ ok, msg }) });
  const bad = res.filter(x => !x.ok); if (bad.length) { fails++; if (fails < 6) console.log('FAIL', i, name, bad.map(x => x.msg).join('; ').slice(0, 160)); }
}
console.log('function tasks', n, 'solution fails', fails);
