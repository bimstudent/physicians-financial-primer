/* The Physician's Financial Primer — shared app behaviour
   - module menu dialog
   - reading progress bar
   - remembers which modules a viewer has opened (this browser only)
   - keyboard access for tap-to-reveal elements
   - install prompt + service worker for offline use
*/
(function () {
  'use strict';

  var STORE_VISITED = 'fp:visited';
  var STORE_LAST = 'fp:last';

  function readStore(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeStore(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked: ignore */ }
  }

  // ---------- Remember visited modules ----------
  var moduleNum = parseInt(document.body && document.body.getAttribute('data-module'), 10);
  if (moduleNum >= 1 && moduleNum <= 7) {
    var visited = readStore(STORE_VISITED, []);
    if (!Array.isArray(visited)) visited = [];
    if (visited.indexOf(moduleNum) === -1) visited.push(moduleNum);
    writeStore(STORE_VISITED, visited);
    writeStore(STORE_LAST, moduleNum);
  }

  // ---------- Module menu dialog ----------
  var menu = document.getElementById('moduleMenu');
  var openBtn = document.querySelector('[data-open-menu]');
  if (menu && openBtn) {
    openBtn.addEventListener('click', function () {
      if (typeof menu.showModal === 'function') {
        menu.showModal();
        openBtn.setAttribute('aria-expanded', 'true');
      } else {
        window.location.href = 'index.html#modules'; // very old browsers: fall back to the home menu
      }
    });
    var closeBtn = menu.querySelector('.module-menu-close');
    if (closeBtn) closeBtn.addEventListener('click', function () { menu.close(); });
    menu.addEventListener('close', function () { openBtn.setAttribute('aria-expanded', 'false'); });
    // click on the backdrop closes
    menu.addEventListener('click', function (e) {
      if (e.target === menu) menu.close();
    });
  }

  // ---------- Reading progress ----------
  var bar = document.querySelector('.appbar-progress span');
  if (bar) {
    var ticking = false;
    var update = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + '%';
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ---------- Module masthead: at-a-glance panel ----------
  var MODULES = [
    ['Money Before Med School', '~8 min', 'Aid hierarchy explorer'],
    ['Federal Loans Under the 2026 Rules', '~7 min', 'Interest accrual simulator'],
    ['Private Loans & Credit', '~11 min', 'Fixed vs. variable rate explorer'],
    ['Repayment, Forgiveness & Strategy', '~9 min', 'Amortization explorer'],
    ['Budgeting on a Student & Resident Salary', '~7 min', 'Budget builder'],
    ['Investing & Long-Term Wealth', '~10 min', 'Compound growth calculator'],
    ['When the Numbers Feel Overwhelming', '~12 min', 'Self check-in']
  ];
  var masthead = document.querySelector('header.masthead');
  if (masthead && moduleNum >= 1 && moduleNum <= 7) {
    var info = MODULES[moduleNum - 1];
    var aside = document.createElement('aside');
    aside.className = 'mh-aside';
    aside.setAttribute('aria-label', 'Module at a glance');
    var rows = [['Module', moduleNum + ' of 7'], ['Reading time', info[1]], ['Interactive tool', info[2]]];
    var dl = document.createElement('dl');
    rows.forEach(function (r) {
      var d = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = r[0];
      var dd = document.createElement('dd'); dd.textContent = r[1];
      d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
    });
    aside.appendChild(dl);
    var segWrap = document.createElement('div');
    segWrap.className = 'mh-segments';
    segWrap.setAttribute('aria-hidden', 'true');
    for (var i = 1; i <= 7; i++) {
      var seg = document.createElement('i');
      if (i < moduleNum) seg.className = 'done';
      if (i === moduleNum) seg.className = 'here';
      segWrap.appendChild(seg);
    }
    aside.appendChild(segWrap);
    masthead.appendChild(aside);
  }

  // ---------- Charts: redraw once the web fonts have loaded ----------
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (window.Chart && window.Chart.instances) {
        Object.keys(window.Chart.instances).forEach(function (k) { window.Chart.instances[k].update('none'); });
      }
    });
  }

  // ---------- Contents: mark the section being read ----------
  var tocLinks = document.querySelectorAll('nav.toc a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    Array.prototype.forEach.call(tocLinks, function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var targets = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var setCurrent = function (id) {
      Array.prototype.forEach.call(tocLinks, function (a) { a.removeAttribute('aria-current'); });
      if (byId[id]) byId[id].setAttribute('aria-current', 'true');
    };
    var spy = new IntersectionObserver(function () {
      var line = window.innerHeight * 0.3, current = null;
      targets.forEach(function (el) { if (el.getBoundingClientRect().top <= line) current = el.id; });
      setCurrent(current);
    }, { rootMargin: '0px 0px -60% 0px', threshold: [0, 1] });
    targets.forEach(function (el) { spy.observe(el); });
  }

  // ---------- Keyboard access for tap-to-reveal elements ----------
  var tappables = document.querySelectorAll('.pyramid .tier, .check-option');
  Array.prototype.forEach.call(tappables, function (el) {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
    });
  });

  // ---------- Home page: visited markers + continue button ----------
  var list = document.querySelector('[data-module-list]');
  if (list) {
    var seen = readStore(STORE_VISITED, []);
    if (!Array.isArray(seen)) seen = [];
    Array.prototype.forEach.call(list.querySelectorAll('[data-num]'), function (row) {
      var n = parseInt(row.getAttribute('data-num'), 10);
      if (seen.indexOf(n) !== -1) {
        row.classList.add('is-visited');
        var status = row.querySelector('.mr-status-text');
        if (status) status.textContent = 'Opened';
      }
    });
    var segs = document.querySelectorAll('[data-segments] i');
    Array.prototype.forEach.call(segs, function (seg, i) {
      if (seen.indexOf(i + 1) !== -1) seg.classList.add('on');
    });
    var countEl = document.querySelector('[data-progress-count]');
    if (countEl) {
      var c = seen.filter(function (n) { return n >= 1 && n <= 7; }).length;
      countEl.textContent = c === 0 ? 'No modules opened yet' : c + ' of 7 modules opened';
    }
    var last = readStore(STORE_LAST, null);
    var cta = document.querySelector('[data-continue]');
    if (cta && last >= 1 && last <= 7) {
      var target = list.querySelector('[data-num="' + last + '"]');
      if (target) {
        var next = last;
        cta.setAttribute('href', target.getAttribute('href'));
        var title = target.querySelector('.mr-title');
        cta.querySelector('.cta-label').textContent = 'Continue — Module ' + ('0' + next).slice(-2) + (title ? ': ' + title.textContent : '');
      }
    }
  }

  // ---------- Install prompt (Chrome, Edge, Android) ----------
  var installBtn = document.querySelector('[data-install]');
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.hidden = false;
  });
  if (installBtn) {
    installBtn.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(function () {
        deferredPrompt = null;
        installBtn.hidden = true;
      });
    });
  }
  window.addEventListener('appinstalled', function () { if (installBtn) installBtn.hidden = true; });

  // ---------- Service worker (offline support) ----------
  var secure = window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && secure) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline support is optional */ });
    });
  }
})();
