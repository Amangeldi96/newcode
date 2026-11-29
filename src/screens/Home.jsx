import { useEffect, useRef } from 'react';
import { BotFace, useProgress, sumStars } from '../components/ui.jsx';
import { drawScene, drawBot } from '../lib/robotDraw.js';
import { hl } from '../lib/code.js';
import { go } from '../App.jsx';
import COURSE from '../data/course.json';
import { WEB } from '../data/web.js';

function RobotArt() {
  const cv = useRef(null);
  useEffect(() => {
    const L = { cols: [{ h: 1 }, { h: 1 }, { h: 1 }, { h: 0 }, { h: 1 }, { h: 1, it: 'gem' }, { h: 2 }, { h: 2 }, { h: 1 }, { h: 1, it: 'spike' }, { h: 1 }, { h: 1 }, { h: 1, it: 'flag' }, { h: 1 }], mirror: false };
    let raf;
    const f = () => {
      const c = cv.current; if (!c) return;
      const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
      const ctx = c.getContext('2d'), t = performance.now() / 1000, geo = drawScene(ctx, c.width, c.height, L, t, {});
      const x = 1 + ((t * .5) % 1) * 11; let y = x >= 6 && x < 7.5 ? 2 : 1, jy = 0;
      for (const [a, b, h0, h1] of [[2, 4, 1, 1], [5, 6, 1, 2], [8, 10, 1, 1]]) if (x > a && x < b) { const p = (x - a) / (b - a); y = h0 + (h1 - h0) * p; jy = Math.sin(p * Math.PI) * 1.1; }
      if (x >= 7.5 && x < 8) y = 2 - (x - 7.5) * 2;
      drawBot(ctx, geo.ox + (x + .5) * geo.ts, geo.topY(y + jy), geo.ts * 1.05, 1, 'happy', t);
      raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={cv} aria-hidden="true" />;
}
const code = src => <div className="codeart" dangerouslySetInnerHTML={{ __html: src.split('\n').map(hl).join('\n') }} />;
const ART = {
  js: <div className="wordart">{['let', 'if', 'for', 'function', 'console.log()', '=>', '[ ]', 'Map'].map((w, i) => <span key={w} style={{ '--r': `${[-6, 4, -3, 5, -4, 3, -5, 6][i]}deg` }}>{w}</span>)}</div>,
  web: <div className="tagart"><span>{'<h1>Салам</h1>\n<p class="card">…</p>\n\n.card { '}<b>color</b>{': teal; }'}</span></div>,
  jsd: code("let x = 3;\nx = x * 2;\nconsole.log(x);\n// ? → 6"),
  wd: <div className="quizart"><span>#id</span><span className="ok">.class</span><span>tag</span></div>,
  prac: code("function square(n) {\n  return n * n;\n}\n// ✓ square(4) → 16"),
  css: <div className="cssart"><div className="cs-a" /><div className="cs-b" /></div>,
  puzzle: code("while (!robot.atFlag()) {\n  if (robot.pitAhead()) {\n    robot.jump();\n  }\n}"),
  robot: <RobotArt />,
};
export default function Home() {
  const p = useProgress();
  const st = k => sumStars(p.stars[k]);
  const doneJs = Object.keys(p.done.js).length, doneWeb = Object.keys(p.done.web).length;
  const cards = [
    { id: 'js', to: 'js', c: '#ffc93c', tag: `${COURSE.length} сабак`, t: 'JavaScript нөлдөн', d: 'Ар бир сөз жана белги эмнени билдирет, кайда колдонулат. Өзгөрмөлөрдүн ар бир саптагы мааниси көрсөтүлөт.', v: doneJs, max: COURSE.length, unit: 'сабак' },
    { id: 'web', to: 'web', c: '#ff6fb5', tag: `${WEB.length} сабак`, t: 'HTML жана CSS', d: 'Барактын скелети жана кийими: тегдер, селекторлор, кутуча модели, flex, grid, анимация.', v: doneWeb, max: WEB.length, unit: 'сабак' },
    { id: 'jsd', to: 'drill/jsd', c: '#ff9a3d', tag: '250 суроо', t: 'JS машыгуу', d: 'Бул код эмне чыгарат? Ар бир суроо башка, улам татаалдайт.', v: st('jsd'), max: 750, unit: '★' },
    { id: 'wd', to: 'drill/wd', c: '#b98cff', tag: '250 суроо', t: 'HTML/CSS машыгуу', d: 'Тегдер, атрибуттар, селекторлор, кутуча, flex жана grid боюнча суроолор.', v: st('wd'), max: 750, unit: '★' },
    { id: 'prac', to: 'prac', c: '#22c993', tag: '250 тапшырма', t: 'JS практикум', d: 'Кодду өзүң жазасың: программа аны иштетип, текшерип берет.', v: st('prac'), max: 750, unit: '★' },
    { id: 'css', to: 'css', c: '#3db8ff', tag: '250 деңгээл', t: 'CSS оюну', d: 'Үлгүдөгүдөй кылып стилде. Кодуң узун болсо, аны кантип кыскартууну көрсөтөт.', v: st('cssg'), max: 750, unit: '★' },
    { id: 'puzzle', to: 'puzzle', c: '#6c4dff', tag: '250 деңгээл', t: 'Код тизүү', d: 'Аралаш код бөлүктөрүн туура иретке тизип, программанын кантип иштээрин көр.', v: st('learn'), max: 750, unit: '★' },
    { id: 'robot', to: 'robot', c: '#ff5468', tag: '250 деңгээл', t: 'Робот оюну', d: '14 түрдүү табышмак: тепкич, кристалл, рычаг, for, function, while, if.', v: st('robot'), max: 750, unit: '★' },
  ];
  return (
    <div className="home">
      <section className="hhero sticker">
        <div className="hh-text">
          <div className="eyebrow">Кыргыз тилинде · нөлдөн кесипкөй деңгээлге чейин</div>
          <h1>Программалоону <span>оюн ойноп</span> үйрөн</h1>
          <p>JavaScript, HTML жана CSS: ар бир сөз, ар бир белги түшүндүрүлөт. Анан өзүң код жазып, оюндарда машыгасың.</p>
          <div className="hstats"><span className="pill"><span className="s">★</span>{Object.values(p.stars).reduce((a, o) => a + sumStars(o), 0)} жылдыз</span><span className="pill">✓ {doneJs + doneWeb} сабак бүттү</span></div>
        </div>
        <div className="guide"><BotFace mood="happy" /><div className="bubble"><div className="who">БИТ</div><div className="say">Салам! Жаңы баштасаң, «JavaScript нөлдөн» сабагынан башта. Ар бир бөлүмдө 250 уникалдуу тапшырма бар.</div></div></div>
      </section>
      <div className="tiles">
        {cards.map((c, i) => (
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
