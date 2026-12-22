/* فريق التوأم — سلوك الواجهة. بدون مكتبات */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* بيانات التواصل */
  var CONTACT = {
    whatsapp: '218928885179',
    email: 'info@thetawam.ly',
    message: 'السلام عليكم، نبي نتواصل معاكم بخصوص مشروع'
  };
  d.querySelectorAll('[data-contact]').forEach(function (a) {
    var kind = a.getAttribute('data-contact');
    if (kind === 'whatsapp' && CONTACT.whatsapp) a.href = 'https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(CONTACT.message);
    else if (kind === 'email' && CONTACT.email) a.href = 'mailto:' + CONTACT.email;
    else a.addEventListener('click', function (e) { e.preventDefault(); toast('بيانات التواصل تنضاف بعد اعتمادها من الفريق'); });
  });

  /* نموذج التواصل: يوصل لإيميل الفريق عن طريق FormSubmit بدون أي مفتاح
     أول رسالة توصل للإيميل كرسالة تفعيل، يضغطوا عليها مرة وحدة وخلاص
     لو صار خلل، يطلع رابط يبعت نفس الرسالة على واتساب */
  var FORM_URL = 'https://formsubmit.co/ajax/' + CONTACT.email;
  var form = d.querySelector('[data-cform]');
  if (form) {
    var fieldsBox = form.querySelector('[data-cform-fields]');
    var done = form.querySelector('[data-cform-done]');
    var status = form.querySelector('[data-cform-status]');
    var send = form.querySelector('[data-cform-send]');
    var unsure = form.querySelector('input[value="مش متأكد"]');
    var rules = {
      'cf-name': function (v) { return v.length >= 2; },
      'cf-brand': function (v) { return v.length >= 2; },
      'cf-phone': function (v) { var n = v.replace(/[^\d]/g, ''); return n.length >= 9 && n.length <= 15; }
    };
    var setErr = function (input, bad) {
      var err = d.getElementById(input.id + '-err');
      if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      if (err) err.hidden = !bad;
    };
    Object.keys(rules).forEach(function (id) {
      var el = d.getElementById(id);
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) setErr(el, !rules[id](el.value.trim())); });
    });
    /* «مش متأكد» ما يجيش مع اختيارات ثانية */
    form.querySelectorAll('input[name="الخدمة"]').forEach(function (c) {
      c.addEventListener('change', function () {
        if (!c.checked) return;
        if (c === unsure) form.querySelectorAll('input[name="الخدمة"]').forEach(function (o) { if (o !== unsure) o.checked = false; });
        else if (unsure) unsure.checked = false;
      });
    });
    var collect = function () {
      var out = {};
      new FormData(form).forEach(function (v, k) {
        if (k === 'botcheck' || !String(v).trim()) return;
        out[k] = out[k] ? out[k] + '، ' + v : String(v).trim();
      });
      return out;
    };
    var toWhatsApp = function (data) {
      var lines = ['السلام عليكم، جاي من موقع التوأم'];
      Object.keys(data).forEach(function (k) { lines.push(k + ': ' + data[k]); });
      var url = 'https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
    };
    var setStatus = function (text, isErr) {
      status.textContent = text; status.classList.toggle('is-error', !!isErr);
    };
    var showDone = function () {
      fieldsBox.hidden = true; done.hidden = false; done.focus();
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.botcheck && form.botcheck.checked) return;
      var first = null;
      Object.keys(rules).forEach(function (id) {
        var el = d.getElementById(id), bad = !rules[id](el.value.trim());
        setErr(el, bad); if (bad && !first) first = el;
      });
      if (first) { setStatus('في خانات ناقصة فوق', true); first.focus(); return; }
      var data = collect();
      send.setAttribute('aria-busy', 'true'); setStatus('قاعدين نبعتوا…');
      var payload = { _subject: 'رسالة جديدة من الموقع: ' + data['المشروع'], _template: 'table', _captcha: 'false' };
      Object.keys(data).forEach(function (k) { payload[k] = data[k]; });
      fetch(FORM_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.json(); }).then(function (res) {
        send.removeAttribute('aria-busy');
        if (!res || String(res.success) !== 'true') throw new Error('fail');
        setStatus(''); form.reset(); showDone();
      }).catch(function () {
        send.removeAttribute('aria-busy');
        setStatus('ما وصلتش، جرّب مرة ثانية أو ', true);
        var wa = d.createElement('button');
        wa.type = 'button'; wa.className = 'cform__wa'; wa.textContent = 'ابعتها على واتساب';
        wa.addEventListener('click', function () { toWhatsApp(data); });
        status.appendChild(wa);
      });
    });
    form.querySelector('[data-cform-again]').addEventListener('click', function () {
      done.hidden = true; fieldsBox.hidden = false; d.getElementById('cf-name').focus();
    });
  }

  /* شاشة الافتتاح: لمسة تتخطّاها */
  var splash = d.querySelector('.splash');
  if (splash) splash.addEventListener('click', function () { splash.style.display = 'none'; });

  /* الشريط العلوي: خط فاصل بعد التمرير */
  var bar = d.querySelector('[data-topbar]');
  if (bar) {
    var onScroll = function () { bar.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* في الرئيسية: التبويب الفعّال يتبع القسم اللي واقف عليه، زي التطبيقات
     «توأمي ولا مش توأمي» تبع «كيف نخدموا»، وقسم التواصل يشعّل زر التواصل
     لما تضغط تبويب، يتفعّل في لحظته وما يتنقلش بين الأقسام وهو ينزل */
  if (d.body.getAttribute('data-page') === 'home') {
    var navLinks = d.querySelectorAll('[data-nav]');
    var ctas = d.querySelectorAll('.tabbar__cta, .topbar__cta');
    var spyMap = [['works', 'works'], ['characters', 'characters'], ['how', 'how'], ['twin', 'how'], ['contact', 'contact']]
      .map(function (p) { return { el: d.getElementById(p[0]), key: p[1] }; })
      .filter(function (p) { return p.el; });
    var currentNav = null, lockNav = false, lockTimer, spyTick = false;
    var setNav = function (key) {
      if (key === currentNav) return;
      currentNav = key;
      navLinks.forEach(function (a) {
        if (a.getAttribute('data-nav') === key) a.setAttribute('aria-current', key === 'home' ? 'page' : 'location');
        else a.removeAttribute('aria-current');
      });
      ctas.forEach(function (c) { c.classList.toggle('is-current', key === 'contact'); });
    };
    var spyNow = function () {
      spyTick = false;
      if (lockNav) return;
      var line = window.innerHeight * 0.4, key = 'home';
      var atEnd = window.innerHeight + window.scrollY >= d.documentElement.scrollHeight - 4;
      spyMap.forEach(function (p) { if (p.el.getBoundingClientRect().top <= line) key = p.key; });
      if (atEnd && spyMap.length) key = spyMap[spyMap.length - 1].key;
      setNav(key);
    };
    var unlock = function () { clearTimeout(lockTimer); lockNav = false; spyNow(); };
    window.addEventListener('scroll', function () {
      if (lockNav) { clearTimeout(lockTimer); lockTimer = setTimeout(unlock, 160); return; }
      if (!spyTick) { spyTick = true; requestAnimationFrame(spyNow); }
    }, { passive: true });
    window.addEventListener('scrollend', function () { if (lockNav) unlock(); });
    /* روابط الأقسام تنزل في نفس الصفحة حتى لو الرابط فيه زيادات زي ?fbclid من فيسبوك */
    var goTo = function (a) {
      var id = a.hash.slice(1), el = id && d.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#' + id);
    };
    var lockTo = function (key) { setNav(key); lockNav = true; clearTimeout(lockTimer); lockTimer = setTimeout(unlock, 1200); };
    navLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var key = a.getAttribute('data-nav');
        if (key === 'home') { e.preventDefault(); lockTo('home'); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); history.replaceState(null, '', location.pathname); }
        else if (key !== 'works') { e.preventDefault(); lockTo(key); goTo(a); }
      });
    });
    ctas.forEach(function (c) { c.addEventListener('click', function (e) { e.preventDefault(); lockTo('contact'); goTo(c); }); });
    spyNow();
  }

  /* الظهور عند التمرير */
  var reveals = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -4% 0px', threshold: .01 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* شريط الأعمال: النقاط تتبع البطاقة الظاهرة */
  d.querySelectorAll('[data-rail]').forEach(function (rail) {
    var dots = rail.parentNode.querySelectorAll('.rail-dots i');
    if (!dots.length) return;
    var items = rail.children;
    var update = function () {
      var r = rail.getBoundingClientRect(), best = 0, bestDist = Infinity;
      for (var i = 0; i < items.length; i++) {
        var b = items[i].getBoundingClientRect();
        var dist = Math.abs(b.right - r.right + parseFloat(getComputedStyle(rail).paddingRight));
        if (dist < bestDist) { bestDist = dist; best = i; }
      }
      dots.forEach(function (dot, i) { dot.classList.toggle('on', i === best); });
    };
    rail.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    update();
  });

  /* إطلالات النورس */
  d.querySelectorAll('[data-looks]').forEach(function (stage) {
    var card = stage.closest('[data-looks-root]') || stage.closest('.char');
    var imgs = stage.querySelectorAll('[data-look]');
    var btns = card.querySelectorAll('[data-look-btn]');
    var cap = card.querySelector('[data-look-caption]');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var n = btn.getAttribute('data-look-btn');
        imgs.forEach(function (img) {
          var on = img.getAttribute('data-look') === n;
          if (on && img.loading === 'lazy') img.loading = 'eager';
          img.classList.toggle('is-on', on);
        });
        btns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        if (cap && btn.hasAttribute('data-caption')) cap.textContent = btn.getAttribute('data-caption');
      });
    });
  });

  /* توأمي ولا مش توأمي */
  d.querySelectorAll('[data-switch]').forEach(function (sw) {
    var tabs = sw.querySelectorAll('[role="tab"]');
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        d.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      var st = tab.id === 'tab-no' ? 'no' : 'yes', card = sw.closest('.twin__card');
      sw.setAttribute('data-state', st);
      if (card) card.setAttribute('data-state', st);
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
      });
    });
  });

  /* كلمة تتبدّل: غرناطة من فم ___ تبان */
  d.querySelectorAll('[data-rotate]').forEach(function (box) {
    var word = box.querySelector('[data-rotate-word]');
    var list = [].map.call(box.querySelectorAll('[data-rotate-list] li'), function (li) { return li.innerHTML; });
    var ms = +box.getAttribute('data-rotate-ms') || 1900;
    if (!word || list.length < 2 || reduce) return;
    var i = 0, timer = null;
    var tick = function () {
      word.classList.add('is-out');
      setTimeout(function () { i = (i + 1) % list.length; word.innerHTML = list[i]; word.classList.remove('is-out'); }, 260);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { if (!timer) timer = setInterval(tick, ms); }
        else { clearInterval(timer); timer = null; }
      }).observe(box);
    }
  });

  /* اختار فريقك: خت ولا فت */
  d.querySelectorAll('[data-teams]').forEach(function (box) {
    var btns = box.querySelectorAll('[data-team]');
    var msg = box.querySelector('[data-teams-msg]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        box.classList.add('is-picked');
        if (msg) msg.textContent = b.getAttribute('data-msg');
      });
    });
  });

  /* مسار السباق: الخط ينرسم والسيارة تمشي عليه لما يبان */
  d.querySelectorAll('[data-route]').forEach(function (fig) {
    var anim = fig.querySelector('animateMotion');
    var go = function () { fig.classList.add('is-driving'); };
    if (reduce || !anim || typeof anim.beginElement !== 'function' || !('IntersectionObserver' in window)) { go(); return; }
    var rio = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      rio.disconnect();
      setTimeout(function () { go(); anim.beginElement(); }, 250);
    }, { threshold: 0.5 });
    rio.observe(fig);
  });

  /* باب ميزون: الدرفتين يدوروا مع النزول، والحركة تلحق الإصبع بنعومة بدل ما تقفز معاه */
  d.querySelectorAll('[data-door]').forEach(function (sec) {
    var stage = sec.querySelector('.m-door__stage');
    var words = sec.querySelectorAll('[data-step]');
    var step = -1, now = -1, raf = 0, last = 0;
    var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var ease = function (x) { return x * x * (3 - 2 * x); };
    var setStep = function (st) {
      if (st === step) return;
      step = st;
      [].forEach.call(words, function (w) { w.classList.toggle('is-on', +w.getAttribute('data-step') <= st); });
      sec.setAttribute('data-stage', st);
    };
    if (reduce) { sec.classList.add('is-static'); setStep(2); return; }
    var goal = function () {
      var total = sec.offsetHeight - window.innerHeight;
      return total > 0 ? clamp(-sec.getBoundingClientRect().top / total) : 1;
    };
    var draw = function (p) {
      stage.style.setProperty('--paint', (1 - ease(clamp((p - 0.02) / 0.14))).toFixed(4));
      stage.style.setProperty('--open', ease(clamp((p - 0.12) / 0.66)).toFixed(4));
      stage.style.setProperty('--full', ease(clamp((p - 0.76) / 0.1)).toFixed(4));
      setStep(p < 0.25 ? 0 : p < 0.55 ? 1 : 2);
    };
    var tick = function (t) {
      var g = goal(), dt = last ? Math.min(64, t - last) : 16;
      last = t;
      now += (g - now) * (1 - Math.exp(-dt / 110));
      if (Math.abs(g - now) < 0.0008) now = g;
      draw(now);
      if (now === g) { raf = 0; last = 0; } else raf = requestAnimationFrame(tick);
    };
    var wake = function () { if (!raf && goal() !== now) raf = requestAnimationFrame(tick); };
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    now = goal(); draw(now);
  });

  /* القاموس: كل فقرة تفتح تعريفها */
  d.querySelectorAll('[data-dict]').forEach(function (box) {
    var btns = box.querySelectorAll('button[data-def]');
    var out = box.querySelector('[data-dict-def]');
    [].forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        [].forEach.call(btns, function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        out.innerHTML = '';
        var t = d.createElement('b'); t.textContent = b.textContent;
        var s = d.createElement('span'); s.textContent = b.getAttribute('data-def');
        out.appendChild(t); out.appendChild(s);
        out.classList.remove('is-new'); void out.offsetWidth; out.classList.add('is-new');
      });
    });
  });

  /* عدّاد الأرقام: يبدا من الصفر لما يبان الرقم */
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var counters = d.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, to = +el.getAttribute('data-count'), t0 = null, dur = 1400;
        var step = function (t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / dur);
          el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: .6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* قبل وبعد */
  d.querySelectorAll('[data-compare]').forEach(function (box) {
    var range = box.querySelector('input[type="range"]');
    var set = function () { box.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', set); set();
  });

  /* معرض التصاميم: يفتح التصميم كبير، وتنقّل بالأسهم والسحب */
  var lb = d.querySelector('[data-lightbox]');
  d.querySelectorAll('[data-gallery]').forEach(function (gal) {
    if (!lb || typeof lb.showModal !== 'function') return;
    var imgs = gal.querySelectorAll('img'), cur = 0;
    var big = lb.querySelector('.lightbox__img'), cap = lb.querySelector('.lightbox__cap'), count = lb.querySelector('.lightbox__count');
    var show = function (n) {
      cur = (n + imgs.length) % imgs.length;
      big.src = imgs[cur].currentSrc || imgs[cur].src; big.alt = imgs[cur].alt;
      cap.textContent = imgs[cur].alt;
      count.textContent = (cur + 1) + ' من ' + imgs.length;
    };
    gal.querySelectorAll('button').forEach(function (btn, n) {
      btn.addEventListener('click', function () { show(n); lb.showModal(); });
    });
    lb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lb]');
      if (b) { var a = b.getAttribute('data-lb'); if (a === 'close') lb.close(); else show(cur + (a === 'next' ? 1 : -1)); }
      else if (e.target === lb) lb.close();
    });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur + 1);       /* في العربي: اليسار هو التالي */
      if (e.key === 'ArrowRight') show(cur - 1);
    });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(cur + (dx > 0 ? 1 : -1));   /* سحب لليمين = التالي في واجهة عربية */
    });
  });

  /* منحنى النمو: الزمن من اليسار لليمين زي ما تعوّد الناس يقروا المنحنيات */
  d.querySelectorAll('[data-chart]').forEach(function (fig) {
    var plot = fig.querySelector('.chart__plot');
    var pts = [].slice.call(fig.querySelectorAll('.chart__pt'));
    var tip = fig.querySelector('.chart__tip');
    var W = 640, H = 300, top = 20, base = 280, vmax = 120000, mmax = 19;
    var xy = pts.map(function (b) {
      var m = +b.getAttribute('data-m'), v = +b.getAttribute('data-v');
      return { b: b, v: v, x: (m / mmax) * W, y: base - (v / vmax) * (base - top) };
    });
    var line = xy.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    fig.querySelector('.chart__line').setAttribute('d', line);
    fig.querySelector('.chart__area').setAttribute('d', line + ' L' + xy[xy.length - 1].x + ' ' + base + ' L' + xy[0].x + ' ' + base + ' Z');
    xy.forEach(function (p) {
      p.b.style.left = (p.x / W * 100) + '%';
      p.b.style.top = (p.y / H * 100) + '%';
      p.b.setAttribute('aria-label', p.b.getAttribute('data-label') + ': ' + fmt(p.v) + ' متابع');
    });
    var first = xy[0], last = xy[xy.length - 1];
    var s = fig.querySelector('.chart__end--start'), e = fig.querySelector('.chart__end--last');
    if (s) { s.style.left = 'calc(' + (first.x / W * 100) + '% + 12px)'; s.style.top = 'calc(' + (first.y / H * 100) + '% + 4px)'; }
    if (e) { e.style.right = '0'; e.style.top = 'calc(' + (last.y / H * 100) + '% - 34px)'; }
    var show = function (p) {
      var note = p.b.getAttribute('data-note');
      tip.innerHTML = '';
      var t = d.createElement('span'); t.textContent = p.b.getAttribute('data-label');
      var v = d.createElement('b'); v.textContent = fmt(p.v) + ' متابع';
      tip.appendChild(t); tip.appendChild(v);
      if (note) { var n = d.createElement('small'); n.textContent = note; tip.appendChild(n); }
      var lx = Math.min(Math.max(p.x / W * 100, 18), 82);
      tip.style.left = lx + '%'; tip.style.top = (p.y / H * 100) + '%';
      tip.classList.toggle('is-below', p.y < 150);
      tip.hidden = false;
      pts.forEach(function (b) { b.setAttribute('aria-pressed', b === p.b ? 'true' : 'false'); });
    };
    var hide = function () { tip.hidden = true; pts.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); };
    xy.forEach(function (p) {
      p.b.addEventListener('mouseenter', function () { show(p); });
      p.b.addEventListener('focus', function () { show(p); });
      p.b.addEventListener('click', function () { show(p); });
      p.b.addEventListener('blur', hide);
    });
    plot.addEventListener('mouseleave', hide);
  });

  /* رسالة قصيرة أسفل الشاشة */
  var toastEl;
  function toast(text) {
    if (!toastEl) {
      toastEl = d.createElement('div');
      toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
      d.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }
  window.tawamToast = toast;
})();
