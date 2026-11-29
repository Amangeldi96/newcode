import { useEffect, useMemo, useRef, useState } from 'react';
import { gridLevel, GKIND, GFROM, GCONDS, GFNAMES, GFAIL, gParse, gState, gRun, gSim, makeMaze } from '../data/grid.js';
import { useProgress, useBot, Guide, LevelGrid, MapHead, ResultModal } from '../components/ui.jsx';
import { drawBoard, drawTopBot, BOTC } from '../lib/gridDraw.js';
import { Board3D } from '../lib/grid3d.js';
import { hl } from '../lib/code.js';
import { sfx, confetti } from '../lib/sound.js';
import { store } from '../lib/store.js';
import { Speed } from './Puzzle.jsx';
import { go } from '../App.jsx';

const R = b => (b ? 'robot2' : 'robot');
export const GCMD = {
  fwd: { code: l => `${R(l.bot)}.forward(${l.n});`, c: '#3db8ff', n: true, tip: 'Робот караган тарапка n кадам басат.' },
  tl: { code: l => `${R(l.bot)}.turnLeft();`, c: '#ff9a3d', tip: 'Ордунда солго 90° бурулат (кадам баспайт).' },
  tr: { code: l => `${R(l.bot)}.turnRight();`, c: '#22c993', tip: 'Ордунда оңго 90° бурулат (кадам баспайт).' },
  pick: { code: l => `${R(l.bot)}.pick();`, c: '#ffc93c', tip: 'Турган клеткасындагы флешканы алат.' },
  ins: { code: l => `${R(l.bot)}.insert();`, c: '#b98cff', tip: 'Алдындагы компьютерге флешканы салат.' },
  for: { code: l => `for (let i = 0; i < ${l.n}; i++) {`, c: '#ff6fb5', n: true, block: true, tip: 'Ичиндегини n жолу кайталайт.' },
  while: { code: l => `while (${l.cond}) {`, c: '#ff6fb5', cond: true, block: true, tip: 'Шарт чын болгончо кайталайт.' },
  if: { code: l => `if (${l.cond}) {`, c: '#ff5468', cond: true, block: true, tip: 'Шарт чын болсо гана ичиндегини аткарат.' },
  else: { code: () => '} else {', c: '#ff5468', tip: 'if шарты жалган болгондо ушул бөлүк иштейт.' },
  def: { code: l => `function ${l.name}() {`, c: '#9b7bff', name: true, block: true, tip: 'Өзүңдүн буйругуңду түзөт.' },
  call: { code: l => `${l.name}();`, c: '#9b7bff', name: true, tip: 'Түзгөн функцияңды чакырат.' },
  end: { code: () => '}', c: '#59557f', tip: 'Блокту жабат.' },
};
const COND_TIP = {
  '!robot.atGoal()': 'желекте эмеспи? (! — «эмес» дегенди билдирет)',
  'robot.wallAhead()': 'алдыда тоскоол (дубал, кутуча, тумбочка же чек) барбы?',
  '!robot.wallAhead()': 'алды бошпу?',
  'robot.wallRight()': 'оң жакта тоскоол барбы?',
  '!robot.wallRight()': 'оң жак бошпу?',
  'robot.wallLeft()': 'сол жакта тоскоол барбы?',
  'robot.onDisk()': 'флешканын үстүндө турамбы?',
};
const INTRO = {
  walk: 'Салам! Мен робот Бит. Желекке жетишим керек. robot.forward(3) — мен караган тарапка 3 клетка басам. robot.turnLeft() жана robot.turnRight() — ордумда солго же оңго бурулам. Буйрукту басып программага кош, санды − / + менен өзгөрт, анан ▶ Иштет.',
  turns: 'Жаңы: бурулуштар! Мен караган тарапка гана басам. robot.turnRight() — оңго, robot.turnLeft() — солго бурулам. Бурулуу кадам эмес: мен ордумда айланам. Кайсы тарапты карап турганымды көзүмдөн көр.',
  boxes: 'Жаңы: тоскоолдуктар! Кутуча, тумбочка жана дубалдын ичинен өтө албайм — урунуп калам. Алардын айланасынан жол тап.',
  disk: 'Жаңы: флешка жана компьютер! Флешканын үстүнө барып robot.pick() жаз. Анан компьютердин жанына барып, ага КАРАП туруп robot.insert() жаз.',
  floors: 'Жаңы: эки кабат! Сары тепкичке (↑2) бассам, 2-кабатка ошол эле жерге чыгам. Желек 2-кабатта.',
  two: 'Жаңы: эки робот! Мен — robot (кызгылт көк), досум — robot2 (кызгылт сары). Ар бирибиз өз түсүбүздөгү желекке жетебиз. robot2.forward(), robot2.turnLeft() … досумду башкарат.',
  loop: 'Жаңы: for цикли! Саптар чектелген. Коридор бир эле формада кайталанат: кайталанган бөлүктү бир жолу for ичине жаз.',
  func: 'Жаңы: function! Бир эле бурулуш (оңго, 1 кадам, солго) бир нече жолу керек, бирок ортолорундагы аралык ар башка. Бурулушту function ичине бир жолу жазып, атын чакыр.',
  disk2: 'Эки флешка, эки компьютер! Мен бир убакта бир гана флешка көтөрөм: бирин алып салам, анан экинчисин.',
  floordisk: 'Флешка 2-кабатта, компьютер 1-кабатта! Тепкичтен чыгып, флешканы алып, кайра тепкич менен түш.',
  maze: 'Жаңы: белгисиз лабиринт! Ар бир иштеткенде лабиринт өзгөрөт, ошондуктан так сандар иштебейт. while (!robot.atGoal()) ичинде if (!robot.wallRight()) колдон: оң колуңду дубалга тийгизип жүр!',
};
const TIPS = {
  walk: ['Желекке чейин канча клетка бар? Санап, ошол санды forward ичине жаз.'],
  turns: ['Көзүм турган тарап — мен баскан тарап.', 'Оңго бурулуу саат жебеси боюнча, солго — каршы.'],
  boxes: ['Тоскоолдуктун жанынан айланып өтүүчү эң кыска жолду ойло.', 'Ар бир бурулуштан кийин канча клетка басуу керектигин санап чык.'],
  disk: ['Флешканын ҮСТҮНӨ турганда гана pick() иштейт.', 'insert() үчүн компьютер так алдымда болушу керек: адегенде ага карай бурул.'],
  floors: ['Тепкичке баскан замат башка кабатка өтөм, багытым өзгөрбөйт.', 'Тепкичтин клеткасы эки кабатта тең бирдей жерде.'],
  two: ['robot жана robot2 буйруктары кезек менен аткарылат.', 'Роботтор бир клеткага түшсө урунат: кезекти туура тандa.'],
  loop: ['Коридордун кайталанган бир бөлүгүн тап: ал for ичинде турат.', 'Кайталоо бүткөндөн кийинки акыркы кадамды for сыртына жаз.'],
  func: ['function ичине: turnRight, forward(1), turnLeft.', 'Ар бир бурулуштун алдында forward(n) жаз, n — ошол бөлүктүн узундугу.'],
  disk2: ['Биринчи флешканы салгандан кийин экинчисине бар.', 'Компьютер алдыңда болгондо гана insert() иштейт.'],
  floordisk: ['Тепкич аркылуу 2-кабатка чык, флешканы ал, кайра тепкичке бас.'],
  maze: ['while (!robot.atGoal()) — желекке жеткенче кайтала.', 'Ичинде: if (!robot.wallRight()) { turnRight; forward(1) } else { if (!robot.wallAhead()) forward(1) else turnLeft }'],
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const tween = (ms, fn) => new Promise(res => { const t0 = performance.now(); const f = now => { const p = Math.min(1, (now - t0) / ms); fn(p); if (p < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
const lineCode = l => GCMD[l.t].code(l);
const indentOf = prog => { let d = 0; return prog.map(l => { if (l.t === 'end' || l.t === 'else') d = Math.max(0, d - 1); const i = d; if (GCMD[l.t].block || l.t === 'else') d++; return i; }); };
const ang = d => (d - 1) * Math.PI / 2;

function Level({ i }) {
  const base = useMemo(() => gridLevel(i), [i]);
  const Lv = useRef(base);
  const p = useProgress();
  const first = useMemo(() => { for (let k = 0; k < i; k++) if (gridLevel(k).kind === base.kind) return false; return true; }, [i, base]);
  const two = base.robots.length > 1;
  const [bot, say] = useBot(first ? INTRO[base.kind] : `${base.goalText}${base.maxLines ? ` Эң көп ${base.maxLines} сап.` : ''}`, first ? 'think' : 'idle');
  const [prog, setProg] = useState(() => store.get('gprog:' + i, []));
  const [sel, setSel] = useState(prog.length - 1), [running, setRunning] = useState(false);
  const [exec, setExec] = useState({ line: -1, info: null, err: false }), [hud, setHud] = useState(''), [modal, setModal] = useState(null);
  const [speed, setSpeed] = useState(store.get('speed', 1));
  const cv = useRef(null), G = useRef(null), mood = useRef('idle'), meta = useRef({ fails: 0, hint: 0, sol: false, runSeed: 0, token: 0 });
  mood.current = bot.mood;
  const updHud = () => { const s = G.current.s, parts = []; if (s.needDisks) parts.push(`Флешка: ${s.inserted}/${s.needDisks}${s.bots.some(b => b.carry) ? ' · колумда 1' : ''}`); setHud(parts.join(' · ')); };
  const reset = () => { const L = Lv.current, s = gState(L); G.current = { s, v: s.bots.map(b => ({ x: b.x, y: b.y, f: b.f, a: ang(b.dir), alpha: 1, bx: 0, by: 0, carry: false, hop: 0 })), trail: [], fx: [] }; updHud(); };
  if (!G.current) reset();
  const save = np => { setProg(np); store.set('gprog:' + i, np); reset(); setExec({ line: -1 }); };
  useEffect(() => () => { meta.current.token++; }, []);
  const b3 = useRef(null);
  useEffect(() => {
    let raf, board = null;
    try { board = new Board3D(cv.current); } catch { board = null; }
    b3.current = board;
    const loop = now => {
      const c = cv.current; if (!c) return;
      const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2), t = now / 1000, { s, v } = G.current;
      if (board) { board.resize(Math.round(r.width), Math.round(r.height), dpr); board.render(s, Lv.current.goals, v, t, mood.current); raf = requestAnimationFrame(loop); return; }
      if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
      const ctx = c.getContext('2d');
      const geo = drawBoard(ctx, c.width, c.height, s, Lv.current.goals, t, { dpr, trail: G.current.trail, activeFloor: v[0].f });
      v.forEach((b, k) => {
        const f = b.fl ? (b.fl.q < .5 ? b.fl.from : b.fl.to) : b.f, B = geo.boards[f], ts = geo.ts;
        drawTopBot(ctx, B.ox + (b.x + .5 + b.bx) * ts, B.oy + (b.y + .5 + b.by) * ts, ts, b.a, BOTC[k], k === 0 ? mood.current : 'idle', t + k, b.carry, two ? String(k + 1) : null);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); return () => { cancelAnimationFrame(raf); if (board) board.dispose(); };
  }, [i]);
  const burst = (f, x, y, col) => { if (b3.current) b3.current.burst(f, x, y, col); };
  const animate = async (ev, ms) => {
    const v = G.current.v[ev.bot], s = G.current.s;
    switch (ev.e) {
      case 'turn': { sfx.tick(); const a0 = v.a, a1 = a0 + (ev.dirRight ? 1 : -1) * Math.PI / 2; await tween(ms * .8, q => { v.a = a0 + (a1 - a0) * q; }); v.a = a1; return; }
      case 'move': sfx.walk(); G.current.trail.push({ ...ev.from, bot: ev.bot }); await tween(ms, q => { v.x = ev.from.x + (ev.to.x - ev.from.x) * q; v.y = ev.from.y + (ev.to.y - ev.from.y) * q; }); v.x = ev.to.x; v.y = ev.to.y; return;
      case 'floor': sfx.jump(); v.fl = { from: v.f, to: ev.to, q: 0 }; await tween(ms * 1.6, q => { v.fl.q = q; }); v.f = ev.to; v.fl = null; if (ev.bot === 0) say(`${ev.to + 1}-кабатка өттүм!`, 'happy'); return;
      case 'bump': { sfx.err(); const d = s.bots[ev.bot].dir, dx = [0, 1, 0, -1][d], dy = [-1, 0, 1, 0][d]; await tween(ms * .9, q => { const k = Math.sin(q * Math.PI) * .3; v.bx = dx * k; v.by = dy * k; }); v.bx = v.by = 0; return; }
      case 'pick': sfx.coin(); await tween(ms * .5, q => { v.crouch = q; }); v.carry = true; await tween(ms * .5, q => { v.crouch = 1 - q; }); v.crouch = 0; burst(v.f, v.x, v.y, '#ff5468'); updHud(); await wait(ms * .5); return;
      case 'insert': sfx.key(); await tween(ms * .6, q => { v.reach = q; }); v.carry = false; tween(ms * .6, q => { v.reach = 1 - q; }); burst(ev.f, ev.x, ev.y, '#22c993'); updHud(); say('Флешка компьютерге салынды!', 'happy'); await wait(ms * .6); return;
    }
  };
  const palette = useMemo(() => {
    const out = [];
    for (const c of Object.keys(GCMD)) { if (c === 'end' || i < GFROM[c]) continue; if (c === 'pick' || c === 'ins') { if (!base.floors.some(g => g.flat().includes('D')) ) continue; } out.push({ t: c, bot: 0 }); }
    if (two) for (const c of ['fwd', 'tl', 'tr']) out.push({ t: c, bot: 1 });
    out.push({ t: 'end' });
    return out;
  }, [i, base, two]);
  const add = cmd => {
    if (running) return;
    const c = cmd.t, n = GCMD[c].block ? 2 : 1;
    if (base.maxLines && prog.length + n > base.maxLines) { say(`Саптар бүттү: эң көп ${base.maxLines} сап. Кыскараак жаз!`, 'think'); sfx.err(); return; }
    const at = sel + 1, line = { t: c };
    if (['fwd', 'tl', 'tr', 'pick', 'ins'].includes(c)) line.bot = cmd.bot;
    if (GCMD[c].n) line.n = c === 'for' ? 3 : 1;
    if (GCMD[c].cond) line.cond = c === 'while' ? '!robot.atGoal()' : '!robot.wallRight()';
    if (GCMD[c].name) { const defs = prog.filter(l => l.t === 'def').map(l => l.name); line.name = c === 'call' && defs.length ? defs[defs.length - 1] : c === 'def' ? GFNAMES.find(nm => !defs.includes(nm)) || 'corner' : 'corner'; }
    const np = prog.slice(); np.splice(at, 0, line); if (GCMD[c].block) np.splice(at + 1, 0, { t: 'end' });
    setSel(at); save(np); sfx.place();
    if (GCMD[c].block) say(`${GCMD[c].tip} Эми кошкон буйруктарың ушул блоктун ичине түшөт. Сыртка чыгуу үчүн } сабын басып танда.`, 'idle');
  };
  const edit = (k, f) => { if (running) return; const np = prog.map(l => ({ ...l })); const ns = f(np); save(np); if (ns != null) setSel(ns); sfx.tick(); };
  const newMaze = () => { const L = Lv.current; if (!L.maze) return; meta.current.runSeed++; Lv.current = { ...L, ...makeMaze(L.seed + meta.current.runSeed * 977, L.maze) }; };
  const runProg = async () => {
    if (running) return;
    if (!prog.length) { say('Программа бош. Адегенде буйрук кош!', 'think'); sfx.err(); return; }
    if (base.maxLines && prog.length > base.maxLines) { say(`Саптар өтө көп: ${prog.length}. Эң көп ${base.maxLines}. Цикл же функция колдон!`, 'sad'); sfx.err(); return; }
    const ast = gParse(prog), m = meta.current;
    if (base.maze && (m.runs = (m.runs || 0) + 1) > 1) newMaze();
    reset();
    if (ast.error) { setExec({ line: ast.line, err: true }); say(ast.error, 'sad'); sfx.err(); m.fails++; return; }
    setRunning(true); const my = ++m.token, ms = [420, 240, 110][speed];
    say(base.maze ? 'Жаңы лабиринт! Иштетип жатам...' : 'Иштетип жатам...', 'think');
    const g = gRun(ast, G.current.s); let n;
    while (!(n = g.next()).done) {
      if (my !== m.token) return;
      const ev = n.value;
      if (ev.line != null) { setExec({ line: ev.line, info: ev.loopI != null ? `i = ${ev.loopI}` : ev.cond != null ? String(ev.cond) : null }); if (!ev.act) await wait(ms * .7); }
      else await animate(ev, ms);
    }
    if (my !== m.token) return;
    const result = n.value; setRunning(false); setExec({ line: -1 });
    if (result.win && base.maze) {
      for (let t = 1; t <= 5; t++) {
        const alt = makeMaze(base.seed + 50000 + m.runSeed * 31 + t * 7, base.maze), r2 = gSim(base, prog, alt);
        if (!r2.win) { Lv.current = { ...base, ...alt }; reset(); m.fails++; sfx.err(); say(`Бул лабиринтте иштеди, бирок башкасында иштебей калды: ${GFAIL[r2.fail] || ''} Мына ошол лабиринт. Программа ар кандай лабиринтте иштеши керек — if менен текшер.`, 'sad'); return; }
      }
    }
    if (result.win) {
      let got = prog.length <= base.par ? 3 : prog.length <= base.par + 2 ? 2 : 1; if (m.sol) got = 1;
      p.give('grid', i, got); sfx.win(); confetti(); G.current.v.forEach(v => { v.cheer = true; }); say(base.maze ? 'Желекке жеттик! Программа 6 түрдүү лабиринтте сыналды, баарында иштеди!' : 'Желекке жеттик! Ура!', 'happy');
      setTimeout(() => setModal({ stars: got, title: got === 3 ? 'Эң кыска программа!' : 'Тапшырма аткарылды!', text: m.sol ? 'Чечимди көрүп жаздың, ошондуктан 1 жылдыз.' : got === 3 ? `${prog.length} сап менен жеттиң. Мыкты!` : `${prog.length} сап колдондуң. Эң кыскасы ${base.par} сап.`, onNext: () => go(`robot/${Math.min(249, i + 1)}`), onReplay: () => location.reload(), onMap: () => go('robot'), nextLabel: `${i + 2}-деңгээл →` }), 900);
      return;
    }
    m.fails++; sfx.err(); say((GFAIL[result.fail] || 'Ката') + (m.fails >= 2 ? ' «Кеңеш» баскычы жардам берет.' : ''), 'sad');
  };
  const hint = () => {
    const m = meta.current; m.hint++; const tips = TIPS[base.kind];
    if (m.hint <= tips.length) say('Кеңеш: ' + tips[m.hint - 1] + ' Дагы бассаң, даяр чечимди көрсөтөм (анда 1 жылдыз берилет).', 'think');
    else { m.sol = true; const ind = indentOf(base.sol); say('Мына бир чечим. Аны өзүң терип көр:', 'idle', base.sol.map((s, k) => '  '.repeat(ind[k]) + lineCode(s)).join('\n')); }
  };
  const ind = indentOf(prog);
  return (
    <div className="rgame">
      <div className="rleft">
        <div className={"sticker scene grid g3d" + (base.floors.length > 1 ? " tall" : "")} style={{ '--ar': ((base.floors[0].length * .85 + 2.2) * base.floors.length + (base.floors.length - 1) * 1.2) / (base.floors[0][0].length + 1) }}><canvas ref={cv} aria-label="Робот оюну: шахмат тактасы" /><div className="hud"><span>{i + 1}-деңгээл · {GKIND[base.kind].name}</span>{base.maze && <span className="rand">Лабиринт ар жолу өзгөрөт</span>}{hud && <span>{hud}</span>}</div></div>
        <Guide bot={bot} />
        <div className="palette"><span className="lbl">Кошуу:</span>{palette.map(c => <button key={c.t + c.bot} className="cmd" style={{ '--c': c.bot ? BOTC[1] : GCMD[c.t].c }} title={GCMD[c.t].tip} onClick={() => add(c)} dangerouslySetInnerHTML={{ __html: hl(GCMD[c.t].code({ n: c.t === 'for' ? 3 : 1, cond: c.t === 'while' ? '!robot.atGoal()' : '!robot.wallRight()', name: 'corner', bot: c.bot })) }} />)}</div>
      </div>
      <div className="rright">
        <div className="editor prog">
          <div className="ed-head"><span><b>robot.js</b></span><span className={'lim' + (base.maxLines && prog.length > base.maxLines ? ' over' : '')}>{base.maxLines ? `${prog.length} / ${base.maxLines} сап` : `${prog.length} сап · мыкты: ${base.par}`}</span></div>
          <div className="lines">{!prog.length && <div className="empty">Программа бош. Төмөндөгү буйруктарды басып кош.</div>}
            {prog.map((ln, k) => (
              <div key={k} className={'pl' + (k === sel ? ' sel' : '') + (exec.line === k ? (exec.err ? ' err' : ' exec') : '')}>
                <span className="gut"><span className="arr" />{k + 1}</span>
                <span className="code" style={{ paddingLeft: ind[k] * 2 + 'ch' }} onClick={() => !running && setSel(sel === k ? prog.length - 1 : k)}><span dangerouslySetInnerHTML={{ __html: hl(lineCode(ln)) }} />{exec.line === k && exec.info != null && <span className={'iv' + (exec.info === 'false' ? ' no' : '')}>{exec.info}</span>}</span>
                <span className="ctl">
                  {GCMD[ln.t].n && <><button aria-label="Азайт" onClick={() => edit(k, np => { np[k].n = Math.max(1, np[k].n - 1); })}>−</button><button aria-label="Көбөйт" onClick={() => edit(k, np => { np[k].n = Math.min(9, np[k].n + 1); })}>+</button></>}
                  {GCMD[ln.t].cond && <button className="wide" aria-label="Шартты алмаштыр" onClick={() => edit(k, np => { np[k].cond = GCONDS[(GCONDS.indexOf(np[k].cond) + 1) % GCONDS.length]; say(`${np[k].cond} — ${COND_TIP[np[k].cond]}`, 'idle'); })}>?</button>}
                  {GCMD[ln.t].name && <button className="wide" aria-label="Атын алмаштыр" onClick={() => edit(k, np => { np[k].name = GFNAMES[(GFNAMES.indexOf(np[k].name) + 1) % GFNAMES.length]; })}>ab</button>}
                  {two && ln.bot != null && <button className="wide" aria-label="Роботту алмаштыр" onClick={() => edit(k, np => { np[k].bot = np[k].bot ? 0 : 1; })}>1⇄2</button>}
                  {k > 0 && <button aria-label="Өйдө" onClick={() => edit(k, np => { [np[k - 1], np[k]] = [np[k], np[k - 1]]; return k - 1; })}>↑</button>}
                  {k < prog.length - 1 && <button aria-label="Ылдый" onClick={() => edit(k, np => { [np[k + 1], np[k]] = [np[k], np[k + 1]]; return k + 1; })}>↓</button>}
                  <button className="x" aria-label="Өчүр" onClick={() => edit(k, np => { np.splice(k, 1); return Math.min(sel, np.length - 1); })}>✕</button>
                </span>
              </div>))}
          </div>
        </div>
        <div className="actions"><button className="btn mint run" disabled={running} onClick={runProg}>▶ Иштет</button><button className="btn sun" disabled={running} onClick={hint}>Кеңеш</button><button className="btn" disabled={running} onClick={() => { save([]); setSel(-1); say('Программа тазаланды.', 'idle'); }}>Тазала</button>{base.maze && <button className="btn" disabled={running} onClick={() => { newMaze(); reset(); say('Мына жаңы лабиринт!', 'idle'); }}>Жаңы лабиринт</button>}<Speed speed={speed} setSpeed={setSpeed} /></div>
      </div>
      <ResultModal data={modal} onClose={() => setModal(null)} />
    </div>
  );
}
export default function Robot({ level }) {
  const p = useProgress();
  if (level != null) return <Level i={level} key={level} />;
  return <div className="mapwrap"><MapHead title="Робот оюну" sub="Шахмат тактасы: бурулуштар, тоскоолдуктар, флешка → компьютер, эки кабат, эки робот, for, function жана белгисиз лабиринттер." stars={p.stars.grid} onGo={i => go(`robot/${i}`)} /><LevelGrid stars={p.stars.grid} label={i => GKIND[gridLevel(i).kind].short} onOpen={i => go(`robot/${i}`)} /></div>;
}
