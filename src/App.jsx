import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { Flag } from './components/Flag.jsx';
import { createPortal } from 'react-dom';
import { ProgressProvider, TipProvider, useProgress, sumStars, BotFace } from './components/ui.jsx';
import { IHome, IGym, ILessons, IShield, IFlame, IGem, IStar, ICheck } from './components/Icons.jsx';
import { getTrack, setTrack, onTrack } from './lib/track.js';
import SidePanel from './components/SidePanel.jsx';
import FacePrompt from './components/FacePrompt.jsx';
import { useInstall, install, standalone } from './lib/install.js';
import Lessons from './screens/Lessons.jsx';
const Reference = lazy(() => import('./screens/Reference.jsx'));
import { sfx, confetti } from './lib/sound.js';
import Home from './screens/Home.jsx';
const Course = lazy(() => import('./screens/Course.jsx'));
const Web = lazy(() => import('./screens/Web.jsx'));
const Drill = lazy(() => import('./screens/Drill.jsx'));
const Practice = lazy(() => import('./screens/Practice.jsx'));
const CssGame = lazy(() => import('./screens/CssGame.jsx'));
const Puzzle = lazy(() => import('./screens/Puzzle.jsx'));
const Robot = lazy(() => import('./screens/Robot.jsx'));
const Rating = lazy(() => import('./screens/Rating.jsx'));
const Profile = lazy(() => import('./screens/Profile.jsx'));
const Review = lazy(() => import('./screens/Review.jsx'));
const Path = lazy(() => import('./screens/Path.jsx'));
import Welcome from './screens/Welcome.jsx';
import { useLang, setLang } from './lib/i18n.js';

const parse = h => h.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean);
export const go = path => { location.hash = '#/' + path; };
const TITLES = { ref: 't_ref', hub: 'nav_practice', lessons: 'nav_lessons', js: 't_js', web: 't_web', drill: 't_drill', prac: 't_prac', css: 't_css', puzzle: 't_puzzle', robot: 't_robot', rating: 't_rating', path: 't_path', me: 't_me', review: 't_review' };
function parentOf(r) {
  if (!r.length) return null;
  if (r[0] === 'path') return r.length > 2 ? `path/${r[1]}` : '';
  if (r[0] === 'ref') return 'lessons';
  if (['js', 'web'].includes(r[0])) return r.length > 1 ? r[0] : 'lessons';
  if (['prac', 'css', 'puzzle', 'robot', 'review'].includes(r[0])) return r.length > 1 ? r[0] : 'hub';
  if (r[0] === 'drill') return r.length > 2 ? `drill/${r[1]}` : 'hub';
  return r.length > 1 ? r[0] : '';
}

const TABS = [
  { id: 'learn', to: '', ic: IHome, k: 'nav_learn', match: r => !r.length || (r[0] === 'path' && r.length <= 2) },
  { id: 'hub', to: 'hub', ic: IGym, k: 'nav_practice', match: r => ['hub', 'drill', 'prac', 'css', 'puzzle', 'robot', 'review'].includes(r[0]) },
  { id: 'lessons', to: 'lessons', ic: ILessons, k: 'nav_lessons', match: r => ['lessons', 'js', 'web', 'ref'].includes(r[0]) },
  { id: 'rating', to: 'rating', ic: IShield, k: 'nav_rating', match: r => r[0] === 'rating' },
  { id: 'me', to: 'me', ic: null, k: 'nav_me', match: r => r[0] === 'me' },
];
function TrackMenu({ onClose, closing }) {
  const p = useProgress(), [lang, t] = useLang(), cur = getTrack(p);
  return <div className={'tmenu-back' + (closing ? ' closing' : '')} onClick={onClose}><div className="tmenu" onClick={e => e.stopPropagation()}>
    <div className="tm-h">{t('myCourses')}</div>
    {[['js', '⚡', 'JavaScript'], ['web', '🌐', 'HTML & CSS'], ['ref', '📖', t('t_ref')]].map(([k, ic, nm]) => <button key={k} className={'tm-it' + (cur === k ? ' on' : '')} onClick={() => { setTrack(k); onClose(); go(''); }}><span className="tm-ic">{ic}</span><b>{nm}</b>{cur === k && <ICheck size={20} fill="#22c993" />}</button>)}
    <div className="tm-h">{t('p_lang')}</div>
    {[['ky', 'ky', 'Кыргызча'], ['ru', 'ru', 'Русский']].map(([k, fl, nm]) => <button key={k} className={'tm-it' + (lang === k ? ' on' : '')} onClick={() => { setLang(k); p.setProfile({ lang: k }); onClose(); }}><span className="tm-ic"><Flag code={fl} /></span><b>{nm}</b>{lang === k && <ICheck size={20} fill="#22c993" />}</button>)}
  </div></div>;
}
export function StatBar() {
  const p = useProgress(), [lang, t] = useLang(), [menu, setMenu] = useState(0), tr = getTrack(p); // 0 closed, 1 open, 2 closing
  const close = () => setMenu(m => (m === 1 ? 2 : m));
  useEffect(() => { if (menu !== 2) return; const id = setTimeout(() => setMenu(0), 180); return () => clearTimeout(id); }, [menu]);
  useEffect(() => { document.documentElement.classList.toggle('tm-open', menu === 1); }, [menu]);
  useEffect(() => { const f = () => setMenu(0); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const total = Object.values(p.stars).reduce((a, o) => a + sumStars(o), 0);
  return <>
    <div className="statbar">
      <button className={'sb-menu' + (menu === 1 ? ' open' : '')} onClick={() => (menu === 1 ? close() : setMenu(1))} aria-label={t('myCourses')} aria-expanded={menu === 1}><span className="hb"><i /><i /><i /></span></button>
      <button className={'sb-stat' + (p.streak ? ' fire' : '')} onClick={() => go('me')} title={t('p_streak')}><IFlame on={p.streak > 0} size={26} /><b>{p.streak}</b></button>
      <button className="sb-stat gem" onClick={() => go('rating')} title="XP"><IGem size={24} /><b>{p.xp}</b></button>
      <button className="sb-stat star" onClick={() => go('hub')} title={t('allStars')}><IStar size={26} fill="#ffc93c" stroke="#f0a800" /><b>{total}</b></button>
    </div>
    {menu > 0 && createPortal(<div className="v2"><TrackMenu closing={menu === 2} onClose={close} /></div>, document.body)}
  </>;
}
function NavItems({ route, t, p }) {
  return TABS.map(tb => { const on = tb.match(route), Ic = tb.ic; return <button key={tb.id} className={'nav-it' + (on ? ' on' : '')} onClick={() => go(tb.to)} aria-label={t(tb.k)}><span className="nav-ic">{Ic ? <Ic size={30} /> : <span className="nav-av">{p.profile.avatar}</span>}</span><span className="nav-l">{t(tb.k)}</span></button>; });
}
function InstallBtn({ t }) {
  const can = useInstall();
  if (!can || standalone()) return null;
  return <button className="installbtn" onClick={install}><span>💻</span><span><b>{t('inst_title')}</b><small>{t('inst_sub')}</small></span></button>;
}
function Shell() {
  const [route, setRoute] = useState(() => parse(location.hash));
  const p = useProgress(), [lang, t] = useLang();
  useEffect(() => { const f = () => { setRoute(parse(location.hash)); window.scrollTo({ top: 0 }); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => onTrack(() => setRoute(r => [...r])), []);
  const hdr = useRef(null), [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { const f = () => setMenuOpen(false); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { const el = hdr.current; if (!el) return; const set = () => document.documentElement.style.setProperty('--tbh', el.offsetHeight + 'px'); set(); const ro = new ResizeObserver(set); ro.observe(el); return () => ro.disconnect(); });
  useEffect(() => { if (p.celeb) { sfx.win(); confetti(); setTimeout(confetti, 600); } }, [p.celeb]);
  const parent = parentOf(route);
  const crumb = route.length ? (TITLES[route[0]] ? t(TITLES[route[0]]) : '') + (route[0] === 'drill' ? (route[1] === 'wd' ? ' · HTML/CSS' : ' · JavaScript') : '') + (route[route.length - 1] && /^\d+$/.test(route[route.length - 1]) ? ` · ${+route[route.length - 1] + 1}` : '') : '';
  const [a, b] = route;
  const n = route.length > (a === 'drill' ? 2 : 1) ? +route[route.length - 1] : null;
  let screen, wide = true;
  if (!a) { screen = <Path route={['path', getTrack(p)]} />; wide = false; }
  else if (a === 'path') { screen = <Path route={route} />; wide = false; }
  else if (a === 'hub') screen = <Home />;
  else if (a === 'lessons') screen = <Lessons />;
  else if (a === 'ref') screen = <Reference />;
  else if (a === 'js') screen = <Course lesson={n} />;
  else if (a === 'web') screen = <Web lesson={n} />;
  else if (a === 'drill') screen = <Drill kind={b === 'wd' ? 'wd' : 'jsd'} level={n} />;
  else if (a === 'prac') screen = <Practice level={n} />;
  else if (a === 'css') screen = <CssGame level={n} />;
  else if (a === 'puzzle') screen = <Puzzle level={n} />;
  else if (a === 'robot') screen = <Robot level={n} />;
  else if (a === 'rating') screen = <Rating />;
  else if (a === 'me') screen = <Profile />;
  else if (a === 'review') screen = <Review />;
  else { screen = <Path route={['path', getTrack(p)]} />; wide = false; }
  const immersive = a === 'path' && route.length >= 4, game = a === 'robot' && n != null;
  const isTabRoot = TABS.some(tb => tb.to === route.join('/')) || (a === 'path' && route.length <= 2);
  if (!p.profile) return <div className="app v2 solo"><main className="screen"><Welcome /></main></div>;
  return (
    <div className={'app v2' + (immersive ? ' immersive' : '') + (wide ? ' wide' : ' narrowc') + (game ? ' game' : '') + (menuOpen ? ' menu-open' : '')}>
      {game && <button className={'gamearrow' + (menuOpen ? ' up' : '')} onPointerDown={e => { e.preventDefault(); setMenuOpen(m => !m); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMenuOpen(m => !m); } }} aria-label={t('nav_learn')} aria-expanded={menuOpen}><svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></button>}
      {!immersive && <aside className="sidenav"><button className="brand" onClick={() => go('')}><img src="./logo-512.png" width="42" height="42" alt="" /><b>IT Code</b></button><NavItems route={route} t={t} p={p} /><div className="sn-fill" /><InstallBtn t={t} /></aside>}
      <div className="maincol">
        {!immersive && <header className="topbar2" ref={hdr}><StatBar />{!isTabRoot && parent !== null && <div className="backrow"><button className="backbtn" onClick={() => go(parent)} aria-label={t('back')}>←</button><b>{crumb}</b></div>}</header>}
        <main className="screen" key={route.join('/')}>
          <Suspense fallback={<div className="loading"><BotFace mood="think" size={60} /></div>}>{screen}</Suspense>
        </main>
      </div>
      {!immersive && !wide && <aside className="rightcol"><SidePanel /></aside>}
      {!immersive && <nav className="bottomnav"><NavItems route={route} t={t} p={p} /></nav>}
      {p.celeb && <div className="celeb" onClick={p.closeCeleb}><div className="celeb-box sticker" onClick={e => e.stopPropagation()}><div className="celeb-rays" /><div className="celeb-ic">{p.celeb.ic}</div><h2>{p.celeb.title}</h2><p className="celeb-t">{p.celeb.text}</p>{p.celeb.sub && <small>{p.celeb.sub}</small>}<button className="btn mint big" autoFocus onClick={p.closeCeleb}>{t('great')}</button></div></div>}
      <FacePrompt />
      <div className="toasts" aria-live="polite">{p.toasts.map(x => <div key={x.id} className={'toast' + (x.small ? ' small' : '')}><span className="ic">{x.ic}</span><span><b>{x.title}</b>{x.text && <small>{x.text}</small>}</span></div>)}</div>
    </div>
  );
}
export default function App() { return <ProgressProvider><TipProvider><Shell /></TipProvider></ProgressProvider>; }
