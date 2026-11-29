export const FMT_SRC = `function __fmt(v, top){ if (typeof v==='string') return top? v : "'"+v+"'"; if (v===null) return 'null'; if (v===undefined) return 'undefined';
 if (typeof v==='function') return '[Function: '+(v.name||'anonymous')+']';
 if (Array.isArray(v)) return '[' + v.map(x=>__fmt(x,false)).join(', ') + ']';
 if (v instanceof Promise) return 'Promise { <pending> }';
 if (v instanceof Set) return 'Set('+v.size+') { '+[...v].map(x=>__fmt(x,false)).join(', ')+' }';
 if (v instanceof Map) return 'Map('+v.size+') { '+[...v].map(([k,x])=>__fmt(k,false)+' => '+__fmt(x,false)).join(', ')+' }';
 if (v instanceof Error) return v.name+': '+v.message;
 if (typeof Element!=='undefined' && v instanceof Element) return '<'+v.tagName.toLowerCase()+(v.id?'#'+v.id:'')+'>';
 if (typeof v==='object') { const ks=Object.keys(v); const name = v.constructor && v.constructor.name && v.constructor.name!=='Object' ? v.constructor.name+' ' : ''; return name + (ks.length? '{ '+ks.map(k=>k+': '+__fmt(v[k],false)).join(', ')+' }' : '{}'); }
 return String(v); }`;
