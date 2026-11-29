import { useEffect, useMemo, useRef, useState } from 'react';
import { TRACKS, TASKS, TASK_NAMES, nodesOf, buildSession, runJs, checkWrite, norm } from '../data/path.js';
import { useProgress, BotFace, Shadow } from '../components/ui.jsx';
import CodeArea from '../components/CodeArea.jsx';
import { useLang, L } from '../lib/i18n.js';
import { hl, hlHtml } from '../lib/code.js';
import { sfx, confetti } from '../lib/sound.js';
import { explainError } from '../lib/errors.js';
import { go } from '../App.jsx';

export const PKIND = { js: 'pj', web: 'pw' };
const PRAISE = { ky: ['Азамат!', 'Мыкты!', 'Туура!', 'Сонун!', 'Укмуш!', 'Так ошондой!'], ru: ['Отлично!', 'Молодец!', 'Верно!', 'Супер!', 'Великолепно!', 'Именно так!'] };
const T = {
  ky: { check: 'Текшер', cont: 'Улантуу', got: 'Түшүндүм →', correct: 'Туура жооп:', wrong: 'Туура эмес', fill: 'Бош жерди толтур', build: 'Кодду курап чык', order: 'Саптарды туура иретке тиз', match: 'Жуптарын тап', write: 'Өзүң жаз', demo: 'Бит көрсөтөт', result: 'Жыйынтык', console: 'Консоль', yourRes: 'Сенин жыйынтыгың', want: 'Керек', run: '▶ Иштет', skip: 'Өткөрүү', done: 'Тапшырма бүттү!', nodeDone: 'Тема бүттү! 🎉', nextOpen: 'Кийинки тема ачылды', acc: 'Тактык', time: 'Убакыт', combo: '{n} катары менен туура!', start: 'БАШТА', again: 'Кайталоо', task: 'Тапшырма', locked: 'Адегенде мурунку теманы бүтүр', practice: 'Машыгуу (жылдыз жок)', quit: 'Чыгасыңбы? Прогресс сакталбайт.', tapBelow: 'Төмөндөгү бөлүктөрдү басып тиз', unit: 'Бөлүм', of: 'дан', taskOf: '{a}/{b} тапшырма' },
  ru: { check: 'Проверить', cont: 'Продолжить', got: 'Понятно →', correct: 'Правильный ответ:', wrong: 'Неверно', fill: 'Заполни пропуск', build: 'Собери код', order: 'Расставь строки по порядку', match: 'Найди пары', write: 'Напиши сам', demo: 'Бит показывает', result: 'Результат', console: 'Консоль', yourRes: 'Твой результат', want: 'Нужно', run: '▶ Запустить', skip: 'Пропустить', done: 'Задание выполнено!', nodeDone: 'Тема пройдена! 🎉', nextOpen: 'Открыта следующая тема', acc: 'Точность', time: 'Время', combo: '{n} подряд верно!', start: 'НАЧАТЬ', again: 'Повторить', task: 'Задание', locked: 'Сначала пройди предыдущую тему', practice: 'Тренировка (без звёзд)', quit: 'Выйти? Прогресс не сохранится.', tapBelow: 'Нажимай на кусочки ниже', unit: 'Раздел', of: 'из', taskOf: 'Задание {a}/{b}' },
};
const tt = (lang, k, v) => { let s = (T[lang] || T.ky)[k] || k; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
const Code = ({ src, kind }) => <pre className="code pcode" dangerouslySetInnerHTML={{ __html: (kind === 'html' ? hlHtml(src) : src.split('\n').map(hl).join('\n')) }} />;

function Result({ kind, item, code }) {
  if (kind === 'js') { const r = runJs(code ?? item.code); return <div className="cons small">{r.out.map((l, i) => <div key={i}>{l}</div>)}{r.err && <div className="e">{r.err}</div>}</div>; }
  return <Shadow className="wpv pprev" html={kind === 'css' ? item.html : (code ?? item.code)} css={kind === 'css' ? (code ?? item.code) : ''} />;
}

/* ---------------- steps ---------------- */
function Demo({ st, lang }) {
  return <div className="st-demo">
    <div className="botsay"><BotFace mood="happy" size={58} /><div className="bubble"><div className="who">БИТ</div><div className="say">{lang === 'ru' ? 'Смотри, как это делается:' : 'Кара, мен көрсөтөйүн:'} <b>{st.item.task}</b></div></div></div>
    {st.kind === 'css' && <><div className="lbl-sm">HTML</div><Code src={st.item.html} kind="html" /></>}
    <div className="lbl-sm">{st.kind === 'css' ? 'CSS' : st.kind === 'js' ? 'JavaScript' : 'HTML'}</div>
    <Code src={st.item.code} kind={st.kind === 'html' ? 'html' : 'js'} />
    <div className="lbl-sm">{st.kind === 'js' ? tt(lang, 'console') : tt(lang, 'result')}</div>
    <Result kind={st.kind} item={st.item} />
    <p className="explain">💡 {st.item.explain}</p>
  </div>;
}
function Fill({ st, ans, setAns, locked }) {
  return <div className="st-fill">
    <pre className="code pcode fillcode">{st.before}<span className={'blank' + (ans ? ' on' : '')}>{ans || '     '}</span>{st.after}</pre>
    <div className="chips">{st.opts.map(o => <button key={o} disabled={locked} className={'chip' + (ans === o ? ' sel' : '')} onClick={() => { setAns(ans === o ? null : o); sfx.tick(); }}>{o}</button>)}</div>
  </div>;
}
function Build({ st, ans, setAns, locked, lang }) {
  const used = new Set((ans || []).map(x => x.i)), put = (ans || []);
  return <div className="st-build">
    <div className="buildline">{put.length ? put.map((x, k) => <button key={x.i} disabled={locked} className="chip code" onClick={() => { setAns(put.filter((_, j) => j !== k)); sfx.back(); }}>{x.x}</button>) : <span className="ph">{tt(lang, 'tapBelow')}</span>}</div>
    <div className="chips bank">{st.bank.map(x => <button key={x.i} disabled={locked || used.has(x.i)} className={'chip code' + (used.has(x.i) ? ' ghost' : '')} onClick={() => { setAns([...put, x]); sfx.place(); }}>{x.x}</button>)}</div>
  </div>;
}
function Order({ st, ans, setAns, locked }) {
  const put = ans || [], used = new Set(put.map(x => x.i));
  return <div className="st-order">
    <div className="orderbox">{put.map((x, k) => <button key={x.i} disabled={locked} className="oline" onClick={() => { setAns(put.filter((_, j) => j !== k)); sfx.back(); }}><span>{k + 1}</span><code dangerouslySetInnerHTML={{ __html: hl(x.l) }} /></button>)}{put.length < st.lines.length && <div className="oline ph">…</div>}</div>
    <div className="orderbank">{st.lines.map(x => <button key={x.i} disabled={locked || used.has(x.i)} className={'oline' + (used.has(x.i) ? ' ghost' : '')} onClick={() => { setAns([...put, x]); sfx.place(); }}><code dangerouslySetInnerHTML={{ __html: hl(x.l) }} /></button>)}</div>
  </div>;
}
function Mcq({ st, ans, setAns, locked, lang }) {
  return <div className="st-mcq">
    {st.code && <Code src={st.code} kind="js" />}
    <div className="mopts">{st.opts.map((o, k) => <button key={o} disabled={locked} className={'mopt' + (ans === o ? ' sel' : '') + (st.mono ? ' mono' : '')} onClick={() => { setAns(o); sfx.tick(); }}><span className="k">{k + 1}</span><span className="v">{o}</span></button>)}</div>
  </div>;
}
function Match({ st, setAns, onAllMatched }) {
  const [sel, setSel] = useState(null), [done, setDone] = useState([]), [bad, setBad] = useState(null);
  const pick = (side, v) => {
    if (done.includes(v)) return;
    if (!sel || sel.side === side) { setSel({ side, v }); sfx.tick(); return; }
    const l = side === 'l' ? v : sel.v, r = side === 'r' ? v : sel.v, ok = st.pairs.some(p => p[0] === l && p[1] === r);
    if (ok) { const d = [...done, l, r]; setDone(d); sfx.coin(); setSel(null); if (d.length === st.pairs.length * 2) { setAns('ok'); onAllMatched(); } }
    else { setBad([l, r]); sfx.err(); setSel(null); setAns('miss'); setTimeout(() => { setBad(null); setAns(null); }, 600); }
  };
  const cls = (side, v) => 'mt' + (done.includes(v) ? ' ok' : '') + (sel && sel.side === side && sel.v === v ? ' sel' : '') + (bad && bad.includes(v) ? ' bad' : '');
  return <div className="st-match"><div className="mcol">{st.left.map(v => <button key={v} className={cls('l', v) + ' mono'} onClick={() => pick('l', v)}>{v}</button>)}</div><div className="mcol">{st.right.map(v => <button key={v} className={cls('r', v)} onClick={() => pick('r', v)}>{v}</button>)}</div></div>;
}
function Write({ st, ans, setAns, locked, lang }) {
  const [shown, setShown] = useState(null);
  return <div className="st-write">
    <div className="botsay"><BotFace mood="think" size={52} /><div className="bubble"><div className="who">БИТ</div><div className="say"><b>{st.item.task}</b></div></div></div>
    {st.kind === 'css' && <><div className="lbl-sm">HTML</div><Code src={st.item.html} kind="html" /></>}
    {st.kind === 'js' && <div className="want"><span className="lbl-sm">{tt(lang, 'want')} ({tt(lang, 'console')}):</span><div className="cons small">{runJs(st.item.code).out.map((l, i) => <div key={i}>{l}</div>)}</div></div>}
    {st.kind !== 'js' && <div className="want"><span className="lbl-sm">{tt(lang, 'want')}:</span><Result kind={st.kind} item={st.item} /></div>}
    <CodeArea lang={st.kind === 'html' ? 'html' : st.kind === 'css' ? 'css' : 'js'} className="codearea pwrite" value={ans || ''} onChange={v => { setAns(v); setShown(null); }} readOnly={locked} aria-label="code" placeholder={st.kind === 'css' ? `${st.item.sel} { ... }` : ''} />
    <div className="wrow"><button className="btn small" onClick={() => setShown(ans || '')}>{tt(lang, 'run')}</button></div>
    {shown != null && <div className="want"><span className="lbl-sm">{tt(lang, 'yourRes')}:</span>{st.kind === 'js' ? (() => { const r = runJs(shown); return <div className="cons small">{r.out.map((l, i) => <div key={i}>{l}</div>)}{r.err && <div className="e">{r.err}<div className="errhelp">{explainError(r.err, shown)}</div></div>}</div>; })() : <Result kind={st.kind} item={st.item} code={shown} />}</div>}
  </div>;
}

/* ---------------- session player ---------------- */
function Session({ track, ni, task }) {
  const p = useProgress(), [lang] = useLang(), nodes = nodesOf(track), node = nodes[ni], key = PKIND[track];
  const have = p.stars[key][ni] || 0, counts = task === have && have < TASKS;
  const [seed] = useState(() => (have >= TASKS || task < have) ? Math.floor(Math.random() * 1e6) : ni * 13 + task + 1);
  const base = useMemo(() => buildSession(node, task, seed), [node, task, seed]);
  const [queue, setQueue] = useState(base), [k, setK] = useState(0), [ans, setAns] = useState(null), [fb, setFb] = useState(null);
  const [right, setRight] = useState(0), [tries, setTries] = useState(0), [combo, setCombo] = useState(0), [comboShow, setComboShow] = useState(0), [end, setEnd] = useState(null);
  const t0 = useRef(Date.now()), retried = useRef(new Set());
  const st = queue[k], total = queue.length;
  if (typeof window !== 'undefined') window.__pathStep = st;
  const answerText = () => st.t === 'fill' ? st.before + st.a + st.after : st.t === 'build' ? st.a.join(' ') : st.t === 'order' ? st.a.join('\n') : st.t === 'mcq' ? st.a : st.t === 'write' ? st.item.code : '';
  const check = () => {
    if (st.t === 'demo') { next(); return; }
    let ok = false, extra = null;
    if (st.t === 'fill' || st.t === 'mcq') ok = ans === st.a;
    else if (st.t === 'build') ok = norm((ans || []).map(x => x.x).join('')) === norm(st.a.join(''));
    else if (st.t === 'order') ok = (ans || []).map(x => x.l).join('\n') === st.a.join('\n');
    else if (st.t === 'match') ok = ans === 'ok';
    else if (st.t === 'write') { const r = checkWrite(st.item, st.kind, ans || ''); ok = r.ok; if (!ok && st.kind === 'js') extra = `${tt(lang, 'yourRes')}: ${r.got}`; }
    setTries(x => x + 1);
    if (ok) { setRight(x => x + 1); const c = combo + 1; setCombo(c); if (c >= 3 && c % 3 === 0) { setComboShow(c); setTimeout(() => setComboShow(0), 1600); } sfx.coin(); setFb({ ok: true, msg: PRAISE[lang][Math.floor(Math.random() * 6)], why: st.item?.explain && st.t !== 'write' ? null : null }); }
    else {
      setCombo(0); sfx.err(); setFb({ ok: false, msg: tt(lang, 'wrong'), extra, ans: answerText(), why: st.item?.explain });
      if (!retried.current.has(k)) { retried.current.add(k); setQueue(q => [...q, { ...st }]); }
    }
  };
  const next = () => {
    if (k + 1 < queue.length) { setAns(null); setFb(null); setK(k + 1); return; }
    const acc = tries ? Math.round(right / tries * 100) : 100, secs = Math.round((Date.now() - t0.current) / 1000);
    const nodeDone = counts && task + 1 === TASKS;
    if (counts) p.give(key, ni, task + 1);
    if (acc === 100 && counts) p.addBonus(5);
    sfx.win(); confetti(); if (nodeDone) setTimeout(confetti, 500);
    setEnd({ acc, secs, nodeDone, xp: (counts ? 10 : 0) + (acc === 100 && counts ? 5 : 0) });
  };
  if (end) return <EndScreen end={end} node={node} track={track} ni={ni} task={task} counts={counts} lang={lang} nodes={nodes} />;
  const canCheck = st.t === 'demo' || (st.t === 'match' ? ans === 'ok' : st.t === 'build' || st.t === 'order' ? ans && ans.length > 0 : !!(ans && String(ans).trim()));
  const title = st.t === 'mcq' ? L(st.q, lang) : tt(lang, st.t);
  return (
    <div className="sess">
      <div className="sess-top"><button className="xbtn" onClick={() => { if (k === 0 || confirm(tt(lang, 'quit'))) go(`path/${track}`); }} aria-label="close">✕</button>
        <div className="sbar"><i style={{ width: (k / total * 100) + '%' }} /></div>
        <span className={'combo' + (combo >= 2 ? ' on' : '')}>🔥 {combo}</span></div>
      {comboShow > 0 && <div className="combopop">{tt(lang, 'combo', { n: comboShow })}</div>}
      <div className="sess-body" key={k}>
        <div className="sess-kicker">{node.ic} {L(node, lang)} · {L(TASK_NAMES[task], lang)}</div>
        <h2 className="sess-title">{title}</h2>
        {st.t === 'demo' && <Demo st={st} lang={lang} />}
        {st.t === 'fill' && <Fill st={st} ans={ans} setAns={setAns} locked={!!fb} />}
        {st.t === 'build' && <Build st={st} ans={ans} setAns={setAns} locked={!!fb} lang={lang} />}
        {st.t === 'order' && <Order st={st} ans={ans} setAns={setAns} locked={!!fb} />}
        {st.t === 'mcq' && <Mcq st={st} ans={ans} setAns={setAns} locked={!!fb} lang={lang} />}
        {st.t === 'match' && <Match st={st} setAns={setAns} onAllMatched={() => {}} />}
        {st.t === 'write' && <Write st={st} ans={ans} setAns={setAns} locked={!!fb} lang={lang} />}
      </div>
      <div className={'sess-foot' + (fb ? (fb.ok ? ' good' : ' bad') : '')}>
        <div className="foot-in">
          {fb && <div className="fbtext"><b>{fb.ok ? '✔ ' : '✖ '}{fb.msg}</b>{!fb.ok && fb.ans && <><small>{tt(lang, 'correct')}</small><pre className="fbans">{fb.ans}</pre></>}{fb.extra && <small>{fb.extra}</small>}{!fb.ok && fb.why && <small className="why">💡 {fb.why}</small>}</div>}
          {!fb && st.t === 'write' && <button className="btn" onClick={() => { setFb({ ok: false, msg: tt(lang, 'skip'), ans: answerText(), why: st.item.explain }); setCombo(0); setTries(x => x + 1); if (!retried.current.has(k)) { retried.current.add(k); setQueue(q => [...q, { ...st }]); } }}>{tt(lang, 'skip')}</button>}
          {fb ? <button className={'btn big ' + (fb.ok ? 'mint' : 'coral')} onClick={next} autoFocus>{tt(lang, 'cont')}</button>
            : <button className={'btn big ' + (canCheck ? 'mint' : 'off')} disabled={!canCheck} onClick={check}>{st.t === 'demo' ? tt(lang, 'got') : tt(lang, 'check')}</button>}
        </div>
      </div>
    </div>
  );
}
function EndScreen({ end, node, track, ni, task, counts, lang, nodes }) {
  const p = useProgress(), have = p.stars[PKIND[track]][ni] || 0, nextNode = nodes[ni + 1];
  return (
    <div className={'endscr' + (end.nodeDone ? ' big' : '')}>
      <div className="end-bot"><BotFace mood="happy" size={end.nodeDone ? 120 : 96} /></div>
      <h1>{end.nodeDone ? tt(lang, 'nodeDone') : tt(lang, 'done')}</h1>
      <div className="end-node"><span className="nic">{node.ic}</span><b>{L(node, lang)}</b><div className="nstars big">{Array.from({ length: TASKS }, (_, i) => <span key={i} className={i < have ? 'on' + (counts && i === task ? ' pop' : '') : ''}>★</span>)}</div></div>
      <div className="end-stats">
        <div className="es xp"><small>XP</small><b>+{end.xp}</b></div>
        <div className="es acc"><small>{tt(lang, 'acc')}</small><b>{end.acc}%</b></div>
        <div className="es time"><small>{tt(lang, 'time')}</small><b>{Math.floor(end.secs / 60)}:{String(end.secs % 60).padStart(2, '0')}</b></div>
      </div>
      {end.nodeDone && nextNode && <p className="unlock">🔓 {tt(lang, 'nextOpen')}: <b>{nextNode.ic} {L(nextNode, lang)}</b></p>}
      <button className="btn mint big" autoFocus onClick={() => go(`path/${track}?n=${end.nodeDone ? ni + 1 : ni}`)}>{tt(lang, 'cont')}</button>
    </div>
  );
}

/* ---------------- path map ---------------- */
const OFF = [0, 1, 1.6, 1, 0, -1, -1.6, -1];
function PathMap({ track, focus }) {
  const p = useProgress(), [lang] = useLang(), T0 = TRACKS[track], nodes = nodesOf(track), key = PKIND[track];
  const starsOf = i => p.stars[key][i] || 0;
  let cur = nodes.findIndex((_, i) => starsOf(i) < TASKS); if (cur < 0) cur = nodes.length;
  const [open, setOpen] = useState(null);
  const curRef = useRef(null);
  useEffect(() => { setTimeout(() => curRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 150); }, [track]);
  let gi = 0;
  return (
    <div className="pathwrap">
      <div className="ptabs">{Object.entries(TRACKS).map(([k, v]) => <button key={k} aria-pressed={k === track} onClick={() => go(`path/${k}`)}>{k === 'js' ? '⚡' : '🌐'} {L(v, lang)}</button>)}</div>
      {T0.units.map((u, ui) => {
        const ids = u.ids, first = gi, unitDone = ids.every((_, j) => starsOf(first + j) >= TASKS), unitOpen = first <= cur;
        const el = (
          <section key={ui} className={'unit' + (unitOpen ? '' : ' locked')} style={{ '--uc': u.c }}>
            <div className="ubanner"><div><small>{tt(lang, 'unit')} {ui + 1}</small><h3>{L(u, lang)}</h3><span>{ids.filter((_, j) => starsOf(first + j) >= TASKS).length} / {ids.length} {unitDone ? '🏆' : ''}</span></div><span className="uic">{nodes[first].ic}</span></div>
            <div className="nodes">
              {ids.map((_, j) => {
                const i = first + j, nd = nodes[i], s = starsOf(i), done = s >= TASKS, locked = i > cur, isCur = i === cur, off = OFF[(i) % OFF.length];
                return (
                  <div key={nd.id} className="nrow" style={{ '--off': off }}>
                    {isCur && j % 2 === 1 && <div className="sidebot" style={{ '--side': off > 0 ? -1 : 1 }}><BotFace mood="happy" size={64} /></div>}
                    <div className="nwrap" ref={isCur ? curRef : null}>
                      {isCur && <div className="startbub">{s ? tt(lang, 'taskOf', { a: s + 1, b: TASKS }) : tt(lang, 'start')}</div>}
                      <button className={'node' + (done ? ' done' : '') + (locked ? ' locked' : '') + (isCur ? ' cur' : '') + (focus === i ? ' focus' : '')} style={{ '--p': s / TASKS * 100 }} onClick={() => { setOpen(open === i ? null : i); sfx.tick(); }} aria-label={L(nd, lang)}>
                        <span className="nring" /><span className="face">{locked ? '🔒' : done ? '✓' : nd.ic}</span>
                      </button>
                      <div className="nstars">{Array.from({ length: TASKS }, (_, x) => <span key={x} className={x < s ? 'on' : ''}>★</span>)}</div>
                      <div className="nname">{L(nd, lang)}</div>
                      {open === i && <div className="npop" onClick={e => e.stopPropagation()}>
                        <b>{nd.ic} {L(nd, lang)}</b>
                        {locked ? <p>{tt(lang, 'locked')}</p> : <>
                          <p>{done ? L(TASK_NAMES[3], lang) + ' ✓' : `${tt(lang, 'task')} ${s + 1}/${TASKS}: ${L(TASK_NAMES[s], lang)}`}</p>
                          <div className="tlist">{TASK_NAMES.map((tn, x) => <span key={x} className={x < s ? 'on' : x === s ? 'now' : ''}>{x < s ? '★' : x + 1} {L(tn, lang)}</span>)}</div>
                          <button className="btn mint" onClick={() => go(`path/${track}/${i}/${done ? Math.floor(Math.random() * TASKS) : s}`)}>{done ? tt(lang, 'practice') : `${tt(lang, 'start')} +10 XP`}</button>
                        </>}
                      </div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
        gi += ids.length; return el;
      })}
      <div className="pathend">🏁</div>
    </div>
  );
}
export default function Path({ route }) {
  const [, track = 'js', ni, task] = route;
  const tr = TRACKS[track] ? track : 'js';
  const focus = +(new URLSearchParams(location.hash.split('?')[1] || '').get('n') ?? -1);
  if (ni != null && task != null) return <Session key={location.hash} track={tr} ni={+ni} task={+task} />;
  return <PathMap track={tr} focus={focus} />;
}
