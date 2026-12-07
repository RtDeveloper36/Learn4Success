"""Builds the test-series data from the five source test pages.
Usage: python3 scripts/build_tests.py <folder with the .html test files>
Writes public/tests/<id>.json (questions), public/tests/img/<id>/*.png (question pictures) and content/tests-data.ts (list)."""
import base64, glob, json, os, re, shutil, sys

SRC = sys.argv[1]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'tests')
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)

def read(pre): return open(glob.glob(os.path.join(SRC, pre + '*.html'))[0], encoding='utf-8').read()

def lit(s, i):
    op = s[i]; cl = '}' if op == '{' else ']'; d = 0; q = None; esc = False
    for j in range(i, len(s)):
        c = s[j]
        if q:
            if esc: esc = False
            elif c == '\\': esc = True
            elif c == q: q = None
            continue
        if c in '"\'': q = c
        elif c == op: d += 1
        elif c == cl:
            d -= 1
            if d == 0: return s[i:j + 1]

def tag_json(s, id_):
    return json.loads(re.search(r'<script[^>]*id="%s"[^>]*>(.*?)</script>' % id_, s, re.S).group(1))

def clean(t):
    return (t or '').strip()

TESTS = []

def add(meta, secs, qs):
    """secs: [(id, en, hi)], qs: list of dicts with key s = section id. Questions are grouped by section."""
    order = {sid: i for i, (sid, _, _) in enumerate(secs)}
    qs = sorted(qs, key=lambda q: order[q['s']])  # stable: keeps the source order inside a section
    for q in qs: q['s'] = order[q['s']]
    counts = [sum(1 for q in qs if q['s'] == i) for i in range(len(secs))]
    keep = [i for i, c in enumerate(counts) if c]
    remap = {old: new for new, old in enumerate(keep)}
    for q in qs: q['s'] = remap[q['s']]
    sections = [{'id': secs[i][0], 'en': secs[i][1], 'hi': secs[i][2], 'n': counts[i]} for i in keep]
    json.dump({'id': meta['id'], 'qs': qs}, open(os.path.join(OUT, meta['id'] + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    TESTS.append({**meta, 'n': len(qs), 'sections': sections, 'kb': round(os.path.getsize(os.path.join(OUT, meta['id'] + '.json')) / 1024)})
    print(meta['id'], len(qs), [s['n'] for s in sections])

# 1. SSC CGL 2026 PYQ, General Studies (English, with explanations)
s = read('d96b4d1b'); B = json.loads(lit(s, s.find('{', s.find('const BANK = '))))
HI = {'HIS': 'इतिहास', 'GEO': 'भूगोल', 'POL': 'राजव्यवस्था', 'ECO': 'अर्थव्यवस्था', 'PHY': 'भौतिकी', 'CHE': 'रसायन विज्ञान', 'BIO': 'जीव विज्ञान',
      'SCI': 'विज्ञान और प्रौद्योगिकी', 'ENV': 'पर्यावरण', 'ART': 'कला और संस्कृति', 'SPO': 'खेल', 'BOOK': 'पुस्तकें और पुरस्कार', 'CA': 'करेंट अफेयर्स',
      'ENG': 'अंग्रेज़ी', 'QA': 'गणित और रीज़निंग'}
add({'id': 'cgl26-gs', 'en': 'SSC CGL 2026 PYQ: General Studies', 'hi': 'SSC CGL 2026 PYQ: सामान्य अध्ययन', 'lang': 'en', 'marks': 2, 'neg': 0.5, 'secPerQ': 36,
     'about': ['Previous-year questions with explanations. English only.', 'पिछले वर्ष के प्रश्न, व्याख्या सहित। केवल अंग्रेज़ी में।']},
    [(x['id'], x['name'], HI.get(x['id'], x['name'])) for x in B['sections']],
    [{'s': q['sec'], 'en': clean(q['q']), 'o': q['o'], 'a': q['a'], 'ex': clean(q.get('e'))} for q in B['questions']])

# 2. Reasoning mock 01 (bilingual)
s = read('fd8e553f'); S = tag_json(s, 'bankData'); qs = []
for i, sec in enumerate(S):
    for q in sec['q']:
        qs.append({'s': f's{i}', 'en': clean(q['q']), 'hi': clean(q.get('qh')), 'o': q['o'], 'oh': q.get('oh'), 'a': q['a'], 'ex': clean(q.get('e'))})
add({'id': 'cgl-reason-01', 'en': 'SSC CGL Reasoning Mock 01', 'hi': 'SSC CGL रीज़निंग मॉक 01', 'lang': 'bi', 'marks': 2, 'neg': 0.5, 'secPerQ': round(120 * 60 / 210),
     'about': ['Analogy, odd one out and coding-decoding. English and Hindi.', 'सादृश्यता, विषम चुनें और कोडिंग-डिकोडिंग। अंग्रेज़ी और हिंदी।']},
    [(f's{i}', sec['name'], sec.get('nameh') or sec['name']) for i, sec in enumerate(S)], qs)

# 3. GK & GS marathon (bilingual, topic-wise)
s = read('1acf1b92'); G = tag_json(s, 'bank'); topics = []
for q in G:
    if q['topic'] not in [t[0] for t in topics]: topics.append((q['topic'], q['topic'], q.get('topic_hi') or q['topic']))
add({'id': 'gk-marathon-27sep', 'en': 'SSC GK & GS Marathon (27 Sept)', 'hi': 'SSC जीके और जीएस मैराथन (27 सितंबर)', 'lang': 'bi', 'marks': 2, 'neg': 0.5, 'secPerQ': round(240 * 60 / len(G)),
     'about': ['Static GK and general science, grouped by topic. English and Hindi.', 'स्टैटिक जीके और सामान्य विज्ञान, टॉपिक के अनुसार। अंग्रेज़ी और हिंदी।']},
    topics, [{'s': q['topic'], 'en': clean(q['stem']), 'hi': clean(q.get('stem_hi')), 'o': q['opts'], 'oh': q.get('opts_hi'), 'a': q['ans'], 'ex': clean(q.get('note'))} for q in G])

# 4. SSC JE 2025 General Awareness (bilingual, all shifts)
s = read('dfd1bc91'); D = json.loads(lit(s, s.find('[', s.find('const DATA = '))))
JEGA_HI = {'P': 'राजव्यवस्था और शासन', 'H': 'इतिहास', 'G': 'भूगोल', 'E': 'अर्थव्यवस्था और सरकारी योजनाएँ', 'A': 'कला और संस्कृति', 'T': 'विज्ञान और प्रौद्योगिकी',
           'S': 'खेल', 'C': 'करेंट अफेयर्स और नियुक्तियाँ', 'B': 'पुस्तकें और लेखक'}
secs = json.loads(re.sub(r',\s*]', ']', lit(s, s.find('[', s.find('const SECTIONS = ')))))
add({'id': 'je25-ga', 'en': 'SSC JE 2025: General Awareness', 'hi': 'SSC JE 2025: सामान्य जागरूकता', 'lang': 'bi', 'marks': 1, 'neg': 0.25, 'secPerQ': 36,
     'about': ['Questions from every shift of SSC JE 2025. English and Hindi.', 'SSC JE 2025 की हर शिफ़्ट के प्रश्न। अंग्रेज़ी और हिंदी।']},
    [(c, en, JEGA_HI.get(c, en)) for c, en, _ in secs],
    [{'s': q['c'], 'en': clean(q['qe']), 'hi': clean(q.get('qh')), 'o': q['oe'], 'oh': q.get('oh'), 'a': q['a'], 'ex': clean(q.get('n')), 'src': q.get('src')} for q in D])

# 5. SSC JE 2025 Reasoning (Hindi as printed pictures, exact symbols as pictures, dropped questions)
s = read('02729b3e'); D = json.loads(lit(s, s.find('[', s.find('const DATA = '))))
secs = json.loads(re.sub(r',\s*]', ']', lit(s, s.find('[', s.find('const SECTIONS = ')))))
JERE_HI = {'AN': 'सादृश्यता', 'CL': 'वर्गीकरण / विषम चुनें', 'SE': 'श्रृंखला', 'CD': 'कोडिंग-डिकोडिंग', 'MO': 'गणितीय संक्रियाएँ', 'AR': 'अंकगणितीय तर्क',
           'BR': 'रक्त संबंध', 'PZ': 'पहेली और व्यवस्था', 'SY': 'न्याय निगमन (सिलोजिज़्म)', 'SA': 'कथन, पूर्वधारणा और कारण', 'IJ': 'निष्कर्ष और निर्णय',
           'DW': 'शब्दकोश क्रम और शब्द निर्माण', 'SI': 'सामाजिक और भावनात्मक बुद्धि'}
IMG = os.path.join(OUT, 'img', 'je25-reason'); os.makedirs(IMG)
def pic(v, name):
    """[data-url, w, h] → ['tests/img/je25-reason/<name>.png', w, h]"""
    if not v: return None
    url, w, h = v
    open(os.path.join(IMG, name + '.png'), 'wb').write(base64.b64decode(url.split(',', 1)[1]))
    return [f'/tests/img/je25-reason/{name}.png', w, h]
qs = []
for q in D:
    n = q['id']
    item = {'s': q['c'], 'en': clean(q['qe']), 'hi': '', 'o': q['oe'], 'a': q['a'], 'ex': clean(q.get('n')), 'src': q.get('src'),
            'imgHi': pic(q['qhi'], f'{n}-qh'), 'oimgHi': [pic(v, f'{n}-oh{k}') for k, v in enumerate(q['ohi'])]}
    if q.get('qi'): item['img'] = pic(q['qi'], f'{n}-q')
    if q.get('oi'): item['oimg'] = [pic(v, f'{n}-o{k}') for k, v in enumerate(q['oi'])]
    if q.get('drop'): item['drop'] = 1
    qs.append(item)
add({'id': 'je25-reason', 'en': 'SSC JE 2025: Reasoning', 'hi': 'SSC JE 2025: रीज़निंग', 'lang': 'bi', 'marks': 1, 'neg': 0.25, 'secPerQ': 36,
     'about': ['Questions from every shift of SSC JE 2025. Hindi is shown exactly as printed in the exam. Dropped questions give marks to everyone.',
               'SSC JE 2025 की हर शिफ़्ट के प्रश्न। हिंदी ठीक वैसे दिखती है जैसे परीक्षा में छपी थी। रद्द प्रश्नों के अंक सभी को मिलते हैं।']},
    [(c, en, JERE_HI.get(c, en)) for c, en, _ in secs], qs)

with open(os.path.join(ROOT, 'content', 'tests-data.ts'), 'w') as f:
    f.write('// Generated by scripts/build_tests.py. Do not edit by hand.\n')
    f.write("export interface TestSection { id: string; en: string; hi: string; n: number }\n")
    f.write("export interface TestPack { id: string; en: string; hi: string; lang: 'en' | 'bi'; marks: number; neg: number; secPerQ: number; about: [string, string]; n: number; kb: number; sections: TestSection[] }\n")
    f.write('export const TEST_PACKS: TestPack[] = ' + json.dumps(TESTS, ensure_ascii=False) + ';\n')
