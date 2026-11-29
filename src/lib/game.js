/* gamification: XP, ranks, streak, badges, daily task, spaced review, personal plan */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
export const dayNum = (k = dayKey()) => { const [y, m, d] = k.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };

export const XP_STAR = 10, XP_LESSON = 30, XP_DAILY = 25, XP_REVIEW = 5;
export const GOAL_XP = { 5: 30, 10: 60, 20: 120 };
export const RANKS = [
  { xp: 0, ky: 'Жаңы баштоочу', ru: 'Новичок', ic: '🌱' },
  { xp: 100, ky: 'Үйрөнчүк', ru: 'Ученик', ic: '📘' },
  { xp: 300, ky: 'Кичи кодер', ru: 'Младший кодер', ic: '💡' },
  { xp: 700, ky: 'Кодер', ru: 'Кодер', ic: '⌨️' },
  { xp: 1500, ky: 'Тажрыйбалуу кодер', ru: 'Опытный кодер', ic: '🚀' },
  { xp: 3000, ky: 'Веб-чебер', ru: 'Веб-мастер', ic: '🛠️' },
  { xp: 6000, ky: 'Устат', ru: 'Мастер', ic: '🏆' },
  { xp: 10000, ky: 'Гуру', ru: 'Гуру', ic: '👑' },
];
export function rankOf(xp) { let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++; return { i, ...RANKS[i], next: RANKS[i + 1] || null }; }

const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
export function calcXp(p) { return XP_STAR * Object.values(p.stars).reduce((a, o) => a + sum(o), 0) + XP_LESSON * (Object.keys(p.done.js).length + Object.keys(p.done.web).length) + (p.bonus || 0); }

/* streak from active days ({day: xp} where xp>0 or 'f' = frozen) */
export function streakOf(days, today = dayKey()) {
  const on = k => days[k] === 'f' || days[k] > 0;
  let k = on(today) ? today : addDays(today, -1), n = 0;
  while (on(k)) { n++; k = addDays(k, -1); }
  return n;
}
export function bestStreak(days) {
  const ks = Object.keys(days).filter(k => days[k] === 'f' || days[k] > 0).sort(); let best = 0, cur = 0, prev = null;
  for (const k of ks) { cur = prev && addDays(prev, 1) === k ? cur + 1 : 1; best = Math.max(best, cur); prev = k; }
  return best;
}
/* called once per app start: spend a freeze for yesterday if it saves the streak */
export function applyFreeze(g, today = dayKey()) {
  const y = addDays(today, -1), yy = addDays(today, -2), on = k => g.days[k] === 'f' || g.days[k] > 0;
  if (!on(y) && on(yy) && (g.freezes || 0) > 0) return { ...g, days: { ...g.days, [y]: 'f' }, freezes: g.freezes - 1 };
  return g;
}

export const AVATARS = ['🦊', '🐼', '🦁', '🐯', '🐸', '🐧', '🦄', '🐙', '🦉', '🐺', '🐨', '🐵', '🚀', '⚡', '🎮', '🌙'];

/* badges: id, icon, names, test(state) */
export const BADGES = [
  { id: 'first', ic: '👣', ky: 'Биринчи кадам', ru: 'Первый шаг', dky: 'Биринчи жылдыз же сабак', dru: 'Первая звезда или урок', t: s => s.xp > 0 },
  { id: 'lesson1', ic: '📖', ky: 'Окурман', ru: 'Читатель', dky: 'Биринчи сабак бүттү', dru: 'Первый урок пройден', t: s => s.lessons >= 1 },
  { id: 'lesson10', ic: '📚', ky: 'Билимкан', ru: 'Знаток', dky: '10 сабак', dru: '10 уроков', t: s => s.lessons >= 10 },
  { id: 'lesson50', ic: '🎓', ky: 'Окумуштуу', ru: 'Учёный', dky: '50 сабак', dru: '50 уроков', t: s => s.lessons >= 50 },
  { id: 'perfect', ic: '⭐', ky: 'Кемчиликсиз', ru: 'Безупречно', dky: 'Биринчи 3 жылдыз', dru: 'Первые 3 звезды', t: s => s.three >= 1 },
  { id: 'stars100', ic: '🌟', ky: '100 жылдыз', ru: '100 звёзд', dky: 'Баары болуп 100 жылдыз', dru: 'Всего 100 звёзд', t: s => s.stars >= 100 },
  { id: 'stars500', ic: '💫', ky: '500 жылдыз', ru: '500 звёзд', dky: 'Баары болуп 500 жылдыз', dru: 'Всего 500 звёзд', t: s => s.stars >= 500 },
  { id: 'streak3', ic: '🔥', ky: '3 күн', ru: '3 дня', dky: '3 күн катары менен', dru: '3 дня подряд', t: s => s.best >= 3 },
  { id: 'streak7', ic: '🔥', ky: 'Апта', ru: 'Неделя', dky: '7 күн катары менен', dru: '7 дней подряд', t: s => s.best >= 7 },
  { id: 'streak30', ic: '🏅', ky: 'Темир эрк', ru: 'Железная воля', dky: '30 күн катары менен', dru: '30 дней подряд', t: s => s.best >= 30 },
  { id: 'robot', ic: '🤖', ky: 'Робот башкаруучу', ru: 'Робототехник', dky: 'Робот оюнунда 10 деңгээл', dru: '10 уровней с роботом', t: s => s.cnt.grid >= 10 },
  { id: 'maze', ic: '🧭', ky: 'Лабиринт чебери', ru: 'Покоритель лабиринтов', dky: 'Робот оюнунда 125 деңгээл', dru: '125 уровней с роботом', t: s => s.cnt.grid >= 125 },
  { id: 'css', ic: '🎨', ky: 'Дизайнер', ru: 'Дизайнер', dky: 'CSS оюнунда 25 деңгээл', dru: '25 уровней CSS игры', t: s => s.cnt.cssg >= 25 },
  { id: 'prac', ic: '🧑‍💻', ky: 'Практик', ru: 'Практик', dky: 'JS практикумда 25 тапшырма', dru: '25 заданий практикума', t: s => s.cnt.prac >= 25 },
  { id: 'drill', ic: '🎯', ky: 'Мерген', ru: 'Снайпер', dky: 'Машыгууда 50 суроо', dru: '50 вопросов тренировки', t: s => s.cnt.jsd + s.cnt.wd >= 50 },
  { id: 'daily7', ic: '📅', ky: 'Күн сайын', ru: 'Каждый день', dky: '7 күндүн тапшырмасы', dru: '7 заданий дня', t: s => s.dailies >= 7 },
  { id: 'review', ic: '🔁', ky: 'Эстүү', ru: 'Память', dky: '20 суроо кайталанды', dru: '20 повторений', t: s => s.reviews >= 20 },
  { id: 'goal', ic: '🎯', ky: 'Максатчыл', ru: 'Целеустремлённый', dky: 'Күнүмдүк максат 5 жолу', dru: 'Цель дня 5 раз', t: s => s.goals >= 5 },
  { id: 'rank3', ic: '⌨️', ky: 'Кодер', ru: 'Кодер', dky: '«Кодер» наамы', dru: 'Звание «Кодер»', t: s => s.xp >= 700 },
  { id: 'rank6', ic: '🏆', ky: 'Устат', ru: 'Мастер', dky: '«Устат» наамы', dru: 'Звание «Мастер»', t: s => s.xp >= 6000 },
];
export function badgeState(p, g, xp, goalXp) {
  const all = Object.values(p.stars).flatMap(o => Object.values(o));
  const cnt = Object.fromEntries(Object.entries(p.stars).map(([k, o]) => [k, Object.keys(o).length]));
  return { xp, lessons: Object.keys(p.done.js).length + Object.keys(p.done.web).length, stars: all.reduce((a, b) => a + b, 0), three: all.filter(x => x >= 3).length, cnt, best: bestStreak(g.days), dailies: Object.keys(g.dailyDone || {}).length, reviews: g.reviewsDone || 0, goals: Object.values(g.days).filter(v => v !== 'f' && v >= goalXp).length };
}

/* daily task: one drill question per day, alternating JS / HTML-CSS */
export function dailyTask(k = dayKey()) { const n = dayNum(k); return { kind: n % 2 ? 'wd' : 'jsd', i: (n * 37) % 250 }; }

/* spaced repetition: box → days until next review */
export const BOX_DAYS = [1, 3, 7, 16, 35];

/* personal plan: three next steps */
export function makePlan(p, prof, firstOpenFn, courseLen, webLen) {
  const nextOf = (done, n) => { for (let i = 0; i < n; i++) if (!done[i]) return i; return null; };
  const js = nextOf(p.done.js, courseLen), web = nextOf(p.done.web, webLen);
  const webFirst = prof?.why === 'site';
  const lesson = webFirst ? (web != null ? { to: `web/${web}`, kind: 'web', n: web } : js != null ? { to: `js/${js}`, kind: 'js', n: js } : null) : (js != null ? { to: `js/${js}`, kind: 'js', n: js } : web != null ? { to: `web/${web}`, kind: 'web', n: web } : null);
  const learned = Object.keys(p.done.js).length + Object.keys(p.done.web).length;
  const pracKinds = webFirst ? ['wd', 'cssg', 'jsd'] : ['jsd', 'prac', 'wd'];
  const pk = pracKinds[learned % pracKinds.length];
  const practice = { kind: pk, n: firstOpenFn(p.stars[pk]), to: pk === 'jsd' || pk === 'wd' ? `drill/${pk}/${firstOpenFn(p.stars[pk])}` : pk === 'prac' ? `prac/${firstOpenFn(p.stars.prac)}` : `css/${firstOpenFn(p.stars.cssg)}` };
  const game = prof?.why === 'game' || learned % 2 === 0 ? { kind: 'grid', n: firstOpenFn(p.stars.grid), to: `robot/${firstOpenFn(p.stars.grid)}` } : { kind: 'learn', n: firstOpenFn(p.stars.learn), to: `puzzle/${firstOpenFn(p.stars.learn)}` };
  // someone who already knows the basics starts with practice
  const items = prof?.level === 'good' ? [practice, lesson, game] : [lesson, practice, game];
  return items.filter(Boolean);
}
