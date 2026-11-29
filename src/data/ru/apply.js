/* Builds a Russian lesson from the Kyrgyz one plus an overlay: prose fields are replaced,
   `s` (Kyrgyz → Russian) is applied to code, outputs, steps and code-like quiz options. */
const PROSE = ['ch', 't', 'm', 'what', 'where', 'w'];
function swap(str, pairs) { if (typeof str !== 'string') return str; for (const [a, b] of pairs) str = str.split(a).join(b); return str; }
export function applyRu(L, o) {
  if (!o) return L;
  const pairs = Object.entries(o.s || {}).sort((a, b) => b[0].length - a[0].length), S = v => swap(v, pairs);
  const exs = (arr, ns) => (arr || []).map((e, i) => ({ ...e, c: S(e.c), h: S(e.h), s: S(e.s), html: S(e.html), after: S(e.after), css: S(e.css), n: (ns && ns[i]) ?? e.n,
    out: typeof e.out === 'string' ? S(e.out) : (e.out || []).map(x => ({ ...x, t: S(x.t) })),
    steps: e.steps && e.steps.map(st => ({ ...st, v: Object.fromEntries(Object.entries(st.v || {}).map(([k, v]) => [k, S(v)])) })) }));
  const R = { ...L };
  for (const k of PROSE) R[k] = o[k] ?? S(L[k]);
  R.ex = exs(L.ex, o.ex); R.vs = exs(L.vs, o.vs);
  R.q = (L.q || []).map((q, i) => { const t = (o.q && o.q[i]) || {}; return { ...q, q: t.q ?? q.q, c: S(q.c), o: t.o ?? (q.o || []).map(S), why: t.why ?? q.why }; });
  for (const k in o) if (!(k in R) && k !== 's') R[k] = o[k];
  return R;
}
