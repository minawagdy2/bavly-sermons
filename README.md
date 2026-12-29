# مكتبة عظات الأنبا بافلي

موقع بسيط بيجمع عظات نيافة الحبر الجليل الأنبا بافلي، أسقف عام قطاع المنتزة وشباب الإسكندرية،
من قنوات يوتيوب اللي بتنشرها، وبيضيف الجديد لوحده من غير أي تدخل.

## إيه اللي في المشروع

| الملف | وظيفته |
| --- | --- |
| `index.html` | الصفحة |
| `style.css` | التصميم (RTL، خط Amiri، باترن قبطي) |
| `app.js` | البحث والتقسيمات وعرض العظات |
| `data.json` | الفهرس: كل عظة بعنوانها وتاريخها ومدتها ومصدرها |
| `photos/` | صورة مصغرة لكل عظة |
| `scripts/update.py` | بيقرأ خلاصات القنوات وبيضيف الجديد |
| `.github/workflows/update.yml` | بيشغّل السكربت ده كل ساعة |

## إزاي الجديد بيتضاف لوحده

يوتيوب بينشر لكل قناة خلاصة RSS فيها آخر ١٥ فيديو بتاريخ نشرهم بالظبط:

```
https://www.youtube.com/feeds/videos.xml?channel_id=<CHANNEL_ID>
```

كل ساعة جِت هَب بيشغّل `scripts/update.py`، والسكربت:

1. بيقرأ الخلاصة بتاعة كل قناة من القنوات المصدر (١١ قناة).
2. بياخد أي فيديو مش موجود في الفهرس، ومكتوب على عنوانه اسم نيافته بصيغة توقير.
3. بيستبعد أي رجل دين تاني اسمه بافلي.
4. بيشوف لو الفيديو ده نسخة من عظة موجودة (نفس العنوان أو نفس المدة) فيضيفه كمصدر بديل بدل ما يكرره.
5. بينزّل صورته المصغرة وبيضيفه أول الفهرس، وبيعمل commit.

مفيش أي مفتاح API ولا حساب مطلوب. الخلاصة عامة ومجانية.

### حدود الطريقة (بصراحة)

- **الخلاصة بترجع آخر ١٥ فيديو بس لكل قناة.** كفاية جدًا للتحديث الدوري، لأن القنوات مش بتنشر ١٥ فيديو في ساعة. لكنها مش طريقة لبناء الأرشيف القديم، والأرشيف الحالي اتبنى بمسح كامل للقنوات.
- **المطابقة بالاسم في العنوان بس.** مش بتقرأ الوصف ولا الكلمات المفتاحية. عظة عنوانها من غير اسمه ممكن تتوه.
- **المدة والمشاهدات** بيتم قراءتها من يوتيوب وقت الإضافة. لو يوتيوب رفض الطلب، العظة بتتضاف من غير مدة، وباين إنها ناقصة.
- **التواريخ** القديمة في الأرشيف شهرية تقريبية، لأن يوتيوب بيدي عمر نسبي («قبل ٨ أشهر») للفيديوهات القديمة. الجديد بياخد تاريخه بالظبط من الخلاصة.

## النشر

الموقع ملفات ثابتة، فيشتغل على GitHub Pages من غير build:

1. اعمل ريبو جديد وارفع الملفات دي.
2. Settings → Pages → Source: `Deploy from a branch` → `main` → `/ (root)`.
3. Actions → اسمح بالـ workflows لو ظهر طلب.
4. تقدر تشغّله بإيدك من Actions → تحديث الفهرس → Run workflow.

لو عايز تغطي قنوات أكتر، ضيف الـ channel_id بتاعها في `CHANNELS` جوه `scripts/update.py`.

## لو عايز توسّع الاكتشاف

البحث بالاسم على يوتيوب (إن أي فيديو مكتوب عليه اسمه، في العنوان أو الوصف) محتاج مفتاح
YouTube Data API مجاني: ١٠٠ وحدة لكل بحث، و١٠ آلاف وحدة في اليوم = ١٠٠ بحث يوميًا.
ده بيوسّع الاكتشاف لقنوات جديدة، لكنه لسه محتاج فلتر الاسم والاستبعاد اللي فوق.

---

## Refreshing the spoken-search index (maintenance runbook)

`data.json` updates itself (hourly GitHub Actions workflow). The transcript index behind
the spoken search ("من كلامه") does **not**, because YouTube serves no captions to GitHub's
runners. It is refreshed from a machine that can run `tools web_fetch`.

**What the refresh does:** for every sermon in `data.json` with no `tr/<id>.json`, fetch the
YouTube watch page through the tools box (`tools web_fetch`), keep the `## Transcript` section,
normalize it, rebuild `search/docs.json` plus the per-letter shards, verify integrity, push.

**What it needs**
- `tools web_fetch` (tools box). This is the only network YouTube still answers with captions.
  From GitHub runners and from plain `urllib`/`curl` it returns **429** on the first request.
- Python 3 (standard library only) and `git` in the workspace box.
- Push access: a deploy key on the repo (Settings -> Deploy keys), title `bavly-refresh`,
  with **Allow write access** ticked. A fresh agent makes its own in five clicks and needs no
  stored secret:

  ```bash
  ssh-keygen -t ed25519 -f ~/.ssh/bavly_key -N "" -C "bavly-refresh"
  cat ~/.ssh/bavly_key.pub
  ```

  then open https://github.com/minawagdy2/bavly-sermons/settings/keys -> Add deploy key,
  paste the public key, tick "Allow write access", Add key. (The cloud browser is already
  signed in as minawagdy2.) Clone with:

  ```bash
  export GIT_SSH_COMMAND="ssh -i ~/.ssh/bavly_key -o IdentitiesOnly=yes"
  git clone git@github.com:minawagdy2/bavly-sermons.git && cd bavly-sermons
  ```

  One such key is also kept in Mina's vault as the login **"GitHub — bavly-sermons deploy key"**
  (username `git`, password = the private key), for when he wants to hand it over himself.
  Do not use a personal access token for this: GitHub shows a fine-grained token's value exactly
  once, and every attempt to capture it here lost the value.

**Steps**
```bash
cd /workspace/bavly-repo && git pull
python3 scripts/refresh.py plan          # sermons 934 | with transcript 424 | missing 510
python3 scripts/refresh.py fetchlist 25  # prints ready `tools web_fetch` commands, 5 URLs each
# run those in the tools box; each writes /tmp/wfN.json and copies it into the workspace
python3 scripts/refresh.py ingest /tmp/wf*.json
python3 scripts/refresh.py build         # rebuild + integrity check, all-or-nothing
python3 scripts/build_topics.py          # rebuild topics.json from the same transcripts
git add -A tr search topics.json && git commit -m "تحديث فهرس البحث الصوتي" && git push
```

**How to read the result**
- `ingest` prints `pages N | new transcripts M | skipped (no captions) K | total now T`.
  `skipped` is normal: roughly half of his videos carry no Arabic captions.
- `build` prints `build OK: docs N (was M)`. `verify` alone prints
  `docs | shards | words | docs with no indexed word` and `integrity OK`.
  Baseline at time of writing: docs 424, shards 72, words 54917, ~2.9 MB of shards.
- On the live site (GitHub Pages caches ~10 minutes) open
  https://minawagdy2.github.io/bavly-sermons/ , type a word from a newly added sermon in the
  second search box, and check that the row's link carries `&t=<seconds>`.

**Failure modes**
- Bot wall: `blocked/failed <id> 429`, or a fetched page with no `## Transcript` section.
  Stop fetching for that hour and retry later. Never retry in a tight loop.
- Partial refresh is fine: whatever came back is used; the rest stay unsearchable. Never
  invent or "repair" transcript text.
- Some videos come back with YouTube's English auto-translation instead of the Arabic audio:
  the fetched transcript contains no Arabic letters at all (seen on 4 of 5 videos in one batch,
  e.g. `j0kduOn7TiE`). `ingest` rejects those, so the sermon stays unsearchable rather than being
  indexed in the wrong language. Adding `&hl=ar&cc_lang_pref=ar` to the watch URL changed nothing.
- A partial refresh must never publish a broken index: `build` refuses to shrink the index and
  restores `search/` from a snapshot on any integrity error. After any manual edit of `search/`,
  run `python3 scripts/refresh.py verify` before pushing.
- `.github/workflows/update.yml` must keep only the archive steps. Do not add transcript steps
  back: they silently fetch 0 and make the log look like the index is refreshing.
