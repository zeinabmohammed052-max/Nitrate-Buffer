(function () {
  var THEME_KEY = 'nb-theme';
  var LANG_KEY = 'nb-lang';

  var COMMON_EN = {
    'nav.home': 'Home',
    'nav.calculator': 'Smart Calculator',
    'nav.simulator': 'Release Simulator',
    'nav.prototype': 'Experiments & Prototype',
    'nav.guide': 'Farmer Guide',
    'nav.team': 'Our Team',
    'footer.title': 'Nitrate Buffer Smart Fertilizer Project',
    'footer.desc': 'An innovative technology for coating nitrogen fertilizers with Mg-Al LDH compounds to protect groundwater and boost crop yields.',
    'footer.copy': '© 2026 All rights reserved to the Nitrate Buffer Team'
  };

  var origTitle = document.title;
  var deferredInstallPrompt = null;

  function getSaved(key, def) {
    try { return localStorage.getItem(key) || def; } catch (e) { return def; }
  }

  function saveVal(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }

  function getPageDict() {
    var p = (window.PAGE_I18N && window.PAGE_I18N.en) || {};
    var merged = {};
    var k;
    for (k in COMMON_EN) merged[k] = COMMON_EN[k];
    for (k in p) merged[k] = p[k];
    return merged;
  }

  function cacheOriginals() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      if (el.dataset.ar === undefined) el.dataset.ar = el.textContent;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      if (el.dataset.arHtml === undefined) el.dataset.arHtml = el.innerHTML;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      if (el.dataset.arPlaceholder === undefined) el.dataset.arPlaceholder = el.getAttribute('placeholder') || '';
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      if (el.dataset.arAria === undefined) el.dataset.arAria = el.getAttribute('aria-label') || '';
    });
  }

  function updatePwaUI() {
    var lang = window.NB.lang;
    var installBtn = document.getElementById('pwaInstallBtn');
    if (installBtn) {
      installBtn.textContent = lang === 'en' ? '📲 Install App' : '📲 تثبيت التطبيق';
      installBtn.setAttribute('aria-label', lang === 'en' ? 'Install Nitrate Buffer app' : 'تثبيت تطبيق Nitrate Buffer');
    }
    var offlineBar = document.getElementById('nbOfflineBar');
    if (offlineBar) {
      offlineBar.textContent = lang === 'en'
        ? '📡 Offline mode — viewing saved data without internet'
        : '📡 وضع بدون إنترنت — الموقع شغال من النسخة المحفوظة على جهازك';
    }
  }

  function updateMenuButton() {
    var lang = window.NB.lang;
    var menuBtn = document.getElementById('navMenuToggle');
    var navLinks = document.querySelector('.nav-links');
    if (!menuBtn || !navLinks) return;
    var isOpen = navLinks.classList.contains('open');
    menuBtn.textContent = isOpen ? '✕' : '☰';
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    if (lang === 'en') {
      menuBtn.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    } else {
      menuBtn.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
    }
  }

  function updateButtons() {
    var lang = window.NB.lang;
    var theme = window.NB.theme;

    var langBtn = document.getElementById('langToggle');
    if (langBtn) {
      langBtn.textContent = lang === 'ar' ? '🌐 EN' : '🌐 عربي';
      langBtn.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
      langBtn.title = lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية';
    }

    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
      var isDark = theme === 'dark';
      if (lang === 'en') {
        themeBtn.textContent = isDark ? '☀️ Light' : '🌙 Dark';
        themeBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      } else {
        themeBtn.textContent = isDark ? '☀️ فاتح' : '🌙 داكن';
        themeBtn.setAttribute('aria-label', isDark ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن');
      }
      themeBtn.setAttribute('aria-pressed', String(isDark));
    }

    updateMenuButton();
    updatePwaUI();
  }

  function applyTranslations(lang) {
    cacheOriginals();
    var dict = getPageDict();

    if (lang === 'en' && dict._title) {
      document.title = dict._title;
    } else {
      document.title = origTitle;
    }

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      if (el.closest('[data-no-i18n]')) return;
      var key = el.getAttribute('data-i18n');
      if (lang === 'en' && dict[key] !== undefined) {
        el.textContent = dict[key];
      } else if (el.dataset.ar !== undefined) {
        el.textContent = el.dataset.ar;
      }
    });

    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      if (el.closest('[data-no-i18n]')) return;
      var key = el.getAttribute('data-i18n-html');
      if (lang === 'en' && dict[key] !== undefined) {
        el.innerHTML = dict[key];
      } else if (el.dataset.arHtml !== undefined) {
        el.innerHTML = el.dataset.arHtml;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (lang === 'en' && dict[key] !== undefined) {
        el.setAttribute('placeholder', dict[key]);
      } else if (el.dataset.arPlaceholder !== undefined) {
        el.setAttribute('placeholder', el.dataset.arPlaceholder);
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      if (lang === 'en' && dict[key] !== undefined) {
        el.setAttribute('aria-label', dict[key]);
      } else if (el.dataset.arAria !== undefined) {
        el.setAttribute('aria-label', el.dataset.arAria);
      }
    });
  }

  function applyTheme(theme, silent) {
    theme = theme === 'dark' ? 'dark' : 'light';
    window.NB.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    saveVal(THEME_KEY, theme);

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B1F17' : '#1B4332');
    }

    updateButtons();
    if (!silent) {
      document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: theme } }));
    }
  }

  function applyLang(lang, silent) {
    lang = lang === 'en' ? 'en' : 'ar';
    window.NB.lang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    saveVal(LANG_KEY, lang);
    applyTranslations(lang);
    updateButtons();
    if (!silent) {
      document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
    }
  }

  function setupMobileMenu() {
    var navbar = document.querySelector('.navbar');
    var navLinks = document.querySelector('.nav-links');
    var controls = document.querySelector('.nav-controls');
    if (!navbar || !navLinks || !controls) return;

    if (!navLinks.id) navLinks.id = 'navLinks';

    var menuBtn = document.getElementById('navMenuToggle');
    if (!menuBtn) {
      menuBtn = document.createElement('button');
      menuBtn.type = 'button';
      menuBtn.id = 'navMenuToggle';
      menuBtn.className = 'nav-toggle-btn nav-menu-btn';
      menuBtn.setAttribute('aria-controls', navLinks.id);
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = '☰';
      controls.appendChild(menuBtn);
    }

    function setMenuOpen(open) {
      navLinks.classList.toggle('open', Boolean(open));
      updateMenuButton();
    }

    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenuOpen(!navLinks.classList.contains('open'));
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('click', function (e) {
      if (navLinks.classList.contains('open') && !navbar.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && navLinks.classList.contains('open')) {
        setMenuOpen(false);
      }
    });

    updateMenuButton();
  }

  function setupPWA() {
    if (!document.querySelector('link[rel="manifest"]')) {
      var m = document.createElement('link');
      m.rel = 'manifest';
      m.href = 'manifest.json';
      document.head.appendChild(m);
    }
    if (!document.querySelector('meta[name="theme-color"]')) {
      var tc = document.createElement('meta');
      tc.name = 'theme-color';
      tc.content = window.NB.theme === 'dark' ? '#0B1F17' : '#1B4332';
      document.head.appendChild(tc);
    }
    if (!document.querySelector('link[rel="icon"]')) {
      var ic = document.createElement('link');
      ic.rel = 'icon';
      ic.type = 'image/svg+xml';
      ic.href = 'icon.svg';
      document.head.appendChild(ic);
    }

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      });
    }

    var bar = document.createElement('div');
    bar.id = 'nbOfflineBar';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.setAttribute('data-no-i18n', '');
    bar.style.cssText =
      'display:none;background:#92400E;color:#FEF3C7;text-align:center;padding:0.45rem 1rem;' +
      'font-size:0.88rem;font-weight:700;position:relative;z-index:150;';
    document.body.insertBefore(bar, document.body.firstChild);

    function syncOnlineState() {
      bar.style.display = navigator.onLine ? 'none' : 'block';
      updatePwaUI();
    }
    window.addEventListener('online', syncOnlineState);
    window.addEventListener('offline', syncOnlineState);
    syncOnlineState();

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;

      var controls = document.querySelector('.nav-controls');
      if (!controls || document.getElementById('pwaInstallBtn')) return;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'pwaInstallBtn';
      btn.className = 'nav-toggle-btn';
      btn.setAttribute('data-no-i18n', '');
      btn.style.background = '#40916C';
      btn.style.borderColor = '#52B788';
      controls.insertBefore(btn, controls.firstChild);
      updatePwaUI();

      btn.addEventListener('click', function () {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.then(function () {
          deferredInstallPrompt = null;
          btn.remove();
        });
      });
    });

    window.addEventListener('appinstalled', function () {
      var btn = document.getElementById('pwaInstallBtn');
      if (btn) btn.remove();
      deferredInstallPrompt = null;
    });
  }

  var initialTheme = getSaved(THEME_KEY, 'light');
  var initialLang = getSaved(LANG_KEY, 'ar');

  window.NB = {
    lang: initialLang,
    theme: initialTheme,
    setLang: function (l) { applyLang(l, false); },
    setTheme: function (t) { applyTheme(t, false); },
    toggleLang: function () { applyLang(window.NB.lang === 'ar' ? 'en' : 'ar', false); },
    toggleTheme: function () { applyTheme(window.NB.theme === 'dark' ? 'light' : 'dark', false); }
  };

  function init() {
    var langBtn = document.getElementById('langToggle');
    var themeBtn = document.getElementById('themeToggle');
    if (langBtn) langBtn.addEventListener('click', window.NB.toggleLang);
    if (themeBtn) themeBtn.addEventListener('click', window.NB.toggleTheme);

    setupMobileMenu();
    setupPWA();
    applyTheme(initialTheme, true);
    applyLang(initialLang, true);
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: window.NB.theme } }));
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: window.NB.lang } }));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
