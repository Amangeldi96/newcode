import { WGLOSS } from '../data/web.js';
export function webTokens(src, lang) {
  const re = lang === 'css'
    ? /(\/\*[\s\S]*?\*\/)|(@[a-z-]+)|([.#]?[a-zA-Z_][\w-]*)(?=\s*[,{])|([a-z-]+)(?=\s*:)|(#[0-9a-fA-F]{3,8}\b|-?\d*\.?\d+(?:px|%|rem|em|vw|vh|s|deg|fr)?|"[^"]*"|'[^']*')|([{}:;,()])|([a-zA-Z-]+)/g
    : /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z0-9]+)|([a-zA-Z-]+)(?==)|("[^"]*")|(\/?>)/g;
  const out = []; let last = 0, m;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push({ t: src.slice(last, m.index) });
    let cls, key;
    if (lang === 'css') { cls = m[1] ? 't-c' : m[2] ? 't-k' : m[3] ? 't-f' : m[4] ? 't-k' : m[5] ? 't-n' : m[6] ? 't-p' : 't-s'; key = (m[1] ? 'cm:' : m[2] ? 'at:' : m[3] ? 'sel:' : m[4] ? 'prop:' : m[5] ? 'val:' : m[6] ? 'p:' : 'word:') + m[0]; }
    else { cls = m[1] ? 't-c' : m[2] ? 't-k' : m[3] ? 't-f' : m[4] ? 't-s' : 't-p'; key = (m[1] ? 'cm:' : m[2] ? 'tag:' : m[3] ? 'attr:' : m[4] ? 'str:' : 'close:') + m[0]; }
    out.push({ t: m[0], cls, key }); last = re.lastIndex;
  }
  if (last < src.length) out.push({ t: src.slice(last) });
  return out;
}
export function webExplain(key) {
  const i = key.indexOf(':'), kind = key.slice(0, i), t = key.slice(i + 1);
  if (kind === 'cm') return 'Комментарий: браузер аны көрбөйт, ал адамдар үчүн.';
  if (kind === 'tag') { const n = t.replace(/[</]/g, '').toLowerCase(); return (t.startsWith('</') ? 'Жабуучу тег (</ белгиси менен). ' : 'Ачылуучу тег. ') + (WGLOSS[n] || n + ' — HTML тег.'); }
  if (kind === 'close') return t === '/>' ? 'Тегдин аягы.' : '> — тегдин аягы. Андан кийин мазмун башталат.';
  if (kind === 'attr') return 'Атрибут — тегге кошумча маалымат. ' + (WGLOSS[t] || '');
  if (kind === 'str') return 'Атрибуттун мааниси тырмакчада жазылат: ' + t;
  if (kind === 'sel') return t.startsWith('.') ? `${t} — селектор: class="${t.slice(1)}" болгон элементтер.` : t.startsWith('#') ? `${t} — селектор: id="${t.slice(1)}" болгон элемент.` : `${t} — селектор: бардык <${t}> тегдери.` + (WGLOSS[t] ? ' (' + WGLOSS[t] + ')' : '');
  if (kind === 'prop') return 'CSS касиети: ' + (WGLOSS[t] || t);
  if (kind === 'at') return WGLOSS[t] || t + ' — атайын CSS эрежеси.';
  if (kind === 'val') { if (t.startsWith('#')) return `${t} — түстүн hex коду (кызыл, жашыл, көк үлүштөрү).`; const u = (t.match(/[a-z%]+$/) || [''])[0]; return `${t} — маани.` + ({ px: ' px — экрандын пикселдери.', '%': ' % — ата-элементке салыштырмалуу.', rem: ' rem — негизги тамга өлчөмүнө салыштырмалуу.', em: ' em — өзүнүн тамга өлчөмүнө салыштырмалуу.', s: ' s — секунд.', deg: ' deg — градус (бурч).', fr: ' fr — бош орундун бөлүгү.', vw: ' vw — экрандын туурасынын пайызы.', vh: ' vh — экрандын бийиктигинин пайызы.' }[u] || ''); }
  if (kind === 'p') return ({ '{': '{ — эрежелер блогу башталды.', '}': '} — блок бүттү.', ':': ': — касиет менен маанини бөлөт.', ';': '; — бир касиеттин аягы.', ',': ', — бир нече селектор же маани.', '(': '( — функциянын маанилери башталат.', ')': ') — бүттү.' })[t];
  if (kind === 'word') return WGLOSS[t] || `${t} — CSS маани (ачкыч сөз).`;
  return null;
}
