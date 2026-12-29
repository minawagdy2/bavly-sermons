#!/usr/bin/env python3
"""Spoken-search index refresh (transcripts -> tr/ -> search/).

Commands:
  plan                 list sermons in data.json that have no transcript yet
  fetchlist [N]        print ready `tools web_fetch` commands for the first N missing
  ingest FILE...       turn saved web_fetch --json results into tr/<id>.json
  build [--force]      rebuild search/ and run the integrity checks (all-or-nothing)
  verify               integrity checks only, no writes

A transcript can only be fetched through the tools box `tools web_fetch`
(a watch page returns a "## Transcript" section). YouTube answers 429 to
every other network, including GitHub Actions runners. See README.
"""
import json, os, re, shutil, subprocess, sys, tempfile, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR = os.path.join(ROOT, 'tr')
SEARCH = os.path.join(ROOT, 'search')
AR = re.compile(r'[\u0600-\u06FF]')


def norm(t):
    t = unicodedata.normalize('NFKC', t)
    t = re.sub(r'\[[^\]]*\]', ' ', t)
    t = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', t)
    t = t.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[^\w\u0600-\u06FF ]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()


def rows():
    return json.load(open(os.path.join(ROOT, 'data.json'), encoding='utf-8'))


def have():
    if not os.path.isdir(TR):
        return set()
    return {f[:-5] for f in os.listdir(TR) if f.endswith('.json')}


def cmd_plan():
    r, h = rows(), have()
    miss = [x for x in r if x['id'] not in h]
    with open(os.path.join(ROOT, 'tr-todo.txt'), 'w', encoding='utf-8') as f:
        for x in miss:
            f.write('%s\t%s\t%s\n' % (x['id'], x.get('date', ''), x.get('title', '')))
    print('sermons %d | with transcript %d | missing %d' % (len(r), len(r) - len(miss), len(miss)))
    for x in miss[:15]:
        print('  ', x['id'], x.get('date', ''), (x.get('title') or '')[:50])


def cmd_fetchlist(n=25):
    h = have()
    miss = [x for x in rows() if x['id'] not in h][:n]
    for i in range(0, len(miss), 5):
        urls = ' '.join('--url https://www.youtube.com/watch?v=%s' % x['id'] for x in miss[i:i + 5])
        print('tools web_fetch %s --json > /tmp/wf%d.json && tools workspace put --path /tmp/wf%d.json'
              % (urls, i // 5, i // 5))
    print('# then: python3 scripts/refresh.py ingest /tmp/wf*.json')


def transcript_of(text):
    """Return the transcript block of a fetched watch page, or ''."""
    m = re.search(r'^##\s*Transcript\s*$(.*?)(?=^##\s|\Z)', text, re.S | re.M)
    if not m:
        return ''
    body = m.group(1)
    body = re.sub(r'^\s*\d{1,2}:\d{2}(:\d{2})?\s*$', ' ', body, flags=re.M)  # bare timestamps
    return body


def cmd_ingest(files):
    byid = {x['id']: x for x in rows()}
    os.makedirs(TR, exist_ok=True)
    made = skipped = seen = 0
    for fn in files:
        try:
            data = json.load(open(fn, encoding='utf-8'))
        except Exception as e:
            print('skip file', fn, type(e).__name__); continue
        if isinstance(data, dict):
            data = [data]
        for item in data:
            url = item.get('url') or ''
            m = re.search(r'[?&]v=([A-Za-z0-9_-]{11})', url)
            if not m:
                continue
            vid = m.group(1)
            seen += 1
            if vid in have():
                continue
            txt = norm(transcript_of(item.get('text') or ''))
            if len(txt) < 300 or len(AR.findall(txt)) < 0.5 * max(1, len(txt)):
                skipped += 1
                print('  no usable transcript:', vid, item.get('title', '')[:40], 'chars', len(txt))
                continue
            row = byid.get(vid, {})
            doc = {'i': vid, 's': int(row.get('secs') or 0), 'x': txt}
            json.dump(doc, open(os.path.join(TR, vid + '.json'), 'w', encoding='utf-8'),
                      ensure_ascii=False, separators=(',', ':'))
            made += 1
    print('pages %d | new transcripts %d | skipped (no captions) %d | total now %d'
          % (seen, made, skipped, len(have())))


def verify(quiet=False):
    errs = []
    docs = json.load(open(os.path.join(SEARCH, 'docs.json'), encoding='utf-8'))['docs']
    if len(set(docs)) != len(docs):
        errs.append('docs.json has duplicate ids')
    for d in docs:
        if not os.path.exists(os.path.join(TR, d + '.json')):
            errs.append('doc without transcript file: ' + d)
            break
    nshards = words = 0
    covered = set()
    for f in sorted(os.listdir(SEARCH)):
        if f == 'docs.json' or not f.endswith('.json'):
            continue
        nshards += 1
        try:
            sh = json.load(open(os.path.join(SEARCH, f), encoding='utf-8'))
        except Exception:
            errs.append('unreadable shard: ' + f)
            continue
        ch = sh.get('c', '')
        if '%04x.json' % ord(ch) != f:
            errs.append('shard name/char mismatch: ' + f)
        for w, post in sh.get('t', {}).items():
            words += 1
            if not w or w[0] != ch:
                errs.append('word in wrong shard: %s in %s' % (w, f))
                break
            for i in post:
                if not isinstance(i, int) or i < 0 or i >= len(docs):
                    errs.append('posting out of range: %s in %s' % (w, f))
                    break
            covered.update(post)
    lonely = [d for i, d in enumerate(docs) if i not in covered]
    if not quiet:
        print('docs %d | shards %d | words %d | docs with no indexed word %d'
              % (len(docs), nshards, words, len(lonely)))
        if lonely:
            print('  no indexed word:', ', '.join(lonely[:8]))
        print('shard bytes %d' % sum(os.path.getsize(os.path.join(SEARCH, f))
                                     for f in os.listdir(SEARCH) if f.endswith('.json')))
    if errs:
        print('INTEGRITY FAILED:')
        for e in errs[:10]:
            print('  ', e)
        return False
    if not quiet:
        print('integrity OK')
    return True


def cmd_build(force=False):
    before = 0
    try:
        before = json.load(open(os.path.join(SEARCH, 'docs.json'), encoding='utf-8'))['count']
    except Exception:
        pass
    snap = tempfile.mkdtemp(prefix='search-snap-')
    if os.path.isdir(SEARCH):
        shutil.copytree(SEARCH, os.path.join(snap, 'search'))
    ok = subprocess.call([sys.executable, os.path.join(ROOT, 'scripts', 'build_index.py')]) == 0
    after = 0
    try:
        after = json.load(open(os.path.join(SEARCH, 'docs.json'), encoding='utf-8'))['count']
    except Exception:
        ok = False
    good = ok and verify()
    if good and after < before and not force:
        print('REFUSING: index shrank %d -> %d (use --force only if you deleted transcripts on purpose)'
              % (before, after))
        good = False
    if not good:
        shutil.rmtree(SEARCH, ignore_errors=True)
        shutil.copytree(os.path.join(snap, 'search'), SEARCH)
        print('build rejected, search/ restored from snapshot (%d docs)' % before)
        return 1
    print('build OK: docs %d (was %d)' % (after, before))
    return 0


def main():
    a = sys.argv[1:]
    if not a:
        print(__doc__); return 1
    c = a[0]
    if c == 'plan':
        cmd_plan()
    elif c == 'fetchlist':
        cmd_fetchlist(int(a[1]) if len(a) > 1 else 25)
    elif c == 'ingest':
        cmd_ingest(a[1:])
    elif c == 'build':
        return cmd_build('--force' in a)
    elif c == 'verify':
        return 0 if verify() else 1
    else:
        print(__doc__); return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
