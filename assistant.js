(function () {
  var C = window.ASSISTANT_CONFIG || {};
  var NAME = C.name || 'عم صابر';

  var SITE = [
    { url: 'calculator.html', label: 'الحاسبة الذكية', keys: ['حاسبه', 'كميه', 'فدان', 'مساحه', 'احسب', 'توفير', 'سعر', 'تكلفه', 'جنيه'] },
    { url: 'simulator.html', label: 'محاكي الإطلاق', keys: ['محاكي', 'منحني', 'رسم', 'ذوبان', 'سرعه', 'ldh', 'تبادل'] },
    { url: 'prototype.html', label: 'التجارب والبروتوتايب', keys: ['تجربه', 'تجارب', 'كوبايه', 'عمود', 'معمل', 'بروتوتايب', 'قبل وبعد'] },
    { url: 'guide.html', label: 'دليل المزارع', keys: ['خطوات', 'اسئله', 'صوت', 'بيئي', 'استخدام', 'تقويم'] }
  ].filter(function (p) { return p.url !== C.self; });

  var css =
    '.as-fab{position:fixed;bottom:20px;left:20px;z-index:200;background:var(--secondary,#0077B6);color:#fff;border:0;cursor:pointer;padding:.8rem 1.2rem;border-radius:50px;font:700 1rem Cairo,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.25)}' +
    '.as-box{position:fixed;bottom:80px;left:20px;z-index:200;width:min(360px,calc(100vw - 40px));height:460px;background:#fff;border:1px solid #e2e8f0;border-radius:15px;box-shadow:0 8px 30px rgba(0,0,0,.2);display:none;flex-direction:column;overflow:hidden;direction:rtl;font-family:Cairo,sans-serif}' +
    '.as-box.open{display:flex}' +
    '.as-head{background:var(--primary,#1B4332);color:#fff;padding:.8rem 1rem;font-weight:700;display:flex;justify-content:space-between;align-items:center}' +
    '.as-head button{background:none;border:0;color:#fff;font-size:1.2rem;cursor:pointer}' +
    '.as-msgs{flex:1;overflow-y:auto;padding:.8rem;display:flex;flex-direction:column;gap:.5rem;background:var(--bg-light,#F8FAFC)}' +
    '.as-msg{max-width:85%;padding:.55rem .8rem;border-radius:12px;line-height:1.7;font-size:.95rem;white-space:pre-wrap}' +
    '.as-msg.bot{background:#fff;border:1px solid #e2e8f0;align-self:flex-start}' +
    '.as-msg.user{background:var(--accent,#40916C);color:#fff;align-self:flex-end}' +
    '.as-msg a{color:var(--secondary,#0077B6);font-weight:700}' +
    '.as-chips{display:flex;flex-wrap:wrap;gap:.4rem;padding:.5rem .8rem 0}' +
    '.as-chip{background:#E8F3EC;color:var(--primary,#1B4332);border:0;border-radius:50px;padding:.3rem .8rem;cursor:pointer;font:600 .85rem Cairo,sans-serif}' +
    '.as-form{display:flex;gap:.5rem;padding:.6rem .8rem}' +
    '.as-form input{flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:.5rem .7rem;font:.95rem Cairo,sans-serif}' +
    '.as-form button{background:var(--primary,#1B4332);color:#fff;border:0;border-radius:10px;padding:0 1rem;cursor:pointer;font:700 1rem Cairo,sans-serif}' +
    '.as-fab:focus-visible,.as-chip:focus-visible,.as-form button:focus-visible{outline:3px solid var(--accent,#40916C);outline-offset:2px}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    for (var k in (attrs || {})) n.setAttribute(k, attrs[k]);
    return n;
  }

  var fab = el('button', 'as-fab', { 'aria-expanded': 'false', 'aria-controls': 'asBox' });
  var box = el('div', 'as-box', { id: 'asBox', role: 'dialog', 'aria-label': 'المساعد' });
  var head = el('div', 'as-head');
  var title = el('span');
  var closeBtn = el('button', '', { 'aria-label': 'إغلاق' });
  closeBtn.textContent = '✕';
  head.appendChild(title);
  head.appendChild(closeBtn);
  var msgs = el('div', 'as-msgs', { 'aria-live': 'polite' });
  var chips = el('div', 'as-chips');
  var form = el('form', 'as-form');
  var input = el('input', '', { type: 'text', placeholder: 'اكتب سؤالك هنا...', autocomplete: 'off' });
  var send = el('button', '', { type: 'submit' });
  send.textContent = 'إرسال';
  form.appendChild(input);
  form.appendChild(send);
  box.appendChild(head);
  box.appendChild(msgs);
  box.appendChild(chips);
  box.appendChild(form);
  document.body.appendChild(fab);
  document.body.appendChild(box);

  fab.textContent = '💬 اسأل ' + NAME;
  title.textContent = NAME + ' | ' + (C.topic || 'مساعد Nitrate Buffer');

  function norm(s) {
    return s.toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[؟?!.,،؛:"'()]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 2;
    var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }

  function matchKey(k, n, tokens) {
    if (k.indexOf(' ') !== -1) return n.indexOf(k) !== -1 ? 2 : 0;
    if (k.length <= 3) {
      return tokens.some(function (t) { return t === k || t === 'ال' + k; }) ? 2 : 0;
    }
    if (n.indexOf(k) !== -1) return 2;
    return tokens.some(function (t) { return t.length >= 4 && lev(t, k) <= 1; }) ? 1 : 0;
  }

  function score(keys, n, tokens) {
    var s = 0;
    keys.forEach(function (k) { s += matchKey(norm(k), n, tokens); });
    return s;
  }

  var base = [
    { keys: ['اهلا', 'مرحبا', 'سلام', 'ازيك', 'هاي', 'صباح', 'مساء'],
      answer: 'أهلاً بيك يا ابني! أنا ' + NAME + '، ' + (C.topic || '') + '. اسألني اللي تحب.' },
    { keys: ['شكرا', 'تسلم', 'جزاك', 'ميرسي', 'بارك'],
      answer: 'العفو يا ابني، ربنا يبارك لك في أرضك. لو عندك سؤال تاني أنا موجود.' },
    { keys: ['مع السلامه', 'باي', 'سلامتك'],
      answer: 'في رعاية الله يا ابني، وموسم مبارك عليك.' },
    { keys: ['انت مين', 'مين انت', 'اسمك', 'انت ايه'],
      answer: 'أنا ' + NAME + '، مساعد في موقع Nitrate Buffer، ' + (C.topic || '') + '. بجاوب من معلومات المشروع، ومش بديل عن المهندس الزراعي.' }
  ];
  var intents = (C.intents || []).concat(base);
  var defaultChips = C.chips || [];
  var moreWords = ['وليه', 'كمان', 'تفاصيل', 'اكتر', 'وضح', 'اشرح', 'يعني', 'طيب'];
  var lastIntent = null;
  var history = [];

  function keywordAnswer(q) {
    var n = norm(q), tokens = n.split(' '), best = null, bestScore = 0;
    intents.forEach(function (it) {
      var s = score(it.keys, n, tokens);
      if (s > bestScore) { best = it; bestScore = s; }
    });
    if (best) {
      lastIntent = best;
      return { text: best.answer, link: best.link, chips: best.next || defaultChips };
    }
    var isFollowUp = tokens.length <= 3 && tokens.some(function (t) { return moreWords.indexOf(t) !== -1; });
    if (isFollowUp && lastIntent && lastIntent.more) {
      var r = { text: lastIntent.more, link: lastIntent.link, chips: defaultChips };
      lastIntent = null;
      return r;
    }
    var other = null, otherScore = 0;
    SITE.forEach(function (p) {
      var s = score(p.keys, n, tokens);
      if (s > otherScore) { other = p; otherScore = s; }
    });
    if (other) {
      return {
        text: 'أنا متخصص في ' + (C.scope || 'الصفحة دي') + ' بس. سؤالك أقرب لصفحة "' + other.label + '"، وهتلاقي فيها مساعد متخصص يجاوبك.',
        link: [other.url, 'روح لصفحة ' + other.label],
        chips: defaultChips
      };
    }
    return { text: C.fallback || 'مش متأكد إني فهمت سؤالك يا ابني. جرّب تسأل بطريقة تانية أو اختار واحد من الأسئلة اللي تحت.', chips: defaultChips };
  }

  function aiAnswer(q, done) {
    history.push({ role: 'user', content: q });
    fetch(C.aiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ system: C.systemPrompt || '', messages: history.slice(-8) })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.reply) throw new Error('empty');
        history.push({ role: 'assistant', content: d.reply });
        done({ text: d.reply, chips: defaultChips });
      })
      .catch(function () { done(keywordAnswer(q)); });
  }

  function fillMsg(d, text, link) {
    d.textContent = text;
    if (link) {
      d.appendChild(document.createElement('br'));
      var a = document.createElement('a');
      a.href = link[0];
      a.textContent = link[1];
      d.appendChild(a);
    }
  }

  function addMsg(text, who, link) {
    var d = el('div', 'as-msg ' + who);
    fillMsg(d, text, link);
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }

  function setChips(list) {
    chips.innerHTML = '';
    (list || []).forEach(function (s) {
      var b = el('button', 'as-chip', { type: 'button' });
      b.textContent = s;
      b.addEventListener('click', function () { ask(s); });
      chips.appendChild(b);
    });
  }

  function ask(q) {
    q = q.trim();
    if (!q) return;
    addMsg(q, 'user');
    var typing = addMsg('...', 'bot');
    function show(a) {
      fillMsg(typing, a.text, a.link);
      setChips(a.chips);
      msgs.scrollTop = msgs.scrollHeight;
    }
    if (C.aiEndpoint) {
      aiAnswer(q, show);
    } else {
      var a = keywordAnswer(q);
      setTimeout(function () { show(a); }, 450);
    }
  }

  function toggle(open) {
    box.classList.toggle('open', open);
    fab.setAttribute('aria-expanded', open);
    if (open) {
      if (!msgs.children.length) {
        addMsg(C.welcome || ('أهلاً بيك يا ابني! أنا ' + NAME + '، ' + (C.topic || '') + '. اختار سؤال أو اكتب سؤالك.'), 'bot');
        setChips(defaultChips);
      }
      input.focus();
    }
  }

  fab.addEventListener('click', function () { toggle(!box.classList.contains('open')); });
  closeBtn.addEventListener('click', function () { toggle(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ask(input.value);
    input.value = '';
  });
})();