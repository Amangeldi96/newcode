import { createContext, useContext, useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { store } from '../lib/store.js';
import { tokenize, explainAt, esc } from '../lib/code.js';
import { webTokens, webExplain } from '../lib/webcode.js';
import { dayKey, addDays, calcXp, rankOf, streakOf, applyFreeze, badgeState, BADGES, GOAL_XP, XP_STAR, XP_LESSON, XP_REVIEW, XP_DAILY, BOX_DAYS } from '../lib/game.js';
import { startCloud, pushPublic, pushProgress, pullProgress, signOutLocal, touchAccount } from '../lib/cloud.js';
import { wipeLocal } from '../lib/wipe.js';
import { tr, L, useLang } from '../lib/i18n.js';

/* ---------- progress + gamification (saved in the browser, backed up to Firebase) ---------- */
const KINDS = ['learn', 'grid', 'jsd', 'wd', 'prac', 'cssg', 'pj', 'pw', 'pr'];
const ProgressCtx = createContext(null);
const G0 = { days: {}, freezes: 0, badges: {}, dailyDone: {}, review: [], reviewsDone: 0 };
function loadAll() {
  return { stars: Object.fromEntries(KINDS.map(k => [k, store.get('stars:' + k, {})])), done: { js: store.get('done:js', {}), web: store.get('done:web', {}) }, bonus: store.get('bonus', 0), g: { ...G0, ...store.get('game', {}) }, profile: store.get('profile', null) };
}
function saveAll(p) { KINDS.forEach(k => store.set('stars:' + k, p.stars[k])); store.set('done:js', p.done.js); store.set('done:web', p.done.web); store.set('bonus', p.bonus); store.set('game', p.g); store.set('profile', p.profile); }
const maxMap = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) o[k] = typeof b[k] === 'number' && typeof o[k] === 'number' ? Math.max(o[k], b[k]) : o[k] ?? b[k]; return o; };
function mergeAll(a, b) {
  if (!b) return a;
  const rv = [...a.g.review]; (b.g?.review || []).forEach(r => { if (!rv.some(x => x.kind === r.kind && x.i === r.i)) rv.push(r); });
  return { stars: Object.fromEntries(KINDS.map(k => [k, maxMap(a.stars[k], b.stars?.[k])])), done: { js: { ...b.done?.js, ...a.done.js }, web: { ...b.done?.web, ...a.done.web } }, bonus: Math.max(a.bonus, b.bonus || 0),
    g: { ...a.g, days: maxMap(a.g.days, b.g?.days), badges: { ...b.g?.badges, ...a.g.badges }, dailyDone: { ...b.g?.dailyDone, ...a.g.dailyDone }, review: rv, reviewsDone: Math.max(a.g.reviewsDone, b.g?.reviewsDone || 0), chests: { ...b.g?.chests, ...a.g.chests }, trophies: { ...b.g?.trophies, ...a.g.trophies }, freezes: Math.max(a.g.freezes, b.g?.freezes || 0) },
    profile: a.profile || b.profile || null };
}
const addDayXp = (g, n) => { if (n <= 0) return g; const k = dayKey(), cur = g.days[k] === 'f' ? 0 : g.days[k] || 0, days = { ...g.days, [k]: cur + n }; let freezes = g.freezes; if (!cur) { const st = streakOf(days); if (st > 0 && st % 7 === 0) freezes = Math.min(2, freezes + 1); } return { ...g, days, freezes }; };
export function ProgressProvider({ children }) {
  const [p, setP] = useState(() => { const s = loadAll(); return { ...s, g: applyFreeze(s.g) }; });
  const [toasts, setToasts] = useState([]), [celeb, setCeleb] = useState(null);
  const toast = useCallback(t => { const id = Math.random(); setToasts(x => [...x, { ...t, id }]); setTimeout(() => setToasts(x => x.filter(y => y.id !== id)), 4200); }, []);
  const give = useCallback((kind, i, n) => setP(o => { const cur = o.stars[kind][i] || 0; if (n <= cur) return o; return { ...o, stars: { ...o.stars, [kind]: { ...o.stars[kind], [i]: n } }, g: addDayXp(o.g, (n - cur) * XP_STAR) }; }), []);
  const markDone = useCallback((c, i) => setP(o => { if (o.done[c][i]) return o; return { ...o, done: { ...o.done, [c]: { ...o.done[c], [i]: 1 } }, g: addDayXp(o.g, XP_LESSON) }; }), []);
  const addBonus = useCallback((n, fg = g => g) => setP(o => ({ ...o, bonus: o.bonus + n, g: fg(addDayXp(o.g, n)) })), []);
  const setProfile = useCallback(pr => setP(o => ({ ...o, profile: pr && { ...o.profile, ...pr } })), []);
  const addReview = useCallback((kind, i) => setP(o => o.g.review.some(r => r.kind === kind && r.i === i) ? o : { ...o, g: { ...o.g, review: [...o.g.review, { kind, i, box: 0, due: addDays(dayKey(), 1) }] } }), []);
  const reviewed = useCallback((kind, i, ok) => setP(o => {
    const rv = o.g.review.map(r => r.kind === kind && r.i === i ? (ok ? { ...r, box: r.box + 1, due: addDays(dayKey(), BOX_DAYS[Math.min(r.box + 1, BOX_DAYS.length - 1)]) } : { ...r, box: 0, due: addDays(dayKey(), 1) }) : r).filter(r => r.box < BOX_DAYS.length);
    const g = { ...o.g, review: rv, reviewsDone: o.g.reviewsDone + (ok ? 1 : 0) };
    return ok ? { ...o, bonus: o.bonus + XP_REVIEW, g: addDayXp(g, XP_REVIEW) } : { ...o, g };
  }), []);
  const claimDaily = useCallback(() => setP(o => { const k = dayKey(); if (o.g.dailyDone[k]) return o; return { ...o, bonus: o.bonus + XP_DAILY, g: addDayXp({ ...o.g, dailyDone: { ...o.g.dailyDone, [k]: 1 } }, XP_DAILY) }; }), []);
  const reset = useCallback(() => setP(o => ({ stars: Object.fromEntries(KINDS.map(k => [k, {}])), done: { js: {}, web: {} }, bonus: 0, g: { ...G0 }, profile: o.profile })), []);
  const xp = calcXp(p), rank = rankOf(xp), streak = streakOf(p.g.days), goalXp = GOAL_XP[p.profile?.goal || 10] || 60;
  const todayV = p.g.days[dayKey()], today = todayV === 'f' ? 0 : todayV || 0;
  const [lang] = useLang();
  // persist + cloud + badge / rank / goal notifications
  const prev = useRef(null);
  useEffect(() => {
    saveAll(p);
    const st = badgeState(p, p.g, xp, goalXp), earned = BADGES.filter(b => !p.g.badges[b.id] && b.t(st));
    if (earned.length) { setP(o => ({ ...o, g: { ...o.g, badges: { ...o.g.badges, ...Object.fromEntries(earned.map(b => [b.id, dayKey()])) } } })); if (prev.current) earned.forEach(b => toast({ ic: b.ic, title: tr('newBadge'), text: L(b) })); }
    if (prev.current) {
      if (rank.i > prev.current.rank) setCeleb({ ic: rank.ic, title: tr('newRank'), text: L(rank), sub: `${xp} XP` });
      if (prev.current.today === 0 && today > 0 && [3, 7, 14, 30, 50, 100].includes(streak)) setCeleb({ ic: '🔥', title: tr('streak', { n: streak }), text: tr('streakCeleb'), sub: '' });
      if (prev.current.today < goalXp && today >= goalXp) toast({ ic: '🔥', title: tr('goalDone'), text: `${today} / ${goalXp} XP` });
      if (xp > prev.current.xp) toast({ ic: '✨', title: tr('xpGot', { n: xp - prev.current.xp }), text: '', small: true });
    }
    prev.current = { rank: rank.i, today, xp };
    if (p.profile) {
      pushProgress({ stars: p.stars, done: p.done, bonus: p.bonus, g: p.g, profile: p.profile });
      const nd = o => Object.values(o || {}).filter(v => v >= 4).length;
      pushPublic({ path: `JS ${nd(p.stars.pj)}/14 · HTML/CSS ${nd(p.stars.pw)}/13 · 📖 ${nd(p.stars.pr)}/236`, name: p.profile.name, avatar: p.profile.avatar, why: p.profile.why || '', level: p.profile.level || '', lang, xp, rank: rank.i, streak, stars: Object.values(p.stars).reduce((a, o) => a + sumStars(o), 0), lessons: Object.keys(p.done.js).length + Object.keys(p.done.web).length });
    }
  }, [p, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  // restore from the cloud on start (merge: nothing is ever lost)
  const pullAndMerge = useCallback(async () => { const r = await pullProgress(); if (r) setP(o => mergeAll(o, r)); }, []);
  useEffect(() => { startCloud().then(async uid => { if (!uid) return; const st = await touchAccount(); if (st === 'gone') { wipeLocal(); location.reload(); return; } pullAndMerge(); }); }, [pullAndMerge]);
  const adopt = useCallback(data => setP(o => { const blank = { stars: Object.fromEntries(KINDS.map(k => [k, {}])), done: { js: {}, web: {} }, bonus: 0, g: { ...G0 }, profile: null }; const m = mergeAll(blank, data); return { ...m, profile: data?.profile || o.profile }; }), []);
  const logout = useCallback(() => { signOutLocal(); setP({ stars: Object.fromEntries(KINDS.map(k => [k, {}])), done: { js: {}, web: {} }, bonus: 0, g: { ...G0 }, profile: null }); }, []);
  const value = { ...p, adopt, logout, give, markDone, addBonus, setProfile, addReview, reviewed, claimDaily, reset, pullAndMerge, xp, rank, streak, today, goalXp, toasts, celeb, closeCeleb: () => setCeleb(null) };
  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}
export const useProgress = () => useContext(ProgressCtx);
export const sumStars = o => Object.values(o).reduce((a, b) => a + b, 0);
export const firstOpen = (st, n = 250) => { let i = 0; while (st[i]) i++; return Math.min(i, n - 1); };

/* ---------- robot guide ---------- */
export function BotFace({ mood = 'idle', size }) {
  return (
    <svg className={'bot ' + mood} viewBox="0 0 86 96" style={size ? { width: size, height: size * 1.1 } : undefined} aria-hidden="true">
      <line x1="43" y1="14" x2="43" y2="4" stroke="#1f1b3d" strokeWidth="3" />
      <circle className="ant" cx="43" cy="6" r="6" fill="#3db8ff" stroke="#1f1b3d" strokeWidth="2.5" />
      <rect x="8" y="14" width="70" height="52" rx="16" fill="#6c4dff" stroke="#1f1b3d" strokeWidth="3" />
      <rect x="3" y="30" width="7" height="18" rx="3" fill="#ffc93c" stroke="#1f1b3d" strokeWidth="2.5" />
      <rect x="76" y="30" width="7" height="18" rx="3" fill="#ffc93c" stroke="#1f1b3d" strokeWidth="2.5" />
      <rect x="17" y="22" width="52" height="36" rx="10" fill="#1c1a36" />
      <rect className="eye" x="27" y="30" width="8" height="12" rx="4" fill="#7dfcc6" />
      <rect className="eye" x="51" y="30" width="8" height="12" rx="4" fill="#7dfcc6" />
      <path className="m-idle" d="M36 49 h14" stroke="#7dfcc6" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path className="m-happy" d="M34 47 q9 8 18 0" stroke="#7dfcc6" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path className="m-sad" d="M35 52 q8 -7 16 0" stroke="#ff8796" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle className="m-think" cx="43" cy="50" r="3.5" fill="none" stroke="#ffc93c" strokeWidth="2.5" />
      <rect x="22" y="68" width="42" height="22" rx="8" fill="#ffc93c" stroke="#1f1b3d" strokeWidth="3" />
      <circle cx="36" cy="79" r="3" fill="#ff5468" /><circle cx="46" cy="79" r="3" fill="#22c993" /><circle cx="56" cy="79" r="3" fill="#3db8ff" />
    </svg>
  );
}
export function useBot(text, mood = 'idle') {
  const [bot, setBot] = useState({ text, mood, code: null, n: 0 });
  const say = useCallback((t, m = 'idle', code = null) => setBot(b => ({ text: t, mood: m, code, n: b.n + 1 })), []);
  return [bot, say];
}
export function Guide({ bot, sticky }) {
  return (
    <div className={'guide' + (sticky ? ' sticky' : '')}>
      <BotFace key={bot.n + bot.mood} mood={bot.mood} />
      <div className={'bubble' + (bot.mood === 'sad' ? ' bad' : bot.mood === 'happy' ? ' good' : '')}>
        <div className="who">БИТ</div>
        <div className="say anim" key={bot.n}>{bot.text}{bot.code && <span className="cl">{bot.code}</span>}</div>
      </div>
    </div>
  );
}

/* ---------- tooltip next to a tapped piece of code ---------- */
const TipCtx = createContext(() => {});
export function TipProvider({ children }) {
  const [tip, setTip] = useState(null);
  const ref = useRef(null);
  const show = useCallback((el, code, text) => { const r = el.getBoundingClientRect(); setTip({ r, code, text }); }, []);
  useEffect(() => {
    const hide = e => { if (e.type === 'scroll' || !e.target.closest('.tk')) setTip(null); };
    addEventListener('scroll', hide, { passive: true }); addEventListener('pointerdown', hide);
    return () => { removeEventListener('scroll', hide); removeEventListener('pointerdown', hide); };
  }, []);
  useEffect(() => {
    const el = ref.current; if (!el || !tip) return;
    const w = Math.min(340, innerWidth - 24); el.style.width = w + 'px';
    el.style.left = Math.max(12, Math.min(innerWidth - w - 12, tip.r.left + tip.r.width / 2 - w / 2)) + 'px';
    const below = tip.r.bottom + 8 + el.offsetHeight < innerHeight;
    el.style.top = (below ? tip.r.bottom + 8 : Math.max(8, tip.r.top - el.offsetHeight - 8)) + 'px';
  }, [tip]);
  return <TipCtx.Provider value={show}>{children}{tip && <div className="tip" ref={ref}><code>{tip.code}</code> {tip.text}</div>}</TipCtx.Provider>;
}
export const useTip = () => useContext(TipCtx);

/* ---------- JS code with clickable tokens ---------- */
export function CodeBlock({ src, onExplain, className = '' }) {
  const toks = tokenize(src);
  const [on, setOn] = useState(-1);
  const showTip = useTip();
  return (
    <pre className={'code tkc ' + className}>{toks.map((k, i) => {
      if (k.type === 'ws') return k.t;
      const next = toks.slice(i + 1).find(x => x.type !== 'ws');
      const cls = k.type === 'str' ? 't-s' : k.type === 'num' ? 't-n' : k.type === 'kw' ? 't-k' : k.type === 'cm' ? 't-c' : k.type === 'id' ? (next && next.t === '(' ? 't-f' : 't-i') : 't-p';
      return <span key={i} className={'tk ' + cls + (on === i ? ' on' : '')} onClick={e => { const t = explainAt(src, i); if (!t) return; setOn(i); showTip(e.currentTarget, k.t, t); onExplain?.(t, k.t); }}>{k.t}</span>;
    })}</pre>
  );
}
export function WebCode({ src, lang, onExplain }) {
  const toks = webTokens(src, lang), showTip = useTip();
  return <pre className="code wtk">{toks.map((k, i) => k.key ? <span key={i} className={'tk ' + k.cls} onClick={e => { const t = webExplain(k.key); if (!t) return; showTip(e.currentTarget, k.t, t); onExplain?.(t, k.t); }}>{k.t}</span> : k.t)}</pre>;
}
export function Hl({ html, className = 'code' }) { return <pre className={className} dangerouslySetInnerHTML={{ __html: html }} />; }

/* ---------- isolated preview (shadow DOM) ---------- */
export const Shadow = forwardRef(function Shadow({ html = '', css = '', host = '', className = 'wpv' }, ref) {
  const el = useRef(null);
  useImperativeHandle(ref, () => ({ root: () => el.current?.shadowRoot }));
  useEffect(() => { const h = el.current; if (!h) return; const sh = h.shadowRoot || h.attachShadow({ mode: 'open' }); sh.innerHTML = `<style>:host{display:block;font:15px/1.45 system-ui,sans-serif;color:#1f1b3d}*{box-sizing:border-box}button{font:inherit}${host}</style><style>${css}</style>${html}`; }, [html, css, host]);
  return <div className={className} ref={el} />;
});

/* ---------- level grid with pages ---------- */
export function LevelGrid({ stars, label, onOpen, total = 250, per = 25 }) {
  const top = firstOpen(stars, total);
  const [page, setPage] = useState(Math.floor(top / per));
  return (
    <>
      <div className="pages">{Array.from({ length: Math.ceil(total / per) }, (_, p) => { let all = true; for (let i = p * per; i < Math.min(total, (p + 1) * per); i++) if (!stars[i]) all = false; return <button key={p} aria-pressed={p === page} className={all ? 'done' : ''} onClick={() => setPage(p)}>{p * per + 1}–{Math.min(total, (p + 1) * per)}</button>; })}</div>
      <div className="grid-lv">{Array.from({ length: Math.min(per, total - page * per) }, (_, j) => { const i = page * per + j, s = stars[i] || 0; return (
        <button key={i} className={'lv' + (s ? ' done' : '') + (i === top && !s ? ' next' : '')} disabled={i > top} onClick={() => onOpen(i)}>
          <b>{i + 1}</b><small>{label(i)}</small><span className="st">{[0, 1, 2].map(x => <span key={x} className={x < s ? 'on' : ''}>★</span>)}</span>
        </button>); })}</div>
    </>
  );
}
export function MapHead({ title, sub, stars, onGo, children }) {
  const top = firstOpen(stars);
  return <div className="sticker gm-hero"><div><h2>{title}</h2><p>{sub}</p><div className="hstats"><span className="pill"><span className="s">★</span>{sumStars(stars)} / 750</span><span className="pill">✓ {Object.keys(stars).length} / 250</span></div></div><div className="row2">{children}<button className="btn mint" onClick={() => onGo(top)}>{tr('continue')}: {top + 1} →</button></div></div>;
}

/* ---------- result modal ---------- */
export function ResultModal({ data, onClose }) {
  const btn = useRef(null);
  useEffect(() => { btn.current?.focus(); const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  if (!data) return null;
  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="sticker box">
        <div className="bigstars">{[0, 1, 2].map(k => <span key={k} className={k < data.stars ? 'on' : ''}>★</span>)}</div>
        <h3>{data.title}</h3><p>{data.text}</p>
        {data.learned && <div className="learned">{data.learned.map(t => <span key={t}>{t}</span>)}</div>}
        <div className="row"><button className="btn" onClick={() => { onClose(); data.onMap(); }}>{tr('map')}</button><button className="btn" onClick={() => { onClose(); data.onReplay(); }}>↻ {tr('again')}</button><button ref={btn} className="btn grape" onClick={() => { onClose(); data.onNext(); }}>{data.nextLabel || tr('nextArrow')}</button></div>
      </div>
    </div>
  );
}
export { esc };
