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

const parse = h => h.replace(/^#\/?/, '').split('/').filter(Boolean);
export const go = path => { location.hash = '#/' + path; };
const TITLES = { js: 'JavaScript нөлдөн', web: 'HTML жана CSS', drill: 'Машыгуу', prac: 'JS практикум', css: 'CSS оюну', puzzle: 'Код тизүү', robot: 'Робот оюну' };
function parentOf(r) {
  if (!r.length) return null;
  if (r[0] === 'drill') return r.length > 2 ? `drill/${r[1]}` : r[1] === 'wd' ? 'web' : 'js';
  return r.length > 1 ? r[0] : '';
}

function Shell() {
  const [route, setRoute] = useState(() => parse(location.hash));
  const [snd, setSnd] = useState(audio.on);
  const p = useProgress();
  useEffect(() => { const f = () => { setRoute(parse(location.hash)); window.scrollTo({ top: 0 }); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const total = Object.values(p.stars).reduce((a, o) => a + sumStars(o), 0);
  const parent = parentOf(route);
  const crumb = route.length ? (TITLES[route[0]] || '') + (route[0] === 'drill' ? (route[1] === 'wd' ? ' · HTML/CSS' : ' · JavaScript') : '') + (route[route.length - 1] && /^\d+$/.test(route[route.length - 1]) ? ` · ${+route[route.length - 1] + 1}` : '') : '';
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
  else screen = <Home />;
  return (
    <div className="app">
      <header className="topbar">
        <button className="logo" onClick={() => go('')} aria-label="Башкы бет"><span className="mk">{'{ }'}</span><span><b>Код Устаканасы</b><small>Программалоону кыргызча үйрөн</small></span></button>
        {parent !== null && <button className="btn small back" onClick={() => go(parent)}>← Артка</button>}
        <div className="crumb">{crumb}</div>
        <div className="tb-right">
          <span className="pill" title="Бардык жылдыздар"><span className="s">★</span>{total}</span>
          <button className="btn small" onClick={() => { setSound(!snd); setSnd(!snd); }}>Үн: {snd ? 'бар' : 'жок'}</button>
        </div>
      </header>
      <main className="screen" key={route.join('/')}>
        <Suspense fallback={<div className="loading">Жүктөлүүдө…</div>}>{screen}</Suspense>
      </main>
    </div>
  );
}
export default function App() { return <ProgressProvider><TipProvider><Shell /></TipProvider></ProgressProvider>; }
