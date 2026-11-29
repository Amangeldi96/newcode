/* Runs every Russian course example and checks that the shown output matches what the code really prints. */
import { readFileSync } from 'fs';
import { courseRu } from '../src/data/ru/index.js';
import { FMT_SRC } from '../src/lib/fmt.js';
const KY = JSON.parse(readFileSync(new URL('../src/data/course.json', import.meta.url)));
const RU = courseRu(KY);
const fmt = new Function(FMT_SRC + '; return __fmt;')();
let bad = 0, n = 0;
RU.forEach((L, i) => {
  for (const ex of [...L.ex, ...L.vs]) {
    if (ex.html || ex.noRun || ex.rand || typeof ex.out === 'string' || /setTimeout|setInterval|localStorage|async|document|window/.test(ex.c)) continue;
    const out = [];
    const con = { log: (...a) => out.push(a.map(x => fmt(x, true)).join(' ')), error: (...a) => out.push(a.map(x => fmt(x, true)).join(' ')), warn: (...a) => out.push(a.map(x => fmt(x, true)).join(' ')) };
    try { new Function('console', ex.c)(con); } catch (e) { out.push(e.name + ': ' + e.message); }
    const want = (ex.out || []).map(o => o.t); n++;
    if (JSON.stringify(out) !== JSON.stringify(want)) { bad++; console.log(`#${i} ${L.t}\n  code: ${ex.c.replace(/\n/g, ' ⏎ ').slice(0, 140)}\n  got:  ${JSON.stringify(out)}\n  want: ${JSON.stringify(want)}`); }
  }
});
console.log(`${n} examples, ${bad} mismatches`);
