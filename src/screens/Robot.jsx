import { useEffect, useMemo, useRef, useState } from 'react';
import { ROBOT, RTYPE, RFROM, CONDS, FNAMES, RFAIL, makeRandomCols, rParse, rState, rH, rRun, rSim } from '../data/robot.js';
import { RCMD, COND_TIP, RINTRO, RTIPS } from '../data/robotText.js';
import { useProgress, useBot, Guide, LevelGrid, MapHead, ResultModal } from '../components/ui.jsx';
import { drawScene, drawBot } from '../lib/robotDraw.js';
import { hl } from '../lib/code.js';
import { sfx, confetti } from '../lib/sound.js';
import { store } from '../lib/store.js';
import { Speed } from './Puzzle.jsx';
import { go } from '../App.jsx';

const wait = ms => new Promise(r => setTimeout(r, ms));
const tween = (ms, fn) => new Promise(res => { const t0 = performance.now(); const f = now => { const p = Math.min(1, (now - t0) / ms); fn(p); if (p < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
const lineCode = l => RCMD[l.t].code(l);
const indentOf = prog => { let d = 0; return prog.map(l => { if (l.t === 'end' || l.t === 'else') d = Math.max(0, d - 1); const i = d; if (RCMD[l.t].block || l.t === 'else') d++; return i; }); };

function Level({ i }) {
  const L = useMemo(() => { const b = ROBOT[i]; return { ...b, cols: b.random ? makeRandomCols(b.random, b.seed) : b.cols }; }, [i]);
  const p = useProgress();
  const first = ROBOT.findIndex(x => x.type === L.type) === i;
  const goal = L.goal === 'gems' ? 'Бардык кристаллдарды чогултуп, марага жет.' : (L.mirror ? 'Роботту сол жактагы марага жеткир.' : 'Роботту марага жеткир.');
  const [bot, say] = useBot(first ? RINTRO[L.type] : `${goal}${L.maxLines ? ` Эң көп ${L.maxLines} сап.` : ''}${L.random ? ' Жол ар иштеткенде өзгөрөт!' : ''}`, first ? 'think' : 'idle');
  const [prog, setProg] = useState(() => store.get('rprog:' + i, []));
  const [sel, setSel] = useState(prog.length - 1), [running, setRunning] = useState(false);
  const [exec, setExec] = useState({ line: -1, info: null, err: false }), [hud, setHud] = useState(''), [modal, setModal] = useState(null);
  const [speed, setSpeed] = useState(store.get('speed', 1));
  const cv = useRef(null), G = useRef(null), mood = useRef('idle'), meta = useRef({ fails: 0, hint: 0, sol: false, runSeed: 0, token: 0 });
  mood.current = bot.mood;
  const reset = () => { const s = rState(L); G.current = { s, v: { x: L.start, y: rH(s, L.start), fall: 0, squash: 0, gone: false, shake: 0, dir: L.dir, lever: 0, bridge: 0 }, fx: [] }; updHud(); };
  const updHud = () => { const s = G.current.s, parts = []; if (s.gemTotal) parts.push(`Кристалл: ${s.gems}/${s.gemTotal}`); if (L.cols.some(c => c.it === 'key')) parts.push(s.key ? 'Ачкыч: бар' : 'Ачкыч: жок'); setHud(parts.join(' · ')); };
  if (!G.current) reset();
  const save = np => { setProg(np); store.set('rprog:' + i, np); reset(); setExec({ line: -1 }); };
  useEffect(() => () => { meta.current.token++; }, []);
  useEffect(() => {
    let raf;
    const loop = now => {
      const c = cv.current; if (!c) return;
      const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
      const ctx = c.getContext('2d'), t = now / 1000, { s, v } = G.current;
      const geo = drawScene(ctx, c.width, c.height, L, t, { cols: s.cols, key: s.key, bridge: v.bridge, lever: v.lever, numbers: true, start: L.start, gemsLeft: s.goal === 'gems' && s.gems < s.gemTotal });
      if (!v.gone) { const ts = geo.ts; ctx.save(); ctx.translate(geo.ox + (v.x + .5) * ts + Math.sin(t * 40) * v.shake * ts * .06, geo.topY(v.y) + v.fall * ts); ctx.scale(1 + v.squash * .4, 1 - v.squash * .5); v.squash *= .9; v.shake *= .93; drawBot(ctx, 0, 0, ts * 1.05, v.dir, mood.current, t); ctx.restore(); }
      G.current.fx = G.current.fx.filter(q => q.life > 0);
      for (const q of G.current.fx) { q.x += q.vx; q.y += q.vy; q.vy -= .004; q.life -= .03; ctx.globalAlpha = Math.max(0, q.life); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(geo.ox + q.x * geo.ts, geo.topY(q.y), geo.ts * .07, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf);
  }, [L]);
  const burst = (x, y, col) => { for (let k = 0; k < 14; k++) { const a = Math.random() * Math.PI * 2, sp = .02 + Math.random() * .05; G.current.fx.push({ x: x + .5, y: y + .5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + .03, life: 1, col }); } };
  const animate = async (ev, ms) => {
    const v = G.current.v, s = G.current.s;
    switch (ev.e) {
      case 'turn': v.dir = s.dir; return;
      case 'walk': sfx.walk(); await tween(ms, q => { v.x = ev.from + (ev.to - ev.from) * q; v.y = ev.h0 + (ev.h1 < ev.h0 ? (q > .6 ? (ev.h1 - ev.h0) * ((q - .6) / .4) : 0) : 0) + Math.sin(q * Math.PI) * .06; }); v.x = ev.to; v.y = ev.h1; return;
      case 'jump': sfx.jump(); await tween(ms * 1.5, q => { v.x = ev.from + (ev.to - ev.from) * q; v.y = ev.h0 + (ev.h1 - ev.h0) * q + Math.sin(q * Math.PI) * 1.2; }); v.x = ev.to; v.y = ev.h1; v.squash = .3; return;
      case 'fall': sfx.fall(); await tween(ms * 2, q => { v.fall = q * 4; }); v.gone = true; return;
      case 'spike': sfx.err(); v.squash = .6; await wait(ms); return;
      case 'bump': sfx.err(); { const x0 = v.x; await tween(ms * .8, q => { v.x = x0 + s.dir * .25 * Math.sin(q * Math.PI); }); v.x = x0; } return;
      case 'key': sfx.key(); burst(v.x, v.y, '#ffc93c'); updHud(); say('Ачкыч табылды! Эми эшик ачылат.', 'happy'); await wait(ms * .5); return;
      case 'take': sfx.coin(); burst(v.x, v.y, '#7fe8ff'); updHud(); await wait(ms * .5); return;
      case 'press': sfx.key(); await tween(ms, q => { v.lever = s.bridges ? q : 1 - q; v.bridge = v.lever; }); return;
      case 'flagWait': v.shake = 1; say('Мара жабык! Адегенде бардык кристаллдарды чогулт.', 'sad'); await wait(ms); return;
    }
  };
  const add = c => {
    if (running) return;
    const n = RCMD[c].block ? 2 : 1;
    if (L.maxLines && prog.length + n > L.maxLines) { say(`Саптар бүттү: эң көп ${L.maxLines} сап. Кыскараак жаз!`, 'think'); sfx.err(); return; }
    const at = sel + 1, line = { t: c };
    if (RCMD[c].n) line.n = c === 'for' ? 3 : 1;
    if (RCMD[c].cond) line.cond = c === 'while' ? '!robot.atFlag()' : 'robot.pitAhead()';
    if (RCMD[c].name) { const defs = prog.filter(l => l.t === 'def').map(l => l.name); line.name = c === 'call' && defs.length ? defs[defs.length - 1] : c === 'def' ? FNAMES.find(nm => !defs.includes(nm)) || 'hop' : 'hop'; }
    const np = prog.slice(); np.splice(at, 0, line); if (RCMD[c].block) np.splice(at + 1, 0, { t: 'end' });
    setSel(at); save(np); sfx.place();
    if (RCMD[c].block) say(`${RCMD[c].tip} Эми кошкон буйруктарың ушул блоктун ичине түшөт. Сыртка чыгуу үчүн } сабын басып танда.`, 'idle');
  };
  const edit = (k, f) => { if (running) return; const np = prog.map(l => ({ ...l })); const ns = f(np); save(np); if (ns != null) setSel(ns); sfx.tick(); };
  const runProg = async () => {
    if (running) return;
    if (!prog.length) { say('Программа бош. Адегенде буйрук кош!', 'think'); sfx.err(); return; }
    if (L.maxLines && prog.length > L.maxLines) { say(`Саптар өтө көп: ${prog.length}. Эң көп ${L.maxLines}. Цикл же функция колдон!`, 'sad'); sfx.err(); return; }
    const ast = rParse(prog), m = meta.current;
    if (L.random) { m.runSeed++; L.cols = makeRandomCols(L.random, L.seed + m.runSeed * 977); }
    reset();
    if (ast.error) { setExec({ line: ast.line, err: true }); say(ast.error, 'sad'); sfx.err(); m.fails++; return; }
    setRunning(true); const my = ++m.token, ms = [420, 240, 110][speed];
    say(L.random ? 'Жаңы жол! Иштетип жатам...' : 'Иштетип жатам...', 'think');
    const g = rRun(ast, G.current.s); let n;
    while (!(n = g.next()).done) {
      if (my !== m.token) return;
      const ev = n.value;
      if (ev.line != null) { setExec({ line: ev.line, info: ev.loopI != null ? `i = ${ev.loopI}` : ev.cond != null ? String(ev.cond) : null }); if (!ev.act) await wait(ms * .7); }
      else await animate(ev, ms);
    }
    if (my !== m.token) return;
    const result = n.value; setRunning(false); setExec({ line: -1 });
    if (result.win && L.random) {
      for (let t = 1; t <= 5; t++) {
        const cols = makeRandomCols(L.random, L.seed + 50000 + m.runSeed * 31 + t * 7), r2 = rSim(L, prog, cols);
        if (!r2.win) { L.cols = cols; reset(); m.fails++; sfx.err(); say(`Бул жолдо иштеди, бирок башка жолдо иштебей калды: ${RFAIL[r2.fail] || ''} Мына ошол жол. Программа ар кандай жолдо иштеши керек, так сандардын ордуна if колдон.`, 'sad'); return; }
      }
    }
    if (result.win) {
      let got = prog.length <= L.par ? 3 : prog.length <= L.par + 2 ? 2 : 1; if (m.sol) got = 1;
      p.give('robot', i, got); sfx.win(); confetti(); say(L.random ? 'Марага жеттик! Программа 6 түрдүү жолдо сыналды, баарында иштеди!' : 'Марага жеттик! Ура!', 'happy');
      setTimeout(() => setModal({ stars: got, title: got === 3 ? 'Эң кыска программа!' : 'Мара!', text: m.sol ? 'Чечимди көрүп жаздың, ошондуктан 1 жылдыз.' : got === 3 ? `${prog.length} сап менен жеттиң. Мыкты!` : `${prog.length} сап колдондуң. Эң кыскасы ${L.par} сап.`, onNext: () => go(`robot/${Math.min(249, i + 1)}`), onReplay: () => location.reload(), onMap: () => go('robot'), nextLabel: `${i + 2}-деңгээл →` }), 900);
      return;
    }
    m.fails++; sfx.err(); say((RFAIL[result.fail] || 'Ката') + (m.fails >= 2 ? ' «Кеңеш» баскычы жардам берет.' : ''), 'sad');
  };
  const hint = () => {
    const m = meta.current; m.hint++; const tips = RTIPS[L.type];
    if (m.hint <= tips.length) say('Кеңеш: ' + tips[m.hint - 1] + ' Дагы бассаң, даяр чечимди көрсөтөм (анда 1 жылдыз берилет).', 'think');
    else { m.sol = true; const ind = indentOf(L.sol); say('Мына бир чечим. Аны өзүң терип көр:', 'idle', L.sol.map((s, k) => '  '.repeat(ind[k]) + lineCode(s)).join('\n')); }
  };
  const ind = indentOf(prog);
  return (
    <div className="rgame">
      <div className="rleft">
        <div className="sticker scene"><canvas ref={cv} aria-label="Робот оюну" /><div className="hud"><span>{i + 1}-деңгээл · {RTYPE[L.type].name}</span>{L.random && <span className="rand">Жол ар жолу өзгөрөт</span>}{hud && <span>{hud}</span>}</div></div>
        <Guide bot={bot} />
        <div className="palette"><span className="lbl">Кошуу:</span>{Object.keys(RCMD).filter(c => i >= RFROM[c]).map(c => <button key={c} className="cmd" style={{ '--c': RCMD[c].c }} title={RCMD[c].tip} onClick={() => add(c)} dangerouslySetInnerHTML={{ __html: hl(RCMD[c].code({ n: c === 'for' ? 3 : 1, cond: '!robot.atFlag()', name: 'hop' })) }} />)}</div>
      </div>
      <div className="rright">
        <div className="editor prog">
          <div className="ed-head"><span><b>robot.js</b></span><span className={'lim' + (L.maxLines && prog.length > L.maxLines ? ' over' : '')}>{L.maxLines ? `${prog.length} / ${L.maxLines} сап` : `${prog.length} сап · мыкты: ${L.par}`}</span></div>
          <div className="lines">{!prog.length && <div className="empty">Программа бош. Төмөндөгү буйруктарды басып кош.</div>}
            {prog.map((ln, k) => (
              <div key={k} className={'pl' + (k === sel ? ' sel' : '') + (exec.line === k ? (exec.err ? ' err' : ' exec') : '')}>
                <span className="gut"><span className="arr" />{k + 1}</span>
                <span className="code" style={{ paddingLeft: ind[k] * 2 + 'ch' }} onClick={() => !running && setSel(sel === k ? prog.length - 1 : k)}><span dangerouslySetInnerHTML={{ __html: hl(lineCode(ln)) }} />{exec.line === k && exec.info != null && <span className={'iv' + (exec.info === 'false' ? ' no' : '')}>{exec.info}</span>}</span>
                <span className="ctl">
                  {RCMD[ln.t].n && <><button aria-label="Азайт" onClick={() => edit(k, np => { np[k].n = Math.max(1, np[k].n - 1); })}>−</button><button aria-label="Көбөйт" onClick={() => edit(k, np => { np[k].n = Math.min(9, np[k].n + 1); })}>+</button></>}
                  {RCMD[ln.t].cond && <button className="wide" aria-label="Шартты алмаштыр" onClick={() => edit(k, np => { np[k].cond = CONDS[(CONDS.indexOf(np[k].cond) + 1) % CONDS.length]; say(`${np[k].cond} — ${COND_TIP[np[k].cond]}`, 'idle'); })}>?</button>}
                  {RCMD[ln.t].name && <button className="wide" aria-label="Атын алмаштыр" onClick={() => edit(k, np => { np[k].name = FNAMES[(FNAMES.indexOf(np[k].name) + 1) % FNAMES.length]; })}>ab</button>}
                  {k > 0 && <button aria-label="Өйдө" onClick={() => edit(k, np => { [np[k - 1], np[k]] = [np[k], np[k - 1]]; return k - 1; })}>↑</button>}
                  {k < prog.length - 1 && <button aria-label="Ылдый" onClick={() => edit(k, np => { [np[k + 1], np[k]] = [np[k], np[k + 1]]; return k + 1; })}>↓</button>}
                  <button className="x" aria-label="Өчүр" onClick={() => edit(k, np => { np.splice(k, 1); return Math.min(sel, np.length - 1); })}>✕</button>
                </span>
              </div>))}
          </div>
        </div>
        <div className="actions"><button className="btn mint run" disabled={running} onClick={runProg}>▶ Иштет</button><button className="btn sun" disabled={running} onClick={hint}>Кеңеш</button><button className="btn" disabled={running} onClick={() => { save([]); setSel(-1); say('Программа тазаланды.', 'idle'); }}>Тазала</button><Speed speed={speed} setSpeed={setSpeed} /></div>
      </div>
      <ResultModal data={modal} onClose={() => setModal(null)} />
    </div>
  );
}
export default function Robot({ level }) {
  const p = useProgress();
  if (level != null) return <Level i={level} key={level} />;
  return <div className="mapwrap"><MapHead title="Робот оюну" sub="250 уникалдуу деңгээл, 14 түрдүү табышмак. Жанаша деңгээлдер ар дайым башка түрдө." stars={p.stars.robot} onGo={i => go(`robot/${i}`)} /><LevelGrid stars={p.stars.robot} label={i => RTYPE[ROBOT[i].type].short + (ROBOT[i].mirror ? ' ←' : '')} onOpen={i => go(`robot/${i}`)} /></div>;
}
