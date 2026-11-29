import { useEffect, useState, lazy, Suspense } from 'react';
import { ProgressProvider, TipProvider, useProgress, sumStars } from './components/ui.jsx';
import { audio, setSound } from './lib/sound.js';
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
import Welcome from './screens/Welcome.jsx';
import { useLang, setLang } from './lib/i18n.js';

const parse = h => h.replace(/^#\/?/, '').split('/').filter(Boolean);
export const go = path => { location.hash = '#/' + path; };
const TITLES = { js: 't_js', web: 't_web', drill: 't_drill', prac: 't_prac', css: 't_css', puzzle: 't_puzzle', robot: 't_robot', rating: 't_rating', me: 't_me', review: 't_review' };
function parentOf(r) {
  if (!r.length) return null;
  if (r[0] === 'drill') return r.length > 2 ? `drill/${r[1]}` : r[1] === 'wd' ? 'web' : 'js';
  return r.length > 1 ? r[0] : '';
}

function Shell() {
  const [route, setRoute] = useState(() => parse(location.hash));
  const [snd, setSnd] = useState(audio.on);
  const p = useProgress(), [lang, t] = useLang();
  useEffect(() => { const f = () => { setRoute(parse(location.hash)); window.scrollTo({ top: 0 }); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const total = Object.values(p.stars).reduce((a, o) => a + sumStars(o), 0);
  const parent = parentOf(route);
  const crumb = route.length ? (TITLES[route[0]] ? t(TITLES[route[0]]) : '') + (route[0] === 'drill' ? (route[1] === 'wd' ? ' · HTML/CSS' : ' · JavaScript') : '') + (route[route.length - 1] && /^\d+$/.test(route[route.length - 1]) ? ` · ${+route[route.length - 1] + 1}` : '') : '';
  const [a, b] = route;
  const n = route.length > (a === 'drill' ? 2 : 1) ? +route[route.length - 1] : null;
  let screen;
  if (!a) screen = <Home />;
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
  else screen = <Home />;
  if (!p.profile) return <div className="app"><main className="screen"><Welcome /></main></div>;
  return (
    <div className="app">
      <header className="topbar">
        <button className="logo" onClick={() => go('')} aria-label={t('home')}><span className="mk">{'{ }'}</span><span><b>Код Устаканасы</b><small>{t('appSub')}</small></span></button>
        {parent !== null && <button className="btn small back" onClick={() => go(parent)}>{t('back')}</button>}
        <div className="crumb">{crumb}</div>
        <div className="tb-right">
          <button className={'pill flamepill' + (p.streak ? ' on' : '')} onClick={() => go('me')} title={t('p_streak')}>🔥 {p.streak}</button>
          <button className="pill" onClick={() => go('rating')} title={t('rating')}><span className="s">★</span>{total}</button>
          <button className="btn small langbtn" onClick={() => { const l = lang === 'ky' ? 'ru' : 'ky'; setLang(l); p.setProfile({ lang: l }); }} aria-label="Тил / Язык">{lang === 'ky' ? 'KG' : 'RU'}</button>
          <button className="btn small sndbtn" onClick={() => { setSound(!snd); setSnd(!snd); }} aria-label={t('sound')}>{snd ? '🔊' : '🔇'}</button>
          <button className="tbav" onClick={() => go('me')} aria-label={t('profile')}>{p.profile.avatar}</button>
        </div>
      </header>
      <main className="screen" key={route.join('/')}>
        <Suspense fallback={<div className="loading">{t('loading')}</div>}>{screen}</Suspense>
      </main>
      <div className="toasts" aria-live="polite">{p.toasts.map(x => <div key={x.id} className={'toast' + (x.small ? ' small' : '')}><span className="ic">{x.ic}</span><span><b>{x.title}</b>{x.text && <small>{x.text}</small>}</span></div>)}</div>
    </div>
  );
}
export default function App() { return <ProgressProvider><TipProvider><Shell /></TipProvider></ProgressProvider>; }
