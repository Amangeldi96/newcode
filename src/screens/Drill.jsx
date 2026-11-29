import { useState } from 'react';
import { jsDrill, webDrill } from '../data/gens.js';
import { useProgress, useBot, Guide, CodeBlock, LevelGrid, MapHead } from '../components/ui.jsx';
import { sfx, confetti } from '../lib/sound.js';
import { go } from '../App.jsx';
import { dailyTask } from '../lib/game.js';
import { tr } from '../lib/i18n.js';
import { getLang } from '../lib/i18n.js';
const Tx = (ky, ru) => (getLang() === 'ru' ? ru : ky);

const D = {
  jsd: { get title() { return Tx('JavaScript машыгуу', 'Тренировка JavaScript'); }, get sub() { return Tx('250 суроо: бул код эмне чыгарат? Ар бир суроо уникалдуу жана улам татаалдайт.', '250 вопросов: что выведет этот код? Каждый вопрос уникален и всё сложнее.'); }, gen: jsDrill, label: i => (getLang() === 'ru' ? ['счёт', 'текст', 'условия', 'циклы', 'массивы', 'функции', 'объекты', 'микс'] : ['эсеп', 'текст', 'шарт', 'цикл', 'массив', 'функция', 'объект', 'аралаш'])[Math.min(7, Math.floor(i / 32))] },
  wd: { get title() { return Tx('HTML/CSS машыгуу', 'Тренировка HTML/CSS'); }, get sub() { return Tx('250 суроо: тегдер, селекторлор, касиеттер, кутуча, flex, grid.', '250 вопросов: теги, селекторы, свойства, блочная модель, flex, grid.'); }, gen: webDrill, label: i => (getLang() === 'ru' ? ['теги', 'селекторы', 'блоки', 'flex', 'цвета', 'каскад', 'grid', 'микс'] : ['тегдер', 'селектор', 'кутуча', 'flex', 'түс', 'каскад', 'grid', 'аралаш'])[Math.min(7, Math.floor(i / 32))] },
};
export function Question({ kind, i, review, onNext }) {
  const q = D[kind].gen(i), p = useProgress(), dl = dailyTask(), isDaily = !review && dl.kind === kind && dl.i === i;
  const [bot, say] = useBot(kind === 'jsd' ? Tx('Кодду жогорудан ылдый оку. Түшүнбөгөн белгиге бас: түшүндүрүп берем.', 'Читай код сверху вниз. Нажми на непонятный знак — объясню.') : Tx('Ойлонуп, бир жоопту танда.', 'Подумай и выбери один ответ.'));
  const [wrong, setWrong] = useState([]), [right, setRight] = useState(false);
  return (
    <div className="lview narrow">
      <div className="sticker dq">
        <div className="eyebrow">{isDaily && <span className="dtag">🎁 {tr('daily')} +25 XP</span>}{D[kind].title} · {i + 1}/250</div>
        <h2 dangerouslySetInnerHTML={{ __html: q.q }} />
        {q.c && (kind === 'jsd' ? <CodeBlock src={q.c} onExplain={(t, tok) => say(t, 'idle', tok)} /> : <pre className="code">{q.c}</pre>)}
        <div className="opts big">{q.o.map((o, k) => <button key={k} className={'opt' + (q.codeOpts ? ' code' : '') + (right && k === q.a ? ' right' : '') + (wrong.includes(k) ? ' wrong' : '')} disabled={right || wrong.includes(k)} onClick={() => {
          if (k === q.a) { setRight(true); sfx.coin(); const got = wrong.length === 0 ? 3 : wrong.length === 1 ? 2 : 1; p.give(kind, i, got); if (review) p.reviewed(kind, i, wrong.length === 0); if (isDaily) p.claimDaily(); if (got === 3) confetti(); say(got === 3 ? Tx('Мыкты! Биринчи аракетте!', 'Отлично! С первой попытки!') : Tx('Туура! Эми түшүндүң.', 'Верно! Теперь понятно.'), 'happy'); }
          else { if (!review && !wrong.length) p.addReview(kind, i); setWrong([...wrong, k]); sfx.err(); say(Tx('Эч нерсе эмес! Ар бир сапты ирети менен текшер.', 'Ничего страшного! Проверь каждую строку по порядку.'), 'sad'); }
        }}>{o}</button>)}</div>
        {(right || wrong.length > 0) && <p className="why">{right ? <><b>{Tx('Туура!', 'Верно!')}</b> {q.why}</> : Tx('Туура эмес. Кодду дагы бир жолу саптан сапка оку.', 'Неверно. Прочитай код ещё раз строка за строкой.')}</p>}
        <div className="lnav">{review ? (right && <button className="btn grape" onClick={onNext}>{tr('rv_next')}</button>) : <><button className="btn" onClick={() => go(`drill/${kind}`)}>{Tx('Бардык суроолор', 'Все вопросы')}</button>{right && <button className="btn grape" onClick={() => go(`drill/${kind}/${Math.min(249, i + 1)}`)}>{Tx('Кийинки →', 'Дальше →')}</button>}</>}</div>
      </div>
      <Guide bot={bot} />
    </div>
  );
}
export default function Drill({ kind, level }) {
  const p = useProgress();
  if (level != null) return <Question kind={kind} i={level} key={level} />;
  return <div className="mapwrap"><MapHead title={D[kind].title} sub={D[kind].sub} stars={p.stars[kind]} onGo={i => go(`drill/${kind}/${i}`)} /><LevelGrid stars={p.stars[kind]} label={D[kind].label} onOpen={i => go(`drill/${kind}/${i}`)} /></div>;
}
