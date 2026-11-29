import { useRef, useState } from 'react';
import { cssLevel } from '../data/gens.js';
import { WGLOSS } from '../data/web.js';
import { useProgress, useBot, Guide, WebCode, Shadow, LevelGrid, MapHead, ResultModal } from '../components/ui.jsx';
import { CSS_NAMES, cssMin, cssTips } from '../lib/practice.js';
import { store } from '../lib/store.js';
import { sfx, confetti } from '../lib/sound.js';
import { go } from '../App.jsx';

const STAGE = 'display:block;min-height:180px;padding:14px;font:15px/1.4 system-ui,sans-serif;color:#1f1b3d;background:#fff';
const NAMED = 'white|black|red|green|blue|teal|navy|tomato|orange|gold|purple|pink|gray|grey|silver|crimson|coral|salmon|olive|maroon|lime|aqua|cyan|magenta|violet|indigo|brown|tan|beige|ivory|khaki|orchid|plum|skyblue|steelblue|royalblue|slateblue|seagreen|darkgreen|darkblue|darkred|hotpink|yellow|transparent';
const COLOR_RE = new RegExp(`#[0-9a-fA-F]{3,8}\\b|rgba?\\([^)]*\\)|hsla?\\([^)]*\\)|\\b(?:${NAMED})\\b`, 'g');
const PROP_KY = { color: 'тексттин түсү', background: 'фон', 'background-color': 'фон', border: 'чек ара', 'border-left': 'сол чек ара', 'border-bottom': 'ылдыйкы чек ара', 'border-top': 'үстүңкү чек ара', 'border-right': 'оң чек ара', 'border-color': 'чек аранын түсү', outline: 'контур', 'box-shadow': 'көлөкө', 'text-shadow': 'тексттин көлөкөсү' };
function colorHints(ref) {
  const out = [], seen = new Set();
  for (const m of ref.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const sel = m[1].trim();
    for (const d of m[2].split(';')) {
      const k = d.indexOf(':'); if (k < 0) continue;
      const prop = d.slice(0, k).trim(), val = d.slice(k + 1);
      for (const c of val.match(COLOR_RE) || []) { const key = sel + prop + c; if (seen.has(key) || c === 'transparent') continue; seen.add(key); out.push({ sel, prop, c }); }
    }
  }
  return out;
}
const LBL = ['кутуча', 'текст', 'баскыч', 'flex', 'flex', 'grid', 'position', 'аватар', 'аралаш', 'аралаш'];
function Level({ i }) {
  const Lv = cssLevel(i), p = useProgress();
  const [css, setCss] = useState(() => store.get('ccss:' + i, Lv.starter));
  const [res, setRes] = useState(null), [modal, setModal] = useState(null);
  const [bot, say] = useBot('CSS жазган сайын «Сенин» көрүнүшү жаңыланат. Кыска жана таза жаз!');
  const ta = useRef(null), colors = colorHints(Lv.ref);
  const insert = c => { const t = ta.current; if (!t) return; const a = t.selectionStart ?? css.length, b = t.selectionEnd ?? a, v = css.slice(0, a) + c + css.slice(b); setCss(v); store.set('ccss:' + i, v); sfx.place(); say(`${c} коюлду. Бул түс — ${c.startsWith('#') ? 'он алтылык (hex) код: # белгиси, анан кызыл, жашыл, көк үлүштөрү' : 'түстүн аты'}.`, 'idle'); requestAnimationFrame(() => { t.focus(); t.selectionStart = t.selectionEnd = a + c.length; }); };
  const tgt = useRef(null), mine = useRef(null), fails = useRef(0), sol = useRef(false);
  const diff = () => Lv.checks.map(([s, pr]) => { const a = tgt.current.root().querySelector(s), b = mine.current.root().querySelector(s); const va = a ? getComputedStyle(a).getPropertyValue(pr) : '', vb = b ? getComputedStyle(b).getPropertyValue(pr) : ''; return { s, pr, ok: va === vb, va, vb }; });
  const check = () => {
    const r = diff(), all = r.every(x => x.ok), uLen = cssMin(css).length, rLen = cssMin(Lv.ref).length, tips = cssTips(css);
    setRes({ r, all, uLen, rLen, tips });
    if (all) {
      const got = Math.max(1, sol.current ? 1 : (uLen <= rLen * 1.15 && !tips.length ? 3 : 2) - (fails.current > 3 ? 1 : 0));
      p.give('cssg', i, got); sfx.win(); confetti();
      say(got >= 3 ? 'Так дал келди жана код кыска! Мыкты!' : 'Дал келди! Кодуңду кыскартсаң 3 жылдыз аласың.', 'happy');
      setTimeout(() => setModal({ stars: got, title: got >= 3 ? 'Кемчиликсиз!' : 'Дал келди!', text: `Сенин кодуң: ${uLen} белги. Эң кыскасы: ${rLen}.`, onNext: () => go(`css/${Math.min(249, i + 1)}`), onReplay: () => location.reload(), onMap: () => go('css'), nextLabel: `${i + 2}-деңгээл →` }), 800);
    } else { fails.current++; sfx.err(); say('Кызыл ✗ касиеттерди оңдо. Максатка жакшылап кара.', 'sad'); }
  };
  return (
    <div className="cgrid">
      <div className="ccol">
        <div className="sticker task"><div className="eyebrow">CSS оюну · {i + 1}/250</div><h2>Үлгүдөгүдөй кыл</h2><p className="goal">«Сенин» көрүнүшүң «Максат» менен бирдей болсун. Керектүү касиеттер: {Lv.checks.map(([s, pr]) => <code key={s + pr}>{s} → {pr}</code>)}</p></div>
        <div className="cprev"><div><div className="lang">Максат</div><Shadow ref={tgt} className="sticker cstage" html={Lv.html} css={Lv.base + '\n' + Lv.ref} host={STAGE} /></div><div><div className="lang">Сенин</div><Shadow ref={mine} className="sticker cstage" html={Lv.html} css={Lv.base + '\n' + css} host={STAGE} /></div></div>
        <div className="sticker pbox"><div className="lang">HTML (өзгөрбөйт)</div><WebCode src={Lv.html} lang="html" onExplain={(t, tok) => say(t, 'idle', tok)} />{Lv.base && <><div className="lang">Даяр CSS</div><WebCode src={Lv.base} lang="css" onExplain={(t, tok) => say(t, 'idle', tok)} /></>}</div>
      </div>
      <div className="ccol">
        {colors.length > 0 && <div className="sticker pbox colorhint"><div className="lang">Түстөр · басып кодго кой</div><div className="chips">{colors.map((x, j) => <button key={j} className="cchip" onClick={() => insert(x.c)} title={`${x.sel} → ${x.prop}`}><i style={{ background: x.c }} /><code>{x.c}</code><small>{PROP_KY[x.prop] || x.prop} · {x.sel}</small></button>)}</div></div>}
        <div className="editor"><div className="ed-head"><span><b>style.css</b> · өзүң жаз</span><span>{cssMin(css).length} белги</span></div>
          <textarea ref={ta} className="codearea" spellCheck="false" value={css} aria-label="CSS" onChange={e => { setCss(e.target.value); store.set('ccss:' + i, e.target.value); }} onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); const t = e.target, s = t.selectionStart, v = css.slice(0, s) + '  ' + css.slice(t.selectionEnd); setCss(v); requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2; }); } }} /></div>
        <div className="actions"><button className="btn grape run" onClick={check}>✓ Текшер</button><button className="btn sun" onClick={() => { const d = diff().find(x => !x.ok) || { s: Lv.checks[0][0], pr: Lv.checks[0][1] }; say(`Кеңеш: ${d.s} үчүн ${d.pr} касиетин текшер. ${WGLOSS[d.pr] || ''}`, 'think'); }}>Кеңеш</button><button className="btn" onClick={() => { sol.current = true; say('Бир чечим (1 жылдыз берилет):', 'idle', Lv.ref); }}>Чечим</button></div>
        <Guide bot={bot} />
        {res && <div className="sticker pbox"><div className="lang">Текшерүү</div>
          <ul className="checks">{res.r.map((x, j) => <li key={j} className={x.ok ? 'ok' : 'no'}>{x.ok ? '✓' : '✗'} {x.s} — {CSS_NAMES[x.pr] || x.pr} ({x.pr}){!x.ok && `: керек ${x.va}, сеники ${x.vb || 'жок'}`}</li>)}</ul>
          {res.all && (res.uLen <= res.rLen * 1.15 ? <p className="okmsg">Кодуң кыска жана таза: {res.uLen} белги (меники {res.rLen}).</p> : <><p className="warnmsg">Туура, бирок кодуң узун болуп кетти: {res.uLen} белги, ал эми {res.rLen} белги жетиштүү. Минтип кыскартсаң болмок:</p><pre className="code">{Lv.ref}</pre></>)}
          {res.tips.length > 0 && <><div className="lang">Кодуңду жакшыртуу</div><ul className="tips">{res.tips.map((t, j) => <li key={j}>{t}</li>)}</ul></>}
        </div>}
      </div>
      <ResultModal data={modal} onClose={() => setModal(null)} />
    </div>
  );
}
export default function CssGame({ level }) {
  const p = useProgress();
  if (level != null) return <Level i={level} key={level} />;
  return <div className="mapwrap"><MapHead title="CSS оюну" sub="250 уникалдуу деңгээл: үлгүдөгүдөй кылып стилде. Кыска жазсаң, көбүрөөк жылдыз аласың." stars={p.stars.cssg} onGo={i => go(`css/${i}`)} /><LevelGrid stars={p.stars.cssg} label={i => LBL[Math.floor(i / 25)]} onOpen={i => go(`css/${i}`)} /></div>;
}
