import { useEffect, useMemo, useRef, useState } from 'react';
import COURSE from '../data/course.json';
import { useProgress, useBot, Guide, CodeBlock, Shadow } from '../components/ui.jsx';
import { breakdown } from '../lib/code.js';
import { sfx, confetti } from '../lib/sound.js';
import { FMT_SRC } from '../lib/fmt.js';
import { go } from '../App.jsx';

const chapters = () => { const m = new Map(); COURSE.forEach((L, i) => { if (!m.has(L.ch)) m.set(L.ch, []); m.get(L.ch).push(i); }); return [...m]; };
export function ChapterMap({ list, done, prefix, title, sub, drill, hero }) {
  const first = Math.max(0, list.findIndex((_, i) => !done[i]));
  const n = Object.keys(done).length;
  const ch = useMemo(() => { const m = new Map(); list.forEach((L, i) => { if (!m.has(L.ch)) m.set(L.ch, []); m.get(L.ch).push(i); }); return [...m]; }, [list]);
  return (
    <div className="cmap">
      <div className={'sticker chero ' + hero}>
        <div>
          <h2>{title}</h2><p>{sub}</p>
          <div className="cprog"><div className="cbar"><i style={{ width: n / list.length * 100 + '%' }} /></div><span>{n} / {list.length} сабак</span></div>
          <div className="row2"><button className="btn grape" onClick={() => go(`${prefix}/${first}`)}>{n ? `Улантуу: ${first + 1}-сабак →` : 'Биринчи сабактан башта →'}</button><button className="btn sun" onClick={() => go(drill)}>Машыгуу: 250 суроо</button></div>
        </div>
        <Guide bot={{ text: 'Чет тилин үйрөнгөндөй эле: адегенде сөздөрдү, анан аларды сүйлөмгө кантип кошууну үйрөнөбүз!', mood: 'happy', n: 0 }} />
      </div>
      <div className="cchaps">{ch.map(([name, ids], ci) => { const dn = ids.filter(i => done[i]).length; return (
        <div className="sticker cchap" key={name}>
          <header><div><div className="num">{ci + 1}-бөлүм</div><h3>{name}</h3></div><span className={'cnt' + (dn === ids.length ? ' all' : '')}>{dn}/{ids.length}</span></header>
          {ids.map(i => <button key={i} className={'crow' + (done[i] ? ' done' : '') + (i === first && !done[i] ? ' next' : '')} onClick={() => go(`${prefix}/${i}`)}><span className="ck">{done[i] ? '✓' : i + 1}</span><span className="tt"><b>{list[i].t}</b><code>{list[i].w}</code></span></button>)}
        </div>); })}</div>
    </div>
  );
}
function Out({ ex }) {
  return (
    <>
      <div className="cons">{typeof ex.out === 'string' ? <div className="w">{ex.out}</div> : !ex.out || !ex.out.length ? <div className="empty">(Консолго эч нерсе чыккан жок)</div> : ex.out.map((o, i) => <div key={i} className={o.k || ''}>{o.t}</div>)}</div>
      {ex.rand && <div className="rnote">Кокус сан: ар иштеткенде башка чыгат.</div>}
      {ex.after != null && <div className="pvs"><div><span>Мурун</span><Shadow className="pv" html={ex.html} /></div><div><span>Кийин</span><Shadow className="pv" html={ex.after} /></div></div>}
    </>
  );
}
function Breakdown({ src, steps }) {
  const rows = useMemo(() => breakdown(src, steps), [src, steps]);
  return <div className="bd">{rows.map((r, i) => (
    <div className="bdl" key={i}>
      <pre className="code one">{r.line}</pre>
      {r.meaning && <p className="bdm"><b>Бул сап эмне кылат:</b> {r.meaning}</p>}
      {r.state && <p className="bdv">Бул саптан кийин кутучаларда: {Object.entries(r.state).map(([k, v]) => <code key={k}>{k} = {v}</code>)}</p>}
      {r.items.length ? <ul>{r.items.map((it, j) => <li key={j}><code>{it.tok}</code><span>{it.text}</span></li>)}</ul> : !r.meaning && <p className="bdn">Бул саптагы белгилер жогоруда түшүндүрүлдү.</p>}
    </div>))}</div>;
}
function Example({ ex, say }) {
  const [run, setRun] = useState(false), [bd, setBd] = useState(false), [n, setN] = useState(0);
  return (
    <div className="exc sticker">
      <CodeBlock src={ex.c} onExplain={(t, tok) => say(t, 'idle', tok)} />
      <div className="exfoot">
        <button className="btn small mint" onClick={() => { setRun(true); setN(n + 1); sfx.tick(); }}>{run ? '↻ Кайра' : '▶ Иштет'}</button>
        <button className="btn small" onClick={() => setBd(!bd)}>{bd ? 'Түшүндүрмөнү жашыр' : 'Ар бир бөлүгүн түшүндүр'}</button>
        <span>{ex.n}</span>
      </div>
      {bd && <div className="bdwrap"><Breakdown src={ex.c} steps={ex.steps} /></div>}
      {run && <div className="exout" key={n}><Out ex={ex} /></div>}
    </div>
  );
}
export function Quiz({ qs, onDone, say, codeFor }) {
  const [st, setSt] = useState(() => qs.map(() => ({ wrong: [], right: false })));
  return qs.map((q, j) => (
    <div className="quiz" key={j}>
      <p className="qq">{j + 1}. {q.q}</p>
      {q.c && codeFor(q.c)}
      <div className="opts">{q.o.map((o, k) => <button key={k} className={'opt' + (st[j].right && k === q.a ? ' right' : '') + (st[j].wrong.includes(k) ? ' wrong' : '')} disabled={st[j].right || st[j].wrong.includes(k)} onClick={() => {
        const ns = st.map((x, i) => i !== j ? x : k === q.a ? { ...x, right: true } : { ...x, wrong: [...x.wrong, k] });
        setSt(ns);
        if (k === q.a) { sfx.coin(); if (ns.every(x => x.right)) onDone(); } else { sfx.err(); say('Эч нерсе эмес! Мисалдарды дагы бир кара да, кайра тандап көр.', 'sad'); }
      }}>{o}</button>)}</div>
      {(st[j].right || st[j].wrong.length > 0) && <p className="why">{st[j].right ? 'Туура! ' + q.why : 'Туура эмес, дагы аракет кыл.'}</p>}
    </div>));
}
const SBX = `self.onmessage = e => { const out = []; ${FMT_SRC}
  const con = { log: (...a) => out.push({ k: '', t: a.map(x => __fmt(x, true)).join(' ') }), error: (...a) => out.push({ k: 'e', t: a.map(x => __fmt(x, true)).join(' ') }), warn: (...a) => out.push({ k: 'w', t: a.map(x => __fmt(x, true)).join(' ') }) };
  try { (new Function('console', e.data))(con); } catch (err) { if (err && err.name === 'EvalError') { postMessage({ blocked: true }); return; } out.push({ k: 'e', t: err.name + ': ' + err.message }); }
  setTimeout(() => postMessage({ out }), 700); };`;
let sbxUrl = null;
function runSandbox(code) {
  return new Promise(res => {
    let w;
    try { sbxUrl = sbxUrl || URL.createObjectURL(new Blob([SBX], { type: 'text/javascript' })); w = new Worker(sbxUrl); } catch { res({ blocked: true }); return; }
    const t = setTimeout(() => { w.terminate(); res({ out: [], timeout: true }); }, 2500);
    w.onmessage = e => { clearTimeout(t); w.terminate(); res(e.data); };
    w.onerror = e => { e.preventDefault(); clearTimeout(t); w.terminate(); res({ out: [{ k: 'e', t: e.message || 'Ката' }] }); };
    w.postMessage(code);
  });
}
function Sandbox({ initial }) {
  const [code, setCode] = useState(initial), [res, setRes] = useState(null);
  return (
    <section className="sticker lsec">
      <h3>Өзүң жазып көр</h3><p className="sub">Кодду өзгөртүп, ▶ бас. Бул жерде Консоль гана иштейт (барак элементтери жок).</p>
      <textarea className="sbx" spellCheck="false" value={code} onChange={e => setCode(e.target.value)} onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); const t = e.target, s = t.selectionStart; setCode(code.slice(0, s) + '  ' + code.slice(t.selectionEnd)); requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2; }); } }} aria-label="Өз кодуң" />
      <div className="exfoot"><button className="btn small mint" onClick={async () => { setRes({ wait: true }); setRes(await runSandbox(code)); }}>▶ Иштет</button><button className="btn small" onClick={() => { setCode(initial); setRes(null); }}>Баштапкы код</button></div>
      {res && (res.wait ? <div className="cons"><div className="empty">Иштеп жатат...</div></div> : res.blocked ? <div className="cons"><div className="w">Бул баракта браузер жазылган кодду түз иштетүүгө уруксат бербейт. Мисалдардагы ▶ баскычтары иштейт.</div></div> : <><Out ex={{ out: res.out }} />{res.timeout && <div className="rnote">Код 2 секунддан ашык иштеди, ошондуктан токтотулду. Чексиз цикл жокпу?</div>}</>)}
    </section>
  );
}
function Lesson({ i }) {
  const L = COURSE[i], p = useProgress();
  const [bot, say] = useBot('Адегенде түшүндүрмөнү оку. Коддун каалаган бөлүгүнө бас: мисалы \' ; же console. Мен ал эмне экенин айтып берем. ▶ натыйжаны көрсөтөт, акырында тест бар!');
  const chIdx = chapters().findIndex(([n]) => n === L.ch);
  const first = useRef(!p.done.js[i]);
  return (
    <div className="lview">
      <div className="lhead sticker"><div className="eyebrow">{chIdx + 1}-бөлүм · {L.ch} · {i + 1}/{COURSE.length}-сабак</div><h2>{L.t}</h2>
        <div className="word"><code>{L.w}</code><span>деген</span><b>{L.m}</b><span>дегенди билдирет</span></div></div>
      <Guide bot={bot} sticky />
      <section className="sticker lsec"><h3>Бул эмне?</h3><p dangerouslySetInnerHTML={{ __html: L.what }} /><h3>Кайда колдонулат?</h3><p dangerouslySetInnerHTML={{ __html: L.where }} /></section>
      <section className="lsec plain"><h3>Мисалдар</h3><div className="exgrid">{L.ex.map((ex, j) => <Example key={j} ex={ex} say={say} />)}</div></section>
      <section className="lsec plain"><h3>Бул жерге колдонсоң эмне болот?</h3><p className="sub">Туура колдонуу менен катаны салыштыр.</p>
        <div className="vsgrid">{L.vs.map((ex, j) => <div key={j} className={'vsc sticker ' + (ex.ok ? 'good' : 'bad')}><div className="tag">{ex.ok ? '✓ Туура' : '✗ Ката'}</div><CodeBlock src={ex.c} onExplain={(t, tok) => say(t, 'idle', tok)} /><Out ex={ex} /><p>{ex.n}</p></div>)}</div></section>
      <section className="sticker lsec"><h3>Текшерүү</h3><Quiz qs={L.q} say={say} codeFor={c => <CodeBlock src={c} onExplain={(t, tok) => say(t, 'idle', tok)} />} onDone={() => { p.markDone('js', i); if (first.current) { confetti(); sfx.win(); first.current = false; } say('Азамат! Сабак бүттү. Кийинки сабакка өтсөң болот.', 'happy'); }} /></section>
      <Sandbox initial={(L.ex.find(e => !e.html && !e.noRun) || { c: "console.log('Салам!');" }).c} />
      <div className="lnav"><button className="btn" disabled={i === 0} onClick={() => go(`js/${i - 1}`)}>← Мурунку</button><button className="btn" onClick={() => go('js')}>Бардык сабактар</button><button className="btn grape" onClick={() => go(i === COURSE.length - 1 ? 'js' : `js/${i + 1}`)}>{i === COURSE.length - 1 ? 'Бүттү' : 'Кийинки сабак →'}</button></div>
    </div>
  );
}
export default function Course({ lesson }) {
  const p = useProgress();
  if (lesson != null && COURSE[lesson]) return <Lesson i={lesson} key={lesson} />;
  return <ChapterMap list={COURSE} done={p.done.js} prefix="js" drill="drill/jsd" hero="" title={<>JavaScript <span>нөлдөн</span></>} sub="Ар бир сабакта бир жаңы сөз же буйрук: анын мааниси, кайда колдонулары, туура жана ката мисалдар, өзгөрмөлөрдүн ар бир саптагы мааниси жана тест." />;
}
