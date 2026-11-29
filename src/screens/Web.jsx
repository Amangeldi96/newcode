import { useRef, useState } from 'react';
import CodeArea from '../components/CodeArea.jsx';
import { WEB as WEB_KY } from '../data/web.js';
import { getLang } from '../lib/i18n.js';
import { webRu } from '../data/ru/index.js';
import { useProgress, useBot, Guide, WebCode, Shadow } from '../components/ui.jsx';
import { ChapterMap, Quiz, useK } from './Course.jsx';

const WL = () => (getLang() === 'ru' ? webRu(WEB_KY) : WEB_KY);
import { sfx, confetti } from '../lib/sound.js';
import { go } from '../App.jsx';

function Block({ x, say }) {
  const k = useK(), ex = (t, tok) => say(t, 'idle', tok);
  return <>
    {x.h && <><div className="lang">HTML</div><WebCode src={x.h} lang="html" onExplain={ex} /></>}
    {x.s && <><div className="lang">CSS</div><WebCode src={x.s} lang="css" onExplain={ex} /></>}
    <div className="lang">{k.res}</div><Shadow html={x.h} css={x.s} />
  </>;
}
function Lesson({ i }) {
  const k = useK(), WEB = WL(), L = WEB[i], p = useProgress(), first = useRef(!p.done.web[i]);
  const [bot, say] = useBot(k.wBot);
  const [h, setH] = useState(L.ex[0].h || ''), [s, setS] = useState(L.ex[0].s || '');
  return (
    <div className="lview">
      <div className="lhead sticker web"><div className="eyebrow">{k.wEyebrow(L.ch, i + 1, WEB.length)}</div><h2>{L.t}</h2><div className="word"><code>{L.w}</code><span>{k.means[0]}</span><b>{L.m}</b>{k.means[1] && <span>{k.means[1]}</span>}</div></div>
      <Guide bot={bot} sticky />
      <section className="sticker lsec"><h3>{k.what}</h3><p dangerouslySetInnerHTML={{ __html: L.what }} /><h3>{k.where}</h3><p dangerouslySetInnerHTML={{ __html: L.where }} /></section>
      <section className="lsec plain"><h3>{k.exs}</h3><div className="exgrid">{L.ex.map((x, j) => <div key={j} className="exc sticker"><Block x={x} say={say} /><p className="exn">{x.n}</p></div>)}</div></section>
      <section className="lsec plain"><h3>{k.vs}</h3><div className="vsgrid">{L.vs.map((x, j) => <div key={j} className={'vsc sticker ' + (x.ok ? 'good' : 'bad')}><div className="tag">{x.ok ? k.ok : k.bad}</div><Block x={x} say={say} /><p>{x.n}</p></div>)}</div></section>
      <section className="sticker lsec"><h3>{k.check}</h3><Quiz qs={L.q} say={say} codeFor={c => <pre className="code">{c}</pre>} onDone={() => { p.markDone('web', i); if (first.current) { confetti(); sfx.win(); first.current = false; } say(k.wDone, 'happy'); }} /></section>
      <section className="sticker lsec"><h3>{k.try}</h3><p className="sub">{k.wTrySub}</p>
        <div className="play"><div><div className="lang">HTML</div><CodeArea lang="html" value={h} onChange={setH} aria-label="HTML" /><div className="lang">CSS</div><CodeArea lang="css" extra={{ selectors: [...new Set([...h.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/).map(c => '.' + c)))] }} value={s} onChange={setS} aria-label="CSS" /></div><div><div className="lang">{k.res}</div><Shadow className="wpv big" html={h} css={s} /></div></div></section>
      <div className="lnav"><button className="btn" disabled={i === 0} onClick={() => go(`web/${i - 1}`)}>{k.prev}</button><button className="btn" onClick={() => go('web')}>{k.all}</button><button className="btn grape" onClick={() => go(i === WEB.length - 1 ? 'web' : `web/${i + 1}`)}>{i === WEB.length - 1 ? k.fin : k.next}</button></div>
    </div>
  );
}
export default function Web({ lesson }) {
  const p = useProgress(), k = useK(), WEB = WL();
  if (lesson != null && WEB[lesson]) return <Lesson i={lesson} key={lesson} />;
  return <ChapterMap list={WEB} done={p.done.web} prefix="web" drill="drill/wd" hero="web" title={<>HTML {k.wAnd} <span>CSS</span></>} sub={k.wSub} />;
}
