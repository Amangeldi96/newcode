import { useEffect, useState } from 'react';
import { useProgress } from '../components/ui.jsx';
import { useLang, L } from '../lib/i18n.js';
import { leaderboard, onCloud } from '../lib/cloud.js';
import { RANKS } from '../lib/game.js';

export default function Rating() {
  const p = useProgress(), [lang, t] = useLang();
  const [data, setData] = useState(null), [err, setErr] = useState(null), [busy, setBusy] = useState(true), [cl, setCl] = useState(null);
  useEffect(() => onCloud(setCl), []);
  const load = async () => { setBusy(true); setErr(null); try { setData(await leaderboard(p.xp)); } catch (e) { setErr(e.code || e.message); } setBusy(false); };
  useEffect(() => { const id = setTimeout(load, 1200); return () => clearTimeout(id); }, []); // let the latest score upload first
  const medal = n => n === 1 ? '🥇' : n === 2 ? '🥈' : n === 3 ? '🥉' : n;
  return (
    <div className="lview rating">
      <div className="sticker gm-hero"><div><h2>🏆 {t('r_title')}</h2><p>{t('r_sub')}</p></div><div className="row2"><button className="btn" onClick={load} disabled={busy}>{t('r_refresh')}</button></div></div>
      <div className="sticker mecard">
        <span className="av big">{p.profile?.avatar}</span>
        <div><b>{p.profile?.name}</b><small>{RANKS[p.rank.i].ic} {L(p.rank, lang)} · 🔥 {p.streak}</small></div>
        <div className="meplace"><small>{t('myPlace')}</small><b>{data?.place ? `#${data.place}` : '—'}</b>{data?.total ? <small>/ {data.total}</small> : null}</div>
        <div className="mexp"><b>{p.xp}</b><small>XP</small></div>
      </div>
      {busy && !data && <div className="sticker pbox"><p className="muted">{t('r_loading')}</p></div>}
      {err && <div className="sticker pbox warnbox"><b>{t('r_offline')}</b><p>{t('r_offSub')}</p><code className="errcode">{err}{cl?.error && cl.error !== err ? ' · ' + cl.error : ''}</code></div>}
      {data && (data.rows.length ? <ol className="board">{data.rows.map((r, i) => (
        <li key={r.id} className={(r.id === data.uid ? 'me ' : '') + (i < 3 ? 'top' : '')}>
          <span className="pl">{medal(i + 1)}</span><span className="av">{r.avatar || '🙂'}</span>
          <span className="nm"><b>{r.name || '—'}{r.id === data.uid && <em> ({t('r_you')})</em>}</b><small>{RANKS[r.rank || 0]?.ic} {L(RANKS[r.rank || 0], lang)} · 🔥 {r.streak || 0} · ★ {r.stars || 0}</small></span>
          <span className="xp">{r.xp || 0}<small>XP</small></span>
        </li>))}</ol> : <div className="sticker pbox"><p>{t('r_empty')}</p></div>)}
    </div>
  );
}
