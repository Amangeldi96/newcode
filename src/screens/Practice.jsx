import { useEffect, useRef, useState } from 'react';
import CodeArea from '../components/CodeArea.jsx';
import { practiceTask } from '../data/gens.js';
import { useProgress, useBot, Guide, WebCode, LevelGrid, MapHead, ResultModal } from '../components/ui.jsx';
import { pracDoc, ctxFor } from '../lib/practice.js';
import { store } from '../lib/store.js';
import { sfx, confetti } from '../lib/sound.js';
import { go } from '../App.jsx';
import { explainError, errTitle } from '../lib/errors.js';
import { getLang } from '../lib/i18n.js';
const Tx = (ky, ru) => (getLang() === 'ru' ? ru : ky);

const LBL_KY = ['консоль', 'өзгөрмө', 'DOM', 'DOM', 'окуялар', 'циклдер', 'функциялар', 'функциялар', 'аралаш', 'аралаш'], LBL_RU = ['консоль', 'переменные', 'DOM', 'DOM', 'события', 'циклы', 'функции', 'функции', 'микс', 'микс'];
const LBL = new Proxy([], { get: (_, k) => (getLang() === 'ru' ? LBL_RU : LBL_KY)[k] });
function Task({ i }) {
  const T = practiceTask(i), p = useProgress();
  const [code, setCode] = useState(() => store.get('pcode:' + i, T.starter));
  const [con, setCon] = useState(null), [res, setRes] = useState(null), [modal, setModal] = useState(null);
  const [bot, say] = useBot(Tx('Оң жакта кодуңду жаз. «Иштет» кодду иштетет, «Текшер» тапшырманын аткарылганын текшерет.', 'Пиши код справа. «Запустить» запускает код, «Проверить» проверяет, выполнено ли задание.'));
  const frame = useRef(null), fails = useRef(0), sol = useRef(false), hints = useRef(0);
  const run = c => new Promise(ok => { const f = frame.current; f.onload = () => setTimeout(() => ok(f), 60); f.srcdoc = pracDoc(T.html, c); });
  const show = f => { const w = f.contentWindow, lines = [...(w.__logs || []), ...(w.__errs || []).map(t => ({ k: 'e', t }))]; setCon(lines); return w.__errs || []; };
  useEffect(() => { run(''); }, []);
  const onRun = async () => { const errs = show(await run(code)); say(errs.length ? Tx('Ката чыкты! Консолдогу кызыл сапты оку: анда кайсы сап экени жазылган.', 'Ошибка! Прочитай красную строку в Консоли: там написано, в какой строке.') : Tx('Код иштеди. Эми «Текшер» бас.', 'Код сработал. Теперь нажми «Проверить».'), errs.length ? 'sad' : 'idle'); };
  const onCheck = async () => {
    const f = await run(code), errs = show(f);
    let r; try { r = await T.check(ctxFor(f, code)); } catch (e) { r = [{ ok: false, msg: Tx('Текшерүү учурунда ката: ', 'Ошибка при проверке: ') + e.message }]; }
    setRes({ list: r, errs: errs.length });
    if (r.every(x => x.ok) && !errs.length) {
      const got = sol.current ? 1 : fails.current === 0 ? 3 : fails.current < 3 ? 2 : 1;
      p.give('prac', i, got); sfx.win(); confetti(); say(Tx('Баары туура! Сен чыныгы программистсиң!', 'Всё верно! Ты настоящий программист!'), 'happy');
      setTimeout(() => setModal({ stars: got, title: got === 3 ? Tx('Биринчи аракетте!', 'С первой попытки!') : Tx('Тапшырма аткарылды!', 'Задание выполнено!'), text: sol.current ? Tx('Чечимди көрүп жаздың, ошондуктан 1 жылдыз.', 'Ты подсмотрел решение, поэтому 1 звезда.') : Tx(`Ката аракеттер: ${fails.current}.`, `Неудачных попыток: ${fails.current}.`), onNext: () => go(`prac/${Math.min(249, i + 1)}`), onReplay: () => location.reload(), onMap: () => go('prac'), nextLabel: Tx(`${i + 2}-тапшырма →`, `Задание ${i + 2} →`) }), 600);
    } else { fails.current++; sfx.err(); say(Tx('Азырынча бардыгы эмес. Кызыл ✗ белгилерди кара.', 'Пока не всё. Посмотри на красные ✗.') + (fails.current >= 2 ? Tx(' «Кеңеш» жардам берет.', ' Поможет «Подсказка».') : ''), 'sad'); }
  };
  return (
    <div className="pgrid">
      <div className="pcol">
        <div className="sticker task"><div className="eyebrow">{Tx('JS практикум', 'JS-практикум')} · {i + 1}/250</div><h2>{T.title}</h2><p className="goal">{T.goal}</p></div>
        {T.html && <div className="sticker pbox"><div className="lang">{Tx('Берилген HTML', 'Данный HTML')}</div><WebCode src={T.html} lang="html" onExplain={(t, tok) => say(t, 'idle', tok)} /></div>}
        <div className="sticker pbox"><div className="lang">{Tx('Барак (натыйжа)', 'Страница (результат)')}</div><iframe ref={frame} className="pframe" title={Tx("Натыйжа", "Результат")} /></div>
        <Guide bot={bot} />
      </div>
      <div className="pcol">
        <div className="editor"><div className="ed-head"><span><b>script.js</b> · {Tx('өзүң жаз', 'пиши сам')}</span></div>
          <CodeArea lang="js" className="codearea" value={code} aria-label={Tx("Код", "Код")} onChange={v => { setCode(v); store.set('pcode:' + i, v); }} /></div>
        <div className="actions"><button className="btn mint run" onClick={onRun}>{Tx('▶ Иштет', '▶ Запустить')}</button><button className="btn grape" onClick={onCheck}>{Tx('✓ Текшер', '✓ Проверить')}</button><button className="btn sun" onClick={() => { hints.current++; const solLines = T.sol.split('\n'), half = solLines.slice(0, Math.max(1, Math.ceil(solLines.length / 2))).join('\n'); if (hints.current === 1) say(Tx('Кеңеш 1/3: ', 'Подсказка 1/3: ') + T.hint + Tx(' Дагы бассаң, чечимдин башын көрсөтөм.', ' Нажмёшь ещё — покажу начало решения.'), 'think'); else if (hints.current === 2) say(Tx('Кеңеш 2/3: чечим ушундан башталат. Калганын өзүң улант! (Жылдыз азайбайт.)', 'Подсказка 2/3: решение начинается так. Продолжи сам! (Звёзды не уменьшатся.)'), 'think', half + '\n…'); else { sol.current = true; say(Tx('Кеңеш 3/3: толук чечим (1 жылдыз берилет). Аны көчүрбөй, өзүң терип жаз:', 'Подсказка 3/3: полное решение (будет 1 звезда). Не копируй — набери сам:'), 'idle', T.sol); } }}>{Tx('Кеңеш', 'Подсказка')}{hints.current ? ` ${Math.min(3, hints.current)}/3` : ''}</button><button className="btn" onClick={() => { sol.current = true; say(Tx('Бир чечим. Аны көчүрбөй, өзүң терип жаз (1 жылдыз берилет):', 'Одно решение. Не копируй — набери сам (будет 1 звезда):'), 'idle', T.sol); }}>{Tx('Чечим', 'Решение')}</button></div>
        <div className="sticker panel"><h4>Консоль <small>console.log</small></h4><div className="console">{!con ? <div className="empty">{Tx('Азырынча бош.', 'Пока пусто.')}</div> : !con.length ? <div className="empty">{Tx('(Консолго эч нерсе чыккан жок)', '(В консоль ничего не выведено)')}</div> : con.map((l, j) => <div key={j} className={l.k}>{l.t}{l.k === 'e' && <div className="errhelp"><b>🤖 {errTitle()}</b> {explainError(l.t, code)}</div>}</div>)}</div></div>
        {res && <div className="sticker pbox"><div className="lang">{Tx('Текшерүү', 'Проверка')}</div><ul className="checks">{res.list.map((x, j) => <li key={j} className={x.ok ? 'ok' : 'no'}>{x.ok ? '✓' : '✗'} {x.msg}</li>)}{res.errs > 0 && <li className="no">✗ {Tx('Кодуңда ката бар (Консолду кара)', 'В коде ошибка (смотри Консоль)')}</li>}</ul></div>}
      </div>
      <ResultModal data={modal} onClose={() => setModal(null)} />
    </div>
  );
}
export default function Practice({ level }) {
  const p = useProgress();
  if (level != null) return <Task i={level} key={level} />;
  return <div className="mapwrap"><MapHead title={Tx("JS практикум", "JS-практикум")} sub={Tx("250 уникалдуу тапшырма: кодду өзүң жазасың, программа аны иштетип, текшерет. Ар бир тапшырма башка.", "250 уникальных заданий: пишешь код сам, программа запускает и проверяет его. Каждое задание другое.")} stars={p.stars.prac} onGo={i => go(`prac/${i}`)} /><LevelGrid stars={p.stars.prac} label={i => LBL[Math.floor(i / 25)]} onOpen={i => go(`prac/${i}`)} /></div>;
}
