/* the reviews wall on the home page: every review a customer writes on a product
   lands here on its own, in three rows stacked like bricks, sliding sideways.

   Where the reviews come from:
   1. /api/reviews/recent on the backend: the newest reviews across every product.
   2. DB.reviews, if the panel ever carries a hand-picked list.
   3. nothing, on the live site, until a customer writes the first review:
      the whole section stays hidden instead of showing an empty wall.
   On localhost only, a demo list stands in so the design can be looked at. */
(function () {
  var sec = document.getElementById('revwall'), wall = document.getElementById('rw'), scoreBox = document.getElementById('rwscore');
  if (!sec || !wall) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var ROWS = 3, items = [];

  var DEMO = [
    { pid: 'p73de9d6a', pname: { en: 'Qatqoot B Al-Fouta', ar: 'قطقوط بي الفوطة' }, name: { en: 'Ahmed Shawky', ar: 'أحمد شوقي' }, stars: 5, verified: 1,
      text: { en: 'The sticker came out better than the picture and the cut is really clean. It went straight on my laptop and everyone keeps asking where I got it.', ar: 'الاستيكر طلع أحلى من الصورة والقص نضيف جدًا. حطيته على اللابتوب ومن أول يوم كل الناس بتسألني جبته منين.' } },
    { pid: 'pe2807534', pname: { en: 'Ya Bahaym', ar: 'يا بهايم' }, name: { en: 'Mariam Hassan', ar: 'مريم حسن' }, stars: 5, verified: 1,
      text: { en: 'Ordered three stickers, they arrived in two days and the quality is high. Matte paper, looks expensive, not cheap at all.', ar: 'طلبت ٣ ستيكرات وصلوا في يومين والجودة عالية. الورق مطفي وشكله شيك مش رخيص خالص.' } },
    { pid: '', pname: { en: 'Your own design', ar: 'تصميمك الخاص' }, name: { en: 'Karim Abdullah', ar: 'كريم عبدالله' }, stars: 5, verified: 1,
      text: { en: 'I sent them a photo of my kid and got a clean transparent sticker back. Now everyone at home wants one.', ar: 'بعتلهم صورة بنتي وطلعولي استيكر شفاف نضيف. دلوقتي كل اللي في البيت عايز واحد.' } },
    { pid: 'p9eff9c6f', pname: { en: 'Employee and Financial Management System', ar: 'نظام إدارة الموظفين والشؤون المالية' }, name: { en: 'Mahmoud Sayed', ar: 'محمود سيد' }, stars: 5, verified: 1,
      text: { en: 'The stock system saved me hours every week. First time I actually know my real stock without an Excel sheet.', ar: 'نظام المخزون وفّر عليّ ساعات كل أسبوع. أول مرة أعرف مخزوني الحقيقي من غير إكسل.' } },
    { pid: 'p5caa1de6', pname: { en: 'Passion', ar: 'الشغف في ذمة الله' }, name: { en: 'Sara Ibrahim', ar: 'سارة إبراهيم' }, stars: 5, verified: 1,
      text: { en: 'Packed properly and arrived with no scratches at all. Very easy people to deal with.', ar: 'التغليف كان محترم والاستيكر وصل سليم مافيش ولا خربوشة. ناس سهلة في التعامل.' } },
    { pid: 'pc2c316fd', pname: { en: "I'm Fed Up", ar: 'انا زهقت' }, name: { en: 'Youssef Tarek', ar: 'يوسف طارق' }, stars: 4, verified: 1,
      text: { en: 'Price against quality is excellent. I tried other places and the difference in the printing is obvious.', ar: 'السعر مقابل الجودة ممتاز. جربت أماكن تانية والفرق في الطباعة واضح.' } },
    { pid: '', pname: { en: 'Large print', ar: 'برنت كبير' }, name: { en: 'Nourhan Adel', ar: 'نورهان عادل' }, stars: 5, verified: 1,
      text: { en: 'Ordered a big print for the room and the colors came out exactly like the file. Ordering again for sure.', ar: 'طلبت برنت كبير للغرفة والألوان طلعت زي الملف بالظبط. هطلب تاني أكيد.' } },
    { pid: 'p31099789', pname: { en: "Don't Cry", ar: 'ما تعيطش' }, name: { en: 'Omar Fathy', ar: 'عمر فتحي' }, stars: 5, verified: 0,
      text: { en: 'They answered on WhatsApp fast and every question was settled before I paid. Felt like dealing with professionals.', ar: 'ردوا على الواتساب بسرعة وكل أسئلتي اتظبطت قبل ما أدفع. حسيت إني بتعامل مع ناس محترفة.' } },
    { pid: '', pname: { en: 'Company logo stickers', ar: 'استيكرات لوجو الشركة' }, name: { en: 'Hadir Mostafa', ar: 'هدير مصطفى' }, stars: 5, verified: 1,
      text: { en: 'Made logo stickers for the company and the whole team liked them. We will keep reordering.', ar: 'عملنا استيكرات باللوجو للشركة والفريق كله عجبه. هنكرر الطلب كل شوية.' } },
    { pid: 'pf3d0b547', pname: { en: 'Amazing!', ar: 'عجب العجب' }, name: { en: 'Ziad El-Sherif', ar: 'زياد الشريف' }, stars: 5, verified: 1,
      text: { en: 'It leaves no mark on the laptop. I peeled it off to check and the lid came back like new.', ar: 'مش بيسيب أثر على اللابتوب. شلته عشان أجرب ورجع زي الأول.' } },
    { pid: 'p764e4930', pname: { en: 'Picasso', ar: 'بيكاسو الغلابة' }, name: { en: 'Mostafa Kamel', ar: 'مصطفى كامل' }, stars: 5, verified: 0,
      text: { en: 'The print is sharp down to the smallest detail. I am a designer myself and I can tell the difference.', ar: 'الطباعة حادة جدًا حتى في التفاصيل الصغيرة. أنا مصمم وبعرف الفرق كويس.' } },
    { pid: '', pname: { en: 'Birthday gift', ar: 'هدية عيد ميلاد' }, name: { en: 'Dina Samir', ar: 'دينا سمير' }, stars: 4, verified: 1,
      text: { en: 'Ordered it as a birthday gift for a friend and it was ready the same day. Lovely experience.', ar: 'طلبتها هدية عيد ميلاد لصاحبي واتظبطت في نفس اليوم. تجربة حلوة.' } }
  ];

  function txt(v) { return v && typeof v === 'object' ? L(v) : (v || ''); }
  function first(name) { name = String(name || '؟').trim(); return name.charAt(0); }

  function cardHTML(r) {
    var stars = Math.max(0, Math.min(5, Math.round(+r.stars || 0)));
    var href = r.pid ? '/-/product/?id=' + encodeURIComponent(r.pid) : '/-/shop/';
    var pname = txt(r.pname) || (r.pid && prod(r.pid) ? L(prod(r.pid).name) : '');
    var body = txt(r.text);
    return '<a class="rw-card" href="' + href + '">'
      + '<div class="rw-st" aria-label="' + stars + ' / 5">' + '★'.repeat(stars) + '☆'.repeat(5 - stars) + '</div>'
      + (body ? '<p>' + esc(body) + '</p>' : '')
      + '<div class="rw-who"><span class="rw-av" aria-hidden="true">' + esc(first(txt(r.name))) + '</span><span>'
        + '<span class="rw-nm">' + esc(txt(r.name) || t('Customer', 'عميل')) + (r.verified ? '<span class="rw-vb">✓ ' + t('bought it', 'اشترى') + '</span>' : '') + '</span>'
        + (pname ? '<span class="rw-prod">' + esc(pname) + '</span>' : '')
      + '</span></div></a>';
  }

  function scoreHTML() {
    if (!items.length) return '';
    var n = items.length, avg = items.reduce(function (a, r) { return a + (+r.stars || 0); }, 0) / n;
    var full = Math.round(avg);
    return '<b>' + (Math.round(avg * 10) / 10).toFixed(1) + '</b><div>'
      + '<div class="rw-sst" aria-hidden="true">' + '★'.repeat(full) + '☆'.repeat(5 - full) + '</div>'
      + '<span>' + (n === 1 ? t('1 review', 'تقييم واحد') : n === 2 ? t('2 reviews', 'تقييمين') : n + t(' reviews', ' تقييم')) + '</span></div>';
  }

  function rowsOf(list) {
    if (list.length <= 4) return [list];
    var out = [[], [], []];
    list.forEach(function (r, i) { out[i % ROWS].push(r); });
    return out.filter(function (r) { return r.length; });
  }

  function build() {
    if (!items.length) { sec.hidden = true; return; }
    sec.hidden = false;
    scoreBox.innerHTML = scoreHTML(); scoreBox.hidden = false;
    var rows = rowsOf(items);
    wall.className = 'revwall';
    wall.innerHTML = rows.map(function (row, i) {
      var rev = rows.length > 1 && i % 2 === 1;
      return '<div class="rw-row' + (rev ? ' rev' : '') + '" data-n="' + row.length + '"><div class="rw-track">' + row.map(cardHTML).join('') + '</div></div>';
    }).join('');
    fit();
  }

  /* one row repeats its cards until the strip is wider than the screen, then slides by exactly
     one set, so the loop has no seam. A row that already fits stays still and centred. */
  function fit() {
    var cs = getComputedStyle(wall);
    var gap = parseFloat(cs.rowGap || cs.gap) || 18;
    var tw = parseFloat(cs.getPropertyValue('--tw')) || 318;
    var boxW = wall.clientWidth || wall.getBoundingClientRect().width;
    var any = false;
    [].forEach.call(wall.querySelectorAll('.rw-row'), function (row) {
      var track = row.querySelector('.rw-track');
      var n = +row.dataset.n || 0;
      if (!n) return;
      var set = [].slice.call(track.children, 0, n);
      var stepW = n * (tw + gap);
      var setW = stepW - gap;
      row.classList.remove('still');
      if (setW <= boxW + 2 || boxW === 0) {
        track.innerHTML = set.map(function (c) { return c.outerHTML; }).join('');
        row.classList.add('still');
        return;
      }
      any = true;
      var copies = Math.max(2, Math.ceil((2 * boxW) / stepW) + 1);
      var html = set.map(function (c) { return c.outerHTML; }).join('');
      track.innerHTML = new Array(copies + 1).join(html);
      [].forEach.call(track.children, function (c, i) { if (i >= n) c.setAttribute('aria-hidden', 'true'); });
      var half = (tw + gap) / 2;
      track.style.setProperty('--s0', (row.classList.contains('rev') ? -half : 0) + 'px');
      track.style.setProperty('--s1', stepW + 'px');
      track.style.setProperty('--dur', Math.max(26, Math.min(120, Math.round(stepW / 34))) + 's');
    });
    wall.classList.toggle('still', !any);
  }

  function use(list) {
    items = (list || []).filter(function (r) { return r && (+r.stars > 0 || txt(r.text)); });
    build();
  }

  /* the reviews themselves come from the products: the newest first, from the products that
     have the most reviews, at most six products so the home page stays light. The answer is
     kept for ten minutes and thrown away the moment a product's rating changes. */
  function cacheKey() {
    var sig = (window.DB && DB.products ? DB.products : []).map(function (p) { return p.id + ':' + ((p.rating && p.rating.n) || 0); }).join(',');
    return 'hookrevwall:' + sig.length + ':' + (sig ? simpleHash(sig) : '');
  }
  function simpleHash(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; } return h; }
  function readCache(key) {
    try { var c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && c.at && Date.now() - c.at < 6e5 && c.items) return c.items; } catch (e) {}
    return null;
  }
  function writeCache(key, list) { try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), items: list })); } catch (e) {} }

  async function fromProducts() {
    var rated = ((window.DB && DB.products) || []).filter(function (p) { return p && p.rating && +p.rating.n > 0; })
      .sort(function (a, b) { return (+b.rating.n) - (+a.rating.n); }).slice(0, 6);
    if (!rated.length) return [];
    var out = [];
    await Promise.all(rated.map(async function (p) {
      try {
        var r = await post('/api/reviews', { pid: p.id });
        var j = await r.json();
        if (r.ok && j && j.items) j.items.forEach(function (x) {
          out.push({ id: x.id, pid: p.id, pname: p.name, name: x.name, stars: x.stars, text: x.text, verified: x.verified, at: x.at });
        });
      } catch (e) {}
    }));
    out.sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); });
    return out.slice(0, 24);
  }

  async function load() {
    var list = [];
    /* one call when the backend has the route; otherwise the products answer for themselves */
    try {
      var r = await post('/api/reviews/recent', { limit: 24 });
      var j = await r.json();
      if (r.ok && j && j.items && j.items.length) list = j.items;
    } catch (e) {}
    if (!list.length && window.DB && Array.isArray(DB.reviews) && DB.reviews.length) list = DB.reviews;
    if (!list.length) {
      var key = cacheKey();
      list = readCache(key) || [];
      if (!list.length) { list = await fromProducts(); if (list.length) writeCache(key, list); }
    }
    if (!list.length && LOCAL) list = DEMO;
    use(list);
  }

  var rt;
  addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fit, 220); });
  document.addEventListener('langchange', function () { if (items.length) build(); });

  /* the shop content arrives after the page paints: a product name and link can use it once it is there */
  onContent(function () { if (items.length) build(); else load(); });
  load();
})();
