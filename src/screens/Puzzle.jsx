import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLearn, TOPIC_SHORT } from '../data/learn.js';
import { useProgress, useBot, Guide, LevelGrid, MapHead, ResultModal } from '../components/ui.jsx';
import { hl, hlHtml, typeOf, fmtVal, TYPES } from '../lib/code.js';
import { sfx, confetti } from '../lib/sound.js';
import { store } from '../lib/store.js';
import { go } from '../App.jsx';

const SPEEDS = [900, 480, 160];
const wait = ms => new Promise(r => setTimeout(r, ms));
let uid = 0;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KW = new Set(['const', 'let', 'function', 'if', 'else', 'for', 'of', 'in', 'while', 'document', 'console', 'Math', 'e']);
const defsOf = c => { const m = c.match(/^(?:const|let)\s+(\w+)|^function\s+(\w+)|^for \((?:const|let) (\w+)/); return m ? [m[1] || m[2] || m[3]] : []; };

export function Speed({ speed, setSpeed }) {
  return <div className="speed" role="group" aria-label="Ылдамдык">{['Жай', 'Орто', 'Тез'].map((t, k) => <button key={k} aria-pressed={speed === k} onClick={() => { setSpeed(k); store.set('speed', k); }}>{t}</button>)}</div>;
}

function Level({ i }) {
  const lv = useMemo(() => getLearn(i), [i]), p = useProgress();
  const [slots, setSlots] = useState(() => lv.lines.map(() => null));
  const [pool, setPool] = useState(() => shuffle([...lv.lines.map(l => ({ id: ++uid, c: l.c, info: l.info })), ...lv.extra.map(l => ({ id: ++uid, c: l.c, bad: l }))]));
  const [solved, setSolved] = useState(false), [running, setRunning] = useState(false);
  const [exec, setExec] = useState(-1), [marks, setMarks] = useState({});
  const [cons, setCons] = useState([]), [vars, setVars] = useState({ v: {}, ch: [] });
  const [tab, setTab] = useState('res'), [speed, setSpeed] = useState(store.get('speed', 1));
  const [modal, setModal] = useState(null), [over, setOver] = useState(null);
  const [bot, say] = useBot(`${lv.goal} Бөлүктү бассаң, ал сары сапка түшөт. Сүйрөп каалаган сапка да койсоң болот.`);
  const stage = useRef(null), token = useRef(0), keyH = useRef(null), lineMap = useRef([]), st = useRef({}); st.current = { slots, pool, solved, running, speed };
  const counts = useRef({ mistakes: 0, hints: 0 });

  const stopLive = () => { if (keyH.current) { document.removeEventListener('keydown', keyH.current); keyH.current = null; } };
  useEffect(() => () => { stopLive(); token.current++; }, []);
  const S = useMemo(() => ({
    q: sel => stage.current.querySelector(sel),
    pop: el => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); },
    say: (t, m) => say(t, m),
    onKey: fn => { stopLive(); keyH.current = e => { if (e.isTrusted && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) e.preventDefault(); fn(e); }; document.addEventListener('keydown', keyH.current); },
    get speed() { return st.current.speed; },
  }), [say]);
  const resetStage = useCallback(() => {
    stopLive(); const el = stage.current; if (!el) return;
    el.innerHTML = (lv.stage || lv.html) + (lv.stageExtra || '');
    if (lv.setup) lv.setup(S);
    if (lv.pad) {
      const pad = document.createElement('div'); pad.className = 'pad';
      [['◀', 'ArrowLeft'], ['▶', 'ArrowRight']].forEach(([t, k]) => { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-label', k === 'ArrowLeft' ? 'Солго' : 'Оңго'); b.onclick = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: k })); pad.append(b); });
      el.append(pad);
    }
  }, [lv, S]);
  useEffect(() => { resetStage(); }, [resetStage]);
  const badge = (text, err) => { const b = document.createElement('span'); b.className = 'live-badge' + (err ? ' err' : ''); b.textContent = text; stage.current.append(b); };
  const setV = (v, reset) => setVars(o => { const nv = reset ? {} : { ...o.v }; const ch = Object.keys(v); ch.forEach(k => { if (v[k] === undefined) delete nv[k]; else nv[k] = v[k]; }); return { v: nv, ch: reset ? [] : ch }; });

  const R = useMemo(() => ({
    async play(gen, stopAt) {
      const my = ++token.current;
      for (const s of gen) {
        if (my !== token.current) return false;
        if (stopAt != null && s.l >= stopAt) break;
        if (s.l != null) setExec(lineMap.current[s.l] ?? s.l);
        if (s.v) setV(s.v); if (s.log != null) setCons(c => [...c, { t: s.log }]); if (s.fx) s.fx(); if (s.note) say(s.note, 'think');
        if (!s.quiet) sfx.step();
        await wait(s.ms ?? SPEEDS[st.current.speed]);
      }
      return my === token.current;
    },
    async flash(steps, ms) {
      const my = ++token.current;
      for (const s of steps) { if (s.v) setV(s.v); if (s.log != null) setCons(c => [...c, { t: s.log }]); }
      for (const s of steps) { if (my !== token.current) return; if (s.l != null) setExec(lineMap.current[s.l] ?? s.l); if (s.note) say(s.note, 'think'); await wait(ms ?? Math.min(SPEEDS[st.current.speed], 260)); }
      setTimeout(() => { if (my === token.current) setExec(-1); }, 400);
    },
  }), [say]);

  const wrongSlots = sl => { const bad = []; sl.forEach((b, k) => { const want = lv.lines[k]; if (b.c === want.c) return; if (want.g != null && !b.bad) { const idx = lv.lines.map((l, j) => l.g === want.g ? j : -1).filter(j => j >= 0); if (idx.map(j => sl[j] && sl[j].c).sort().join('\n') === idx.map(j => lv.lines[j].c).sort().join('\n')) return; } bad.push(k); }); return bad; };
  const errorFor = (sl, k) => {
    const b = sl[k]; if (b.bad) return b.bad;
    const t = b.c.trim();
    if (/^\}/.test(t)) return { err: "SyntaxError: Unexpected token '}'", why: 'Жабуучу кашаа туура эмес жерде. Кашаа ачылган блоктун аягында гана жабылат.' };
    const all = new Set(lv.lines.flatMap(l => defsOf(l.c))), before = new Set(sl.slice(0, k).flatMap(s => s ? defsOf(s.c) : [])), mine = new Set(defsOf(t));
    const ids = (t.replace(/'[^']*'/g, '').match(/(?<![.\w])[A-Za-z_]\w*/g) || []).filter(w => !KW.has(w) && !mine.has(w));
    const miss = ids.find(w => all.has(w) && !before.has(w));
    if (miss) return { err: `ReferenceError: ${miss} is not defined`, why: `Бул сап ${miss} колдонот, бирок ${miss} али түзүлө элек. Аны түзгөн сап мурун турушу керек.` };
    return { warn: 'Программа күтүлгөндөй иштеген жок', why: `Бул сап программада бар, бирок орду башка. ${lv.hint}` };
  };

  const place = (src, k) => {
    if (st.current.solved || st.current.running) return;
    const { slots: sl, pool: pl } = st.current;
    if (src.from === 'pool') {
      const idx = pl.findIndex(b => b.id === src.id); if (idx < 0) return;
      const b = pl[idx], npl = pl.filter(x => x.id !== src.id), nsl = sl.slice();
      if (nsl[k]) npl.push(nsl[k]); nsl[k] = b; setPool(npl); setSlots(nsl); sfx.place();
      if (b.bad) say('Хм... Бул бөлүк туурабы? Иштетсек билебиз.', 'think', b.c); else say(b.info, 'idle', b.c);
    } else { if (src.i === k) return; const nsl = sl.slice(); [nsl[src.i], nsl[k]] = [nsl[k], nsl[src.i]]; setSlots(nsl); sfx.place(); }
    setMarks({});
  };
  const takeBack = k => { const { slots: sl, pool: pl } = st.current; if (!sl[k] || st.current.solved || st.current.running) return; const nsl = sl.slice(); const b = nsl[k]; nsl[k] = null; setSlots(nsl); setPool([...pl, b]); sfx.back(); setMarks({}); };
  const tap = src => { if (src.from === 'pool') { const k = st.current.slots.indexOf(null); if (k >= 0) place(src, k); else say('Бардык саптар толду. Бир сапты алып салып, ордуна кой.', 'think'); } else takeBack(src.i); };
  const drag = src => e => {
    if (st.current.solved || st.current.running || e.button > 0) return;
    e.preventDefault();
    const el = e.currentTarget, sx = e.clientX, sy = e.clientY; let ghost = null, ov = null;
    const move = ev => {
      if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 7) { ghost = el.cloneNode(true); ghost.classList.add('ghost', 'chip'); document.body.append(ghost); el.classList.add('dragging'); }
      if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; const t = document.elementFromPoint(ev.clientX, ev.clientY); const s = t?.closest('[data-slot]'); ov = s ? +s.dataset.slot : t?.closest('.tray-card') ? 'tray' : null; setOver(ov); }
    };
    const up = ev => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      if (!ghost) { if (ev.type === 'pointerup') tap(src); return; }
      ghost.remove(); el.classList.remove('dragging'); setOver(null);
      if (ev.type !== 'pointerup' || ov == null) return;
      if (ov === 'tray') { if (src.from === 'slot') takeBack(src.i); } else place(src, ov);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };

  const run = async () => {
    const { slots: sl } = st.current;
    if (st.current.running) return;
    if (sl.includes(null)) { say(`Дагы ${sl.filter(s => !s).length} бош сап калды. Баарын толтур.`, 'think'); sfx.err(); return; }
    setRunning(true); setMarks({}); setTab('res'); resetStage(); setCons([]); setV({}, true);
    const used = new Set(); lineMap.current = lv.lines.map(l => { const k = sl.findIndex((s, j) => s.c === l.c && !used.has(j)); used.add(k); return k; });
    const wrong = st.current.solved ? [] : wrongSlots(sl);
    if (wrong.length) {
      const fw = wrong[0]; lineMap.current = lv.lines.map((_, j) => j);
      say('Иштетип жатам... Ар бир сапты кара!', 'think');
      await R.play(lv.trace(S), fw); token.current++; setExec(-1);
      const e = errorFor(sl, fw);
      setCons(c => [...c, ...(e.out ? [{ t: e.out }] : []), e.err ? { k: 'e', t: `${e.err}\n    at script.js:${fw + 1}` } : { k: 'w', t: e.warn || 'Натыйжа күтүлгөндөй эмес' }]);
      badge(e.err ? 'ката' : 'туура эмес', true);
      counts.current.mistakes++; sfx.err(); setRunning(false);
      setMarks(Object.fromEntries(wrong.map(k => [k, 'err'])));
      say(`${fw + 1}-сапта көйгөй бар. ${e.why}`, 'sad', sl[fw].c);
      return;
    }
    say('Иштетип жатам... Сары жебе азыр иштеп жаткан сапты көрсөтөт.', 'think');
    const done = await R.play(lv.trace(S)); setExec(-1);
    if (!done) { setRunning(false); return; }
    badge('иштеп жатат');
    if (lv.live) lv.live(S, R);
    const first = !st.current.solved; setSolved(true); setRunning(false);
    setMarks(Object.fromEntries(sl.map((_, k) => [k, 'ok'])));
    say(lv.after || 'Сонун! Программа катасыз иштеди.', 'happy');
    if (first) {
      const got = Math.max(1, 3 - counts.current.mistakes - counts.current.hints);
      p.give('learn', i, got); sfx.win(); confetti();
      setTimeout(() => setModal({ stars: got, title: got === 3 ? 'Мыкты! Бир да катасыз!' : got === 2 ? 'Жакшы иштедиң!' : 'Код иштеди!', text: got === 3 ? 'Бардык саптарды биринчи аракетте туура тиздиң.' : `Ката: ${counts.current.mistakes}, кеңеш: ${counts.current.hints}. 3 жылдыз үчүн кайра өтүп көр.`, learned: lv.learned, onNext: () => go(`puzzle/${Math.min(249, i + 1)}`), onReplay: () => location.reload(), onMap: () => go('puzzle'), nextLabel: `${i + 2}-деңгээл →` }), lv.live ? 1500 : 700);
    }
  };
  const hint = () => {
    const { slots: sl, pool: pl } = st.current; if (st.current.solved || st.current.running) return;
    const full = !sl.includes(null), wrong = full ? wrongSlots(sl) : [];
    let k = -1;
    for (let j = 0; j < sl.length; j++) { const b = sl[j]; if (!b || b.bad || (full && wrong.includes(j)) || (!full && b.c !== lv.lines[j].c && lv.lines[j].g == null)) { k = j; break; } }
    if (k < 0) { say('Баары туура окшойт. ▶ Иштет!', 'happy'); return; }
    counts.current.hints++;
    const nsl = sl.slice(); let npl = pl.slice();
    if (nsl[k]) { npl.push(nsl[k]); nsl[k] = null; }
    let idx = npl.findIndex(b => b.c === lv.lines[k].c);
    if (idx < 0) { const j = nsl.findIndex((b, x) => b && b.c === lv.lines[k].c && x !== k); npl.push(nsl[j]); nsl[j] = null; idx = npl.length - 1; }
    nsl[k] = npl[idx]; npl = npl.filter((_, x) => x !== idx);
    setSlots(nsl); setPool(npl); sfx.place(); setMarks({});
    say(`Кеңеш: ${k + 1}-сапка ушул келет. ${nsl[k].info} (Бир жылдыз кемийт.)`, 'idle', nsl[k].c);
  };
  const clear = () => { if (solved || running) return; setPool([...pool, ...slots.filter(Boolean)]); setSlots(slots.map(() => null)); sfx.back(); setMarks({}); say('Тазаланды. Башынан баштайбыз!', 'idle'); };
  const nextIdx = slots.indexOf(null);

  return (
    <div className="learn">
      <div className="col colA">
        <Guide bot={bot} />
        <div className="sticker task">
          <div className="eyebrow">{i + 1}-деңгээл · {TOPIC_SHORT[lv.topic]} · {lv.cyc + 1}-айлампа</div>
          <h2>{lv.title}</h2><p className="goal">{lv.goal}</p>
          {lv.expect && <div className="expect"><b>Консолго чыгышы керек</b>{lv.expect.map((x, k) => <div key={k}>{x}</div>)}</div>}
          <details className="lesson" open={lv.cyc === 0}><summary>Сабак: бул эмне?</summary><p dangerouslySetInnerHTML={{ __html: lv.concept }} /></details>
        </div>
        <div className="sticker browser">
          <div className="bbar"><i style={{ background: '#ff5468' }} /><i style={{ background: '#ffc93c' }} /><i style={{ background: '#22c993' }} /><div className="addr">kod-ustakana/{i + 1}/index.html</div>
            <button className="tab" aria-selected={tab === 'res'} onClick={() => setTab('res')}>Натыйжа</button><button className="tab" aria-selected={tab === 'html'} onClick={() => setTab('html')}>HTML</button></div>
          <div className="stage" ref={stage} hidden={tab !== 'res'} />
          {tab === 'html' && <pre className="htmlview" dangerouslySetInnerHTML={{ __html: hlHtml(lv.html) }} />}
        </div>
      </div>
      <div className="col colB">
        <div className="editor">
          <div className="ed-head"><span><b>script.js</b></span><span>{slots.filter(Boolean).length} / {slots.length} сап</span></div>
          <div className="lines">{slots.map((b, k) => (
            <div key={k} data-slot={k} className={'slot' + (k === nextIdx && !solved ? ' next' : '') + (exec === k ? ' exec' : '') + (marks[k] ? ' ' + marks[k] : '') + (over === k ? ' over' : '')}>
              <span className="gut"><span className="arr" /><span>{k + 1}</span></span>
              <span className="body" style={{ paddingLeft: (lv.lines[k].i || 0) * 2 + 'ch' }}>{b ? <span className="piece" tabIndex={0} role="button" onPointerDown={drag({ from: 'slot', i: k })} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); takeBack(k); } }} dangerouslySetInnerHTML={{ __html: hl(b.c) }} /> : <span className="ph" />}</span>
            </div>))}</div>
        </div>
        <div className="actions">
          <button className="btn mint run" disabled={running} onClick={run}>{solved ? '↻ Кайра иштет' : '▶ Иштет'}</button>
          <button className="btn sun" disabled={solved || running} onClick={hint}>Кеңеш</button>
          <button className="btn" disabled={solved || running} onClick={clear}>Тазала</button>
          <Speed speed={speed} setSpeed={setSpeed} />
        </div>
      </div>
      <div className="col colC">
        <div className={'sticker tray-card' + (over === 'tray' ? ' over' : '')}>
          <div className="tray-head"><h3>Код бөлүктөрү</h3><span>Бас же сүйрөп кой. Айрымдары тузак!</span></div>
          <div className="tray">{!pool.length && <span className="muted">Бардык бөлүктөр колдонулду.</span>}{pool.map(b => <button key={b.id} className="chip" style={{ '--c': typeOf(b.c).c }} title={typeOf(b.c).label} disabled={solved || running} onPointerDown={drag({ from: 'pool', id: b.id })} onClick={e => { if (e.detail === 0) tap({ from: 'pool', id: b.id }); }} dangerouslySetInnerHTML={{ __html: hl(b.c) }} />)}</div>
          <div className="keys">{TYPES.map(t => <span key={t.label}><i style={{ background: t.c }} />{t.label}</span>)}</div>
        </div>
        <div className="sticker panel"><h4>Консоль <small>console.log</small></h4><div className="console">{!cons.length ? <div className="empty">Азырынча бош.</div> : cons.map((c, k) => <div key={k} className={c.k || ''}>{c.t}</div>)}</div></div>
        <div className="sticker panel"><h4>Өзгөрмөлөр <small>эс тутум</small></h4><div className="vars">{!Object.keys(vars.v).length ? <div className="empty">Кутучалар код иштегенде пайда болот.</div> : <table><tbody>{Object.entries(vars.v).map(([k, v]) => <tr key={k + JSON.stringify(v)} className={vars.ch.includes(k) ? 'ch' : ''}><td>{k}</td><td dangerouslySetInnerHTML={{ __html: fmtVal(v) }} /></tr>)}</tbody></table>}</div></div>
      </div>
      <ResultModal data={modal} onClose={() => setModal(null)} />
    </div>
  );
}
export default function Puzzle({ level }) {
  const p = useProgress();
  if (level != null) return <Level i={level} key={level} />;
  return <div className="mapwrap"><MapHead title="Код тизүү" sub="250 уникалдуу деңгээл: аралаш код бөлүктөрүн туура иретке тиз. Программа саптан сапка кантип иштээрин, өзгөрмөлөрдү жана Консолду көрөсүң." stars={p.stars.learn} onGo={i => go(`puzzle/${i}`)} /><LevelGrid stars={p.stars.learn} label={i => TOPIC_SHORT[i % 12]} onOpen={i => go(`puzzle/${i}`)} /></div>;
}
