/* ================= GRID ROBOT: top-down board, turns, crates, flash drives, computers, two floors, two robots, mazes ================= */
import { rng } from '../lib/rng.js';
import { getLang } from '../lib/i18n.js';
/* Russian: texts are built in Kyrgyz and translated when shown */
const GRU = {
  'өйдө': 'вверх', 'оңго': 'вправо', 'ылдый': 'вниз', 'солго': 'влево',
  'Биринчи кадамдар': 'Первые шаги', 'жүрүү': 'ходьба', 'Бурулуштар': 'Повороты', 'бурулуш': 'повороты', 'Кутучалардын арасы': 'Между коробками', 'тоскоол': 'препятствия',
  'Флешка → компьютер': 'Флешка → компьютер', 'флешка': 'флешка', 'Эки кабат': 'Два этажа', 'кабат': 'этажи', 'Эки робот': 'Два робота', '2 робот': '2 робота',
  'Коридор: for': 'Коридор: for', 'Кайталанган бурулуш: function': 'Повторяющийся поворот: function', 'Эки флешка': 'Две флешки', '2 флешка': '2 флешки', 'Кабат + флешка': 'Этаж + флешка', 'кабат+флешка': 'этаж+флешка',
  'Белгисиз лабиринт: while + if': 'Неизвестный лабиринт: while + if', 'лабиринт': 'лабиринт',
  'Лабиринт ар иштеткенде өзгөрөт. «Оң колуңду дубалга тийгизип жүр» эрежеси: оң жак бош болсо оңго бурул, болбосо алдыга, алды бөгөлсө солго бурул.': 'Лабиринт меняется при каждом запуске. Правило «держи правую руку на стене»: если справа свободно — поверни вправо, иначе иди вперёд, а если впереди стена — поверни влево.',
  'Коридор бир эле формада кайталанат. Саптар чектелген — for колдон!': 'Коридор повторяется одинаково. Строк мало — используй for!',
  'Бир эле бурулуш (оңго → 1 кадам → солго) кайталанат, бирок ортосундагы аралыктар ар башка. Бурулушту function кылып жаз!': 'Один и тот же поворот (вправо → 1 шаг → влево) повторяется, но расстояния между ними разные. Запиши поворот как function!',
  'Флешканы алып (robot.pick()), компьютерге кара да, салып кой (robot.insert()).': 'Возьми флешку (robot.pick()), повернись к компьютеру и вставь её (robot.insert()).',
  'Эки флешканы тең компьютерлерге салып кой. Бир убакта бир гана флешка көтөрө аласың.': 'Вставь обе флешки в компьютеры. Нести можно только одну флешку за раз.',
  'Флешка 2-кабатта, компьютер 1-кабатта. Тепкич аркылуу өт!': 'Флешка на 2-м этаже, компьютер — на 1-м. Переходи по лестнице!',
  'Эки робот! Ар бири өз желегине (өз түсүндөгү) жетиши керек. Алар бири-бирине урунбасын.': 'Два робота! Каждый должен дойти до своего флажка (своего цвета). Они не должны столкнуться.',
  'Желек 2-кабатта. Тепкичке (S) бассаң, экинчи кабатка өтөсүң.': 'Флажок на 2-м этаже. Встанешь на лестницу (S) — перейдёшь на второй этаж.',
  'Роботту желекке жеткир. robot.forward(n) алдыга n кадам басат.': 'Доведи робота до флажка. robot.forward(n) делает n шагов вперёд.',
  'Робот караган тарапка гана басат. Бурулуу үчүн turnLeft() же turnRight().': 'Робот ходит только туда, куда смотрит. Чтобы повернуть — turnLeft() или turnRight().',
  'Кутучалар менен тумбочкалардан айланып өт.': 'Обойди коробки и тумбочки.',
  'Робот тоскоолдукка урунду! Ал караган тарапта дубал, кутуча же тумбочка бар.': 'Робот врезался в препятствие! Там, куда он смотрит, стена, коробка или тумбочка.',
  'Робот талаанын четинен чыгып кетмек болду!': 'Робот чуть не вышел за край поля!', 'Роботтор бири-бирине урунуп калды!': 'Роботы столкнулись друг с другом!',
  'robot.pick() бош жерде: бул клеткада флешка жок.': 'robot.pick() на пустом месте: в этой клетке нет флешки.',
  'Робот бир убакта бир гана флешка көтөрө алат. Адегенде колундагысын компьютерге сал.': 'Робот может нести только одну флешку. Сначала вставь ту, что в руке, в компьютер.',
  'robot.insert() иштебеди: робот компьютерге карап турушу керек.': 'robot.insert() не сработал: робот должен смотреть на компьютер.',
  'Колуңда флешка жок! Адегенде флешканы ал.': 'В руке нет флешки! Сначала возьми флешку.',
  'Программа өтө көп кадам жасады. Чексиз цикл болушу мүмкүн.': 'Программа сделала слишком много шагов. Возможно, бесконечный цикл.',
  'Программа бүттү, бирок тапшырма аткарылган жок.': 'Программа закончилась, но задание не выполнено.', 'Бардык флешкалар компьютерге салына элек.': 'Ещё не все флешки вставлены в компьютеры.',
};
const GRX = [
  [/^(\d+)-сап: функцияны эң сыртта түз\.$/, 'Строка $1: создавай функцию на самом верхнем уровне.'],
  [/^(\d+)-сап: (.+) эки жолу түзүлдү\.$/, 'Строка $1: $2 создана дважды.'],
  [/^(\d+)-сап: "\} else \{" if блогунун ичинде гана турат\.$/, 'Строка $1: "} else {" может стоять только внутри блока if.'],
  [/^(\d+)-сапта артык \} бар\.$/, 'В строке $1 лишняя }.'],
  [/^(\d+)-саптагы блок \} менен жабылган жок\.$/, 'Блок в строке $1 не закрыт }.'],
  [/^(\d+)-сап: (.+)\(\) деген функция түзүлгөн эмес\.$/, 'Строка $1: функция $2() не создана.'],
];
export const gT = s => { if (getLang() !== 'ru' || !s) return s; if (GRU[s]) return GRU[s]; for (const [re, to] of GRX) if (re.test(s)) return s.replace(re, to); return s; };

export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const DIRN_KY = ['өйдө', 'оңго', 'ылдый', 'солго'];
const DIRN = new Proxy(DIRN_KY, { get: (t, k) => (typeof t[k] === 'string' ? gT(t[k]) : t[k]) });
/* tiles: '.' floor, '#' wall, 'B' crate, 'C' cabinet, 'D' flash drive, 'P' computer, 'S' stairs, 'G' finish */
const SOLID = new Set(['#', 'B', 'C', 'P']);

export const GKIND = {
  walk: { get name() { return gT('Биринчи кадамдар'); }, get short() { return gT('жүрүү'); } },
  turns: { get name() { return gT('Бурулуштар'); }, get short() { return gT('бурулуш'); } },
  boxes: { get name() { return gT('Кутучалардын арасы'); }, get short() { return gT('тоскоол'); } },
  disk: { get name() { return gT('Флешка → компьютер'); }, get short() { return gT('флешка'); } },
  floors: { get name() { return gT('Эки кабат'); }, get short() { return gT('кабат'); } },
  two: { get name() { return gT('Эки робот'); }, get short() { return gT('2 робот'); } },
  loop: { get name() { return gT('Коридор: for'); }, get short() { return gT('for'); } },
  func: { get name() { return gT('Кайталанган бурулуш: function'); }, get short() { return gT('function'); } },
  disk2: { get name() { return gT('Эки флешка'); }, get short() { return gT('2 флешка'); } },
  floordisk: { get name() { return gT('Кабат + флешка'); }, get short() { return gT('кабат+флешка'); } },
  maze: { get name() { return gT('Белгисиз лабиринт: while + if'); }, get short() { return gT('лабиринт'); } },
};
export const GUNLOCK = [['walk', 0], ['turns', 1], ['boxes', 6], ['disk', 14], ['floors', 26], ['two', 38], ['loop', 50], ['func', 70], ['disk2', 90], ['floordisk', 105], ['maze', 120]];
export const GFROM = { fwd: 0, tr: 0, tl: 0, pick: 14, ins: 14, for: 50, end: 50, def: 70, call: 70, while: 120, if: 120, else: 120 };
export const GCONDS = ['!robot.atGoal()', 'robot.wallAhead()', '!robot.wallAhead()', 'robot.wallRight()', '!robot.wallRight()', 'robot.wallLeft()', 'robot.onDisk()'];
export const GFNAMES = ['corner', 'step', 'hop'];

const key = (f, x, y) => f * 10000 + y * 100 + x;
function emptyGrid(w, h, fill = '.') { return Array.from({ length: h }, () => Array(w).fill(fill)); }
const inside = (g, x, y) => y >= 0 && y < g.length && x >= 0 && x < g[0].length;

/* BFS over (floor, x, y) with stairs teleporting between floors */
function bfs(floors, from, isTarget, blocked = new Set()) {
  const q = [from], prev = new Map([[key(from.f, from.x, from.y), null]]);
  while (q.length) {
    const c = q.shift();
    if (isTarget(c)) { const path = []; let k = key(c.f, c.x, c.y), n = c; while (n) { path.unshift(n); const p = prev.get(key(n.f, n.x, n.y)); n = p; } return path; }
    for (let d = 0; d < 4; d++) {
      const nx = c.x + DX[d], ny = c.y + DY[d], g = floors[c.f];
      if (!inside(g, nx, ny) || SOLID.has(g[ny][nx]) || blocked.has(key(c.f, nx, ny))) continue;
      let n = { f: c.f, x: nx, y: ny };
      if (g[ny][nx] === 'S' && floors.length > 1) n = { f: 1 - c.f, x: nx, y: ny, via: true };
      const k = key(n.f, n.x, n.y); if (prev.has(k)) continue;
      prev.set(k, c); q.push(n);
    }
  }
  return null;
}
/* path → commands, starting with a given direction. returns { ops, dir } */
function pathOps(path, dir, bot) {
  const ops = []; let d = dir;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    const nd = [0, 1, 2, 3].find(k => a.x + DX[k] === b.x && a.y + DY[k] === b.y);
    const turn = (nd - d + 4) % 4;
    if (turn === 1) ops.push({ t: 'tr', bot }); else if (turn === 3) ops.push({ t: 'tl', bot }); else if (turn === 2) ops.push({ t: 'tr', bot }, { t: 'tr', bot });
    d = nd;
    const last = ops[ops.length - 1];
    if (last && last.t === 'fwd' && last.bot === bot) last.n++; else ops.push({ t: 'fwd', n: 1, bot });
  }
  return { ops, dir: d };
}
function faceOps(dir, target, bot) { const turn = (target - dir + 4) % 4; return turn === 1 ? [{ t: 'tr', bot }] : turn === 3 ? [{ t: 'tl', bot }] : turn === 2 ? [{ t: 'tr', bot }, { t: 'tr', bot }] : []; }
const splitFwd = ops => ops.flatMap(o => o.t === 'fwd' && o.n > 9 ? [{ ...o, n: 9 }, { ...o, n: o.n - 9 }] : [o]);

function freeCells(floors, f, taken) { const out = []; floors[f].forEach((row, y) => row.forEach((c, x) => { if (c === '.' && !taken.has(key(f, x, y))) out.push({ f, x, y }); })); return out; }
function scatter(r, g, n, chars, keep) { for (let i = 0; i < n; i++) { const x = r.int(0, g[0].length - 1), y = r.int(0, g.length - 1); if (g[y][x] === '.' && !keep.has(key(0, x, y))) g[y][x] = r.pick(chars); } }

/* ---------- maze (random every run) ---------- */
export function makeMaze(seed, size) {
  const r = rng(seed), n = size % 2 ? size : size + 1, g = emptyGrid(n, n, '#');
  const st = [[1, 1]]; g[1][1] = '.';
  while (st.length) {
    const [x, y] = st[st.length - 1];
    const nb = r.shuffle([0, 1, 2, 3].map(d => [x + DX[d] * 2, y + DY[d] * 2, d])).filter(([a, b]) => a > 0 && b > 0 && a < n - 1 && b < n - 1 && g[b][a] === '#');
    if (!nb.length) { st.pop(); continue; }
    const [a, b, d] = nb[0]; g[y + DY[d]][x + DX[d]] = '.'; g[b][a] = '.'; st.push([a, b]);
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (g[y][x] === '#' && r() < .35) g[y][x] = r.pick(['#', 'B', 'C']);
  g[n - 2][n - 2] = 'G';
  return { floors: [g], robots: [{ f: 0, x: 1, y: 1, dir: 1 }], goals: [{ f: 0, x: n - 2, y: n - 2, bot: 0 }] };
}
export const MAZE_SOL = [
  { t: 'while', cond: '!robot.atGoal()' },
  { t: 'if', cond: '!robot.wallRight()' }, { t: 'tr', bot: 0 }, { t: 'fwd', n: 1, bot: 0 },
  { t: 'else' }, { t: 'if', cond: '!robot.wallAhead()' }, { t: 'fwd', n: 1, bot: 0 }, { t: 'else' }, { t: 'tl', bot: 0 }, { t: 'end' }, { t: 'end' },
  { t: 'end' },
];

/* ---------- level generator ---------- */
function genOne(k, kind, salt) {
  const r = rng(k * 15485863 + salt * 7919 + 11), d = Math.min(1, k / 230);
  const L = { k, kind, goalText: '', maxLines: null };
  if (kind === 'maze') {
    const size = 7 + 2 * Math.max(0, Math.min(2, Math.floor((k - 120) / 45)));
    L.maze = size; L.seed = k * 97 + salt; Object.assign(L, makeMaze(L.seed, size)); L.sol = MAZE_SOL.map(o => ({ ...o })); L.par = L.sol.length;
    L.goalText = 'Лабиринт ар иштеткенде өзгөрөт. «Оң колуңду дубалга тийгизип жүр» эрежеси: оң жак бош болсо оңго бурул, болбосо алдыга, алды бөгөлсө солго бурул.';
    return L;
  }
  if (kind === 'loop' || kind === 'func') {
    // corridor built from a repeated motif; every other cell is blocked
    const cells = [], ops = [];
    let x = 0, y = 0, dir = 1; cells.push([x, y]);
    const go = n => { for (let i = 0; i < n; i++) { x += DX[dir]; y += DY[dir]; cells.push([x, y]); } };
    let sol;
    if (kind === 'loop') {
      const a = r.int(1, 3), b = r.int(1, 2), m = r.int(3, 3 + Math.floor(d * 3)), zig = d > .45 && r() < .5;
      const body = zig ? [{ t: 'fwd', n: a, bot: 0 }, { t: 'tr', bot: 0 }, { t: 'fwd', n: b, bot: 0 }, { t: 'tr', bot: 0 }, { t: 'fwd', n: a, bot: 0 }, { t: 'tl', bot: 0 }, { t: 'fwd', n: b, bot: 0 }, { t: 'tl', bot: 0 }] : [{ t: 'fwd', n: a, bot: 0 }, { t: 'tr', bot: 0 }, { t: 'fwd', n: b, bot: 0 }, { t: 'tl', bot: 0 }];
      const reps = zig ? Math.max(2, m - 1) : m;
      for (let i = 0; i < reps; i++) for (const o of body) { if (o.t === 'fwd') go(o.n); else dir = (dir + (o.t === 'tr' ? 1 : 3)) % 4; }
      const tail = r.int(1, 2); go(tail);
      sol = [{ t: 'for', n: reps }, ...body.map(o => ({ ...o })), { t: 'end' }, { t: 'fwd', n: tail, bot: 0 }];
    } else {
      const name = r.pick(GFNAMES), m = r.int(4, 5), gaps = Array.from({ length: m + 1 }, () => r.int(1, 3));
      const body = [{ t: 'tr', bot: 0 }, { t: 'fwd', n: 1, bot: 0 }, { t: 'tl', bot: 0 }];
      sol = [{ t: 'def', name }, ...body.map(o => ({ ...o })), { t: 'end' }];
      for (let i = 0; i < m; i++) { go(gaps[i]); sol.push({ t: 'fwd', n: gaps[i], bot: 0 }); dir = 2; go(1); dir = 1; sol.push({ t: 'call', name }); }
      go(gaps[m]); sol.push({ t: 'fwd', n: gaps[m], bot: 0 });
    }
    const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]), mx = Math.min(...xs) - 1, my = Math.min(...ys) - 1;
    const w = Math.max(...xs) - mx + 2, h = Math.max(...ys) - my + 2, g = emptyGrid(w, h, '#');
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (r() < .4) g[yy][xx] = r.pick(['B', 'C', '#']);
    cells.forEach(([cx, cy]) => { g[cy - my][cx - mx] = '.'; });
    const [ex, ey] = cells[cells.length - 1]; g[ey - my][ex - mx] = 'G';
    Object.assign(L, { floors: [g], robots: [{ f: 0, x: -mx, y: -my, dir: 1 }], goals: [{ f: 0, x: ex - mx, y: ey - my, bot: 0 }], sol, par: sol.length, maxLines: sol.length + 1 });
    L.goalText = kind === 'loop' ? 'Коридор бир эле формада кайталанат. Саптар чектелген — for колдон!' : 'Бир эле бурулуш (оңго → 1 кадам → солго) кайталанат, бирок ортосундагы аралыктар ар башка. Бурулушту function кылып жаз!';
    return L;
  }
  // open boards
  const size = kind === 'walk' ? r.int(4, 5) : Math.min(10, 5 + Math.floor(d * 6) + r.int(0, 1));
  const w = size, h = kind === 'walk' ? r.int(3, 4) : Math.max(4, size - r.int(0, 1));
  const nf = kind === 'floors' || kind === 'floordisk' ? 2 : 1;
  const floors = Array.from({ length: nf }, () => emptyGrid(w, h));
  const taken = new Set();
  const robots = [], goals = [];
  const start = { f: 0, x: r.int(0, w - 1), y: r.int(0, h - 1), dir: r.int(0, 3) };
  if (kind === 'walk') { start.x = 0; start.y = r.int(0, h - 1); start.dir = 1; }
  robots.push(start); taken.add(key(0, start.x, start.y));
  if (nf === 2) { const sx = r.int(1, w - 2), sy = r.int(1, h - 2); if (!taken.has(key(0, sx, sy))) { floors[0][sy][sx] = 'S'; floors[1][sy][sx] = 'S'; taken.add(key(0, sx, sy)); taken.add(key(1, sx, sy)); L.stairs = { x: sx, y: sy }; } else return null; }
  const obst = kind === 'walk' ? 0 : kind === 'turns' ? r.int(0, 2) : Math.round(w * h * (.12 + d * .14));
  floors.forEach((g, f) => { const keep = new Set([...taken].filter(t => Math.floor(t / 10000) === f).map(t => t % 10000)); for (let i = 0; i < obst; i++) { const x = r.int(0, w - 1), y = r.int(0, h - 1); if (g[y][x] === '.' && !keep.has(y * 100 + x)) g[y][x] = r.pick(['B', 'B', 'C', '#']); } });
  const pickFree = f => { const c = freeCells(floors, f, taken); if (!c.length) return null; const p = r.pick(c); taken.add(key(p.f, p.x, p.y)); return p; };
  let ops = [], dir = start.dir, pos = start;
  const travel = (to, bot = 0, blocked) => { const p = bfs(floors, pos, c => c.f === to.f && c.x === to.x && c.y === to.y, blocked); if (!p) return false; const res = pathOps(p, dir, bot); ops.push(...res.ops); dir = res.dir; pos = to; return true; };
  const deliver = (diskF, compF) => {
    const dk = pickFree(diskF); if (!dk) return false; floors[diskF][dk.y][dk.x] = 'D';
    const cp = pickFree(compF); if (!cp) return false; floors[compF][cp.y][cp.x] = 'P';
    if (!travel(dk)) return false; ops.push({ t: 'pick', bot: 0 });
    const p = bfs(floors, pos, c => c.f === compF && [0, 1, 2, 3].some(k => c.x + DX[k] === cp.x && c.y + DY[k] === cp.y));
    if (!p) return false; const res = pathOps(p, dir, 0); ops.push(...res.ops); dir = res.dir; pos = p[p.length - 1];
    const face = [0, 1, 2, 3].find(k => pos.x + DX[k] === cp.x && pos.y + DY[k] === cp.y);
    ops.push(...faceOps(dir, face, 0)); dir = face; ops.push({ t: 'ins', bot: 0 }); return true;
  };
  if (kind === 'disk' || kind === 'disk2') { if (!deliver(0, 0)) return null; if (kind === 'disk2' && !deliver(0, 0)) return null; L.goalText = kind === 'disk' ? 'Флешканы алып (robot.pick()), компьютерге кара да, салып кой (robot.insert()).' : 'Эки флешканы тең компьютерлерге салып кой. Бир убакта бир гана флешка көтөрө аласың.'; }
  else if (kind === 'floordisk') { if (!deliver(1, 0)) return null; L.goalText = 'Флешка 2-кабатта, компьютер 1-кабатта. Тепкич аркылуу өт!'; }
  else {
    const gf = nf === 2 ? 1 : 0, gl = kind === 'walk' ? { f: 0, x: r.int(2, w - 1), y: start.y } : pickFree(gf); if (!gl) return null; taken.add(key(gl.f, gl.x, gl.y));
    floors[gf][gl.y][gl.x] = 'G'; goals.push({ f: gf, x: gl.x, y: gl.y, bot: 0 });
    if (Math.abs(gl.x - start.x) + Math.abs(gl.y - start.y) < Math.min(3, w - 1)) return null;
    if (kind === 'two') {
      const s2 = pickFree(0); if (!s2) return null; s2.dir = r.int(0, 3); robots.push(s2);
      if (!travel(gl, 0, new Set([key(0, s2.x, s2.y)]))) return null;
      const g2 = pickFree(0); if (!g2) return null; floors[0][g2.y][g2.x] = 'G'; goals.push({ f: 0, x: g2.x, y: g2.y, bot: 1 });
      const p2 = bfs(floors, s2, c => c.x === g2.x && c.y === g2.y, new Set([key(0, gl.x, gl.y)]));
      if (!p2) return null; ops.push(...pathOps(p2, s2.dir, 1).ops);
      L.goalText = 'Эки робот! Ар бири өз желегине (өз түсүндөгү) жетиши керек. Алар бири-бирине урунбасын.';
    } else {
      if (!travel(gl)) return null;
      L.goalText = nf === 2 ? 'Желек 2-кабатта. Тепкичке (S) бассаң, экинчи кабатка өтөсүң.' : kind === 'walk' ? 'Роботту желекке жеткир. robot.forward(n) алдыга n кадам басат.' : kind === 'turns' ? 'Робот караган тарапка гана басат. Бурулуу үчүн turnLeft() же turnRight().' : 'Кутучалар менен тумбочкалардан айланып өт.';
    }
  }
  if (ops.length < (kind === 'walk' ? 1 : 3)) return null;
  const sol = splitFwd(ops);
  Object.assign(L, { floors, robots, goals, sol, par: sol.length });
  return L;
}
function buildGrid(N = 250) {
  const out = [], seen = new Set(), used = new Map(), recent = [];
  for (let k = 0; k < N; k++) {
    const intro = GUNLOCK.find(([, at]) => at === k);
    const unl = GUNLOCK.filter(([t, at]) => at <= k && !(t === 'walk' && k > 3)).map(([t, at]) => ({ t, at }));
    const na = Math.min(3, unl.length - 1), avoid = na > 0 ? recent.slice(-na) : [], newest = unl[unl.length - 1];
    let order = intro ? [intro[0]] : unl.filter(x => !avoid.includes(x.t)).sort((a, b) => (used.get(a.t) || 0) - (used.get(b.t) || 0) || b.at - a.at).map(x => x.t);
    if (!intro && newest && k - newest.at < 15 && k % 3 === 1 && !avoid.includes(newest.t)) order = [newest.t, ...order.filter(t => t !== newest.t)];
    let L = null;
    for (const t of order) { for (let s = 0; s < 200 && !L; s++) { const c = genOne(k, t, s); if (!c || !gSim(c, c.sol).win) continue; const sig = c.maze ? 'maze' + c.seed : JSON.stringify(c.floors) + JSON.stringify(c.robots); if (seen.has(sig)) continue; seen.add(sig); L = c; } if (L) break; }
    used.set(L.kind, (used.get(L.kind) || 0) + 1); recent.push(L.kind); out.push(L);
  }
  return out;
}
let GRID = null;
export const gridLevel = k => (GRID || (GRID = buildGrid()))[k];
export const gridLevels = () => GRID || (GRID = buildGrid());

/* ---------- engine ---------- */
export const GFAIL = new Proxy({
  wall: 'Робот тоскоолдукка урунду! Ал караган тарапта дубал, кутуча же тумбочка бар.',
  edge: 'Робот талаанын четинен чыгып кетмек болду!',
  robot: 'Роботтор бири-бирине урунуп калды!',
  nodisk: 'robot.pick() бош жерде: бул клеткада флешка жок.',
  full: 'Робот бир убакта бир гана флешка көтөрө алат. Адегенде колундагысын компьютерге сал.',
  nocomp: 'robot.insert() иштебеди: робот компьютерге карап турушу керек.',
  empty: 'Колуңда флешка жок! Адегенде флешканы ал.',
  infinite: 'Программа өтө көп кадам жасады. Чексиз цикл болушу мүмкүн.',
  notReached: 'Программа бүттү, бирок тапшырма аткарылган жок.',
  disks: 'Бардык флешкалар компьютерге салына элек.',
}, { get: (t, k) => gT(t[k]) });
export function gParse(prog) {
  const root = { body: [] }, stack = [root], defs = {};
  const top = () => stack[stack.length - 1];
  const push = nd => { const t = top(); (t.inElse ? t.elseBody : t.body).push(nd); };
  for (let i = 0; i < prog.length; i++) {
    const l = prog[i];
    if (l.t === 'for' || l.t === 'while' || l.t === 'if') { const nd = { ...l, line: i, body: [] }; push(nd); stack.push(nd); }
    else if (l.t === 'def') { if (stack.length > 1) return { error: `${i + 1}-сап: функцияны эң сыртта түз.`, line: i }; if (defs[l.name]) return { error: `${i + 1}-сап: ${l.name} эки жолу түзүлдү.`, line: i }; const nd = { ...l, line: i, body: [] }; defs[l.name] = nd; push(nd); stack.push(nd); }
    else if (l.t === 'else') { const t = top(); if (t.t !== 'if' || t.inElse) return { error: `${i + 1}-сап: "} else {" if блогунун ичинде гана турат.`, line: i }; t.inElse = true; t.elseBody = []; t.elseLine = i; }
    else if (l.t === 'end') { if (stack.length < 2) return { error: `${i + 1}-сапта артык } бар.`, line: i }; stack.pop(); }
    else push({ ...l, line: i });
  }
  if (stack.length > 1) { const o = top(); return { error: `${o.line + 1}-саптагы блок } менен жабылган жок.`, line: o.line }; }
  const chk = b => { for (const nd of b) { if (nd.t === 'call' && !defs[nd.name]) return nd; for (const s of [nd.body, nd.elseBody]) if (s) { const x = chk(s); if (x) return x; } } return null; };
  const bad = chk(root.body); if (bad) return { error: `${bad.line + 1}-сап: ${bad.name}() деген функция түзүлгөн эмес.`, line: bad.line };
  return { body: root.body, defs };
}
export function gState(L) {
  return { floors: L.floors.map(g => g.map(row => row.slice())), bots: L.robots.map(b => ({ ...b, carry: false })), goals: L.goals, inserted: 0, needDisks: L.floors.reduce((s, g) => s + g.flat().filter(c => c === 'D').length, 0) };
}
const cellAt = (s, f, x, y) => inside(s.floors[f], x, y) ? s.floors[f][y][x] : null;
export function gCond(s, cond) {
  const b = s.bots[0], ah = (d) => { const nx = b.x + DX[d], ny = b.y + DY[d]; const c = cellAt(s, b.f, nx, ny); return c == null || SOLID.has(c); };
  switch (cond) {
    case '!robot.atGoal()': return !s.goals.some(g => g.bot === 0 && g.f === b.f && g.x === b.x && g.y === b.y);
    case 'robot.wallAhead()': return ah(b.dir);
    case '!robot.wallAhead()': return !ah(b.dir);
    case 'robot.wallRight()': return ah((b.dir + 1) % 4);
    case '!robot.wallRight()': return !ah((b.dir + 1) % 4);
    case 'robot.wallLeft()': return ah((b.dir + 3) % 4);
    case 'robot.onDisk()': return cellAt(s, b.f, b.x, b.y) === 'D';
  }
  return false;
}
const done = s => s.inserted >= s.needDisks && s.goals.every(g => { const b = s.bots[g.bot]; return b.f === g.f && b.x === g.x && b.y === g.y; });
function* gAct(s, a) {
  const bi = a.bot || 0, b = s.bots[bi];
  if (!b) return { fail: 'notReached' };
  if (a.t === 'tl' || a.t === 'tr') { const from = b.dir; b.dir = (b.dir + (a.t === 'tr' ? 1 : 3)) % 4; yield { e: 'turn', bot: bi, from, to: b.dir, dirRight: a.t === 'tr' }; return null; }
  if (a.t === 'fwd') {
    for (let i = 0; i < a.n; i++) {
      const nx = b.x + DX[b.dir], ny = b.y + DY[b.dir], c = cellAt(s, b.f, nx, ny);
      if (c == null) { yield { e: 'bump', bot: bi }; return { fail: 'edge' }; }
      if (SOLID.has(c)) { yield { e: 'bump', bot: bi }; return { fail: 'wall' }; }
      if (s.bots.some((o, j) => j !== bi && o.f === b.f && o.x === nx && o.y === ny)) { yield { e: 'bump', bot: bi }; return { fail: 'robot' }; }
      const from = { f: b.f, x: b.x, y: b.y }; b.x = nx; b.y = ny;
      yield { e: 'move', bot: bi, from, to: { f: b.f, x: nx, y: ny } };
      if (c === 'S' && s.floors.length > 1) { b.f = 1 - b.f; yield { e: 'floor', bot: bi, to: b.f }; }
      if (done(s)) return { win: true };
    }
    return null;
  }
  if (a.t === 'pick') { const c = cellAt(s, b.f, b.x, b.y); if (c !== 'D') return { fail: 'nodisk' }; if (b.carry) return { fail: 'full' }; s.floors[b.f][b.y][b.x] = '.'; b.carry = true; yield { e: 'pick', bot: bi }; return null; }
  if (a.t === 'ins') {
    const nx = b.x + DX[b.dir], ny = b.y + DY[b.dir];
    if (cellAt(s, b.f, nx, ny) !== 'P') return { fail: 'nocomp' };
    if (!b.carry) return { fail: 'empty' };
    b.carry = false; s.inserted++; s.floors[b.f][ny][nx] = 'p'; yield { e: 'insert', bot: bi, x: nx, y: ny, f: b.f };
    if (done(s)) return { win: true };
    return null;
  }
  return null;
}
export function* gRun(ast, s) {
  let steps = 0, depth = 0;
  function* block(body) { for (const nd of body) { const r = yield* node(nd); if (r) return r; } return null; }
  function* node(nd) {
    if (++steps > 6000) return { fail: 'infinite' };
    switch (nd.t) {
      case 'def': return null;
      case 'for': for (let i = 0; i < nd.n; i++) { yield { line: nd.line, loopI: i }; const r = yield* block(nd.body); if (r) return r; } return null;
      case 'while': for (;;) { if (++steps > 6000) return { fail: 'infinite' }; const v = gCond(s, nd.cond); yield { line: nd.line, cond: v }; if (!v) return null; const r = yield* block(nd.body); if (r) return r; }
      case 'if': { const v = gCond(s, nd.cond); yield { line: nd.line, cond: v }; if (v) return yield* block(nd.body); if (nd.elseBody) { yield { line: nd.elseLine }; return yield* block(nd.elseBody); } return null; }
      case 'call': { if (depth > 30) return { fail: 'infinite' }; yield { line: nd.line }; depth++; const r = yield* block(ast.defs[nd.name].body); depth--; return r; }
      default: yield { line: nd.line, act: true }; return yield* gAct(s, nd);
    }
  }
  const r = yield* block(ast.body);
  if (r) return r;
  if (done(s)) return { win: true };
  return { fail: s.inserted < s.needDisks ? 'disks' : 'notReached' };
}
export function gSim(L, prog, alt) {
  const ast = gParse(prog); if (ast.error) return { fail: 'parse' };
  const s = gState(alt || L), g = gRun(ast, s); let n; while (!(n = g.next()).done) { /* run */ }
  return n.value;
}
export { DIRN };
