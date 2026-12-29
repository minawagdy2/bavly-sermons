/* مكتبة عظات الأنبا بافلي — عرض ثابت يعمل من غير أي خادم */
(function () {
  'use strict';

  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var CATS = ['عظات','مقتطفات','تأملات وقصص','نهضات وأعياد','عظات القداسات','اجتماعات الشباب','المحاكمة','تعليم لاهوتي'];
  var CHANNELS = [
    { name: 'كنيسة الملاك ميخائيل بمصطفى كامل', id: 'Almalak Church', url: 'https://www.youtube.com/channel/UC3O9vlP5bWNb3V2-YZMfkSg' },
    { name: 'اجتماع شباب الملاك', id: 'Almalak Youth Meeting', url: 'https://www.youtube.com/channel/UCJPtX78Srx0T0kGE_LbJMiA' },
    { name: 'مدرسة تيرانس للتعليم اللاهوتي', id: 'Tyrannus Seminary', url: 'https://www.youtube.com/channel/UCCf2WGJxC6FgyxRu5hcBMlw' },
    { name: 'البداية والنهاية', id: 'البداية والنهاية', url: 'https://www.youtube.com/channel/UCX-brkCXibgRwTYs3sfhiaw' },
    { name: 'العمق الأرثوذكسي', id: 'العمق الأرثوذكسي', url: 'https://www.youtube.com/channel/UCbtql40BuRDxbPPzq6Ga4nQ' },
    { name: 'الحكاية القبطية', id: 'الحكاية القبطية', url: 'https://www.youtube.com/channel/UCPJfrGHJ4R4Ls6aMF-mkSDg' },
    { name: 'الراعي الصالح', id: 'الراعي الصالح', url: 'https://www.youtube.com/channel/UComcMQHPk9H-s7Q8Kt_9K6Q' },
    { name: 'Coptic Spirit', id: 'Coptic Spirit', url: 'https://www.youtube.com/channel/UCgOGOUjfcEYRtryX1BUvHog' },
    { name: 'قناة الحرية', id: 'AL Horreya TV', url: 'https://www.youtube.com/channel/UCf2RdyJddGKvfizYbWmZsEg' },
    { name: 'البابا شنودة كوكب القطر المصري', id: 'البابا شنودة كوكب', url: 'https://www.youtube.com/channel/UCllFD9bm-JbOJhPVt1y0Q-A' },
    { name: 'مي سات', id: 'Mesat', url: 'https://www.youtube.com/channel/UCFEaK3sSFvXQIgE3jTjqxcA' },
    { name: 'مركز البابا اثناسيوس للتعليم المسيحي', id: 'مركز البابا اثناسيوس للتعليم المسيحي', url: 'https://www.youtube.com/channel/UC8gsrB99hxmi10HvWBvHJMQ' },
    { name: 'Fady Filops ArtWork', id: 'Fady Filops ArtWork', url: 'https://www.youtube.com/channel/UC3F6k5tzG9PzllIJKMyNJGw' },
    { name: 'Shams Elber شمس البر', id: 'Shams Elber شمس البر', url: 'https://www.youtube.com/channel/UCGnwjhpNATvXGjUpfxf38vw' },
    { name: 'CTV Egypt', id: 'CTV Egypt', url: 'https://www.youtube.com/channel/UCYohbAToXhhGvZONgZ1xAGw' },
    { name: 'كله للخير', id: 'كله للخير', url: 'https://www.youtube.com/channel/UCqzE9MXciNNTVgEgbI_TFkg' },
    { name: 'Fr-cozman Youssef', id: 'Fr-cozman Youssef', url: 'https://www.youtube.com/channel/UCNnnJUO5QKM5IRGU09JMiZw' },
    { name: 'برية شيهيت ميزان القلوب المسيحية', id: 'برية شيهيت ميزان القلوب المسيحية', url: 'https://www.youtube.com/channel/UCcZA7zZPShs_OZgfuZFZ7cg' },
    { name: 'كنيسة العذراء والملاك رافائيل بالجواهر', id: 'كنيسة العذراء والملاك رافائيل بالجواهر', url: 'https://www.youtube.com/channel/UCAKvU1UlWN_Me3QuhnKogPg' },
    { name: 'كنيسة الشهيدة مارينا والبابا كيرلس السادس بالدولى', id: 'كنيسة الشهيدة مارينا والبابا كيرلس السادس بالدولى', url: 'https://www.youtube.com/channel/UCn9Aoh2kC9UsIXfZutXvy5g' },
    { name: 'Ava Athanasios Church', id: 'Ava Athanasios Church', url: 'https://www.youtube.com/channel/UCeQZcUb8ggk7c-PgNF7tzGQ' },
    { name: 'Methmei STGeorgeSporting', id: 'Methmei STGeorgeSporting', url: 'https://www.youtube.com/channel/UCMA0J6Ei8Y79534VmOc1zeQ' },
    { name: 'محب الآب', id: 'محب الآب', url: 'https://www.youtube.com/channel/UCw2wT2GVySnt_WUkW6lyDng' },
    { name: 'الرسالة القبطية - The Coptic Message', id: 'الرسالة القبطية - The Coptic Message', url: 'https://www.youtube.com/channel/UCpSD_17BncbNcZJgI3gfygA' },
    { name: 'Elkedeseen Church كنيسة القديسين', id: 'Elkedeseen Church كنيسة القديسين', url: 'https://www.youtube.com/channel/UCzD8zUXN27dEGKE1MAYm4DA' },
    { name: 'Hl Drei Jünglinge كنيسة الثلاثة فتية القديسين', id: 'Hl Drei Jünglinge كنيسة الثلاثة فتية القديسين', url: 'https://www.youtube.com/channel/UC_QJdBDGnE9NKxADuVYGUGQ' },
    { name: 'قناه كنيسه العذراء مريم عياد بك', id: 'قناه كنيسه العذراء مريم عياد بك', url: 'https://www.youtube.com/channel/UCgJ6UkgLRyc8bl3xRpyQfDA' }
  ];
  var CH_NAME = {};
  CHANNELS.forEach(function (c) { CH_NAME[c.id] = c.name; });
  function chName(id) { return CH_NAME[id] || id; }
  function tidy(t) { return String(t || '').replace(/[\s\-–|:,]+$/, ''); }

  function norm(s) {
    return String(s || '').normalize('NFKD')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[ؤئ]/g, 'و')
      .toLowerCase();
  }
  function fmtDur(s) {
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h > 0 ? h + ':' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0')
                 : m + ':' + String(sec).padStart(2, '0');
  }
  function fmtDate(d, exact) {
    if (!d) return '';
    var p = d.split('-').map(Number);
    return exact ? p[2] + ' ' + MONTHS[p[1] - 1] + ' ' + p[0] : MONTHS[p[1] - 1] + ' ' + p[0];
  }
  function fmtViews(v) { return v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + ' ألف' : String(v); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function svgCross(cls) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', cls); s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="M24 6v36M6 24h36" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
      '<path d="M24 12l4.5 4.5L24 21l-4.5-4.5z" fill="currentColor"/><circle cx="24" cy="24" r="2.6" fill="currentColor"/>';
    return s;
  }
  function svgPlay(cls) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', cls); s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.65"/>' +
      '<path d="M19.5 15.5 34 24 19.5 32.5z" fill="currentColor"/>';
    return s;
  }
  function patternEl() {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('preserveAspectRatio', 'none');
    var id = 'bvpat' + Math.random().toString(36).slice(2, 8);
    s.innerHTML =
      '<defs><pattern id="' + id + '" width="64" height="64" patternUnits="userSpaceOnUse">' +
      '<g fill="none" stroke="#e0c07a" stroke-width="1" stroke-linejoin="round">' +
      '<path d="M32 2 L62 32 L32 62 L2 32 Z" stroke-width="0.8"/>' +
      '<path d="M0 0 L64 64M64 0 L0 64" stroke-width="0.4" opacity="0.55"/>' +
      '<path d="M32 17v30M17 32h30" stroke-width="1.8"/>' +
      '<path d="M32 27l5 5-5 5-5-5z" fill="#e0c07a" stroke="none"/>' +
      '<path d="M0 -9v18M-9 0h18" stroke-width="1.2"/><path d="M64 -9v18M55 0h18" stroke-width="1.2"/>' +
      '<path d="M0 55v18M-9 64h18" stroke-width="1.2"/><path d="M64 55v18M55 64h18" stroke-width="1.2"/>' +
      '</g></pattern></defs><rect width="100%" height="100%" fill="url(#' + id + ')"/>';
    return s;
  }

  var state = { q: '', cat: 'الكل', sort: 'new', limit: 24, topic: null };
  var ALL = [];

  function hero(total, channelCount, newest) {
    var h = el('header', 'bv-hero');
    var pat = el('div', 'bv-hero-pattern'); pat.setAttribute('aria-hidden', 'true'); pat.appendChild(patternEl());
    var glow = el('div', 'bv-hero-glow'); glow.setAttribute('aria-hidden', 'true');
    h.appendChild(pat); h.appendChild(glow);

    var inner = el('div', 'bv-hero-inner');
    var portrait = el('div', 'bv-portrait');
    var pimg = new Image();
    pimg.src = './portrait.webp?v=2';
    pimg.alt = 'نيافة الأنبا بافلي';
    pimg.width = 820; pimg.height = 1101;
    pimg.decoding = 'async';
    portrait.appendChild(pimg);
    inner.appendChild(portrait);
    inner.appendChild(el('p', 'bv-eyebrow', 'نيافة الحبر الجليل'));
    inner.appendChild(el('h1', 'bv-name', 'الأنبا بافلي'));
    var rule = el('div', 'bv-rule'); rule.setAttribute('aria-hidden', 'true'); rule.appendChild(svgCross(''));
    inner.appendChild(rule);
    inner.appendChild(el('p', 'bv-title', 'أسقف عام قطاع المنتزة وشباب الإسكندرية'));
    inner.appendChild(el('p', 'bv-lede', 'مكتبة عظاته اللي على يوتيوب، مجموعة في مكان واحد. ابحث، اختار التقسيم اللي يناسبك، واتفرج من غير ما تدور في القنوات.'));

    var stats = el('div', 'bv-stats');
    [[total, 'عظة في الفهرس'], [channelCount, 'قناة عظاتها في الفهرس'], [newest ? fmtDate(newest.date, newest.exact) : '—', 'آخر عظة مضافة']].forEach(function (pair) {
      var s = el('div', 'bv-stat');
      s.appendChild(el('span', 'bv-stat-num', String(pair[0])));
      s.appendChild(el('span', 'bv-stat-label', pair[1]));
      stats.appendChild(s);
    });
    inner.appendChild(stats);
    var cta = el('a', 'bv-hero-cta', 'اتصفح العظات'); cta.href = '#archive';
    inner.appendChild(cta);
    h.appendChild(inner);
    return h;
  }

  function card(s) {
    var b = el('button', 'bv-card');
    b.type = 'button';
    b.setAttribute('aria-label', tidy(s.title) + ' — ' + fmtDur(s.secs));
    var media = el('span', 'bv-card-media');
    var img = new Image();
    img.src = 'https://i.ytimg.com/vi/' + s.id + '/mqdefault.jpg'; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    media.appendChild(img);
    if (s.secs > 0) {
      var dur = el('span', 'bv-card-dur', fmtDur(s.secs)); dur.setAttribute('dir', 'ltr');
      media.appendChild(dur);
    }
    var play = el('span', 'bv-card-play'); play.appendChild(svgPlay('')); media.appendChild(play);
    b.appendChild(media);
    var body = el('span', 'bv-card-body');
    body.appendChild(el('span', 'bv-card-cat', s.cat));
    body.appendChild(el('span', 'bv-card-title', tidy(s.title)));
    var meta = el('span', 'bv-card-meta');
    meta.appendChild(el('span', '', fmtDate(s.date, s.exact) || 'تاريخ غير محدد'));
    if (s.views > 0) {
      meta.appendChild(el('span', 'bv-dot', '•'));
      meta.appendChild(el('span', '', fmtViews(s.views) + ' مشاهدة'));
    }
    body.appendChild(meta);
    b.appendChild(body);
    b.addEventListener('click', function () { openDetail(s); });
    return b;
  }

  var dialog = null;
  function ensureDialog() {
    if (dialog) return dialog;
    dialog = el('dialog', 'bv-dialog');
    dialog.addEventListener('close', function () { document.body.classList.remove('bv-lock'); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    document.body.appendChild(dialog);
    return dialog;
  }
  function openDetail(s) {
    var d = ensureDialog();
    d.innerHTML = '';
    var inner = el('div', 'bv-dialog-inner');
    var close = el('button', 'bv-close', '✕');
    close.type = 'button'; close.setAttribute('aria-label', 'إغلاق');
    close.addEventListener('click', function () { d.close(); });
    inner.appendChild(close);
    var link = el('a', 'bv-dialog-media');
    link.href = 'https://www.youtube.com/watch?v=' + s.id; link.target = '_blank'; link.rel = 'noreferrer noopener';
    var img = new Image(); img.src = 'https://i.ytimg.com/vi/' + s.id + '/mqdefault.jpg'; img.alt = ''; link.appendChild(img);
    var pl = el('span', 'bv-dialog-play'); pl.appendChild(svgPlay('')); link.appendChild(pl);
    inner.appendChild(link);
    inner.appendChild(el('p', 'bv-dialog-cat', s.cat));
    inner.appendChild(el('h2', 'bv-dialog-title', tidy(s.title)));
    var dl = el('dl', 'bv-facts');
    function fact(label, value, dir) {
      var w = el('div');
      w.appendChild(el('dt', '', label));
      var dd = el('dd', '', value); if (dir) dd.setAttribute('dir', dir);
      w.appendChild(dd); dl.appendChild(w); return dd;
    }
    if (s.date) {
      var dd = fact((s.alts && s.alts.length) ? 'أول نشر' : 'التاريخ', fmtDate(s.date, s.exact));
      if (!s.exact) { var ap = el('span', 'bv-approx', ' (تقريبي)'); dd.appendChild(ap); }
    }
    if (s.secs > 0) fact('المدة', fmtDur(s.secs), 'ltr');
    if (s.views > 0) fact('المشاهدات', s.views.toLocaleString('en-US'));
    fact('المصدر', chName(s.ch));
    inner.appendChild(dl);
    var watch = el('a', 'bv-watch', 'شاهد العظة على يوتيوب');
    watch.href = 'https://www.youtube.com/watch?v=' + s.id; watch.target = '_blank'; watch.rel = 'noreferrer noopener';
    inner.appendChild(watch);
    if (s.alts && s.alts.length) {
      var alts = el('div', 'bv-alts');
      alts.appendChild(el('p', 'bv-alts-label', 'النسخة دي موجودة كمان على'));
      var ul = el('ul');
      s.alts.forEach(function (a) {
        var li = el('li');
        var l = el('a', '', chName(a.ch));
        l.href = 'https://www.youtube.com/watch?v=' + a.id; l.target = '_blank'; l.rel = 'noreferrer noopener';
        li.appendChild(l);
        if (a.date) {
          var dt = el('span', 'bv-alt-date', ' · ' + fmtDate(a.date, a.exact));
          if (!a.exact) dt.appendChild(el('span', 'bv-approx', ' (تقريبي)'));
          li.appendChild(dt);
        }
        ul.appendChild(li);
      });
      alts.appendChild(ul); inner.appendChild(alts);
    }
    d.appendChild(inner);
    if (typeof d.showModal === 'function') d.showModal();
    else d.setAttribute('open', '');
  }

  var UI = null;

  function buildShell() {
    var root = document.getElementById('root');
    root.innerHTML = '';
    root.appendChild(hero(ALL.length, new Set(ALL.map(function (s) { return s.ch; })).size, ALL[0]));

    var talk = el('section', 'bv-talk'); talk.id = 'talk';
    talk.appendChild(el('h2', 'bv-talk-h', 'من كلامه'));
    talk.appendChild(el('p', 'bv-talk-sub', 'افتكر جملة؟ اكتبها زي ما سمعتها، وهنجيبلك العظة والدقيقة.'));
    var twrap = el('label', 'bv-talk-search');
    twrap.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h6a4 4 0 0 1 4 4v1a4 4 0 0 1-4 4H9l-3 3V8a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.5 11.5h5M9.5 13.8h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
    var tq = el('input');
    tq.type = 'search'; tq.id = 'bv-talk-q';
    tq.placeholder = 'اكتب جملة سمعتها منه في عظة…';
    tq.setAttribute('aria-label', 'ابحث في الكلام اللي اتقال في العظات');
    tq.setAttribute('autocomplete', 'off');
    twrap.appendChild(tq); talk.appendChild(twrap);
    talk.appendChild(el('p', 'bv-talk-hint', 'ده بحث في الكلام نفسه اللي اتقال، مش في عنوان العظة. لو بتدور على اسم عظة، استخدم البحث اللي تحت.'));
    var tout = el('div', 'bv-talk-out');
    TALK_NOTE = el('p', 'bv-talk-note', 'بندور جوه العظات اللي ليها نص مكتوب على يوتيوب.');
    tout.appendChild(TALK_NOTE);
    talk.appendChild(tout);
    var ttimer = null;
    tq.addEventListener('input', function () {
      clearTimeout(ttimer);
      var v = tq.value;
      ttimer = setTimeout(function () { talkSearch(v, tout); }, 350);
    });
    root.appendChild(talk);

    var arch = el('section', 'bv-archive'); arch.id = 'archive';
    var head = el('div', 'bv-archive-head');
    head.appendChild(el('h2', 'bv-h2', 'الفهرس'));
    var sub = el('p', 'bv-sub', '');
    head.appendChild(sub);
    arch.appendChild(head);

    var topBox = el('div', 'bv-topics');
    var th = el('div', 'bv-topics-head');
    th.appendChild(el('span', 'bv-topics-h', 'موضوعات من كلامه'));
    th.appendChild(el('span', 'bv-topics-sub', 'مبنية على اللي اتقال في العظات نفسها، من النص المكتوب'));
    topBox.appendChild(th);
    var tchips = el('div', 'bv-topic-chips');
    tchips.setAttribute('role', 'group'); tchips.setAttribute('aria-label', 'الموضوعات');
    tchips.innerHTML = '<p class="bv-talk-note bv-topic-wait">بنجهّز الموضوعات…</p>';
    topBox.appendChild(tchips);
    arch.appendChild(topBox);
    TOPICS.box = tchips;

    var row = el('div', 'bv-search-row');
    var wrap = el('label', 'bv-search');
    wrap.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16.5 16.5 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    var input = el('input');
    input.type = 'search'; input.id = 'bv-q'; input.value = state.q;
    input.placeholder = 'ابحث باسم العظة أو الموضوع';
    input.setAttribute('aria-label', 'ابحث في العظات');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('enterkeyhint', 'search');
    var timer = null;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      var v = input.value;
      timer = setTimeout(function () { state.q = v; state.limit = 24; renderResults(); }, 200);
    });
    wrap.appendChild(input); row.appendChild(wrap);

    var sortWrap = el('div', 'bv-sort');
    var lab = el('label', '', 'ترتيب'); lab.setAttribute('for', 'bv-sort');
    sortWrap.appendChild(lab);
    var sel = el('select'); sel.id = 'bv-sort';
    [['new', 'الأحدث أولًا'], ['old', 'الأقدم أولًا'], ['views', 'الأكثر مشاهدة']].forEach(function (o) {
      var op = el('option', '', o[1]); op.value = o[0];
      if (state.sort === o[0]) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener('change', function () { state.sort = sel.value; state.limit = 24; renderResults(); });
    sortWrap.appendChild(sel); row.appendChild(sortWrap);
    arch.appendChild(row);

    var chips = el('div', 'bv-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'التقسيمات');
    var counts = {};
    ALL.forEach(function (s) { counts[s.cat] = (counts[s.cat] || 0) + 1; });
    ['الكل'].concat(CATS).forEach(function (c) {
      var b = el('button', 'bv-chip');
      b.type = 'button';
      b.setAttribute('data-cat', c);
      b.appendChild(document.createTextNode(c));
      b.appendChild(el('span', 'bv-chip-n', String(c === 'الكل' ? ALL.length : (counts[c] || 0))));
      b.addEventListener('click', function () { state.cat = c; state.limit = 24; renderResults(); });
      chips.appendChild(b);
    });
    arch.appendChild(chips);

    var results = el('div', 'bv-results');
    arch.appendChild(results);
    root.appendChild(arch);

    var foot = el('footer', 'bv-foot');
    foot.appendChild(svgCross('bv-foot-cross'));
    foot.appendChild(el('h3', 'bv-foot-h', 'القنوات اللي بنتابعها'));
    var ul = el('ul', 'bv-sources');
    CHANNELS.forEach(function (c) {
      var li = el('li');
      var a = el('a', '', c.name); a.href = c.url; a.target = '_blank'; a.rel = 'noreferrer noopener';
      li.appendChild(a); ul.appendChild(li);
    });
    foot.appendChild(ul);
    foot.appendChild(el('p', 'bv-foot-note', 'بنتابع القنوات دي كلها، واللي منها عظات داخلة الفهرس هي اللي محسوبة في الرقم فوق. الفهرس مبني على قنوات يوتيوب العامة اللي بتنشر عظات نيافته، وكل عظة بتفتح على مصدرها الأصلي. الصور المصغرة ملك أصحاب القنوات.'));
    foot.appendChild(el('p', 'bv-foot-fresh', 'آخر تحديث للفهرس: ' + (window.BV_UPDATED || '29 ديسمبر 2026')));
    root.appendChild(foot);

    UI = { input: input, sub: sub, chips: chips, results: results };
    loadTopics();
  }

  function renderResults() {
    if (!UI) return;
    var nq = norm(state.q.trim());
    var tset = (state.topic && TOPICS.map[state.topic]) ? TOPICS.map[state.topic].docs : null;
    var filtered = ALL.filter(function (s) {
      return (state.cat === 'الكل' || s.cat === state.cat) && (!nq || s._hay.indexOf(nq) !== -1) &&
        (!tset || tset.indexOf(s.id) !== -1);
    });
    filtered.sort(function (a, b) {
      if (state.sort === 'views') return b.views - a.views;
      var da = a.date, db = b.date;
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      return state.sort === 'old' ? (da < db ? -1 : da > db ? 1 : 0) : (da > db ? -1 : da < db ? 1 : 0);
    });

    var tpre = (state.topic && TOPICS.map[state.topic]) ? 'موضوع «' + TOPICS.map[state.topic].label + '»: ' : '';
    UI.sub.textContent = tpre + (filtered.length === ALL.length ? ALL.length + ' عظة' : filtered.length + ' عظة من ' + ALL.length);

    for (var i = 0; i < UI.chips.children.length; i++) {
      var b = UI.chips.children[i];
      var on = b.getAttribute('data-cat') === state.cat;
      if (on) b.classList.add('is-on'); else b.classList.remove('is-on');
      b.setAttribute('aria-pressed', String(on));
    }

    var box = UI.results;
    box.innerHTML = '';
    if (!filtered.length) {
      box.appendChild(el('p', 'bv-empty', 'مفيش عظة بالاسم ده. جرّب كلمة تانية أو اختار «الكل».'));
      return;
    }
    var grid = el('div', 'bv-grid');
    filtered.slice(0, state.limit).forEach(function (s) { grid.appendChild(card(s)); });
    box.appendChild(grid);
    if (state.limit < filtered.length) {
      var more = el('button', 'bv-more', 'اعرض المزيد (' + (filtered.length - state.limit) + ')');
      more.type = 'button';
      more.addEventListener('click', function () { state.limit += 36; renderResults(); });
      box.appendChild(more);
    }
  }

  function render() {
    if (!UI) buildShell();
    renderResults();
  }


  var TOPICS = { list: null, map: {}, box: null };
  var TALK = { docs: null, shards: {}, tr: {} };
  var TALK_COUNT = 424, TALK_NOTE = null;

  function normAr(t) {
    t = t.normalize('NFKC');
    t = t.replace(/\[[^\]]*\]/g, ' ');
    t = t.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    t = t.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    t = t.replace(/[^\w\u0600-\u06FF ]/g, ' ');
    return t.replace(/\s+/g, ' ').trim();
  }
  function shardName(w) { return ('0000' + w.codePointAt(0).toString(16)).slice(-4); }
  function byId(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }
  function clock(sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return (h ? h + ':' + p(m) : m) + ':' + p(s);
  }

  function loadTopics() {
    if (TOPICS.list) { drawTopics(); return; }
    fetch('./topics.json', { cache: 'no-cache' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (d) {
      if (!d || !d.topics || !d.topics.length) { if (TOPICS.box) TOPICS.box.innerHTML = '<p class="bv-talk-note bv-topic-wait">الموضوعات مش جاهزة دلوقتي.</p>'; return; }
      TOPICS.list = d.topics;
      d.topics.forEach(function (t) { TOPICS.map[t.k] = t; });
      drawTopics();
    }).catch(function () {
      if (TOPICS.box) TOPICS.box.innerHTML = '<p class="bv-talk-note bv-topic-wait">الموضوعات مش جاهزة دلوقتي.</p>';
    });
  }

  function drawTopics() {
    var box = TOPICS.box; if (!box || !TOPICS.list) return;
    box.innerHTML = '';
    TOPICS.list.forEach(function (t) {
      var b = el('button', 'bv-chip bv-chip-topic');
      b.type = 'button';
      b.setAttribute('data-topic', t.k);
      b.appendChild(document.createTextNode(t.label));
      b.appendChild(el('span', 'bv-chip-n', String(t.n)));
      b.addEventListener('click', function () { setTopic(t.k); });
      box.appendChild(b);
    });
    var cl = el('button', 'bv-topic-clear', 'امسح الموضوع');
    cl.type = 'button';
    cl.addEventListener('click', function () { setTopic(null); });
    box.appendChild(cl);
    paintTopics();
  }

  function paintTopics() {
    if (!TOPICS.box) return;
    var bs = TOPICS.box.querySelectorAll('[data-topic]');
    for (var i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute('data-topic') === state.topic;
      if (on) bs[i].classList.add('is-on'); else bs[i].classList.remove('is-on');
      bs[i].setAttribute('aria-pressed', String(on));
    }
    var cl = TOPICS.box.querySelector('.bv-topic-clear');
    if (cl) cl.style.display = state.topic ? '' : 'none';
  }

  function setTopic(k) {
    state.topic = (k && state.topic !== k) ? k : null;
    state.cat = 'الكل';
    state.limit = 24;
    paintTopics();
    renderResults();
    if (state.topic) {
      var arch = document.getElementById('archive');
      if (arch && arch.scrollIntoView) arch.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function talkSearch(q, box) {
    var nq = normAr(q);
    var words = nq.split(' ').filter(function (w) { return w.length > 2; });
    if (!words.length) { box.innerHTML = '<p class="bv-talk-note">اكتب كلمتين على الأقل.</p>'; return; }
    box.innerHTML = '<p class="bv-talk-note">بندور…</p>';
    try {
      if (!TALK.docs) TALK.docs = await (await fetch('./search/docs.json', { cache: 'no-cache' })).json();
      var sets = [], matched = [];
      for (var i = 0; i < words.length; i++) {
        var w = words[i], key = w[0];
        if (!TALK.shards[key]) {
          var r = await fetch('./search/' + shardName(w) + '.json', { cache: 'no-cache' });
          TALK.shards[key] = r.ok ? (await r.json()).t : {};
        }
        var arr = TALK.shards[key][w];
        if (arr) { sets.push(arr); matched.push(w); }   // كلمة مش موجودة في الفهرس (شايعة أو غلط) — بنتجاهلها
      }
      matched.sort(function (a, b) { return b.length - a.length; });
      if (!sets.length) { box.innerHTML = '<p class="bv-talk-note">مفيش نتيجة للجملة دي. جرّب كلمات أقل أو أبسط.</p>'; return; }
      sets.sort(function (a, b) { return a.length - b.length; });
      var need = sets.length === 1 ? 1 : 2;
      var score = {};
      sets[0].forEach(function (di) { score[di] = 1; });
      for (var si = 1; si < sets.length; si++) {
        for (var di2 in score) {
          if (sets[si].indexOf(+di2) !== -1) score[di2]++;
        }
      }
      var hits = Object.keys(score).map(Number).filter(function (d) { return score[d] >= need; });
      hits.sort(function (a, b) { return score[b] - score[a]; });
      var loose = false;
      if (!hits.length) { hits = sets[0].slice(0, 12); loose = true; }
      if (!hits.length) { box.innerHTML = '<p class="bv-talk-note">مفيش نتيجة للجملة دي. جرّب كلمات أقل أو أبسط.</p>'; return; }
      var out = el('div', 'bv-talk-hits');
      var shown = 0;
      for (var k = 0; k < hits.length && shown < 8; k++) {
        var id = TALK.docs.docs[hits[k]];
        var s = byId(id); if (!s) continue;
        var doc = null;
        if (TALK.tr[id] !== null) {
          if (!TALK.tr[id]) {
            try {
              // Revalidate cached transcripts so corrections reach returning visitors.
              var rr = await fetch('./tr/' + id + '.json', { cache: 'no-cache' });
              TALK.tr[id] = rr.ok ? await rr.json() : null;
            } catch (e) { TALK.tr[id] = null; }
          }
          doc = TALK.tr[id];
        }
        // مكان الجملة: بنجرّب الجملة كاملة، وبعدين أطول كلمة اتلقت في الفهرس (مضمونة موجودة في النص)
        var pos = -1, found = nq;
        if (doc && doc.x) {
          pos = doc.x.indexOf(nq);
          if (pos < 0) {
            for (var m = 0; m < matched.length && pos < 0; m++) {
              var at2 = doc.x.indexOf(matched[m]);
              if (at2 >= 0) { pos = at2; found = matched[m]; }
            }
          }
          if (pos < 0) { var w0 = doc.x.indexOf(words[0]); if (w0 >= 0) { pos = w0; found = words[0]; } }
        }
        var hit = el('a', 'bv-hit');
        var at = null;
        if (pos >= 0 && doc && doc.x) {
          var secs = doc.s || s.secs || 1;
          var rate = doc.x.length / Math.max(1, secs);
          if (rate >= 7) at = Math.round(pos / Math.max(1, doc.x.length) * secs);
        }
        if (at !== null) {
          hit.href = 'https://www.youtube.com/watch?v=' + id + '&t=' + at;
        } else {
          hit.href = 'https://www.youtube.com/watch?v=' + id;
        }
        hit.target = '_blank'; hit.rel = 'noreferrer noopener';
        hit.appendChild(el('span', 'bv-hit-title', tidy(s.title)));
        if (at === null) {
          hit.appendChild(el('span', 'bv-hit-meta', chName(s.ch) + ' · من أول العظة'));
          hit.appendChild(el('span', 'bv-hit-play', '▶ افتح العظة'));
          hit.appendChild(el('span', 'bv-hit-snip', (pos >= 0 ? 'الجملة دي موجودة في العظة، بس الترجمة بتاعتها مش دقيقة في التوقيت فمش قادرين نحدد الدقيقة. هتفتح من الأول.' : 'الجملة دي موجودة في العظة، بس مش قادرين نجيب نصها فمش هنحدد الدقيقة.')));
        } else {
          var meta = chName(s.ch) + ' · حوالي الدقيقة ' + clock(at);
          if (found !== nq) meta += ' · المطابقة على «' + found + '» بس';
          hit.appendChild(el('span', 'bv-hit-meta', meta));
          hit.appendChild(el('span', 'bv-hit-play', '▶ اسمع من ' + clock(at)));
          var from = Math.max(0, pos - 60), to = Math.min(doc.x.length, pos + found.length + 90);
          var sn = el('span', 'bv-hit-snip');
          sn.appendChild(document.createTextNode((from > 0 ? '… ' : '') + doc.x.slice(from, pos)));
          sn.appendChild(el('mark', '', doc.x.slice(pos, pos + found.length)));
          sn.appendChild(document.createTextNode(doc.x.slice(pos + found.length, to) + (to < doc.x.length ? ' …' : '')));
          hit.appendChild(sn);
        }
        out.appendChild(hit); shown++;
      }
      box.innerHTML = '';
      if (!shown) { box.appendChild(el('p', 'bv-talk-note', 'مفيش نتيجة للجملة دي. جرّب كلمات أقل أو أبسط.')); return; }
      if (loose) box.appendChild(el('p', 'bv-talk-note', 'مفيش تطابق كامل للجملة، دي أقرب عظات فيها كلمات منها.'));
      box.appendChild(out);
    } catch (e) {
      box.innerHTML = '<p class="bv-talk-note">تعذّر البحث دلوقتي. جرّب تاني.</p>';
    }
  }

  fetch('./data.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (rows) {
      ALL = rows.map(function (s) { s._hay = norm(s.title + ' ' + s.cat + ' ' + chName(s.ch)); return s; });
      ALL.sort(function (a, b) {
        var da = a.date || '', db = b.date || '';
        return da > db ? -1 : da < db ? 1 : 0;
      });
      render();
      fetch('./search/docs.json', { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (d && d.count && TALK_NOTE) {
            TALK_COUNT = d.count;
            TALK_NOTE.textContent = 'بندور جوه ' + d.count + ' عظة ليها نص مكتوب على يوتيوب.';
          }
        })
        .catch(function () {});
    })
    .catch(function () {
      document.getElementById('root').innerHTML = '<p class="bv-empty">تعذّر تحميل الفهرس. جرّب تحديث الصفحة.</p>';
    });
})();
