import { useEffect, useMemo, useRef, useState } from 'react';
import { gridLevel, GKIND, GFROM, GCONDS, GFNAMES, GFAIL, gParse, gState, gRun, gSim, makeMaze, gT } from '../data/grid.js';
import { getLang } from '../lib/i18n.js';
const T = (ky, ru) => (getLang() === 'ru' ? ru : ky);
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
  fwd: { code: l => `${R(l.bot)}.forward(${l.n});`, c: '#3db8ff', n: true, get tip() { return T('Робот караган тарапка n кадам басат.', 'Робот делает n шагов туда, куда смотрит.'); } },
  tl: { code: l => `${R(l.bot)}.turnLeft();`, c: '#ff9a3d', get tip() { return T('Ордунда солго 90° бурулат (кадам баспайт).', 'Поворачивается на месте влево на 90° (без шага).'); } },
  tr: { code: l => `${R(l.bot)}.turnRight();`, c: '#22c993', get tip() { return T('Ордунда оңго 90° бурулат (кадам баспайт).', 'Поворачивается на месте вправо на 90° (без шага).'); } },
  pick: { code: l => `${R(l.bot)}.pick();`, c: '#ffc93c', get tip() { return T('Турган клеткасындагы флешканы алат.', 'Берёт флешку из своей клетки.'); } },
  ins: { code: l => `${R(l.bot)}.insert();`, c: '#b98cff', get tip() { return T('Алдындагы компьютерге флешканы салат.', 'Вставляет флешку в компьютер перед собой.'); } },
  for: { code: l => `for (let i = 0; i < ${l.n}; i++) {`, c: '#ff6fb5', n: true, block: true, get tip() { return T('Ичиндегини n жолу кайталайт.', 'Повторяет содержимое n раз.'); } },
  while: { code: l => `while (${l.cond}) {`, c: '#ff6fb5', cond: true, block: true, get tip() { return T('Шарт чын болгончо кайталайт.', 'Повторяет, пока условие верно.'); } },
  if: { code: l => `if (${l.cond}) {`, c: '#ff5468', cond: true, block: true, get tip() { return T('Шарт чын болсо гана ичиндегини аткарат.', 'Выполняет содержимое, только если условие верно.'); } },
  else: { code: () => '} else {', c: '#ff5468', get tip() { return T('if шарты жалган болгондо ушул бөлүк иштейт.', 'Эта часть работает, когда условие if ложно.'); } },
  def: { code: l => `function ${l.name}() {`, c: '#9b7bff', name: true, block: true, get tip() { return T('Өзүңдүн буйругуңду түзөт.', 'Создаёт твою собственную команду.'); } },
  call: { code: l => `${l.name}();`, c: '#9b7bff', name: true, get tip() { return T('Түзгөн функцияңды чакырат.', 'Вызывает созданную тобой функцию.'); } },
  end: { code: () => '}', c: '#59557f', get tip() { return T('Блокту жабат.', 'Закрывает блок.'); } },
};
const COND_TIP_RU = {
  '!robot.atGoal()': 'ещё не на флажке? (! значит «не»)', 'robot.wallAhead()': 'впереди препятствие (стена, коробка, тумбочка или край)?', '!robot.wallAhead()': 'впереди свободно?', 'robot.wallRight()': 'справа препятствие?', '!robot.wallRight()': 'справа свободно?', 'robot.wallLeft()': 'слева препятствие?', 'robot.onDisk()': 'стою на флешке?',
};
const COND_TIP_KY = {
  '!robot.atGoal()': 'желекте эмеспи? (! — «эмес» дегенди билдирет)',
  'robot.wallAhead()': 'алдыда тоскоол (дубал, кутуча, тумбочка же чек) барбы?',
  '!robot.wallAhead()': 'алды бошпу?',
  'robot.wallRight()': 'оң жакта тоскоол барбы?',
  '!robot.wallRight()': 'оң жак бошпу?',
  'robot.wallLeft()': 'сол жакта тоскоол барбы?',
  'robot.onDisk()': 'флешканын үстүндө турамбы?',
};
const INTRO_RU = {
  walk: 'Привет! Я робот Бит. Мне нужно добраться до флажка. robot.forward(3) — я делаю 3 клетки туда, куда смотрю. robot.turnLeft() и robot.turnRight() — поворачиваюсь на месте влево или вправо. Нажимай команды, чтобы добавить их в программу, меняй число кнопками − / +, а потом ▶ Запустить.',
  turns: 'Новое: повороты! Я хожу только туда, куда смотрю. robot.turnRight() — поворот вправо, robot.turnLeft() — влево. Поворот — не шаг: я кручусь на месте. Куда я смотрю, видно по глазам.',
  boxes: 'Новое: препятствия! Сквозь коробку, тумбочку и стену я не пройду — врежусь. Найди путь вокруг них.',
  disk: 'Новое: флешка и компьютер! Встань на флешку и напиши robot.pick(). Потом подойди к компьютеру, ПОВЕРНИСЬ к нему и напиши robot.insert().',
  floors: 'Новое: два этажа! Если встать на жёлтую лестницу (↑2), я окажусь на 2-м этаже в том же месте. Флажок на 2-м этаже.',
  two: 'Новое: два робота! Я — robot (фиолетовый), мой друг — robot2 (оранжевый). Каждый идёт к флажку своего цвета. robot2.forward(), robot2.turnLeft() … управляют другом.',
  loop: 'Новое: цикл for! Строк мало. Коридор повторяется одинаково: запиши повторяющуюся часть один раз внутри for.',
  func: 'Новое: function! Один и тот же поворот (вправо, 1 шаг, влево) нужен несколько раз, но расстояния между ними разные. Запиши поворот один раз в function и вызывай по имени.',
  disk2: 'Две флешки, два компьютера! Я несу только одну флешку за раз: вставь одну, потом вторую.',
  floordisk: 'Флешка на 2-м этаже, компьютер на 1-м! Поднимись по лестнице, возьми флешку и спустись обратно.',
  maze: 'Новое: неизвестный лабиринт! При каждом запуске лабиринт меняется, поэтому точные числа не сработают. Используй while (!robot.atGoal()) и внутри if (!robot.wallRight()): держи правую руку на стене!',
};
const INTRO_KY = {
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
const TIPS_RU = {
  walk: ['Сколько клеток до флажка? Посчитай и впиши это число в forward.'],
  turns: ['Куда смотрят глаза — туда я и хожу.', 'Вправо — по часовой стрелке, влево — против.'],
  boxes: ['Придумай самый короткий путь вокруг препятствия.', 'После каждого поворота посчитай, сколько клеток нужно пройти.'],
  disk: ['pick() работает, только когда стоишь НА флешке.', 'Для insert() компьютер должен быть прямо передо мной: сначала повернись к нему.'],
  floors: ['Как только встану на лестницу, перейду на другой этаж, направление не меняется.', 'Клетка лестницы на обоих этажах в одном и том же месте.'],
  two: ['Команды robot и robot2 выполняются по очереди.', 'Если роботы окажутся в одной клетке, они столкнутся: выбирай очерёдность правильно.'],
  loop: ['Найди повторяющийся кусок коридора: он будет внутри for.', 'Последний шаг после повторов запиши снаружи for.'],
  func: ['Внутри function: turnRight, forward(1), turnLeft.', 'Перед каждым поворотом пиши forward(n), где n — длина этого участка.'],
  disk2: ['Вставив первую флешку, иди ко второй.', 'insert() работает, только когда компьютер перед тобой.'],
  floordisk: ['Поднимись по лестнице на 2-й этаж, возьми флешку и снова встань на лестницу.'],
  maze: ['while (!robot.atGoal()) — повторяй, пока не дойдёшь до флажка.', 'Внутри: if (!robot.wallRight()) { turnRight; forward(1) } else { if (!robot.wallAhead()) forward(1) else turnLeft }'],
};
const TIPS_KY = {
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
const COND_TIP = new Proxy({}, { get: (_, k) => (getLang() === 'ru' ? COND_TIP_RU : COND_TIP_KY)[k] });
const INTRO = new Proxy({}, { get: (_, k) => (getLang() === 'ru' ? INTRO_RU : INTRO_KY)[k] });
const TIPS = new Proxy({}, { get: (_, k) => (getLang() === 'ru' ? TIPS_RU : TIPS_KY)[k] });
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
  const [bot, say] = useBot(first ? INTRO[base.kind] : `${gT(base.goalText)}${base.maxLines ? T(` Эң көп ${base.maxLines} сап.`, ` Не больше ${base.maxLines} строк.`) : ''}`, first ? 'think' : 'idle');
  const [prog, setProg] = useState(() => store.get('gprog:' + i, []));
  const [sel, setSel] = useState(prog.length - 1), [running, setRunning] = useState(false);
  const [exec, setExec] = useState({ line: -1, info: null, err: false }), [hud, setHud] = useState(''), [modal, setModal] = useState(null);
  const [speed, setSpeed] = useState(store.get('speed', 1));
  const cv = useRef(null), G = useRef(null), mood = useRef('idle'), meta = useRef({ fails: 0, hint: 0, sol: false, runSeed: 0, token: 0 });
  mood.current = bot.mood;
  const updHud = () => { const s = G.current.s, parts = []; if (s.needDisks) parts.push(`${T('Флешка', 'Флешки')}: ${s.inserted}/${s.needDisks}${s.bots.some(b => b.carry) ? T(' · колумда 1', ' · в руке 1') : ''}`); setHud(parts.join(' · ')); };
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
      case 'floor': sfx.jump(); v.fl = { from: v.f, to: ev.to, q: 0 }; await tween(ms * 1.6, q => { v.fl.q = q; }); v.f = ev.to; v.fl = null; if (ev.bot === 0) say(T(`${ev.to + 1}-кабатка өттүм!`, `Я на ${ev.to + 1}-м этаже!`), 'happy'); return;
      case 'bump': { sfx.err(); const d = s.bots[ev.bot].dir, dx = [0, 1, 0, -1][d], dy = [-1, 0, 1, 0][d]; await tween(ms * .9, q => { const k = Math.sin(q * Math.PI) * .3; v.bx = dx * k; v.by = dy * k; }); v.bx = v.by = 0; return; }
      case 'pick': sfx.coin(); await tween(ms * .5, q => { v.crouch = q; }); v.carry = true; await tween(ms * .5, q => { v.crouch = 1 - q; }); v.crouch = 0; burst(v.f, v.x, v.y, '#ff5468'); updHud(); await wait(ms * .5); return;
      case 'insert': sfx.key(); await tween(ms * .6, q => { v.reach = q; }); v.carry = false; tween(ms * .6, q => { v.reach = 1 - q; }); burst(ev.f, ev.x, ev.y, '#22c993'); updHud(); say(T('Флешка компьютерге салынды!', 'Флешка вставлена в компьютер!'), 'happy'); await wait(ms * .6); return;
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
    if (base.maxLines && prog.length + n > base.maxLines) { say(T(`Саптар бүттү: эң көп ${base.maxLines} сап. Кыскараак жаз!`, `Строки закончились: не больше ${base.maxLines}. Пиши короче!`), 'think'); sfx.err(); return; }
    const at = sel + 1, line = { t: c };
    if (['fwd', 'tl', 'tr', 'pick', 'ins'].includes(c)) line.bot = cmd.bot;
    if (GCMD[c].n) line.n = c === 'for' ? 3 : 1;
    if (GCMD[c].cond) line.cond = c === 'while' ? '!robot.atGoal()' : '!robot.wallRight()';
    if (GCMD[c].name) { const defs = prog.filter(l => l.t === 'def').map(l => l.name); line.name = c === 'call' && defs.length ? defs[defs.length - 1] : c === 'def' ? GFNAMES.find(nm => !defs.includes(nm)) || 'corner' : 'corner'; }
    const np = prog.slice(); np.splice(at, 0, line); if (GCMD[c].block) np.splice(at + 1, 0, { t: 'end' });
    setSel(at); save(np); sfx.place();
    if (GCMD[c].block) say(`${GCMD[c].tip} ${T('Эми кошкон буйруктарың ушул блоктун ичине түшөт. Сыртка чыгуу үчүн } сабын басып танда.', 'Теперь новые команды попадут внутрь этого блока. Чтобы выйти наружу, нажми и выбери строку }.')}`, 'idle');
  };
  const edit = (k, f) => { if (running) return; const np = prog.map(l => ({ ...l })); const ns = f(np); save(np); if (ns != null) setSel(ns); sfx.tick(); };
  const newMaze = () => { const L = Lv.current; if (!L.maze) return; meta.current.runSeed++; Lv.current = { ...L, ...makeMaze(L.seed + meta.current.runSeed * 977, L.maze) }; };
  const runProg = async () => {
    if (running) return;
    if (!prog.length) { say(T('Программа бош. Адегенде буйрук кош!', 'Программа пустая. Сначала добавь команду!'), 'think'); sfx.err(); return; }
    if (base.maxLines && prog.length > base.maxLines) { say(T(`Саптар өтө көп: ${prog.length}. Эң көп ${base.maxLines}. Цикл же функция колдон!`, `Слишком много строк: ${prog.length}. Максимум ${base.maxLines}. Используй цикл или функцию!`), 'sad'); sfx.err(); return; }
    const ast = gParse(prog), m = meta.current;
    if (base.maze && (m.runs = (m.runs || 0) + 1) > 1) newMaze();
    reset();
    if (ast.error) { setExec({ line: ast.line, err: true }); say(gT(ast.error), 'sad'); sfx.err(); m.fails++; return; }
    setRunning(true); const my = ++m.token, ms = [420, 240, 110][speed];
    say(base.maze ? T('Жаңы лабиринт! Иштетип жатам...', 'Новый лабиринт! Запускаю...') : T('Иштетип жатам...', 'Запускаю...'), 'think');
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
        if (!r2.win) { Lv.current = { ...base, ...alt }; reset(); m.fails++; sfx.err(); say(T(`Бул лабиринтте иштеди, бирок башкасында иштебей калды: ${GFAIL[r2.fail] || ''} Мына ошол лабиринт. Программа ар кандай лабиринтте иштеши керек — if менен текшер.`, `В этом лабиринте сработало, а в другом — нет: ${GFAIL[r2.fail] || ''} Вот тот лабиринт. Программа должна работать в любом лабиринте — проверяй через if.`), 'sad'); return; }
      }
    }
    if (result.win) {
      let got = prog.length <= base.par ? 3 : prog.length <= base.par + 2 ? 2 : 1; if (m.sol) got = 1;
      p.give('grid', i, got); sfx.win(); confetti(); G.current.v.forEach(v => { v.cheer = true; }); say(base.maze ? T('Желекке жеттик! Программа 6 түрдүү лабиринтте сыналды, баарында иштеди!', 'Дошли до флажка! Программу проверили в 6 разных лабиринтах — работает везде!') : T('Желекке жеттик! Ура!', 'Дошли до флажка! Ура!'), 'happy');
      setTimeout(() => setModal({ stars: got, title: got === 3 ? T('Эң кыска программа!', 'Самая короткая программа!') : T('Тапшырма аткарылды!', 'Задание выполнено!'), text: m.sol ? T('Чечимди көрүп жаздың, ошондуктан 1 жылдыз.', 'Ты подсмотрел решение, поэтому 1 звезда.') : got === 3 ? T(`${prog.length} сап менен жеттиң. Мыкты!`, `Дошёл за ${prog.length} строк. Отлично!`) : T(`${prog.length} сап колдондуң. Эң кыскасы ${base.par} сап.`, `Ты использовал ${prog.length} строк. Самое короткое — ${base.par}.`), onNext: () => go(`robot/${Math.min(249, i + 1)}`), onReplay: () => location.reload(), onMap: () => go('robot'), nextLabel: T(`${i + 2}-деңгээл →`, `Уровень ${i + 2} →`) }), 900);
      return;
    }
    m.fails++; sfx.err(); say((GFAIL[result.fail] || T('Ката', 'Ошибка')) + (m.fails >= 2 ? T(' «Кеңеш» баскычы жардам берет.', ' Поможет кнопка «Подсказка».') : ''), 'sad');
  };
  const hint = () => {
    const m = meta.current; m.hint++; const tips = TIPS[base.kind];
    if (m.hint <= tips.length) say(T('Кеңеш: ', 'Подсказка: ') + tips[m.hint - 1] + T(' Дагы бассаң, даяр чечимди көрсөтөм (анда 1 жылдыз берилет).', ' Нажмёшь ещё раз — покажу готовое решение (тогда будет 1 звезда).'), 'think');
    else { m.sol = true; const ind = indentOf(base.sol); say(T('Мына бир чечим. Аны өзүң терип көр:', 'Вот одно решение. Набери его сам:'), 'idle', base.sol.map((s, k) => '  '.repeat(ind[k]) + lineCode(s)).join('\n')); }
  };
  const ind = indentOf(prog);
  return (
    <div className="rgame">
      <div className="rleft">
        <div className={"sticker scene grid g3d" + (base.floors.length > 1 ? " tall" : "")} style={{ '--ar': ((base.floors[0].length * .85 + 2.2) * base.floors.length + (base.floors.length - 1) * 1.2) / (base.floors[0][0].length + 1) }}><canvas ref={cv} aria-label={T("Робот оюну: шахмат тактасы", "Игра с роботом: шахматная доска")} /><div className="hud"><span>{T(`${i + 1}-деңгээл`, `Уровень ${i + 1}`)} · {GKIND[base.kind].name}</span>{base.maze && <span className="rand">{T('Лабиринт ар жолу өзгөрөт', 'Лабиринт каждый раз новый')}</span>}{hud && <span>{hud}</span>}</div></div>
        <Guide bot={bot} />
        <div className="palette"><span className="lbl">{T('Кошуу:', 'Добавить:')}</span>{palette.map(c => <button key={c.t + c.bot} className="cmd" style={{ '--c': c.bot ? BOTC[1] : GCMD[c.t].c }} title={GCMD[c.t].tip} onClick={() => add(c)} dangerouslySetInnerHTML={{ __html: hl(GCMD[c.t].code({ n: c.t === 'for' ? 3 : 1, cond: c.t === 'while' ? '!robot.atGoal()' : '!robot.wallRight()', name: 'corner', bot: c.bot })) }} />)}</div>
      </div>
      <div className="rright">
        <div className="editor prog">
          <div className="ed-head"><span><b>robot.js</b></span><span className={'lim' + (base.maxLines && prog.length > base.maxLines ? ' over' : '')}>{base.maxLines ? `${prog.length} / ${base.maxLines} ${T('сап', 'стр.')}` : T(`${prog.length} сап · мыкты: ${base.par}`, `${prog.length} стр. · лучший: ${base.par}`)}</span></div>
          <div className="lines">{!prog.length && <div className="empty">{T('Программа бош. Төмөндөгү буйруктарды басып кош.', 'Программа пустая. Нажимай команды ниже, чтобы добавить.')}</div>}
            {prog.map((ln, k) => (
              <div key={k} className={'pl' + (k === sel ? ' sel' : '') + (exec.line === k ? (exec.err ? ' err' : ' exec') : '')}>
                <span className="gut"><span className="arr" />{k + 1}</span>
                <span className="code" style={{ paddingLeft: ind[k] * 2 + 'ch' }} onClick={() => !running && setSel(sel === k ? prog.length - 1 : k)}><span dangerouslySetInnerHTML={{ __html: hl(lineCode(ln)) }} />{exec.line === k && exec.info != null && <span className={'iv' + (exec.info === 'false' ? ' no' : '')}>{exec.info}</span>}</span>
                <span className="ctl">
                  {GCMD[ln.t].n && <><button aria-label={T("Азайт", "Меньше")} onClick={() => edit(k, np => { np[k].n = Math.max(1, np[k].n - 1); })}>−</button><button aria-label={T("Көбөйт", "Больше")} onClick={() => edit(k, np => { np[k].n = Math.min(9, np[k].n + 1); })}>+</button></>}
                  {GCMD[ln.t].cond && <button className="wide" aria-label={T("Шартты алмаштыр", "Сменить условие")} onClick={() => edit(k, np => { np[k].cond = GCONDS[(GCONDS.indexOf(np[k].cond) + 1) % GCONDS.length]; say(`${np[k].cond} — ${COND_TIP[np[k].cond]}`, 'idle'); })}>?</button>}
                  {GCMD[ln.t].name && <button className="wide" aria-label={T("Атын алмаштыр", "Сменить имя")} onClick={() => edit(k, np => { np[k].name = GFNAMES[(GFNAMES.indexOf(np[k].name) + 1) % GFNAMES.length]; })}>ab</button>}
                  {two && ln.bot != null && <button className="wide" aria-label={T("Роботту алмаштыр", "Сменить робота")} onClick={() => edit(k, np => { np[k].bot = np[k].bot ? 0 : 1; })}>1⇄2</button>}
                  {k > 0 && <button aria-label={T("Өйдө", "Вверх")} onClick={() => edit(k, np => { [np[k - 1], np[k]] = [np[k], np[k - 1]]; return k - 1; })}>↑</button>}
                  {k < prog.length - 1 && <button aria-label={T("Ылдый", "Вниз")} onClick={() => edit(k, np => { [np[k + 1], np[k]] = [np[k], np[k + 1]]; return k + 1; })}>↓</button>}
                  <button className="x" aria-label={T("Өчүр", "Удалить")} onClick={() => edit(k, np => { np.splice(k, 1); return Math.min(sel, np.length - 1); })}>✕</button>
                </span>
              </div>))}
          </div>
        </div>
        <div className="actions"><button className="btn mint run" disabled={running} onClick={runProg}>{T('▶ Иштет', '▶ Запустить')}</button><button className="btn sun" disabled={running} onClick={hint}>{T('Кеңеш', 'Подсказка')}</button><button className="btn" disabled={running} onClick={() => { save([]); setSel(-1); say(T('Программа тазаланды.', 'Программа очищена.'), 'idle'); }}>{T('Тазала', 'Очистить')}</button>{base.maze && <button className="btn" disabled={running} onClick={() => { newMaze(); reset(); say(T('Мына жаңы лабиринт!', 'Вот новый лабиринт!'), 'idle'); }}>{T('Жаңы лабиринт', 'Новый лабиринт')}</button>}<Speed speed={speed} setSpeed={setSpeed} /></div>
      </div>
      <ResultModal data={modal} onClose={() => setModal(null)} />
    </div>
  );
}
export default function Robot({ level }) {
  const p = useProgress();
  if (level != null) return <Level i={level} key={level} />;
  return <div className="mapwrap"><MapHead title={T("Робот оюну", "Игра с роботом")} sub={T("Шахмат тактасы: бурулуштар, тоскоолдуктар, флешка → компьютер, эки кабат, эки робот, for, function жана белгисиз лабиринттер.", "Шахматная доска: повороты, препятствия, флешка → компьютер, два этажа, два робота, for, function и неизвестные лабиринты.")} stars={p.stars.grid} onGo={i => go(`robot/${i}`)} /><LevelGrid stars={p.stars.grid} label={i => GKIND[gridLevel(i).kind].short} onOpen={i => go(`robot/${i}`)} /></div>;
}
