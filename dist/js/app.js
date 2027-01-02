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

  /* نموذج التواصل: أربع خطوات، ويوصل لإيميل الفريق عن طريق FormSubmit بدون أي مفتاح
     أول رسالة توصل للإيميل كرسالة تفعيل، يضغطوا عليها مرة وحدة وخلاص
     نقطتين التوأم هما شريط التقدّم: يقرّبوا من بعض مع كل خطوة ويتلاقوا وقت الإرسال */
  var FORM_URL = 'https://formsubmit.co/ajax/' + CONTACT.email;
  var form = d.querySelector('[data-cform]');
  if (form) {
    var part = function (n) { return form.querySelector('[data-cform-' + n + ']'); };
    var fieldsBox = part('fields'), done = part('done'), status = part('status'), send = part('send');
    var back = part('back'), waBtn = part('wa'), say = part('say'), count = part('count'), recap = part('recap');
    var duo = form.querySelector('[data-duo]');
    var steps = [].slice.call(form.querySelectorAll('[data-step]'));
    var services = [].slice.call(form.querySelectorAll('input[name="الخدمة"]'));
    var phone = d.getElementById('cf-phone');
    var LAST = steps.length - 1, DRAFT = 'tawam-form', at = 0;

    /* الأرقام العربية تولي إنجليزية */
    var digits = function (v) {
      return v.replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; });
    };
    /* رقم ليبي عشر خانات يبدا بـ 09، أو رقم دولي */
    var phoneOk = function (v) {
      var n = digits(v).replace(/[^\d+]/g, '').replace(/^(\+|00)?218(?=9)/, '0');
      return /^09\d{8}$/.test(n) || /^9\d{8}$/.test(n) || (/^(\+|00)/.test(n) && n.length >= 10 && n.length <= 17);
    };
    var two = function (v) { return v.length >= 2; };
    var rules = { 'cf-brand': two, 'cf-field': two, 'cf-name': two, 'cf-phone': phoneOk };

    var setErr = function (input, bad) {
      if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      d.getElementById(input.id + '-err').hidden = !bad;
    };
    var groupOk = function (step) {
      var g = step.querySelector('[data-group]');
      return !g || !!g.querySelector('input:checked');
    };
    /* يرجّع أول خانة ناقصة في الخطوة، أو null */
    var check = function (step) {
      var first = null;
      if (!groupOk(step)) { step.querySelector('[data-err]').hidden = false; first = step.querySelector('[data-group] input'); }
      step.querySelectorAll('input[required]').forEach(function (el) {
        var bad = !rules[el.id](el.value.trim());
        setErr(el, bad); if (bad && !first) first = el;
      });
      return first;
    };

    /* حركة قصيرة للنقطتين: hop نطّة، no هزة راس */
    var react = function (kind) {
      if (reduce) return;
      duo.classList.remove('is-hop', 'is-no'); void duo.offsetWidth; duo.classList.add('is-' + kind);
    };
    var look = function (x, y) { duo.style.setProperty('--lx', x + 'px'); duo.style.setProperty('--ly', y + 'px'); duo.classList.add('is-looking'); };

    var collect = function () {
      var out = {};
      new FormData(form).forEach(function (v, k) {
        v = String(v).trim();
        if (k === 'botcheck' || !v) return;
        out[k] = out[k] ? out[k] + '، ' + v : v;
      });
      return out;
    };
    var store = function (fn) { try { return fn(sessionStorage); } catch (e) { return null; } };
    var saveDraft = function () {
      var o = { at: at, text: {}, on: [] };
      form.querySelectorAll('input[id], textarea').forEach(function (el) { o.text[el.id] = el.value; });
      form.querySelectorAll('.cform__steps input:checked').forEach(function (el) { o.on.push(el.value); });
      store(function (s) { s.setItem(DRAFT, JSON.stringify(o)); });
    };
    var setStatus = function (text, isErr) { status.textContent = text; status.classList.toggle('is-error', !!isErr); };

    /* ملخص الاختيارات في آخر خطوة، وكل سطر يرجّعك لخطوته */
    var drawRecap = function () {
      var data = collect();
      recap.textContent = '';
      [[0, data['الخدمة']], [1, data['المشروع']], [2, data['البداية']]].forEach(function (r) {
        if (!r[1]) return;
        var li = d.createElement('li'), b = d.createElement('button'), t = d.createElement('span'), e = d.createElement('span');
        b.type = 'button'; t.textContent = r[1]; e.textContent = 'تعديل';
        b.append(t, e); b.addEventListener('click', function () { go(r[0]); });
        li.appendChild(b); recap.appendChild(li);
      });
    };

    var go = function (n, quiet) {
      at = n;
      steps.forEach(function (s, i) {
        s.classList.toggle('is-on', i === n); s.classList.toggle('is-past', i < n);
        s.inert = i !== n;
      });
      duo.style.setProperty('--p', n / (LAST + 1));
      duo.classList.remove('is-looking');
      say.textContent = steps[n].getAttribute('data-say');
      count.textContent = (n + 1) + ' من ' + (LAST + 1);
      back.hidden = n === 0; waBtn.hidden = n !== LAST;
      send.firstElementChild.textContent = n === LAST ? 'ابعت' : 'التالي';
      setStatus('');
      if (n === LAST) drawRecap();
      if (quiet) return;
      react('hop'); saveDraft();
      /* في الحاسوب المؤشر يدخل الخانة وحده. في الهاتف ما نفتحوش الكيبورد من غير ما يطلبه */
      var input = steps[n].querySelector('input[type="text"]');
      var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      (fine && input ? input : steps[n].querySelector('legend')).focus({ preventScroll: true });
      var top = form.getBoundingClientRect().top;
      if (top < 64 || top > window.innerHeight * .3) window.scrollBy({ top: top - 72, behavior: reduce ? 'auto' : 'smooth' });
    };
    /* الشريط السفلي يبعد وهو يعبّي، ويرجع أول ما يخلي النموذج أو يكمّل */
    var started = false, near = false;
    var filling = function () { d.body.classList.toggle('is-filling', started && near && done.hidden); };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { near = es[es.length - 1].isIntersecting; filling(); }, { rootMargin: '-45% 0px -45% 0px' }).observe(form);
    ['focusin', 'change'].forEach(function (t) { fieldsBox.addEventListener(t, function () { started = true; filling(); }); });

    /* يوقف عند أول خطوة ناقصة قبل «upto» أو فيها */
    var valid = function (from, upto) {
      for (var i = from; i <= upto; i++) {
        var bad = check(steps[i]);
        if (bad) { if (i !== at) go(i, true); react('no'); bad.focus(); return false; }
      }
      return true;
    };

    form.addEventListener('input', function (e) {
      var el = e.target;
      if (el === phone) {
        var v = digits(el.value), n = v.replace(/\D/g, '');
        /* 091 234 5678 وهو يكتب، من غير ما نلمسوا الرقم لو يعدّل في النص */
        if (el.selectionStart === el.value.length && /^09/.test(n) && n.length <= 10 && !/\+/.test(v)) v = [n.slice(0, 3), n.slice(3, 6), n.slice(6)].filter(Boolean).join(' ');
        if (v !== el.value) el.value = v;
        el.closest('.field').classList.toggle('is-ok', phoneOk(v));
      }
      if (rules[el.id] && el.getAttribute('aria-invalid')) setErr(el, !rules[el.id](el.value.trim()));
      if (el.type === 'text' || el.type === 'tel' || el.tagName === 'TEXTAREA') look((el.dir === 'ltr' ? 1 : -1) * (Math.min(el.value.length, 24) / 24 * 6 - 3), 4);
      saveDraft();
    });
    form.addEventListener('change', function (e) {
      var el = e.target, g = el.closest('[data-group]');
      if (!g) return;
      /* «مش متأكد» ما يجيش مع اختيارات ثانية */
      if (el.name === 'الخدمة' && el.checked) services.forEach(function (o) {
        if (o !== el && (el.value === 'مش متأكد' || o.value === 'مش متأكد')) o.checked = false;
      });
      if (el.checked) react('hop');
      g.parentNode.querySelector('[data-err]').hidden = true;
      saveDraft();
    });
    form.addEventListener('focusin', function (e) { if (e.target.matches('input[type="text"], input[type="tel"], textarea')) look(0, 4); });
    form.addEventListener('focusout', function () { duo.classList.remove('is-looking'); });
    /* Enter ينقلك للخانة اللي بعدها، وفي آخر خانة للخطوة اللي بعدها */
    form.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.isComposing || !e.target.matches('input[type="text"]')) return;
      var all = [].slice.call(steps[at].querySelectorAll('input[type="text"], input[type="tel"]'));
      var next = all[all.indexOf(e.target) + 1];
      if (next) { e.preventDefault(); next.focus(); }
    });
    back.addEventListener('click', function () { if (at) go(at - 1); });

    var finish = function (data) {
      part('thanks').textContent = 'وصلتنا رسالتك يا ' + data['الاسم'].split(/\s+/)[0];
      done.style.minHeight = fieldsBox.offsetHeight + 'px';
      store(function (s) { s.removeItem(DRAFT); });
      form.reset(); form.querySelectorAll('.is-ok').forEach(function (f) { f.classList.remove('is-ok'); });
      go(0, true);
      fieldsBox.hidden = true; done.hidden = false; started = false; filling(); done.focus({ preventScroll: true });
    };
    waBtn.addEventListener('click', function () {
      if (!valid(0, LAST)) return;
      var data = collect(), lines = ['السلام عليكم، جاي من موقع التوأم'];
      Object.keys(data).forEach(function (k) { lines.push(k + ': ' + data[k]); });
      window.open('https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      setStatus('كمّل الإرسال من واتساب');
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (send.getAttribute('aria-busy') || form.botcheck.checked) return;
      if (at < LAST) { if (valid(at, at)) go(at + 1); return; }
      if (!valid(0, LAST)) return;
      var data = collect();
      send.setAttribute('aria-busy', 'true'); setStatus('قاعدين نبعتوا…'); duo.style.setProperty('--p', 1);
      var payload = { _subject: 'رسالة جديدة من الموقع: ' + data['المشروع'], _template: 'table', _captcha: 'false' };
      Object.keys(data).forEach(function (k) { payload[k] = data[k]; });
      fetch(FORM_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res || String(res.success) !== 'true') throw new Error('fail');
        send.removeAttribute('aria-busy'); setStatus(''); finish(data);
      }).catch(function () {
        send.removeAttribute('aria-busy'); duo.style.setProperty('--p', LAST / (LAST + 1)); react('no');
        setStatus('ما وصلتش، جرّب مرة ثانية أو ابعتها على واتساب', true);
      });
    });
    part('again').addEventListener('click', function () { done.hidden = true; fieldsBox.hidden = false; go(0); });

    /* لو تحدّثت الصفحة أو رجع ليها، يلقى اللي كتبه */
    var old = store(function (s) { return JSON.parse(s.getItem(DRAFT)); });
    if (old && old.text && old.on) {
      Object.keys(old.text).forEach(function (id) { var el = d.getElementById(id); if (el && form.contains(el)) el.value = old.text[id]; });
      form.querySelectorAll('.cform__steps input').forEach(function (el) { if (!el.id) el.checked = old.on.indexOf(el.value) > -1; });
      phone.closest('.field').classList.toggle('is-ok', phoneOk(phone.value));
    }
    go(old && old.at > 0 && old.at <= LAST ? old.at : 0, true);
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

  /* الواجهة الحية: باب الحاجة غرناطة، والنورس، والسباق
     كل شي يوقف لما الواجهة تطلع من الشاشة، والصور الزايدة تنزل بعد ما تكمل الصفحة */
  var scene = d.querySelector('[data-scene]');
  if (scene) {
    var hero = scene.closest('.hero');
    var actor = function (n) { return scene.querySelector('[data-actor="' + n + '"]'); };
    var door = actor('door'), gull = actor('gull');
    var bubble = scene.querySelector('[data-bubble]'), bText = scene.querySelector('[data-bubble-text]'), bActs = scene.querySelector('[data-bubble-acts]');
    var poses = [].slice.call(scene.querySelectorAll('[data-pose]'));
    var flyer = hero.querySelector('[data-flyer]');
    var racers = { khat: hero.querySelector('[data-racer="khat"]'), fat: hero.querySelector('[data-racer="fat"]') };
    var visible = true, hideT, doorT, pose = 0, line = 0, racing = false, flying = false;

    var loaded = false;
    var loadRest = function () {
      if (loaded) return; loaded = true;
      hero.querySelectorAll('img[data-src]').forEach(function (img) { img.src = img.getAttribute('data-src'); });
    };
    /* تشتغل لما الصورة تجهز، ولو ما نزلتش ما نعلقوش */
    var ready = function (imgs, fn) {
      loadRest();
      Promise.all(imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(fn);
    };
    scene.addEventListener('pointerover', loadRest, { once: true, passive: true });
    var later = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(loadRest); };
    if (d.readyState === 'complete') later(); else window.addEventListener('load', later);

    /* وين يبص النورس: ثابت مكانه، وما يتحركش إلا لما الزائر يضغط على حاجة في الواجهة */
    var aim = 0, restT;
    var clamp = function (v) { return Math.max(-1, Math.min(1, v)).toFixed(2); };
    /* نكتبوا الاتجاه مرة وحدة، والنعومة على transition في التنسيق */
    var look = function (nx, ny) {
      if (reduce || !visible) return;
      window.cancelAnimationFrame(aim);
      aim = window.requestAnimationFrame(function () { scene.style.setProperty('--lx', clamp(nx)); scene.style.setProperty('--ly', clamp(ny)); });
    };
    /* ينشغل بالحركة شوي وبعدها يرجع لوقفته */
    var watch = function (ms) {
      window.clearTimeout(restT);
      restT = window.setTimeout(function () { look(0, 0); }, ms);
    };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      visible = es[es.length - 1].isIntersecting;
      scene.classList.toggle('is-away', !visible);
    }).observe(hero);

    /* الفقاعة */
    var hush = function () { window.clearTimeout(hideT); bubble.classList.remove('is-on'); scene.classList.remove('is-gull', 'is-racing'); };
    var keep = function (ms, fn) {
      window.clearTimeout(hideT);
      hideT = window.setTimeout(function again() {
        if (bubble.contains(d.activeElement) || bubble.matches(':hover')) { hideT = window.setTimeout(again, 1500); return; }
        fn();
      }, ms);
    };
    /* الملصق يرتفع قد ما يلزم باش اللوحة تطلع كاملة تحته، ولو غطّاها شريط الهاتف ننزلوا شوية */
    var tabbar = d.querySelector('.tabbar');
    var fit = function () {
      var gap = parseFloat(window.getComputedStyle(hero).paddingBottom) || 0;
      var lift = Math.max(14, bubble.offsetHeight + 16 - gap);
      scene.style.setProperty('--lift', -lift + 'px');
      var end = hero.getBoundingClientRect().bottom, bar = tabbar ? tabbar.getBoundingClientRect() : null;
      var limit = bar && bar.height ? bar.top : window.innerHeight;
      if (end > limit) window.scrollBy({ top: end - limit, behavior: reduce ? 'auto' : 'smooth' });
    };
    /* acts: روابط [نص، رابط] أو أزرار [نص، دالة، اسم] */
    var speak = function (from, text, acts, ms, onEnd) {
      bubble.setAttribute('data-from', from); bText.textContent = text; bActs.textContent = '';
      (acts || []).forEach(function (a) {
        var el = d.createElement(typeof a[1] === 'string' ? 'a' : 'button');
        el.textContent = a[0];
        if (el.tagName === 'A') el.href = a[1]; else { el.type = 'button'; el.addEventListener('click', a[1]); }
        if (a[2]) el.setAttribute('data-pick', a[2]);
        bActs.appendChild(el);
      });
      bubble.classList.add('is-on'); scene.classList.toggle('is-gull', from === 'gull'); scene.classList.toggle('is-racing', from === 'race');
      if (from === 'race') fit();
      keep(ms || 6000, onEnd || hush);
    };
    var page = function (name) { return d.querySelector('.works a[href*="' + name + '"]').getAttribute('href'); };

    /* الباب: دقتين، وبعدها يفتح وتطلع بالحلو */
    var LINES = ['الحلو عليّ أني', 'تعالو نودّكم'];
    var shut = function () {
      window.clearTimeout(doorT);
      if (door.classList.contains('is-open')) hush();
      door.classList.remove('is-open', 'is-knock'); scene.classList.remove('has-guest');
      door.setAttribute('aria-expanded', 'false');
    };
    door.addEventListener('click', function () {
      if (door.classList.contains('is-open')) { shut(); return; }
      if (door.classList.contains('is-knock')) return;
      hush(); door.classList.add('is-knock');
      watch(3000); look(1, -.1);
      ready([door.querySelector('.door__haja')], function () {
        doorT = window.setTimeout(function () {
          door.classList.remove('is-knock'); door.classList.add('is-open'); scene.classList.add('has-guest');
          door.setAttribute('aria-expanded', 'true');
          doorT = window.setTimeout(function () {
            speak('door', LINES[line++ % LINES.length], [['شوف قصتها', page('garnata')]], 7000, shut);
          }, reduce ? 0 : 620);
        }, reduce ? 0 : 380);
      });
    });

    /* النورس يبدّل لبسته */
    var SAYS = ['معاك الأستاذ نورس، مندوب', 'تعلّمها ونورسها', 'أني النورس الذكي', 'أني النورس الواعر', 'أني النورس الحادق'];
    gull.addEventListener('click', function () {
      shut();
      var next = (pose + 1) % poses.length;
      ready([poses[next].querySelector('img')], function () {
        poses[pose].classList.remove('is-on'); poses[next].classList.add('is-on'); pose = next;
        speak('gull', SAYS[pose], [['شوف حملته', page('nawras')]], 5000);
      });
    });

    /* الشحنة تطير على عرض الواجهة */
    var cross = function (el, frames, ms, ease) {
      el.classList.add('is-on');
      var a = el.animate(frames, { duration: ms, easing: ease, fill: 'both' });
      a.onfinish = function () { el.classList.remove('is-on'); a.cancel(); };
      return a;
    };
    actor('fly').addEventListener('click', function () {
      if (flying || reduce || !flyer.animate) { if (!flying) speak('gull', 'نورسها وخلاص', [['شوف الحملة', page('nawras')]]); return; }
      flying = true;
      ready([flyer], function () {
        var w = hero.clientWidth, s = flyer.offsetWidth;
        /* يعدّي في وسط الجزء اللي يبان توّا من الواجهة، مش فوق الصفحة */
        var box = hero.getBoundingClientRect(), top = Math.max(box.top, 72), end = Math.min(box.bottom, window.innerHeight);
        flyer.style.top = Math.max(top, (top + end - flyer.offsetHeight) / 2 - 20) - box.top + 'px';
        watch(2400); look(-1, -.8); window.setTimeout(function () { look(1, -1); }, 700);
        cross(flyer, [
          { transform: 'translate(' + -s + 'px, 80px) rotate(-10deg)' },
          { transform: 'translate(' + (w - s) / 2 + 'px, 0) rotate(-2deg)', offset: .5 },
          { transform: 'translate(' + w + 'px, -90px) rotate(-14deg)' }
        ], 1900, 'cubic-bezier(.35, .1, .6, .95)');
        window.setTimeout(function () { flying = false; }, 1950);
      });
    });

    /* خت ولا فت */
    var race = function (pick) {
      if (racing) return; racing = true; hush();
      var win = Math.random() < .5 ? 'khat' : 'fat';
      var over = function () {
        racing = false;
        speak('race', win === pick ? 'ربحت السباق!' : 'وصلوا قبلك!', [['عاودها', ask], ['شوف الحملة', page('jetclean')]], 7000);
      };
      if (reduce || !flyer.animate) { over(); return; }
      ready([racers.khat.firstElementChild, racers.fat.firstElementChild], function () {
        var w = hero.clientWidth;
        watch(2300); look(-1, 1); window.setTimeout(function () { look(1, .9); }, 420);
        ['khat', 'fat'].forEach(function (k) {
          var s = racers[k].offsetWidth, first = k === win;
          cross(racers[k], [
            { transform: 'translateX(' + -s * 2 + 'px)' },
            { transform: 'translateX(' + (w * .42 - (first ? s * .75 : 0)) + 'px)', offset: .5 },
            { transform: 'translateX(' + (w + s) + 'px)' }
          ], first ? 1500 : 1820, 'linear');
        });
        window.setTimeout(over, 1500);
      });
    };
    function ask() {
      shut();
      speak('race', 'خت ولا فت؟', [['خت', function () { race('khat'); }, 'khat'], ['فت', function () { race('fat'); }, 'fat']], 9000);
    }
    actor('race').addEventListener('click', function () { if (!racing) ask(); });

    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { shut(); hush(); } });
  }

  /* دولاب الفريق: يلف بالسحب والأسهم والضغط على أي وحدة، ولونها يتبدّل على الصفحة كلها
     العضوات يتكرروا على المحيط لين يتعبّى، فأي عدد يزبط */
  d.querySelectorAll('[data-crew]').forEach(function (crew) {
    var mates = [].slice.call(crew.querySelectorAll('[data-mate]')), n = mates.length, count = n * Math.ceil(8 / n), step = 360 / count;
    var nav = crew.querySelector('[data-crew-nav]'), say = crew.querySelector('[data-crew-say]');
    var wheel = d.createElement('div'), spin = d.createElement('div'), slots = [], at = 0;
    wheel.className = 'crew__wheel'; spin.className = 'crew__spin'; wheel.appendChild(spin);
    for (var i = 0; i < count; i++) (function (i) {
      var mate = mates[i % n], slot = d.createElement('button');
      slot.type = 'button'; slot.tabIndex = -1; slot.setAttribute('aria-hidden', 'true');
      slot.className = 'crew__slot ' + mate.className.split(' ').filter(function (c) { return /^mate--/.test(c); }).join(' ');
      slot.style.setProperty('--a', -i * step + 'deg'); /* الجاية على اليسار زي القراية */
      slot.appendChild(mate.querySelector('.mate__art').cloneNode(true));
      slot.addEventListener('click', function () { if (dragged) return; var gap = ((i - at) % count + count) % count; go(at + (gap > count / 2 ? gap - count : gap)); });
      spin.appendChild(slot); slots.push(slot);
    })(i);
    var turn = function (v) { spin.style.setProperty('--turn', v * step + 'deg'); };
    var go = function (to, quiet) {
      at = to; turn(at);
      var k = ((at % count) + count) % count, mate = mates[k % n];
      slots.forEach(function (s, j) { s.classList.toggle('is-on', j === k); });
      mates.forEach(function (m) { m.classList.toggle('is-on', m === mate); });
      var look = window.getComputedStyle(mate);
      ['--c', '--on', '--tint'].forEach(function (v) { crew.style.setProperty(v, look.getPropertyValue(v)); });
      if (!quiet) say.textContent = mate.querySelector('.mate__name').textContent;
    };
    /* السحب */
    var from = null, dragged = false, moved = 0;
    wheel.addEventListener('pointerdown', function (e) { if (e.button) return; from = e.clientX; moved = 0; dragged = false; });
    window.addEventListener('pointermove', function (e) {
      if (from === null) return;
      moved = (e.clientX - from) / (wheel.offsetWidth / 2) * 180 / Math.PI / step;
      if (Math.abs(e.clientX - from) > 8) { dragged = true; wheel.classList.add('is-drag'); }
      if (dragged) turn(at + moved);
    }, { passive: true });
    var drop = function () {
      if (from === null) return; from = null; wheel.classList.remove('is-drag');
      if (dragged) go(at + (Math.abs(moved) < .18 ? 0 : Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved)))));
    };
    window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
    nav.addEventListener('click', function (e) { var b = e.target.closest('[data-crew-go]'); if (b) go(at + +b.getAttribute('data-crew-go')); });
    crew.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(at + 1); else if (e.key === 'ArrowRight') go(at - 1); });
    crew.insertBefore(wheel, crew.querySelector('[data-crew-list]'));
    crew.classList.add('is-wheel'); nav.hidden = false; go(0, true);
  });

  /* الإعلان: زرنا قبل التشغيل، وأزرار الجهاز نفسه بعده */
  d.querySelectorAll('[data-ad]').forEach(function (box) {
    var video = box.querySelector('video'), btn = box.querySelector('button');
    var idle = function (on) { btn.hidden = !on; video.controls = !on; box.classList.toggle('is-ready', on); };
    var start = function () {
      idle(false); video.focus();
      var p = video.play();
      if (p) p.catch(function () { /* الجهاز رفض: أزرار التشغيل ظاهرة */ });
    };
    idle(true);
    btn.addEventListener('click', start);
    video.addEventListener('click', function () { if (!btn.hidden) start(); });
    video.addEventListener('ended', function () {
      if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen();
      video.load(); idle(true); /* يرجع للصورة */
    });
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
