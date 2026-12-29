#!/usr/bin/env python3
"""بيبني فهرس البحث من ملفات tr/*.json.

المخرجات:
  search/docs.json  {"docs": [id...], "count": N}
  search/<hex>.json {"c": حرف, "t": {كلمة: [أرقام العظات]}}
"""
import json, os, re, sys, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STOP = set('من في على عن مع الي الى ان لا ما هو هي ده دي هذا هذه ذلك التي الذي او و ثم قد كان كانت يكون انه انها به بها له لها فيه فيها كل بعض غير بين عند حتي ايضا كما لكن لان لانه اذا لم لن ولا وما وهو وهي'.split())


def main():
    trdir = os.path.join(ROOT, 'tr')
    ids = sorted(f[:-5] for f in os.listdir(trdir) if f.endswith('.json'))
    docs, texts = [], {}
    for i in ids:
        try:
            d = json.load(open(os.path.join(trdir, i + '.json'), encoding='utf-8'))
        except Exception:
            continue
        if not d.get('x'):
            continue
        docs.append(i)
        texts[i] = d['x']
    post = collections.defaultdict(list)
    for di, did in enumerate(docs):
        seen = set()
        for w in texts[did].split():
            if len(w) < 3 or w in STOP or w in seen:
                continue
            seen.add(w)
            post[w].append(di)
    shards = collections.defaultdict(dict)
    for w, v in post.items():
        shards[w[0]][w] = v
    outdir = os.path.join(ROOT, 'search')
    os.makedirs(outdir, exist_ok=True)
    written = 0
    for ch, terms in shards.items():
        fn = os.path.join(outdir, '%04x.json' % ord(ch))
        s = json.dumps({'c': ch, 't': terms}, ensure_ascii=False, separators=(',', ':'))
        if os.path.exists(fn) and open(fn, encoding='utf-8').read() == s:
            continue
        open(fn, 'w', encoding='utf-8').write(s)
        written += 1
    # نشيل الشارد اللي مبقاش فيه كلمات
    keep = {'%04x.json' % ord(ch) for ch in shards}
    for f in os.listdir(outdir):
        if f.endswith('.json') and f != 'docs.json' and f not in keep:
            os.remove(os.path.join(outdir, f))
    json.dump({'docs': docs, 'count': len(docs)},
              open(os.path.join(outdir, 'docs.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, separators=(',', ':'))
    print('عظات في الفهرس: %d | كلمات: %d | شاردات اتكتبت: %d' % (len(docs), len(post), written))


if __name__ == '__main__':
    main()
