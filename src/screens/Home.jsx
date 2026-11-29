import { useProgress, sumStars, firstOpen } from '../components/ui.jsx';
import { useLang, L } from '../lib/i18n.js';
import { makePlan, dailyTask, dayKey } from '../lib/game.js';
import { nodesOf, TASKS } from '../data/path.js';
import { GoalCard, QuestCard } from '../components/SidePanel.jsx';
import { IFlame } from '../components/Icons.jsx';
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
  const cards = [
    { id: 'robot', to: 'robot', c: '#ff5468', tag: t('levelsN'), t: t('t_robot'), d: t('tile_robot'), v: st('grid') },
    { id: 'jsd', to: 'drill/jsd', c: '#ff9a3d', tag: t('qN'), t: t('t_jsd'), d: t('tile_jsd'), v: st('jsd') },
    { id: 'wd', to: 'drill/wd', c: '#b98cff', tag: t('qN'), t: t('t_wd'), d: t('tile_wd'), v: st('wd') },
    { id: 'prac', to: 'prac', c: '#22c993', tag: t('tasksN'), t: t('t_prac'), d: t('tile_prac'), v: st('prac') },
    { id: 'css', to: 'css', c: '#3db8ff', tag: t('levelsN'), t: t('t_css'), d: t('tile_css'), v: st('cssg') },
    { id: 'puzzle', to: 'puzzle', c: '#6c4dff', tag: t('levelsN'), t: t('t_puzzle'), d: t('tile_puzzle'), v: st('learn') },
  ];
  return (
    <div className="hub">
      <h1 className="pg-h">{t('nav_practice')}</h1>
      <div className="hub-top">
        <div className="wcardx streakc"><IFlame on={p.streak > 0} size={44} /><div><b>{t('streak', { n: p.streak })}</b><small>{p.streak ? t('keepGoing') : t('streak0')}</small></div></div>
        <GoalCard /><QuestCard />
      </div>
      {t('contentNote') && <p className="note-ru">ℹ️ {t('contentNote')}</p>}
      <div className="tiles2">
        {cards.map(c => (
          <button key={c.id} className="tile2" style={{ '--hc': c.c }} onClick={() => go(c.to)}>
            <div className="tile-art">{ART[c.id]}</div>
            <div className="tile-body"><span className="htag">{c.tag}</span><h3>{c.t}</h3><p>{c.d}</p><div className="gbar"><i style={{ width: Math.min(100, c.v / 750 * 100) + '%' }} /><span>{c.v} / 750 ★</span></div></div>
          </button>
        ))}
      </div>
    </div>
  );
}
