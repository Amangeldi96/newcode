/* explain JavaScript error messages in plain Kyrgyz / Russian */
import { getLang } from './i18n.js';

function lev(a, b) { const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; }
const KNOWN = ['console', 'document', 'Math', 'JSON', 'Array', 'Object', 'String', 'Number', 'parseInt', 'parseFloat', 'setTimeout', 'alert', 'length', 'push', 'log', 'querySelector', 'textContent', 'innerHTML', 'addEventListener', 'forEach', 'map', 'filter', 'toUpperCase', 'toLowerCase', 'includes', 'getElementById', 'function', 'return', 'const', 'let'];
function similar(name, code) {
  const pool = new Set(KNOWN); for (const m of (code || '').matchAll(/\b[A-Za-z_$][\w$]*\b/g)) pool.add(m[0]);
  let best = null, bd = 3; for (const w of pool) { if (w === name) continue; const d = lev(name.toLowerCase(), w.toLowerCase()); if (d < bd || (d === bd && best && w.length > best.length)) { bd = d; best = w; } }
  return best;
}
const T = {
  ky: {
    notDef: (n, s) => `«${n}» деген нерсе жок (түзүлгөн эмес).` + (s ? ` Балким «${s}» дегиң келгендир?` : ' Атын туура жаздыңбы? Адегенде let же const менен түз.'),
    notFn: n => `«${n}» функция эмес, ошондуктан аны () менен чакырууга болбойт. Атын текшер же () ну алып сал.`,
    readUndef: n => `Бош (undefined же null) нерседен «${n}» касиетин окууга аракет кылдың. Мисалы, querySelector элементти таппай калса ушундай болот.`,
    constAssign: () => 'const менен түзүлгөн өзгөрмөнү кайра өзгөртүүгө болбойт. Өзгөрүшү керек болсо, let колдон.',
    unexpEnd: () => 'Код толук бүтпөй калды: кайсы бир { же ( жабылган жок. Ар бир ачылган кашаанын жубу барбы?',
    unexpTok: tk => `Күтүлбөгөн белги${tk ? ` «${tk}»` : ''}. Көбүнчө кашаа, үтүр же тырмакча унутулганда чыгат.`,
    missParen: () => 'Кашаа ) жетишпейт. Ар бир ( үчүн бир ) болушу керек.',
    invalidTok: () => 'Түшүнүксүз белги бар. Тырмакча (\' же ") жабылдыбы? Кыргызча/орусча тамга код ичинде калып калган жокпу?',
    notIter: n => `«${n}» аралап өтүүгө боло турган нерсе эмес (массив эмес). for...of массив же текст менен гана иштейт.`,
    stack: () => 'Функция өзүн өзү токтоосуз чакырып жатат (чексиз рекурсия). Токтой турган шарт кош.',
    already: n => `«${n}» мурун эле түзүлгөн. Бир атты эки жолу let/const менен түзүүгө болбойт.`,
    init: n => `«${n}» түзүлө электе колдонулуп жатат. Аны колдонгон саптан ЖОГОРУ түз.`,
    general: () => 'Ката чыкты. Кызыл саптагы сап номерин карап, ошол сапты текшер.',
    title: 'Бит түшүндүрөт:',
  },
  ru: {
    notDef: (n, s) => `«${n}» не существует (не создано).` + (s ? ` Может быть, ты имел в виду «${s}»?` : ' Проверь имя или сначала создай через let или const.'),
    notFn: n => `«${n}» — не функция, её нельзя вызывать через (). Проверь имя или убери ().`,
    readUndef: n => `Попытка прочитать свойство «${n}» у пустого значения (undefined или null). Например, querySelector не нашёл элемент.`,
    constAssign: () => 'Переменную, созданную через const, нельзя изменить. Если нужно менять — используй let.',
    unexpEnd: () => 'Код оборвался: какая-то { или ( не закрыта. У каждой открытой скобки есть пара?',
    unexpTok: tk => `Неожиданный символ${tk ? ` «${tk}»` : ''}. Обычно забыта скобка, запятая или кавычка.`,
    missParen: () => 'Не хватает скобки ). На каждую ( должна быть ).',
    invalidTok: () => 'Непонятный символ. Закрыта ли кавычка (\' или ")? Не осталась ли кириллица в коде?',
    notIter: n => `«${n}» нельзя перебрать (это не массив). for...of работает с массивом или строкой.`,
    stack: () => 'Функция бесконечно вызывает саму себя (бесконечная рекурсия). Добавь условие остановки.',
    already: n => `«${n}» уже объявлено. Нельзя дважды создавать одно имя через let/const.`,
    init: n => `«${n}» используется до создания. Объяви его ВЫШЕ строки, где используешь.`,
    general: () => 'Произошла ошибка. Посмотри номер строки в красной строке и проверь её.',
    title: 'Бит объясняет:',
  },
};
export function explainError(msg, code, lang = getLang()) {
  const t = T[lang] || T.ky; let m;
  if ((m = msg.match(/(\S+) is not defined/))) return t.notDef(m[1], similar(m[1], code));
  if ((m = msg.match(/([\w$.\[\]()]+) is not a function/))) return t.notFn(m[1]);
  if ((m = msg.match(/Cannot read propert(?:y|ies) of (?:undefined|null)(?: \(reading '([^']+)'\))?/))) return t.readUndef(m[1] || '?');
  if ((m = msg.match(/Cannot set propert(?:y|ies) of (?:undefined|null)(?: \(setting '([^']+)'\))?/))) return t.readUndef(m[1] || '?');
  if (/Assignment to constant variable/.test(msg)) return t.constAssign();
  if (/Unexpected end of input/.test(msg)) return t.unexpEnd();
  if (/missing \) after argument list/.test(msg)) return t.missParen();
  if ((m = msg.match(/Unexpected token '?([^'\s]*)'?/))) return t.unexpTok(m[1]);
  if (/Invalid or unexpected token|Unexpected identifier/.test(msg)) return t.invalidTok();
  if ((m = msg.match(/(\S+) is not iterable/))) return t.notIter(m[1]);
  if (/Maximum call stack/.test(msg)) return t.stack();
  if ((m = msg.match(/Identifier '([^']+)' has already been declared/))) return t.already(m[1]);
  if ((m = msg.match(/Cannot access '([^']+)' before initialization/))) return t.init(m[1]);
  return t.general();
}
export const errTitle = () => (T[getLang()] || T.ky).title;
