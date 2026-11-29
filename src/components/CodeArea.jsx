import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { suggest, CURSOR } from '../lib/complete.js';

/* caret pixel position inside a textarea (mirror-div technique) */
function caretXY(ta, pos) {
  const cs = getComputedStyle(ta), d = document.createElement('div');
  for (const p of ['boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'tabSize']) d.style[p] = cs[p];
  Object.assign(d.style, { position: 'absolute', visibility: 'hidden', whiteSpace: 'pre-wrap', wordWrap: 'break-word', top: 0, left: '-9999px', borderStyle: 'solid', borderColor: 'transparent' });
  d.textContent = ta.value.slice(0, pos); const s = document.createElement('span'); s.textContent = '​'; d.appendChild(s); document.body.appendChild(d);
  const r = { x: s.offsetLeft - ta.scrollLeft, y: s.offsetTop - ta.scrollTop, lh: parseFloat(cs.lineHeight) || 20 }; d.remove(); return r;
}

export default function CodeArea({ value, onChange, lang = 'js', extra, taRef, className, ...rest }) {
  const own = useRef(null), ta = taRef || own, [sug, setSug] = useState(null), [act, setAct] = useState(0), [xy, setXY] = useState({ x: 0, y: 0 }), box = useRef(null), list = useRef(null);
  const refresh = (v, caret) => {
    const s = suggest(v, caret, lang, extra);
    if (s && s.items.length) { setSug(s); setAct(0); const c = caretXY(ta.current, caret); setXY({ x: c.x + ta.current.offsetLeft, y: c.y + c.lh + ta.current.offsetTop + 2 }); } else setSug(null);
  };
  const pend = useRef(null);
  const set = (v, caret, again) => { pend.current = { v, caret, again }; onChange(v); };
  useLayoutEffect(() => { const p = pend.current, t = ta.current; if (!p || !t || t.value !== p.v) return; pend.current = null; t.focus(); t.selectionStart = t.selectionEnd = p.caret; if (p.again) refresh(p.v, p.caret); });
  const accept = it => {
    const t = ta.current, caret = t.selectionStart, ind = (value.slice(0, sug.from).match(/(^|\n)([ \t]*)[^\n]*$/) || [])[2] || '';
    let ins = it.insert.replace(/\n/g, '\n' + ind); const k = ins.indexOf(CURSOR); ins = ins.replace(CURSOR, '');
    const v = value.slice(0, sug.from) + ins + value.slice(caret); setSug(null);
    set(v, sug.from + (k >= 0 ? k : ins.length), it.chain);
  };
  useEffect(() => { if (list.current) { const el = list.current.children[act]; if (el) el.scrollIntoView({ block: 'nearest' }); } }, [act]);
  const onKeyDown = e => {
    if (sug) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setAct((act + 1) % sug.items.length); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setAct((act - 1 + sug.items.length) % sug.items.length); return; }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); accept(sug.items[act]); return; }
      if (e.key === 'Escape') { e.preventDefault(); setSug(null); return; }
    }
    const t = e.target, s = t.selectionStart;
    if (e.key === 'Tab') { e.preventDefault(); set(value.slice(0, s) + '  ' + value.slice(t.selectionEnd), s + 2); }
    else if (e.key === 'Enter' && !e.shiftKey) {
      const line = value.slice(0, s).split('\n').pop(), ind = line.match(/^\s*/)[0], open = /[{([]\s*$/.test(line), close = /^\s*[})\]]/.test(value.slice(t.selectionEnd));
      e.preventDefault();
      const ins = '\n' + ind + (open ? '  ' : '') + (open && close ? '\n' + ind : '');
      set(value.slice(0, s) + ins + value.slice(t.selectionEnd), s + 1 + ind.length + (open ? 2 : 0));
    }
  };
  const w = box.current ? box.current.clientWidth : 300;
  return (
    <div className="cawrap" ref={box}>
      <textarea {...rest} ref={ta} className={className} spellCheck="false" autoCapitalize="off" autoCorrect="off" autoComplete="off" value={value}
        onChange={e => { onChange(e.target.value); refresh(e.target.value, e.target.selectionStart); }}
        onKeyDown={onKeyDown} onBlur={() => setTimeout(() => setSug(null), 150)} onClick={() => setSug(null)} onScroll={() => setSug(null)} />
      {sug && <ul className="acpop" ref={list} role="listbox" style={{ left: Math.max(4, Math.min(xy.x, w - 290)), top: xy.y }}>
        {sug.items.map((it, j) => <li key={it.label} role="option" aria-selected={j === act} className={j === act ? 'on' : ''} onPointerDown={e => e.preventDefault()} onMouseDown={e => e.preventDefault()} onClick={() => accept(it)} onMouseEnter={() => setAct(j)}>
          {it.color && <i style={{ background: it.color }} />}<b>{it.label}</b><span className="k">{it.kind}</span>{it.desc && <small>{it.desc}</small>}
        </li>)}
      </ul>}
    </div>
  );
}
