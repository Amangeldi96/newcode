import { useState } from 'react';
import { BotFace, useProgress } from '../components/ui.jsx';
import { useLang, setLang } from '../lib/i18n.js';
import { AVATARS, GOAL_XP } from '../lib/game.js';
import { sfx, confetti } from '../lib/sound.js';
import { go } from '../App.jsx';

const WHY = [['site', '🌐'], ['game', '🎮'], ['job', '💼'], ['school', '🎒'], ['fun', '✨']];
const LVL = [['zero', '🌱'], ['some', '🌿'], ['good', '🌳']];
const GOALS = [[5, '☕'], [10, '🔥'], [20, '🚀']];

export default function Welcome() {
  const [lang, t] = useLang(), p = useProgress();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: '', avatar: AVATARS[Math.floor(Math.random() * 8)], why: null, level: null, goal: 10 });
  const upd = o => { setF(x => ({ ...x, ...o })); sfx.tick(); };
  const steps = 6, canNext = [true, f.name.trim().length >= 2, !!f.why, !!f.level, !!f.goal, true][step];
  const next = () => { if (!canNext) return; sfx.place(); setStep(step + 1); };
  const finish = () => {
    p.setProfile({ name: f.name.trim().slice(0, 24), avatar: f.avatar, why: f.why, level: f.level, goal: f.goal, lang, created: Date.now() });
    sfx.win(); confetti();
    go(f.level === 'good' ? (f.why === 'site' ? 'drill/wd/0' : 'drill/jsd/0') : f.why === 'site' ? 'web/0' : 'js/0');
  };
  const path = f.why === 'site' ? ['t_web', 't_wd', 't_css', 't_js'] : f.why === 'game' ? ['t_js', 't_robot', 't_prac', 't_puzzle'] : ['t_js', 't_jsd', 't_prac', 't_web'];
  if (f.level === 'good') path.unshift(path.splice(1, 1)[0]);
  return (
    <div className="welcome">
      <div className="sticker wcard">
        <div className="wprog">{Array.from({ length: steps }, (_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
        <div className="whead"><BotFace mood={step === steps - 1 ? 'happy' : step === 0 ? 'happy' : 'think'} size={74} />
          <div>
            {step === 0 && <><h1>{t('w_hi')} 👋</h1><p>{t('w_hiSub')}</p></>}
            {step === 1 && <><h1>{t('w_name')}</h1><p>{t('w_nameSub')}</p></>}
            {step === 2 && <><h1>{t('w_why')}</h1><p>{t('w_whySub')}</p></>}
            {step === 3 && <><h1>{t('w_level')}</h1></>}
            {step === 4 && <><h1>{t('w_goal')}</h1><p>{t('w_goalSub')}</p></>}
            {step === 5 && <><h1>{t('w_ready', { name: f.name.trim() })} {f.avatar}</h1><p>{t('w_readySub')}</p></>}
          </div>
        </div>
        <div className="wbody" key={step}>
          {step === 0 && <><div className="wlabel">{t('w_lang')}</div><div className="wopts two">{[['ky', '🇰🇬', 'Кыргызча'], ['ru', '🇷🇺', 'Русский']].map(([k, fl, nm]) => <button key={k} className={'wopt' + (lang === k ? ' on' : '')} onClick={() => { setLang(k); sfx.tick(); }}><span className="ic">{fl}</span><b>{nm}</b></button>)}</div></>}
          {step === 1 && <>
            <input className="winput" autoFocus maxLength={24} value={f.name} placeholder={t('w_namePh')} onChange={e => setF(x => ({ ...x, name: e.target.value }))} onKeyDown={e => e.key === 'Enter' && next()} />
            <div className="wlabel">{t('w_avatar')}</div>
            <div className="avatars">{AVATARS.map(a => <button key={a} className={'av' + (f.avatar === a ? ' on' : '')} onClick={() => upd({ avatar: a })}>{a}</button>)}</div>
          </>}
          {step === 2 && <div className="wopts">{WHY.map(([k, ic]) => <button key={k} className={'wopt' + (f.why === k ? ' on' : '')} onClick={() => upd({ why: k })}><span className="ic">{ic}</span><b>{t('why_' + k)}</b></button>)}</div>}
          {step === 3 && <div className="wopts">{LVL.map(([k, ic]) => <button key={k} className={'wopt' + (f.level === k ? ' on' : '')} onClick={() => upd({ level: k })}><span className="ic">{ic}</span><b>{t('lvl_' + k)}</b><small>{t('lvl_' + k + 'Sub')}</small></button>)}</div>}
          {step === 4 && <div className="wopts three">{GOALS.map(([k, ic]) => <button key={k} className={'wopt col' + (f.goal === k ? ' on' : '')} onClick={() => upd({ goal: k })}><span className="ic">{ic}</span><b>{t('goal_' + k)}</b><small>{t('goal_' + k + 's')} · {GOAL_XP[k]} XP</small></button>)}</div>}
          {step === 5 && <ol className="wpath">{path.map((k, i) => <li key={k}><span>{i + 1}</span>{t(k)}</li>)}</ol>}
        </div>
        <div className="wnav">
          {step > 0 ? <button className="btn" onClick={() => setStep(step - 1)}>{t('w_prev')}</button> : <span />}
          {step < steps - 1 ? <button className="btn grape" disabled={!canNext} onClick={next}>{step === 0 ? t('w_start') : t('w_next')}</button> : <button className="btn mint" onClick={finish}>{t('w_go')}</button>}
        </div>
      </div>
    </div>
  );
}
