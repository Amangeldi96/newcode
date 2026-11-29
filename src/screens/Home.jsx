import { useProgress, sumStars, firstOpen } from '../components/ui.jsx';
import { useLang, L } from '../lib/i18n.js';
import { makePlan, dailyTask, dayKey } from '../lib/game.js';
import { nodesOf, TASKS } from '../data/path.js';
import { BotFace } from '../components/ui.jsx';
import { hl } from '../lib/code.js';
import { go } from '../App.jsx';
import COURSE from '../data/course.json';
import { WEB } from '../data/web.js';

const RobotArt = () => <img className="robot3d" src="./robot3d.jpg" alt="" loading="lazy" />;
const code = src => <div className="codeart" dangerouslySetInnerHTML={{ __html: src.split('\n').map(hl).join('\n') }} />;
const ART = {
  js: <div className="wordart">{['let', 'if', 'for', 'function', 'console.log()', '=>', '[ ]', 'Map'].map((w, i) => <span key={w} style={{ '--r': `${[-6, 4, -3, 5, -4, 3, -5, 6][i]}deg` }}>{w}</span>)}</div>,
  web: <div className="tagart"><span>{'<h1>Салам</h1>\n<p class="card">…</p>\n\n.card { '}<b>color</b>{': teal; }'}</span></div>,
  jsd: code("let x = 3;\nx = x * 2;\nconsole.log(x);\n// ? → 6"),
  wd: <div className="quizart"><span>#id</span><span className="ok">.class</span><span>tag</span></div>,
  prac: code("function square(n) {\n  return n * n;\n}\n// ✓ square(4) → 16"),
  css: <div className="cssart"><div className="cs-a" /><div className="cs-b" /></div>,
  puzzle: code("for (let i = 0; i < 3; i++) {\n  total += i;\n}\nconsole.log(total);"),
  robot: <RobotArt />,
};
const PLAN_IC = { js: '📘', web: '🌐', jsd: '🎯', wd: '🎯', prac: '🧑‍💻', cssg: '🎨', grid: '🤖', learn: '🧩' };
const PLAN_T = { js: 't_js', web: 't_web', jsd: 't_jsd', wd: 't_wd', prac: 't_prac', cssg: 't_css', grid: 't_robot', learn: 't_puzzle' };
export default function Home() {
  const p = useProgress(), [lang, t] = useLang();
  const st = k => sumStars(p.stars[k]);
  const doneJs = Object.keys(p.done.js).length, doneWeb = Object.keys(p.done.web).length;
  const plan = makePlan(p, p.profile, firstOpen, COURSE.length, WEB.length);
  const daily = dailyTask(), dailyDone = !!p.g.dailyDone[dayKey()], due = p.g.review.filter(r => r.due <= dayKey()).length;
  const ptrack = p.profile?.why === 'site' ? 'web' : 'js', pnodes = nodesOf(ptrack), pk = ptrack === 'js' ? 'pj' : 'pw';
  let pcur = pnodes.findIndex((_, i) => (p.stars[pk][i] || 0) < TASKS); if (pcur < 0) pcur = pnodes.length - 1;
  const pnode = pnodes[pcur], ptask = Math.min(TASKS - 1, p.stars[pk][pcur] || 0);
  const hr = new Date().getHours(), nm = p.profile?.name || '';
  const botMsg = lang === 'ru'
    ? (p.today >= p.goalXp ? `Цель на сегодня выполнена, ${nm}! Ты молодец 🔥` : p.streak > 0 && p.today === 0 ? `Не прерывай серию в ${p.streak} дн.! Сегодня хватит одного задания.` : due > 0 ? `${due} вопр. ждут повторения — так знания закрепятся.` : hr < 12 ? 'Доброе утро! Утром мозг учится лучше всего ☀️' : hr >= 20 ? 'Вечернее задание — и цель дня выполнена 🌙' : `Осталось ${Math.max(0, p.goalXp - p.today)} XP до цели дня. Вперёд!`)
    : (p.today >= p.goalXp ? `Бүгүнкү максат аткарылды, ${nm}! Азаматсың 🔥` : p.streak > 0 && p.today === 0 ? `${p.streak} күндүк сериянды үзбө! Бүгүн бир эле тапшырма жетиштүү.` : due > 0 ? `${due} суроо кайталоону күтүп турат — ошондо билимиң бекемделет.` : hr < 12 ? 'Кутман таң! Эртең менен мээ эң жакшы үйрөнөт ☀️' : hr >= 20 ? 'Кечки бир тапшырма — жана бүгүнкү максат аткарылат 🌙' : `Бүгүнкү максатка ${Math.max(0, p.goalXp - p.today)} XP калды. Алга!`);
  const goalPct = Math.min(100, p.today / p.goalXp * 100), r = p.rank, rankPct = r.next ? (p.xp - r.xp) / (r.next.xp - r.xp) * 100 : 100;
  const cards = [
    { id: 'js', to: 'js', c: '#ffc93c', tag: t('lessonsN', { n: COURSE.length }), t: t('t_js'), d: t('tile_js'), v: doneJs, max: COURSE.length, unit: '' },
    { id: 'web', to: 'web', c: '#ff6fb5', tag: t('lessonsN', { n: WEB.length }), t: t('t_web'), d: t('tile_web'), v: doneWeb, max: WEB.length, unit: '' },
    { id: 'jsd', to: 'drill/jsd', c: '#ff9a3d', tag: t('qN'), t: t('t_jsd'), d: t('tile_jsd'), v: st('jsd'), max: 750, unit: '★' },
    { id: 'wd', to: 'drill/wd', c: '#b98cff', tag: t('qN'), t: t('t_wd'), d: t('tile_wd'), v: st('wd'), max: 750, unit: '★' },
    { id: 'prac', to: 'prac', c: '#22c993', tag: t('tasksN'), t: t('t_prac'), d: t('tile_prac'), v: st('prac'), max: 750, unit: '★' },
    { id: 'css', to: 'css', c: '#3db8ff', tag: t('levelsN'), t: t('t_css'), d: t('tile_css'), v: st('cssg'), max: 750, unit: '★' },
    { id: 'puzzle', to: 'puzzle', c: '#6c4dff', tag: t('levelsN'), t: t('t_puzzle'), d: t('tile_puzzle'), v: st('learn'), max: 750, unit: '★' },
    { id: 'robot', to: 'robot', c: '#ff5468', tag: t('levelsN'), t: t('t_robot'), d: t('tile_robot'), v: st('grid'), max: 750, unit: '★' },
  ];
  const planLabel = it => it.kind === 'js' || it.kind === 'web' ? `${t('planLesson')} ${it.n + 1}` : t('lvlN', { n: it.n + 1 });
  return (
    <div className="home">
      <section className="dash sticker">
        <div className="dash-top">
          <button className="dash-av" onClick={() => go('me')} aria-label={t('profile')}>{p.profile?.avatar || '🙂'}</button>
          <div className="dash-hi"><h1>{t('hello', { name: p.profile?.name || '' })}</h1>
            <button className="rankline" onClick={() => go('me')}><span>{r.ic} {L(r, lang)}</span><span className="xpbar"><i style={{ width: rankPct + '%' }} /></span><span className="xpn">{p.xp} XP</span></button>
          </div>
          <div className={'flame' + (p.streak ? ' on' : '')} title={t('p_streak')}><span>🔥</span><b>{p.streak}</b></div>
        </div>
        <div className="dash-row">
          <div className="goalbox"><div className="ring" style={{ '--p': goalPct }}><span>{Math.round(goalPct)}%</span></div><div><b>{t('todayGoal')}</b><small>{p.today} / {p.goalXp} XP</small><small className="muted">{p.streak ? t('streak', { n: p.streak }) : t('streak0')}</small></div></div>
          <button className="btn mint big cont" onClick={() => go(`path/${ptrack}/${pcur}/${ptask}`)}>▶ {t('continue')}<small>{pnode.ic} {L(pnode, lang)} · {ptask + 1}/{TASKS}</small></button>
        </div>
        <div className="botline"><BotFace mood={p.today >= p.goalXp ? 'happy' : 'idle'} size={44} /><div className="bubble"><div className="say">{botMsg}</div></div></div>
        <button className="pathcard" onClick={() => go(`path/${ptrack}`)}><span className="pc-ic">🗺️</span><span><b>{t('t_path')}</b><small>{t('tile_path')}</small></span><span className="pc-nodes">{pnodes.slice(Math.max(0, pcur - 2), Math.max(0, pcur - 2) + 5).map((n, j) => { const i = Math.max(0, pcur - 2) + j, s = p.stars[pk][i] || 0; return <i key={n.id} className={s >= TASKS ? 'done' : i === pcur ? 'cur' : i > pcur ? 'lock' : ''}>{i > pcur ? '🔒' : n.ic}</i>; })}</span></button>
        <div className="lbl-sm">{t('planToday')}</div>
        <div className="plan">{plan.map((it, i) => <button key={i} className="planit" onClick={() => go(it.to)}><span className="pi">{PLAN_IC[it.kind]}</span><span><small>{[t('planLesson'), t('planPractice'), t('planGame')][p.profile?.level === 'good' ? [1, 0, 2][i] : i]}</small><b>{t(PLAN_T[it.kind])}</b><em>{planLabel(it)}</em></span></button>)}</div>
        <div className="dash-cards">
          <button className={'mini daily' + (dailyDone ? ' done' : '')} onClick={() => go(`drill/${daily.kind}/${daily.i}`)}><span className="pi">{dailyDone ? '✅' : '🎁'}</span><span><b>{t('daily')}</b><small>{dailyDone ? t('dailyDone') : t('dailySub', { n: 25 })}</small></span></button>
          <button className="mini" onClick={() => go('review')}><span className="pi">🔁</span><span><b>{t('review')}</b><small>{due ? t('reviewSub', { n: due }) : t('reviewNone')}</small></span>{due > 0 && <em className="badge-n">{due}</em>}</button>
          <button className="mini" onClick={() => go('rating')}><span className="pi">🏆</span><span><b>{t('rating')}</b><small>{t('myPlace')}</small></span></button>
        </div>
      </section>
      {t('contentNote') && <p className="note-ru">ℹ️ {t('contentNote')}</p>}
      <div className="tiles">
        {cards.map(c => (
          <button key={c.id} className="sticker tile" style={{ '--hc': c.c }} onClick={() => go(c.to)}>
            <div className="tile-art">{ART[c.id]}</div>
            <div className="tile-body">
              <div className="htag">{c.tag}</div>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
              <div className="hfoot"><div className="hbar"><i style={{ width: Math.min(100, c.v / c.max * 100) + '%' }} /></div><span>{c.v} / {c.max} {c.unit}</span></div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
