import { rng } from '../lib/rng.js';
const N_LEVELS = 250;
const RTYPE = {
  walk: { name: 'Биринчи кадамдар', short: 'жүрүү' },
  jump: { name: 'Секир!', short: 'секирүү' },
  stairs: { name: 'Тепкичтер', short: 'тепкич' },
  gems: { name: 'Кристалл чогулт', short: 'кристалл' },
  mix: { name: 'Аралаш жол', short: 'аралаш' },
  key: { name: 'Ачкыч жана эшик', short: 'ачкыч' },
  lever: { name: 'Рычаг жана көпүрө', short: 'рычаг' },
  loop: { name: 'Кайтала: for', short: 'for' },
  func: { name: 'Өз буйругуң: function', short: 'function' },
  while: { name: 'Марага чейин: while', short: 'while' },
  rpits: { name: 'Белгисиз жол: чуңкурлар', short: 'if · чуңкур' },
  rsteps: { name: 'Белгисиз жол: тепкичтер', short: 'if · тепкич' },
  rgems: { name: 'Белгисиз жол: кристаллдар', short: 'if · кристалл' },
  rmix: { name: 'Белгисиз жол: баары', short: 'if · баары' },
};
const RFROM = { right: 0, jump: 3, left: 8, take: 18, press: 42, for: 52, end: 52, def: 75, call: 75, while: 95, if: 115, else: 115 };
const CONDS = ['!robot.atFlag()', 'robot.pitAhead()', 'robot.stepAhead()', 'robot.spikeAhead()', 'robot.gemHere()'];
const FNAMES = ['hop', 'climb', 'grab'];

function robotType(k, r) {
  if (k < 5) return 'walk'; if (k < 15) return 'jump'; if (k < 25) return 'stairs'; if (k < 35) return 'gems'; if (k < 45) return 'mix';
  if (k < 55) return 'key'; if (k < 65) return 'lever'; if (k < 85) return 'loop';
  if (k < 100) return r.pick(['loop', 'key', 'lever', 'mix', 'stairs']);
  if (k < 115) return 'func'; if (k < 130) return 'while';
  if (k < 140) return 'rpits'; if (k < 150) return 'rsteps'; if (k < 160) return 'rgems'; if (k < 170) return 'rmix';
  return r.pick(['jump', 'stairs', 'gems', 'mix', 'key', 'lever', 'loop', 'loop', 'func', 'while', 'rpits', 'rsteps', 'rgems', 'rmix']);
}
function RB() {
  const cols = [], ops = []; let h = 1;
  const b = {
    cols, ops, get h() { return h; },
    pad() { cols.push({ h }); },
    walk(a) { for (let i = 0; i < a; i++) cols.push({ h }); if (a) ops.push({ t: 'right', n: a }); },
    pit() { cols.push({ h: 0 }); cols.push({ h }); ops.push({ t: 'jump' }); },
    spike() { cols.push({ h, it: 'spike' }); cols.push({ h }); ops.push({ t: 'jump' }); },
    up() { h++; cols.push({ h }); ops.push({ t: 'jump' }); },
    down() { h--; cols.push({ h }); ops.push({ t: 'right', n: 1 }); },
    gem() { cols.push({ h, it: 'gem' }); ops.push({ t: 'right', n: 1 }, { t: 'take' }); },
    lever(w) { cols.push({ h, it: 'lever' }); ops.push({ t: 'right', n: 1 }, { t: 'press' }); for (let i = 0; i < w; i++) cols.push({ h: 0, bridge: h }); cols.push({ h }); ops.push({ t: 'right', n: w + 1 }); },
    door() { cols.push({ h, it: 'door' }); ops.push({ t: 'right', n: 1 }); },
    flag() { cols.push({ h, it: 'flag' }); ops.push({ t: 'right', n: 1 }); cols.push({ h }); },
    can(o) { return o === 'up' ? h < 3 : o === 'down' ? h > 1 : true; },
    do(o) { b[o](); },
  };
  return b;
}
const mergeOps = list => { const out = []; for (const c of list) { const last = out[out.length - 1]; if (c.t === 'right' && last && last.t === 'right') last.n += c.n; else out.push({ ...c }); } return out; };

const RAND_SOL = {
  rpits: [{ t: 'while', cond: '!robot.atFlag()' }, { t: 'if', cond: 'robot.pitAhead()' }, { t: 'jump' }, { t: 'else' }, { t: 'right', n: 1 }, { t: 'end' }, { t: 'end' }],
  rsteps: [{ t: 'while', cond: '!robot.atFlag()' }, { t: 'if', cond: 'robot.stepAhead()' }, { t: 'jump' }, { t: 'else' }, { t: 'right', n: 1 }, { t: 'end' }, { t: 'end' }],
  rgems: [{ t: 'while', cond: '!robot.atFlag()' }, { t: 'if', cond: 'robot.gemHere()' }, { t: 'take' }, { t: 'end' }, { t: 'right', n: 1 }, { t: 'end' }],
  rmix: [{ t: 'while', cond: '!robot.atFlag()' }, { t: 'if', cond: 'robot.gemHere()' }, { t: 'take' }, { t: 'end' }, { t: 'if', cond: 'robot.pitAhead()' }, { t: 'jump' }, { t: 'else' }, { t: 'right', n: 1 }, { t: 'end' }, { t: 'end' }],
};
function makeRandomCols(kind, seed) {
  const r = rng(seed), cols = [{ h: 1 }, { h: 1 }]; let h = 1;
  const len = r.int(11, 18);
  let i = 0, lastPit = true;
  while (i < len) {
    if ((kind === 'rpits' || kind === 'rmix') && !lastPit && r() < .38) { cols.push({ h: 0 }); cols.push({ h, it: kind === 'rmix' && r() < .3 ? 'gem' : undefined }); i += 2; lastPit = true; continue; }
    lastPit = false;
    if (kind === 'rsteps') { const x = r(); if (x < .3 && h < 3) h++; else if (x < .55 && h > 1) h--; }
    const gem = (kind === 'rgems' || kind === 'rmix') && r() < .35;
    cols.push({ h, it: gem ? 'gem' : undefined }); i++;
  }
  cols.push({ h, it: 'flag' }); cols.push({ h });
  cols.forEach(c => { if (!c.it) delete c.it; });
  return cols;
}
function genRobot(k, forced, salt = 0) {
  const r = rng(k * 104729 + 7 + salt * 7919), type = forced || robotType(k, r), d = Math.min(1, k / 220);
  const L = { k, type, goal: 'flag', dir: 1, mirror: false, random: null, maxLines: null };
  if (type[0] === 'r' && RAND_SOL[type]) {
    L.random = type; L.seed = k * 31 + 1; L.cols = makeRandomCols(type, L.seed); L.start = 1;
    L.goal = type === 'rgems' || type === 'rmix' ? 'gems' : 'flag';
    L.sol = RAND_SOL[type].map(o => ({ ...o })); L.par = L.sol.length;
    return L;
  }
  const b = RB(); let start, pre = [];
  const std = () => { b.pad(); start = b.cols.length; b.pad(); };
  const obsFor = list => list.filter(o => b.can(o));
  const segs = (n, list, walkMax = 3) => { for (let s = 0; s < n && b.cols.length < 26; s++) { b.walk(r.int(s === 0 ? 1 : 0, walkMax)); b.do(r.pick(obsFor(list))); } };
  let sol;
  if (type === 'walk') { std(); b.walk(r.int(1, Math.min(8, 3 + k))); b.flag(); }
  else if (type === 'jump') { std(); segs(Math.max(1, Math.min(5, 1 + Math.floor((k - 3) / 3))), k >= 8 ? ['pit', 'spike'] : ['pit']); b.walk(r.int(0, 2)); b.flag(); }
  else if (type === 'stairs') { std(); segs(r.int(3, 6), k >= 20 ? ['up', 'up', 'down', 'pit'] : ['up', 'up', 'down'], 2); while (b.h > 1 && r() < .5) b.down(); b.walk(r.int(0, 2)); b.flag(); }
  else if (type === 'gems') { L.goal = 'gems'; std(); segs(r.int(2, 4), k >= 30 ? ['gem', 'gem', 'pit'] : ['gem']); b.walk(r.int(0, 2)); b.flag(); }
  else if (type === 'mix') { L.goal = r() < .5 ? 'gems' : 'flag'; std(); segs(r.int(3, 6), L.goal === 'gems' ? ['pit', 'spike', 'up', 'down', 'gem', 'gem'] : ['pit', 'spike', 'up', 'down'], 2); b.walk(r.int(0, 1)); b.flag(); }
  else if (type === 'key') {
    const kL = r.int(1, 2); b.cols.push({ h: 1, it: 'key' }); for (let i = 1; i < kL; i++) b.pad(); start = b.cols.length; b.pad();
    pre = [{ t: 'left', n: kL }, { t: 'right', n: kL }];
    segs(r.int(1, 3), ['pit', 'spike', 'up', 'down'], 2); while (b.h > 1) b.down(); b.walk(r.int(0, 1)); b.door(); b.flag();
  }
  else if (type === 'lever') {
    std(); if (r() < .5) segs(1, ['pit', 'spike'], 2); else b.walk(r.int(1, 2));
    b.lever(r.int(2, 3)); if (k >= 60 && r() < .5) segs(1, ['pit', 'up'], 2); b.walk(r.int(0, 2)); b.flag();
  }
  else if (type === 'loop' || type === 'while') {
    std(); if (type === 'loop') b.walk(r.int(0, 2));
    const motifs = type === 'while' ? ['walkpit', 'hill', 'walkspike'] : (k < 75 ? ['walkpit', 'walkspike', 'walkgem'] : ['walkpit', 'walkspike', 'walkgem', 'hill', 'pitgem', 'hillgem']);
    const mot = r.pick(motifs), a = r.int(1, 2);
    if (mot.includes('gem')) L.goal = 'gems';
    const run = () => ({
      walkpit: () => { b.walk(a); b.pit(); }, walkspike: () => { b.walk(a); b.spike(); }, walkgem: () => { b.walk(a); b.gem(); },
      hill: () => { b.up(); b.down(); }, pitgem: () => { b.pit(); b.gem(); }, hillgem: () => { b.up(); b.gem(); b.down(); },
    })[mot]();
    const pre0 = b.ops.length; run(); const body = mergeOps(b.ops.slice(pre0));
    let m = r.int(type === 'while' ? 4 : 3, type === 'while' ? 7 : 3 + Math.floor(d * 3));
    for (let i = 1; i < m && b.cols.length < 27; i++) run();
    const times = Math.round((b.ops.length - pre0) / opsLen(mot));
    const before = mergeOps(b.ops.slice(0, pre0));
    if (type === 'while') {
      b.cols[b.cols.length - 1].it = 'flag'; b.pad();
      sol = [...before, { t: 'while', cond: '!robot.atFlag()' }, ...body, { t: 'end' }];
    } else {
      b.walk(r.int(0, 2)); b.flag();
      const post = mergeOps(b.ops.slice(pre0 + times * opsLen(mot)));
      sol = [...before, { t: 'for', n: times }, ...body, { t: 'end' }, ...post];
    }
    L.maxLines = sol.length + 1;
  }
  else if (type === 'func') {
    L.goal = 'gems';
    const chunk = r.pick(['pitgemspike', 'spikegempit', 'hillgem']);
    const run = () => ({ pitgemspike: () => { b.pit(); b.gem(); b.spike(); }, spikegempit: () => { b.spike(); b.gem(); b.pit(); }, hillgem: () => { b.up(); b.gem(); b.down(); } })[chunk]();
    std();
    const name = r.pick(FNAMES), calls = [];
    let body = null;
    const m = 4;
    for (let i = 0; i < m; i++) {
      const a = r.int(1, 2); b.walk(a); calls.push({ t: 'right', n: a });
      const p0 = b.ops.length; run(); if (!body) body = mergeOps(b.ops.slice(p0));
      calls.push({ t: 'call', name });
    }
    const fw0 = b.ops.length; b.walk(r.int(0, 1)); b.flag();
    sol = [{ t: 'def', name }, ...body, { t: 'end' }, ...calls, ...mergeOps(b.ops.slice(fw0))];
    L.maxLines = sol.length + 1;
  }
  if (!sol) sol = mergeOps([...pre, ...b.ops.slice(0)]);
  else if (pre.length) sol = mergeOps([...pre, ...sol]);
  let cols = b.cols, st = start, dir = 1;
  if (k >= 8 && type !== 'func' && type !== 'while' && r() < .25) {
    cols = cols.slice().reverse(); st = cols.length - 1 - start; dir = -1; L.mirror = true;
    sol = sol.map(c => ({ ...c, t: c.t === 'right' ? 'left' : c.t === 'left' ? 'right' : c.t }));
  }
  Object.assign(L, { cols, start: st, dir, sol, par: sol.length });
  return L;
}
function opsLen(mot) { return { walkpit: 2, walkspike: 2, walkgem: 3, hill: 2, pitgem: 3, hillgem: 4 }[mot]; }

/* ================= ROBOT core: parse, run, world rules ================= */
const RFAIL = {
  edge: 'Робот жолдун четинен чыгып кетти!',
  door: 'Эшик кулпуланган! Адегенде ачкычты ал.',
  doorJump: 'Эшик өтө бийик, андан секирип өтө албайсың. Ачкыч керек!',
  stepHigh: 'Алдыда бийик тепкич турат. Ага басып чыга албайсың, robot.jump() менен секирип чык.',
  wallHigh: 'Алдыдагы жер өтө бийик!',
  tooHigh: 'Бул тепкич өтө бийик, бир секирип чыга албайсың.',
  landHigh: 'Секиргенде бийик жерге урунду. Секирүү ушул бийиктикте же төмөн конот.',
  pit: 'Робот чуңкурга түшүп кетти! Чуңкурдан robot.jump() менен секирип өт.',
  spike: 'Робот тикенге тийди! Тикенден секирип өт.',
  nogem: 'robot.take() бош жерде чакырылды: бул клеткада кристалл жок.',
  nolever: 'robot.press() рычаг жок жерде чакырылды. Рычагдын үстүнө тур.',
  infinite: 'Программа өтө көп кадам жасады. Чексиз цикл болушу мүмкүн: while кантип бүтөрүн текшер.',
  gemsLeft: 'Мара жабык: адегенде бардык кристаллдарды чогулт!',
  notReached: 'Программа бүттү, бирок робот марага жеткен жок.',
};
function rParse(prog) {
  const root = { body: [] }, stack = [root], defs = {};
  const top = () => stack[stack.length - 1];
  const push = nd => { const t = top(); (t.inElse ? t.elseBody : t.body).push(nd); };
  for (let i = 0; i < prog.length; i++) {
    const l = prog[i];
    if (l.t === 'for' || l.t === 'while' || l.t === 'if') { const nd = { t: l.t, n: l.n, cond: l.cond, line: i, body: [] }; push(nd); stack.push(nd); }
    else if (l.t === 'def') {
      if (stack.length > 1) return { error: `${i + 1}-сап: функцияны башка блоктун ичинде түзбө. Аны эң сыртта жаз.`, line: i };
      if (defs[l.name]) return { error: `${i + 1}-сап: ${l.name} функциясы эки жолу түзүлдү.`, line: i };
      const nd = { t: 'def', name: l.name, line: i, body: [] }; defs[l.name] = nd; push(nd); stack.push(nd);
    }
    else if (l.t === 'else') {
      const t = top();
      if (t.t !== 'if' || t.inElse) return { error: `${i + 1}-сап: "} else {" if блогунун ичинде, анын аягында гана турат.`, line: i };
      t.inElse = true; t.elseBody = []; t.elseLine = i;
    }
    else if (l.t === 'end') { if (stack.length < 2) return { error: `${i + 1}-сапта артык } бар. Ал эч бир блокту жаппайт.`, line: i }; stack.pop(); }
    else push({ t: l.t, n: l.n, name: l.name, line: i });
  }
  if (stack.length > 1) { const o = top(); return { error: `${o.line + 1}-саптагы блок ачылды, бирок } менен жабылган жок.`, line: o.line }; }
  const checkCalls = body => { for (const nd of body) { if (nd.t === 'call' && !defs[nd.name]) return nd; for (const sub of [nd.body, nd.elseBody]) if (sub) { const x = checkCalls(sub); if (x) return x; } } return null; };
  const bad = checkCalls(root.body);
  if (bad) return { error: `${bad.line + 1}-сап: ${bad.name}() деген функция түзүлгөн эмес. Адегенде function ${bad.name}() { ... } жаз.`, line: bad.line };
  return { body: root.body, defs };
}
function rState(L, cols) { return { x: L.start, dir: L.dir, cols: (cols || L.cols).map(c => ({ ...c })), key: false, bridges: false, gems: 0, gemTotal: (cols || L.cols).filter(c => c.it === 'gem').length, goal: L.goal }; }
const rH = (s, x) => { const c = s.cols[x]; if (!c) return null; if (c.h === 0 && c.bridge && s.bridges) return c.bridge; return c.h; };
function rCond(s, cond) {
  const c = s.cols[s.x], a = s.cols[s.x + s.dir];
  switch (cond) {
    case '!robot.atFlag()': return c.it !== 'flag';
    case 'robot.pitAhead()': return rH(s, s.x + s.dir) === 0;
    case 'robot.stepAhead()': return (rH(s, s.x + s.dir) ?? -1) > rH(s, s.x);
    case 'robot.spikeAhead()': return !!a && a.it === 'spike';
    case 'robot.gemHere()': return c.it === 'gem' && !c.taken;
  }
  return false;
}
function* rLand(s) {
  const c = s.cols[s.x];
  if (rH(s, s.x) === 0) { yield { e: 'fall' }; return { fail: 'pit' }; }
  if (c.it === 'spike') { yield { e: 'spike' }; return { fail: 'spike' }; }
  if (c.it === 'key' && !s.key) { s.key = true; yield { e: 'key' }; }
  if (c.it === 'flag') { if (s.goal === 'gems' && s.gems < s.gemTotal) { yield { e: 'flagWait' }; return null; } return { win: true }; }
  return null;
}
function* rStep(s) {
  const nx = s.x + s.dir, c = s.cols[nx];
  if (!c) return { fail: 'edge' };
  const h = rH(s, s.x), ch = rH(s, nx);
  if (c.it === 'door' && !s.key) { yield { e: 'bump' }; return { fail: 'door' }; }
  if (ch > h) { yield { e: 'bump' }; return { fail: ch === h + 1 ? 'stepHigh' : 'wallHigh' }; }
  yield { e: 'walk', from: s.x, to: nx, h0: h, h1: ch }; s.x = nx;
  return yield* rLand(s);
}
function* rJump(s) {
  const h = rH(s, s.x), n1 = s.x + s.dir, c1 = s.cols[n1];
  if (!c1) return { fail: 'edge' };
  const h1 = rH(s, n1);
  if (c1.it === 'door' && !s.key) { yield { e: 'bump' }; return { fail: 'doorJump' }; }
  if (h1 === h + 1) { yield { e: 'jump', from: s.x, to: n1, h0: h, h1 }; s.x = n1; return yield* rLand(s); }
  if (h1 > h + 1) { yield { e: 'bump' }; return { fail: 'tooHigh' }; }
  const n2 = s.x + 2 * s.dir, c2 = s.cols[n2];
  if (!c2) return { fail: 'edge' };
  const h2 = rH(s, n2);
  if (c2.it === 'door' && !s.key) { yield { e: 'bump' }; return { fail: 'door' }; }
  if (h2 > h) { yield { e: 'bump' }; return { fail: 'landHigh' }; }
  yield { e: 'jump', from: s.x, to: n2, h0: h, h1: h2 }; s.x = n2;
  return yield* rLand(s);
}
function* rAct(s, a) {
  if (a.t === 'right' || a.t === 'left') { s.dir = a.t === 'right' ? 1 : -1; yield { e: 'turn' }; for (let i = 0; i < a.n; i++) { const r = yield* rStep(s); if (r) return r; } return null; }
  if (a.t === 'jump') return yield* rJump(s);
  const c = s.cols[s.x];
  if (a.t === 'take') { if (c.it === 'gem' && !c.taken) { c.taken = true; s.gems++; yield { e: 'take' }; return null; } return { fail: 'nogem' }; }
  if (a.t === 'press') { if (c.it === 'lever') { s.bridges = !s.bridges; yield { e: 'press' }; return null; } return { fail: 'nolever' }; }
  return null;
}
function* rRun(ast, s) {
  let steps = 0, depth = 0;
  function* block(body) { for (const nd of body) { const r = yield* node(nd); if (r) return r; } return null; }
  function* node(nd) {
    if (++steps > 700) return { fail: 'infinite' };
    switch (nd.t) {
      case 'def': return null;
      case 'for': for (let i = 0; i < nd.n; i++) { yield { line: nd.line, loopI: i }; const r = yield* block(nd.body); if (r) return r; } return null;
      case 'while': for (;;) { if (++steps > 700) return { fail: 'infinite' }; const v = rCond(s, nd.cond); yield { line: nd.line, cond: v }; if (!v) return null; const r = yield* block(nd.body); if (r) return r; }
      case 'if': { const v = rCond(s, nd.cond); yield { line: nd.line, cond: v }; if (v) return yield* block(nd.body); if (nd.elseBody) { yield { line: nd.elseLine }; return yield* block(nd.elseBody); } return null; }
      case 'call': { if (depth > 30) return { fail: 'infinite' }; yield { line: nd.line, call: nd.name }; depth++; const r = yield* block(ast.defs[nd.name].body); depth--; return r; }
      default: yield { line: nd.line, act: true }; return yield* rAct(s, nd);
    }
  }
  const r = yield* block(ast.body);
  if (r) return r;
  const c = s.cols[s.x];
  return { fail: c.it === 'flag' ? 'gemsLeft' : 'notReached' };
}
function rSim(L, prog, cols) {
  const ast = rParse(prog); if (ast.error) return { fail: 'parse', msg: ast.error };
  const s = rState(L, cols), g = rRun(ast, s);
  let n; while (!(n = g.next()).done) { }
  return n.value;
}


export { RTYPE, RFROM, CONDS, FNAMES, RAND_SOL, makeRandomCols, genRobot, RFAIL, rParse, rState, rH, rCond, rRun, rSim, mergeOps };

/* Levels rotate through every unlocked kind of puzzle, so two neighbours are never the same kind and no layout repeats. */
const UNLOCK = [['walk', 0], ['jump', 3], ['stairs', 10], ['gems', 18], ['mix', 26], ['key', 34], ['lever', 42], ['loop', 52], ['func', 75], ['while', 95], ['rpits', 115], ['rsteps', 130], ['rgems', 145], ['rmix', 160]];
function buildRobot(N = 250) {
  const out = [], used = new Map(), seen = new Set(); let prev = null; const recent = [];
  for (let k = 0; k < N; k++) {
    const intro = UNLOCK.find(([, at]) => at === k);
    const unlocked = UNLOCK.filter(([t, at]) => at <= k && !(t === 'walk' && k > 8)).map(([t, at]) => ({ t, at }));
    const newest = unlocked[unlocked.length - 1];
    const avoid = recent.slice(-Math.min(3, unlocked.length - 1));
    let order = intro ? [intro[0]] : unlocked.filter(x => !avoid.includes(x.t)).sort((a, b) => (used.get(a.t) || 0) - (used.get(b.t) || 0) || b.at - a.at).map(x => x.t);
    if (!intro && newest && k - newest.at < 15 && k % 3 === 1 && !avoid.includes(newest.t)) order = [newest.t, ...order.filter(t => t !== newest.t)];
    let L = null;
    for (const t of order) {
      for (let s = 0; s < 25 && !L; s++) { const c = genRobot(k, t, s); const sig = c.random ? t + ':' + c.seed : JSON.stringify(c.cols) + JSON.stringify(c.sol); if (!seen.has(sig)) { L = c; seen.add(sig); } }
      if (L) break;
    }
    if (!L) L = genRobot(k, order[0], 99);
    used.set(L.type, (used.get(L.type) || 0) + 1); prev = L.type; recent.push(L.type); L.k = k; out.push(L);
  }
  return out;
}
export const ROBOT = buildRobot();
export { UNLOCK };
