import { useProgress, BotFace } from './ui.jsx';
import { useLang, L } from '../lib/i18n.js';
import { dailyTask, dayKey } from '../lib/game.js';
import { IFlame, IGem, ITrophy } from './Icons.jsx';
import { go } from '../App.jsx';

/* right-hand widgets (desktop) and the top of the practice hub (mobile) */
export function GoalCard() {
  const p = useProgress(), [, t] = useLang(), pct = Math.min(100, p.today / p.goalXp * 100);
  return <div className="wcardx"><div className="wc-h"><b>{t('todayGoal')}</b><button className="linkbtn" onClick={() => go('me')}>{t('edit')}</button></div>
    <div className="wc-row"><span className="wc-ic">⚡</span><div className="wc-main"><small>{t('earnXp', { n: p.goalXp })}</small><div className="gbar"><i style={{ width: pct + '%' }} /><span>{p.today} / {p.goalXp}</span></div></div></div></div>;
}
export function QuestCard() {
  const p = useProgress(), [, t] = useLang(), d = dailyTask(), done = !!p.g.dailyDone[dayKey()], due = p.g.review.filter(r => r.due <= dayKey()).length;
  return <div className="wcardx"><div className="wc-h"><b>{t('quests')}</b></div>
    <button className="quest" onClick={() => go(`drill/${d.kind}/${d.i}`)}><span className="wc-ic">{done ? '✅' : '🎁'}</span><div className="wc-main"><b>{t('daily')}</b><div className="gbar gold"><i style={{ width: done ? '100%' : '0%' }} /><span>{done ? 1 : 0} / 1</span></div></div></button>
    <button className="quest" onClick={() => go('review')}><span className="wc-ic">🔁</span><div className="wc-main"><b>{t('review')}</b><small>{due ? t('reviewSub', { n: due }) : t('reviewNone')}</small></div></button>
  </div>;
}
export default function SidePanel() {
  const p = useProgress(), [lang, t] = useLang(), r = p.rank;
  return <div className="sidepanel">
    <div className="wcardx streakc"><IFlame on={p.streak > 0} size={44} /><div><b>{t('streak', { n: p.streak })}</b><small>{p.streak ? t('keepGoing') : t('streak0')}</small></div></div>
    <GoalCard />
    <QuestCard />
    <button className="wcardx rankc" onClick={() => go('rating')}><ITrophy size={44} /><div><b>{r.ic} {L(r, lang)}</b><small><IGem size={14} /> {p.xp} XP · {t('rating')} →</small></div></button>
    <div className="wcardx tipc"><BotFace mood="happy" size={52} /><small>{t('sideTip')}</small></div>
  </div>;
}
