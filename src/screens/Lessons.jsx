import { useProgress } from '../components/ui.jsx';
import { useLang } from '../lib/i18n.js';
import { go } from '../App.jsx';
import COURSE from '../data/course.json';
import { WEB } from '../data/web.js';

export default function Lessons() {
  const p = useProgress(), [, t] = useLang();
  const C = [{ to: 'js', ic: '⚡', c: '#ffc93c', d: '#e0a800', n: COURSE.length, done: Object.keys(p.done.js).length, t: t('t_js'), s: t('tile_js') }, { to: 'web', ic: '🌐', c: '#ff6fb5', d: '#e04d93', n: WEB.length, done: Object.keys(p.done.web).length, t: t('t_web'), s: t('tile_web') }, { to: 'ref', ic: '📖', c: '#1cb0f6', d: '#1899d6', n: 236, done: Object.keys(p.stars.pr || {}).filter(k => p.stars.pr[k] >= 4).length, t: t('t_ref'), s: t('refSub') }];
  return <div className="lessons2">
    <h1 className="pg-h">{t('nav_lessons')}</h1><p className="pg-sub">{t('lessonsSub')}</p>
    {C.map(c => <button key={c.to} className="coursecard" style={{ '--c': c.c, '--d': c.d }} onClick={() => go(c.to)}>
      <span className="cc-ic">{c.ic}</span><span className="cc-b"><b>{c.t}</b><small>{c.s}</small><span className="gbar"><i style={{ width: (c.done / c.n * 100) + '%' }} /><span>{c.done} / {c.n}</span></span></span><span className="cc-go">›</span></button>)}
  </div>;
}
