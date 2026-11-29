import { rng } from '../lib/rng.js';
import { sfx } from '../lib/sound.js';
import { getLang } from '../lib/i18n.js';
/* language the levels are built in (set by getLearn) */
let LG = 'ky';
const tx = (ky, ru) => (LG === 'ru' ? ru : ky);
const NAMES = ['Айгерим', 'Бакыт', 'Нурлан', 'Айзат', 'Тимур', 'Мирлан', 'Жибек', 'Эрмек', 'Асель', 'Данияр', 'Айбек', 'Сезим', 'Бектур', 'Нурай', 'Эльдар', 'Камила'];
const GREET_KY = ['Салам, дүйнө!', 'Кутман таң!', 'Мен программистмин', 'Код жазуу кызык!', 'Кыргызстан кооз', 'JavaScript сонун', 'Бүгүн жакшы күн', 'Мен үйрөнүп жатам'];
const COLORS_KY = [['tomato', 'кызыл'], ['orange', 'кызгылт сары'], ['slateblue', 'көгүш-кызгылт'], ['teal', 'жашыл-көк'], ['crimson', 'кочкул кызыл'], ['hotpink', 'ачык кызгылт'], ['gold', 'алтын'], ['seagreen', 'жашыл'], ['royalblue', 'көк'], ['purple', 'кызгылт көк']];
const TITLES_KY = ['Салам, JavaScript!', 'Менин биринчи сайтым', 'Код күчтүү!', 'Кош келиңиз!', 'Сыйкырдуу барак', 'Мен коддой алам!'];
const COLLS_KY = [
  { arr: 'fruits', one: 'fruit', title: 'Жемиш себети', items: ['алма', 'өрүк', 'жүзүм', 'алмурут', 'шабдалы', 'кулпунай'] },
  { arr: 'animals', one: 'animal', title: 'Жаныбарлар', items: ['ат', 'төө', 'кой', 'бүркүт', 'илбирс', 'кулжа'] },
  { arr: 'cities', one: 'city', title: 'Шаарлар', items: ['Бишкек', 'Ош', 'Нарын', 'Талас', 'Каракол', 'Баткен'] },
  { arr: 'games', one: 'game', title: 'Улуттук оюндар', items: ['көк бөрү', 'ордо', 'тогуз коргоол', 'кыз куумай', 'эр эңиш'] },
];
const GREET_RU = ['Привет, мир!', 'Доброе утро!', 'Я программист', 'Писать код интересно!', 'Кыргызстан красивый', 'JavaScript классный', 'Сегодня хороший день', 'Я учусь'];
const TITLES_RU = ['Привет, JavaScript!', 'Мой первый сайт', 'Код — сила!', 'Добро пожаловать!', 'Волшебная страница', 'Я умею кодить!'];
const COLOR_RU = { 'кызыл': 'красным', 'кызгылт сары': 'оранжевым', 'көгүш-кызгылт': 'сине-фиолетовым', 'жашыл-көк': 'сине-зелёным', 'кочкул кызыл': 'малиновым', 'ачык кызгылт': 'ярко-розовым', 'алтын': 'золотым', 'жашыл': 'зелёным', 'көк': 'синим', 'кызгылт көк': 'фиолетовым' };
const COLLS_RU = [
  { arr: 'fruits', one: 'fruit', title: 'Корзина фруктов', items: ['яблоко', 'абрикос', 'виноград', 'груша', 'персик', 'клубника'] },
  { arr: 'animals', one: 'animal', title: 'Животные', items: ['конь', 'верблюд', 'овца', 'беркут', 'барс', 'архар'] },
  { arr: 'cities', one: 'city', title: 'Города', items: ['Бишкек', 'Ош', 'Нарын', 'Талас', 'Каракол', 'Баткен'] },
  { arr: 'games', one: 'game', title: 'Национальные игры', items: ['кок-бору', 'ордо', 'тогуз коргоол', 'кыз куумай', 'эр эниш'] },
];
const lp = (ky, ru) => new Proxy([], { get: (_, k) => (LG === 'ru' ? ru() : ky)[k], has: (_, k) => k in ky });
const GREET = lp(GREET_KY, () => GREET_RU), TITLES = lp(TITLES_KY, () => TITLES_RU), COLLS = lp(COLLS_KY, () => COLLS_RU), COLORS = lp(COLORS_KY, () => COLORS_KY.map(([c, n]) => [c, COLOR_RU[n] || n]));
const E = s => ({ el: s }), F = s => ({ fn: s });
const TOPIC_SHORT_KY = ['console', 'let', 'querySelector', 'style', 'click', 'function', 'for', 'массив', 'анимация', 'if / else', 'keydown', 'мини-оюн'];
const TOPIC_SHORT_RU = ['console', 'let', 'querySelector', 'style', 'click', 'function', 'for', 'массив', 'анимация', 'if / else', 'keydown', 'мини-игра'];
const TOPIC_SHORT = new Proxy([], { get: (_, k) => (getLang() === 'ru' ? TOPIC_SHORT_RU : TOPIC_SHORT_KY)[k] });

const TEMPLATES = [
(r) => {
  const [g1, g2] = r.shuffle(GREET.slice()).slice(0, 2);
  const a = r.int(2, 20), b = r.int(2, 12), op = r.pick(['+', '-', '*']), res = op === '+' ? a + b : op === '-' ? a - b : a * b;
  const items = r.shuffle([
    { c: `console.log('${g1}');`, out: g1, info: tx(`Консолго «${g1}» деген текстти жазат. Тырмакча бул текст экенин билдирет.`, `Пишет в консоль текст «${g1}». Кавычки показывают, что это текст.`) },
    { c: `console.log(${a} ${op} ${b});`, out: String(res), info: tx(`Адегенде ${a} ${op} ${b} эсептелет, анан жыйынтыгы ${res} Консолго чыгат.${op === '*' ? ' * — көбөйтүү белгиси.' : ''}`, `Сначала считается ${a} ${op} ${b}, потом результат ${res} выводится в консоль.${op === '*' ? ' * — знак умножения.' : ''}`) },
    { c: `console.log('${g2}');`, out: g2, info: tx('Дагы бир текст сабы. Ар бир console.log жаңы сапка жазат.', 'Ещё одна строка текста. Каждый console.log пишет с новой строки.') },
  ]);
  return {
    title: r.pick([tx('Консолго салам', 'Привет консоли'), tx('Консоль сүйлөйт', 'Консоль говорит'), tx('Биринчи буйруктар', 'Первые команды')]), goal: tx('Консолго үч сапты так ушул ирет менен чыгар.', 'Выведи в консоль три строки ровно в этом порядке.'), expect: items.map(i => i.out),
    concept: tx('<code>console.log(...)</code> кашаанын ичиндегини Консолго жазат. Текст тырмакчада жазылат: <code>\'Салам\'</code>. Сандар тырмакчасыз жазылат, ошондо JavaScript аларды эсептейт: <code>+</code> кошуу, <code>-</code> кемитүү, <code>*</code> көбөйтүү.', '<code>console.log(...)</code> пишет в консоль то, что в скобках. Текст пишут в кавычках: <code>\'Привет\'</code>. Числа пишут без кавычек — тогда JavaScript их считает: <code>+</code> сложение, <code>-</code> вычитание, <code>*</code> умножение.'),
    html: tx('<!-- HTML керек эмес. console.log жазгандын\n     баары Консоль панелине чыгат. -->', '<!-- HTML не нужен. Всё, что пишет console.log,\n     появится на панели «Консоль». -->'),
    stage: tx('<div class="look"><span class="big">Натыйжа Консолдо чыгат</span><span>Консоль панелин кара</span><span class="down"></span></div>', '<div class="look"><span class="big">Результат появится в консоли</span><span>Смотри на панель «Консоль»</span><span class="down"></span></div>'),
    lines: items.map(({ c, info }) => ({ c, info })),
    extra: [
      { c: `console.log(${g1});`, err: 'SyntaxError: missing ) after argument list', why: tx('Тырмакча жок! Тырмакчасыз JavaScript сөздөрдү текст эмес, буйрук деп ойлоп, түшүнбөй калат.', 'Нет кавычек! Без кавычек JavaScript считает слова не текстом, а командой, и не понимает их.') },
      { c: `console.log('${a} ${op} ${b}');`, out: `${a} ${op} ${b}`, why: tx('Мисал тырмакчанын ичинде, ошондуктан ал жөн гана текст. Эсептелбейт, ошол бойдон чыгат.', 'Пример в кавычках, поэтому это просто текст. Он не вычисляется и выводится как есть.') },
      { c: `Console.log('${g2}');`, err: 'ReferenceError: Console is not defined', why: tx('JavaScript чоң жана кичине тамгаларды айырмалайт. console кичине тамга менен жазылат.', 'JavaScript различает большие и маленькие буквы. console пишется с маленькой.') },
      { c: `console.lg('${g1}');`, err: 'TypeError: console.lg is not a function', why: tx('Буйруктун аты туура эмес жазылды. Туурасы: log.', 'Имя команды написано неправильно. Правильно: log.') },
    ],
    hint: tx('Консолдогу саптардын ирети «Консолго чыгышы керек» деген жердегидей болушу керек.', 'Порядок строк в консоли должен быть как в блоке «В консоль должно вывестись».'), learned: ['console.log', tx("'текст'", "'текст'"), '+ - *'],
    *trace() { for (let i = 0; i < 3; i++) yield { l: i, log: items[i].out }; },
  };
},
(r) => {
  const n = r.pick(NAMES), a = r.int(7, 15), inc = r.int(1, 3), age = a + inc;
  return {
    title: r.pick([tx('Өзгөрмөлөр', 'Переменные'), tx('Эс тутум кутучалары', 'Коробки памяти'), tx('let менен иштөө', 'Работа с let')]), goal: tx(`Атты жана жашты өзгөрмөлөргө сакта. Жашты ${inc}гө көбөйтүп, сүйлөм кылып Консолго чыгар.`, `Сохрани имя и возраст в переменные. Увеличь возраст на ${inc} и выведи предложение в консоль.`), expect: [tx(`${n} ${age} жашта`, `${n}: ${age} лет`)],
    concept: tx('Өзгөрмө — аты жазылган кутуча, ичинде маани сакталат. <code>let age = 12;</code> «age кутучасын жасап, ичине 12 сал» дегенди билдирет. <code>age = age + 1</code> маанини өзгөртөт. <code>const</code> кутучасын өзгөртүүгө болбойт. Тексттерди <code>+</code> менен бириктирсе болот.', 'Переменная — коробка с именем, в ней хранится значение. <code>let age = 12;</code> значит «создай коробку age и положи в неё 12». <code>age = age + 1</code> меняет значение. Коробку <code>const</code> менять нельзя. Тексты можно склеивать через <code>+</code>.'),
    html: tx('<!-- HTML жок. «Өзгөрмөлөр» панелин кара:\n     кутучалар ошол жерде пайда болот. -->', '<!-- HTML нет. Смотри на панель «Переменные»:\n     там появятся коробки. -->'),
    stage: tx('<div class="look"><span class="big">Өзгөрмөлөр менен Консолду кара</span><span class="down"></span></div>', '<div class="look"><span class="big">Смотри на переменные и консоль</span><span class="down"></span></div>'),
    lines: [
      { c: `let name = '${n}';`, info: tx(`name деген кутуча жасап, ичине '${n}' деген текстти салат.`, `Создаёт коробку name и кладёт в неё текст '${n}'.`), g: 1 },
      { c: `let age = ${a};`, info: tx(`age кутучасына ${a} санын салат. let болгондуктан кийин өзгөртсө болот.`, `Кладёт в коробку age число ${a}. Это let, поэтому потом можно менять.`), g: 1 },
      { c: `age = age + ${inc};`, info: tx(`age'тин маанисин алып (${a}), ага ${inc} кошот да, жыйынтыгын (${age}) кайра age'ке салат.`, `Берёт значение age (${a}), прибавляет ${inc} и кладёт результат (${age}) обратно в age.`) },
      { c: tx("console.log(name + ' ' + age + ' жашта');", "console.log(name + ': ' + age + ' лет');"), info: tx(`Бөлүктөрдү бириктирет: '${n}' + ' ' + ${age} + ' жашта'.`, `Склеивает части: '${n}' + ': ' + ${age} + ' лет'.`) },
    ],
    extra: [
      { c: `const age = ${a};`, err: 'TypeError: Assignment to constant variable.', why: tx("const кутучанын маанисин өзгөртүүгө болбойт, ал эми биз age'ти өзгөртөбүз. let керек.", "Значение коробки const менять нельзя, а мы меняем age. Нужен let.") },
      { c: tx("console.log('name' + ' ' + age + ' жашта');", "console.log('name' + ': ' + age + ' лет');"), out: tx(`name ${age} жашта`, `name: ${age} лет`), why: tx("'name' тырмакчада турат, ошондуктан ал жөн гана «name» деген текст. Өзгөрмөнү тырмакчасыз жаз.", "'name' в кавычках, поэтому это просто текст «name». Переменную пиши без кавычек.") },
      { c: `let age = '${a}';`, out: tx(`${n} ${a}${inc} жашта`, `${n}: ${a}${inc} лет`), why: tx(`'${a}' тырмакчада, демек ал сан эмес, текст. Текстке ${inc} кошулбайт, улап жазылат: '${a}${inc}'!`, `'${a}' в кавычках, значит это не число, а текст. ${inc} к тексту не прибавляется, а дописывается: '${a}${inc}'!`) },
      { c: `Let name = '${n}';`, err: "SyntaxError: Unexpected identifier 'name'", why: tx('let кичине тамга менен жазылат. JavaScript чоң-кичине тамганы айырмалайт.', 'let пишется с маленькой буквы. JavaScript различает большие и маленькие буквы.') },
    ],
    hint: tx('Адегенде кутучаларды жаса, анан жашты өзгөрт, эң аягында Консолго чыгар.', 'Сначала создай коробки, потом измени возраст, в самом конце выведи в консоль.'), learned: ['let', 'const', '=', tx('текст + текст', 'текст + текст')],
    *trace() { yield { l: 0, v: { name: n } }; yield { l: 1, v: { age: a } }; yield { l: 2, v: { age }, note: tx(`${a} + ${inc} = ${age}. Кутучанын ичи жаңыланды!`, `${a} + ${inc} = ${age}. Содержимое коробки обновилось!`) }; yield { l: 3, log: tx(`${n} ${age} жашта`, `${n}: ${age} лет`) }; },
  };
},
(r) => {
  const id = r.pick(['title', 'heading', 'hello']), txt = r.pick(TITLES), [col, colK] = r.pick(COLORS);
  return {
    title: r.pick([tx('Текстти өзгөрт', 'Измени текст'), tx('Аталышты алмаштыр', 'Замени заголовок'), tx('Барак менен сүйлөшүү', 'Разговор со страницей')]), goal: tx(`Аталышты «${txt}» кылып алмаштыр жана түсүн ${colK} кыл.`, `Замени заголовок на «${txt}» и сделай его цвет ${colK}.`),
    concept: tx(`<code>document.querySelector('#${id}')</code> барактан <code>id="${id}"</code> болгон элементти таап берет. Аны өзгөрмөгө сактайбыз. <code>textContent</code> ичиндеги текстти, <code>style.color</code> түсүн өзгөртөт.`, `<code>document.querySelector('#${id}')</code> находит на странице элемент с <code>id="${id}"</code>. Сохраняем его в переменную. <code>textContent</code> меняет текст внутри, <code>style.color</code> — цвет.`),
    html: tx(`<h1 id="${id}">Салам!</h1>\n<p id="msg">Бул барак JavaScript күтүп турат</p>`, `<h1 id="${id}">Привет!</h1>\n<p id="msg">Эта страница ждёт JavaScript</p>`),
    lines: [
      { c: `const ${id} = document.querySelector('#${id}');`, info: tx(`id="${id}" болгон элементти таап, ${id} кутучасына сактайт.`, `Находит элемент с id="${id}" и сохраняет в коробку ${id}.`) },
      { c: `${id}.textContent = '${txt}';`, info: tx('Элементтин ичиндеги текстти алмаштырат.', 'Заменяет текст внутри элемента.'), g: 1 },
      { c: `${id}.style.color = '${col}';`, info: tx(`Тексттин түсүн ${col} кылат. style аркылуу CSS касиеттери өзгөрөт.`, `Делает цвет текста ${col}. Через style меняются CSS-свойства.`), g: 1 },
    ],
    extra: [
      { c: `${id}.text = '${txt}';`, warn: tx('Эч нерсе өзгөргөн жок...', 'Ничего не изменилось...'), why: tx('Элементтин text деген касиети жок. Ката чыкпайт, бирок экранда эч нерсе өзгөрбөйт. Туурасы: textContent.', 'У элемента нет свойства text. Ошибки не будет, но на экране ничего не изменится. Правильно: textContent.') },
      { c: `const ${id} = '#${id}';`, err: "TypeError: Cannot set properties of undefined (setting 'color')", why: tx(`Бул жөн гана '#${id}' деген текст, барактагы элемент эмес. querySelector керек.`, `Это просто текст '#${id}', а не элемент страницы. Нужен querySelector.`) },
      { c: `const ${id} = document.querySelector('.${id}');`, err: "TypeError: Cannot set properties of null (setting 'textContent')", why: tx('Чекит (.) класс боюнча издейт. id боюнча издөө үчүн # керек. Элемент табылбай, null болуп калды.', 'Точка (.) ищет по классу. Для поиска по id нужен #. Элемент не нашёлся — получился null.') },
      { c: `${id}.textcontent = '${txt}';`, warn: tx('Эч нерсе өзгөргөн жок...', 'Ничего не изменилось...'), why: tx('textContent ортосундагы C чоң тамга менен жазылат. Чоң-кичине тамга маанилүү!', 'C в середине textContent пишется с большой буквы. Регистр важен!') },
    ],
    hint: tx('Элементти адегенде табыш керек. Андан кийин гана аны өзгөртсө болот.', 'Сначала элемент нужно найти. Только потом его можно менять.'), learned: ['querySelector', 'textContent', 'style.color'],
    *trace(S) {
      yield { l: 0, v: { [id]: E('h1#' + id) }, note: tx('Элемент табылды! Өзгөрмөдө эми барактагы h1 турат.', 'Элемент найден! В переменной теперь h1 со страницы.') };
      yield { l: 1, fx: () => { const t = S.q('h1'); t.textContent = txt; S.pop(t); } };
      yield { l: 2, fx: () => { S.q('h1').style.color = col; } };
    },
  };
},
(r) => {
  const [col, colK] = r.pick(COLORS), rad = r.pick(['50%', '50%', '28px']), size = r.int(11, 15) * 10;
  return {
    title: r.pick([tx('Стиль менен сыйкыр', 'Волшебство стилей'), tx('Чарчыны өзгөрт', 'Измени квадрат'), tx('CSS JavaScript аркылуу', 'CSS через JavaScript')]), goal: tx(`Чарчыны ${colK} кыл, бурчтарын ${rad === '50%' ? 'тегерект' : 'жумшарт'} жана ${size}px чоңдукка жеткир.`, `Сделай квадрат ${colK}, ${rad === '50%' ? 'скругли углы до круга' : 'смягчи углы'} и доведи размер до ${size}px.`),
    concept: tx("Ар бир элементтин <code>style</code> касиети бар. Ал CSS менен бирдей, бир гана айырма бар: дефистин ордуна чоң тамга жазылат: <code>border-radius</code> → <code>borderRadius</code>. Өлчөмдөр текст катары жазылат: <code>'140px'</code>.", "У каждого элемента есть свойство <code>style</code>. Оно как CSS, с одной разницей: вместо дефиса пишут большую букву: <code>border-radius</code> → <code>borderRadius</code>. Размеры пишут текстом: <code>'140px'</code>."),
    html: '<div id="box">\n  <div class="face"><i></i></div>\n</div>',
    lines: [
      { c: "const box = document.querySelector('#box');", info: tx('Чарчыны таап, box кутучасына сактайт.', 'Находит квадрат и сохраняет в коробку box.') },
      { c: `box.style.background = '${col}';`, info: tx(`Фонун ${colK} кылат.`, `Делает фон ${colK}.`), g: 1 },
      { c: `box.style.borderRadius = '${rad}';`, info: rad === '50%' ? tx('Бурчтарын 50% тегеректейт, чарчы тегерекке айланат.', 'Скругляет углы на 50% — квадрат становится кругом.') : tx('Бурчтарын 28 пикселге тегеректейт.', 'Скругляет углы на 28 пикселей.'), g: 1 },
      { c: `box.style.width = '${size}px';`, info: tx(`Туурасын ${size} пиксел кылат.`, `Делает ширину ${size} пикселей.`), g: 1 },
      { c: `box.style.height = '${size}px';`, info: tx(`Бийиктигин ${size} пиксел кылат.`, `Делает высоту ${size} пикселей.`), g: 1 },
    ],
    extra: [
      { c: `box.style.border-radius = '${rad}';`, err: 'SyntaxError: Invalid left-hand side in assignment', why: tx('JavaScript дефисти минус деп түшүнөт. Ошондуктан borderRadius деп жазылат.', 'JavaScript понимает дефис как минус. Поэтому пишут borderRadius.') },
      { c: `box.style.width = ${size}px;`, err: 'SyntaxError: Invalid or unexpected token', why: tx(`${size}px тырмакчасыз жазылса, JavaScript түшүнбөйт. Тырмакча керек: '${size}px'.`, `Без кавычек ${size}px JavaScript не понимает. Нужны кавычки: '${size}px'.`) },
      { c: `box.style.background = ${col};`, err: `ReferenceError: ${col} is not defined`, why: tx(`Тырмакча жок болгондуктан ${col} өзгөрмө деп ойлонулду. Түс текст катары жазылат.`, `Кавычек нет, поэтому ${col} приняли за переменную. Цвет пишут текстом.`) },
      { c: `box.style.width = '${size}';`, warn: tx('Туурасы өзгөргөн жок...', 'Ширина не изменилась...'), why: tx('Өлчөм бирдигин (px) жазуу керек. Бирдиги жок болсо браузер маанини четке кагат.', 'Нужно писать единицу (px). Без единицы браузер отклоняет значение.') },
    ],
    hint: tx('Элементти тапкан сап биринчи турат. Калган төртөөнүн иретинин мааниси жок.', 'Строка, которая находит элемент, стоит первой. Порядок остальных четырёх не важен.'), learned: ['style', 'borderRadius', "'px'"],
    *trace(S) {
      const b = () => S.q('#box');
      yield { l: 0, v: { box: E('div#box') } };
      yield { l: 1, fx: () => b().style.background = col };
      yield { l: 2, fx: () => b().style.borderRadius = rad };
      yield { l: 3, fx: () => b().style.width = size + 'px' };
      yield { l: 4, fx: () => b().style.height = size + 'px', note: tx('Ар бир сап бир касиетти өзгөрттү!', 'Каждая строка изменила одно свойство!') };
    },
  };
},
(r) => {
  const label = r.pick(tx(['Бас мени!', 'Лайк', 'Кошуу', '+ Упай'], ['Нажми меня!', 'Лайк', 'Добавить', '+ Очко'])), st = r.pick([1, 2, 3, 4, 5, 10, 20]);
  return {
    title: r.pick([tx('Баскычты бастыр', 'Нажми кнопку'), tx('Эсептегич', 'Счётчик'), tx('Click окуясы', 'Событие click')]), goal: tx(`Баскыч басылган сайын сан ${st}гө көбөйгөн эсептегич жаса.`, `Сделай счётчик, который увеличивается на ${st} при каждом нажатии кнопки.`),
    concept: tx("Окуя (event) — колдонуучу бир нерсе кылган учур. <code>btn.addEventListener('click', () => { ... })</code> баскычка «басылганда ушул кодду аткар» деп үйрөтөт. Ичиндеги код дароо иштебейт, баскыч басылган сайын иштейт.", "Событие (event) — момент, когда пользователь что-то сделал. <code>btn.addEventListener('click', () => { ... })</code> учит кнопку: «при нажатии выполни этот код». Код внутри работает не сразу, а при каждом нажатии."),
    html: `<button id="btn" class="demo">${label}</button>\n<p id="out">0</p>`,
    lines: [
      { c: "const btn = document.querySelector('#btn');", info: tx('Баскычты таап, btn кутучасына сактайт.', 'Находит кнопку и сохраняет в коробку btn.'), g: 1 },
      { c: "const out = document.querySelector('#out');", info: tx('Санды көрсөткөн элементти табат.', 'Находит элемент, который показывает число.'), g: 1 },
      { c: 'let count = 0;', info: tx('Эсептегич 0дөн башталат. let, анткени кийин өзгөрөт.', 'Счётчик начинается с 0. let — потому что потом меняется.'), g: 1 },
      { c: "btn.addEventListener('click', () => {", info: tx('Баскычка «басылганда ичиндегини аткар» дейт.', 'Говорит кнопке: «при нажатии выполни содержимое».') },
      { c: `count = count + ${st};`, i: 1, info: tx(`count ${st}гө көбөйөт.`, `count увеличивается на ${st}.`) },
      { c: 'out.textContent = count;', i: 1, info: tx('Жаңы санды экранга жазат.', 'Пишет новое число на экран.') },
      { c: '});', info: tx('Окуянын функциясын жабат.', 'Закрывает функцию события.') },
    ],
    extra: [
      { c: 'const count = 0;', err: 'TypeError: Assignment to constant variable.', why: tx('const кутучаны өзгөртүүгө болбойт, ал эми count ар бир басылганда өзгөрөт. let керек.', 'Коробку const менять нельзя, а count меняется при каждом нажатии. Нужен let.') },
      { c: "btn.addEventListener('press', () => {", warn: tx('Баскыч басылат, бирок эч нерсе болбойт...', 'Кнопка нажимается, но ничего не происходит...'), why: tx("'press' деген окуя жок. Басуу окуясы 'click' деп аталат.", "События 'press' нет. Событие нажатия называется 'click'.") },
      { c: "out.textContent = 'count';", warn: tx('Экранда «count» деген сөз чыгып калды...', 'На экране появилось слово «count»...'), why: tx("'count' тырмакчада, демек текст. Өзгөрмөнүн маанисин алыш үчүн тырмакчасыз жаз.", "'count' в кавычках — значит текст. Чтобы взять значение переменной, пиши без кавычек.") },
      { c: "btn.addEventListener('click') {", err: "SyntaxError: Unexpected token '{'", why: tx("addEventListener'ге окуянын аты гана эмес, функция да берилиши керек: () => {", "В addEventListener нужно передать не только имя события, но и функцию: () => {") },
    ],
    hint: tx('Адегенде даярдык, анан окуя. Ичинде: адегенде эсепте, анан көрсөт.', 'Сначала подготовка, потом событие. Внутри: сначала посчитай, потом покажи.'), learned: ['addEventListener', "'click'", '() => { }'],
    after: tx('Эми натыйжадагы баскычты бас! Кайсы саптар иштегенин редактордон кара.', 'Теперь нажми кнопку в результате! Смотри в редакторе, какие строки работают.'),
    *trace() { yield { l: 0, v: { btn: E('button#btn') } }; yield { l: 1, v: { out: E('p#out') } }; yield { l: 2, v: { count: 0 } }; yield { l: 3, note: tx('Баскыч угуп турат. Ичиндеги саптар баскыч басылганда гана иштейт!', 'Кнопка слушает. Строки внутри работают только при нажатии!') }; yield { l: 6 }; },
    live(S, R) {
      let count = 0; const btn = S.q('#btn'), out = S.q('#out');
      btn.addEventListener('click', () => { count += st; out.textContent = count; S.pop(out); sfx.tick(); R.flash([{ l: 3, note: tx('click болду! Ичиндеги код иштеп жатат...', 'Был click! Код внутри работает...') }, { l: 4, v: { count } }, { l: 5 }]); });
    },
  };
},
(r) => {
  const fn = r.pick(['grow', 'bigger', 'magic', 'change', 'paint']), sc = r.pick([1.3, 1.4, 1.5, 1.6]), [col, colK] = r.pick(COLORS);
  return {
    title: r.pick([tx('Өзүңдүн функцияң', 'Твоя функция'), tx('Функция түз', 'Создай функцию'), tx('Сыйкырдуу функция', 'Волшебная функция')]), goal: tx(`Элементти ${sc} эсе чоңойтуп, ${colK} кылган ${fn} функциясын түзүп, аны чакыр.`, `Создай функцию ${fn}, которая увеличивает элемент в ${sc} раза и делает его ${colK}, и вызови её.`),
    concept: tx(`Функция — атын коюп сактап койгон буйруктар тобу. <code>function ${fn}(el) { ... }</code> аны түзөт, бирок иштетпейт. <code>el</code> — параметр. <code>${fn}(box)</code> деп чакырганда гана иштейт, ошондо el = box болот.`, `Функция — группа команд, сохранённая под именем. <code>function ${fn}(el) { ... }</code> создаёт её, но не запускает. <code>el</code> — параметр. Она работает только при вызове <code>${fn}(box)</code>, тогда el = box.`),
    html: '<div id="box">\n  <div class="face"><i></i></div>\n</div>',
    lines: [
      { c: "const box = document.querySelector('#box');", info: tx('Чарчыны таап, box кутучасына сактайт.', 'Находит квадрат и сохраняет в коробку box.') },
      { c: `function ${fn}(el) {`, info: tx(`${fn} функциясын түзөт. el — ага бериле турган элемент. Азырынча эч нерсе иштебейт!`, `Создаёт функцию ${fn}. el — элемент, который ей передадут. Пока ничего не работает!`) },
      { c: `el.style.transform = 'scale(${sc})';`, i: 1, info: tx(`Элементти ${sc} эсе чоңойтот.`, `Увеличивает элемент в ${sc} раза.`), g: 1 },
      { c: `el.style.background = '${col}';`, i: 1, info: tx(`Элементти ${colK} кылат.`, `Делает элемент ${colK}.`), g: 1 },
      { c: '}', info: tx('Функцияны жабат.', 'Закрывает функцию.') },
      { c: `${fn}(box);`, info: tx("Функцияны чакырып, ага box'ту берет. Ичиндеги код ушул учурда иштейт.", "Вызывает функцию и передаёт ей box. Код внутри работает именно сейчас.") },
    ],
    extra: [
      { c: `${fn};`, warn: tx('Эч нерсе болгон жок...', 'Ничего не произошло...'), why: tx(`Кашаа жок болсо функция чакырылбайт. ${fn}(box) деп жазуу керек.`, `Без скобок функция не вызывается. Нужно писать ${fn}(box).`) },
      { c: `function ${fn}() {`, err: 'ReferenceError: el is not defined', why: tx('Кашаада el жок. Анда функциянын ичинде el белгисиз болуп калат.', 'В скобках нет el. Тогда внутри функции el неизвестна.') },
      { c: `${fn}(#box);`, err: 'SyntaxError: Invalid or unexpected token', why: tx("#box — бул CSS тандагыч, JavaScript'те өзгөрмөнүн аты эмес. box деп жаз.", "#box — это CSS-селектор, а не имя переменной в JavaScript. Пиши box.") },
      { c: `Function ${fn}(el) {`, err: 'SyntaxError: Unexpected identifier', why: tx('function кичине тамга менен жазылат.', 'function пишется с маленькой буквы.') },
    ],
    hint: tx('Адегенде функция түзүлөт, анан чакырылат. Ичиндеги саптар оңго жылдырылган.', 'Сначала функцию создают, потом вызывают. Строки внутри сдвинуты вправо.'), learned: ['function', tx('параметр', 'параметр'), tx('чакыруу()', 'вызов()')],
    *trace(S) {
      yield { l: 0, v: { box: E('div#box') } };
      yield { l: 1, v: { [fn]: F(fn + '(el)') }, note: tx('Функция эске сакталды, бирок азырынча иштеген жок!', 'Функция запомнена, но пока не работала!') };
      yield { l: 4, note: tx('Функциянын ичин өткөрүп жибердик.', 'Тело функции пропустили.') };
      yield { l: 5, note: tx(`${fn}(box) чакырылды! Функциянын ичине секиребиз, el = box.`, `${fn}(box) вызвана! Прыгаем внутрь функции, el = box.`), v: { el: E('div#box') } };
      yield { l: 2, fx: () => S.q('#box').style.transform = `scale(${sc})` };
      yield { l: 3, fx: () => S.q('#box').style.background = col };
      yield { l: 4, note: tx('Функция бүттү. Программа чакырган жерге кайтты.', 'Функция закончилась. Программа вернулась туда, где её вызвали.'), v: { el: undefined } };
    },
  };
},
(r) => {
  const n = r.int(3, 9);
  return {
    title: r.pick(['Жылдыздуу асман', 'for цикли', 'Кайтала!']), goal: `for циклин колдонуп асманга ${n} жылдыз кош.`,
    concept: `Цикл бир кодду бир нече жолу кайталайт. <code>for (let i = 0; i < ${n}; i++)</code>: i 0дөн башталат, i < ${n} чын болгонго чейин уланат, ар кадамда i++ i'ни бирге көбөйтөт. <code>createElement</code> жаңы элемент жаратат, <code>append</code> аны баракка кошот.`,
    html: '<div id="sky"></div>',
    lines: [
      { c: "const sky = document.querySelector('#sky');", info: 'Асманды табат.' },
      { c: `for (let i = 0; i < ${n}; i++) {`, info: `Ичиндегини ${n} жолу кайталайт: i = 0, 1 ... ${n - 1}.` },
      { c: "const star = document.createElement('div');", i: 1, info: 'Жаңы бош div жаратат. Ал азырынча көрүнбөйт.' },
      { c: "star.className = 'star';", i: 1, info: "'star' классын берет. CSS аны жылдыз кылып тартат." },
      { c: 'sky.append(star);', i: 1, info: 'Жылдызды асманга кошот. Ушундан кийин гана экранда көрүнөт.' },
      { c: '}', info: 'Циклди жабат. Программа кайра шартты текшерүүгө кетет.' },
    ],
    extra: [
      { c: `for (let i = 0; i > ${n}; i++) {`, warn: 'Цикл бир да жолу иштеген жок...', why: `0 > ${n} жалган. Шарт башынан жалган болсо, цикл эч качан иштебейт.` },
      { c: "const star = document.createElement('star');", warn: 'Элемент пайда болду, бирок жылдыз эмес...', why: "'star' деген HTML тег жок. div жаратып, класс беребиз." },
      { c: `for (let i = 0; i < ${n}; i--) {`, err: 'Браузер катып калды: цикл эч качан бүтпөйт!', why: `i-- i'ни азайтат, ошондуктан ал эч качан ${n}ге жетпейт. Чексиз цикл! i++ керек.` },
      { c: "sky.append('star');", warn: 'Асманда «star» деген сөздөр чыгып калды...', why: "'star' тырмакчада, демек текст. Жараткан элементти кошуу үчүн тырмакчасыз star деп жаз." },
    ],
    hint: 'Циклдин ичи: жарат → класс бер → асманга кош.', learned: ['for', 'i++', 'createElement', 'append'],
    *trace(S) {
      yield { l: 0, v: { sky: E('div#sky') } };
      for (let i = 0; i < n; i++) {
        const ms = i >= 2 && S.speed < 2 ? 90 : undefined;
        yield { l: 1, v: { i }, note: i < 2 ? `i = ${i}. ${i} < ${n} чынбы? Ооба, ичине киребиз.` : (i === 2 ? 'Ушинтип кайталана берет... тездетем.' : null), ms };
        yield { l: 2, v: { star: E('div') }, ms };
        yield { l: 3, v: { star: E('div.star') }, ms };
        yield { l: 4, fx: () => { const s = document.createElement('div'); s.className = 'star'; S.q('#sky').append(s); sfx.tick(); }, ms };
        yield { l: 5, ms };
      }
      yield { l: 1, v: { i: n }, note: `i = ${n}. ${n} < ${n} жалган! Цикл токтоду.` };
    },
  };
},
(r) => {
  const C = r.pick(COLLS), k = r.int(3, Math.min(5, C.items.length)), items = r.shuffle(C.items.slice()).slice(0, k);
  const cols = ['#ff5468', '#ff9a3d', '#9b5cff', '#c6d84a', '#3db8ff'];
  const arrLit = '[' + items.map(x => `'${x}'`).join(', ') + ']';
  return {
    title: C.title, goal: `${C.arr} массивиндеги ар бир элемент үчүн тизмеге сап кош жана канча экенин Консолго чыгар.`, expect: [`Баары: ${k}`],
    concept: `Массив — көп маанини бир кутучада ирети менен сактоо. Ал төрт бурчтуу кашаа менен жазылат: <code>['a', 'b']</code>. <code>for (const ${C.one} of ${C.arr})</code> массивдин ар бир элементи боюнча бирден өтөт. <code>.length</code> элементтердин санын берет.`,
    html: `<h3>${C.title}</h3>\n<ul id="list"></ul>`,
    lines: [
      { c: "const list = document.querySelector('#list');", info: 'Бош тизмени табат.', g: 1 },
      { c: `const ${C.arr} = ${arrLit};`, info: `${k} элементтен турган массив түзөт.`, g: 1 },
      { c: `for (const ${C.one} of ${C.arr}) {`, info: `Ар бир элемент үчүн ичиндегини бир жолу аткарат. ${C.one} ар кадамда кийинкисине алмашат.` },
      { c: "const li = document.createElement('li');", i: 1, info: 'Тизмеге жаңы сап (li) жаратат.' },
      { c: `li.textContent = ${C.one};`, i: 1, info: 'Ага азыркы элементти жазат.' },
      { c: 'list.append(li);', i: 1, info: 'Сапты тизмеге кошот.' },
      { c: '}', info: 'Циклди жабат.' },
      { c: `console.log('Баары: ' + ${C.arr}.length);`, info: `${C.arr}.length = ${k}.` },
    ],
    extra: [
      { c: `const ${C.arr} = ${items.slice(0, 3).map(x => `'${x}'`).join(', ')};`, err: 'SyntaxError: Unexpected string', why: 'Массив төрт бурчтуу кашаа [ ] менен жазылат.' },
      { c: `li.textContent = ${C.arr};`, warn: 'Ар бир сапта бүт массив турат...', why: `${C.arr} — бүтүн массив. Бизге ар бир кадамда бир элемент керек: ${C.one}.` },
      { c: `console.log('Баары: ' + ${C.arr}.lenght);`, out: 'Баары: undefined', why: 'lenght туура эмес жазылган, туурасы length. Мындай касиет жок болгондуктан undefined чыкты.' },
      { c: `for (const ${C.one} in ${C.arr}) {`, warn: 'Тизмеде 0, 1, 2 деген сандар чыкты...', why: 'for...in элементтерди эмес, алардын номерлерин берет. Элементтердин өзү үчүн for...of керек.' },
    ],
    hint: 'Адегенде тизме менен массив, анан цикл. Санаган сап эң аягында.', learned: ['[ массив ]', 'for...of', '.length'],
    *trace(S) {
      yield { l: 0, v: { list: E('ul#list') } };
      yield { l: 1, v: { [C.arr]: items }, note: `Массив түзүлдү: бир кутучада ${k} элемент.` };
      for (let j = 0; j < k; j++) {
        yield { l: 2, v: { [C.one]: items[j] }, note: j < 2 ? `${j + 1}-кадам: ${C.one} = '${items[j]}'` : null };
        yield { l: 3, v: { li: E('li') } };
        yield { l: 4, v: { li: E('li: ' + items[j]) } };
        yield { l: 5, fx: () => { const li = document.createElement('li'); li.textContent = items[j]; li.style.setProperty('--c', cols[j % 5]); S.q('#list').append(li); sfx.tick(); } };
        yield { l: 6 };
      }
      yield { l: 7, log: `Баары: ${k}`, note: 'Массив бүттү. Цикл токтоп, программа уланды.' };
    },
  };
},
(r) => {
  const dx = r.pick([2, 3, 4, 5]), lim = r.pick([200, 240, 260]);
  return {
    title: r.pick(['Тоголонгон топ', 'Анимация', 'Кадр артынан кадр']), goal: `Топту requestAnimationFrame менен оңго жылдыр: ар кадрда ${dx} пиксел, x ${lim}гө жеткенче.`,
    concept: "Анимация — бат-баттан алмашкан сүрөттөр. <code>requestAnimationFrame(step)</code> браузерге «кийинки кадрда step'ти чакыр» дейт. Бул секундасына болжол менен 60 жолу болот. step ичинде x чоңоёт, топ жылат жана step өзүн кайра чакырат.",
    html: '<div id="track">\n  <div id="ball"></div>\n</div>', stageExtra: '<p class="xread">x = <span id="xv">0</span></p>',
    lines: [
      { c: "const ball = document.querySelector('#ball');", info: 'Топту табат.', g: 1 },
      { c: 'let x = 0;', info: 'Топтун орду, 0дөн башталат.', g: 1 },
      { c: 'function step() {', info: 'Бир кадрда эмне болорун айткан функция.' },
      { c: `x = x + ${dx};`, i: 1, info: `Ар кадрда x ${dx}кө чоңоёт.` },
      { c: "ball.style.left = x + 'px';", i: 1, info: "Топту x'ке жылдырат." },
      { c: `if (x < ${lim}) requestAnimationFrame(step);`, i: 1, info: 'Жете элек болсо, кийинки кадрда step кайра чакырылат.' },
      { c: '}', info: "step'ти жабат." },
      { c: 'requestAnimationFrame(step);', info: 'Анимацияны баштайт.' },
    ],
    extra: [
      { c: `while (x < ${lim}) x = x + ${dx};`, warn: 'Топ заматта эле аягына секирди...', why: 'while заматта бүтөт. Браузер ортодогу кадрларды көрсөтүп үлгүрбөйт.' },
      { c: 'requestAnimationFrame(step());', err: "TypeError: parameter 1 is not of type 'Function'", why: 'step() функцияны дароо чакырат. Функциянын өзүн кашаасыз step деп бер.' },
      { c: `x = x - ${dx};`, warn: 'Топ солго качып, жоголуп кетти...', why: 'Кемитүү топту солго жылдырат. Оңго жылдыруу үчүн кошуу керек.' },
      { c: 'ball.style.left = x;', warn: 'Топ ордунан жылган жок...', why: "Бирдиги жок (px) болсо, браузер маанини четке кагат. x + 'px' керек." },
    ],
    hint: "step ичи: x'ти көбөйт → жылдыр → текшер. Баштаган сап эң аягында.", learned: ['requestAnimationFrame', 'кадр', "x + 'px'"],
    *trace(S) {
      const track = S.q('#track'), max = Math.min(lim, track.clientWidth - 34);
      yield { l: 0, v: { ball: E('div#ball') } }; yield { l: 1, v: { x: 0 } }; yield { l: 2, v: { step: F('step()') } }; yield { l: 6 };
      yield { l: 7, note: 'Анимация башталды!' };
      let x = 0;
      const mv = () => { const b = S.q('#ball'); b.style.left = Math.min(x, max) + 'px'; b.style.transform = `rotate(${x * 3.8}deg)`; S.q('#xv').textContent = x; };
      for (let f = 0; f < 2; f++) { x += dx; yield { l: 3, v: { x } }; yield { l: 4, fx: mv }; yield { l: 5, note: f === 0 ? `${x} < ${lim} чын. Кийинки кадр...` : 'Ушинтип ар кадрда кайталанат. Эми чыныгы ылдамдыкта!' }; }
      while (x < lim) { x += dx; yield { l: 4, v: { x }, fx: mv, ms: 16, quiet: true }; }
      yield { l: 5, note: `x = ${x}. ${x} < ${lim} жалган. Анимация токтоду!` };
    },
  };
},
(r) => {
  const cls = r.pick(['night', 'dark', 'moon']), label = r.pick(['Күн / Түн', 'Жарык', 'Алмаштыр']);
  const Cap = cls[0].toUpperCase() + cls.slice(1);
  return {
    title: r.pick(['Күн жана түн', 'if / else', 'Тандоо жаса']), goal: `Баскыч басылганда сценада '${cls}' классы жок болсо кошулсун, бар болсо алынсын.`,
    concept: `<code>if (шарт) { A } else { B }</code>: шарт чын (true) болсо A, болбосо B иштейт. <code>classList.contains('${cls}')</code> класс бар-жогун текшерет. <code>add</code> кошот, <code>remove</code> алат.`,
    html: `<div id="scene">\n  <div id="sun"></div>\n</div>\n<button id="btn" class="demo">${label}</button>`,
    lines: [
      { c: "const scene = document.querySelector('#scene');", info: 'Көрүнүштү табат.', g: 1 },
      { c: "const btn = document.querySelector('#btn');", info: 'Баскычты табат.', g: 1 },
      { c: "btn.addEventListener('click', () => {", info: 'Баскыч басылганда шартты текшерет.' },
      { c: `if (scene.classList.contains('${cls}')) {`, i: 1, info: `Суроо: '${cls}' классы барбы?` },
      { c: `scene.classList.remove('${cls}');`, i: 2, info: 'Бар болсо, алып салат. Күн чыгат.' },
      { c: '} else {', i: 1, info: 'Болбосо...' },
      { c: `scene.classList.add('${cls}');`, i: 2, info: '...классты кошот. Түн болот.' },
      { c: '}', i: 1, info: 'if / else бүттү.' },
      { c: '});', info: 'click окуясын жабат.' },
    ],
    extra: [
      { c: `if (scene.classList = '${cls}') {`, err: "TypeError: Cannot assign to read only property 'classList'", why: '= маани берет, салыштырбайт. Текшерүү үчүн contains керек.' },
      { c: '} else if {', err: "SyntaxError: Unexpected token '{'", why: "else if'тен кийин шарт керек. Бул жерде жөн гана else жетиштүү." },
      { c: `if (scene.classList.contains('${Cap}')) {`, warn: 'Түн келет, бирок кайра күн чыкпайт...', why: 'Класстын аты чоң тамга менен жазылды. Мындай класс жок, шарт дайыма жалган.' },
      { c: `if (scene.classList.contains(${cls})) {`, err: `ReferenceError: ${cls} is not defined`, why: 'Класстын аты тырмакчасыз жазылды. JavaScript аны өзгөрмө деп ойлоду.' },
    ],
    hint: 'if: бар болсо remove. else: add.', learned: ['if', 'else', 'classList'],
    after: 'Баскычты бир нече жолу басып, кайсы бутак иштегенин кара!',
    *trace() { yield { l: 0, v: { scene: E('div#scene') } }; yield { l: 1, v: { btn: E('button#btn') } }; yield { l: 2, note: 'Баскыч угуп турат...' }; yield { l: 8 }; },
    live(S, R) {
      const scene = S.q('#scene');
      S.q('#btn').addEventListener('click', () => {
        const on = scene.classList.contains(cls);
        if (on) scene.classList.remove(cls); else scene.classList.add(cls);
        sfx.tick();
        R.flash([{ l: 2 }, { l: 3, note: on ? 'contains → true. remove иштейт.' : 'contains → false. else бутагына өтөбүз.' }, on ? { l: 4 } : { l: 5 }, ...(on ? [] : [{ l: 6 }])]);
      });
    },
  };
},
(r) => {
  const st = r.pick([10, 15, 20, 25, 30]), x0 = r.pick([60, 100, 140]);
  return {
    title: r.pick(['Каарманды башкар', 'Клавиатура', 'Жебелер менен']), goal: `← → жебелери менен каарманды ${st} пикселден жылдыр.`, pad: true,
    concept: "<code>keydown</code> — клавиша басылган окуя. <code>e.key</code> кайсы клавиша басылганын айтат: <code>'ArrowRight'</code>, <code>'ArrowLeft'</code>. <code>===</code> так барабардыкты текшерет.",
    html: '<div id="field">\n  <div id="hero"></div>\n</div>',
    lines: [
      { c: "const hero = document.querySelector('#hero');", info: 'Каарманды табат.', g: 1 },
      { c: `let x = ${x0};`, info: `Каармандын орду, ${x0}.`, g: 1 },
      { c: "document.addEventListener('keydown', (e) => {", info: 'Клавиша басылган сайын иштейт. e — маалымат.' },
      { c: `if (e.key === 'ArrowRight') x = x + ${st};`, i: 1, info: `Оң жебе: x ${st}гө көбөйөт.`, g: 2 },
      { c: `if (e.key === 'ArrowLeft') x = x - ${st};`, i: 1, info: `Сол жебе: x ${st}гө азаят.`, g: 2 },
      { c: "hero.style.left = x + 'px';", i: 1, info: 'Каарманды жылдырат.' },
      { c: '});', info: 'Окуяны жабат.' },
    ],
    extra: [
      { c: `if (e.key === 'Right') x = x + ${st};`, warn: 'Оң жебе иштебей жатат...', why: "Оң жебенин аты 'Right' эмес, 'ArrowRight'." },
      { c: "hero.left = x + 'px';", warn: 'x өзгөрөт, бирок каарман жылбайт...', why: 'Каармандын ордун style аркылуу өзгөрт: hero.style.left.' },
      { c: `if (e.key = 'ArrowRight') x = x + ${st};`, warn: 'Кайсы клавишаны бассаң да оңго кетет...', why: '= маани берип коёт, ошондуктан шарт дайыма чын. === керек.' },
      { c: `if (key === 'ArrowLeft') x = x - ${st};`, err: 'ReferenceError: key is not defined', why: "key өзүнчө өзгөрмө эмес, ал e'нин ичинде: e.key." },
    ],
    hint: 'Ичинде: эки if, анан жылдыруу.', learned: ['keydown', 'e.key', '==='], after: '← → жебелерин же натыйжадагы баскычтарды бас!',
    setup(S) { S.q('#hero').style.left = x0 + 'px'; },
    *trace() { yield { l: 0, v: { hero: E('div#hero') } }; yield { l: 1, v: { x: x0 } }; yield { l: 2, note: 'Клавиатура угуп турат...' }; yield { l: 6 }; },
    live(S, R) {
      let x = x0; const hero = S.q('#hero'), field = S.q('#field');
      S.onKey(e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        x += e.key === 'ArrowRight' ? st : -st; x = Math.max(0, Math.min(field.clientWidth - 44, x)); hero.style.left = x + 'px';
        R.flash([{ l: 2, v: { e: E('KeyboardEvent ' + e.key) } }, { l: e.key === 'ArrowRight' ? 3 : 4, v: { x } }, { l: 5 }], 70);
      });
    },
  };
},
(r) => {
  const st = r.pick([15, 20, 25]), thr = r.pick([25, 30, 35]);
  return {
    title: r.pick(['Мини-оюн: Тыйын чогулт', 'Оюн жаса!', 'Тыйын аңчысы']), goal: 'Чыныгы оюн жаса: каарман тыйынга жеткенде упай кошулсун, тыйын жаңы жерге көчсүн.', pad: true,
    concept: `Мурунку сабактардын баары бир программага чогулат. <code>Math.abs(a - b)</code> эки сандын аралыгын берет. <code>Math.random()</code> 0 менен 1дин ортосунда кокус сан берет. Аралык ${thr}дан аз болсо, тыйын алынды деп эсептейбиз. Оюндарда кагылышуу ушинтип текшерилет.`,
    html: '<div id="field">\n  <div id="coin"></div>\n  <div id="hero"></div>\n</div>',
    lines: [
      { c: "const hero = document.querySelector('#hero');", info: 'Каарманды табат.', g: 1 },
      { c: "const coin = document.querySelector('#coin');", info: 'Тыйынды табат.', g: 1 },
      { c: 'let x = 20;', info: 'Каармандын орду.', g: 1 },
      { c: 'let score = 0;', info: 'Упай 0дөн башталат.', g: 1 },
      { c: "document.addEventListener('keydown', (e) => {", info: 'Ар бир клавиша басылганда...' },
      { c: `if (e.key === 'ArrowRight') x = x + ${st};`, i: 1, info: 'Оңго.', g: 2 },
      { c: `if (e.key === 'ArrowLeft') x = x - ${st};`, i: 1, info: 'Солго.', g: 2 },
      { c: "hero.style.left = x + 'px';", i: 1, info: 'Каарманды жылдырат.' },
      { c: `if (Math.abs(x - coin.offsetLeft) < ${thr}) {`, i: 1, info: `Тыйынга чейинки аралык ${thr}дан азбы?` },
      { c: 'score = score + 1;', i: 2, info: 'Упай +1.' },
      { c: "console.log('Упай: ' + score);", i: 2, info: 'Упайды Консолго жазат.' },
      { c: "coin.style.left = Math.floor(Math.random() * 260) + 'px';", i: 2, info: 'Тыйынды кокус жерге көчүрөт.' },
      { c: '}', i: 1, info: "if'ти жабат." },
      { c: '});', info: 'Окуяны жабат.' },
    ],
    extra: [
      { c: "let score = '0';", warn: 'Упай: 01, 011, 0111... Бул эмне?', why: "'0' текст. Текстке 1 кошулбайт, улап жазылат. Тырмакчасыз 0 керек." },
      { c: 'if (x = coin.offsetLeft) {', warn: 'Каарман ар кадамда тыйынга секирет...', why: '= маани берет. Салыштыруу үчүн < же === колдонулат.' },
      { c: "coin.style.left = Math.random * 260 + 'px';", warn: 'Тыйын жоголуп кетти...', why: 'Math.random — функция, кашаа керек: Math.random(). Кашаасыз NaN чыгат.' },
      { c: 'score + 1;', warn: 'Упай дайыма 0...', why: 'score + 1 эсептейт, бирок жыйынтыкты сактабайт. score = score + 1 керек.' },
    ],
    hint: 'Даярдык (4 сап) → окуя → жылдыруу → текшерүү → упай, Консоль, көчүрүү.', learned: ['Math.abs', 'Math.random', 'кагылышуу'],
    after: 'Оюн даяр! ← → менен тыйын чогулт.',
    *trace() { yield { l: 0, v: { hero: E('div#hero') } }; yield { l: 1, v: { coin: E('div#coin') } }; yield { l: 2, v: { x: 20 } }; yield { l: 3, v: { score: 0 } }; yield { l: 4, note: 'Оюн башталды!' }; yield { l: 13 }; },
    live(S, R) {
      let x = 20, score = 0; const hero = S.q('#hero'), coin = S.q('#coin'), field = S.q('#field');
      hero.style.left = '20px'; coin.style.left = '200px';
      S.onKey(e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        x += e.key === 'ArrowRight' ? st : -st; x = Math.max(0, Math.min(field.clientWidth - 44, x)); hero.style.left = x + 'px';
        const steps = [{ l: 4 }, { l: e.key === 'ArrowRight' ? 5 : 6, v: { x } }, { l: 7 }, { l: 8 }];
        if (Math.abs(x - coin.offsetLeft) < thr) {
          score++; coin.style.left = Math.floor(Math.random() * Math.min(260, field.clientWidth - 40)) + 'px'; sfx.coin();
          steps.push({ l: 9, v: { score } }, { l: 10, log: 'Упай: ' + score }, { l: 11 }, { l: 12 });
          S.say(score % 5 === 0 ? `${score} тыйын! Сен оюн жасадың, азамат!` : 'Тыйын! Упай: ' + score, 'happy');
        }
        R.flash(steps, 60);
      });
    },
  };
},
];

const LEARN_ALL = {};
const RENAME = {
  4: { count: ['count', 'clicks', 'total', 'likes', 'score', 'n'] },
  6: { star: ['star', 's', 'dot', 'el'], sky: ['sky', 'space', 'night'] },
  8: { x: ['x', 'pos', 'dist'], step: ['step', 'move', 'tick'] },
  9: { scene: ['scene', 'world', 'view'], btn: ['btn', 'button', 'sw'] },
  10: { x: ['x', 'pos', 'posX'], hero: ['hero', 'player', 'cat'] },
  11: { score: ['score', 'points', 'coins'], hero: ['hero', 'player'] },
};
function applyRename(c, map) {
  const ks = Object.keys(map).filter(k => map[k] !== k); if (!ks.length) return c;
  const rn = t => t == null ? t : ks.reduce((a, k) => a.replace(new RegExp(`(?<![#.'\\w])${k}\\b(?!')`, 'g'), map[k]), t);
  const rk = v => v && Object.fromEntries(Object.entries(v).map(([k, x]) => [map[k] || k, x]));
  c.lines = c.lines.map(l => ({ ...l, c: rn(l.c), info: rn(l.info) }));
  c.extra = c.extra.map(e => ({ ...e, c: rn(e.c), why: rn(e.why) }));
  c.hint = rn(c.hint);
  const tr = c.trace; c.trace = function* (S) { for (const st of tr.call(c, S)) yield { ...st, v: rk(st.v), note: rn(st.note) }; };
  if (c.live) { const lv = c.live; c.live = (S, R) => lv.call(c, S, { ...R, flash: (steps, ms) => R.flash(steps.map(st => ({ ...st, v: rk(st.v), note: rn(st.note) })), ms) }); }
  return c;
}
function buildLearn() {
  const seen = new Set(), out = [];
  for (let k = 0; k < 250; k++) {
    const topic = k % 12, cyc = Math.floor(k / 12);
    let L = null;
    for (let salt = 0; salt < 30 && !L; salt++) {
      const r = rng(k * 7919 + 13 + salt * 104729), c = TEMPLATES[topic](r);
      if (RENAME[topic]) applyRename(c, Object.fromEntries(Object.entries(RENAME[topic]).map(([k, opts]) => [k, r.pick(opts)])));
      const sig = c.lines.map(l => l.c).join('\n');
      if (seen.has(sig)) continue;
      seen.add(sig); c.topic = topic; c.cyc = cyc;
      c.extra = r.shuffle(c.extra.slice()).slice(0, Math.min(c.extra.length, 2 + Math.floor(cyc / 6)));
      L = c;
    }
    if (!L) { const r = rng(k * 7919 + 77), c = TEMPLATES[topic](r); c.topic = topic; c.cyc = cyc; c.extra = r.shuffle(c.extra.slice()).slice(0, Math.min(c.extra.length, 2 + Math.floor(cyc / 6))); c.dup = true; L = c; }
    out.push(L);
  }
  return out;
}
function getLearn(k) { LG = getLang() === 'ru' ? 'ru' : 'ky'; return (LEARN_ALL[LG] || (LEARN_ALL[LG] = buildLearn()))[k]; }


export { NAMES, GREET_KY as GREET, COLORS_KY as COLORS, TITLES_KY as TITLES, COLLS_KY as COLLS, TEMPLATES, TOPIC_SHORT, getLearn, E, F };
