# parse the web reference PDF text (pdftotext -layout) into JSON: [{sec, name, cat, syn}]
import re, json, sys
src, out = sys.argv[1], sys.argv[2]
SECS = {'HTML — тегдер': 'html', 'CSS — касиеттер': 'cssp', 'CSS — селекторлор': 'csss', 'CSS — функциялар': 'cssf', 'CSS — @ эрежелер': 'cssa', 'JavaScript — сөздөр': 'jsk', 'JavaScript — операторлор': 'jso', 'JavaScript — объекттер жана глобалдар': 'jsg', 'JavaScript — объект мүчөлөрү': 'jsm', 'Браузер API — кошумча': 'api'}
rows, sec, last = [], None, None
for line in open(src, encoding='utf-8'):
    s = line.rstrip('\n')
    h = re.match(r'^\s(.+?) \|( \d+)?\s*$', s)
    if h and h.group(1).strip() in SECS: sec = SECS[h.group(1).strip()]; continue
    if not sec or 'Аталышы' in s or s.startswith('HTML / CSS / JavaScript'): continue
    m = re.match(r'^\s{1,4}(\d+)\s{2,}(.+)$', s)
    if m:
        parts = re.split(r'\s{2,}', m.group(2).strip())
        if len(parts) >= 3: name, cat, syn = parts[0], parts[1], '  '.join(parts[2:])
        elif len(parts) == 2: name, cat, syn = parts[0], parts[1], ''
        else: continue
        if last and last['sec'] == sec and not re.search('[а-яөүң]', cat, re.I):  # wrapped long name, not a new row
            last['name'] += name; last['syn'] = last['name']; continue
        last = {'sec': sec, 'name': name, 'cat': cat, 'syn': syn}; rows.append(last); continue
    c = s.strip()
    if last and c and not re.match(r'^\d$', c) and len(s) - len(s.lstrip()) > 15:
        # wrapped category text
        last['cat'] = (last['cat'] + ' ' + c).strip()
for r in rows:
    r['cat'] = r['cat'].replace(' initial;', '')
    if r['syn'].startswith(r['name']) and len(r['syn']) > len(r['name']) and r['sec'] in ('jsm', 'api', 'jsg'): r['name'] = r['syn']
json.dump(rows, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
from collections import Counter
print(Counter(r['sec'] for r in rows))
