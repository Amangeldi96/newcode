import { useEffect, useRef, useState } from 'react';
import CodeArea from '../components/CodeArea.jsx';
import { practiceTask } from '../data/gens.js';
import { useProgress, useBot, Guide, WebCode, LevelGrid, MapHead, ResultModal } from '../components/ui.jsx';
import { pracDoc, ctxFor } from '../lib/practice.js';
import { store } from '../lib/store.js';
import { sfx, confetti } from '../lib/sound.js';
import { go } from '../App.jsx';
import { explainError, errTitle } from '../lib/errors.js';

const LBL = ['консоль', 'өзгөрмө', 'DOM', 'DOM', 'окуялар', 'циклдер', 'функциялар', 'функциялар', 'аралаш', 'аралаш'];
function Task({ i }) {
  const T = practiceTask(i), p = useProgress();
  const [code, setCode] = useState(() => store.get('pcode:' + i, T.starter));
  const [con, setCon] = useState(null), [res, setRes] = useState(null), [modal, setModal] = useState(null);
  const [bot, say] = useBot('Оң жакта кодуңду жаз. «Иштет» кодду иштетет, «Текшер» тапшырманын аткарылганын текшерет.');
  const frame = useRef(null), fails = useRef(0), sol = useRef(false), hints = useRef(0);
  const run = c => new Promise(ok => { const f = frame.current; f.onload = () => setTimeout(() => ok(f), 60); f.srcdoc = pracDoc(T.html, c); });
  const show = f => { const w = f.contentWindow, lines = [...(w.__logs || []), ...(w.__errs || []).map(t => ({ k: 'e', t }))]; setCon(lines); return w.__errs || []; };
  useEffect(() => { run(''); }, []);
  const onRun = async () => { const errs = show(await run(code)); say(errs.length ? 'Ката чыкты! Консолдогу кызыл сапты оку: анда кайсы сап экени жазылган.' : 'Код иштеди. Эми «Текшер» бас.', errs.length ? 'sad' : 'idle'); };
  const onCheck = async () => {
    const f = await run(code), errs = show(f);
    let r; try { r = await T.check(ctxFor(f, code)); } catch (e) { r = [{ ok: false, msg: 'Текшерүү учурунда ката: ' + e.message }]; }
    setRes({ list: r, errs: errs.length });
    if (r.every(x => x.ok) && !errs.length) {
      const got = sol.current ? 1 : fails.current === 0 ? 3 : fails.current < 3 ? 2 : 1;
      p.give('prac', i, got); sfx.win(); confetti(); say('Баары туура! Сен чыныгы программистсиң!', 'happy');
      setTimeout(() => setModal({ stars: got, title: got === 3 ? 'Биринчи аракетте!' : 'Тапшырма аткарылды!', text: sol.current ? 'Чечимди көрүп жаздың, ошондуктан 1 жылдыз.' : `Ката аракеттер: ${fails.current}.`, onNext: () => go(`prac/${Math.min(249, i + 1)}`), onReplay: () => location.reload(), onMap: () => go('prac'), nextLabel: `${i + 2}-тапшырма →` }), 600);
    } else { fails.current++; sfx.err(); say('Азырынча бардыгы эмес. Кызыл ✗ белгилерди кара.' + (fails.current >= 2 ? ' «Кеңеш» жардам берет.' : ''), 'sad'); }
  };
  return (
    <div className="pgrid">
      <div className="pcol">
        <div className="sticker task"><div className="eyebrow">JS практикум · {i + 1}/250</div><h2>{T.title}</h2><p className="goal">{T.goal}</p></div>
        {T.html && <div className="sticker pbox"><div className="lang">Берилген HTML</div><WebCode src={T.html} lang="html" onExplain={(t, tok) => say(t, 'idle', tok)} /></div>}
        <div className="sticker pbox"><div className="lang">Барак (натыйжа)</div><iframe ref={frame} className="pframe" title="Натыйжа" /></div>
        <Guide bot={bot} />
      </div>
      <div className="pcol">
        <div className="editor"><div className="ed-head"><span><b>script.js</b> · өзүң жаз</span></div>
          <CodeArea lang="js" className="codearea" value={code} aria-label="Код" onChange={v => { setCode(v); store.set('pcode:' + i, v); }} /></div>
        <div className="actions"><button className="btn mint run" onClick={onRun}>▶ Иштет</button><button className="btn grape" onClick={onCheck}>✓ Текшер</button><button className="btn sun" onClick={() => { hints.current++; const solLines = T.sol.split('\n'), half = solLines.slice(0, Math.max(1, Math.ceil(solLines.length / 2))).join('\n'); if (hints.current === 1) say('Кеңеш 1/3: ' + T.hint + ' Дагы бассаң, чечимдин башын көрсөтөм.', 'think'); else if (hints.current === 2) say('Кеңеш 2/3: чечим ушундан башталат. Калганын өзүң улант! (Жылдыз азайбайт.)', 'think', half + '\n…'); else { sol.current = true; say('Кеңеш 3/3: толук чечим (1 жылдыз берилет). Аны көчүрбөй, өзүң терип жаз:', 'idle', T.sol); } }}>Кеңеш{hints.current ? ` ${Math.min(3, hints.current)}/3` : ''}</button><button className="btn" onClick={() => { sol.current = true; say('Бир чечим. Аны көчүрбөй, өзүң терип жаз (1 жылдыз берилет):', 'idle', T.sol); }}>Чечим</button></div>
        <div className="sticker panel"><h4>Консоль <small>console.log</small></h4><div className="console">{!con ? <div className="empty">Азырынча бош.</div> : !con.length ? <div className="empty">(Консолго эч нерсе чыккан жок)</div> : con.map((l, j) => <div key={j} className={l.k}>{l.t}{l.k === 'e' && <div className="errhelp"><b>🤖 {errTitle()}</b> {explainError(l.t, code)}</div>}</div>)}</div></div>
        {res && <div className="sticker pbox"><div className="lang">Текшерүү</div><ul className="checks">{res.list.map((x, j) => <li key={j} className={x.ok ? 'ok' : 'no'}>{x.ok ? '✓' : '✗'} {x.msg}</li>)}{res.errs > 0 && <li className="no">✗ Кодуңда ката бар (Консолду кара)</li>}</ul></div>}
      </div>
      <ResultModal data={modal} onClose={() => setModal(null)} />
    </div>
  );
}
export default function Practice({ level }) {
  const p = useProgress();
  if (level != null) return <Task i={level} key={level} />;
  return <div className="mapwrap"><MapHead title="JS практикум" sub="250 уникалдуу тапшырма: кодду өзүң жазасың, программа аны иштетип, текшерет. Ар бир тапшырма башка." stars={p.stars.prac} onGo={i => go(`prac/${i}`)} /><LevelGrid stars={p.stars.prac} label={i => LBL[Math.floor(i / 25)]} onOpen={i => go(`prac/${i}`)} /></div>;
}
