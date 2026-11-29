/* ================= HTML & CSS course data ================= */
// ex: { h: html, s: css, n: note }  vs: { h, s, ok, n }  q: { q, c?, o, a, why }
const WEB = [];
const W = o => WEB.push(o);
/* HTML */
W({ ch: 'HTML негиздери', t: 'HTML деген эмне?', w: '<тег>', m: 'барактын скелети',
  what: 'HTML — веб-барактын <b>скелети</b>: аталыштар, абзацтар, сүрөттөр, баскычтар. Ар бир бөлүк <b>тег</b> менен белгиленет: <code>&lt;p&gt;</code> ачылат, <code>&lt;/p&gt;</code> жабылат (жабуучуда <code>/</code> бар). Ортосундагы — мазмун.',
  where: 'Ар бир сайт HTML\'ден башталат. CSS аны кооздойт, JavaScript тирилтет.',
  ex: [{ h: '<h1>Менин сайтым</h1>\n<p>Бул биринчи абзац.</p>', n: 'h1 — чоң аталыш, p — абзац.' }],
  vs: [{ h: '<p>Салам</p>', ok: 1, n: 'Тег ачылды жана жабылды.' }, { h: '<p>Салам\n<p>Кош бол', ok: 0, n: 'Жабуучу тег унутулду. Браузер өзү оңдоп көрүүгө аракет кылат, бирок чоң барактарда түзүлүш бузулат.' }],
  q: [{ q: 'Жабуучу тег кайсы?', o: ['</p>', '<p>', '<p/>'], a: 0, why: 'Жабуучу тегде / белгиси бар.' }] });
W({ ch: 'HTML негиздери', t: 'Аталыштар жана абзацтар', w: '<h1>…<h6>  <p>', m: 'аталыш (heading) жана абзац (paragraph)',
  what: '<code>&lt;h1&gt;</code> эң чоң жана эң маанилүү аталыш, <code>&lt;h6&gt;</code> эң кичинеси. Баракта бир гана h1 болушу жакшы. <code>&lt;p&gt;</code> — текст абзацы.',
  where: 'Макалалар, бөлүмдөрдүн аттары, издөө системалары да аталыштарга карап баракты түшүнөт.',
  ex: [{ h: '<h1>Кыргызстан</h1>\n<h2>Тоолор</h2>\n<p>Тянь-Шань тоолору өлкөнүн көп бөлүгүн ээлейт.</p>\n<h3>Хан-Теңири</h3>', n: 'Аталыштар бөлүмдөрдү иреттейт.' }],
  vs: [{ h: '<h2>Бөлүм</h2>\n<p>Текст</p>', ok: 1, n: 'Аталыш маанисине жараша тандалды.' }, { h: '<h1>Кичине эскертүү</h1>', ok: 0, n: 'Текстти чоң кылуу үчүн h1 колдонбо. h1 маани үчүн, өлчөм үчүн CSS бар.' }],
  q: [{ q: 'Эң маанилүү аталыш кайсы?', o: ['<h1>', '<h6>', '<p>'], a: 0, why: 'h1 — биринчи деңгээлдеги аталыш.' }] });
W({ ch: 'HTML негиздери', t: 'Текстти белгилөө', w: '<strong> <em> <br> <hr>', m: 'калың, жантык, жаңы сап, сызык',
  what: '<code>&lt;strong&gt;</code> маанилүү текст (калың), <code>&lt;em&gt;</code> басым (жантык). <code>&lt;br&gt;</code> жаңы сапка өткөрөт, <code>&lt;hr&gt;</code> горизонталдык сызык. br жана hr жабылбайт — алар «бош» тегдер.',
  where: 'Эскертүүлөр, маанилүү сөздөр, ырлар (br).',
  ex: [{ h: '<p>Бул <strong>абдан маанилүү</strong> жана <em>өзгөчө</em> сөз.</p>\n<p>Биринчи сап<br>Экинчи сап</p>\n<hr>', n: 'br ичинде мазмун жок.' }],
  vs: [{ h: '<p>Ак<br>Кара</p>', ok: 1, n: 'br бир өзү турат.' }, { h: '<p>Ак\nКара</p>', ok: 0, n: 'HTML\'де Enter (жаңы сап) боштук катары гана эсептелет. Жаңы сап үчүн br керек.' }],
  q: [{ q: 'Жаңы сап кайсы тег менен?', o: ['<br>', '<hr>', '<p>'], a: 0, why: 'br — break, үзүү.' }] });
W({ ch: 'HTML негиздери', t: 'Шилтемелер', w: '<a href="...">', m: 'башка баракка өтүү',
  what: '<code>&lt;a href="https://..."&gt;текст&lt;/a&gt;</code> — шилтеме. <code>href</code> — <b>атрибут</b>: тегге кошумча маалымат. Ал кайда барыш керектигин айтат. <code>target="_blank"</code> жаңы өтмөктө ачат.',
  where: 'Менюлар, «Кененирээк» баскычтары, барактардын ортосунда өтүү.',
  ex: [{ h: '<p>Издөө үчүн <a href="https://www.google.com" target="_blank">Google</a> ач.</p>\n<a href="#top">Өйдө кайтуу</a>', n: '#top — ушул барактын ичиндеги жер.' }],
  vs: [{ h: '<a href="https://kg.wikipedia.org">Википедия</a>', ok: 1, n: 'Толук дарек https:// менен.' }, { h: '<a>Википедия</a>', ok: 0, n: 'href жок — бул шилтеме эч жакка алып барбайт.' }],
  q: [{ q: 'Шилтеменин дареги кайсы атрибутта?', o: ['href', 'src', 'link'], a: 0, why: 'href — hypertext reference.' }] });
W({ ch: 'HTML негиздери', t: 'Сүрөттөр', w: '<img src alt>', m: 'сүрөт коюу',
  what: '<code>&lt;img src="сүрөт.png" alt="түшүндүрмө"&gt;</code> — сүрөт. <code>src</code> — сүрөттүн дареги. <code>alt</code> — сүрөт ачылбаса же көзү начар адам үчүн окула турган текст. img жабылбайт.',
  where: 'Товарлардын сүрөттөрү, логотип, аватар.',
  ex: [{ h: '<img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2280%22%3E%3Crect width=%22120%22 height=%2280%22 rx=%2210%22 fill=%22%236c4dff%22/%3E%3Ccircle cx=%2260%22 cy=%2240%22 r=%2220%22 fill=%22%23ffc93c%22/%3E%3C/svg%3E" alt="Күн жана асман">\n<p>Сүрөттүн астындагы текст</p>', n: 'Бул жерде сүрөт коддун ичинде (data:) жазылган.' }],
  vs: [{ h: '<img src="жок.png" alt="Тоо сүрөтү">', ok: 1, n: 'Сүрөт табылбаса да alt текст көрүнөт.' }, { h: '<img src="жок.png">', ok: 0, n: 'alt жок: сүрөт ачылбаса эч нерсе түшүнүксүз.' }],
  q: [{ q: 'Сүрөттүн дареги кайсы атрибутта?', o: ['src', 'href', 'alt'], a: 0, why: 'src — source, булак.' }] });
W({ ch: 'HTML негиздери', t: 'Тизмелер', w: '<ul> <ol> <li>', m: 'чекиттүү тизме, номерленген тизме, тизменин элементи',
  what: '<code>&lt;ul&gt;</code> — чекиттүү тизме, <code>&lt;ol&gt;</code> — номерленген тизме. Ичиндеги ар бир пункт <code>&lt;li&gt;</code>.',
  where: 'Менюлар, тапшырмалар, рецепттин кадамдары.',
  ex: [{ h: '<h3>Сатып алуу</h3>\n<ul>\n  <li>Нан</li>\n  <li>Сүт</li>\n</ul>\n<h3>Рецепт</h3>\n<ol>\n  <li>Унду эле</li>\n  <li>Сүт кош</li>\n</ol>', n: 'ol номерлерди өзү коёт.' }],
  vs: [{ h: '<ul><li>Бир</li><li>Эки</li></ul>', ok: 1, n: 'li тизменин ичинде.' }, { h: '<li>Бир</li><li>Эки</li>', ok: 0, n: 'li ul/ol\'сиз турбайт: туура эмес түзүлүш.' }],
  q: [{ q: 'Номерленген тизме кайсы?', o: ['<ol>', '<ul>', '<li>'], a: 0, why: 'ol — ordered list.' }] });
W({ ch: 'HTML негиздери', t: 'div жана span', w: '<div> <span>', m: 'блок кутуча / сап ичиндеги кутуча',
  what: '<code>&lt;div&gt;</code> — бош <b>блок</b> кутуча, жаңы саптан башталып, бүт туурасын ээлейт. <code>&lt;span&gt;</code> — сап ичиндеги кичине кутуча. Экөө өзүнчө көрүнүш бербейт, аларды CSS менен кооздойбуз.',
  where: 'Барактын бөлүктөрүн топтоо (div), тексттин бир бөлүгүн боёо (span).',
  ex: [{ h: '<div style="background:#eee;padding:8px">Бул div</div>\n<div style="background:#ddf;padding:8px">Бул дагы div</div>\n<p>Текст ичинде <span style="color:crimson">кызыл span</span> бар.</p>', n: 'div\'тер бири-биринин астында, span сапта.' }],
  vs: [{ h: '<p>Баасы: <span style="font-weight:bold">500 сом</span></p>', ok: 1, n: 'span текстти бөлбөйт.' }, { h: '<p>Баасы: <div style="font-weight:bold">500 сом</div></p>', ok: 0, n: 'div абзацты бузат: жаңы сапка түшүп калды. p ичине div койбо.' }],
  q: [{ q: 'Сап ичиндеги кутуча кайсы?', o: ['<span>', '<div>', '<p>'], a: 0, why: 'span inline, div block.' }] });
W({ ch: 'HTML негиздери', t: 'id жана class', w: 'id="..."  class="..."', m: 'уникалдуу ат / топтун аты',
  what: '<code>id</code> — элементтин <b>уникалдуу</b> аты (баракта бир гана жолу). <code>class</code> — бир нече элементке берилүүчү топтун аты. Бир элементтин бир нече классы болушу мүмкүн: <code>class="btn big"</code>. CSS жана JavaScript аларды ушул аттар менен табат.',
  where: 'Стиль берүү (.class, #id) жана JavaScript\'те элемент табуу.',
  ex: [{ h: '<h2 id="main-title">Аталыш</h2>\n<p class="note">Эскертүү 1</p>\n<p class="note warn">Эскертүү 2</p>', s: '#main-title { color: #6c4dff; }\n.note { background: #fff4c9; padding: 4px; }\n.warn { color: crimson; }', n: 'Экинчи p\'де эки класс бар.' }],
  vs: [{ h: '<p class="a b">Текст</p>', s: '.a { color: teal; } .b { font-weight: bold; }', ok: 1, n: 'Класстар боштук менен бөлүнөт.' }, { h: '<p class="a" class="b">Текст</p>', s: '.a { color: teal; } .b { font-weight: bold; }', ok: 0, n: 'class эки жолу жазылса, экинчиси эске алынбайт: b иштеген жок.' }],
  q: [{ q: 'Баракта бир гана жолу боло турган ат?', o: ['id', 'class', 'name'], a: 0, why: 'id уникалдуу.' }] });
W({ ch: 'HTML негиздери', t: 'Таблицалар', w: '<table> <tr> <td> <th>', m: 'таблица, сап, уячасы, аталыш уячасы',
  what: '<code>&lt;table&gt;</code> — таблица. <code>&lt;tr&gt;</code> — бир сап, <code>&lt;td&gt;</code> — уяча, <code>&lt;th&gt;</code> — аталыш уячасы.',
  where: 'Сабак жадыбалы, баалар, баа тизмеси.',
  ex: [{ h: '<table>\n  <tr><th>Сабак</th><th>Баа</th></tr>\n  <tr><td>Математика</td><td>5</td></tr>\n  <tr><td>Кыргыз тили</td><td>4</td></tr>\n</table>', s: 'table { border-collapse: collapse; }\nth, td { border: 1px solid #999; padding: 4px 10px; }\nth { background: #ece8ff; }', n: 'Ар бир tr — бир сап.' }],
  vs: [{ h: '<table><tr><td>А</td><td>Б</td></tr></table>', ok: 1, n: 'td tr ичинде.' }, { h: '<table><td>А</td><td>Б</td></table>', ok: 0, n: 'tr унутулду. Браузер өзү кошуп көрөт, бирок бул туура эмес түзүлүш.' }],
  q: [{ q: 'Таблицадагы бир сап кайсы тег?', o: ['<tr>', '<td>', '<th>'], a: 0, why: 'tr — table row.' }] });
W({ ch: 'HTML формалар', t: 'Киргизүү талаалары', w: '<input> <label>', m: 'колдонуучу жаза турган талаа жана анын жазуусу',
  what: '<code>&lt;input&gt;</code> — киргизүү талаасы. <code>type</code> анын түрүн аныктайт: text, password, number, email, checkbox, color, date. <code>placeholder</code> — бош кезде көрүнгөн ишарат. <code>&lt;label for="id"&gt;</code> талаанын аты; аны басса, талаа тандалат.',
  where: 'Каттоо, кирүү, издөө, каалаган анкета.',
  ex: [{ h: '<label for="n">Атың:</label>\n<input id="n" type="text" placeholder="Айгерим">\n<br><br>\n<label>Жашың: <input type="number" value="12"></label>\n<br><br>\n<label><input type="checkbox" checked> Макулмун</label>\n<input type="color" value="#6c4dff">', n: 'type өзгөрсө, талаа башкача көрүнөт.' }],
  vs: [{ h: '<input type="password" value="12345">', ok: 1, n: 'Сырсөз жашырылат.' }, { h: '<input type="text" value="12345">', ok: 0, n: 'Сырсөз үчүн text колдонсоң, жанындагы адам көрүп калат.' }],
  q: [{ q: 'Сырсөз үчүн кайсы type?', o: ['password', 'secret', 'text'], a: 0, why: 'type="password" белгилерди жашырат.' }] });
W({ ch: 'HTML формалар', t: 'Баскычтар жана формалар', w: '<form> <button> <select> <textarea>', m: 'форма, баскыч, тандоо тизмеси, көп саптуу талаа',
  what: '<code>&lt;form&gt;</code> талааларды бириктирет. <code>&lt;button&gt;</code> — баскыч. <code>&lt;select&gt;</code> ичинде <code>&lt;option&gt;</code>дор — тандоо тизмеси. <code>&lt;textarea&gt;</code> — узун текст үчүн.',
  where: 'Билдирүү жөнөтүү, буйрутма, пикир калтыруу.',
  ex: [{ h: '<form>\n  <select>\n    <option>Бишкек</option>\n    <option>Ош</option>\n  </select>\n  <br><br>\n  <textarea rows="3" placeholder="Пикириң..."></textarea>\n  <br>\n  <button type="button">Жөнөт</button>\n</form>', n: 'type="button" форманы жөнөтпөйт.' }],
  vs: [{ h: '<button>Сактоо</button>', ok: 1, n: 'Баскыч button теги менен.' }, { h: '<div>Сактоо</div>', ok: 0, n: 'div баскыч эмес: клавиатура менен басылбайт, экран окугучтар аны баскыч деп билбейт.' }],
  q: [{ q: 'Тандоо тизмесинин пункттары кайсы тег?', o: ['<option>', '<li>', '<item>'], a: 0, why: 'select ичинде option.' }] });
W({ ch: 'HTML формалар', t: 'Семантикалык тегдер', w: '<header> <nav> <main> <footer>', m: 'мааниси бар бөлүктөр',
  what: 'Семантикалык тегдер барактын бөлүктөрүнүн маанисин айтат: <code>&lt;header&gt;</code> баш жагы, <code>&lt;nav&gt;</code> меню, <code>&lt;main&gt;</code> негизги мазмун, <code>&lt;section&gt;</code> бөлүм, <code>&lt;article&gt;</code> өзүнчө макала, <code>&lt;footer&gt;</code> аягы. Көрүнүшү div\'дей, бирок издөө системалары жана экран окугучтар үчүн түшүнүктүү.',
  where: 'Ар бир кесипкөй сайттын түзүлүшүндө.',
  ex: [{ h: '<header>Логотип</header>\n<nav>Башкы · Блог · Байланыш</nav>\n<main>\n  <article><h3>Жаңылык</h3><p>Текст...</p></article>\n</main>\n<footer>© 2025</footer>', s: 'header, nav, main, footer { padding: 6px; border: 2px dashed #bbb; margin: 4px 0; }', n: 'Ар бир бөлүктүн аты анын маанисин айтат.' }],
  vs: [{ h: '<nav>Меню</nav>', ok: 1, n: 'Меню nav ичинде.' }, { h: '<div class="nav">Меню</div>', ok: 0, n: 'Иштейт, бирок мааниси жок. nav колдонсоң, барак түшүнүктүү болот.' }],
  q: [{ q: 'Негизги мазмун кайсы тегге?', o: ['<main>', '<header>', '<footer>'], a: 0, why: 'main — негизги.' }] });
W({ ch: 'HTML формалар', t: 'Барактын толук түзүлүшү', w: '<!doctype html> <head> <body>', m: 'HTML документтин каркасы',
  what: 'Толук HTML файл <code>&lt;!doctype html&gt;</code> менен башталат. <code>&lt;head&gt;</code> ичинде көрүнбөгөн маалымат: <code>&lt;meta charset="utf-8"&gt;</code> (кыргыз тамгалары туура чыгышы үчүн!), <code>&lt;title&gt;</code> (өтмөктүн аты), CSS. <code>&lt;body&gt;</code> ичинде көрүнгөн мазмун.',
  where: 'Ар бир .html файлдын башында. (Ушул сайт Vercel\'де ачылбай калганда дал ушул бөлүк жетишпей жаткан!)',
  ex: [{ h: '<pre style="margin:0">&lt;!doctype html&gt;\n&lt;html lang="ky"&gt;\n  &lt;head&gt;\n    &lt;meta charset="utf-8"&gt;\n    &lt;title&gt;Менин сайтым&lt;/title&gt;\n  &lt;/head&gt;\n  &lt;body&gt;\n    &lt;h1&gt;Салам!&lt;/h1&gt;\n  &lt;/body&gt;\n&lt;/html&gt;</pre>', n: 'Бул каркастын өзү (көрсөтүү үчүн текст катары).' }],
  vs: [{ h: '<p>meta charset="utf-8" бар: Кыргызча тамгалар ң ө ү туура</p>', ok: 1, n: 'charset тамгалардын туура окулушу үчүн.' }, { h: '<p>charset жок болсо: ÐšÑ‹Ñ€Ð³Ñ‹Ð· сыяктуу «кракозябрлар» чыгышы мүмкүн</p>', ok: 0, n: 'Браузер кодировканы туура эмес тандап калат.' }],
  q: [{ q: 'Өтмөктүн аты кайсы тегде?', o: ['<title>', '<h1>', '<header>'], a: 0, why: 'title head ичинде.' }] });
/* CSS */
W({ ch: 'CSS негиздери', t: 'CSS деген эмне?', w: 'селектор { касиет: маани; }', m: 'барактын кийими',
  what: 'CSS барактын көрүнүшүн аныктайт. Эреже мындай: <b>селектор</b> (кимге?) + фигуралуу кашаада <b>касиет: маани;</b> жуптары. Мисалы <code>p { color: red; }</code> — бардык абзацтарды кызыл кыл. CSS <code>&lt;style&gt;</code> ичине, өзүнчө .css файлга же <code>style=""</code> атрибутуна жазылат.',
  where: 'Ар бир сайттын түсү, өлчөмү, жайгашуусу.',
  ex: [{ h: '<h2>Аталыш</h2>\n<p>Абзац</p>', s: 'h2 {\n  color: #6c4dff;\n}\np {\n  color: gray;\n  font-size: 20px;\n}', n: 'Ар бир сап «касиет: маани;».' }],
  vs: [{ h: '<p>Текст</p>', s: 'p { color: teal; }', ok: 1, n: 'Кош чекит жана үтүрлүү чекит бар.' }, { h: '<p>Текст</p>', s: 'p { color = teal }', ok: 0, n: 'CSS\'те = эмес, : колдонулат. Эреже иштеген жок.' }],
  q: [{ q: 'CSS\'те касиет менен маанини эмне бөлөт?', o: [':', '=', '-'], a: 0, why: 'color: red;' }] });
W({ ch: 'CSS негиздери', t: 'Селекторлор', w: 'p  .class  #id', m: 'тег боюнча, класс боюнча, id боюнча тандоо',
  what: '<code>p</code> — бардык p тегдери. <code>.card</code> — class="card" болгондордун баары (чекит менен). <code>#logo</code> — id="logo" (тор белги менен). <code>h1, h2</code> — экөө тең (үтүр). <code>.card p</code> — card\'дын ИЧИНДЕГИ p\'лер.',
  where: 'Ар бир CSS эреже селектордон башталат.',
  ex: [{ h: '<p>Жөнөкөй p</p>\n<div class="card"><p>Карточкадагы p</p></div>\n<p id="special">Өзгөчө p</p>', s: 'p { color: gray; }\n.card p { color: teal; }\n#special { color: crimson; font-weight: bold; }', n: 'Ар бир селектор ар башка элементтерди тандады.' }],
  vs: [{ h: '<p class="note">Эскертүү</p>', s: '.note { color: crimson; }', ok: 1, n: 'Класс чекит менен.' }, { h: '<p class="note">Эскертүү</p>', s: 'note { color: crimson; }', ok: 0, n: 'Чекит жок: «note» деген тегди издейт, андай тег жок.' }],
  q: [{ q: 'id="box" кантип тандалат?', o: ['#box', '.box', 'box'], a: 0, why: 'id — # менен.' }] });
W({ ch: 'CSS негиздери', t: 'Түстөр', w: 'color  background', m: 'тексттин түсү / фон',
  what: '<code>color</code> — тексттин түсү, <code>background</code> — фон. Түс ат менен (<code>red</code>), hex менен (<code>#ff5468</code>), <code>rgb(255, 84, 104)</code> менен же тунуктугу менен <code>rgba(0,0,0,.5)</code> жазылат. Градиент: <code>linear-gradient(...)</code>.',
  where: 'Бренддин түстөрү, баскычтар, эскертүүлөр.',
  ex: [{ h: '<div class="a">ат менен</div><div class="b">hex</div><div class="c">rgba</div><div class="d">градиент</div>', s: 'div { padding: 8px; margin: 4px 0; color: white; }\n.a { background: teal; }\n.b { background: #6c4dff; }\n.c { background: rgba(0, 0, 0, 0.5); }\n.d { background: linear-gradient(90deg, #ff5468, #ffc93c); }', n: 'Төрт түрдүү жазылыш.' }],
  vs: [{ h: '<p>Текст</p>', s: 'p { color: #333; background: #fff4c9; }', ok: 1, n: 'Окуганга жеңил контраст.' }, { h: '<p>Текст</p>', s: 'p { color: #ffff66; background: white; }', ok: 0, n: 'Сары текст ак фондо окулбайт. Контрастты дайыма текшер.' }],
  q: [{ q: 'Фондун түсү кайсы касиет?', o: ['background', 'color', 'fill'], a: 0, why: 'color — тексттики.' }] });
W({ ch: 'CSS негиздери', t: 'Өлчөм бирдиктери', w: 'px  %  em  rem  vw', m: 'пиксел, пайыз, тамга өлчөмүнө салыштырмалуу',
  what: '<code>px</code> — экран пикселдери. <code>%</code> — ата-элементке салыштырмалуу. <code>em</code> — өзүнүн тамга өлчөмүнө, <code>rem</code> — барактын негизги тамга өлчөмүнө салыштырмалуу. <code>vw/vh</code> — экрандын туурасынын/бийиктигинин пайызы.',
  where: 'Телефон менен компьютерде жакшы көрүнүшү үчүн салыштырмалуу бирдиктер колдонулат.',
  ex: [{ h: '<div class="box a">200px</div><div class="box b">50%</div><div class="box c">10rem</div>', s: '.box { background: #ece8ff; margin: 4px 0; padding: 4px; }\n.a { width: 200px; }\n.b { width: 50%; }\n.c { width: 10rem; }', n: 'Ар кандай бирдиктер.' }],
  vs: [{ h: '<div class="box">Кутуча</div>', s: '.box { width: 120px; background: #ece8ff; }', ok: 1, n: 'Бирдик жазылды.' }, { h: '<div class="box">Кутуча</div>', s: '.box { width: 120; background: #ece8ff; }', ok: 0, n: 'Бирдик жок: 120 эмне? Браузер маанини четке какты.' }],
  q: [{ q: 'Ата-элементке салыштырмалуу бирдик?', o: ['%', 'px', 'rem'], a: 0, why: '% — ата-элементтин пайызы.' }] });
W({ ch: 'CSS негиздери', t: 'Текст жана шрифттер', w: 'font-size  font-weight  text-align', m: 'өлчөм, калыңдык, тегиздөө',
  what: '<code>font-size</code> — тамганын өлчөмү, <code>font-weight</code> — калыңдыгы (400 кадимки, 700 калың), <code>font-family</code> — шрифт, <code>text-align</code> — тегиздөө (left, center, right), <code>line-height</code> — саптардын аралыгы, <code>text-decoration</code> — сызык (underline, none), <code>text-transform: uppercase</code> — баш тамга.',
  where: 'Окулуучу, кооз текст.',
  ex: [{ h: '<h3>Аталыш</h3>\n<p>Узун абзацтын тексти бул жерде, ал бир нече сапка түшүшү мүмкүн жана окууга ыңгайлуу болушу керек.</p>', s: 'h3 { font-family: Georgia, serif; text-align: center; text-transform: uppercase; letter-spacing: 2px; }\np { font-size: 15px; line-height: 1.7; font-weight: 400; }', n: 'line-height окууну жеңилдетет.' }],
  vs: [{ h: '<a href="#">Шилтеме</a>', s: 'a { text-decoration: none; color: #6c4dff; font-weight: 700; }', ok: 1, n: 'Шилтеменин сызыгы алынды.' }, { h: '<a href="#">Шилтеме</a>', s: 'a { font-weight: bolder-bold; }', ok: 0, n: 'Мындай маани жок: эреже иштебейт. bold же 700 колдон.' }],
  q: [{ q: 'Текстти ортого коюу?', o: ['text-align: center', 'align: middle', 'center: text'], a: 0, why: 'text-align.' }] });
W({ ch: 'Кутуча модели', t: 'padding, border, margin', w: 'padding  border  margin', m: 'ички аралык, чек, сырткы аралык',
  what: 'Ар бир элемент — кутуча. Ичинен сыртка: <b>мазмун</b> → <code>padding</code> (ички аралык) → <code>border</code> (чек) → <code>margin</code> (сырткы аралык, башка элементтерге чейин). Кыска жазуу: <code>padding: 10px 20px</code> = үстү/асты 10, оң/сол 20.',
  where: 'Баскычтар, карточкалар — аралыктар кооз көрүнүштүн негизи.',
  ex: [{ h: '<div class="box">Мазмун</div><div class="box">Экинчи</div>', s: '.box {\n  padding: 16px;\n  border: 4px solid #6c4dff;\n  margin: 12px;\n  background: #fff4c9;\n}', n: 'Фон padding\'ге чейин жетет, margin тунук.' }],
  vs: [{ h: '<button class="b">Бас</button>', s: '.b { padding: 10px 24px; }', ok: 1, n: 'Ички аралык баскычты чоңойтот.' }, { h: '<button class="b">Бас</button>', s: '.b { margin: 10px 24px; }', ok: 0, n: 'margin сыртка аралык берет, баскычтын өзү чоңойгон жок.' }],
  q: [{ q: 'Элементтин ичиндеги аралык?', o: ['padding', 'margin', 'border'], a: 0, why: 'padding — ички.' }] });
W({ ch: 'Кутуча модели', t: 'Чек жана бурчтар', w: 'border  border-radius', m: 'чек сызыгы жана тегерек бурчтар',
  what: '<code>border: 2px solid #333</code> — калыңдык, стиль (solid, dashed, dotted), түс. <code>border-radius: 12px</code> бурчтарды тегеректейт, <code>50%</code> тегерек кылат.',
  where: 'Карточкалар, аватарлар, баскычтар.',
  ex: [{ h: '<div class="a">solid</div><div class="b">dashed</div><div class="c"></div>', s: '.a { border: 3px solid teal; padding: 6px; border-radius: 12px; margin: 6px 0; }\n.b { border: 3px dashed crimson; padding: 6px; margin: 6px 0; }\n.c { width: 60px; height: 60px; border-radius: 50%; background: #ffc93c; }', n: '50% — тегерек.' }],
  vs: [{ h: '<div class="x">А</div>', s: '.x { border: 2px solid black; }', ok: 1, n: 'Үч бөлүк тең бар.' }, { h: '<div class="x">А</div>', s: '.x { border: 2px black; }', ok: 0, n: 'Стиль (solid) жок — чек көрүнбөйт!' }],
  q: [{ q: 'Тегерек кылуу үчүн?', o: ['border-radius: 50%', 'border: round', 'radius: 100'], a: 0, why: 'border-radius 50%.' }] });
W({ ch: 'Кутуча модели', t: 'Туурасы жана бийиктиги', w: 'width  height  box-sizing', m: 'өлчөмдөр жана аларды эсептөө жолу',
  what: '<code>width</code>, <code>height</code> — өлчөмдөр. <code>max-width</code> — эң чоң туурасы (телефондо пайдалуу). Демейки боюнча padding жана border width\'ке <b>кошулат</b>. <code>box-sizing: border-box</code> аларды ичине камтыйт — көпчүлүк программисттер муну дайыма колдонот.',
  where: 'Карточкалардын, сүрөттөрдүн өлчөмү.',
  ex: [{ h: '<div class="a">content-box</div><div class="b">border-box</div>', s: 'div { width: 200px; padding: 20px; border: 5px solid #6c4dff; margin: 6px 0; }\n.b { box-sizing: border-box; }', n: 'Экинчиси так 200px.' }],
  vs: [{ h: '<img class="i" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22900%22 height=%22100%22%3E%3Crect width=%22900%22 height=%22100%22 fill=%22%2322c993%22/%3E%3C/svg%3E" alt="">', s: '.i { max-width: 100%; height: auto; }', ok: 1, n: 'Сүрөт контейнерге батат.' }, { h: '<img class="i" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22900%22 height=%22100%22%3E%3Crect width=%22900%22 height=%22100%22 fill=%22%23ff5468%22/%3E%3C/svg%3E" alt="">', s: '.i { width: 900px; }', ok: 0, n: 'Сүрөт экрандан чыгып кетет, телефондо бет капталга сүрүлөт.' }],
  q: [{ q: 'padding\'ди width ичине камтуу үчүн?', o: ['box-sizing: border-box', 'width: inside', 'padding: none'], a: 0, why: 'border-box.' }] });
W({ ch: 'Кутуча модели', t: 'Көлөкө жана тунуктук', w: 'box-shadow  opacity', m: 'көлөкө жана тунуктук',
  what: '<code>box-shadow: 0 4px 12px rgba(0,0,0,.2)</code> — оңго, ылдый, бүдөмүк, түс. <code>opacity: .5</code> — элементти жарым тунук кылат (0 — көрүнбөйт, 1 — толук).',
  where: 'Карточкалар, жаңы кошулган элементтер, өчүк баскычтар.',
  ex: [{ h: '<div class="card">Көлөкөлүү карточка</div><div class="card faded">Тунук карточка</div>', s: '.card { padding: 14px; margin: 10px 0; background: white; border-radius: 12px; box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2); }\n.faded { opacity: 0.4; }', n: 'Көлөкө тереңдик берет.' }],
  vs: [{ h: '<div class="c">Карта</div>', s: '.c { padding: 10px; box-shadow: 4px 4px 0 #1f1b3d; border: 2px solid #1f1b3d; }', ok: 1, n: 'Катуу көлөкө — стикер стили.' }, { h: '<div class="c">Карта</div>', s: '.c { padding: 10px; box-shadow: 4px; }', ok: 0, n: 'Жок дегенде эки сан керек (оңго, ылдый). Эреже иштеген жок.' }],
  q: [{ q: 'opacity: 0 эмне кылат?', o: ['Элементти көрүнбөс кылат', 'Өчүрүп салат', 'Кара кылат'], a: 0, why: 'Тунук болот, бирок орду калат.' }] });
W({ ch: 'Жайгаштыруу', t: 'display: block жана inline', w: 'display', m: 'элементтин жайгашуу түрү',
  what: '<code>block</code> — жаңы саптан, бүт туурасын ээлейт (div, p, h1). <code>inline</code> — сапта, width/height иштебейт (span, a). <code>inline-block</code> — сапта, бирок өлчөм берсе болот. <code>none</code> — жашырат.',
  where: 'Менюну бир сапка тизүү, элементти жашыруу.',
  ex: [{ h: '<span class="a">span 1</span><span class="a">span 2</span>\n<div class="b">div</div>\n<a class="c">a inline-block</a><a class="c">экинчи</a>', s: '.a { background: #fff4c9; }\n.b { background: #ece8ff; }\n.c { display: inline-block; width: 120px; padding: 6px; background: #d6fff0; margin: 4px; }', n: 'inline-block өлчөмдү кабыл алат.' }],
  vs: [{ h: '<span class="x">Текст</span>', s: '.x { display: inline-block; width: 150px; background: #ece8ff; }', ok: 1, n: 'Эми туурасы иштейт.' }, { h: '<span class="x">Текст</span>', s: '.x { width: 150px; background: #ece8ff; }', ok: 0, n: 'span inline: width эске алынбайт.' }],
  q: [{ q: 'Элементти жашыруу?', o: ['display: none', 'display: hidden', 'show: false'], a: 0, why: 'none.' }] });
W({ ch: 'Жайгаштыруу', t: 'Flexbox', w: 'display: flex', m: 'элементтерди катарга ыңгайлуу тизүү',
  what: '<code>display: flex</code> ата-элементке берилет, анын балдары катарга тизилет. <code>justify-content</code> — негизги огу боюнча жайгашуу (center, space-between...). <code>align-items</code> — туурасынан (center). <code>gap</code> — аралык. <code>flex-direction: column</code> — тикесинен. <code>flex-wrap: wrap</code> — батпаса кийинки сапка.',
  where: 'Менюлар, карточкалардын катары, нерсени так ортого коюу — эң көп колдонулган жайгаштыруу.',
  ex: [{ h: '<div class="row"><div>1</div><div>2</div><div>3</div></div>', s: '.row { display: flex; justify-content: space-between; align-items: center; gap: 10px; background: #ece8ff; padding: 10px; height: 80px; }\n.row div { background: #6c4dff; color: white; padding: 10px 16px; border-radius: 8px; }', n: 'space-between — четтерге жана ортого бөлдү.' }],
  vs: [{ h: '<div class="c"><b>Так ортодо</b></div>', s: '.c { display: flex; justify-content: center; align-items: center; height: 100px; background: #fff4c9; }', ok: 1, n: 'Эки огу боюнча тең ортодо.' }, { h: '<div class="c"><b>Так ортодо</b></div>', s: '.c { justify-content: center; align-items: center; height: 100px; background: #fff4c9; }', ok: 0, n: 'display: flex жок — justify/align иштебейт.' }],
  q: [{ q: 'Flex\'те элементтердин аралыгы?', o: ['gap', 'space', 'margin-flex'], a: 0, why: 'gap.' }] });
W({ ch: 'Жайгаштыруу', t: 'Grid', w: 'display: grid', m: 'тор: саптар жана мамычалар',
  what: '<code>display: grid</code> элементтерди торго тизет. <code>grid-template-columns: 1fr 1fr 1fr</code> — үч бирдей мамыча (<code>fr</code> — калган орундун бөлүгү). <code>repeat(4, 1fr)</code> — кыска жазуу. <code>gap</code> — аралык.',
  where: 'Галереялар, карточкалар тору, барактын жалпы макети.',
  ex: [{ h: '<div class="g"><div>1</div><div>2</div><div>3</div><div>4</div><div>5</div><div>6</div></div>', s: '.g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n.g div { background: #22c993; padding: 14px; text-align: center; border-radius: 8px; }', n: '3 мамыча — 6 элемент эки сапка түштү.' }],
  vs: [{ h: '<div class="g"><div>А</div><div>Б</div></div>', s: '.g { display: grid; grid-template-columns: 2fr 1fr; gap: 6px; } .g div { background: #ffc93c; padding: 10px; }', ok: 1, n: 'Биринчи мамыча эки эсе кенен.' }, { h: '<div class="g"><div>А</div><div>Б</div></div>', s: '.g { grid-template-columns: 2fr 1fr; } .g div { background: #ffc93c; padding: 10px; }', ok: 0, n: 'display: grid жок — мамычалар түзүлгөн жок.' }],
  q: [{ q: '1fr эмнени билдирет?', o: ['Бош орундун бир бөлүгү', '1 пиксел', '1 пайыз'], a: 0, why: 'fr — fraction, бөлүк.' }] });
W({ ch: 'Жайгаштыруу', t: 'position', w: 'position: relative / absolute / fixed', m: 'элементти так жерге коюу',
  what: '<code>relative</code> — өз ордунан жылдырат жана балдары үчүн «таяныч» болот. <code>absolute</code> — эң жакынкы relative ата-элементке салыштырмалуу <code>top/left/right/bottom</code> менен коюлат. <code>fixed</code> — экранга бекитилет (скролл кылса да турат). <code>z-index</code> — ким үстүндө.',
  where: 'Белгичелер (badge), калкыма баскычтар, модалдык терезелер.',
  ex: [{ h: '<div class="card">Карточка<span class="badge">3</span></div>', s: '.card { position: relative; width: 160px; padding: 20px; background: #ece8ff; border-radius: 12px; margin: 10px; }\n.badge { position: absolute; top: -8px; right: -8px; background: #ff5468; color: white; border-radius: 50%; width: 26px; height: 26px; display: grid; place-items: center; }', n: 'badge карточканын бурчунда.' }],
  vs: [{ h: '<div class="p"><b class="x">X</b></div>', s: '.p { position: relative; height: 60px; background: #fff4c9; }\n.x { position: absolute; right: 6px; bottom: 6px; }', ok: 1, n: 'Ата-элементте relative бар.' }, { h: '<div class="p"><b class="x">X</b></div>', s: '.p { height: 60px; background: #fff4c9; }\n.x { position: absolute; right: 6px; bottom: 6px; }', ok: 0, n: 'relative жок — X бүт барактын бурчуна учуп кетти.' }],
  q: [{ q: 'Скролл кылса да экранда турат?', o: ['fixed', 'absolute', 'relative'], a: 0, why: 'fixed экранга бекитилет.' }] });
W({ ch: 'Кооздук жана кыймыл', t: 'Абалдар: :hover', w: ':hover  :focus  :nth-child', m: 'псевдо-класстар',
  what: '<code>:hover</code> — чычкан үстүндө турганда. <code>:focus</code> — талаа тандалганда. <code>:active</code> — басылып жатканда. <code>:nth-child(2)</code> — экинчи бала, <code>:first-child</code>, <code>:last-child</code>.',
  where: 'Баскычтардын жоопкерчилиги, таблицанын тилкелүү саптары.',
  ex: [{ h: '<button class="b">Үстүнө алып бар</button>\n<ul class="l"><li>Бир</li><li>Эки</li><li>Үч</li><li>Төрт</li></ul>', s: '.b { padding: 10px 18px; background: #6c4dff; color: white; border: 0; border-radius: 10px; }\n.b:hover { background: #22c993; }\n.l li:nth-child(even) { background: #ece8ff; }', n: 'Жуп саптар боёлду. Баскычтын үстүнө чычканды алып бар.' }],
  vs: [{ h: '<a class="a" href="#">Шилтеме</a>', s: '.a:hover { color: crimson; }', ok: 1, n: 'Кош чекит селекторго жабышып турат.' }, { h: '<a class="a" href="#">Шилтеме</a>', s: '.a :hover { color: crimson; }', ok: 0, n: 'Боштук бар: эми «a\'нын ИЧИНДЕГИ hover болгон элемент» дегенди билдирет. Иштебейт.' }],
  q: [{ q: 'Үчүнчү баланы тандоо?', o: [':nth-child(3)', ':child(3)', ':third'], a: 0, why: 'nth-child.' }] });
W({ ch: 'Кооздук жана кыймыл', t: 'Өтүүлөр жана трансформация', w: 'transition  transform', m: 'жумшак өзгөрүү, айландыруу/чоңойтуу/жылдыруу',
  what: '<code>transform</code> — элементти <code>rotate(45deg)</code> айландырат, <code>scale(1.2)</code> чоңойтот, <code>translateX(20px)</code> жылдырат. <code>transition: all .3s</code> — касиет өзгөргөндө 0.3 секунддун ичинде жумшак өтөт.',
  where: 'Hover эффекттери, ачылуучу менюлар.',
  ex: [{ h: '<div class="t">Үстүнө алып бар</div>', s: '.t { width: 140px; padding: 16px; background: #ffc93c; border-radius: 12px; transition: transform 0.3s; text-align: center; }\n.t:hover { transform: rotate(-6deg) scale(1.1); }', n: 'Чычканды алып барганда жумшак айланат.' }],
  vs: [{ h: '<div class="b">Квадрат</div>', s: '.b { width: 80px; height: 80px; background: #6c4dff; transform: rotate(45deg); margin: 20px; }', ok: 1, n: 'Ромб болду.' }, { h: '<div class="b">Квадрат</div>', s: '.b { width: 80px; height: 80px; background: #6c4dff; rotate: 45; margin: 20px; }', ok: 0, n: 'Бирдик (deg) жок — маани туура эмес, эч нерсе болгон жок.' }],
  q: [{ q: '0.3 секундда жумшак өзгөртүү?', o: ['transition: 0.3s', 'animation: 0.3', 'smooth: 0.3s'], a: 0, why: 'transition.' }] });
W({ ch: 'Кооздук жана кыймыл', t: 'Анимация', w: '@keyframes  animation', m: 'кадрлар менен кыймыл',
  what: '<code>@keyframes ат { from {...} to {...} }</code> — кыймылдын кадрлары (же 0%, 50%, 100%). <code>animation: ат 1s infinite</code> — ошол анимацияны 1 секунддан, чексиз ойнот. <code>alternate</code> — артка-алдыга.',
  where: 'Жүктөлүү белгиси, секирген баскыч, жылдыздар.',
  ex: [{ h: '<div class="ball"></div>', s: '@keyframes bounce {\n  from { transform: translateY(0); }\n  to { transform: translateY(-30px); }\n}\n.ball { width: 40px; height: 40px; border-radius: 50%; background: #ff5468; margin-top: 40px; animation: bounce 0.5s infinite alternate; }', n: 'Топ секирип турат.' }],
  vs: [{ h: '<div class="d"></div>', s: '@keyframes spin { to { transform: rotate(360deg); } }\n.d { width: 30px; height: 30px; border: 4px solid #6c4dff; border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite; }', ok: 1, n: 'Жүктөлүү айланасы.' }, { h: '<div class="d"></div>', s: '@keyframes spin { to { transform: rotate(360deg); } }\n.d { width: 30px; height: 30px; border: 4px solid #6c4dff; border-top-color: transparent; border-radius: 50%; animation: spinn 1s infinite; }', ok: 0, n: 'Анимациянын аты туура эмес (spinn) — эч нерсе кыймылдабайт.' }],
  q: [{ q: 'Анимациянын кадрлары кайда жазылат?', o: ['@keyframes', '@frames', 'animation-frames'], a: 0, why: '@keyframes.' }] });
W({ ch: 'Кооздук жана кыймыл', t: 'Телефонго ылайыктоо', w: '@media', m: 'экрандын өлчөмүнө жараша стиль',
  what: '<code>@media (max-width: 600px) { ... }</code> — экран 600px\'ден тар болгондо гана иштей турган эрежелер. Ошентип телефондо мамычаларды бирге азайтып, тамганы кичирейтебиз.',
  where: 'Ар бир заманбап сайт — телефондо да, компьютерде да.',
  ex: [{ h: '<div class="g"><div>А</div><div>Б</div><div>В</div></div><p style="font-size:12px;color:gray">Терезенин туурасын өзгөртсөң, мамычалар өзгөрөт.</p>', s: '.g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }\n.g div { background: #22c993; padding: 10px; }\n@media (max-width: 500px) {\n  .g { grid-template-columns: 1fr; }\n}', n: 'Тар экранда бир мамыча.' }],
  vs: [{ h: '<p class="t">Текст</p>', s: '@media (max-width: 600px) { .t { font-size: 14px; } }', ok: 1, n: 'Кашаа жана жабуу туура.' }, { h: '<p class="t">Текст</p>', s: '@media max-width: 600px { .t { font-size: 14px; } }', ok: 0, n: 'Шарт кашаасыз жазылды — @media иштебейт.' }],
  q: [{ q: 'Тар экран үчүн шарт?', o: ['@media (max-width: 600px)', '@phone', '@screen small'], a: 0, why: 'max-width.' }] });
W({ ch: 'Кооздук жана кыймыл', t: 'CSS өзгөрмөлөрү', w: '--ат  var(--ат)', m: 'бир жолу жазып, көп жерде колдонуу',
  what: '<code>:root { --main: #6c4dff; }</code> — CSS өзгөрмөсү. <code>color: var(--main)</code> — колдонуу. Түстү бир жерден өзгөртсөң, бардык жерде өзгөрөт. Караңгы режим ушинтип жасалат.',
  where: 'Брендинг, темалар (ачык/караңгы).',
  ex: [{ h: '<button class="b">Баскыч</button> <a class="l">Шилтеме</a>', s: ':host { --brand: #ff5468; }\n.b { background: var(--brand); color: white; border: 0; padding: 8px 14px; border-radius: 8px; }\n.l { color: var(--brand); font-weight: bold; }', n: '(Бул жерде :root ордуна :host — мисалдын ичинде иштеши үчүн.)' }],
  vs: [{ h: '<p class="p">Текст</p>', s: ':host { --c: teal; } .p { color: var(--c); }', ok: 1, n: 'var() менен.' }, { h: '<p class="p">Текст</p>', s: ':host { --c: teal; } .p { color: --c; }', ok: 0, n: 'var() жок — маани туура эмес.' }],
  q: [{ q: 'CSS өзгөрмөсүн колдонуу?', o: ['var(--ат)', '$ат', '--ат()'], a: 0, why: 'var().' }] });
W({ ch: 'Кооздук жана кыймыл', t: 'Каскад жана артыкчылык', w: 'specificity', m: 'кайсы эреже жеңет',
  what: 'Бир элементке бир нече эреже туура келсе: <b>#id</b> > <b>.class</b> > <b>тег</b>. Күчү бирдей болсо — <b>кийин жазылганы</b> жеңет. <code>!important</code> баарын жеңет, бирок аны колдонбоого аракет кыл — код чаташат.',
  where: 'Стиль «иштебей жатат» деген маселелердин көбү ушундан.',
  ex: [{ h: '<p id="x" class="y">Кайсы түс?</p>', s: '#x { color: crimson; }\n.y { color: teal; }\np { color: gray; }', n: 'id эң күчтүү — кызыл.' }],
  vs: [{ h: '<p class="a">Текст</p>', s: '.a { color: gray; }\n.a { color: teal; }', ok: 1, n: 'Кийинкиси жеңди: teal.' }, { h: '<p class="a">Текст</p>', s: '.a { color: teal !important; }\n.a { color: gray; }', ok: 0, n: '!important кийинки эрежени «өлтүрдү». Мындай код кийин башаламан болот.' }],
  q: [{ q: 'Кимиси күчтүү?', o: ['#id', '.class', 'тег'], a: 0, why: 'id эң жогору.' }] });

/* ---------- HTML/CSS token glossary ---------- */
const WGLOSS = {
  html: 'html — бүт документтин тамыры.', head: 'head — көрүнбөгөн маалымат: title, meta, style.', body: 'body — көрүнгөн мазмун.', title: 'title — өтмөктүн аты.', meta: 'meta — кошумча маалымат (charset, viewport).',
  h1: 'h1 — эң чоң, эң маанилүү аталыш.', h2: 'h2 — экинчи деңгээлдеги аталыш.', h3: 'h3 — үчүнчү деңгээлдеги аталыш.', p: 'p — абзац (paragraph).', a: 'a — шилтеме (anchor).', img: 'img — сүрөт. Жабылбайт.',
  ul: 'ul — чекиттүү тизме.', ol: 'ol — номерленген тизме.', li: 'li — тизменин бир пункту.', div: 'div — блок кутуча (жаңы саптан).', span: 'span — сап ичиндеги кутуча.',
  strong: 'strong — маанилүү (калың) текст.', em: 'em — басым (жантык).', br: 'br — жаңы сап. Жабылбайт.', hr: 'hr — горизонталдык сызык.', b: 'b — калың текст.',
  table: 'table — таблица.', tr: 'tr — таблицанын сабы.', td: 'td — уяча.', th: 'th — аталыш уячасы.',
  form: 'form — форма: талааларды бириктирет.', input: 'input — киргизүү талаасы. Жабылбайт.', label: 'label — талаанын жазуусу.', button: 'button — баскыч.', select: 'select — тандоо тизмеси.', option: 'option — тизмедеги бир вариант.', textarea: 'textarea — көп саптуу талаа.',
  header: 'header — барактын баш жагы.', nav: 'nav — меню.', main: 'main — негизги мазмун.', footer: 'footer — барактын аягы.', section: 'section — бөлүм.', article: 'article — өзүнчө макала.', pre: 'pre — текстти боштуктары менен ошол бойдон көрсөтөт.',
  href: 'href — шилтеменин дареги.', src: 'src — сүрөттүн (файлдын) дареги.', alt: 'alt — сүрөт ачылбаганда көрүнүүчү түшүндүрмө.', id: 'id — уникалдуу ат (баракта бир жолу).', class: 'class — топтун аты; бир нече элементте боло алат.', style: 'style — ушул элементтин CSS\'и.', type: 'type — талаанын же баскычтын түрү.', placeholder: 'placeholder — бош талаада көрүнгөн ишарат.', value: 'value — талаадагы маани.', for: 'for — label кайсы id\'ге тиешелүү экенин айтат.', target: 'target="_blank" — жаңы өтмөктө ачат.', rows: 'rows — textarea\'нын саптарынын саны.', checked: 'checked — белгиленген абалда.',
  color: 'color — тексттин түсү.', background: 'background — фон (түс же градиент).', 'background-color': 'background-color — фондун түсү.', 'font-size': 'font-size — тамганын өлчөмү.', 'font-weight': 'font-weight — тамганын калыңдыгы (400, 700, bold).', 'font-family': 'font-family — шрифт.', 'text-align': 'text-align — текстти тегиздөө.', 'line-height': 'line-height — саптардын аралыгы.', 'text-decoration': 'text-decoration — сызык (underline/none).', 'text-transform': 'text-transform — баш/кичине тамга.', 'letter-spacing': 'letter-spacing — тамгалардын аралыгы.',
  padding: 'padding — ички аралык (мазмун менен чектин ортосу).', margin: 'margin — сырткы аралык.', border: 'border — чек: калыңдык, стиль, түс.', 'border-radius': 'border-radius — бурчтардын тегеректиги.', 'border-top-color': 'border-top-color — үстүңкү чектин түсү.', 'border-collapse': 'border-collapse — таблицанын чектерин бириктирет.',
  width: 'width — туурасы.', height: 'height — бийиктиги.', 'max-width': 'max-width — эң чоң туурасы.', 'box-sizing': 'box-sizing — өлчөмгө padding/border кирсинби.', 'box-shadow': 'box-shadow — көлөкө.', opacity: 'opacity — тунуктук (0…1).',
  display: 'display — жайгашуу түрү: block, inline, flex, grid, none.', 'justify-content': 'justify-content — негизги огу боюнча жайгаштыруу.', 'align-items': 'align-items — туурасынан жайгаштыруу.', gap: 'gap — элементтердин аралыгы.', 'flex-direction': 'flex-direction — катар же мамыча.', 'grid-template-columns': 'grid-template-columns — тордун мамычалары.', 'place-items': 'place-items — эки огу боюнча тең жайгаштыруу.',
  position: 'position — жайгашуу ыкмасы.', top: 'top — үстүнөн аралык.', left: 'left — солдон аралык.', right: 'right — оңдон аралык.', bottom: 'bottom — астынан аралык.', 'z-index': 'z-index — ким үстүндө.',
  transform: 'transform — айландыруу/чоңойтуу/жылдыруу.', transition: 'transition — жумшак өтүү.', animation: 'animation — анимацияны ойнотуу.', '@keyframes': '@keyframes — анимациянын кадрлары.', '@media': '@media — экранга жараша шарт.', rotate: 'rotate — айландыруу.',
  'margin-top': 'margin-top — үстүңкү сырткы аралык.', cursor: 'cursor — чычкандын көрсөткүчү.',
};


export { WEB, WGLOSS };
