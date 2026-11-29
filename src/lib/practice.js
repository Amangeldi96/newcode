import { FMT_SRC } from './fmt.js';
import { getLang } from './i18n.js';
const RU = () => getLang() === 'ru', Tx = (ky, ru) => (RU() ? ru : ky);
const PRAC_FMT = FMT_SRC;
export function guardLoops(code) {
  let out = '', i = 0; const n = code.length;
  while (i < n) {
    const ch = code[i];
    if (ch === '"' || ch === "'" || ch === '`') { let j = i + 1; while (j < n && code[j] !== ch) { if (code[j] === '\\') j++; j++; } out += code.slice(i, j + 1); i = j + 1; continue; }
    if (ch === '/' && code[i + 1] === '/') { const j = code.indexOf('\n', i); const e = j < 0 ? n : j; out += code.slice(i, e); i = e; continue; }
    const m = /^(for|while)\s*\(/.exec(code.slice(i, i + 12));
    if (m && !/[\w$]/.test(code[i - 1] || '')) {
      let j = i + m[0].length, depth = 1; while (j < n && depth) { if (code[j] === '(') depth++; else if (code[j] === ')') depth--; j++; }
      let k = j; while (k < n && /\s/.test(code[k])) k++;
      if (code[k] === '{') { out += code.slice(i, k + 1) + 'if(++__lg>300000)throw new Error("' + Tx('Чексиз цикл: цикл өтө көп кайталанды', 'Бесконечный цикл: слишком много повторов') + '");'; i = k + 1; continue; }
    }
    out += ch; i++;
  }
  return out;
}
export function pracDoc(html, code) {
  const head = `<!doctype html><html><head><meta charset="utf-8"><style>body{font:15px/1.45 system-ui,sans-serif;color:#1f1b3d;padding:10px;margin:0}</style></head><body>${html || ''}\n<script>`;
  const mk = off => `window.__logs=[];window.__errs=[];var __lg=0;${PRAC_FMT};['log','error','warn'].forEach(function(k){console[k]=function(){var a=[].slice.call(arguments).map(function(x){return __fmt(x,true)}).join(' ');window.__logs.push({k:k==='log'?'':k[0],t:a});}});window.onerror=function(m,s,l){window.__errs.push(String(m).replace(/^Uncaught /,'')+(l>${off}?' ('+${RU() ? "'строка '+(l-" + off + ")" : "(l-" + off + ")+'-сап'"}+')':''));return true;};<\/script>\n<script>\n`;
  const off = (head + mk(0)).split('\n').length - 1;
  return head + mk(off) + guardLoops(code).replace(/<\/script/gi, '<\\/script') + '<\/script></body></html>';
}
export function ctxFor(f, code) {
  const win = f.contentWindow, doc = f.contentDocument, logs = (win.__logs || []);
  const norm = (prop, val) => { const t = doc.createElement('div'); t.style.setProperty(prop, val); doc.body.append(t); const v = win.getComputedStyle(t).getPropertyValue(prop); t.remove(); return v; };
  const c = {
    win, doc, logs, q: s => doc.querySelector(s), qa: s => [...doc.querySelectorAll(s)],
    click: s => doc.querySelector(s)?.click(),
    type: (s, v) => { const el = doc.querySelector(s); if (!el) return; el.value = v; el.dispatchEvent(new win.Event('input', { bubbles: true })); },
    key: k => doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: k, bubbles: true })),
    wait: ms => new Promise(r => setTimeout(r, ms)),
    ok: (b, msg) => ({ ok: !!b, msg }),
    text: (s, t, msg) => { const el = doc.querySelector(s); return { ok: !!el && el.textContent.trim() === t, msg: msg || Tx(`${s} тексти «${t}»`, `текст ${s} — «${t}»`) + (el ? (el.textContent.trim() === t ? '' : Tx(` (азыр: «${el.textContent.trim()}»)`, ` (сейчас: «${el.textContent.trim()}»)`)) : Tx(' (элемент табылган жок)', ' (элемент не найден)')) }; },
    css: (s, p, v) => { const el = doc.querySelector(s); const got = el ? win.getComputedStyle(el).getPropertyValue(p) : ''; const exp = norm(p, v); return { ok: !!el && got === exp, msg: `${s} → ${p}: ${v}` + (got === exp ? '' : Tx(` (азыр: ${got || 'жок'})`, ` (сейчас: ${got || 'нет'})`)) }; },
    hasClass: (s, k) => ({ ok: !!doc.querySelector(s)?.classList.contains(k), msg: Tx(`${s} элементинде ${k} классы бар`, `у элемента ${s} есть класс ${k}`) }),
    value: (s, v) => ({ ok: doc.querySelector(s)?.value === v, msg: Tx(`${s} талаасынын мааниси «${v}»`, `значение поля ${s} — «${v}»`) }),
    logHas: (t, msg) => ({ ok: logs.some(l => l.t.trim() === t), msg }),
    logsEq: (arr, msg) => ({ ok: JSON.stringify(logs.filter(l => !l.k).map(l => l.t.trim())) === JSON.stringify(arr), msg: msg + (JSON.stringify(logs.filter(l => !l.k).map(l => l.t.trim())) === JSON.stringify(arr) ? '' : Tx(` (күтүлгөн: ${arr.join(', ')})`, ` (ожидалось: ${arr.join(', ')})`)) }),
    codeHas: (re, msg) => ({ ok: re.test(code), msg }),
  };
  return c;
}
const CSS_NAMES_RU = { background: 'фон', 'background-color': 'фон', color: 'цвет текста', width: 'ширина', height: 'высота', 'border-radius': 'углы', border: 'рамка', transform: 'поворот', 'box-shadow': 'тень', 'font-size': 'размер шрифта', 'font-weight': 'толщина', 'text-align': 'выравнивание', 'text-transform': 'регистр', 'letter-spacing': 'межбуквенный интервал', padding: 'внутренний отступ', display: 'тип расположения', 'justify-content': 'по горизонтали', 'align-items': 'по вертикали', gap: 'промежуток', 'flex-direction': 'направление', 'grid-template-columns': 'колонки', position: 'позиция', top: 'сверху', left: 'слева', right: 'справа' };
const CSS_NAMES_KY = { background: 'фон', 'background-color': 'фон', color: 'тексттин түсү', width: 'туурасы', height: 'бийиктиги', 'border-radius': 'бурчтар', border: 'чек', transform: 'айлануу', 'box-shadow': 'көлөкө', 'font-size': 'тамга өлчөмү', 'font-weight': 'калыңдык', 'text-align': 'тегиздөө', 'text-transform': 'тамга түрү', 'letter-spacing': 'тамга аралыгы', padding: 'ички аралык', display: 'жайгашуу түрү', 'justify-content': 'горизонталь жайгашуу', 'align-items': 'вертикаль жайгашуу', gap: 'аралык', 'flex-direction': 'багыт', 'grid-template-columns': 'мамычалар', position: 'позиция', top: 'үстү', left: 'сол', right: 'оң' };
export const CSS_NAMES = new Proxy({}, { get: (_, k) => (RU() && CSS_NAMES_RU[k]) || CSS_NAMES_KY[k], has: (_, k) => k in CSS_NAMES_KY });
export const cssMin = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').replace(/;}/g, '}').trim();
export function cssTips(user) {
  const tips = [], u = user.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const p of ['margin', 'padding']) { const n = ['top', 'right', 'bottom', 'left'].filter(s => new RegExp(`${p}-${s}\\s*:`).test(u)).length; if (n >= 2) tips.push(Tx(`${p}-top/right/bottom/left өзүнчө жазылыптыр. Бир сапта жазса болот: ${p}: үстү оң асты сол;`, `${p}-top/right/bottom/left написаны отдельно. Можно в одну строку: ${p}: верх право низ лево;`)); }
  if (/border-width/.test(u) && /border-style/.test(u)) tips.push(Tx('border-width, border-style, border-color — бир сапка: border: 3px solid red;', 'border-width, border-style, border-color — в одну строку: border: 3px solid red;'));
  if (/background-color\s*:/.test(u)) tips.push(Tx('background-color ордуна кыскасы: background', 'вместо background-color короче: background'));
  const props = (u.match(/[a-z-]+\s*:/g) || []).map(x => x.replace(/\s*:/, '')); const dup = props.filter((p, i) => props.indexOf(p) !== i);
  if (dup.length) tips.push(Tx(`${[...new Set(dup)].join(', ')} эки жолу жазылыптыр — кийинкиси гана иштейт, биринчисин өчүр.`, `${[...new Set(dup)].join(', ')} написано дважды — работает только последнее, удали первое.`));
  if (/display\s*:\s*block/.test(u)) tips.push(Tx('div демейки боюнча эле display: block — бул сапты өчүрсө болот.', 'div и так по умолчанию display: block — эту строку можно удалить.'));
  return tips;
}
