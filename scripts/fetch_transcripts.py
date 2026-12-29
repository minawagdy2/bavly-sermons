#!/usr/bin/env python3
"""بينزّل نص العظات (الترجمة) من يوتيوب للي لسه معندوش نص، ويكتبه في tr/<id>.json.

الفورمات: {"i": id, "s": مدة العظة بالثواني, "x": النص المنظّف, "c": [[بداية, نص], ...]}
لو الترجمة مش عربية أو مش موجودة، بيتخطى العظة.
"""
import json, os, re, sys, time, unicodedata, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/121.0 Safari/537.36')
AR = re.compile(r'[\u0600-\u06FF]')


def norm(t):
    t = unicodedata.normalize('NFKC', t)
    t = re.sub(r'\[[^\]]*\]', ' ', t)
    t = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', t)
    t = t.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[^\w\u0600-\u06FF ]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()


def get(url, timeout=25):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'ar,en;q=0.8'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode('utf-8', 'ignore')


def cues_for(vid):
    """يرجع [(start, text)] أو None."""
    html = get('https://www.youtube.com/watch?v=' + vid)
    m = re.search(r'"captionTracks":(\[.*?\])', html)
    if not m:
        return None, None
    try:
        tracks = json.loads(m.group(1))
    except Exception:
        return None, None
    ar = [t for t in tracks if str(t.get('languageCode', '')).startswith('ar')]
    if not ar:
        return None, None
    manual = [t for t in ar if t.get('kind') != 'asr']
    track = (manual or ar)[0]
    xml = get(track['baseUrl'])
    cues = []
    for mm in re.finditer(r'<text start="([\d.]+)"[^>]*>(.*?)</text>', xml, re.S):
        start = float(mm.group(1))
        txt = mm.group(2)
        txt = (txt.replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
                  .replace('&quot;', '"').replace('&#39;', "'"))
        txt = re.sub(r'<[^>]+>', '', txt)
        txt = txt.strip()
        if txt:
            cues.append([round(start, 1), txt])
    if not cues:
        return None, None
    return cues, track.get('languageCode')


def main():
    limit = 200
    dry = '--dry-run' in sys.argv
    for a in sys.argv[1:]:
        if a.startswith('--limit'):
            limit = int(a.split('=')[1])
    rows = json.load(open(os.path.join(ROOT, 'data.json'), encoding='utf-8'))
    trdir = os.path.join(ROOT, 'tr')
    os.makedirs(trdir, exist_ok=True)
    todo = [r for r in rows if not os.path.exists(os.path.join(trdir, r['id'] + '.json'))]
    print('عظات من غير نص: %d | هنجرب %d' % (len(todo), min(limit, len(todo))))
    made = 0
    for r in todo[:limit]:
        try:
            cues, lang = cues_for(r['id'])
        except urllib.error.HTTPError as e:
            print('blocked/failed', r['id'], e.code)
            if e.code in (429, 403):
                print('اتوقفنا: يوتيوب رافض الطلبات')
                break
            continue
        except Exception as e:
            print('err', r['id'], type(e).__name__)
            continue
        if not cues:
            if dry:
                print('no-arabic-captions', r['id'])
            time.sleep(0.4)
            continue
        text = norm(' '.join(c[1] for c in cues))
        if len(AR.findall(text)) < 0.5 * max(1, len(text)) or len(text) < 300:
            time.sleep(0.4)
            continue
        if dry:
            print('OK', r['id'], lang, 'cues', len(cues), 'chars', len(text))
            made += 1
            time.sleep(0.4)
            continue
        doc = {'i': r['id'], 's': int(r.get('secs') or 0), 'x': text,
               'c': [[c[0], norm(c[1])] for c in cues]}
        with open(os.path.join(trdir, r['id'] + '.json'), 'w', encoding='utf-8') as f:
            json.dump(doc, f, ensure_ascii=False, separators=(',', ':'))
        made += 1
        time.sleep(0.6)
    print('اتعمل: %d' % made)


if __name__ == '__main__':
    main()
