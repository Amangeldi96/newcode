/* Duolingo-style learning path: tracks → units → topic nodes → 4 tasks per node → steps.
   Every topic has an item generator (seeded, so tasks differ) plus pairs and quiz questions.
   Step types: demo (Bit does it and explains), fill, build (tokens), order (lines), mcq, match, write. */
import { rng } from '../lib/rng.js';
import REFLIST from './refList.js';
import { refDesc } from './refKy.js';

const P = (r, a) => r.pick(a);
const TEXTS = ['Менин сайтым', 'Салам, дүйнө', 'Кыргызстан', 'Ысык-Көл', 'IT Code', 'Жаңылыктар', 'Менин хоббим', 'Ала-Тоо'];
const SENT = ['Мен Бишкекте жашайм.', 'Бүгүн аба ырайы жакшы.', 'Мен программалоону үйрөнүп жатам.', 'Ысык-Көл абдан кооз.', 'Китеп окуганды жакшы көрөм.', 'Эртең жекшемби.'];
const FRUITS = ['алма', 'өрүк', 'шабдалы', 'жүзүм', 'алмурут', 'кулпунай', 'дарбыз'];
const NAMES = ['Айбек', 'Айпери', 'Нурлан', 'Бермет', 'Тимур', 'Асел', 'Эрлан', 'Жылдыз'];
const CITIES = ['Бишкек', 'Ош', 'Каракол', 'Нарын', 'Талас', 'Баткен', 'Жалал-Абад'];
const COLORS = [['red', 'кызыл'], ['blue', 'көк'], ['green', 'жашыл'], ['orange', 'кызгылт сары'], ['purple', 'кызгылт көк'], ['teal', 'көгүш-жашыл'], ['crimson', 'кочкул кызыл']];
const BG = [['yellow', 'сары'], ['pink', 'кызгылтым'], ['lightblue', 'ачык көк'], ['lightgreen', 'ачык жашыл'], ['gold', 'алтын']];

/* ------------------------------ HTML / CSS ------------------------------ */
const H = [
  { id: 'h-head', ic: '🔠', ky: 'Аталыштар', ru: 'Заголовки', kind: 'html',
    item: r => { const t = P(r, TEXTS), n = r.int(1, 3); return { code: `<h${n}>${t}</h${n}>`, task: `«${t}» деген ${n === 1 ? 'эң чоң' : n + '-деңгээлдеги'} аталышты жаз (<h${n}>).`, explain: `<h${n}> — ${n === 1 ? 'эң чоң аталыш' : n + '-деңгээлдеги аталыш'}. Тег <h${n}> менен ачылат, </h${n}> менен жабылат. Жабуучу тегде / белгиси бар. Ортосундагы текст экранда чоң жана жоон болуп чыгат.`, alts: ['<p>', '</p>', '<h1', 'h1>', '<a>', '</h>'] }; },
    pairs: [['<h1>', 'эң чоң аталыш'], ['<h2>', 'экинчи аталыш'], ['</h1>', 'жабуучу тег'], ['<h6>', 'эң кичине аталыш'], ['/', 'тегди жабат']],
    quiz: [{ q: 'Кайсы тег эң чоң аталыш?', a: '<h1>', o: ['<h6>', '<p>', '<big>'] }, { q: 'Жабуучу тег кандай жазылат?', a: '</h1>', o: ['<h1/>', '<\\h1>', '(h1)'] }, { q: 'HTMLде канча деңгээлдеги аталыш бар?', a: '6', o: ['3', '10', '1'] }] },
  { id: 'h-p', ic: '📝', ky: 'Абзац', ru: 'Абзац', kind: 'html',
    item: r => { const s = P(r, SENT); return r() < .7 ? { code: `<p>${s}</p>`, task: `«${s}» деген абзац жаз.`, explain: '<p> — абзац (paragraph). Кадимки текст ушул тегге жазылат. Ар бир <p> жаңы саптан башталат, алдында жана артында аралык болот.', alts: ['<h1>', '</h1>', '<br>', '<pp>', '</b>'] } : { code: `<h2>${P(r, TEXTS)}</h2>\n<p>${s}</p>`, task: 'Үлгүдөгүдөй аталыш жана анын астына абзац жаз.', explain: 'Адегенде аталыш <h2>, анан абзац <p>. Барак жогорудан ылдый, жазылган иретинде көрсөтүлөт.', alts: ['<h1>', '<br>', '</h3>', '<a>'] }; },
    pairs: [['<p>', 'абзац'], ['<br>', 'жаңы сап'], ['<hr>', 'туурасынан сызык'], ['</p>', 'абзацтын аягы']],
    quiz: [{ q: 'Кадимки текст кайсы тегге жазылат?', a: '<p>', o: ['<h1>', '<text>', '<t>'] }, { q: '<br> эмне кылат?', a: 'Жаңы сапка өткөрөт', o: ['Текстти жоон кылат', 'Сүрөт коёт', 'Шилтеме жасайт'] }] },
  { id: 'h-fmt', ic: '✍️', ky: 'Жоон жана кыйшык', ru: 'Жирный и курсив', kind: 'html',
    item: r => { const w = P(r, ['маанилүү', 'жаңы', 'тез', 'кооз', 'акыркы']), tg = P(r, ['strong', 'em', 'b', 'i']), nm = { strong: 'жоон (маанилүү)', em: 'кыйшык (басым)', b: 'жоон', i: 'кыйшык' }[tg]; return { code: `<p>Бул <${tg}>${w}</${tg}> сөз.</p>`, task: `Абзац жаз: «Бул ${w} сөз.», «${w}» деген сөз ${nm} болсун (<${tg}>).`, explain: `<${tg}> — ${nm} текст. Ал абзацтын ИЧИНДЕ, бир эле сөздүн айланасында турат. Тегдер бири-биринин ичине жайгашат: адегенде ичкиси жабылат.`, alts: ['<p>', '<h1>', '</p>', '<u>', '<bold>'] }; },
    pairs: [['<strong>', 'маанилүү (жоон)'], ['<em>', 'басым (кыйшык)'], ['<u>', 'асты сызылган'], ['<mark>', 'белгиленген']],
    quiz: [{ q: 'Текстти жоон кылуучу тег?', a: '<strong>', o: ['<em>', '<big>', '<p>'] }, { q: 'Туура жазылышы кайсы?', a: '<p><b>Салам</b></p>', o: ['<p><b>Салам</p></b>', '<b><p>Салам</b></p>', '<p>Салам</b>'] }] },
  { id: 'h-list', ic: '📋', ky: 'Тизмелер', ru: 'Списки', kind: 'html',
    item: r => { const n = r.int(2, 3), it = r.shuffle(FRUITS.slice()).slice(0, n), tg = r() < .6 ? 'ul' : 'ol'; return { code: `<${tg}>\n${it.map(x => `  <li>${x}</li>`).join('\n')}\n</${tg}>`, task: `${tg === 'ul' ? 'Чекиттүү' : 'Номерленген'} тизме жаз: ${it.join(', ')}.`, explain: `<${tg}> — ${tg === 'ul' ? 'чекиттүү (unordered)' : 'номерленген (ordered)'} тизме. Ар бир пункт <li> ичинде. <li> тегдери <${tg}> тегинин ИЧИНДЕ турат.`, alts: ['<ol>', '<ul>', '<lu>', '<item>', '<p>'] }; },
    pairs: [['<ul>', 'чекиттүү тизме'], ['<ol>', 'номерленген тизме'], ['<li>', 'тизменин пункту'], ['</ul>', 'тизменин аягы']],
    quiz: [{ q: 'Номерленген тизме кайсы тег?', a: '<ol>', o: ['<ul>', '<li>', '<nl>'] }, { q: '<li> кайда турат?', a: '<ul> же <ol> ичинде', o: ['<p> ичинде', 'Эң сыртта', '<h1> ичинде'] }] },
  { id: 'h-a', ic: '🔗', ky: 'Шилтемелер', ru: 'Ссылки', kind: 'html',
    item: r => { const [u, t] = P(r, [['https://kg.wikipedia.org', 'Википедия'], ['https://google.com', 'Google'], ['https://youtube.com', 'YouTube'], ['about.html', 'Мен жөнүндө'], ['contacts.html', 'Байланыш']]); return { code: `<a href="${u}">${t}</a>`, task: `«${t}» деген шилтеме жаз, ал ${u} дарегине алып барсын.`, explain: '<a> — шилтеме (anchor). href атрибуту кайда барарын айтат: href="дарек". Тырмакча ичиндеги дарек, ал эми тегдин ортосундагы текст — басыла турган сөз.', alts: ['src=', '<link>', 'url=', '<p>', 'href:'] }; },
    pairs: [['<a>', 'шилтеме'], ['href', 'шилтеменин дареги'], ['target="_blank"', 'жаңы өтмөктө ачат'], ['=""', 'атрибуттун мааниси']],
    quiz: [{ q: 'Шилтеменин дареги кайсы атрибутта?', a: 'href', o: ['src', 'link', 'url'] }, { q: 'Шилтемени жаңы өтмөктө ачуу үчүн?', a: 'target="_blank"', o: ['new="yes"', 'open="tab"', 'window="new"'] }] },
  { id: 'h-img', ic: '🖼️', ky: 'Сүрөттөр', ru: 'Картинки', kind: 'html',
    item: r => { const [s, a] = P(r, [['cat.png', 'Мышык'], ['dog.jpg', 'Ит'], ['lake.jpg', 'Ысык-Көл'], ['logo.svg', 'Логотип'], ['mountain.png', 'Тоо']]); return { code: `<img src="${s}" alt="${a}">`, task: `${s} сүрөтүн кой, сүрөттөмөсү (alt) «${a}» болсун.`, explain: '<img> — сүрөт. src — сүрөттүн файлы, alt — сүрөт ачылбай калса чыгуучу текст. <img> жабылбайт: анын жабуучу теги жок!', alts: ['href=', '</img>', '<image>', 'link=', '<pic>'] }; },
    pairs: [['<img>', 'сүрөт'], ['src', 'сүрөттүн файлы'], ['alt', 'сүрөттүн сүрөттөмөсү'], ['</img>', 'мындай тег жок!']],
    quiz: [{ q: 'Сүрөттүн файлы кайсы атрибутта?', a: 'src', o: ['href', 'alt', 'file'] }, { q: '<img> тегинин жабуучу теги барбы?', a: 'Жок', o: ['Бар: </img>', 'Бар: <img/>', 'Бар: </image>'] }] },
  { id: 'h-div', ic: '📦', ky: 'Кутучалар жана класс', ru: 'Блоки и классы', kind: 'html',
    item: r => { const c = P(r, ['card', 'box', 'menu', 'header', 'note', 'item']), t = P(r, TEXTS); return r() < .5 ? { code: `<div class="${c}">${t}</div>`, task: `class="${c}" болгон <div> жаз, ичинде «${t}».`, explain: `<div> — кутуча: башка элементтерди топтойт. class="${c}" — ага ат берет, кийин CSS менен ушул ат аркылуу стилдейбиз (.${c}).`, alts: ['id=', '<span>', 'class:', '.card', '<box>'] } : { code: `<p>Менин атым <span class="name">${P(r, NAMES)}</span></p>`, task: 'Үлгүдөгүдөй абзац жаз: атыңды class="name" болгон <span> ичине сал.', explain: '<span> — саптын ичиндеги кичинекей кутуча. <div> жаңы саптан башталат, <span> болсо текст менен катар турат.', alts: ['<div>', 'id=', '<b>', 'name='] }; },
    pairs: [['<div>', 'блок-кутуча'], ['<span>', 'саптын ичиндеги кутуча'], ['class', 'топ аты (кайталанат)'], ['id', 'уникалдуу ат']],
    quiz: [{ q: 'CSS үчүн элементке ат берүүчү атрибут?', a: 'class', o: ['name', 'style', 'href'] }, { q: 'Кайсынысы жаңы саптан башталат?', a: '<div>', o: ['<span>', '<b>', '<a>'] }] },
  { id: 'h-form', ic: '🔘', ky: 'Баскыч жана талаа', ru: 'Кнопки и поля', kind: 'html',
    item: r => { const t = P(r, ['Жөнөт', 'Бас мени', 'Кирүү', 'Издөө', 'Сактоо']), ph = P(r, ['Атың', 'Email', 'Шаарың', 'Издөө...']); return r() < .5 ? { code: `<button>${t}</button>`, task: `«${t}» деген баскыч жаз.`, explain: '<button> — баскыч. Ортосундагы текст баскычтын үстүндө жазылат. Кийин JavaScript менен басылганда бир нерсе кылдырабыз.', alts: ['<input>', '<btn>', '<a>', '</input>'] } : { code: `<input placeholder="${ph}">`, task: `Текст жазуучу талаа (input) жаз, ичинде бүдөмүк «${ph}» деген кеңеш болсун.`, explain: '<input> — колдонуучу текст жаза турган талаа. placeholder — бош талаада бүдөмүк көрүнгөн кеңеш. <input> да жабылбайт.', alts: ['value=', '<button>', 'text=', '</input>', 'hint='] }; },
    pairs: [['<button>', 'баскыч'], ['<input>', 'текст талаасы'], ['placeholder', 'бүдөмүк кеңеш'], ['<label>', 'талаанын аты']],
    quiz: [{ q: 'Бош талаада бүдөмүк кеңеш кайсы атрибут?', a: 'placeholder', o: ['value', 'hint', 'title'] }, { q: 'Кайсы тег жабылбайт?', a: '<input>', o: ['<button>', '<p>', '<label>'] }] },
  // CSS
  { id: 'c-color', ic: '🎨', ky: 'Тексттин түсү', ru: 'Цвет текста', kind: 'css',
    item: r => { const tg = P(r, ['h1', 'p', 'h2']), [c, cn] = P(r, COLORS), t = tg === 'p' ? P(r, SENT) : P(r, TEXTS); return { html: `<${tg}>${t}</${tg}>`, code: `${tg} {\n  color: ${c};\n}`, sel: tg, props: ['color'], task: `Бардык <${tg}> тегдердин текстин ${cn} кыл (${c}).`, explain: `${tg} { ... } — селектор: «бардык <${tg}> элементтерине». Ичинде касиет: мааниси; деп жазылат. color — тексттин түсү.`, alts: ['background:', 'colour:', '=', 'text-color:', '.p'] }; },
    pairs: [['color', 'тексттин түсү'], ['{ }', 'эрежелердин блогу'], [':', 'касиет менен маанини бөлөт'], [';', 'эреженин аягы']],
    quiz: [{ q: 'Тексттин түсүн кайсы касиет өзгөртөт?', a: 'color', o: ['background', 'font', 'text'] }, { q: 'Туура CSS кайсы?', a: 'p { color: red; }', o: ['p ( color = red )', 'p { color red }', '<p color="red">'] }] },
  { id: 'c-bg', ic: '🖌️', ky: 'Фон жана өлчөм', ru: 'Фон и размер', kind: 'css',
    item: r => { const tg = P(r, ['p', 'h1', 'div']), [b, bn] = P(r, BG), fs = P(r, [18, 20, 24, 28, 32]), both = r() < .5; return { html: tg === 'div' ? '<div>Кутуча</div>' : `<${tg}>${P(r, TEXTS)}</${tg}>`, code: both ? `${tg} {\n  background: ${b};\n  font-size: ${fs}px;\n}` : `${tg} {\n  background: ${b};\n}`, sel: tg, props: both ? ['background-color', 'font-size'] : ['background-color'], task: both ? `<${tg}> фонун ${bn} (${b}) кыл, тамгасынын өлчөмү ${fs}px болсун.` : `<${tg}> фонун ${bn} кыл (${b}).`, explain: 'background — фон (арткы түс). font-size — тамганын өлчөмү, px — пиксель. Бир блокко бир нече касиет жазса болот: ар бири өз сабында, ; менен бүтөт.', alts: ['color:', 'size:', 'font:', 'bg:', '24'] }; },
    pairs: [['background', 'фон'], ['font-size', 'тамганын өлчөмү'], ['px', 'пиксель'], ['font-weight', 'тамганын калыңдыгы']],
    quiz: [{ q: 'Фонду кайсы касиет өзгөртөт?', a: 'background', o: ['color', 'fill', 'back'] }, { q: '24px деген эмне?', a: '24 пиксель', o: ['24 пайыз', '24 сантиметр', '24 тамга'] }] },
  { id: 'c-class', ic: '🏷️', ky: 'Класс селектору', ru: 'Селектор класса', kind: 'css',
    item: r => { const c = P(r, ['card', 'note', 'big', 'warn', 'hello']), [col, cn] = P(r, COLORS); return { html: `<p>Кадимки текст</p>\n<p class="${c}">${P(r, SENT)}</p>`, code: `.${c} {\n  color: ${col};\n}`, sel: '.' + c, props: ['color'], task: `class="${c}" болгон элементтин гана текстин ${cn} кыл (${col}).`, explain: `.${c} — чекит менен башталган селектор: class="${c}" болгон элементтерди гана тандайт. Башка <p> өзгөрбөйт!`, alts: ['#', `${c}`, 'class=', '.p', '*'] }; },
    pairs: [['.card', 'class="card" элементтери'], ['#top', 'id="top" элементи'], ['p', 'бардык абзацтар'], ['*', 'бардык элементтер']],
    quiz: [{ q: 'class="box" элементин тандоо?', a: '.box', o: ['#box', 'box', '<box>'] }, { q: 'id="main" элементин тандоо?', a: '#main', o: ['.main', 'main', '@main'] }] },
  { id: 'c-box', ic: '🧱', ky: 'Аралык жана чек', ru: 'Отступы и рамка', kind: 'css',
    item: r => { const pd = P(r, [8, 10, 12, 16, 20]), bw = r.int(1, 4), rad = P(r, [0, 6, 10, 16]), [col] = P(r, COLORS); return { html: '<div class="box">Кутуча</div>', code: `.box {\n  padding: ${pd}px;\n  border: ${bw}px solid ${col};${rad ? `\n  border-radius: ${rad}px;` : ''}\n}`, sel: '.box', props: ['padding-top', 'border-top-width', 'border-top-color', ...(rad ? ['border-top-left-radius'] : [])], task: `.box: ичинен ${pd}px аралык, ${bw}px калыңдыктагы ${col} түстүү чек${rad ? `, бурчтары ${rad}px тегерек` : ''}.`, explain: 'padding — кутучанын ИЧКИ аралыгы (чек менен тексттин ортосу). border: калыңдык түрү түс; — чек. solid — тутуш сызык. border-radius — тегерек бурчтар.', alts: ['margin:', 'border: solid', 'radius:', 'dotted', 'line:'] }; },
    pairs: [['padding', 'ички аралык'], ['margin', 'сырткы аралык'], ['border', 'чек'], ['border-radius', 'тегерек бурч']],
    quiz: [{ q: 'Кутучанын ички аралыгы?', a: 'padding', o: ['margin', 'gap', 'space'] }, { q: 'border: 2px solid red; — эмне?', a: '2px калың тутуш кызыл чек', o: ['2 кызыл сызык', 'Кызыл фон', '2px аралык'] }] },
  { id: 'c-flex', ic: '↔️', ky: 'Flex: катар тизүү', ru: 'Flex: в ряд', kind: 'css',
    item: r => { const g = P(r, [8, 10, 12, 16, 20]), jc = P(r, ['center', 'space-between', 'flex-end', 'flex-start']), n = { center: 'ортого', 'space-between': 'эки четке тең бөлүнүп', 'flex-end': 'оң жакка', 'flex-start': 'сол жакка' }[jc]; return { html: '<div class="row">\n  <span>A</span>\n  <span>B</span>\n  <span>C</span>\n</div>', code: `.row {\n  display: flex;\n  gap: ${g}px;\n  justify-content: ${jc};\n}`, sel: '.row', props: ['display', 'column-gap', 'justify-content'], task: `.row ичиндегилерди катар тиз (flex), ортосунда ${g}px аралык, ${n} жайгашсын (${jc}).`, explain: 'display: flex — ичиндеги элементтерди бир катарга тизет. gap — алардын ортосундагы аралык. justify-content — катардын кайсы жеринде турушат.', alts: ['display: block', 'align:', 'flex: row', 'grid', 'margin:'] }; },
    pairs: [['display: flex', 'катар тизет'], ['gap', 'ортосундагы аралык'], ['justify-content', 'туурасынан жайгаштыруу'], ['align-items', 'тигинен жайгаштыруу']],
    quiz: [{ q: 'Элементтерди бир катарга тизүү?', a: 'display: flex', o: ['display: block', 'float: row', 'position: row'] }, { q: 'Flex элементтерди ортого коюу?', a: 'justify-content: center', o: ['text-align: middle', 'center: true', 'align: center'] }] },
];

/* ------------------------------ JavaScript ------------------------------ */
const q = s => `"${s}"`;
const J = [
  { id: 'j-log', ic: '💬', ky: 'console.log', ru: 'console.log', kind: 'js',
    item: r => { const t = P(r, ['Салам', 'Салам, дүйнө!', 'Мен код жазам', 'JavaScript', P(r, NAMES), P(r, CITIES)]); return { code: `console.log(${q(t)});`, task: `Консолго «${t}» деген текстти чыгар.`, explain: 'console.log(...) — кашаанын ичиндегини консолго чыгарат. Текст тырмакчага " " алынат. Саптын аягында ; — буйрук бүттү.', alts: ['print(', 'console.write(', 'log(', "'", 'echo'] }; },
    pairs: [['console.log()', 'консолго чыгарат'], ['" "', 'текст (string)'], [';', 'буйруктун аягы'], ['( )', 'функцияга берилген маани']],
    quiz: [{ q: 'Консолго чыгаруучу буйрук?', a: 'console.log()', o: ['print()', 'echo()', 'write()'] }, { q: 'Текст эмнеге алынат?', a: 'Тырмакчага " "', o: ['Кашаага ( )', 'Фигуралуу кашаага { }', 'Эч нерсеге'] }] },
  { id: 'j-math', ic: '🔢', ky: 'Сандар жана эсеп', ru: 'Числа и счёт', kind: 'js',
    item: r => { const a = r.int(2, 20), b = r.int(2, 12), op = P(r, ['+', '-', '*', '/', '%']), A = op === '/' ? a * b : a; return { code: `console.log(${A} ${op} ${b});`, task: `${A} ${op} ${b} эсебинин жыйынтыгын консолго чыгар.`, explain: { '+': '+ кошот.', '-': '- кемитет.', '*': '* — көбөйтүү (×).', '/': '/ — бөлүү (÷).', '%': '% — бөлгөндөгү калдык.' }[op] + ' Сандар тырмакчасыз жазылат, ошондо JavaScript аларды эсептейт.', alts: ['x', '÷', '"', '=', '**'] }; },
    pairs: [['*', 'көбөйтүү'], ['/', 'бөлүү'], ['%', 'калдык'], ['**', 'даража']],
    quiz: [{ q: 'console.log(2 + 3 * 4) эмне чыгарат?', a: '14', o: ['20', '24', '9'] }, { q: 'console.log("2" + 3) эмне чыгарат?', a: '23', o: ['5', 'Ката', '"5"'] }, { q: '7 % 3 канча?', a: '1', o: ['2', '2.33', '0'] }] },
  { id: 'j-str', ic: '🔤', ky: 'Текст бириктирүү', ru: 'Склейка строк', kind: 'js',
    item: r => { const n = P(r, NAMES), c = P(r, CITIES), v = r.int(0, 2);
      const V = [{ code: `console.log(${q('Салам, ')} + ${q(n)});`, task: `«Салам, » жана «${n}» тексттерин + менен бириктирип чыгар.` }, { code: `console.log(${q(n)} + ${q(' — ')} + ${q(c)});`, task: `«${n} — ${c}» деп чыгар: үч текстти + менен бириктир.` }, { code: `console.log(${q(n)}.length);`, task: `«${n}» деген тексттин узундугун (тамга санын) чыгар.` }];
      return { ...V[v], explain: v === 2 ? '.length — тексттеги тамгалардын саны (боштук да эсептелет).' : 'Тексттердин ортосундагы + аларды бириктирет (жабыштырат). Боштукту да текстке кошуу керек: "Салам, ".', alts: ['-', ',', '&', '.size', '.count'] }; },
    pairs: [['+', 'тексттерди бириктирет'], ['.length', 'узундугу'], ['.toUpperCase()', 'ЧОҢ тамга'], ['" "', 'боштук']],
    quiz: [{ q: '"ab" + "cd" эмне?', a: 'abcd', o: ['ab cd', 'ab+cd', 'Ката'] }, { q: '"Салам".length канча?', a: '5', o: ['6', '4', 'Салам'] }] },
  { id: 'j-let', ic: '📦', ky: 'Өзгөрмөлөр', ru: 'Переменные', kind: 'js',
    item: r => { const [nm, v, d] = P(r, [['age', r.int(8, 40), 'жаш'], ['score', r.int(10, 99), 'упай'], ['city', q(P(r, CITIES)), 'шаар'], ['name', q(P(r, NAMES)), 'ат'], ['price', r.int(50, 500), 'баа']]); return { code: `let ${nm} = ${v};\nconsole.log(${nm});`, task: `${nm} деген өзгөрмө түзүп (${d}), ага ${v} маанисин бер, анан аны консолго чыгар.`, explain: `let ${nm} = ${v}; — «${nm}» деген куту түзүп, ичине ${v} салат. = белгиси «барабар» эмес, «сал, ыйгар» дегенди билдирет. Кийин атын жазсак эле, ичиндеги мааниси алынат.`, alts: ['var', '==', 'const', `"${nm}"`, 'let:'] }; },
    pairs: [['let', 'өзгөрмө түзөт'], ['=', 'маани ыйгарат'], ['const', 'туруктуу өзгөрмө'], ['==', 'салыштырат']],
    quiz: [{ q: 'let x = 5; деген эмне?', a: 'x деген кутуга 5 салынды', o: ['x 5ке барабарбы?', 'x менен 5ти кошот', 'Ката'] }, { q: 'console.log("x") жана console.log(x) айырмасы?', a: 'Биринчиси x тамгасын, экинчиси ичиндегини чыгарат', o: ['Айырмасы жок', 'Экөө тең ката', 'Экинчиси ката'] }] },
  { id: 'j-upd', ic: '🔄', ky: 'Маанини өзгөртүү', ru: 'Изменение значения', kind: 'js',
    item: r => { const a = r.int(1, 20), b = r.int(1, 9), op = P(r, ['+', '-', '*']), nm = P(r, ['x', 'score', 'coins', 'lives']), short = r() < .5; return { code: `let ${nm} = ${a};\n${nm} ${short ? op + '= ' + b : '= ' + nm + ' ' + op + ' ' + b};\nconsole.log(${nm});`, task: `${nm} = ${a} деп түз, анан аны ${op === '+' ? b + 'ке көбөйт (кош)' : op === '-' ? b + ' кемит' : b + ' эсе көбөйт'}, жыйынтыгын чыгар.`, explain: short ? `${nm} ${op}= ${b} — бул «${nm} = ${nm} ${op} ${b}» дегендин кыска жазылышы.` : `${nm} = ${nm} ${op} ${b} — оң жагы адегенде эсептелет (эски маани ${op} ${b}), анан жыйынтык кайра ${nm} кутусуна салынат.`, alts: ['let', '==', '=+', '++', 'const'] }; },
    pairs: [['x += 2', 'x = x + 2'], ['x++', 'x бирге көбөйөт'], ['x *= 3', 'x = x * 3'], ['x--', 'x бирге азаят']],
    quiz: [{ q: 'let x = 3; x += 4; x канча?', a: '7', o: ['4', '34', '3'] }, { q: 'let n = 5; n++; n канча?', a: '6', o: ['5', '55', '7'] }] },
  { id: 'j-tpl', ic: '🧩', ky: 'const жана шаблон', ru: 'const и шаблоны', kind: 'js',
    item: r => { const n = P(r, NAMES), a = r.int(9, 30); return { code: `const name = ${q(n)};\nconst age = ${a};\nconsole.log(\`${'${name}'} ${'${age}'} жашта\`);`, task: `name = «${n}», age = ${a} деп const менен түз, анан шаблон (\`...\`) менен «${n} ${a} жашта» деп чыгар.`, explain: 'const — өзгөрбөй турган өзгөрмө. Арткы тырмакча ` ` ичинде ${...} жазсаң, өзгөрмөнүн мааниси ошол жерге коюлат. Бул + менен бириктиргенден ыңгайлуу.', alts: ['"', "'", '{name}', '$name', 'let'] }; },
    pairs: [['const', 'өзгөрбөйт'], ['` `', 'шаблон текст'], ['${ }', 'мааниси коюлат'], ['let', 'өзгөрөт']],
    quiz: [{ q: 'const x = 1; x = 2; эмне болот?', a: 'Ката чыгат', o: ['x 2 болот', 'x 3 болот', 'Эч нерсе'] }, { q: '`${2 + 3}` эмне?', a: '5', o: ['2 + 3', '${5}', '23'] }] },
  { id: 'j-cmp', ic: '⚖️', ky: 'Салыштыруу', ru: 'Сравнение', kind: 'js',
    item: r => { const a = r.int(1, 20), b = r.int(1, 20), op = P(r, ['>', '<', '===', '!==', '>=']); return { code: `console.log(${a} ${op} ${b});`, task: `${a} ${op} ${b} чынбы же жалганбы — консолго чыгар.`, explain: `Салыштыруу true (чын) же false (жалган) берет. ${op === '===' ? '=== — так барабарбы?' : op === '!==' ? '!== — барабар эмеспи?' : op === '>=' ? '>= — чоң же барабарбы?' : op + ' — ' + (op === '>' ? 'чоңбу?' : 'кичинеби?')}`, alts: ['=', '=>', '=<', '<>', '!='] }; },
    pairs: [['===', 'так барабар'], ['!==', 'барабар эмес'], ['true', 'чын'], ['false', 'жалган']],
    quiz: [{ q: '5 === "5" эмне?', a: 'false', o: ['true', '5', 'Ката'] }, { q: '= жана === айырмасы?', a: '= маани берет, === салыштырат', o: ['Айырмасы жок', '=== маани берет', 'Экөө тең салыштырат'] }] },
  { id: 'j-if', ic: '🔀', ky: 'if / else', ru: 'if / else', kind: 'js',
    item: r => { const v = r.int(0, 40), lim = P(r, [10, 18, 20, 25]), [nm, y, n] = P(r, [['temp', 'Ысык', 'Салкын'], ['age', 'Чоң киши', 'Бала'], ['score', 'Өттү', 'Өтпөдү']]); return { code: `let ${nm} = ${v};\nif (${nm} >= ${lim}) {\n  console.log(${q(y)});\n} else {\n  console.log(${q(n)});\n}`, task: `${nm} = ${v}. Эгер ${nm} ${lim}дөн кичине болбосо «${y}», болбосо «${n}» деп чыгар (if / else).`, explain: `if (шарт) { ... } — шарт чын болсо гана ичиндеги иштейт. else { ... } — шарт жалган болгондо иштейт. Бул жерде ${v} >= ${lim} — ${v >= lim}, ошондуктан «${v >= lim ? y : n}» чыгат.`, alts: ['then', 'elif', 'if:', 'else if', ';'] }; },
    pairs: [['if', 'эгер'], ['else', 'болбосо'], ['else if', 'же болбосо эгер'], ['{ }', 'блок']],
    quiz: [{ q: 'if (3 > 5) { A } else { B } — кайсы иштейт?', a: 'B', o: ['A', 'Экөө тең', 'Эч кайсы'] }, { q: 'Шарт кайсы кашаага жазылат?', a: '( )', o: ['{ }', '[ ]', '" "'] }] },
  { id: 'j-for', ic: '🔁', ky: 'for цикли', ru: 'Цикл for', kind: 'js',
    item: r => { const a = r.int(0, 3), b = a + r.int(2, 4), st = P(r, [1, 1, 2]); return { code: `for (let i = ${a}; i <= ${b}; i${st === 1 ? '++' : ' += 2'}) {\n  console.log(i);\n}`, task: `for цикли менен ${a}дөн ${b}гө чейинки сандарды ${st === 2 ? '2ден аттап ' : ''}консолго чыгар.`, explain: `for (баштоо; шарт; кадам). let i = ${a} — баштайт, i <= ${b} — чын болгончо кайталайт, i${st === 1 ? '++' : ' += 2'} — ар айлампада i ${st} көбөйөт.`, alts: [',', 'i--', 'while', 'i < 0', '=>'] }; },
    pairs: [['i++', 'i бирге көбөйөт'], ['i <= 5', 'улантуу шарты'], ['let i = 0', 'баштоо'], ['for', 'кайтала']],
    quiz: [{ q: 'for (let i = 0; i < 3; i++) канча жолу иштейт?', a: '3', o: ['2', '4', '0'] }, { q: 'for ичиндеги 3 бөлүк эмнеси менен бөлүнөт?', a: ';', o: [',', ':', '.'] }] },
  { id: 'j-arr', ic: '🗂️', ky: 'Массивдер', ru: 'Массивы', kind: 'js',
    item: r => { const it = r.shuffle(FRUITS.slice()).slice(0, r.int(2, 4)), v = r.int(0, 2), k = r.int(0, it.length - 1), arr = `[${it.map(q).join(', ')}]`;
      const V = [{ code: `let fruits = ${arr};\nconsole.log(fruits[${k}]);`, task: `${it.join(', ')} массивин түзүп, анын ${k}-индекстеги элементин чыгар.`, explain: `Массив [ ] ичинде тизме сактайт. Номерлөө 0дөн башталат! fruits[${k}] — ${k + 1}-элемент.` }, { code: `let fruits = ${arr};\nconsole.log(fruits.length);`, task: `${it.join(', ')} массивин түзүп, анда канча элемент бар экенин чыгар.`, explain: '.length — массивдеги элементтердин саны.' }, { code: `let fruits = ${arr};\nfruits.push(${q('анар')});\nconsole.log(fruits.length);`, task: `${it.join(', ')} массивине push менен «анар» кошуп, жаңы узундугун чыгар.`, explain: '.push(...) — массивдин аягына жаңы элемент кошот. Узундугу бирге өсөт.' }];
      return { ...V[v], alts: ['( )', '{ }', '.size', '.add(', '[1]'] }; },
    pairs: [['[ ]', 'массив'], ['arr[0]', 'биринчи элемент'], ['.length', 'элементтердин саны'], ['.push()', 'аягына кошот']],
    quiz: [{ q: '["a","b","c"][1] эмне?', a: 'b', o: ['a', 'c', 'Ката'] }, { q: 'Массивдин биринчи элементинин индекси?', a: '0', o: ['1', '-1', 'first'] }] },
  { id: 'j-fn', ic: '🛠️', ky: 'Функциялар', ru: 'Функции', kind: 'js',
    item: r => { const n = P(r, NAMES), fn = P(r, ['hello', 'greet', 'welcome']); return { code: `function ${fn}(name) {\n  console.log(${q('Салам, ')} + name);\n}\n${fn}(${q(n)});`, task: `${fn}(name) функциясын түз: ал «Салам, » + name чыгарсын. Анан аны «${n}» менен чакыр.`, explain: `function ${fn}(name) { ... } — функция түзөт (рецепт сыяктуу). name — параметр: чакырганда берилген маани ага түшөт. ${fn}("${n}") — функцияны чакырат, ошондо гана иштейт.`, alts: ['func', 'def', '=>', 'call', 'return'] }; },
    pairs: [['function', 'функция түзөт'], ['f()', 'функцияны чакырат'], ['параметр', 'функцияга берилген маани'], ['{ }', 'функциянын денеси']],
    quiz: [{ q: 'Функция качан иштейт?', a: 'Аны чакырганда', o: ['Түзгөндө эле', 'Эч качан', 'Ар секундада'] }, { q: 'function f(a) ичиндеги a эмне?', a: 'Параметр', o: ['Өзгөрмө эмес', 'Функциянын аты', 'Ката'] }] },
  { id: 'j-ret', ic: '↩️', ky: 'return', ru: 'return', kind: 'js',
    item: r => { const [fn, body, d] = P(r, [['square', 'n * n', 'квадратын'], ['double', 'n * 2', 'эки эсесин'], ['half', 'n / 2', 'жарымын'], ['next', 'n + 1', 'кийинки санын']]), a = r.int(2, 12) * 2; return { code: `function ${fn}(n) {\n  return ${body};\n}\nconsole.log(${fn}(${a}));`, task: `${fn}(n) функциясы n санынын ${d} кайтарсын (return). Анан ${fn}(${a}) жыйынтыгын чыгар.`, explain: `return — функциядан жыйынтыкты кайтарат. ${fn}(${a}) ордуна ошол жыйынтык коюлат да, console.log аны чыгарат.`, alts: ['console.log', 'give', 'out', 'return;', 'break'] }; },
    pairs: [['return', 'жыйынтыкты кайтарат'], ['f(3)', 'чакыруу'], ['n', 'параметр'], ['console.log', 'консолго чыгарат']],
    quiz: [{ q: 'function f() { return 5; } f() + 1 канча?', a: '6', o: ['5', '51', 'Ката'] }, { q: 'return кийинки саптар иштейби?', a: 'Жок', o: ['Ооба', 'Бир сап гана', 'Экинчи жолу'] }] },
  { id: 'j-obj', ic: '🧾', ky: 'Объекттер', ru: 'Объекты', kind: 'js',
    item: r => { const n = P(r, NAMES), a = r.int(9, 40), c = P(r, CITIES), k = P(r, ['name', 'age', 'city']); return { code: `let user = { name: ${q(n)}, age: ${a}, city: ${q(c)} };\nconsole.log(user.${k});`, task: `user объектин түз (name: «${n}», age: ${a}, city: «${c}») жана анын ${k} касиетин чыгар.`, explain: `Объект { ачкыч: маани } жуптарын сактайт. user.${k} — чекит менен касиетти алат.`, alts: ['[', '=', 'user->', 'user:', '"name"'] }; },
    pairs: [['{ }', 'объект'], ['name: "Ай"', 'ачкыч: маани'], ['user.age', 'касиетти алуу'], [',', 'касиеттерди бөлөт']],
    quiz: [{ q: 'let o = {a: 1}; o.a эмне?', a: '1', o: ['a', 'undefined', 'Ката'] }, { q: 'Объектте ачкыч менен маани эмнеси менен бөлүнөт?', a: ':', o: ['=', ';', '->'] }] },
];

/* ------------------------------ tracks / units ------------------------------ */
const U = (ky, ru, c, ids) => ({ ky, ru, c, ids });
export const TRACKS = {
  web: { ky: 'HTML жана CSS', ru: 'HTML и CSS', topics: H, units: [U('Биринчи барак', 'Первая страница', '#ff6fb5', ['h-head', 'h-p', 'h-fmt', 'h-list']), U('Шилтеме, сүрөт, форма', 'Ссылки, картинки, формы', '#b98cff', ['h-a', 'h-img', 'h-div', 'h-form']), U('CSS менен кооздо', 'Укрась с CSS', '#3db8ff', ['c-color', 'c-bg', 'c-class', 'c-box', 'c-flex'])] },
  js: { ky: 'JavaScript', ru: 'JavaScript', topics: J, units: [U('Биринчи код', 'Первый код', '#ffc93c', ['j-log', 'j-math', 'j-str']), U('Өзгөрмөлөр', 'Переменные', '#22c993', ['j-let', 'j-upd', 'j-tpl']), U('Чечим кабыл алуу', 'Принятие решений', '#ff9a3d', ['j-cmp', 'j-if']), U('Кайталоо жана тизмелер', 'Циклы и списки', '#6c4dff', ['j-for', 'j-arr']), U('Функциялар жана объекттер', 'Функции и объекты', '#ff5468', ['j-fn', 'j-ret', 'j-obj'])] },
};
export const TASKS = 4;
export const TASK_NAMES = [{ ky: 'Таанышуу', ru: 'Знакомство' }, { ky: 'Машыгуу', ru: 'Тренировка' }, { ky: 'Өзүң жаз', ru: 'Пиши сам' }, { ky: 'Бекемдөө', ru: 'Закрепление' }];
export function nodesOf(track) { const T = TRACKS[track]; return T.units.flatMap((u, ui) => u.ids.map(id => ({ ...T.topics.find(t => t.id === id), unit: ui }))); }

/* ------------------------------ JS runner (sync, guarded) ------------------------------ */
export function fmt(v, top = true) {
  if (typeof v === 'string') return top ? v : `"${v}"`;
  if (Array.isArray(v)) return '[' + v.map(x => fmt(x, false)).join(', ') + ']';
  if (v && typeof v === 'object') return '{ ' + Object.entries(v).map(([k, x]) => `${k}: ${fmt(x, false)}`).join(', ') + ' }';
  return String(v);
}
export function runJs(code) {
  const out = []; let n = 0;
  const guarded = code.replace(/\b(for|while)\s*\(([^)]*)\)\s*\{/g, (m) => m + ' if (++__n > 5000) throw new Error("Чексиз цикл");');
  try { new Function('console', '__n_', 'let __n = 0;\n' + guarded)({ log: (...a) => { if (++n < 200) out.push(a.map(x => fmt(x)).join(' ')); } }); return { out, err: null }; }
  catch (e) { return { out, err: e.message }; }
}

/* ------------------------------ checks for write steps ------------------------------ */
export function domSig(html) {
  const d = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html'), keep = ['href', 'src', 'alt', 'class', 'id', 'placeholder', 'type'];
  const walk = n => n.nodeType === 3 ? (n.textContent.replace(/\s+/g, ' ').trim() ? JSON.stringify(n.textContent.replace(/\s+/g, ' ').trim()) : '') : n.nodeType === 1 ? `<${n.tagName.toLowerCase()}${keep.filter(a => n.hasAttribute(a)).map(a => ` ${a}=${JSON.stringify(n.getAttribute(a).trim())}`).join('')}>${[...n.childNodes].map(walk).filter(Boolean).join('')}</>` : '';
  return [...d.body.childNodes].map(walk).filter(Boolean).join('');
}
let host = null;
export function cssStyles(html, css, sel, props) {
  if (!host) { host = document.createElement('div'); host.style.cssText = 'position:absolute;left:-9999px;top:0;width:400px'; document.body.appendChild(host); host.attachShadow({ mode: 'open' }); }
  host.shadowRoot.innerHTML = `<style>${css}</style>${html}`;
  const el = host.shadowRoot.querySelector(sel); if (!el) return null;
  const cs = getComputedStyle(el); return props.map(p => cs.getPropertyValue(p));
}
export function checkWrite(item, kind, ans) {
  if (kind === 'js') { const want = runJs(item.code).out.join('\n'), got = runJs(ans); return { ok: !got.err && got.out.join('\n') === want, got: got.err ? '⚠ ' + got.err : got.out.join('\n') || '(бош)', want }; }
  if (kind === 'html') return { ok: domSig(ans) === domSig(item.code) };
  const a = cssStyles(item.html, item.code, item.sel, item.props), b = cssStyles(item.html, ans, item.sel, item.props);
  return { ok: !!a && !!b && a.join('|') === b.join('|') };
}

/* ------------------------------ tokenizers for build / fill ------------------------------ */
export function toks(code, kind) {
  if (kind === 'html') return code.replace(/\n\s*/g, '').match(/<[^>]+>|[^<]+/g).map(s => s.trim()).filter(Boolean);
  return code.match(/`[^`]*`|"[^"]*"|'[^']*'|\d+(?:\.\d+)?|[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*\(?|===|!==|[<>=!+\-*/%]=|\+\+|--|[^\s\w]/g);
}
export const norm = s => s.replace(/\s+/g, '');

/* ------------------------------ session builder ------------------------------ */
const shuffle = (r, a) => r.shuffle(a.slice());
function mkItem(topic, r) { for (let k = 0; k < 20; k++) { const it = topic.item(r); if (it) return it; } return topic.item(r); }
function stepDemo(topic, it) { return { t: 'demo', kind: topic.kind, item: it }; }
function stepFill(topic, it, r) {
  const tk = toks(it.code, topic.kind === 'css' ? 'js' : topic.kind), cands = tk.filter(x => x.length >= 2 && !/^["'`]/.test(x) || /^[<>=+\-*/%!]+$/.test(x));
  const tok = r.pick(cands.length ? cands : tk), idx = it.code.indexOf(tok);
  const wrong = shuffle(r, (it.alts || []).filter(a => a !== tok && !it.code.includes(a + tok))).slice(0, 3);
  return { t: 'fill', kind: topic.kind, item: it, before: it.code.slice(0, idx), after: it.code.slice(idx + tok.length), a: tok, opts: shuffle(r, [tok, ...wrong]) };
}
function stepBuild(topic, it, r) {
  const lines = it.code.split('\n');
  if (lines.length > 1 && (topic.kind === 'js' || topic.kind === 'css') && lines.length <= 7) return { t: 'order', kind: topic.kind, item: it, lines: shuffle(r, lines.map((l, i) => ({ l, i }))), a: lines };
  const tk = toks(it.code, topic.kind === 'css' ? 'js' : topic.kind);
  if (tk.length > 11) return { t: 'order', kind: topic.kind, item: it, lines: shuffle(r, lines.map((l, i) => ({ l, i }))), a: lines };
  const extra = shuffle(r, (it.alts || []).filter(a => !tk.includes(a))).slice(0, 2);
  return { t: 'build', kind: topic.kind, item: it, a: tk, bank: shuffle(r, [...tk, ...extra].map((x, i) => ({ x, i }))) };
}
function stepMcq(topic, r, it) {
  if (it && topic.kind === 'js') {
    const want = runJs(it.code).out.join('\n'), opts = new Set([want]);
    for (let k = 0; k < 30 && opts.size < 4; k++) { const o = runJs(mkItem(topic, r).code).out.join('\n'); if (o && o.length < 60) opts.add(o); }
    const nums = want.match(/-?\d+/); for (let d = 1; opts.size < 4 && nums && d < 6; d++) opts.add(want.replace(nums[0], String(+nums[0] + (r() < .5 ? d : -d))));
    if (opts.size >= 3 && !(topic._q && topic._q.has(it.code))) { topic._q && topic._q.add(it.code); return { t: 'mcq', kind: topic.kind, q: { ky: 'Бул код консолго эмне чыгарат?', ru: 'Что выведет этот код?' }, code: it.code, a: want, opts: shuffle(r, [...opts]), mono: true }; }
  }
  const free = topic.quiz.filter(z => !(topic._q && topic._q.has(z.q))), z = r.pick(free.length ? free : topic.quiz); topic._q && topic._q.add(z.q); return { t: 'mcq', kind: topic.kind, q: z.q, a: z.a, opts: shuffle(r, [z.a, ...z.o]), mono: /[<>{}();=.]/.test(z.a + z.o.join('')) };
}
function stepMatch(topic, r) { const pr = shuffle(r, topic.pairs).slice(0, 4); return { t: 'match', kind: topic.kind, pairs: pr, left: shuffle(r, pr.map(p => p[0])), right: shuffle(r, pr.map(p => p[1])) }; }
function stepWrite(topic, it) { return { t: 'write', kind: topic.kind, item: it }; }

export function buildSession(topic, task, seed) {
  if (topic.entries) return buildRefSession(topic, task, seed);
  const r = rng(seed * 7919 + task * 104729 + topic.id.length * 31 + topic.id.charCodeAt(2)), used = new Set();
  const it = () => { let x; for (let k = 0; k < 40; k++) { x = mkItem(topic, r); if (!used.has(x.code)) break; } used.add(x.code); return x; };
  const qUsed = new Set(); topic._q = qUsed;
  const a = it(), b = it(), c = it(), d = it(), e = it();
  if (task === 0) return [stepDemo(topic, a), stepFill(topic, a, r), stepMatch(topic, r), stepDemo(topic, b), stepBuild(topic, b, r), stepMcq(topic, r, c)];
  if (task === 1) return [stepDemo(topic, a), stepBuild(topic, b, r), stepFill(topic, c, r), stepMcq(topic, r, d), stepWrite(topic, e)];
  if (task === 2) return [stepDemo(topic, a), stepWrite(topic, b), stepMcq(topic, r), stepWrite(topic, c)];
  return [stepMatch(topic, r), stepFill(topic, a, r), stepBuild(topic, b, r), stepMcq(topic, r, c), stepWrite(topic, d), stepMcq(topic, r)];
}

/* ------------------------------ full reference track (every name from the reference PDF) ------------------------------ */
const SEC = {
  html: { ky: 'HTML тегдер', ru: 'HTML теги', ic: '🏷️', c: '#ff6fb5', kind: 'html' }, cssp: { ky: 'CSS касиеттер', ru: 'CSS свойства', ic: '🎨', c: '#3db8ff', kind: 'css' },
  csss: { ky: 'CSS селекторлор', ru: 'CSS селекторы', ic: '🎯', c: '#b98cff', kind: 'css' }, cssf: { ky: 'CSS функциялар', ru: 'CSS функции', ic: '🧮', c: '#22c993', kind: 'css' }, cssa: { ky: 'CSS @ эрежелер', ru: 'CSS @-правила', ic: '📐', c: '#ff9a3d', kind: 'css' },
  jsk: { ky: 'JS ачкыч сөздөр', ru: 'JS ключевые слова', ic: '🔑', c: '#ffc93c', kind: 'js' }, jso: { ky: 'JS операторлор', ru: 'JS операторы', ic: '➕', c: '#ff5468', kind: 'js' }, jsg: { ky: 'JS глобалдык объекттер', ru: 'JS глобальные объекты', ic: '🌐', c: '#6c4dff', kind: 'js' },
  jsm: { ky: 'JS методдор', ru: 'JS методы', ic: '🧰', c: '#1cb0f6', kind: 'js' }, api: { ky: 'Браузер API', ru: 'Браузерные API', ic: '🖥️', c: '#14a373', kind: 'js' },
};
const CATRU = { 'Документ': 'Документ', 'Структура': 'Структура', 'Блоктор': 'Блоки', 'Текст': 'Текст', 'Медиа': 'Медиа', 'Таблица': 'Таблица', 'Форма': 'Формы', 'Интерактивдүү': 'Интерактив', 'Скрипт': 'Скрипты', 'Өзгөртүү': 'Правки', 'Түс жана фон': 'Цвет и фон', 'Өлчөм жана аралык': 'Размеры и отступы', 'Чек жана эффект': 'Рамки и эффекты', 'Flex жана Grid': 'Flex и Grid', 'Жайгашуу': 'Позиционирование', 'Кыймыл': 'Анимация', 'Башка': 'Другое', 'Кошумча CSS касиети': 'Доп. свойства' };
const ALL = REFLIST.map(([sec, name, cat]) => { const r = refDesc(sec, name); return { sec, name, cat, d: r.d, ex: r.ex }; });
const BYSEC = {}; ALL.forEach(e => (BYSEC[e.sec] = BYSEC[e.sec] || []).push(e));
function refGroups() {
  const groups = [];
  const add = (sec, label, list) => groups.push({ sec, label, list });
  for (const sec of ['html', 'cssp']) { const cats = [...new Set(BYSEC[sec].map(e => e.cat))]; cats.forEach(c => add(sec, c, BYSEC[sec].filter(e => e.cat === c))); }
  for (const sec of ['csss', 'cssf', 'cssa', 'jsk', 'jso', 'jsg']) add(sec, null, BYSEC[sec]);
  const objs = {}; BYSEC.jsm.forEach(e => { const o = e.name.split('.')[0]; const k = /Array$|^DataView|^ArrayBuffer|^SharedArrayBuffer|^Atomics/.test(o) && o !== 'Array' ? 'Бинардык маалымат' : /Error$/.test(o) ? 'Error' : /^(Weak|Finalization|Proxy|Reflect|Function|Boolean|BigInt)/.test(o) ? 'Башка объекттер' : o; (objs[k] = objs[k] || []).push(e); });
  Object.entries(objs).forEach(([k, list]) => add('jsm', k, list));
  add('api', null, BYSEC.api);
  return groups;
}
const REF_TOPICS = [], REF_UNITS = [];
refGroups().forEach((g, gi) => {
  const S = SEC[g.sec], ids = [];
  const chunks = []; for (let i = 0; i < g.list.length; i += 6) chunks.push(g.list.slice(i, i + 6));
  if (chunks.length > 1 && chunks[chunks.length - 1].length < 3) { const last = chunks.pop(); chunks[chunks.length - 1].push(...last); }
  chunks.forEach((entries, ci) => {
    const id = `r${gi}-${ci}`;
    const nm = entries.slice(0, 3).map(e => e.name).join(', ') + (entries.length > 3 ? ' …' : '');
    REF_TOPICS.push({ id, ic: S.ic, ky: nm, ru: nm, kind: 'ref', sec: g.sec, entries, item: () => ({ code: entries[0].ex, explain: entries[0].d }), pairs: entries.map(e => [e.name, e.d]), quiz: [] });
    ids.push(id);
  });
  const lab = g.label ? ` · ${g.label}` : '', labRu = g.label ? ` · ${CATRU[g.label] || g.label}` : '';
  REF_UNITS.push({ ky: S.ky + lab, ru: S.ru + labRu, c: S.c, ids });
});
TRACKS.ref = { ky: 'Толук маалымдама', ru: 'Полный справочник', topics: REF_TOPICS, units: REF_UNITS };
export const REF_ALL = ALL, REF_SEC = SEC;

const shortD = d => (d.length > 70 ? d.slice(0, 68) + '…' : d);
const bare = n => n.toLowerCase().replace(/[<>]/g, '').replace(/\(\)$/, '').trim();
function buildRefSession(topic, task, seed) {
  const r = rng(seed * 7919 + task * 104729 + topic.id.length * 131), E = topic.entries, pool = BYSEC[topic.sec], kind = SEC[topic.sec].kind;
  const used = new Set(), once = (k) => { if (used.has(k)) return false; used.add(k); return true; };
  const others = (e, n, f) => shuffle(r, pool.filter(x => x !== e && f(x) !== f(e))).slice(0, n).map(f);
  const card = e => e && ({ t: 'card', kind, e });
  const mcqA = e => e && once('A' + e.name) && { t: 'mcq', kind, q: { ky: `«${e.name}» эмне кылат?`, ru: `Что делает «${e.name}»?` }, a: e.d, opts: shuffle(r, [e.d, ...others(e, 3, x => x.d)]), mono: false };
  const mcqB = e => e && once('B' + e.name) && { t: 'mcq', kind, q: { ky: `Кайсынысы: ${e.d}`, ru: `Что из этого: ${e.d}` }, a: e.name, opts: shuffle(r, [e.name, ...others(e, 3, x => x.name)]), mono: true };
  const match = list => { list = list.filter(Boolean); if (list.length < 3) return null; const pr = list.map(e => [e.name, shortD(e.d)]); return { t: 'match', kind, pairs: pr, left: shuffle(r, pr.map(p => p[0])), right: shuffle(r, pr.map(p => p[1])) }; };
  const type = e => e && once('T' + e.name) && { t: 'type', kind, e, a: e.name };
  const pick = (n, from = E) => shuffle(r, from.slice()).slice(0, Math.min(n, from.length));
  const A = E.slice(0, 3), B = E.length > 3 ? E.slice(3) : E.slice(0, 3);
  let st;
  if (task === 0) st = [card(A[0]), card(A[1] || A[0]), A[2] && card(A[2]), mcqA(A[1] || A[0]), A.length >= 3 ? match(A) : null, mcqB(A[A.length - 1])];
  else if (task === 1) st = [...B.map(card), mcqA(B[0]), B.length >= 3 ? match(B) : null, type(B[B.length - 1])];
  else if (task === 2) { const p = pick(4); st = [mcqB(p[0]), type(p[1] || p[0]), match(pick(4)), mcqA(p[2] || p[0]), type(p[3] || p[1] || p[0])]; }
  else { const p = pick(6); st = [match(pick(4)), mcqA(p[0]), type(p[1] || p[0]), mcqB(p[2] || p[0]), mcqA(p[3] || p[1]), type(p[4] || p[2] || p[0]), mcqB(p[5] || p[3] || p[1])]; }
  return st.filter(Boolean);
}
export const checkType = (st, ans) => bare(ans || '') === bare(st.a);
