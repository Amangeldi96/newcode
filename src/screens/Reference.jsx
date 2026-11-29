import { useMemo, useState } from 'react';
import { REF_ALL, REF_SEC, REF_CATRU } from '../data/path.js';
import { useLang, L } from '../lib/i18n.js';
import { hl, hlHtml } from '../lib/code.js';
import { go } from '../App.jsx';
import { getTrack, setTrack } from '../lib/track.js';

/* searchable list of every name from the reference */
export default function Reference() {
  const [lang, t] = useLang(), [q, setQ] = useState(''), [sec, setSec] = useState('all'), [lim, setLim] = useState(60);
  const list = useMemo(() => { const s = q.trim().toLowerCase(); return REF_ALL.filter(e => (sec === 'all' || e.sec === sec) && (!s || e.name.toLowerCase().includes(s) || e.d.toLowerCase().includes(s))); }, [q, sec]);
  return <div className="refpage">
    <h1 className="pg-h">📖 {t('t_ref')}</h1><p className="pg-sub">{t('refSub')}</p>
    <button className="btn mint" onClick={() => { setTrack('ref'); go(''); }}>▶ {lang === 'ru' ? 'Учить по пути' : 'Жол менен үйрөнүү'}</button>
    <input className="winput refsearch" value={q} placeholder={t('search')} onChange={e => { setQ(e.target.value); setLim(60); }} />
    <div className="refchips"><button aria-pressed={sec === 'all'} onClick={() => setSec('all')}>{lang === 'ru' ? 'Все' : 'Баары'} · {REF_ALL.length}</button>{Object.entries(REF_SEC).map(([k, v]) => <button key={k} aria-pressed={sec === k} onClick={() => { setSec(k); setLim(60); }}>{v.ic} {L(v, lang)} · {REF_ALL.filter(e => e.sec === k).length}</button>)}</div>
    <div className="reflist">{list.slice(0, lim).map(e => <div key={e.sec + e.name} className="refrow" style={{ '--rc': REF_SEC[e.sec].c }}>
      <div className="rr-h"><code>{e.name}</code><small>{REF_SEC[e.sec].ic} {e.cat && !/^(Элементти|Маани|Стиль|Тилдин|Оператор|Стандарттуу|Метод|Браузердин)/.test(e.cat) ? (lang === 'ru' ? REF_CATRU[e.cat] || e.cat : e.cat) : L(REF_SEC[e.sec], lang)}</small></div>
      <p>{e.d}</p><pre className="code" dangerouslySetInnerHTML={{ __html: e.sec === 'html' ? hlHtml(e.ex) : e.ex.split('\n').map(hl).join('\n') }} />
    </div>)}</div>
    {list.length > lim && <button className="btn" onClick={() => setLim(lim + 80)}>{lang === 'ru' ? 'Показать ещё' : 'Дагы көрсөт'} ({list.length - lim})</button>}
  </div>;
}
