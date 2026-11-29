/* Russian check for the code puzzle: lists Kyrgyz text left in each of the 12 templates and runs the traces. */
const mem = { 'kodust4:lang': '"ru"' };
globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
globalThis.document = { documentElement: {} };
const { getLearn } = await import(new URL('../src/data/learn.js', import.meta.url));
const KY = /[өүңӨҮҢ]|(^|[^а-яё])(жана|менен|деген|болсо|кийин|анан|бул|Бул|бар|жок|сап|Ката|ката)([^а-яё]|$)/;
const left = {};
for (let k = 0; k < 250; k++) {
  const L = getLearn(k), t = L.topic;
  const parts = [['title', L.title], ['goal', L.goal], ['concept', L.concept], ['html', L.html], ['stage', L.stage], ['hint', L.hint], ['after', L.after], ...(L.expect || []).map(x => ['expect', x]), ...(L.learned || []).map(x => ['learned', x]),
    ...L.lines.flatMap(l => [['line.c', l.c], ['line.info', l.info]]), ...L.extra.flatMap(e => [['extra.c', e.c], ['extra.why', e.why], ['extra.out', e.out], ['extra.err', e.err], ['extra.warn', e.warn]])];
  try { const S = { q: () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, append() {}, querySelector: () => null }), pop() {}, qa: () => [], el: () => ({}), wait: () => 0 }; for (const st of L.trace(S)) { parts.push(['trace.note', st.note], ['trace.log', st.log]); } } catch (e) { /* traces that need a real page */ }
  for (const [f, v] of parts) if (typeof v === 'string' && KY.test(v)) { (left[t] = left[t] || new Map()).set(f + ': ' + v.slice(0, 110), 1); }
}
for (const t of Object.keys(left).sort((a, b) => a - b)) { console.log('== template', t, left[t].size); [...left[t].keys()].slice(0, +process.env.N || 6).forEach(x => console.log('  ', x)); }
console.log('templates with Kyrgyz left:', Object.keys(left).length);
