import { useState } from 'react';
import { useProgress } from '../components/ui.jsx';
import { useLang } from '../lib/i18n.js';
import { dayKey } from '../lib/game.js';
import { Question } from './Drill.jsx';
import { go } from '../App.jsx';

export default function Review() {
  const p = useProgress(), [, t] = useLang();
  const [queue] = useState(() => p.g.review.filter(r => r.due <= dayKey()));
  const [k, setK] = useState(0);
  const cur = queue[k];
  return (
    <div className="lview narrow">
      <div className="sticker gm-hero"><div><h2>🔁 {t('rv_title')}</h2><p>{t('rv_sub')}</p></div>{cur && <div className="row2"><span className="pill">{t('rv_left', { n: queue.length - k })}</span></div>}</div>
      {cur ? <Question key={k} kind={cur.kind} i={cur.i} review onNext={() => setK(k + 1)} />
        : <div className="sticker pbox center"><h3>{t(queue.length ? 'rv_done' : 'reviewNone')}</h3><button className="btn grape" onClick={() => go('')}>{t('home')}</button></div>}
    </div>
  );
}
