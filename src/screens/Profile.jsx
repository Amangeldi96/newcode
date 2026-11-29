import { useEffect, useState } from 'react';
import { useProgress, sumStars } from '../components/ui.jsx';
import { useLang, setLang, L } from '../lib/i18n.js';
import { BADGES, AVATARS, GOAL_XP, dayKey, addDays, bestStreak } from '../lib/game.js';
import { onCloud, myAccount, nickOk, nickTaken, createAccount } from '../lib/cloud.js';
import { go } from '../App.jsx';
import { store } from '../lib/store.js';
import { passkeySupported, passkeyOnHere, registerPasskey, listPasskeys, removePasskey, pkError } from '../lib/passkey.js';
import { FaceIcon } from './Welcome.jsx';
import { sfx } from '../lib/sound.js';
import COURSE from '../data/course.json';
import { WEB } from '../data/web.js';

function Calendar({ days, goal, t }) {
  const today = dayKey(), weeks = 16, cells = [];
  const [y, m, d] = today.split('-').map(Number), dow = (new Date(y, m - 1, d).getDay() + 6) % 7;
  const start = addDays(today, -(weeks - 1) * 7 - dow);
  for (let i = 0; i < weeks * 7; i++) { const k = addDays(start, i); if (k > today) break; const v = days[k]; cells.push({ k, lv: v === 'f' ? 'f' : !v ? 0 : v >= goal ? 3 : v >= goal / 2 ? 2 : 1 }); }
  return <div className="cal"><div className="cal-d">{t('days').map((x, i) => <span key={i}>{i % 2 ? '' : x}</span>)}</div><div className="cal-g">{cells.map(c => <i key={c.k} className={'l' + c.lv} title={c.k + (days[c.k] ? ` · ${days[c.k] === 'f' ? '❄️' : days[c.k] + ' XP'}` : '')} />)}</div></div>;
}
export default function Profile() {
  const p = useProgress(), [lang, t] = useLang();
  const [cl, setCl] = useState({}), [name, setName] = useState(p.profile?.name || ''), [gErr, setGErr] = useState(null);
  useEffect(() => onCloud(setCl), []);
  const r = p.rank, pct = r.next ? (p.xp - r.xp) / (r.next.xp - r.xp) * 100 : 100;
  const sec = [['t_js', Object.keys(p.done.js).length, COURSE.length], ['t_web', Object.keys(p.done.web).length, WEB.length], ['t_jsd', sumStars(p.stars.jsd), 750], ['t_wd', sumStars(p.stars.wd), 750], ['t_prac', sumStars(p.stars.prac), 750], ['t_css', sumStars(p.stars.cssg), 750], ['t_puzzle', sumStars(p.stars.learn), 750], ['t_robot', sumStars(p.stars.grid), 750]];
  const [pkOk, setPkOk] = useState(false), [pkOn, setPkOn] = useState(passkeyOnHere()), [pkList, setPkList] = useState(null), [pkMsg, setPkMsg] = useState(''), [pkBusy, setPkBusy] = useState(false);
  useEffect(() => { passkeySupported().then(setPkOk); if (myAccount() && !(location.hostname === 'localhost' && localStorage.getItem('kodust4:pk_mem'))) listPasskeys().then(setPkList).catch(() => setPkList(null)); }, []);
  const pkEnable = async () => { setPkBusy(true); setPkMsg(''); try { await registerPasskey(p.profile?.name); setPkOn(true); setPkMsg(t('pk_done')); sfx.win(); listPasskeys().then(setPkList).catch(() => {}); } catch (e) { setPkMsg(pkError(e, t)); } setPkBusy(false); };
  const pkDel = async id => { try { await removePasskey(id); setPkList(l => (l || []).filter(x => x.id !== id)); } catch (e) { setPkMsg(pkError(e, t)); } };
  const acc = myAccount(), [nk, setNk] = useState(''), [yr, setYr] = useState(''), [show, setShow] = useState(false);
  const saveAcc = async () => { setGErr(null); if (!nickOk(nk)) { setGErr(t('w_nickBad')); return; } if (!/^\d{4}$/.test(yr)) { setGErr(t('w_yearBad')); return; }
    try { if (await nickTaken(nk)) { setGErr(t('w_nickTaken')); return; } await createAccount({ nick: nk, year: yr, name: p.profile.name, avatar: p.profile.avatar }); p.setProfile({ year: +yr }); store.set('pkOffer', true); sfx.win(); setShow(false); } catch (e) { setGErr(e.code === 'taken' ? t('w_nickTaken') : t('w_offline')); } };
  return (
    <div className="lview prof">
      <div className="sticker profhead">
        <div className="avpick"><span className="av huge">{p.profile?.avatar}</span><div className="avrow">{AVATARS.map(a => <button key={a} className={'av' + (p.profile?.avatar === a ? ' on' : '')} onClick={() => { p.setProfile({ avatar: a }); sfx.tick(); }}>{a}</button>)}</div></div>
        <div className="profinfo">
          <div className="namerow"><input className="winput sm" maxLength={24} value={name} onChange={e => setName(e.target.value)} aria-label={t('p_name')} /><button className="btn small grape" disabled={name.trim().length < 2 || name.trim() === p.profile?.name} onClick={() => { p.setProfile({ name: name.trim() }); sfx.place(); }}>{t('p_save')}</button></div>
          <div className="rankbig">{r.ic} <b>{L(r, lang)}</b></div>
          <div className="xpbar big"><i style={{ width: pct + '%' }} /></div>
          <small>{p.xp} XP{r.next ? ' · ' + t('p_next', { n: r.next.xp - p.xp }) : ''}</small>
          <div className="pstats"><span className="pill">🔥 {p.streak}</span><span className="pill">{t('p_best', { n: bestStreak(p.g.days) })}</span><span className="pill" title={t('p_freezeTip')}>❄️ {t('p_freeze', { n: p.g.freezes })}</span></div>
        </div>
      </div>
      <div className="sticker pbox"><h3>{t('p_cal')}</h3><Calendar days={p.g.days} goal={p.goalXp} t={t} /></div>
      <div className="sticker pbox"><h3>{t('p_badges')} <small>{Object.keys(p.g.badges).length} / {BADGES.length}</small></h3>
        <div className="badges">{BADGES.map(b => { const on = !!p.g.badges[b.id]; return <div key={b.id} className={'bdg' + (on ? ' on' : '')}><span>{on ? b.ic : '🔒'}</span><b>{L(b, lang)}</b><small>{lang === 'ru' ? b.dru : b.dky}</small></div>; })}</div></div>
      <div className="sticker pbox"><h3>{t('p_stats')}</h3><div className="secs">{sec.map(([k, v, m]) => <div key={k} className="sec"><span>{t(k)}</span><div className="hbar"><i style={{ width: Math.min(100, v / m * 100) + '%' }} /></div><small>{v} / {m}</small></div>)}</div></div>
      <div className="sticker pbox"><h3>{t('p_settings')}</h3>
        <div className="setrow"><span>{t('p_lang')}</span><div className="seg">{[['ky', 'Кыргызча'], ['ru', 'Русский']].map(([k, n]) => <button key={k} aria-pressed={lang === k} onClick={() => { setLang(k); p.setProfile({ lang: k }); }}>{n}</button>)}</div></div>
        <div className="setrow"><span>{t('p_goal')}</span><div className="seg">{[5, 10, 20].map(g => <button key={g} aria-pressed={(p.profile?.goal || 10) === g} onClick={() => p.setProfile({ goal: g })}>{t('goal_' + g)} · {GOAL_XP[g]} XP</button>)}</div></div>
        <div className="setrow col"><span>{t('p_cloud')}</span><div className={'cloud ' + cl.state}>{cl.state === 'ok' ? t('c_ok') : cl.state === 'off' ? t('c_off') : t('c_wait')}{cl.state === 'off' && cl.error && <code className="errcode">{cl.error}</code>}</div>
          {acc ? <small>🔐 {t('p_nick')}: <b>@{acc.nick}</b></small> : show ? <div className="saveacc"><small>{t('p_saveAccSub')}</small><input className="winput sm" placeholder={t('w_nickPh')} value={nk} onChange={e => setNk(e.target.value.replace(/\s/g, ''))} /><input className="winput sm" inputMode="numeric" maxLength={4} placeholder={t('w_yearPh')} value={yr} onChange={e => setYr(e.target.value.replace(/\D/g, ''))} /><button className="btn small mint" onClick={saveAcc}>{t('p_save')}</button></div> : <button className="btn small grape" onClick={() => setShow(true)}>🔐 {t('p_saveAcc')}</button>}{gErr && <code className="errcode">{gErr}</code>}</div>
        <div className="setrow col"><span><FaceIcon /> {t('pk_set')}</span>
          {!pkOk ? <small className="muted">—</small> : <><small className={pkOn ? 'cloud ok' : 'muted'}>{pkOn ? t('pk_status_on') : t('pk_status_off')}</small>{!pkOn && <button className="btn small mint" disabled={pkBusy || !acc} onClick={pkEnable}>{pkBusy ? '…' : t('pk_on')}</button>}</>}
          {pkMsg && <small className={/✓|!/.test(pkMsg) && pkMsg === t('pk_done') ? 'cloud ok' : 'werr'}>{pkMsg}</small>}
          {pkList && pkList.length > 0 && <div className="pklist"><small className="muted">{t('pk_devices')}:</small>{pkList.map(k => <div key={k.id} className="pkrow"><span>📱 {k.device || '—'} · {k.created ? new Date(k.created).toLocaleDateString() : ''}</span><button className="linkbtn" onClick={() => pkDel(k.id)}>{t('pk_remove')}</button></div>)}</div>}
        </div>
        <div className="setrow"><button className="btn small" onClick={() => { if (confirm(t('p_logoutQ'))) { p.logout(); go(''); } }}>🚪 {t('p_logout')}</button><button className="btn small danger" onClick={() => { if (confirm(t('p_resetQ'))) p.reset(); }}>{t('p_reset')}</button></div>
      </div>
    </div>
  );
}
