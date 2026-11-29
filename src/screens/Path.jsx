import { useEffect, useMemo, useRef, useState } from 'react';
import { TRACKS, TASKS, TASK_NAMES, nodesOf, buildSession, runJs, checkWrite, norm, checkType, REF_SEC, REF_CATRU } from '../data/path.js';
import { useProgress, BotFace, Shadow } from '../components/ui.jsx';
import CodeArea from '../components/CodeArea.jsx';
import { useLang, L, tr } from '../lib/i18n.js';
import { rng } from '../lib/rng.js';
import { dayKey } from '../lib/game.js';
import { IStar, ICheck, IChest, ITrophy, IGuide } from '../components/Icons.jsx';
import { hl, hlHtml } from '../lib/code.js';
import { sfx, confetti } from '../lib/sound.js';
import { explainError } from '../lib/errors.js';
import { go } from '../App.jsx';

export const PKIND = { js: 'pj', web: 'pw', ref: 'pr' };
const PRAISE = { ky: ['Азамат!', 'Мыкты!', 'Туура!', 'Сонун!', 'Укмуш!', 'Так ошондой!'], ru: ['Отлично!', 'Молодец!', 'Верно!', 'Супер!', 'Великолепно!', 'Именно так!'] };
const T = {
  ky: { card: 'Жаңы сөз', type: 'Атын жаз', typePh: 'Бул жерге жаз…', check: 'Текшер', cont: 'Улантуу', got: 'Түшүндүм →', correct: 'Туура жооп:', wrong: 'Туура эмес', fill: 'Бош жерди толтур', build: 'Кодду курап чык', order: 'Саптарды туура иретке тиз', match: 'Жуптарын тап', write: 'Өзүң жаз', demo: 'Бит көрсөтөт', result: 'Жыйынтык', console: 'Консоль', yourRes: 'Сенин жыйынтыгың', want: 'Керек', run: '▶ Иштет', skip: 'Өткөрүү', done: 'Тапшырма бүттү!', nodeDone: 'Тема бүттү! 🎉', nextOpen: 'Кийинки тема ачылды', acc: 'Тактык', time: 'Убакыт', combo: '{n} катары менен туура!', start: 'БАШТА', again: 'Кайталоо', task: 'Тапшырма', locked: 'Адегенде мурунку теманы бүтүр', practice: 'Машыгуу (жылдыз жок)', quit: 'Чыгасыңбы? Прогресс сакталбайт.', tapBelow: 'Төмөндөгү бөлүктөрдү басып тиз', unit: 'Бөлүм', of: 'дан', taskOf: '{a}/{b} тапшырма' },
  ru: { card: 'Новое слово', type: 'Напиши название', typePh: 'Напиши здесь…', check: 'Проверить', cont: 'Продолжить', got: 'Понятно →', correct: 'Правильный ответ:', wrong: 'Неверно', fill: 'Заполни пропуск', build: 'Собери код', order: 'Расставь строки по порядку', match: 'Найди пары', write: 'Напиши сам', demo: 'Бит показывает', result: 'Результат', console: 'Консоль', yourRes: 'Твой результат', want: 'Нужно', run: '▶ Запустить', skip: 'Пропустить', done: 'Задание выполнено!', nodeDone: 'Тема пройдена! 🎉', nextOpen: 'Открыта следующая тема', acc: 'Точность', time: 'Время', combo: '{n} подряд верно!', start: 'НАЧАТЬ', again: 'Повторить', task: 'Задание', locked: 'Сначала пройди предыдущую тему', practice: 'Тренировка (без звёзд)', quit: 'Выйти? Прогресс не сохранится.', tapBelow: 'Нажимай на кусочки ниже', unit: 'Раздел', of: 'из', taskOf: 'Задание {a}/{b}' },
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
    <div className="chips">{st.opts.map((o, k) => <button key={o} disabled={locked} className={'chip' + (ans === o ? ' sel' : '')} onClick={() => { setAns(ans === o ? null : o); sfx.tick(); }}><i className="kn">{k + 1}</i>{o}</button>)}</div>
  </div>;
}
function Build({ st, ans, setAns, locked, lang }) {
  const used = new Set((ans || []).map(x => x.i)), put = (ans || []);
  return <div className="st-build">
    <div className="buildline">{put.length ? put.map((x, k) => <button key={x.i} disabled={locked} className="chip code" onClick={() => { setAns(put.filter((_, j) => j !== k)); sfx.back(); }}>{x.x}</button>) : <span className="ph">{tt(lang, 'tapBelow')}</span>}</div>
    <div className="chips bank">{st.bank.map(x => <button key={x.i} disabled={locked || used.has(x.i)} className={'chip code' + (used.has(x.i) ? ' used' : '')} onClick={() => { setAns([...put, x]); sfx.place(); }}>{x.x}</button>)}</div>
  </div>;
}
function Order({ st, ans, setAns, locked }) {
  const put = ans || [], used = new Set(put.map(x => x.i));
  return <div className="st-order">
    <div className="orderbox">{put.map((x, k) => <button key={x.i} disabled={locked} className="oline" onClick={() => { setAns(put.filter((_, j) => j !== k)); sfx.back(); }}><span>{k + 1}</span><code dangerouslySetInnerHTML={{ __html: hl(x.l) }} /></button>)}{put.length < st.lines.length && <div className="oline ph">…</div>}</div>
    <div className="orderbank">{st.lines.map(x => <button key={x.i} disabled={locked || used.has(x.i)} className={'oline' + (used.has(x.i) ? ' used' : '')} onClick={() => { setAns([...put, x]); sfx.place(); }}><code dangerouslySetInnerHTML={{ __html: hl(x.l) }} /></button>)}</div>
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

function Card({ st, lang }) {
  const e = st.e, S = REF_SEC[e.sec];
  return <div className="st-card">
    <div className="rcard" style={{ '--rc': S.c }}><span className="rc-sec">{S.ic} {L(S, lang)}{e.cat && e.cat !== e.name ? ' · ' + (lang === 'ru' ? REF_CATRU[e.cat] || e.cat : e.cat) : ''}</span><b className="rc-name">{e.name}</b><p>{e.d}</p></div>
    <div className="lbl-sm">{tr('example')}</div>
    <Code src={e.ex} kind={e.sec === 'html' ? 'html' : 'js'} />
    {e.sec === 'html' && !/^<(html|head|title|base|link|meta|style|script|noscript|template|slot|body)/.test(e.ex) && <><div className="lbl-sm">{tt(lang, 'result')}</div><Shadow className="wpv pprev" html={e.ex} css="" /></>}
    {(e.sec === 'jsm' || e.sec === 'jso' || e.sec === 'jsk' || e.sec === 'jsg') && (() => { const lines = e.ex.split('\n'); const last = lines[lines.length - 1]; const m = last.match(/^(.*?)\s*\/\/\s*(.+)$/); if (!m) return null; let out; try { const r = runJs(lines.slice(0, -1).join('\n') + '\nconsole.log(' + m[1].replace(/;$/, '') + ');'); out = r.err ? null : r.out.join(' '); } catch { out = null; } return out != null ? <><div className="lbl-sm">{tt(lang, 'console')}</div><div className="cons small"><div>{out}</div></div></> : null; })()}
  </div>;
}
function TypeStep({ st, ans, setAns, locked, lang }) {
  return <div className="st-type">
    <div className="botsay"><BotFace mood="think" size={52} /><div className="bubble"><div className="who">БИТ</div><div className="say">{st.e.d}</div></div></div>
    <input className="typein" autoFocus autoCapitalize="off" autoCorrect="off" spellCheck="false" value={ans || ''} readOnly={locked} placeholder={tt(lang, 'typePh')} onChange={e => setAns(e.target.value)} />
    <small className="muted">{REF_SEC[st.e.sec].ic} {L(REF_SEC[st.e.sec], lang)} · {st.e.name.length} {lang === 'ru' ? 'символов' : 'белги'}</small>
  </div>;
}
/* ---------------- session player ---------------- */
function Session({ track, ni, task, unitReview }) {
  const p = useProgress(), [lang] = useLang(), nodes = nodesOf(track), node = nodes[ni], key = PKIND[track];
  const have = p.stars[key][ni] || 0, counts = unitReview == null && task === have && have < TASKS;
  const [seed] = useState(() => (have >= TASKS || task < have) ? Math.floor(Math.random() * 1e6) : ni * 13 + task + 1);
  const base = useMemo(() => buildSession(node, task, seed, lang), [node, task, seed, lang]);
  const [queue, setQueue] = useState(base), [k, setK] = useState(0), [ans, setAns] = useState(null), [fb, setFb] = useState(null);
  const [right, setRight] = useState(0), [tries, setTries] = useState(0), [combo, setCombo] = useState(0), [comboShow, setComboShow] = useState(0), [end, setEnd] = useState(null);
  const t0 = useRef(Date.now()), retried = useRef(new Set());
  const st = queue[k], total = queue.length;
  if (typeof window !== 'undefined') window.__pathStep = st;
  const answerText = () => st.t === 'fill' ? st.before + st.a + st.after : st.t === 'build' ? st.a.join(' ') : st.t === 'order' ? st.a.join('\n') : st.t === 'mcq' ? st.a : st.t === 'write' ? st.item.code : st.t === 'type' ? st.a : '';
  const check = () => {
    if (st.t === 'demo' || st.t === 'card') { next(); return; }
    let ok = false, extra = null;
    if (st.t === 'fill' || st.t === 'mcq') ok = ans === st.a;
    else if (st.t === 'build') ok = norm((ans || []).map(x => x.x).join('')) === norm(st.a.join(''));
    else if (st.t === 'order') ok = (ans || []).map(x => x.l).join('\n') === st.a.join('\n');
    else if (st.t === 'match') ok = ans === 'ok';
    else if (st.t === 'type') ok = checkType(st, ans);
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
    if (!counts && unitReview == null) p.addBonus(5);
    let ub = 0; if (unitReview != null) { const id = `${track}${unitReview}`; ub = (p.g.trophies || {})[id] ? 5 : 30; p.addBonus(ub, g => ({ ...g, trophies: { ...(g.trophies || {}), [id]: dayKey() } })); }
    sfx.win(); confetti(); if (nodeDone) setTimeout(confetti, 500);
    setEnd({ acc, secs, nodeDone, xp: (counts ? 10 : 0) + (acc === 100 && counts ? 5 : 0) + (!counts && unitReview == null ? 5 : 0) + ub });
  };
  // keyboard (computer): Enter = check / continue, 1–9 = pick an option, Esc = leave
  const keys = useRef(null);
  keys.current = { st, fb, ans, end, check, next, setAns, canCheck: !end && (st.t === 'demo' || st.t === 'card' || (st.t === 'match' ? ans === 'ok' : st.t === 'build' || st.t === 'order' ? ans && ans.length > 0 : !!(ans && String(ans).trim()))) };
  useEffect(() => {
    const onKey = e => {
      const K = keys.current; if (!K || K.end) return;
      const tag = (e.target.tagName || '').toLowerCase(), inText = tag === 'textarea' || (tag === 'input' && e.target.type !== 'button');
      if (e.key === 'Escape' && !inText) { if (confirm(tt(lang, 'quit'))) go(`path/${track}`); return; }
      if (e.key === 'Enter' && (!inText || tag === 'input' || e.ctrlKey || e.metaKey)) {
        if (e.target.closest && e.target.closest('.acpop')) return;
        e.preventDefault(); if (K.fb) K.next(); else if (K.canCheck) K.check(); return;
      }
      if (!inText && !K.fb && /^[1-9]$/.test(e.key)) {
        const i = +e.key - 1, st0 = K.st;
        if ((st0.t === 'mcq' || st0.t === 'fill') && st0.opts[i] != null) { K.setAns(st0.opts[i]); sfx.tick(); }
        else if (st0.t === 'build') { const used = new Set((K.ans || []).map(x => x.i)), x = st0.bank.filter(b => !used.has(b.i))[i]; if (x) { K.setAns([...(K.ans || []), x]); sfx.place(); } }
        else if (st0.t === 'order') { const used = new Set((K.ans || []).map(x => x.i)), x = st0.lines.filter(l => !used.has(l.i))[i]; if (x) { K.setAns([...(K.ans || []), x]); sfx.place(); } }
      }
      if (!inText && !K.fb && e.key === 'Backspace' && (K.st.t === 'build' || K.st.t === 'order') && K.ans && K.ans.length) { e.preventDefault(); K.setAns(K.ans.slice(0, -1)); sfx.back(); }
    };
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (end) return <EndScreen end={end} node={node} track={track} ni={ni} task={task} counts={counts} lang={lang} nodes={nodes} />;
  const canCheck = st.t === 'demo' || st.t === 'card' || (st.t === 'match' ? ans === 'ok' : st.t === 'build' || st.t === 'order' ? ans && ans.length > 0 : !!(ans && String(ans).trim()));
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
        {st.t === 'card' && <Card st={st} lang={lang} />}
        {st.t === 'type' && <TypeStep st={st} ans={ans} setAns={setAns} locked={!!fb} lang={lang} />}
      </div>
      <div className={'sess-foot' + (fb ? (fb.ok ? ' good' : ' bad') : '')}>
        <div className="foot-in">
          {fb && <div className="fbtext"><b>{fb.ok ? '✔ ' : '✖ '}{fb.msg}</b>{!fb.ok && fb.ans && <><small>{tt(lang, 'correct')}</small><pre className="fbans">{fb.ans}</pre></>}{fb.extra && <small>{fb.extra}</small>}{!fb.ok && fb.why && <small className="why">💡 {fb.why}</small>}</div>}
          {!fb && st.t === 'write' && <button className="btn" onClick={() => { setFb({ ok: false, msg: tt(lang, 'skip'), ans: answerText(), why: st.item.explain }); setCombo(0); setTries(x => x + 1); if (!retried.current.has(k)) { retried.current.add(k); setQueue(q => [...q, { ...st }]); } }}>{tt(lang, 'skip')}</button>}
          <span className="kbdhint">{st.t === 'mcq' || st.t === 'fill' ? <><kbd>1</kbd>–<kbd>{Math.min(9, st.opts.length)}</kbd> {lang === 'ru' ? 'выбор' : 'тандоо'} · </> : st.t === 'build' || st.t === 'order' ? <><kbd>1</kbd>… <kbd>⌫</kbd> · </> : null}<kbd>Enter</kbd> {fb ? tt(lang, 'cont').toLowerCase() : tt(lang, 'check').toLowerCase()}</span>
          {fb ? <button className={'btn big ' + (fb.ok ? 'mint' : 'coral')} onClick={next} autoFocus>{tt(lang, 'cont')}</button>
            : <button className={'btn big ' + (canCheck ? 'mint' : 'off')} disabled={!canCheck} onClick={check}>{st.t === 'demo' || st.t === 'card' ? tt(lang, 'got') : tt(lang, 'check')}</button>}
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
const OFF = [0, 44, 70, 44, 0, -44, -70, -44];
const shade = c => `color-mix(in srgb, ${c} 72%, #000)`;
function Ring({ p, c }) { const R = 46, L = 2 * Math.PI * R; return <svg className="pring" viewBox="0 0 104 104"><circle cx="52" cy="52" r={R} fill="none" stroke="#e5e5e5" strokeWidth="9" /><circle cx="52" cy="52" r={R} fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${L * p} ${L}`} transform="rotate(-90 52 52)" /></svg>; }
function Guidebook({ unit, topics, onClose, lang }) {
  return <div className="gb-back" onClick={onClose}><div className="gb" onClick={e => e.stopPropagation()} style={{ '--uc': unit.c }}>
    <div className="gb-h"><div><small>{tr('guidebook')}</small><h2>{L(unit, lang)}</h2></div><button className="xbtn" onClick={onClose} aria-label="close">✕</button></div>
    {topics.map(tp => { if (tp.entries) return <section key={tp.id} className="gb-sec">{tp.entries.map(e => <div key={e.name} className="gb-ref"><code>{e.name}</code><p>{e.d}</p><Code src={e.ex} kind={e.sec === 'html' ? 'html' : 'js'} /></div>)}</section>; const it = tp.item(rng(7)); return <section key={tp.id} className="gb-sec"><h3>{tp.ic} {L(tp, lang)}</h3><p>{it.explain}</p><div className="lbl-sm">{tr('example')}</div>{tp.kind === 'css' && <Code src={it.html} kind="html" />}<Code src={it.code} kind={tp.kind === 'html' ? 'html' : 'js'} /><div className="lbl-sm">{tr('keyIdeas')}</div><div className="gb-pairs">{tp.pairs.map(([a, b]) => <div key={a}><code>{a}</code><span>{b}</span></div>)}</div></section>; })}
  </div></div>;
}
function PathMap({ track, focus }) {
  const p = useProgress(), [lang] = useLang(), T0 = TRACKS[track], nodes = nodesOf(track), key = PKIND[track];
  const starsOf = i => p.stars[key][i] || 0;
  let cur = nodes.findIndex((_, i) => starsOf(i) < TASKS); if (cur < 0) cur = nodes.length;
  const [open, setOpen] = useState(null), [guide, setGuide] = useState(null), [opening, setOpening] = useState(null);
  const curRef = useRef(null);
  useEffect(() => { const f = e => { if (!e.target.closest('.pnode, .ppop')) setOpen(null); }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f); }, []);
  useEffect(() => { setTimeout(() => curRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 200); }, [track]);
  const chests = p.g.chests || {}, trophies = p.g.trophies || {};
  let gi = 0;
  return (
    <div className="path2">
      {T0.units.map((u, ui) => {
        const first = gi, ids = u.ids, unitDone = ids.every((_, j) => starsOf(first + j) >= TASKS), unitOpen = first <= cur, color = u.c;
        // sequence: topics, a chest after the 2nd topic, the unit trophy at the end
        const seq = []; ids.forEach((_, j) => { seq.push({ t: 'topic', i: first + j }); if (j === 1 && ids.length > 2) seq.push({ t: 'chest', id: `${track}${ui}`, after: first + j }); }); seq.push({ t: 'trophy', id: `${track}${ui}` });
        gi += ids.length;
        return (
          <section key={ui} className={'punit' + (unitOpen ? '' : ' locked')} style={{ '--uc': color, '--ud': shade(color) }}>
            <div className="pbanner"><div className="pb-t"><small>{tr('unitN', { n: ui + 1 })}</small><h2>{L(u, lang)}</h2></div><button className="pb-guide" onClick={() => setGuide(ui)} aria-label={tr('guidebook')}><IGuide size={30} ink={shade(color)} /></button></div>
            <div className="pnodes">
              {seq.map((it, si) => {
                const off = OFF[si % OFF.length], mascot = si === 1;
                if (it.t === 'topic') {
                  const i = it.i, nd = nodes[i], s = starsOf(i), done = s >= TASKS, locked = i > cur, isCur = i === cur;
                  return <div key={si} className="prow" style={{ '--off': off + 'px' }}>
                    {mascot && <div className={'pmascot' + (unitOpen ? '' : ' gray')} style={{ '--side': off >= 0 ? -1 : 1 }}><BotFace mood={unitOpen ? 'happy' : 'idle'} size={110} /></div>}
                    <div className="pslot" ref={isCur ? curRef : null}>
                      {isCur && <><Ring p={s / TASKS} c={color} /><div className="pstart">{s ? tr('lessonOf', { a: s + 1, b: TASKS }).toUpperCase() : tt(lang, 'start')}</div></>}
                      <button className={'pnode' + (done ? ' done' : '') + (locked ? ' locked' : '') + (isCur ? ' cur' : '') + (focus === i ? ' focus' : '')} onClick={() => { setOpen(open === si + ':' + ui ? null : si + ':' + ui); sfx.tick(); }} aria-label={L(nd, lang)}>
                        {locked ? <IStar size={34} fill="#cfcfcf" /> : done ? <ICheck size={34} /> : <IStar size={36} />}
                      </button>
                      {open === si + ':' + ui && <div className={'ppop' + (locked ? ' gray' : '')}>
                        <b>{nd.ic} {L(nd, lang)}</b>
                        <small>{locked ? tr('lockedNode') : done ? `${L(TASK_NAMES[3], lang)} ✓` : tr('lessonOf', { a: s + 1, b: TASKS }) + ' · ' + L(TASK_NAMES[s], lang)}</small>
                        {!locked && <button className="pp-btn" onClick={() => go(`path/${track}/${i}/${done ? Math.floor(Math.random() * TASKS) : s}`)}>{done ? tr('practiceXp', { n: 5 }) : tr('startXp', { n: 10 })}</button>}
                      </div>}
                    </div>
                  </div>;
                }
                if (it.t === 'chest') {
                  const ready = it.after < cur, got = chests[it.id];
                  return <div key={si} className="prow" style={{ '--off': off + 'px' }}><div className="pslot"><button className={'pchest' + (ready && !got ? ' ready' : '') + (opening === it.id ? ' opening' : '')} disabled={!ready || got} onClick={() => { setOpening(it.id); sfx.coin(); setTimeout(() => { p.addBonus(20, g => ({ ...g, chests: { ...(g.chests || {}), [it.id]: dayKey() } })); setOpening(null); confetti(); }, 700); }} aria-label={tr('chest')}><IChest state={got ? 'open' : ready ? 'ready' : 'locked'} size={80} /></button>{ready && !got && <div className="pstart small">{tr('chestOpen')}</div>}</div></div>;
                }
                const ready = unitDone, got = trophies[it.id];
                return <div key={si} className="prow" style={{ '--off': off + 'px' }}><div className="pslot">
                  <button className={'pnode trophy' + (ready ? '' : ' locked') + (got ? ' done' : '')} onClick={() => { setOpen(open === si + ':' + ui ? null : si + ':' + ui); sfx.tick(); }} aria-label={tr('trophy')}><ITrophy size={40} fill={ready ? '#ffc93c' : '#cfcfcf'} dark={ready ? '#e0a400' : '#b5b5b5'} /></button>
                  {open === si + ':' + ui && <div className={'ppop' + (ready ? '' : ' gray')}><b>🏆 {tr('trophy')}</b><small>{ready ? tr('trophySub') : tr('lockedNode')}</small>{ready && <button className="pp-btn" onClick={() => go(`path/${track}/u${ui}/3`)}>{tr('startXp', { n: got ? 5 : 30 })}</button>}</div>}
                </div></div>;
              })}
            </div>
          </section>
        );
      })}
      {guide != null && <Guidebook unit={T0.units[guide]} topics={T0.units[guide].ids.map(id => T0.topics.find(x => x.id === id))} onClose={() => setGuide(null)} lang={lang} />}
    </div>
  );
}
export default function Path({ route }) {
  const [, track = 'js', ni, task] = route;
  const trk = TRACKS[track] ? track : 'js';
  const focus = +(new URLSearchParams(location.hash.split('?')[1] || '').get('n') ?? -1);
  if (ni != null && task != null) {
    if (String(ni).startsWith('u')) { const ui = +String(ni).slice(1), ids = TRACKS[trk].units[ui].ids, nodes = nodesOf(trk), pickI = nodes.findIndex(n => n.id === ids[Math.floor(Math.random() * ids.length)]); return <Session key={location.hash} track={trk} ni={pickI} task={3} unitReview={ui} />; }
    return <Session key={location.hash} track={trk} ni={+ni} task={+task} />;
  }
  return <PathMap track={trk} focus={focus} />;
}
