/* code completion for the editors: JS, CSS, HTML. '\u0001' marks where the cursor goes after insert */
import { GLOSS } from './code.js';
import { CSS_NAMES } from './practice.js';
import { WGLOSS } from '../data/web.js';
import { getLang } from './i18n.js';
import { GLOSS_RU, WGLOSS_RU, COMPLETE_RU } from './codeRu.js';

const C = '\u0001';
const short = s => (s || '').split(/(?<=[.!?])\s/)[0].slice(0, 90);

/* ---------- JS ---------- */
const JS_SNIP = {
  for: ['for (let i = 0; i < 3; i++) {\n  ' + C + '\n}', 'Цикл: ичиндегини бир нече жолу кайталайт'],
  'for...of': ['for (const x of ' + C + ') {\n  \n}', 'Массивдин ар бир элементи үчүн кайталайт'],
  while: ['while (' + C + ') {\n  \n}', 'Шарт чын болгончо кайталайт'],
  if: ['if (' + C + ') {\n  \n}', 'Шарт чын болсо гана аткарат'],
  else: ['else {\n  ' + C + '\n}', 'if шарты жалган болгондо иштейт'],
  'else if': ['else if (' + C + ') {\n  \n}', 'Дагы бир шарт текшерет'],
  function: ['function ' + C + '() {\n  \n}', 'Функция түзөт: аты бар буйруктар тобу'],
  switch: ['switch (' + C + ') {\n  case 1:\n    break;\n  default:\n    break;\n}', 'Бир маанини көп варианттар менен салыштырат'],
  try: ['try {\n  ' + C + '\n} catch (e) {\n  console.log(e.message);\n}', 'Катаны кармайт'],
  class: ['class ' + C + ' {\n  constructor() {\n  }\n}', 'Класс: объекттердин үлгүсү'],
  'console.log': ['console.log(' + C + ');', 'Консолго маани чыгарат'],
  '=>': ['(' + C + ') => ', 'Жебе функция (кыска функция)'],
};
const JS_WORDS = {
  let: 'Өзгөрмө түзөт (кийин маанисин өзгөртсө болот)', const: 'Туруктуу өзгөрмө түзөт (кайра ыйгарылбайт)', var: 'Эски жол менен өзгөрмө түзөт',
  return: 'Функциядан маани кайтарат', break: 'Циклди токтотот', continue: 'Циклдин кийинки айлампасына өтөт', true: 'Чын (boolean)', false: 'Жалган (boolean)',
  null: '«Эч нерсе жок» деген маани', undefined: 'Маани берилген эмес', new: 'Жаңы объект түзөт', this: 'Учурдагы объект', typeof: 'Маанинин түрүн айтат',
  default: 'switch ичиндеги калган учур', case: 'switch ичиндеги бир вариант', throw: 'Ката ыргытат', async: 'Асинхрондук функция', await: 'Убаданы күтөт',
  console: 'Консол: маалымат чыгаруучу курал', Math: 'Математика куралдары', JSON: 'Объектти текстке жана тескерисинче айландырат', Array: 'Массивдер менен иштөө',
  Object: 'Объекттер менен иштөө', String: 'Текстке айландырат', Number: 'Санга айландырат', Boolean: 'Чын/жалганга айландырат', parseInt: 'Тексттен бүтүн сан алат',
  parseFloat: 'Тексттен бөлчөк сан алат', isNaN: 'Сан эмеспи?', document: 'HTML барак', alert: 'Билдирүү терезеси', setTimeout: 'Бир аздан кийин аткарат', Date: 'Дата жана убакыт',
};
const FN = (d, args = '') => ({ d, fn: true, args });
const PROP = d => ({ d });
const MEMBERS = {
  console: { log: FN('Консолго чыгарат'), error: FN('Ката катары чыгарат'), warn: FN('Эскертүү чыгарат'), table: FN('Таблица кылып чыгарат') },
  Math: { round: FN('Жакынкы бүтүнгө тегеректейт'), floor: FN('Ылдый тегеректейт'), ceil: FN('Өйдө тегеректейт'), max: FN('Эң чоңу'), min: FN('Эң кичинеси'), abs: FN('Модуль (минуссуз)'), random: FN('0 менен 1дин ортосунда кокус сан'), sqrt: FN('Квадрат тамыр'), pow: FN('Даражага көтөрөт'), trunc: FN('Бөлчөгүн таштайт'), PI: PROP('π саны 3.14…') },
  JSON: { stringify: FN('Объектти текстке айландырат'), parse: FN('Тексттен объект жасайт') },
  Object: { keys: FN('Ачкычтардын тизмеси'), values: FN('Маанилердин тизмеси'), entries: FN('[ачкыч, маани] жуптары'), assign: FN('Объекттерди бириктирет') },
  Array: { isArray: FN('Массивби?'), from: FN('Массив жасайт') },
  Number: { isInteger: FN('Бүтүн санбы?'), parseFloat: FN('Бөлчөк сан алат') },
  document: { querySelector: FN('CSS селектор менен элемент табат'), getElementById: FN('id боюнча элемент табат'), createElement: FN('Жаңы элемент түзөт'), body: PROP('<body> элементи') },
};
const METHODS = {
  length: PROP('Узундугу (элементтердин же тамгалардын саны)'), push: FN('Аягына кошот'), pop: FN('Аягындагыны алып салат'), shift: FN('Башындагыны алып салат'), unshift: FN('Башына кошот'),
  slice: FN('Бир бөлүгүн көчүрүп алат'), splice: FN('Өчүрөт же ортого кошот'), map: FN('Ар бирин өзгөртүп жаңы массив жасайт'), filter: FN('Шартка туура келгендерди калтырат'),
  reduce: FN('Баарын бир маанига чогултат'), forEach: FN('Ар бири үчүн аткарат'), find: FN('Биринчи туура келгенин табат'), findIndex: FN('Биринчи туура келгендин номери'),
  some: FN('Жок дегенде бирөө туура келеби?'), every: FN('Баары туура келеби?'), includes: FN('Ичинде барбы?'), indexOf: FN('Кайсы номерде турат?'), join: FN('Текстке бириктирет'),
  split: FN('Текстти бөлүп массив жасайт'), sort: FN('Иреттейт'), reverse: FN('Тескери иреттейт'), concat: FN('Бириктирет'), flat: FN('Ички массивдерди жазат'), at: FN('Номер боюнча алат (-1 = акыркы)'),
  toUpperCase: FN('ЧОҢ тамгага'), toLowerCase: FN('кичине тамгага'), trim: FN('Четиндеги боштуктарды өчүрөт'), startsWith: FN('Ушундан башталабы?'), endsWith: FN('Ушуну менен бүтөбү?'),
  repeat: FN('Текстти кайталайт'), replace: FN('Алмаштырат'), replaceAll: FN('Баарын алмаштырат'), padStart: FN('Башын толтурат'), charAt: FN('Номер боюнча тамга'), toFixed: FN('Үтүрдөн кийин n сан калтырат'), toString: FN('Текстке айландырат'),
  keys: FN('Ачкычтар'), values: FN('Маанилер'), has: FN('Барбы?'), get: FN('Маанисин алат'), set: FN('Маани коёт'), add: FN('Кошот'), delete: FN('Өчүрөт'),
};
function jsSuggest(text, pos) {
  const before = text.slice(0, pos), line = before.slice(before.lastIndexOf('\n') + 1);
  if (line.includes('//')) return null;
  if (((line.match(/'/g) || []).length % 2) || ((line.match(/"/g) || []).length % 2) || ((line.match(/`/g) || []).length % 2)) return null;
  const mem = before.match(/([A-Za-z_$][\w$]*)\.([\w$]*)$/);
  if (mem) {
    const [, obj, pre] = mem, tbl = MEMBERS[obj] || METHODS;
    const items = Object.entries(tbl).filter(([k]) => k.toLowerCase().startsWith(pre.toLowerCase()) && k !== pre)
      .map(([k, v]) => ({ label: k, insert: v.fn ? k + '(' + C + ')' : k, desc: v.d, kind: v.fn ? 'метод' : 'касиет' }));
    return items.length ? { from: pos - pre.length, items } : null;
  }
  const w = before.match(/[A-Za-z_$][\w$]*$/); if (!w) return null;
  const pre = w[0], lp = pre.toLowerCase(), seen = new Set(), items = [];
  const names = new Set(); for (const m of text.matchAll(/\b(?:let|const|var|function|class)\s+([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of text.matchAll(/function\s*[\w$]*\s*\(([^)]*)\)/g)) m[1].split(',').map(x => x.trim()).filter(Boolean).forEach(x => names.add(x.replace(/=.*/, '').trim()));
  const push = (label, insert, desc, kind) => { if (seen.has(label) || !label.toLowerCase().startsWith(lp) || label === pre) return; seen.add(label); items.push({ label, insert, desc, kind }); };
  for (const n of names) push(n, n, 'Сенин өзгөрмөң / функцияң', 'өзүңдүкү');
  for (const [k, [ins, d]] of Object.entries(JS_SNIP)) push(k, ins, d, 'үлгү');
  for (const [k, d] of Object.entries(JS_WORDS)) push(k, k, short(GLOSS[k]) || d, 'сөз');
  return items.length ? { from: pos - pre.length, items } : null;
}

/* ---------- CSS ---------- */
const PROPS = ['color', 'background', 'background-color', 'background-image', 'width', 'height', 'max-width', 'min-height', 'margin', 'margin-top', 'margin-bottom', 'margin-left', 'margin-right', 'padding', 'padding-top', 'padding-bottom', 'padding-left', 'padding-right',
  'border', 'border-top', 'border-bottom', 'border-left', 'border-right', 'border-radius', 'border-color', 'border-width', 'border-style', 'outline', 'box-shadow', 'box-sizing', 'opacity',
  'display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'overflow', 'float', 'cursor', 'visibility',
  'flex', 'flex-direction', 'flex-wrap', 'flex-grow', 'justify-content', 'align-items', 'align-self', 'gap', 'order', 'grid-template-columns', 'grid-template-rows', 'grid-column', 'place-items',
  'font-size', 'font-weight', 'font-family', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-decoration', 'text-transform', 'text-shadow', 'white-space',
  'transform', 'transition', 'animation', 'list-style', 'aspect-ratio', 'object-fit', 'vertical-align'];
const PROP_KY = { color: 'тексттин түсү', background: 'фон', margin: 'сырткы аралык', padding: 'ички аралык', border: 'чек ара', display: 'көрсөтүү түрү', position: 'жайгашуу', gap: 'элементтердин ортосундагы аралык', 'justify-content': 'туурасынан тегиздөө', 'align-items': 'тигинен тегиздөө', 'font-size': 'тамганын өлчөмү', 'font-weight': 'тамганын калыңдыгы', 'text-align': 'текстти тегиздөө', 'border-radius': 'тегерек бурчтар', width: 'туурасы', height: 'бийиктиги', opacity: 'тунуктук', 'flex-direction': 'flex багыты', 'box-shadow': 'көлөкө', 'line-height': 'саптын бийиктиги', overflow: 'ашып кеткенди эмне кылуу' };
const VALS = {
  display: ['block', 'inline', 'inline-block', 'flex', 'inline-flex', 'grid', 'none'], position: ['static', 'relative', 'absolute', 'fixed', 'sticky'],
  'justify-content': ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'], 'align-items': ['stretch', 'center', 'flex-start', 'flex-end', 'baseline'],
  'align-self': ['auto', 'center', 'flex-start', 'flex-end', 'stretch'], 'place-items': ['center', 'start', 'end', 'stretch'], 'flex-direction': ['row', 'column', 'row-reverse', 'column-reverse'], 'flex-wrap': ['wrap', 'nowrap'],
  'text-align': ['left', 'center', 'right', 'justify'], 'font-weight': ['normal', 'bold', '400', '600', '700', '800'], 'font-style': ['normal', 'italic'], 'text-decoration': ['none', 'underline', 'line-through'],
  'text-transform': ['uppercase', 'lowercase', 'capitalize', 'none'], 'border-style': ['solid', 'dashed', 'dotted', 'double', 'none'], border: ['1px solid ', '2px dashed ', 'none'], cursor: ['pointer', 'default', 'not-allowed', 'move'],
  overflow: ['hidden', 'auto', 'scroll', 'visible'], 'box-sizing': ['border-box', 'content-box'], visibility: ['visible', 'hidden'], float: ['left', 'right', 'none'], 'white-space': ['nowrap', 'normal', 'pre'],
  'font-family': ['sans-serif', 'serif', 'monospace', 'system-ui'], 'list-style': ['none', 'disc', 'decimal'], 'object-fit': ['cover', 'contain'], 'grid-template-columns': ['1fr 1fr', 'repeat(3, 1fr)', '100px 1fr'],
  transform: ['rotate(45deg)', 'scale(1.2)', 'translateX(10px)', 'translateY(10px)'], transition: ['all 0.3s', 'transform 0.3s ease'], 'border-radius': ['50%', '8px', '12px'], width: ['100%', '50%', 'auto'], margin: ['0 auto', '0'],
};
const COLORS = ['white', 'black', 'red', 'green', 'blue', 'teal', 'navy', 'tomato', 'orange', 'gold', 'purple', 'pink', 'gray', 'crimson', 'coral', 'salmon', 'olive', 'lime', 'cyan', 'magenta', 'violet', 'indigo', 'brown', 'yellow', 'transparent'];
const COLOR_PROP = /color|background|border|outline|shadow|fill/;
const TAGS = ['html', 'body', 'div', 'span', 'p', 'a', 'img', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'button', 'input', 'label', 'form', 'select', 'option', 'textarea', 'table', 'tr', 'td', 'th', 'header', 'nav', 'main', 'footer', 'section', 'article', 'strong', 'em', 'b', 'br', 'hr', 'pre', 'code', 'small', 'blockquote', 'figure', 'video'];
function cssSuggest(text, pos, extra = {}) {
  const before = text.slice(0, pos);
  if (before.lastIndexOf('/*') > before.lastIndexOf('*/')) return null;
  const inBlock = before.lastIndexOf('{') > before.lastIndexOf('}');
  if (!inBlock) {
    const w = before.match(/[\w.#-]+$/); if (!w) return null;
    const pre = w[0], lp = pre.toLowerCase(), cand = [...(extra.selectors || []), ...TAGS.filter(t => !pre.startsWith('.') && !pre.startsWith('#'))];
    const items = [...new Set(cand)].filter(s => s.toLowerCase().startsWith(lp) && s !== pre).map(s => ({ label: s, insert: s + ' {\n  ' + C + '\n}', desc: s.startsWith('.') ? 'класс селектору (HTMLдеги class)' : s.startsWith('#') ? 'id селектору' : short(WGLOSS[s]) || 'тег селектору', kind: 'селектор' }));
    return items.length ? { from: pos - pre.length, items } : null;
  }
  const seg = before.slice(Math.max(before.lastIndexOf('{'), before.lastIndexOf(';'), before.lastIndexOf('}')) + 1);
  const ci = seg.indexOf(':');
  if (ci < 0) {
    const w = seg.match(/[a-z-]+$/i); if (!w) return null;
    const pre = w[0].toLowerCase();
    const items = PROPS.filter(p => p.startsWith(pre) && p !== pre).map(p => ({ label: p, insert: p + ': ', desc: PROP_KY[p] || CSS_NAMES[p] || short(WGLOSS[p]) || '', kind: 'касиет', chain: true }));
    return items.length ? { from: pos - w[0].length, items } : null;
  }
  const prop = seg.slice(0, ci).trim().toLowerCase(), w = seg.slice(ci + 1).match(/[\w#().%-]*$/), pre = w ? w[0] : '', lp = pre.toLowerCase();
  const after = text.slice(pos), lineRest = after.slice(0, (after + '\n').indexOf('\n')).trim(), semi = lineRest ? '' : ';';
  const items = [];
  if (COLOR_PROP.test(prop)) for (const c of [...(extra.colors || []), ...COLORS]) if (c.toLowerCase().startsWith(lp) && c !== pre && !items.some(x => x.label === c)) items.push({ label: c, insert: c + semi, desc: (extra.colors || []).includes(c) ? 'ушул тапшырманын түсү' : 'түстүн аты', kind: 'түс', color: c });
  for (const v of VALS[prop] || []) if (v.startsWith(lp) && v !== pre) items.push({ label: v, insert: v.endsWith(' ') ? v : v + semi, desc: prop + ' маанилеринин бири', kind: 'маани' });
  for (const v of ['inherit', 'none', 'auto', '0']) if (pre && v.startsWith(lp) && v !== pre && !items.some(x => x.label === v)) items.push({ label: v, insert: v + semi, desc: 'жалпы маани', kind: 'маани' });
  return items.length ? { from: pos - pre.length, items } : null;
}

/* ---------- HTML ---------- */
const VOID = { br: 'br>', hr: 'hr>', img: 'img src="' + C + '" alt="">', input: 'input type="' + C + '">', meta: 'meta charset="utf-8">' };
const ATTRS = { class: 'класс (CSS үчүн ат)', id: 'уникалдуу ат', href: 'шилтеменин дареги', src: 'файлдын дареги', alt: 'сүрөттүн сүрөттөмөсү', style: 'ушул жерде CSS', type: 'түрү', placeholder: 'бош талаадагы кеңеш текст', value: 'маани', name: 'аты', title: 'чычкан келгенде чыгуучу текст', width: 'туурасы', height: 'бийиктиги', target: '_blank — жаңы өтмөктө ачат', for: 'кайсы input үчүн', rows: 'саптардын саны', checked: 'белгиленген', disabled: 'өчүрүлгөн' };
function htmlSuggest(text, pos) {
  const before = text.slice(0, pos), lt = before.lastIndexOf('<'), gt = before.lastIndexOf('>');
  if (lt > gt) {
    const seg = before.slice(lt + 1);
    if (/^\/?[\w-]*$/.test(seg)) {
      if (seg.startsWith('/')) {
        const open = [], re = /<(\/?)([a-zA-Z][\w-]*)[^>]*>/g; let m;
        while ((m = re.exec(before))) { if (VOID[m[2]]) continue; if (m[1]) { const k = open.lastIndexOf(m[2]); if (k >= 0) open.splice(k, 1); } else open.push(m[2]); }
        const t = open[open.length - 1]; return t && t.startsWith(seg.slice(1)) ? { from: lt + 2, items: [{ label: '/' + t, insert: t + '>', desc: `<${t}> тегин жабат`, kind: 'жабуу' }] } : null;
      }
      const items = TAGS.filter(t => t.startsWith(seg.toLowerCase()) && t !== seg).map(t => ({ label: t, insert: VOID[t] || t + '>' + C + '</' + t + '>', desc: short(WGLOSS[t]) || 'HTML тег', kind: 'тег' }));
      return items.length ? { from: lt + 1, items } : null;
    }
    if (((seg.match(/"/g) || []).length % 2)) return null;
    const w = seg.match(/\s([\w-]*)$/); if (!w) return null;
    const items = Object.entries(ATTRS).filter(([a]) => a.startsWith(w[1]) && a !== w[1]).map(([a, d]) => ({ label: a, insert: a + '="' + C + '"', desc: d, kind: 'атрибут' }));
    return items.length ? { from: pos - w[1].length, items } : null;
  }
  const w = before.match(/(?:^|[\s>])([a-z][a-z0-9]*)$/); if (!w) return null;
  const pre = w[1], items = TAGS.filter(t => t.startsWith(pre) && t !== pre).map(t => ({ label: '<' + t + '>', insert: '<' + (VOID[t] || t + '>' + C + '</' + t + '>'), desc: short(WGLOSS[t]) || 'HTML тег', kind: 'тег' }));
  return items.length ? { from: pos - pre.length, items } : null;
}

/* Russian: descriptions come from the glossaries or the COMPLETE_RU dictionary */
const SHORT_RU = new Map();
function ruDesc(d) {
  if (!d) return d;
  if (!SHORT_RU.size) { for (const k in GLOSS) if (GLOSS_RU[k]) SHORT_RU.set(short(GLOSS[k]), short(GLOSS_RU[k])); for (const k in WGLOSS) if (WGLOSS_RU[k]) SHORT_RU.set(short(WGLOSS[k]), short(WGLOSS_RU[k])); }
  let m;
  if (COMPLETE_RU[d]) return COMPLETE_RU[d];
  if (SHORT_RU.has(d)) return SHORT_RU.get(d);
  if ((m = d.match(/^<(.+)> тегин жабат$/))) return `закрывает тег <${m[1]}>`;
  if ((m = d.match(/^(.+) маанилеринин бири$/))) return `одно из значений ${m[1]}`;
  return d;
}
export function suggest(text, pos, lang, extra) {
  const r = lang === 'css' ? cssSuggest(text, pos, extra) : lang === 'html' ? htmlSuggest(text, pos) : jsSuggest(text, pos);
  if (r) r.items = r.items.slice(0, 8);
  if (r && getLang() === 'ru') r.items = r.items.map(it => ({ ...it, desc: ruDesc(it.desc), kind: COMPLETE_RU[it.kind] || it.kind }));
  return r;
}
export const CURSOR = C;
