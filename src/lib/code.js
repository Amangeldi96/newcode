import { getLang } from './i18n.js';
import { GLOSS_RU, TYPES_RU } from './codeRu.js';
const RU = () => getLang() === 'ru';
const tx = (ky, ru) => (RU() ? ru : ky);
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const escA = s => esc(s).replace(/"/g, '&quot;');
function hl(src) {
  const re = /('[^']*'|"[^"]*"|`[^`]*`)|\b(const|let|var|function|if|else|for|of|in|while|return|new|class|switch|case|break|continue|default|try|catch|throw|async|await|typeof|true|false|null|undefined)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\()|([{}()[\];])/g;
  let out = '', last = 0, m;
  while ((m = re.exec(src))) { out += esc(src.slice(last, m.index)); const cls = m[1] ? 's' : m[2] ? 'k' : m[3] ? 'n' : m[4] ? 'f' : 'p'; out += `<span class="t-${cls}">${esc(m[0])}</span>`; last = re.lastIndex; }
  return out + esc(src.slice(last));
}
function hlHtml(src) {
  // attributes first: the tag pass below adds ' class="tg"' which the attribute pass must not touch
  return esc(src).replace(/ ([a-z-]+)=("[^"]*")/g, ' <span class="at">$1</span>=<span class="av">$2</span>').replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="cm">$1</span>').replace(/(&lt;\/?)([a-z0-9]+)/g, '$1<span class="tg">$2</span>');
}
const TYPES = [
  { label: 'өзгөрмө', c: '#3db8ff', test: s => /^(const|let|Let) /.test(s) },
  { label: 'шарт', c: '#ff6fb5', test: s => /^(if|\} else)/.test(s) },
  { label: 'цикл', c: '#ff9a3d', test: s => /^(for|while)/.test(s) },
  { label: 'функция', c: '#9b7bff', test: s => /^(function|Function)|^\w+\([^)]*\);$|^\w+;$|requestAnimationFrame\(step/.test(s) },
  { label: 'окуя', c: '#22c993', test: s => /addEventListener/.test(s) },
  { label: 'консоль', c: '#b9b6d6', test: s => /^(console|Console)/.test(s) },
  { label: 'жабуу', c: '#59557f', test: s => /^\}/.test(s) },
  { label: 'аракет', c: '#ffc93c', test: () => true },
];
const typeOf = s => { const t = TYPES.find(x => x.test(s.trim())); return RU() ? { ...t, label: TYPES_RU[t.label] || t.label } : t; };
function fmtVal(v) {
  if (typeof v === 'string') return `<span class="v-s">'${esc(v)}'</span>`;
  if (typeof v === 'number') return `<span class="v-n">${v}</span>`;
  if (Array.isArray(v)) return '[' + v.map(fmtVal).join(', ') + ']';
  if (v && v.el) return `<span class="v-e">‹${esc(v.el)}›</span>`;
  if (v && v.fn) return `<span class="v-f">ƒ ${esc(v.fn)}</span>`;
  return esc(String(v));
}
/* ================= CODE EXPLAINER: every symbol and word of a lesson example gets a Kyrgyz explanation ================= */
const GLOSS = {
  ';': 'Үтүрлүү чекит — буйруктун аягы. Сүйлөмдүн аягындагы чекит сыяктуу: «бул буйрук бүттү» дейт.',
  '(': 'Ачылган кашаа. Функцияга бериле турган нерселер ушул кашаанын ичине жазылат: console.log( ... ). if, for, while\'да шарт да кашаада турат.',
  ')': 'Жабылган кашаа. Ар бир ачылган ( кашаанын жабылуучу ) жубу болушу керек.',
  '{': 'Фигуралуу кашаа ачылды: блоктун башы. Ичиндеги саптар бир топ болуп аткарылат (if, for, function ичинде). Объекттерде касиеттер да ушул кашаанын ичине жазылат.',
  '}': 'Фигуралуу кашаа жабылды: блок бүттү.',
  '[': 'Төрт бурчтуу кашаа: массив (тизме) түзөт [1, 2, 3], же номер боюнча бир элементти алат: arr[0].',
  ']': 'Төрт бурчтуу кашаа жабылды.',
  '.': 'Чекит «...нын ичиндеги» дегенди билдирет. Мисалы console.log — console деген куралдын ичиндеги log буйругу. user.name — user\'дин аты.',
  ',': 'Үтүр бир нече нерсени бири-биринен бөлөт: функциянын параметрлерин, массивдин элементтерин, объекттин касиеттерин.',
  '=': 'Бир барабар белгиси «сал» дегенди билдирет: оң жактагы маанини сол жактагы өзгөрмөгө салат. Бул салыштыруу ЭМЕС!',
  '===': 'Үч барабар — «так барабарбы?» деп сурайт. Жообу true (ооба) же false (жок). Түрүн да текшерет: 5 === \'5\' → false.',
  '!==': '«Барабар эмеспи?» деп сурайт. Барабар болбосо true берет.',
  '==': 'Эки барабар — жөнөкөй салыштыруу, түрлөрдү аралаштырат (5 == \'5\' → true). Андан көрө === колдон.',
  '!=': '«Барабар эмеспи?» (түрлөрдү аралаштыруучу эски түрү). Андан көрө !== колдон.',
  '>': '«Чоңбу?» деп сурайт: true же false.', '<': '«Кичинеби?» деп сурайт: true же false.',
  '>=': '«Чоң же барабарбы?»', '<=': '«Кичине же барабарбы?»',
  '+': 'Плюс. Сандарды кошот (2 + 3 = 5). Тексттерди бириктирет (\'Са\' + \'лам\' = \'Салам\').',
  '-': 'Минус: кемитүү.', '*': 'Жылдызча: көбөйтүү.', '/': 'Бөлүү.', '%': 'Пайыз белгиси бул жерде — бөлгөндөн кийинки калдык: 7 % 3 = 1.', '**': 'Даража: 2 ** 3 = 8.',
  '++': 'Бирге көбөйт: x++ дегени x = x + 1.', '--': 'Бирге азайт: x-- дегени x = x - 1.',
  '+=': 'Кошуп сакта: x += 5 дегени x = x + 5.', '-=': 'Кемитип сакта: x -= 5 дегени x = x - 5.', '*=': 'Көбөйтүп сакта: x *= 2 дегени x = x * 2.', '/=': 'Бөлүп сакта.',
  '&&': '«ЖАНА»: эки шарт тең чын болсо гана true.', '||': '«ЖЕ»: бир шарт эле чын болсо true.', '!': '«ЭМЕС»: true\'ну false\'ка, false\'ту true\'га айлантат.',
  '=>': 'Жебе — кыска функция: (a, b) => a + b «a менен b берилсе, a + b кайтар» дегенди билдирет.',
  '?': 'Суроо белгиси: «шарт ? А : Б» — шарт чын болсо А, болбосо Б.', ':': 'Кош чекит. Объектте «ачкыч: маани» деп бөлөт. «? :» ичинде «болбосо» дегенди билдирет. switch\'те case\'тен кийин келет.',
  '...': 'Үч чекит (spread) — массивдин же объекттин ичиндегилерин «жайып» коёт.',
  let: 'let — «өзгөрмө жаса». Атын жазып, ичине маани салабыз. Кийин маанисин өзгөртсө болот.',
  const: 'const — «туруктуу». Ичиндеги маанини кийин алмаштырууга болбойт.',
  var: 'var — өзгөрмө түзүүнүн эски жолу. Азыр анын ордуна let же const колдонулат.',
  function: 'function — «функция түз». Аты бар буйруктар тобу. Чакырганда гана иштейт.',
  return: 'return — «кайтар». Функциянын жыйынтыгын чакырган жерге берип, функцияны бүтүрөт.',
  if: 'if — «эгер». Кашаадагы шарт чын болсо гана {} ичиндегини аткарат.',
  else: 'else — «болбосо». if шарты жалган болгондо иштей турган бөлүк.',
  for: 'for — цикл. Ичиндеги кодду бир нече жолу кайталайт.',
  while: 'while — «...болгончо». Шарт чын болгон убакытка чейин кайталайт.',
  of: 'of — for...of ичинде: «массивдин ар бир элементи үчүн».', in: 'in — for...in ичинде объекттин (же массивдин) ачкычтарын/номерлерин берет.',
  new: 'new — «жаңы». Класстан (мисалы Date, Promise) жаңы объект жаратат.',
  class: 'class — объекттердин үлгүсү (чиймеси).', extends: 'extends — башка класстын мүмкүнчүлүктөрүн мурастайт.', constructor: 'constructor — жаңы объект жаралганда биринчи иштей турган метод.',
  this: 'this — «мен өзүм»: методдун ичинде объекттин өзүн билдирет.',
  switch: 'switch — бир маанини бир нече вариант менен салыштырат.', case: 'case — switch\'тин бир варианты.', default: 'default — эч бир case дал келбесе иштейт.',
  break: 'break — «токто»: циклди же switch\'ти ошол замат бүтүрөт.', continue: 'continue — «кийинкиге өт»: циклдин азыркы кадамын өткөрүп жиберет.',
  try: 'try — «аракет кыл»: ичиндеги код ката берсе, программа токтобой, catch\'ке өтөт.', catch: 'catch — «кармап ал»: try ичиндеги ката ушул жерге келет.', throw: 'throw — атайын ката чыгарат.',
  async: 'async — бул функциянын ичинде await колдонсо болот деп белгилейт.', await: 'await — «күт»: убакыт алган иш (мисалы серверден жооп) бүткөнчө күтөт.',
  typeof: 'typeof — маанинин түрүн айтат: number, string, boolean...',
  true: 'true — «чын» (ооба).', false: 'false — «жалган» (жок).', null: 'null — атайын «бош» маани.', undefined: 'undefined — «маани берилген эмес».',
  console: 'console — Консоль: программисттин атайын терезеси. Браузерде F12 баскычын басып ачылат. Сайттын колдонуучусу аны көрбөйт, ал программисттин эмне болуп жатканын текшерүүсү үчүн керек. Бул сабактарда ал кара «Консоль» кутучасында көрсөтүлөт.',
  log: 'log — «жаз». console.log(...) кашаадагыны Консолго жазып чыгарат.', error: 'error — Консолго кызыл ката катары жазат.', warn: 'warn — Консолго эскертүү катары жазат.',
  document: 'document — бүт веб-барак. Барактагы элементтерге ушул аркылуу кайрылабыз.',
  querySelector: 'querySelector — «тандап тап»: CSS тандагычы (#id, .класс, тег) боюнча биринчи элементти табат.', querySelectorAll: 'querySelectorAll — тандагычка туура келген БАРДЫК элементтерди табат.',
  textContent: 'textContent — элементтин ичиндеги текст. Ага маани берсек, текст алмашат.', innerHTML: 'innerHTML — элементтин ичиндеги HTML код. Тегдерди да түшүнөт.',
  style: 'style — элементтин көрүнүшү (CSS). style.color, style.width ж.б.', classList: 'classList — элементтин класстарынын тизмеси. add/remove/toggle менен башкарылат.',
  add: 'add — кошуу.', remove: 'remove — өчүрүү, алып салуу.', toggle: 'toggle — бар болсо алат, жок болсо кошот (которгуч).', contains: 'contains — «камтыйбы?»: true же false.',
  createElement: 'createElement — жаңы HTML элемент жаратат (баракка өзүнчө кошулбайт).', append: 'append — элементти башка элементтин ичине, аягына кошот.',
  addEventListener: 'addEventListener — «угуучу кош»: окуя (басуу, клавиша) болгондо функцияны аткарат.', value: 'value — киргизүү талаасына жазылган текст.', key: 'key — басылган клавишанын аты.',
  length: 'length — узундук: тексттеги тамгалардын же массивдеги элементтердин саны.',
  push: 'push — массивдин аягына кошот.', pop: 'pop — массивдин акыркы элементин алып салат.', shift: 'shift — массивдин биринчи элементин алып салат.', unshift: 'unshift — массивдин башына кошот.', splice: 'splice — массивдин ортосунан элементтерди өчүрөт же кошот.',
  indexOf: 'indexOf — элементтин номерин табат (жок болсо -1).', includes: 'includes — «ичинде барбы?»: true же false.', find: 'find — шартка туура келген биринчи элементти табат.',
  forEach: 'forEach — массивдин ар бир элементи үчүн функцияны аткарат.', map: 'map — ар бир элементти өзгөртүп, жаңы массив кайтарат.', filter: 'filter — шартка туура келгендерин гана калтырат.',
  sort: 'sort — иреттейт.', reduce: 'reduce — бардык элементтерди бир мааниге чогултат (мисалы сумма).', join: 'join — массивди бир текстке бириктирет.', split: 'split — текстти бөлүп, массив кылат.', reverse: 'reverse — иретин тескери кылат.',
  slice: 'slice — бир бөлүгүн кесип алат.', replace: 'replace — алмаштырат.', trim: 'trim — четтеги боштуктарды алат.', toUpperCase: 'toUpperCase — БАШ ТАМГАГА айлантат.', toLowerCase: 'toLowerCase — кичине тамгага айлантат.',
  Math: 'Math — математика куралдарынын кутусу.', random: 'random — 0 менен 1дин ортосундагы кокус сан.', floor: 'floor — ылдый тегеректейт (4.9 → 4).', round: 'round — жакынына тегеректейт.', ceil: 'ceil — өйдө тегеректейт.', max: 'max — эң чоңу.', min: 'min — эң кичинеси.', abs: 'abs — модуль: терс белгисин алып салат.',
  setTimeout: 'setTimeout — бир аздан кийин (миллисекунд) бир жолу аткарат.', setInterval: 'setInterval — ар бир N миллисекунд сайын кайталайт.', clearInterval: 'clearInterval — setInterval\'ды токтотот.',
  JSON: 'JSON — маалыматты текст түрүндө сактоо форматы.', stringify: 'stringify — объектти текстке айлантат.', parse: 'parse — текстти кайра объектке айлантат.',
  localStorage: 'localStorage — браузердин эс тутуму: барак жабылса да маалымат сакталат.', setItem: 'setItem — сактайт.', getItem: 'getItem — окуйт.', removeItem: 'removeItem — өчүрөт.',
  Date: 'Date — дата жана убакыт.', getFullYear: 'getFullYear — жылды берет.', getMonth: 'getMonth — айды берет (0 = январь!).', getDate: 'getDate — айдын күнүн берет.',
  Number: 'Number — текстти санга айлантат.', Object: 'Object — объекттер менен иштөөчү куралдар.', keys: 'keys — объекттин бардык ачкычтарынын массиви.', values: 'values — объекттин бардык маанилеринин массиви.',
  Promise: 'Promise — «убада»: кийин аткарыла турган иштин жыйынтыгы.', resolve: 'resolve — убаданы аткарат, жыйынтыкты берет.', Error: 'Error — ката объекти.', message: 'message — катанын тексти.',
  backgroundColor: 'backgroundColor — фондун түсү (CSS\'те background-color).', width: 'width — туурасы.', height: 'height — бийиктиги.', borderRadius: 'borderRadius — бурчтардын тегеректиги.', fontSize: 'fontSize — тамганын өлчөмү.', color: 'color — тексттин түсү.',
};
const G = t => (RU() && GLOSS_RU[t]) || GLOSS[t];
const KW_SET = new Set(['let', 'const', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'of', 'in', 'new', 'class', 'extends', 'this', 'switch', 'case', 'default', 'break', 'continue', 'try', 'catch', 'throw', 'async', 'await', 'typeof', 'true', 'false', 'null', 'undefined']);
function tokenize(src) {
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|(\d+(?:\.\d+)?)|([A-Za-z_$Ѐ-ӿ][\w$Ѐ-ӿ]*)|(\.\.\.|===|!==|=>|\*\*|\+\+|--|\+=|-=|\*=|\/=|&&|\|\||==|!=|>=|<=|[-+*/%=<>!?:.,;(){}[\]])|(\s+)|([\s\S])/g;
  const out = []; let m;
  while ((m = re.exec(src))) {
    const type = m[1] ? 'cm' : m[2] ? 'str' : m[3] ? 'num' : m[4] ? (KW_SET.has(m[4]) ? 'kw' : 'id') : m[5] ? 'op' : m[6] ? 'ws' : 'x';
    out.push({ t: m[0], type });
  }
  return out;
}
function declaredNames(toks) {
  const names = new Map(), sig = toks.filter(t => t.type !== 'ws' && t.type !== 'cm');
  for (let i = 0; i < sig.length; i++) {
    const a = sig[i], b = sig[i + 1];
    if (['let', 'const', 'var'].includes(a.t) && b && b.type === 'id') names.set(b.t, 'var');
    if (a.t === 'function' && b && b.type === 'id') names.set(b.t, 'fn');
    if (a.t === 'class' && b && b.type === 'id') names.set(b.t, 'class');
    if (a.t === 'catch' && sig[i + 2]) names.set(sig[i + 2].t, 'param');
    if (a.t === '=>' ) { // params before arrow: x => or (a, b) =>
      let j = i - 1;
      if (sig[j] && sig[j].type === 'id') names.set(sig[j].t, 'param');
      else if (sig[j] && sig[j].t === ')') { j--; while (j >= 0 && sig[j].t !== '(') { if (sig[j].type === 'id') names.set(sig[j].t, 'param'); j--; } }
    }
    if ((['let', 'const'].includes(a.t)) && b && (b.t === '{' || b.t === '[')) { let j = i + 2; while (sig[j] && sig[j].t !== '}' && sig[j].t !== ']') { if (sig[j].type === 'id') names.set(sig[j].t, 'var'); j++; } }
  }
  // function parameters: function f(a, b) and methods name(a) {
  for (let i = 0; i < sig.length; i++) {
    if (sig[i].t === '(' && sig[i - 1] && sig[i - 1].type === 'id' && (sig[i - 2]?.t === 'function' || sig[i - 2]?.t === '{' || sig[i - 2]?.t === '}' || sig[i - 2]?.t === ',' || sig[i - 2]?.t === 'constructor' || sig[i - 1].t === 'constructor')) {
      let j = i + 1, depth = 1, ids = [];
      while (sig[j] && depth) { if (sig[j].t === '(') depth++; else if (sig[j].t === ')') depth--; else if (depth === 1 && sig[j].type === 'id' && sig[j + 1] && (sig[j + 1].t === ',' || sig[j + 1].t === ')' || sig[j + 1].t === '=')) ids.push(sig[j].t); j++; }
      if (sig[j] && sig[j].t === '{') ids.forEach(n => names.set(n, 'param'));
    }
  }
  return names;
}
function explainTok(tok, prev, next, names) {
  const t = tok.t;
  if (tok.type === 'cm') return tx('Комментарий: // же /* */ менен башталган жазууну компьютер окубайт, ал адамдар үчүн түшүндүрмө.', 'Комментарий: компьютер не читает текст после // или внутри /* */, это пояснение для людей.');
  if (tok.type === 'str') {
    const q = t[0], inner = t.slice(1, -1);
    const sh = inner.length > 40 ? inner.slice(0, 40) + '…' : inner;
    if (q === '`') return tx(`Шаблон-текст: тескери тырмакча \` менен жазылат. Ичиндеги \${...} жерине маани же эсептин жыйынтыгы коюлат.`, `Шаблонная строка: пишется в обратных кавычках \`. На место \${...} подставляется значение или результат вычисления.`);
    return tx(`Текст (string): тырмакча ${q} ${q} JavaScript'ке «бул буйрук эмес, жөн текст» дейт. Ичиндеги «${sh}» ошол бойдон калат, эсептелбейт.`, `Текст (string): кавычки ${q} ${q} говорят JavaScript «это не команда, а просто текст». «${sh}» внутри остаётся как есть и не вычисляется.`);
  }
  if (tok.type === 'num') return tx(`Сан (number): ${t}. Тырмакчасыз жазылгандыктан JavaScript аны сан катары эсептей алат.`, `Число (number): ${t}. Оно без кавычек, поэтому JavaScript может считать его как число.`);
  if (tok.type === 'kw' || tok.type === 'op') return G(t) || null;
  if (tok.type === 'id') {
    const afterDot = prev && prev.t === '.', call = next && next.t === '(';
    if (!afterDot && names.has(t)) {
      const k = names.get(t);
      if (k === 'fn') return prev && prev.t === 'function' ? tx(`${t} — жаңы функцияга коюлган ат. Атты өзүң ойлоп табасың. Кийин ушул ат менен чакырасың: ${t}()`, `${t} — имя новой функции. Имя придумываешь сам. Потом вызываешь её по этому имени: ${t}()`) : tx(`${t} — мурун түзүлгөн функциянын аты.${call ? ' Кашаа () менен жазылганда функция чакырылат, башкача айтканда иштетилет.' : ' Кашаасыз жазылса, функция чакырылбайт.'}`, `${t} — имя ранее созданной функции.${call ? ' Со скобками () функция вызывается, то есть запускается.' : ' Без скобок функция не вызывается.'}`);
      if (k === 'class') return tx(`${t} — түзүлгөн класстын аты.`, `${t} — имя созданного класса.`);
      if (k === 'param') return tx(`${t} — параметр: функцияга берилген маани ушул ат менен келет.`, `${t} — параметр: значение, переданное функции, приходит под этим именем.`);
      return tx(`${t} — өзгөрмөнүн аты (кутучанын аты). Атты өзүң ойлоп табасың. Ушул ат аркылуу ичиндеги маанини алабыз.`, `${t} — имя переменной (имя коробки). Имя придумываешь сам. По нему берём значение внутри.`);
    }
    if (G(t)) return G(t);
    if (afterDot) return tx(`${t} — алдындагы нерсенин касиети же методу (чекиттен кийин жазылат).${call ? ' Кашаа () менен — метод чакырылып жатат.' : ''}`, `${t} — свойство или метод того, что перед ним (пишется после точки).${call ? ' Со скобками () — метод вызывается.' : ''}`);
    if (call) return tx(`${t}() — функцияны чакыруу.`, `${t}() — вызов функции.`);
    return tx(`${t} — аталыш (өзгөрмө же касиет).`, `${t} — имя (переменной или свойства).`);
  }
  return null;
}
function explainAt(src, i) {
  const toks = tokenize(src), names = declaredNames(toks);
  const sig = (j, d) => { j += d; while (toks[j] && toks[j].type === 'ws') j += d; return toks[j]; };
  return explainTok(toks[i], sig(i, -1), sig(i, 1), names);
}

function lineMeaning(line) {
  const L = line.trim().replace(/;$/, ''), ru = RU();
  let m;
  if (!L || L === '}' || L === '{') return null;
  if ((m = L.match(/^(let|const|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(.+)$/))) return ru ? `Создаётся новая коробка (переменная) ${m[2]}, и в неё кладётся ${m[3]}.${m[1] === 'const' ? ' Это const, поэтому потом заменить нельзя.' : ''}` : `${m[2]} деген жаңы кутуча (өзгөрмө) түзүлүп, ичине ${m[3]} салынат.${m[1] === 'const' ? ' const болгондуктан кийин алмаштырууга болбойт.' : ''}`;
  if ((m = L.match(/^(let|const|var)\s+([A-Za-z_$][\w$]*)$/))) return ru ? `Создаётся коробка ${m[2]}, но в неё ничего не кладут (undefined).` : `${m[2]} деген кутуча түзүлөт, бирок ичине эч нерсе салынбайт (undefined).`;
  if ((m = L.match(/^([A-Za-z_$][\w$.]*)\s*=\s*\1\s*([-+*/%])\s*(.+)$/))) {
    const ex = m[2] === '+' ? '10 + ' + m[3] : '10 ' + m[2] + ' ' + m[3];
    return ru ? `${m[1]} = ${m[1]} ${m[2]} ${m[3]}: сначала считается правая часть. Берётся ТЕКУЩЕЕ значение ${m[1]}, и к нему ${({ '+': 'прибавляется', '-': 'из него вычитается', '*': 'оно умножается на', '/': 'оно делится на', '%': 'берётся остаток от деления на' })[m[2]]} ${m[3]}. Результат снова кладётся в ${m[1]}, старое значение стирается. Например, если ${m[1]} было 10, считается ${ex}, и ${m[1]} заменяется результатом.`
      : `${m[1]} = ${m[1]} ${m[2]} ${m[3]}: оң жак адегенде эсептелет. ${m[1]}'дин АЗЫРКЫ маанисин алып, ага ${m[3]} ${({ '+': 'кошот', '-': 'кемитет', '*': 'көбөйтөт', '/': 'бөлөт', '%': 'бөлүп калдыгын алат' })[m[2]]}. Жыйынтык кайра ${m[1]}'ге салынат, эски маани өчөт. Мисалы ${m[1]} 10 болсо, ${ex} эсептелип, ${m[1]} ошол жыйынтыкка алмашат.`;
  }
  if ((m = L.match(/^([A-Za-z_$][\w$.]*)\s*([-+*/])=\s*(.+)$/))) return ru ? `${m[1]} ${m[2]}= ${m[3]} — короткая запись ${m[1]} = ${m[1]} ${m[2]} ${m[3]}.` : `${m[1]} ${m[2]}= ${m[3]} — бул ${m[1]} = ${m[1]} ${m[2]} ${m[3]} дегендин кыскасы.`;
  if ((m = L.match(/^([A-Za-z_$][\w$.]*)(\+\+|--)$/))) return ru ? `Значение ${m[1]} ${m[2] === '++' ? 'увеличивается' : 'уменьшается'} на 1.` : `${m[1]}'дин мааниси бирге ${m[2] === '++' ? 'көбөйөт' : 'азаят'}.`;
  if ((m = L.match(/^([A-Za-z_$][\w$.\[\]'"]*)\s*=\s*(.+)$/)) && !/[=!<>]$/.test(m[1])) return ru ? `В ${m[1]} кладётся новое значение: ${m[2]}. Старое стирается, вместо него записывается это.` : `${m[1]}'ге жаңы маани салынат: ${m[2]}. Мурунку маани өчүп, ордуна ушул жазылат.`;
  if ((m = L.match(/^console\.log\((.*)\)$/))) return ru ? `Выводит в Консоль значение ${m[1] || 'того, что в скобках'}. Если написана переменная, выводится не имя, а значение внутри.` : `Кашаадагы ${m[1] || 'нерсенин'} маанисин Консолго жазып чыгарат. Өзгөрмө жазылса, анын аты эмес, ичиндеги мааниси чыгат.`;
  if (/^if\s*\(/.test(L)) return tx('Кашаадагы шартты текшерет. Чын болсо гана {} ичиндеги саптар иштейт.', 'Проверяет условие в скобках. Строки в {} работают, только если оно верно.');
  if (/^\}?\s*else if/.test(L)) return tx('Мурунку шарт жалган болсо, бул шартты текшерет.', 'Если предыдущее условие ложно, проверяет это.');
  if (/^\}?\s*else/.test(L)) return tx('Жогорудагы шарт жалган болсо, ушул бөлүк иштейт.', 'Если условие выше ложно, работает эта часть.');
  if (/^for\s*\(/.test(L)) return tx('Цикл башталат: {} ичиндеги саптар бир нече жолу кайталанат.', 'Начинается цикл: строки в {} повторяются несколько раз.');
  if (/^while\s*\(/.test(L)) return tx('Шарт чын болгончо {} ичиндеги саптарды кайталайт.', 'Повторяет строки в {}, пока условие верно.');
  if ((m = L.match(/^function\s+([A-Za-z_$][\w$]*)/))) return ru ? `Создаётся функция ${m[1]}. Строки внутри сейчас не работают — только когда вызовут ${m[1]}().` : `${m[1]} деген функция түзүлөт. Ичиндеги саптар азыр иштебейт, ${m[1]}() деп чакырганда гана иштейт.`;
  if ((m = L.match(/^return\s+(.+)$/))) return ru ? `Возвращает значение ${m[1]} туда, где вызвали функцию.` : `${m[1]} маанисин функцияны чакырган жерге кайтарат.`;
  if ((m = L.match(/^([A-Za-z_$][\w$]*)\((.*)\)$/))) return ru ? `Вызывает (запускает) функцию ${m[1]}${m[2] ? ', ей передаётся ' + m[2] : ''}.` : `${m[1]} функциясын чакырат (иштетет)${m[2] ? ', ага ' + m[2] + ' берилет' : ''}.`;
  return null;
}

export { hl, hlHtml, TYPES, typeOf, fmtVal, GLOSS, tokenize, declaredNames, explainTok, explainAt, lineMeaning };

/* breakdown as data: [{ line, meaning, state, items: [{ tok, text }] }] */
export function breakdown(src, steps) {
  const toks = tokenize(src), names = declaredNames(toks), seen = new Set();
  const lines = [[]]; toks.forEach((k, i) => { if (k.type === 'ws' && k.t.includes('\n')) lines.push([]); else lines[lines.length - 1].push(i); });
  const sig = (j, d) => { j += d; while (toks[j] && toks[j].type === 'ws') j += d; return toks[j]; };
  const srcLines = src.split('\n'), out = [];
  lines.forEach((idx, li) => {
    if (!srcLines[li] || !srcLines[li].trim()) return;
    const items = [];
    idx.forEach(i => {
      const k = toks[i]; if (k.type === 'ws') return;
      const key = k.type === 'str' ? 'str:' + k.t : k.type === 'num' ? 'num' : k.t;
      if (seen.has(key)) return;
      const ex = explainTok(k, sig(i, -1), sig(i, 1), names); if (!ex) return;
      seen.add(key); items.push({ tok: k.t.length > 30 ? k.t.slice(0, 30) + '…' : k.t, text: ex });
    });
    const st = steps && steps.find(x => x.l === li), prevSt = steps && [...steps].reverse().find(x => x.l < li && x.v);
    let meaning = lineMeaning(srcLines[li]);
    const am = srcLines[li].trim().match(/^([A-Za-z_$][\w$]*)\s*(=|\+=|-=|\*=|\/=|\+\+|--)/);
    if (am && st && st.v && st.v[am[1]] != null && prevSt && prevSt.v && prevSt.v[am[1]] != null) meaning = (meaning ? meaning + ' ' : '') + tx(`Бул сапка чейин ${am[1]} = ${prevSt.v[am[1]]} болчу, эми ${am[1]} = ${st.v[am[1]]}.`, `До этой строки было ${am[1]} = ${prevSt.v[am[1]]}, теперь ${am[1]} = ${st.v[am[1]]}.`);
    const changed = st && st.v && (!prevSt || JSON.stringify(st.v) !== JSON.stringify(prevSt.v));
    out.push({ line: srcLines[li], meaning, state: changed ? st.v : null, items });
  });
  return out;
}
