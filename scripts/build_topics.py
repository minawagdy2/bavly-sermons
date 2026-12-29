#!/usr/bin/env python3
"""يبني topics.json من نصوص العظات: لكل موضوع، العظات اللي اتكلم فيها عنه.

  python3 scripts/build_topics.py
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (مفتاح, الاسم, بدايات الكلمات, كلمات مستبعدة, كل المجموعات الإضافية لازم تتحقق)
TOPICS = [
    ('salah',  'الصلاة',           ['صلاه', 'صلات', 'صلوات', 'صلو', 'نصلي'], ['صلاح']),
    ('mahaba', 'المحبة',           ['محب', 'حب'], ['حبل', 'محبوس', 'حبس', 'حبك']),
    ('tawba',  'التوبة والاعتراف', ['توب', 'اعتراف', 'اعترف'], []),
    ('salib',  'الصليب والفداء',   ['صليب', 'فدا', 'خلاصنا', 'خلاصي', 'مخلص'], ['فداوود']),
    ('iman',   'الإيمان',          ['ايمان', 'امن', 'امنوا', 'امنت'], ['امنع', 'امنيات', 'امنيه']),
    ('raja',   'الرجاء',           ['رجاء', 'رجانا', 'امل', 'نامل'], ['املا']),
    ('tawado', 'الاتضاع',          ['اتضاع', 'تواضع', 'متواضع'], []),
    ('sawm',   'الصوم',            ['صوم', 'صيام', 'صايم', 'يصوم'], ['صوميل']),
    ('qiyama', 'القيامة',          ['قيام', 'قبر', 'القبر'], ['قاموس']),
    ('maryam', 'العذراء مريم',     ['مريم', 'عذراء', 'عدرا'], []),
    ('ruh',    'الروح القدس',      ['روح'], ['روحيه', 'روحت'], ['قدس']),
    ('kitab',  'الكتاب المقدس',    ['كتاب', 'انجيل', 'مزمور', 'مزامير'], []),
    ('khedma', 'الخدمة والكرازة',  ['خدم', 'كراز'], ['خدمات']),
    ('abadia', 'الأبدية والموت',   ['ابديه', 'ابدي', 'ابد', 'موت'], ['ابدا']),
    ('shefa',  'الشفاء والمعجزات', ['شفاء', 'شفا', 'معجز'], ['شفايف', 'شفاه', 'شفاع']),
    ('bait',   'البيت والعائلة',   ['=بيت', '=بيتك', '=بيتي', '=بيته', '=بيتنا', '=بيتكم', '=بيوت', 'جواز', 'اولاد', '=اسره', '=اسرته'], []),
]

MIN_HITS = 3
MAX_DOCS = 300


def main():
    trdir = os.path.join(ROOT, 'tr')
    rows = {}
    try:
        for r in json.load(open(os.path.join(ROOT, 'data.json'), encoding='utf-8')):
            rows[r['id']] = r
    except Exception:
        pass
    docs = {}
    for f in os.listdir(trdir):
        if not f.endswith('.json'):
            continue
        try:
            d = json.load(open(os.path.join(trdir, f), encoding='utf-8'))
        except Exception:
            continue
        if d.get('x'):
            docs[d['i']] = d['x'].split()
    out = []
    for t in TOPICS:
        key, label, prefixes, excludes = t[0], t[1], t[2], t[3]
        allof = t[4] if len(t) > 4 else None
        scored = []
        for did, words in docs.items():
            n = 0
            for w in words:
                if any(w.startswith(p) for p in excludes if not p.startswith('=')):
                    continue
                if any((w == p[1:] if p.startswith('=') else w.startswith(p)) for p in prefixes):
                    n += 1
            if n < MIN_HITS:
                continue
            if allof:
                for grp in allof:
                    if not any(w.startswith(grp) for w in words):
                        n = 0
                        break
                if not n:
                    continue
            scored.append((n, did))
        scored.sort(key=lambda x: (-x[0], rows.get(x[1], {}).get('date', '')))
        keep = [d for _, d in scored[:MAX_DOCS]]
        out.append({'k': key, 'label': label, 'n': len(keep), 'docs': keep})
    out.sort(key=lambda x: -x['n'])
    json.dump({'topics': out, 'base': len(docs)},
              open(os.path.join(ROOT, 'topics.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
    print('transcripts %d | topics %d' % (len(docs), len(out)))
    for t in out:
        print('  %-18s %4d' % (t['label'], t['n']))


if __name__ == '__main__':
    main()
