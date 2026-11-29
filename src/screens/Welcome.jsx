import { useEffect, useRef, useState } from 'react';
import { Flag } from '../components/Flag.jsx';
import { BotFace, useProgress } from '../components/ui.jsx';
import { useLang, setLang, L } from '../lib/i18n.js';
import { AVATARS, GOAL_XP, RANKS } from '../lib/game.js';
import { nickOk, nickTaken, createAccount, findAccount, joinAccount } from '../lib/cloud.js';
import { passkeySupported, loginPasskey, pkError } from '../lib/passkey.js';
import { store } from '../lib/store.js';
import { sfx, confetti } from '../lib/sound.js';
import { go } from '../App.jsx';

const WHY = [['site', '🌐'], ['game', '🎮'], ['job', '💼'], ['school', '🎒'], ['fun', '✨']];
const LVL = [['zero', '🌱'], ['some', '🌿'], ['good', '🌳']];
const GOALS = [[5, '☕'], [10, '🔥'], [20, '🚀']];
const NOW = new Date().getFullYear();
const yearOk = y => /^\d{4}$/.test(String(y)) && +y >= 1940 && +y <= NOW - 3;

function NickField({ value, onChange, state, t, onEnter }) {
  return <div className="nickbox">
    <div className={'nickin ' + state}><span>@</span><input autoFocus autoCapitalize="off" autoCorrect="off" spellCheck="false" maxLength={16} value={value} placeholder={t('w_nickPh')} onChange={e => onChange(e.target.value.replace(/\s/g, ''))} onKeyDown={e => e.key === 'Enter' && onEnter()} />
      <i>{state === 'checking' ? '…' : state === 'free' ? '✓' : state === 'taken' || state === 'bad' ? '✕' : ''}</i></div>
    <small className={'nickmsg ' + state}>{state === 'taken' ? t('w_nickTaken') : state === 'bad' ? t('w_nickBad') : state === 'free' ? t('w_nickFree') : state === 'offline' ? t('w_nickOffline') : t('w_nickHint')}</small>
  </div>;
}
function YearField({ value, onChange, t, onEnter, bad }) {
  return <div className="yearbox"><input className={'winput year' + (bad ? ' bad' : '')} inputMode="numeric" pattern="[0-9]*" maxLength={4} autoFocus value={value} placeholder={t('w_yearPh')} onChange={e => onChange(e.target.value.replace(/\D/g, ''))} onKeyDown={e => e.key === 'Enter' && onEnter()} /><small className="muted">{t('w_yearHint')}</small></div>;
}

export const FaceIcon = () => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2" /><path d="M9 9v1M15 9v1M12 9v4h-1M9 16c1.5 1 4.5 1 6 0" /></svg>;
export default function Welcome() {
  const [lang, t] = useLang(), p = useProgress();
  const [mode, setMode] = useState(null);      // null | 'new' | 'old'
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: '', nick: '', year: '', avatar: AVATARS[Math.floor(Math.random() * 8)], why: null, level: null, goal: 10 });
  const [nickState, setNickState] = useState('idle'), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [card, setCard] = useState(null), [offline, setOffline] = useState(false);
  const upd = o => { setF(x => ({ ...x, ...o })); setErr(''); };
  const chk = useRef(0), [pk, setPk] = useState(false);
  useEffect(() => { passkeySupported().then(setPk); }, []);
  const faceLogin = async () => { setBusy(true); setErr(''); try { const r = await loginPasskey(); p.adopt(r.data || {}); if (!r.data?.profile) p.setProfile({ name: r.name, avatar: r.avatar, goal: 10, lang }); sfx.win(); confetti(); go(''); } catch (e) { setErr(pkError(e, t)); sfx.err(); } setBusy(false); };
  // live nickname check (new account)
  useEffect(() => {
    if (mode !== 'new' || step !== 1) return;
    const n = f.nick; if (!n) { setNickState('idle'); return; }
    if (!nickOk(n)) { setNickState('bad'); return; }
    setNickState('checking'); const my = ++chk.current;
    const id = setTimeout(async () => { try { const taken = await nickTaken(n); if (my === chk.current) setNickState(taken ? 'taken' : 'free'); } catch { if (my === chk.current) { setNickState('offline'); setOffline(true); } } }, 450);
    return () => clearTimeout(id);
  }, [f.nick, mode, step]);

  /* ---------- new account ---------- */
  const NEW_STEPS = 7;
  const canNew = [f.name.trim().length >= 2, nickState === 'free' || nickState === 'offline', yearOk(f.year), !!f.why, !!f.level, !!f.goal, true][step];
  const finishNew = async () => {
    setBusy(true); setErr('');
    try { if (!offline) { await createAccount({ nick: f.nick, year: f.year, name: f.name.trim(), avatar: f.avatar }); store.set('pkOffer', true); } }
    catch (e) { setBusy(false); if (e.code === 'taken') { setStep(1); setNickState('taken'); return; } setOffline(true); }
    p.setProfile({ name: f.name.trim().slice(0, 24), avatar: f.avatar, why: f.why, level: f.level, goal: f.goal, year: +f.year, lang, created: Date.now() });
    setBusy(false); sfx.win(); confetti();
    go('');
  };
  /* ---------- returning ---------- */
  const lookup = async () => {
    if (!nickOk(f.nick)) { setErr(t('w_nickBad')); return; }
    setBusy(true); setErr('');
    try { const c = await findAccount(f.nick); setBusy(false); if (!c) { setErr(t('w_notFound')); sfx.err(); return; } setCard(c); setStep(1); sfx.place(); }
    catch { setBusy(false); setErr(t('w_offline')); }
  };
  const login = async () => {
    if (!yearOk(f.year)) { setErr(t('w_yearBad')); return; }
    setBusy(true); setErr('');
    try {
      const r = await joinAccount(f.nick, f.year); setBusy(false);
      if (!r.ok) { setErr(r.why === 'year' ? t('w_yearWrong') : t('w_notFound')); sfx.err(); return; }
      p.adopt(r.data || {}); if (!r.data?.profile) p.setProfile({ name: card.name, avatar: card.avatar, goal: 10, lang });
      sfx.win(); confetti(); go('');
    } catch { setBusy(false); setErr(t('w_offline')); }
  };

  const R = card ? RANKS[card.rank] || RANKS[0] : null;
  const steps = mode === 'new' ? NEW_STEPS : mode === 'old' ? 3 : 1;
  const head = mode === null ? [t('w_hi') + ' 👋', t('w_hiSub')]
    : mode === 'new' ? [[t('w_name'), t('w_nick'), t('w_year'), t('w_why'), t('w_level'), t('w_goal'), t('w_ready', { name: f.name.trim() }) + ' ' + f.avatar][step], [t('w_nameSub'), t('w_nickSub'), t('w_yearSub'), t('w_whySub'), '', t('w_goalSub'), t('w_readySub')][step]]
    : [[t('w_oldNick'), t('w_isYou'), t('w_yearConfirm')][step], [t('w_oldNickSub'), t('w_isYouSub'), t('w_yearConfirmSub')][step]];
  return (
    <div className="welcome">
      <aside className="whero" aria-hidden="true">
        <div className="wh-brand"><img src="./logo-512.png" alt="" width="56" height="56" /><b>IT Code</b></div>
        <h2>{t('wh_title')}</h2>
        <p>{t('wh_sub')}</p>
        <ul className="wh-list">{['wh_1', 'wh_2', 'wh_3', 'wh_4'].map(k => <li key={k}>{t(k)}</li>)}</ul>
        <div className="wh-bot"><BotFace mood="happy" size={150} /><div className="wh-code"><span className="t-f">console</span>.<span className="t-f">log</span>(<span className="t-s">"Салам!"</span>);</div></div>
      </aside>
      <div className="sticker wcard">
        {mode && <div className="wprog">{Array.from({ length: steps }, (_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>}
        <div className="whead"><BotFace mood={mode === null || (mode === 'new' && step === 6) ? 'happy' : 'think'} size={74} /><div><h1>{head[0]}</h1>{head[1] && <p>{head[1]}</p>}</div></div>
        <div className="wbody" key={(mode || '') + step}>
          {mode === null && <>
            <div className="wopts two langpick">{[['ky', 'ky', 'Кыргызча'], ['ru', 'ru', 'Русский']].map(([k, fl, nm]) => <button key={k} className={'wopt' + (lang === k ? ' on' : '')} onClick={() => { setLang(k); sfx.tick(); }}><span className="ic"><Flag code={fl} size={34} /></span><b>{nm}</b></button>)}</div>
            <button className="btn mint big wide" onClick={() => { setMode('new'); setStep(0); sfx.place(); }}>{t('w_first')}</button>
            <button className="btn big wide" onClick={() => { setMode('old'); setStep(0); sfx.place(); }}>{t('w_played')}</button>
            {pk && <><div className="orline"><span>{t('pk_or')}</span></div><button className="btn big wide facebtn" disabled={busy} onClick={faceLogin}><FaceIcon /> {busy ? '…' : t('pk_login')}</button></>}
            {err && <p className="werr">{err}</p>}
          </>}
          {mode === 'new' && step === 0 && <>
            <input className="winput" autoFocus maxLength={24} value={f.name} placeholder={t('w_namePh')} onChange={e => upd({ name: e.target.value })} onKeyDown={e => e.key === 'Enter' && canNew && setStep(1)} />
            <div className="wlabel">{t('w_avatar')}</div>
            <div className="avatars">{AVATARS.map(a => <button key={a} className={'av' + (f.avatar === a ? ' on' : '')} onClick={() => { upd({ avatar: a }); sfx.tick(); }}>{a}</button>)}</div>
          </>}
          {mode === 'new' && step === 1 && <NickField value={f.nick} onChange={v => upd({ nick: v })} state={nickState} t={t} onEnter={() => canNew && setStep(2)} />}
          {mode === 'new' && step === 2 && <YearField value={f.year} onChange={v => upd({ year: v })} t={t} onEnter={() => canNew && setStep(3)} bad={f.year.length === 4 && !yearOk(f.year)} />}
          {mode === 'new' && step === 3 && <div className="wopts">{WHY.map(([k, ic]) => <button key={k} className={'wopt' + (f.why === k ? ' on' : '')} onClick={() => { upd({ why: k }); sfx.tick(); }}><span className="ic">{ic}</span><b>{t('why_' + k)}</b></button>)}</div>}
          {mode === 'new' && step === 4 && <div className="wopts">{LVL.map(([k, ic]) => <button key={k} className={'wopt' + (f.level === k ? ' on' : '')} onClick={() => { upd({ level: k }); sfx.tick(); }}><span className="ic">{ic}</span><b>{t('lvl_' + k)}</b><small>{t('lvl_' + k + 'Sub')}</small></button>)}</div>}
          {mode === 'new' && step === 5 && <div className="wopts three">{GOALS.map(([k, ic]) => <button key={k} className={'wopt col' + (f.goal === k ? ' on' : '')} onClick={() => { upd({ goal: k }); sfx.tick(); }}><span className="ic">{ic}</span><b>{t('goal_' + k)}</b><small>{t('goal_' + k + 's')} · {GOAL_XP[k]} XP</small></button>)}</div>}
          {mode === 'new' && step === 6 && <div className="remember"><div className="rm-h">🔐 {t('w_remember')}</div><div className="rm-row"><span>{t('w_nickLbl')}</span><b>@{f.nick}</b></div><div className="rm-row"><span>{t('w_yearLbl')}</span><b>{f.year}</b></div><small>{offline ? t('w_offlineNew') : t('w_rememberSub')}</small></div>}
          {mode === 'old' && step === 0 && pk && <button className="btn wide facebtn" disabled={busy} onClick={faceLogin}><FaceIcon /> {t('pk_login')}</button>}
          {mode === 'old' && step === 0 && <NickField value={f.nick} onChange={v => upd({ nick: v })} state={err ? 'taken' : 'idle'} t={k => (k === 'w_nickHint' ? (err || t('w_oldHint')) : k === 'w_nickTaken' ? err : t(k))} onEnter={lookup} />}
          {mode === 'old' && step === 1 && card && <>
            <div className="youcard"><span className="yc-av">{card.avatar}</span><div><b>{card.name}</b><small>{R.ic} {L(R, lang)} · ⚡ {card.xp} XP · 🔥 {card.streak}</small><small>★ {card.stars} · ✓ {card.lessons} {t('lessonsDone')}</small>{card.path && <small className="yc-path">🗺️ {card.path}</small>}</div></div>
          </>}
          {mode === 'old' && step === 2 && <><div className="youcard small"><span className="yc-av">{card.avatar}</span><div><b>{card.name}</b></div></div><YearField value={f.year} onChange={v => upd({ year: v })} t={t} onEnter={login} bad={!!err} /></>}
          {err && mode === 'old' && step === 2 && <p className="werr">{err}</p>}
        </div>
        {mode && <div className="wnav">
          <button className="btn" onClick={() => { setErr(''); if (step === 0) { setMode(null); setCard(null); } else setStep(step - 1); }}>{t('w_prev')}</button>
          {mode === 'new' && (step < NEW_STEPS - 1 ? <button className="btn grape" disabled={!canNew} onClick={() => { sfx.place(); setStep(step + 1); }}>{t('w_next')}</button> : <button className="btn mint" disabled={busy} onClick={finishNew}>{busy ? '…' : t('w_go')}</button>)}
          {mode === 'old' && step === 0 && <button className="btn grape" disabled={busy || f.nick.length < 3} onClick={lookup}>{busy ? '…' : t('w_find')}</button>}
          {mode === 'old' && step === 1 && <div className="yesno"><button className="btn" onClick={() => { setMode('new'); setStep(0); setCard(null); upd({ nick: '', year: '' }); }}>{t('w_notMe')}</button><button className="btn mint" onClick={() => { sfx.place(); setStep(2); }}>{t('w_itsMe')}</button></div>}
          {mode === 'old' && step === 2 && <button className="btn mint" disabled={busy || f.year.length !== 4} onClick={login}>{busy ? '…' : t('w_enter')}</button>}
        </div>}
      </div>
    </div>
  );
}
