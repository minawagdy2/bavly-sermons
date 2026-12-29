#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
تحديث تلقائي لفهرس عظات الأنبا بافلي.

بيقرأ خلاصة يوتيوب (RSS) لكل قناة من القنوات المصدر، وبيضيف أي فيديو جديد
مكتوب عليه اسم نيافته. مش محتاج أي مفتاح API ولا حساب.

بيانات كل قناة: https://www.youtube.com/feeds/videos.xml?channel_id=<ID>
الخلاصة بترجع آخر ١٥ فيديو على القناة بتاريخ نشرهم بالظبط، من غير مفتاح.
"""
import json
import os
import re
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data.json')
PHOTOS = os.path.join(ROOT, 'photos')

CHANNELS = [
    ('UC3O9vlP5bWNb3V2-YZMfkSg', 'Almalak Church'),
    ('UCJPtX78Srx0T0kGE_LbJMiA', 'Almalak Youth Meeting'),
    ('UCCf2WGJxC6FgyxRu5hcBMlw', 'Tyrannus Seminary'),
    ('UCX-brkCXibgRwTYs3sfhiaw', 'البداية والنهاية'),
    ('UCbtql40BuRDxbPPzq6Ga4nQ', 'العمق الأرثوذكسي'),
    ('UCPJfrGHJ4R4Ls6aMF-mkSDg', 'الحكاية القبطية'),
    ('UComcMQHPk9H-s7Q8Kt_9K6Q', 'الراعي الصالح'),
    ('UCgOGOUjfcEYRtryX1BUvHog', 'Coptic Spirit'),
    ('UCf2RdyJddGKvfizYbWmZsEg', 'AL Horreya TV'),
    ('UCllFD9bm-JbOJhPVt1y0Q-A', 'البابا شنودة كوكب'),
    ('UCFEaK3sSFvXQIgE3jTjqxcA', 'Mesat'),
    ('UC8gsrB99hxmi10HvWBvHJMQ', 'مركز البابا اثناسيوس للتعليم المسيحي'),
    ('UC3F6k5tzG9PzllIJKMyNJGw', 'Fady Filops ArtWork'),
    ('UCGnwjhpNATvXGjUpfxf38vw', 'Shams Elber شمس البر'),
    ('UCYohbAToXhhGvZONgZ1xAGw', 'CTV Egypt'),
    ('UCqzE9MXciNNTVgEgbI_TFkg', 'كله للخير'),
    ('UCNnnJUO5QKM5IRGU09JMiZw', 'Fr-cozman Youssef'),
    ('UCcZA7zZPShs_OZgfuZFZ7cg', 'برية شيهيت ميزان القلوب المسيحية'),
    ('UCAKvU1UlWN_Me3QuhnKogPg', 'كنيسة العذراء والملاك رافائيل بالجواهر'),
    ('UCn9Aoh2kC9UsIXfZutXvy5g', 'كنيسة الشهيدة مارينا والبابا كيرلس السادس بالدولى'),
    ('UCeQZcUb8ggk7c-PgNF7tzGQ', 'Ava Athanasios Church'),
    ('UCMA0J6Ei8Y79534VmOc1zeQ', 'Methmei STGeorgeSporting'),
    ('UCw2wT2GVySnt_WUkW6lyDng', 'محب الآب'),
    ('UCpSD_17BncbNcZJgI3gfygA', 'الرسالة القبطية - The Coptic Message'),
    ('UCzD8zUXN27dEGKE1MAYm4DA', 'Elkedeseen Church كنيسة القديسين'),
    ('UC_QJdBDGnE9NKxADuVYGUGQ', 'Hl Drei Jünglinge كنيسة الثلاثة فتية القديسين'),
    ('UCgJ6UkgLRyc8bl3xRpyQfDA', 'قناه كنيسه العذراء مريم عياد بك'),
]

# لازم اسم نيافته بصيغة من صيغ التوقير
NAME = re.compile(r'(?:(?:نياف\S*|الحبر|الجليل|الأسقف|المحبوب|ل{0,2}ا?ل?(?:أ|ا|آ)?نبا)\s*)*بافل[ىي]')
# استبعاد أي رجل دين تاني اسمه بافلي
OTHER = re.compile(r'(القس|القمص|ابونا|أبونا|الشماس)\s*(ال)?بافل')

UA = 'Mozilla/5.0 (compatible; sermons-index/1.0)'
NS = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015'}

CATS = [
    ('المحاكمة', r'محاكمة|محاكمه|بيلاطس|حنان|قيافا|هيرودس'),
    ('نهضات وأعياد', r'نهضة|نهضه|عيد|أعياد|اعياد|رأس السنة|راس السنة|صوم|قيامة|قيامه|آلام|الام|ميلاد|شعانين|الغطاس|فصح|ليلة'),
    ('اجتماعات الشباب', r'شباب|اجتماع|ملتقى|مؤتمر'),
    ('عظات القداسات', r'قداس|القداس|عظة الأحد|عظه الاحد|إنجيل|انجيل|إصحاح|اصحاح'),
    ('تعليم لاهوتي', r'تيرانس|محاضرة|محاضره|كورس|سلسلة|سلسله|دراسة|دراسه|لاهوت|تفسير'),
    ('تأملات وقصص', r'قصة|قصه|حكاية|حكايه|تأمل|تامل'),
]

EMOJI = re.compile(r'[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u2B00-\u2BFF\u00ae\u00a9\u2122\u2b50\u2757]')
HON = re.compile(r'(?:(?:نياف\S*|الحبر|الجليل|الأسقف|المحبوب|ل{0,2}ا?ل?(?:أ|ا|آ)?نبا)\s*)*بافل[ىي]')


def get(url, timeout=30):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'ar,en;q=0.8'})
    return urllib.request.urlopen(req, timeout=timeout).read()


def clean_title(t):
    t = EMOJI.sub(' ', t)
    t = re.sub(r'[#@]\S+', ' ', t)
    t = re.sub(r'_{2,}', ' ', t)
    t = HON.sub(' ', t)
    t = re.sub(r'\s*[-–|:]\s*\d{1,2}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{2,4}\s*$', '', t)
    t = re.sub(r'\s*\d{1,2}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{2,4}\s*$', '', t)
    t = re.sub(r'^\s*(عظة|عظه)\s*(جديدة|نادرة|عميقة|جميلة|قوية|مؤثرة)\s*', ' ', t)
    t = re.sub(r'\s*[-–|:]+\s*[-–|:]*\s*', ' - ', t)
    t = re.sub(r'\s{2,}', ' ', t)
    t = re.sub(r'^[\s،,:"«»\'!?؟.]+|[\s،,:"«»\'!?؟.]+$', '', t)
    return t.strip()


def category(title, secs):
    for name, pat in CATS:
        if re.search(pat, title):
            return name
    if secs and secs < 600:
        return 'مقتطفات'
    return 'عظات'


def rss_new(channel_id):
    """يرجع [(video_id, title, published_iso)] لأحدث ١٥ فيديو على القناة."""
    url = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + channel_id
    root = ET.fromstring(get(url))
    out = []
    for e in root.findall('a:entry', NS):
        vid = e.find('yt:videoId', NS)
        title = e.find('a:title', NS)
        pub = e.find('a:published', NS)
        if vid is None or title is None or pub is None:
            continue
        out.append((vid.text.strip(), title.text.strip(), pub.text[:10]))
    return out


def duration_seconds(video_id):
    """مدة الفيديو. محاولة واحدة، وبيرجع None لو يوتيوب رفض (ده مش خطأ قاتل)."""
    try:
        key = 'AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8'
        body = json.dumps({'videoId': video_id, 'context': {'client': {
            'clientName': 'WEB', 'clientVersion': '2.20240101.00.00', 'hl': 'ar', 'gl': 'EG'}}}).encode()
        req = urllib.request.Request(
            'https://www.youtube.com/youtubei/v1/player?key=' + key + '&prettyPrint=false',
            data=body, headers={'User-Agent': UA, 'Content-Type': 'application/json'})
        d = json.loads(urllib.request.urlopen(req, timeout=25).read())
        vd = d.get('videoDetails') or {}
        return int(vd['lengthSeconds']) if vd.get('lengthSeconds') else None
    except Exception:
        return None


def thumb(video_id):
    path = os.path.join(PHOTOS, video_id + '.jpg')
    if os.path.exists(path):
        return True
    for name in ('mqdefault', 'hqdefault'):
        try:
            data = get('https://i.ytimg.com/vi/%s/%s.jpg' % (video_id, name), timeout=25)
            if len(data) > 1500:
                with open(path, 'wb') as f:
                    f.write(data)
                return True
        except Exception:
            continue
    return False


STOP = {'عظه','عظة','جديده','جديد','نيافه','نيافة','الحبر','الجليل','الانبا','انبا','بافلي','بافلى','اسقف','عام','قطاع',
        'المنتزه','المنطزه','الاسكندريه','عميقه','جميله','جدا','الاسقف','المحبوب','قناه','قناة','حصريا','كلمه','كلمة',
        'ابونا','الاب','سيدنا','لنيافه','لنيافة','القداس','عظات','مقتطف','كليب','short','shorts','video','youtube',
        'من','في','علي','على','الي','عن','مع','او','و','the','of','a','البث','المباشر','بصخه','بصخة'}


def tokens(title):
    t = EMOJI.sub(' ', title)
    t = re.sub(r'[#@]\S+', ' ', t)
    t = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', t)
    t = t.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    t = re.sub(r'[^\w\u0600-\u06FF ]', ' ', t)
    return {w for w in t.split() if w not in STOP and len(w) > 1}


def same_sermon(row, title, secs):
    """نفس العظة لو العنوان قريب والمدة قريبة (نسخة مرفوعة على قناة تانية)."""
    if row['id'] == title:
        return True
    a, b = tokens(row['title']), tokens(title)
    if not a or not b:
        return False
    overlap = len(a & b) / len(a | b)
    if row.get('secs') and secs and abs(row['secs'] - secs) <= 8 and overlap >= 0.45:
        return True
    # بث مباشر أو عنوان أطول بيحتوي نفس اسم العظة
    if len(a) >= 2 and a <= b:
        return True
    return overlap >= 0.8 and (not row.get('secs') or not secs or abs(row['secs'] - secs) <= 90)


def main():
    with open(DATA, encoding='utf-8') as f:
        rows = json.load(f)
    known = {r['id'] for r in rows}
    byid = {r['id']: r for r in rows}
    os.makedirs(PHOTOS, exist_ok=True)

    added, merged, skipped_other, failed, upgraded = [], [], 0, 0, []
    for channel_id, label in CHANNELS:
        try:
            entries = rss_new(channel_id)
        except Exception as exc:
            print('feed failed:', label, exc, file=sys.stderr)
            failed += 1
            continue
        for vid, title, published in entries:
            if vid in known:
                # نفس الفيديو موجود، لكن ممكن يكون تاريخه تقديري — الخلاصة عندها التاريخ بالظبط
                row = byid.get(vid)
                if row is not None and not row.get('exact') and published:
                    row['date'] = published
                    row['exact'] = True
                    upgraded.append(vid)
                continue
            if OTHER.search(title):
                skipped_other += 1
                continue
            if not NAME.search(title):
                continue
            secs = duration_seconds(vid) or 0
            if 0 < secs < 240:          # مقتطف قصير جدًا، مش عظة
                continue
            twin = next((r for r in rows if same_sermon(r, title, secs)), None)
            if twin is not None:
                alts = twin.setdefault('alts', [])
                if not any(a.get('id') == vid for a in alts):
                    alts.append({'id': vid, 'ch': label})
                known.add(vid)
                merged.append((vid, title[:55]))
                continue
            rows.insert(0, {
                'id': vid,
                'title': clean_title(title) or title,
                'cat': category(title, secs),
                'secs': secs,
                'views': 0,
                'date': published,
                'exact': True,
                'ch': label,
                'alts': [],
            })
            known.add(vid)
            added.append((vid, title[:60]))
            time.sleep(0.4)

    rows.sort(key=lambda r: (r.get('date') or '1900-01-01'), reverse=True)
    with open(DATA, 'w', encoding='utf-8') as f:
        json.dump(rows, f, ensure_ascii=False, separators=(',', ':'))

    print('new:', len(added), '| merged into existing:', len(merged), '| skipped other clergy:', skipped_other, '| feeds failed:', failed, '| dates upgraded:', len(upgraded))
    for vid, title in merged:
        print('  =', vid, title)
    for vid, title in added:
        print('  +', vid, title)
    if added:
        with open(os.path.join(ROOT, '.last-update'), 'w') as f:
            f.write(str(len(added)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
