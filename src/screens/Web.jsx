import { useRef, useState } from 'react';
import CodeArea from '../components/CodeArea.jsx';
import { WEB } from '../data/web.js';
import { useProgress, useBot, Guide, WebCode, Shadow } from '../components/ui.jsx';
import { ChapterMap, Quiz } from './Course.jsx';
import { sfx, confetti } from '../lib/sound.js';
import { go } from '../App.jsx';

function Block({ x, say }) {
  const ex = (t, tok) => say(t, 'idle', tok);
  return <>
    {x.h && <><div className="lang">HTML</div><WebCode src={x.h} lang="html" onExplain={ex} /></>}
    {x.s && <><div className="lang">CSS</div><WebCode src={x.s} lang="css" onExplain={ex} /></>}
    <div className="lang">Натыйжа</div><Shadow html={x.h} css={x.s} />
  </>;
}
function Lesson({ i }) {
  const L = WEB[i], p = useProgress(), first = useRef(!p.done.web[i]);
  const [bot, say] = useBot('Коддун каалаган бөлүгүнө бас: тег, атрибут, касиет же белги. Эмне экенин айтып берем.');
  const [h, setH] = useState(L.ex[0].h || ''), [s, setS] = useState(L.ex[0].s || '');
  return (
    <div className="lview">
      <div className="lhead sticker web"><div className="eyebrow">{L.ch} · {i + 1}/{WEB.length}-сабак</div><h2>{L.t}</h2><div className="word"><code>{L.w}</code><span>деген</span><b>{L.m}</b><span>дегенди билдирет</span></div></div>
      <Guide bot={bot} sticky />
      <section className="sticker lsec"><h3>Бул эмне?</h3><p dangerouslySetInnerHTML={{ __html: L.what }} /><h3>Кайда колдонулат?</h3><p dangerouslySetInnerHTML={{ __html: L.where }} /></section>
      <section className="lsec plain"><h3>Мисалдар</h3><div className="exgrid">{L.ex.map((x, j) => <div key={j} className="exc sticker"><Block x={x} say={say} /><p className="exn">{x.n}</p></div>)}</div></section>
      <section className="lsec plain"><h3>Бул жерге колдонсоң эмне болот?</h3><div className="vsgrid">{L.vs.map((x, j) => <div key={j} className={'vsc sticker ' + (x.ok ? 'good' : 'bad')}><div className="tag">{x.ok ? '✓ Туура' : '✗ Ката'}</div><Block x={x} say={say} /><p>{x.n}</p></div>)}</div></section>
      <section className="sticker lsec"><h3>Текшерүү</h3><Quiz qs={L.q} say={say} codeFor={c => <pre className="code">{c}</pre>} onDone={() => { p.markDone('web', i); if (first.current) { confetti(); sfx.win(); first.current = false; } say('Азамат! Сабак бүттү.', 'happy'); }} /></section>
      <section className="sticker lsec"><h3>Өзүң жазып көр</h3><p className="sub">HTML жана CSS'ти өзгөрт: натыйжа ошол замат жаңыланат.</p>
        <div className="play"><div><div className="lang">HTML</div><CodeArea lang="html" value={h} onChange={setH} aria-label="HTML" /><div className="lang">CSS</div><CodeArea lang="css" extra={{ selectors: [...new Set([...h.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/).map(c => '.' + c)))] }} value={s} onChange={setS} aria-label="CSS" /></div><div><div className="lang">Натыйжа</div><Shadow className="wpv big" html={h} css={s} /></div></div></section>
      <div className="lnav"><button className="btn" disabled={i === 0} onClick={() => go(`web/${i - 1}`)}>← Мурунку</button><button className="btn" onClick={() => go('web')}>Бардык сабактар</button><button className="btn grape" onClick={() => go(i === WEB.length - 1 ? 'web' : `web/${i + 1}`)}>{i === WEB.length - 1 ? 'Бүттү' : 'Кийинки сабак →'}</button></div>
    </div>
  );
}
export default function Web({ lesson }) {
  const p = useProgress();
  if (lesson != null && WEB[lesson]) return <Lesson i={lesson} key={lesson} />;
  return <ChapterMap list={WEB} done={p.done.web} prefix="web" drill="drill/wd" hero="web" title={<>HTML жана <span>CSS</span></>} sub="Сайттын скелети (HTML) жана кийими (CSS). Ар бир тег жана касиет эмнени билдирерин, туура жана ката колдонсоң эмне болорун көрөсүң." />;
}
