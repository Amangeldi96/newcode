import { useMemo, useRef, useState } from 'react';
import CodeArea from '../components/CodeArea.jsx';
import { explainError, errTitle } from '../lib/errors.js';
import COURSE_KY from '../data/course.json';
import { useLang, getLang } from '../lib/i18n.js';
import { courseRu } from '../data/ru/index.js';

const K = {
  ky: { les: 'сабак', cont: n => `Улантуу: ${n}-сабак →`, first: 'Биринчи сабактан башта →', drill: 'Машыгуу: 250 суроо', guide: 'Чет тилин үйрөнгөндөй эле: адегенде сөздөрдү, анан аларды сүйлөмгө кантип кошууну үйрөнөбүз!', ch: n => `${n}-бөлүм`, empty: '{k.empty}', rand: 'Кокус сан: ар иштеткенде башка чыгат.', before: 'Мурун', after: 'Кийин', bdm: 'Бул сап эмне кылат:', bdv: 'Бул саптан кийин кутучаларда:', bdn: 'Бул саптагы белгилер жогоруда түшүндүрүлдү.', again: '↻ Кайра', run: '▶ Иштет', bdHide: 'Түшүндүрмөнү жашыр', bdShow: 'Ар бир бөлүгүн түшүндүр', qBad: 'Эч нерсе эмес! Мисалдарды дагы бир кара да, кайра тандап көр.', right: 'Туура! ', wrong: 'Туура эмес, дагы аракет кыл.', err: 'Ката', try: 'Өзүң жазып көр', trySub: 'Кодду өзгөртүп, ▶ бас. Бул жерде Консоль гана иштейт (барак элементтери жок).', own: 'Өз кодуң', reset: 'Баштапкы код', wait: 'Иштеп жатат...', blocked: 'Бул баракта браузер жазылган кодду түз иштетүүгө уруксат бербейт. Мисалдардагы ▶ баскычтары иштейт.', timeout: 'Код 2 секунддан ашык иштеди, ошондуктан токтотулду. Чексиз цикл жокпу?', hello: "console.log('Салам!');", bot0: "Адегенде түшүндүрмөнү оку. Коддун каалаган бөлүгүнө бас: мисалы ' ; же console. Мен ал эмне экенин айтып берем. ▶ натыйжаны көрсөтөт, акырында тест бар!", eyebrow: (c, n, i, t) => `${c}-бөлүм · ${n} · ${i}/${t}-сабак`, means: ['деген', 'дегенди билдирет'], what: 'Бул эмне?', where: 'Кайда колдонулат?', exs: 'Мисалдар', vs: 'Бул жерге колдонсоң эмне болот?', vsSub: 'Туура колдонуу менен катаны салыштыр.', ok: '✓ Туура', bad: '✗ Ката', check: 'Текшерүү', done: 'Азамат! Сабак бүттү. Кийинки сабакка өтсөң болот.', prev: '← Мурунку', all: 'Бардык сабактар', fin: 'Бүттү', next: 'Кийинки сабак →', from0: 'нөлдөн', wBot: 'Коддун каалаган бөлүгүнө бас: тег, атрибут, касиет же белги. Эмне экенин айтып берем.', res: 'Натыйжа', wEyebrow: (n, i, t) => `${n} · ${i}/${t}-сабак`, wDone: 'Азамат! Сабак бүттү.', wTrySub: "HTML жана CSS'ти өзгөрт: натыйжа ошол замат жаңыланат.", wAnd: 'жана', wSub: 'Сайттын скелети (HTML) жана кийими (CSS). Ар бир тег жана касиет эмнени билдирерин, туура жана ката колдонсоң эмне болорун көрөсүң.', sub: 'Ар бир сабакта бир жаңы сөз же буйрук: анын мааниси, кайда колдонулары, туура жана ката мисалдар, өзгөрмөлөрдүн ар бир саптагы мааниси жана тест.' },
  ru: { les: 'уроков', cont: n => `Продолжить: урок ${n} →`, first: 'Начать с первого урока →', drill: 'Тренировка: 250 вопросов', guide: 'Как при изучении иностранного языка: сначала учим слова, потом — как собирать из них предложения!', ch: n => `Глава ${n}`, empty: '(В консоль ничего не выведено)', rand: 'Случайное число: при каждом запуске другое.', before: 'До', after: 'После', bdm: 'Что делает эта строка:', bdv: 'После этой строки в коробках:', bdn: 'Знаки этой строки объяснены выше.', again: '↻ Ещё раз', run: '▶ Запустить', bdHide: 'Скрыть объяснение', bdShow: 'Объяснить каждую часть', qBad: 'Ничего страшного! Посмотри примеры ещё раз и выбери снова.', right: 'Верно! ', wrong: 'Неверно, попробуй ещё.', err: 'Ошибка', try: 'Попробуй сам', trySub: 'Измени код и нажми ▶. Здесь работает только Консоль (без элементов страницы).', own: 'Твой код', reset: 'Исходный код', wait: 'Выполняется...', blocked: 'На этой странице браузер не разрешает запускать написанный код. Кнопки ▶ в примерах работают.', timeout: 'Код работал больше 2 секунд, поэтому остановлен. Нет ли бесконечного цикла?', hello: "console.log('Привет!');", bot0: "Сначала прочитай объяснение. Нажми на любую часть кода, например ' ; или console, — я расскажу, что это. ▶ покажет результат, в конце — тест!", eyebrow: (c, n, i, t) => `Глава ${c} · ${n} · урок ${i}/${t}`, means: ['значит', ''], what: 'Что это?', where: 'Где используется?', exs: 'Примеры', vs: 'Что будет, если использовать так?', vsSub: 'Сравни правильное использование и ошибку.', ok: '✓ Верно', bad: '✗ Ошибка', check: 'Проверка', done: 'Молодец! Урок пройден. Можно переходить к следующему.', prev: '← Назад', all: 'Все уроки', fin: 'Готово', next: 'Следующий урок →', from0: 'с нуля', wBot: 'Нажми на любую часть кода: тег, атрибут, свойство или знак. Расскажу, что это.', res: 'Результат', wEyebrow: (n, i, t) => `${n} · урок ${i}/${t}`, wDone: 'Молодец! Урок пройден.', wTrySub: 'Меняй HTML и CSS: результат обновится сразу.', wAnd: 'и', wSub: 'Скелет сайта (HTML) и его одежда (CSS). Увидишь, что значит каждый тег и свойство и что будет при правильном и ошибочном использовании.', sub: 'В каждом уроке одно новое слово или команда: что значит, где используется, правильные и ошибочные примеры, значения переменных на каждой строке и тест.' },
};
const COURSE_LIST = () => (getLang() === 'ru' ? courseRu(COURSE_KY) : COURSE_KY);
export const useK = () => K[useLang()[0]] || K.ky;
import { useProgress, useBot, Guide, CodeBlock, Shadow } from '../components/ui.jsx';
import { breakdown } from '../lib/code.js';
import { sfx, confetti } from '../lib/sound.js';
import { FMT_SRC } from '../lib/fmt.js';
import { go } from '../App.jsx';

const chapters = () => { const m = new Map(); COURSE_LIST().forEach((L, i) => { if (!m.has(L.ch)) m.set(L.ch, []); m.get(L.ch).push(i); }); return [...m]; };
export function ChapterMap({ list, done, prefix, title, sub, drill, hero }) {
  const k = useK(), first = Math.max(0, list.findIndex((_, i) => !done[i]));
  const n = Object.keys(done).length;
  const ch = useMemo(() => { const m = new Map(); list.forEach((L, i) => { if (!m.has(L.ch)) m.set(L.ch, []); m.get(L.ch).push(i); }); return [...m]; }, [list]);
  return (
    <div className="cmap">
      <div className={'sticker chero ' + hero}>
        <div>
          <h2>{title}</h2><p>{sub}</p>
          <div className="cprog"><div className="cbar"><i style={{ width: n / list.length * 100 + '%' }} /></div><span>{n} / {list.length} {k.les}</span></div>
          <div className="row2"><button className="btn grape" onClick={() => go(`${prefix}/${first}`)}>{n ? k.cont(first + 1) : k.first}</button><button className="btn sun" onClick={() => go(drill)}>{k.drill}</button></div>
        </div>
        <Guide bot={{ text: k.guide, mood: 'happy', n: 0 }} />
      </div>
      <div className="cchaps">{ch.map(([name, ids], ci) => { const dn = ids.filter(i => done[i]).length; return (
        <div className="sticker cchap" key={name}>
          <header><div><div className="num">{k.ch(ci + 1)}</div><h3>{name}</h3></div><span className={'cnt' + (dn === ids.length ? ' all' : '')}>{dn}/{ids.length}</span></header>
          {ids.map(i => <button key={i} className={'crow' + (done[i] ? ' done' : '') + (i === first && !done[i] ? ' next' : '')} onClick={() => go(`${prefix}/${i}`)}><span className="ck">{done[i] ? '✓' : i + 1}</span><span className="tt"><b>{list[i].t}</b><code>{list[i].w}</code></span></button>)}
        </div>); })}</div>
    </div>
  );
}
function Out({ ex, code }) {
  const k = useK();
  return (
    <>
      <div className="cons">{typeof ex.out === 'string' ? <div className="w">{ex.out}</div> : !ex.out || !ex.out.length ? <div className="empty">(Консолго эч нерсе чыккан жок)</div> : ex.out.map((o, i) => <div key={i} className={o.k || ''}>{o.t}{o.k === 'e' && code != null && <div className="errhelp"><b>🤖 {errTitle()}</b> {explainError(o.t, code)}</div>}</div>)}</div>
      {ex.rand && <div className="rnote">{k.rand}</div>}
      {ex.after != null && <div className="pvs"><div><span>{k.before}</span><Shadow className="pv" html={ex.html} /></div><div><span>{k.after}</span><Shadow className="pv" html={ex.after} /></div></div>}
    </>
  );
}
function Breakdown({ src, steps }) {
  const k = useK(), rows = useMemo(() => breakdown(src, steps), [src, steps]);
  return <div className="bd">{rows.map((r, i) => (
    <div className="bdl" key={i}>
      <pre className="code one">{r.line}</pre>
      {r.meaning && <p className="bdm"><b>{k.bdm}</b> {r.meaning}</p>}
      {r.state && <p className="bdv">{k.bdv} {Object.entries(r.state).map(([k, v]) => <code key={k}>{k} = {v}</code>)}</p>}
      {r.items.length ? <ul>{r.items.map((it, j) => <li key={j}><code>{it.tok}</code><span>{it.text}</span></li>)}</ul> : !r.meaning && <p className="bdn">{k.bdn}</p>}
    </div>))}</div>;
}
function Example({ ex, say }) {
  const k = useK(), [run, setRun] = useState(false), [bd, setBd] = useState(false), [n, setN] = useState(0);
  return (
    <div className="exc sticker">
      <CodeBlock src={ex.c} onExplain={(t, tok) => say(t, 'idle', tok)} />
      <div className="exfoot">
        <button className="btn small mint" onClick={() => { setRun(true); setN(n + 1); sfx.tick(); }}>{run ? k.again : k.run}</button>
        <button className="btn small" onClick={() => setBd(!bd)}>{bd ? k.bdHide : k.bdShow}</button>
        <span>{ex.n}</span>
      </div>
      {bd && <div className="bdwrap"><Breakdown src={ex.c} steps={ex.steps} /></div>}
      {run && <div className="exout" key={n}><Out ex={ex} /></div>}
    </div>
  );
}
export function Quiz({ qs, onDone, say, codeFor }) {
  const k = useK(), [st, setSt] = useState(() => qs.map(() => ({ wrong: [], right: false })));
  return qs.map((q, j) => (
    <div className="quiz" key={j}>
      <p className="qq">{j + 1}. {q.q}</p>
      {q.c && codeFor(q.c)}
      <div className="opts">{q.o.map((o, k) => <button key={k} className={'opt' + (st[j].right && k === q.a ? ' right' : '') + (st[j].wrong.includes(k) ? ' wrong' : '')} disabled={st[j].right || st[j].wrong.includes(k)} onClick={() => {
        const ns = st.map((x, i) => i !== j ? x : k === q.a ? { ...x, right: true } : { ...x, wrong: [...x.wrong, k] });
        setSt(ns);
        if (k === q.a) { sfx.coin(); if (ns.every(x => x.right)) onDone(); } else { sfx.err(); say(k.qBad, 'sad'); }
      }}>{o}</button>)}</div>
      {(st[j].right || st[j].wrong.length > 0) && <p className="why">{st[j].right ? k.right + q.why : k.wrong}</p>}
    </div>));
}
const SBX = `self.onmessage = e => { const out = []; ${FMT_SRC}
  const con = { log: (...a) => out.push({ k: '', t: a.map(x => __fmt(x, true)).join(' ') }), error: (...a) => out.push({ k: 'e', t: a.map(x => __fmt(x, true)).join(' ') }), warn: (...a) => out.push({ k: 'w', t: a.map(x => __fmt(x, true)).join(' ') }) };
  try { (new Function('console', e.data))(con); } catch (err) { if (err && err.name === 'EvalError') { postMessage({ blocked: true }); return; } out.push({ k: 'e', t: err.name + ': ' + err.message }); }
  setTimeout(() => postMessage({ out }), 700); };`;
let sbxUrl = null;
function runSandbox(code) {
  return new Promise(res => {
    let w;
    try { sbxUrl = sbxUrl || URL.createObjectURL(new Blob([SBX], { type: 'text/javascript' })); w = new Worker(sbxUrl); } catch { res({ blocked: true }); return; }
    const t = setTimeout(() => { w.terminate(); res({ out: [], timeout: true }); }, 2500);
    w.onmessage = e => { clearTimeout(t); w.terminate(); res(e.data); };
    w.onerror = e => { e.preventDefault(); clearTimeout(t); w.terminate(); res({ out: [{ k: 'e', t: e.message || 'Ката' }] }); };
    w.postMessage(code);
  });
}
function Sandbox({ initial }) {
  const k = useK(), [code, setCode] = useState(initial), [res, setRes] = useState(null);
  return (
    <section className="sticker lsec">
      <h3>{k.try}</h3><p className="sub">{k.trySub}</p>
      <CodeArea lang="js" className="sbx" value={code} onChange={setCode} aria-label={k.own} />
      <div className="exfoot"><button className="btn small mint" onClick={async () => { setRes({ wait: true }); setRes(await runSandbox(code)); }}>{k.run}</button><button className="btn small" onClick={() => { setCode(initial); setRes(null); }}>{k.reset}</button></div>
      {res && (res.wait ? <div className="cons"><div className="empty">{k.wait}</div></div> : res.blocked ? <div className="cons"><div className="w">{k.blocked}</div></div> : <><Out ex={{ out: res.out }} code={code} />{res.timeout && <div className="rnote">{k.timeout}</div>}</>)}
    </section>
  );
}
function Lesson({ i }) {
  const k = useK(), L = COURSE_LIST()[i], p = useProgress();
  const [bot, say] = useBot(k.bot0);
  const chIdx = chapters().findIndex(([n]) => n === L.ch);
  const first = useRef(!p.done.js[i]);
  return (
    <div className="lview">
      <div className="lhead sticker"><div className="eyebrow">{k.eyebrow(chIdx + 1, L.ch, i + 1, COURSE_LIST().length)}</div><h2>{L.t}</h2>
        <div className="word"><code>{L.w}</code><span>{k.means[0]}</span><b>{L.m}</b>{k.means[1] && <span>{k.means[1]}</span>}</div></div>
      <Guide bot={bot} sticky />
      <section className="sticker lsec"><h3>{k.what}</h3><p dangerouslySetInnerHTML={{ __html: L.what }} /><h3>{k.where}</h3><p dangerouslySetInnerHTML={{ __html: L.where }} /></section>
      <section className="lsec plain"><h3>{k.exs}</h3><div className="exgrid">{L.ex.map((ex, j) => <Example key={j} ex={ex} say={say} />)}</div></section>
      <section className="lsec plain"><h3>{k.vs}</h3><p className="sub">{k.vsSub}</p>
        <div className="vsgrid">{L.vs.map((ex, j) => <div key={j} className={'vsc sticker ' + (ex.ok ? 'good' : 'bad')}><div className="tag">{ex.ok ? k.ok : k.bad}</div><CodeBlock src={ex.c} onExplain={(t, tok) => say(t, 'idle', tok)} /><Out ex={ex} /><p>{ex.n}</p></div>)}</div></section>
      <section className="sticker lsec"><h3>{k.check}</h3><Quiz qs={L.q} say={say} codeFor={c => <CodeBlock src={c} onExplain={(t, tok) => say(t, 'idle', tok)} />} onDone={() => { p.markDone('js', i); if (first.current) { confetti(); sfx.win(); first.current = false; } say(k.done, 'happy'); }} /></section>
      <Sandbox initial={(L.ex.find(e => !e.html && !e.noRun) || { c: k.hello }).c} />
      <div className="lnav"><button className="btn" disabled={i === 0} onClick={() => go(`js/${i - 1}`)}>{k.prev}</button><button className="btn" onClick={() => go('js')}>{k.all}</button><button className="btn grape" onClick={() => go(i === COURSE_LIST().length - 1 ? 'js' : `js/${i + 1}`)}>{i === COURSE_LIST().length - 1 ? k.fin : k.next}</button></div>
    </div>
  );
}
export default function Course({ lesson }) {
  const p = useProgress(), k = useK();
  if (lesson != null && COURSE_LIST()[lesson]) return <Lesson i={lesson} key={lesson} />;
  return <ChapterMap list={COURSE_LIST()} done={p.done.js} prefix="js" drill="drill/jsd" hero="" title={<>JavaScript <span>{k.from0}</span></>} sub={k.sub} />;
}
