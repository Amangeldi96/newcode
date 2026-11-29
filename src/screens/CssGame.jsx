import { useRef, useState } from 'react';
import CodeArea from '../components/CodeArea.jsx';
import { cssLevel } from '../data/gens.js';
import { WGLOSS } from '../data/web.js';
import { useProgress, useBot, Guide, WebCode, Shadow, LevelGrid, MapHead, ResultModal } from '../components/ui.jsx';
import { CSS_NAMES, cssMin, cssTips } from '../lib/practice.js';
import { store } from '../lib/store.js';
import { sfx, confetti } from '../lib/sound.js';
import { go } from '../App.jsx';
import { getLang } from '../lib/i18n.js';
const Tx = (ky, ru) => (getLang() === 'ru' ? ru : ky);

const STAGE = 'display:block;min-height:180px;padding:14px;font:15px/1.4 system-ui,sans-serif;color:#1f1b3d;background:#fff';
const NAMED = 'white|black|red|green|blue|teal|navy|tomato|orange|gold|purple|pink|gray|grey|silver|crimson|coral|salmon|olive|maroon|lime|aqua|cyan|magenta|violet|indigo|brown|tan|beige|ivory|khaki|orchid|plum|skyblue|steelblue|royalblue|slateblue|seagreen|darkgreen|darkblue|darkred|hotpink|yellow|transparent';
const COLOR_RE = new RegExp(`#[0-9a-fA-F]{3,8}\\b|rgba?\\([^)]*\\)|hsla?\\([^)]*\\)|\\b(?:${NAMED})\\b`, 'g');
const PROP_RU = { color: 'цвет текста', background: 'фон', 'background-color': 'фон', border: 'рамка', 'border-left': 'левая рамка', 'border-bottom': 'нижняя рамка', 'border-top': 'верхняя рамка', 'border-right': 'правая рамка', 'border-color': 'цвет рамки', outline: 'контур', 'box-shadow': 'тень', 'text-shadow': 'тень текста' };
const PROP_KY0 = { color: 'тексттин түсү', background: 'фон', 'background-color': 'фон', border: 'чек ара', 'border-left': 'сол чек ара', 'border-bottom': 'ылдыйкы чек ара', 'border-top': 'үстүңкү чек ара', 'border-right': 'оң чек ара', 'border-color': 'чек аранын түсү', outline: 'контур', 'box-shadow': 'көлөкө', 'text-shadow': 'тексттин көлөкөсү' };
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
const LBL_KY = ['кутуча', 'текст', 'баскыч', 'flex', 'flex', 'grid', 'position', 'аватар', 'аралаш', 'аралаш'], LBL_RU = ['коробка', 'текст', 'кнопка', 'flex', 'flex', 'grid', 'position', 'аватар', 'микс', 'микс'];
const LBL = new Proxy([], { get: (_, k) => (getLang() === 'ru' ? LBL_RU : LBL_KY)[k] });
const PROP_KY = new Proxy({}, { get: (_, k) => (getLang() === 'ru' ? PROP_RU : PROP_KY0)[k] });
function Level({ i }) {
  const Lv = cssLevel(i), p = useProgress();
  const [css, setCss] = useState(() => store.get('ccss:' + i, Lv.starter));
  const [res, setRes] = useState(null), [modal, setModal] = useState(null);
  const [bot, say] = useBot(Tx('CSS жазган сайын «Сенин» көрүнүшү жаңыланат. Кыска жана таза жаз!', 'С каждым символом CSS вид «Твой» обновляется. Пиши коротко и чисто!'));
  const ta = useRef(null), colors = colorHints(Lv.ref);
  const insert = c => { const t = ta.current; if (!t) return; const a = t.selectionStart ?? css.length, b = t.selectionEnd ?? a, v = css.slice(0, a) + c + css.slice(b); setCss(v); store.set('ccss:' + i, v); sfx.place(); say(Tx(`${c} коюлду. Бул түс — ${c.startsWith('#') ? 'он алтылык (hex) код: # белгиси, анан кызыл, жашыл, көк үлүштөрү' : 'түстүн аты'}.`, `${c} вставлен. Этот цвет — ${c.startsWith('#') ? 'шестнадцатеричный (hex) код: знак #, затем доли красного, зелёного, синего' : 'название цвета'}.`), 'idle'); requestAnimationFrame(() => { t.focus(); t.selectionStart = t.selectionEnd = a + c.length; }); };
  const tgt = useRef(null), mine = useRef(null), fails = useRef(0), sol = useRef(false);
  const diff = () => Lv.checks.map(([s, pr]) => { const a = tgt.current.root().querySelector(s), b = mine.current.root().querySelector(s); const va = a ? getComputedStyle(a).getPropertyValue(pr) : '', vb = b ? getComputedStyle(b).getPropertyValue(pr) : ''; return { s, pr, ok: va === vb, va, vb }; });
  const check = () => {
    const r = diff(), all = r.every(x => x.ok), uLen = cssMin(css).length, rLen = cssMin(Lv.ref).length, tips = cssTips(css);
    setRes({ r, all, uLen, rLen, tips });
    if (all) {
      const got = Math.max(1, sol.current ? 1 : (uLen <= rLen * 1.15 && !tips.length ? 3 : 2) - (fails.current > 3 ? 1 : 0));
      p.give('cssg', i, got); sfx.win(); confetti();
      say(got >= 3 ? Tx('Так дал келди жана код кыска! Мыкты!', 'Совпало точно, и код короткий! Отлично!') : Tx('Дал келди! Кодуңду кыскартсаң 3 жылдыз аласың.', 'Совпало! Сократи код — получишь 3 звезды.'), 'happy');
      setTimeout(() => setModal({ stars: got, title: got >= 3 ? Tx('Кемчиликсиз!', 'Безупречно!') : Tx('Дал келди!', 'Совпало!'), text: Tx(`Сенин кодуң: ${uLen} белги. Эң кыскасы: ${rLen}.`, `Твой код: ${uLen} символов. Самый короткий: ${rLen}.`), onNext: () => go(`css/${Math.min(249, i + 1)}`), onReplay: () => location.reload(), onMap: () => go('css'), nextLabel: Tx(`${i + 2}-деңгээл →`, `Уровень ${i + 2} →`) }), 800);
    } else { fails.current++; sfx.err(); say(Tx('Кызыл ✗ касиеттерди оңдо. Максатка жакшылап кара.', 'Исправь красные ✗ свойства. Внимательно посмотри на цель.'), 'sad'); }
  };
  return (
    <div className="cgrid">
      <div className="ccol">
        <div className="sticker task"><div className="eyebrow">{Tx('CSS оюну', 'CSS-игра')} · {i + 1}/250</div><h2>{Tx('Үлгүдөгүдөй кыл', 'Сделай как в образце')}</h2><p className="goal">{Tx('«Сенин» көрүнүшүң «Максат» менен бирдей болсун. Керектүү касиеттер:', 'Сделай «Твой» вид таким же, как «Цель». Нужные свойства:')} {Lv.checks.map(([s, pr]) => <code key={s + pr}>{s} → {pr}</code>)}</p></div>
        <div className="cprev"><div><div className="lang">{Tx('Максат', 'Цель')}</div><Shadow ref={tgt} className="sticker cstage" html={Lv.html} css={Lv.base + '\n' + Lv.ref} host={STAGE} /></div><div><div className="lang">{Tx('Сенин', 'Твой')}</div><Shadow ref={mine} className="sticker cstage" html={Lv.html} css={Lv.base + '\n' + css} host={STAGE} /></div></div>
        <div className="sticker pbox"><div className="lang">{Tx('HTML (өзгөрбөйт)', 'HTML (не меняется)')}</div><WebCode src={Lv.html} lang="html" onExplain={(t, tok) => say(t, 'idle', tok)} />{Lv.base && <><div className="lang">{Tx('Даяр CSS', 'Готовый CSS')}</div><WebCode src={Lv.base} lang="css" onExplain={(t, tok) => say(t, 'idle', tok)} /></>}</div>
      </div>
      <div className="ccol">
        {colors.length > 0 && <div className="sticker pbox colorhint"><div className="lang">{Tx('Түстөр · басып кодго кой', 'Цвета · нажми, чтобы вставить')}</div><div className="chips">{colors.map((x, j) => <button key={j} className="cchip" onClick={() => insert(x.c)} title={`${x.sel} → ${x.prop}`}><i style={{ background: x.c }} /><code>{x.c}</code><small>{PROP_KY[x.prop] || x.prop} · {x.sel}</small></button>)}</div></div>}
        <div className="editor"><div className="ed-head"><span><b>style.css</b> · {Tx('өзүң жаз', 'пиши сам')}</span><span>{cssMin(css).length} {Tx('белги', 'симв.')}</span></div>
          <CodeArea taRef={ta} lang="css" extra={{ colors: colors.map(x => x.c), selectors: [...new Set([...Lv.html.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/).map(c => '.' + c)).concat([...Lv.html.matchAll(/id="([^"]+)"/g)].map(m => '#' + m[1])))] }} className="codearea" value={css} aria-label="CSS" onChange={v => { setCss(v); store.set('ccss:' + i, v); }} /></div>
        <div className="actions"><button className="btn grape run" onClick={check}>{Tx('✓ Текшер', '✓ Проверить')}</button><button className="btn sun" onClick={() => { const d = diff().find(x => !x.ok) || { s: Lv.checks[0][0], pr: Lv.checks[0][1] }; say(Tx(`Кеңеш: ${d.s} үчүн ${d.pr} касиетин текшер. ${WGLOSS[d.pr] || ''}`, `Подсказка: проверь свойство ${d.pr} у ${d.s}.`), 'think'); }}>{Tx('Кеңеш', 'Подсказка')}</button><button className="btn" onClick={() => { sol.current = true; say(Tx('Бир чечим (1 жылдыз берилет):', 'Одно решение (будет 1 звезда):'), 'idle', Lv.ref); }}>{Tx('Чечим', 'Решение')}</button></div>
        <Guide bot={bot} />
        {res && <div className="sticker pbox"><div className="lang">{Tx('Текшерүү', 'Проверка')}</div>
          <ul className="checks">{res.r.map((x, j) => <li key={j} className={x.ok ? 'ok' : 'no'}>{x.ok ? '✓' : '✗'} {x.s} — {CSS_NAMES[x.pr] || x.pr} ({x.pr}){!x.ok && Tx(`: керек ${x.va}, сеники ${x.vb || 'жок'}`, `: нужно ${x.va}, у тебя ${x.vb || 'нет'}`)}</li>)}</ul>
          {res.all && (res.uLen <= res.rLen * 1.15 ? <p className="okmsg">{Tx(`Кодуң кыска жана таза: ${res.uLen} белги (меники ${res.rLen}).`, `Код короткий и чистый: ${res.uLen} символов (у меня ${res.rLen}).`)}</p> : <><p className="warnmsg">{Tx(`Туура, бирок кодуң узун болуп кетти: ${res.uLen} белги, ал эми ${res.rLen} белги жетиштүү. Минтип кыскартсаң болмок:`, `Верно, но код получился длинным: ${res.uLen} символов, а хватило бы ${res.rLen}. Можно сократить так:`)}</p><pre className="code">{Lv.ref}</pre></>)}
          {res.tips.length > 0 && <><div className="lang">{Tx('Кодуңду жакшыртуу', 'Как улучшить код')}</div><ul className="tips">{res.tips.map((t, j) => <li key={j}>{t}</li>)}</ul></>}
        </div>}
      </div>
      <ResultModal data={modal} onClose={() => setModal(null)} />
    </div>
  );
}
export default function CssGame({ level }) {
  const p = useProgress();
  if (level != null) return <Level i={level} key={level} />;
  return <div className="mapwrap"><MapHead title={Tx("CSS оюну", "CSS-игра")} sub={Tx("250 уникалдуу деңгээл: үлгүдөгүдөй кылып стилде. Кыска жазсаң, көбүрөөк жылдыз аласың.", "250 уникальных уровней: стилизуй как в образце. Чем короче код, тем больше звёзд.")} stars={p.stars.cssg} onGo={i => go(`css/${i}`)} /><LevelGrid stars={p.stars.cssg} label={i => LBL[Math.floor(i / 25)]} onOpen={i => go(`css/${i}`)} /></div>;
}
