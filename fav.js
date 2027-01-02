/* 考前再看：收藏文法單元、用法頁、單字片語與題目 */
(function () {
  'use strict';
  var KEY = 'fav-pages-v1';
  var me = document.currentScript;
  var ROOT = me.getAttribute('src').replace(/fav\.js.*$/, '');
  var G = 'grammar/';
  var PAGES = [
    [G+'basic-patterns','基本句型','照著中文翻，英文句子就少了動詞'],
    [G+'agreement','主詞動詞一致','主詞那麼長，動詞要用單數還是複數'],
    [G+'tense','時態','yesterday 能不能配 have seen'],
    [G+'infinitive-gerund','不定詞與動名詞','enjoy 後面是 to play 還是 playing'],
    [G+'countable','可數與不可數','homework 能不能加 s'],
    [G+'word-forms','詞性變化','空格要填形容詞還是副詞'],
    [G+'passive','被動','什麼時候要寫 be + p.p.'],
    [G+'it','It 的用法','句子開頭的 it 不一定是「它」'],
    [G+'relatives','關係詞','who、which、where 要用哪一個'],
    [G+'participle','分詞','bored 和 boring 差在哪裡'],
    [G+'noun-clauses','名詞子句','where he lives 還是 where does he live'],
    [G+'compound-relatives','複合關係代名詞','what、whatever、whoever 怎麼用'],
    [G+'comparison','比較','天氣能不能直接和高雄比'],
    [G+'subjunctive','假設語氣','「如果我是你」為什麼用 were'],
    [G+'inversion','倒裝','Never 放句首，語序為什麼變了'],
    ['pronouns','代名詞','others、one、ones 指涉什麼'],
    ['auxiliaries','助動詞','had better、must have + p.p. 是什麼意思'],
    ['conjunctions','連接詞','歷屆試題出現過的連接詞'],
    ['transitions','轉折詞','前後句是相反、因果還是舉例'],
    ['sentence-patterns','句型對照','課本句型與歷屆中譯英的對照']
  ];
  var LISTS = {'core-vocab-3':'《核心字彙》第 3 冊','core-vocab-4':'《核心字彙》第 4 冊','core-vocab-5':'《核心字彙》第 5 冊','core-vocab-6':'《核心字彙》第 6 冊','zishi-34':'《字識+》Levels 3&4','zishi-5':'《字識+》Level 5','textbook-list':'課本單字片語','phrasal-verbs':'片語動詞','fixed-phrases':'固定用語與插入語','verb-prep':'動詞＋介系詞','adjective-prep':'形容詞／過去分詞＋介系詞','class/handout/l7-school':'龍騰 B3 L7 課文講義','b3-l7-l9-list':'龍騰 B3 L7–L9 與《核心字彙》U17–U20'};
  function examNo(p) { var m = /^exam\/zz_exam([123])_v\d+$/.exec(p); return m ? m[1] : ''; }
  function examName(p) { var n = examNo(p); return n ? ['第一次段考', '第二次段考', '期末考'][n - 1] + '單字片語表' : ''; }
  var SKEY = 'fav-school-v1';
  function handName(p) {
    var m = /^class\/handout\/(?:b(\d)-)?l(\d)(-school)?$/.exec(p);
    return m ? '龍騰 B' + (m[1] || 3) + ' L' + m[2] + ' 課文講義' : '';
  }
  var IKEY = 'fav-items-v1';
  var ERR = '目前無法儲存收藏（例如使用無痕模式），請改用一般視窗開啟。';
  // 大題逐題收藏：name 是分組標題，dir 是題庫網站相對於本站的位置
  var QUIZ = {'gsat-vocab': {name: '學測詞彙', dir: 'gsat/'}, 'gsat-cloze': {name: '學測克漏字', dir: '../grammar-cloze-test/'}, 'reading': {name: '閱讀測驗', dir: '../reading-comprehension/'}, 'passage': {name: '文意選填', dir: '../passage-completion/'}, 'discourse': {name: '篇章結構', dir: '../discourse-structure/'}, 'mixed': {name: '混合題', dir: '../mixed-format/'}, 'translate': {name: '中譯英', dir: 'translate/'}};
  function known(x) { return x && (LISTS[x.p] || QUIZ[x.p] || handName(x.p) || examName(x.p)) && x.id && x.w; }
  function raw() { try { var a = JSON.parse(localStorage.getItem(IKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function items() { return raw().filter(known); }
  // 存檔時保留目前版本不認得的舊收藏，避免改版後被清掉
  function saveItems(a) { try { localStorage.setItem(IKEY, JSON.stringify(a.concat(raw().filter(function (x) { return !known(x); })))); return true; } catch (e) { return false; } }
  function find(a, pg, iid) { for (var i = 0; i < a.length; i++) if (a[i].p === pg && a[i].id === iid) return i; return -1; }
  function total() {
    var a = read();
    return PAGES.filter(function (p) { return a.indexOf(p[0]) > -1; }).length + items().length;
  }
  var NOTE = '收藏只存在這支手機（或這台電腦）的這個瀏覽器，清除瀏覽資料就會不見。從 Threads、LINE、IG 點進來的，請改用 Safari 或 Chrome 開啟再收藏。';
  function read() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function write(a) {
    try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch (e) { return false; }
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  var st = el('style');
  st.textContent =
    '.fav{border:1px solid currentColor;border-radius:10px;padding:10px 12px;margin:0 0 1rem;line-height:1.6;font-size:15px}' +
    '.fav button,.favlist button{font:inherit;min-height:44px;padding:0 16px;margin:0;border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;cursor:pointer}' +
    '.fav button{margin-right:14px}.fav button[aria-pressed="true"]{background:#AE3626;border-color:#AE3626;color:#fff;font-weight:700}' +
    '.fav a{display:inline-flex;align-items:center;min-height:44px;margin-right:14px;color:inherit;text-underline-offset:3px}' +
    '.fav small{display:block;font-size:13px;opacity:.8;margin-top:4px}' +
    '.favlist .item{display:flex;gap:10px;align-items:flex-start;border:1px solid currentColor;border-radius:10px;padding:12px 14px;margin:0 0 12px}' +
    '.favlist .item button{flex:none;min-width:44px;border:0;padding:0 4px;text-decoration:underline;text-underline-offset:3px;font-size:14px}.favlist .item .col{flex:1;min-width:0}.favlist .item a{display:block;min-height:44px;color:inherit;text-decoration:none}' +
    '.favlist .item a b{display:block;font-size:1.15em;text-decoration:underline;text-underline-offset:3px}' +
    '.favlist .item.gone a{opacity:.45}' +
    '.favi{display:inline-flex;align-items:center;min-height:44px;margin:6px 0 2px;padding:0 14px;font:inherit;font-size:14px;border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;cursor:pointer}' +
    '.favi[aria-pressed="true"]{background:#AE3626;border-color:#AE3626;color:#fff;font-weight:700}' +
    '.fav.top{border:2px solid #AE3626}.fav.top strong{display:block;font-size:16px;margin-bottom:4px}' +
    '.favlist details{margin-top:4px}.favlist summary{display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer;list-style:none;font-weight:700}.favlist summary::-webkit-details-marker{display:none}' +
    '.favlist summary::after{content:"＋ 展開";border:1px solid currentColor;border-radius:999px;padding:0 10px;font-weight:400;font-size:12.5px}.favlist details[open] summary::after{content:"－ 收合"}.favlist details p{margin:4px 0}.favlist details .ans{font-weight:700}' +
    '.favq .favi{margin:2px 0}.favlist .item a em{display:block;font-style:normal;font-weight:700;color:#AE3626;margin-top:6px}@media (prefers-color-scheme:dark){.favlist .item a em{color:#F0A79B}}' +
    '.favq{display:flex;flex-wrap:wrap;align-items:center;column-gap:14px}.favq a{display:inline-flex;align-items:center;min-height:44px;font-size:14px;color:inherit;text-underline-offset:3px}' +
    '.favlist h3{font-size:1em;margin:18px 0 8px}' +
    '@media print{.fav,.favi,.favq,#qfav,.favlist details{display:none!important}}';
  document.head.appendChild(st);

  var id = me.getAttribute('data-page');
  var lp = me.getAttribute('data-list');
  var hand = me.getAttribute('data-hand');
  var exam = me.hasAttribute('data-exam');
  var list = document.getElementById('favlist');
  var boxes = [];

  function paint() {
    var a = read(), on = a.indexOf(id) > -1;
    var n = total();
    boxes.forEach(function (b) {
      if (b.btn) {
        b.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.btn.textContent = on ? '★ 已收藏' : '☆ 考前再看';
      }
      b.link.textContent = '我的考前再看（' + n + '）→';
    });
  }
  function box(withButton, noteText) {
    var d = el('div', 'fav'), o = {};
    if (withButton) {
      o.btn = el('button'); o.btn.type = 'button';
      o.btn.addEventListener('click', function () {
        var a = read(), i = a.indexOf(id);
        if (i > -1) a.splice(i, 1); else a.push(id);
        if (!write(a)) { o.note.textContent = '目前無法儲存收藏（例如使用無痕模式），請改用一般視窗開啟。'; return; }
        paint();
      });
      d.appendChild(o.btn);
    }
    o.link = el('a'); o.link.href = ROOT + 'review.html' + (exam || /-school$/.test(hand || '') ? '?s=1' : '');
    d.appendChild(o.link);
    o.note = el('small', '', noteText || NOTE); d.appendChild(o.note);
    var bk = el('a', '', '換手機前，先備份收藏 →'); bk.href = ROOT + 'backup.html'; d.appendChild(bk);
    o.el = d; boxes.push(o);
    return d;
  }

  function paintItem(b) {
    var on = find(items(), lp, b.parentNode.id) > -1;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? '★ 已收藏' : '☆ 考前再看';
  }
  // 題目頁：由頁面呼叫 SCFav.button()，取得一顆收藏按鈕
  function quizPage() {
    var btns = [];
    function mark(b) {
      var on = find(items(), b.pg, b.id) > -1;
      b.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.btn.textContent = on ? '★ 已收藏' : '☆ 考前再看';
      if (b.link) b.link.textContent = '我的考前再看（' + total() + '）→';
    }
    function markAll() {
      btns = btns.filter(function (b) { return b.btn.isConnected; });
      btns.forEach(mark);
    }
    window.SCFav = {
      note: NOTE,
      button: function (pg, x, withLink) {
        var d = el('span', 'favq'), b = { pg: pg, id: x.id, btn: el('button', 'favi') };
        b.btn.type = 'button';
        b.btn.addEventListener('click', function () {
          var a = items(), i = find(a, pg, x.id);
          if (i > -1) a.splice(i, 1); else a.push({ p: pg, id: x.id, w: x.w, g: x.g, a: x.a || '', n: x.n || '', r: '' });
          if (!saveItems(a)) { alert(ERR); return; }
          markAll();
        });
        d.appendChild(b.btn);
        if (withLink) { b.link = el('a'); b.link.href = ROOT + 'review.html'; d.appendChild(b.link); }
        btns.push(b); mark(b);
        return d;
      }
    };
    addEventListener('pageshow', markAll);
  }

  function listPage() {
    var body = document.getElementById('body'), h1 = document.querySelector('h1');
    var d = box(false), o = boxes[boxes.length - 1];
    d.classList.add('top');
    d.insertBefore(el('strong', '', '不熟的，按它下面的「☆ 考前再看」，考前只複習這幾個。'), d.firstChild);
    var head = h1.closest('header') || h1;
    head.parentNode.insertBefore(d, head.nextSibling);
    function decorate() {
      Array.prototype.forEach.call(body.querySelectorAll('li[id]'), function (li) {
        var b = li.querySelector(':scope > .favi');
        if (!b) {
          var w = li.querySelector('.w'), g = li.querySelector('.gl');
          if (!w || !g) return;
          b = el('button', 'favi'); b.type = 'button';
          b.addEventListener('click', function () {
            var a = items(), i = find(a, lp, li.id);
            if (i > -1) a.splice(i, 1); else a.push({ p: lp, id: li.id, w: w.textContent, g: g.textContent, r: li.getAttribute('data-r') || '' });
            if (!saveItems(a)) { alert(ERR); return; }
            paintItem(b); paint();
          });
          li.insertBefore(b, (li.querySelector('.d') || g).nextSibling);
        }
        paintItem(b);
      });
    }
    new MutationObserver(decorate).observe(body, { childList: true });
    decorate();
    addEventListener('pageshow', decorate);
  }

  // 單字書頁（核心字彙、字識+）：每個字右邊一顆 ☆
  function wordsPage() {
    var pg = me.getAttribute('data-words');
    var css = el('style');
    css.textContent = '.un-sec li.w{position:relative}.un-sec li.w>details>summary{padding-right:50px;min-height:44px}' +
      '.un-sec li.w>.favi{position:absolute;top:2px;right:0;width:44px;height:44px;min-height:44px;margin:0;padding:0;justify-content:center;font-size:20px;border:0}';
    document.head.appendChild(css);
    var d = box(false);
    d.classList.add('top');
    d.insertBefore(el('strong', '', '不熟的字，按右邊的「☆」，考前只複習這幾個。'), d.firstChild);
    var ov = document.querySelector('.card.ov');
    ov.parentNode.insertBefore(d, ov);
    var all = [];
    function info(li) {
      var w = li.querySelector('.wcol').textContent.trim(), u = li.closest('.un-sec').getAttribute('data-u');
      var g = li.querySelector('.gl').cloneNode(true);
      Array.prototype.forEach.call(g.querySelectorAll('.fq'), function (e) { e.remove(); });
      return { p: pg, id: u + '|' + w.toLowerCase(), w: w, g: g.textContent.trim(), r: u };
    }
    Array.prototype.forEach.call(document.querySelectorAll('.un-sec li.w'), function (li) {
      var b = el('button', 'favi'), x = info(li); b.type = 'button';
      b.setAttribute('aria-label', '考前再看 ' + x.w);
      b.addEventListener('click', function () {
        var a = items(), i = find(a, pg, x.id);
        if (i > -1) a.splice(i, 1); else a.push(info(li));
        if (!saveItems(a)) { alert(ERR); return; }
        mark(); paint();
      });
      li.appendChild(b); all.push([b, x.id]);
    });
    function mark() {
      var a = items();
      all.forEach(function (p) {
        var on = find(a, pg, p[1]) > -1;
        p[0].setAttribute('aria-pressed', on ? 'true' : 'false');
        p[0].textContent = on ? '★' : '☆';
      });
    }
    mark(); addEventListener('pageshow', mark);
  }

  function handPage() {
    var h1 = document.querySelector('h1'), name = me.getAttribute('data-name');
    var d = box(false);
    d.classList.add('top');
    d.insertBefore(el('strong', '', '看不熟的那一頁，按它上面的「☆ 考前再看」，考前只複習這幾頁。'), d.firstChild);
    h1.parentNode.insertBefore(d, h1.nextSibling);
    var btns = [];
    Array.prototype.forEach.call(document.querySelectorAll('figure[id]'), function (f) {
      var b = el('button', 'favi'), no = f.id.replace(/\D/g, '');
      b.type = 'button'; b.setAttribute('data-f', f.id);
      var words = [];
      var row = f.querySelector('.spkrow');
      if (row) { try { words = JSON.parse(row.getAttribute('data-w')).map(function (x) { return x[0]; }); } catch (e) { words = []; } }
      b.addEventListener('click', function () {
        var a = items(), i = find(a, hand, f.id);
        if (i > -1) a.splice(i, 1);
        else a.push({ p: hand, id: f.id, w: name + ' 第 ' + no + ' 頁', g: words.length ? '生字：' + words.join('、') : '' });
        if (!saveItems(a)) { alert(ERR); return; }
        mark(); paint();
      });
      f.insertBefore(b, f.firstChild); btns.push(b);
    });
    function mark() {
      btns.forEach(function (b) {
        var on = find(items(), hand, b.getAttribute('data-f')) > -1;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = (on ? '★ 已收藏' : '☆ 考前再看') + '（第 ' + b.getAttribute('data-f').replace(/\D/g, '') + ' 頁）';
      });
    }
    mark(); addEventListener('pageshow', mark);
  }

  function examPage() {
    var body = document.getElementById('listBox'), sec = document.getElementById('list');
    var d = box(false);
    d.classList.add('top');
    d.insertBefore(el('strong', '', '不熟的單字片語，按它下面的「☆ 考前再看」，考前只複習這幾個。'), d.firstChild);
    sec.insertBefore(d, sec.querySelector('.card'));
    var jumped = false;
    function decorate() {
      var key = sec.getAttribute('data-key'), range = sec.getAttribute('data-range');
      if (!key) return;
      var pg = 'exam/' + key;
      Array.prototype.forEach.call(body.querySelectorAll('li:not(.sec)'), function (li) {
        var b = li.querySelector(':scope > .favi');
        var w = li.querySelector('.w'), g = li.querySelector('.g');
        if (!w || !g) return;
        var word = w.firstChild.textContent;
        if (!b) {
          b = el('button', 'favi'); b.type = 'button';
          b.addEventListener('click', function () {
            var a = items(), i = find(a, pg, word);
            if (i > -1) a.splice(i, 1); else a.push({ p: pg, id: word, w: word, g: g.textContent, r: range });
            if (!saveItems(a)) { alert(ERR); return; }
            decorate(); paint();
          });
          li.appendChild(b);
          var m = /[#&]w=([^&]*)/.exec(location.hash);
          if (!jumped && m && decodeURIComponent(m[1]) === word) { jumped = true; li.scrollIntoView({ block: 'center' }); }
        }
        var on = find(items(), pg, word) > -1;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? '★ 已收藏' : '☆ 考前再看';
      });
      paint();
    }
    new MutationObserver(decorate).observe(body, { childList: true });
    addEventListener('hashchange', function () { jumped = false; });
    decorate();
    addEventListener('pageshow', decorate);
  }

  if (exam || /-school$/.test(hand || '') || (list && /[?&]s=1/.test(location.search))) {
    try { localStorage.setItem(SKEY, '1'); } catch (e) {}
  }

  if (me.hasAttribute('data-quiz')) quizPage();
  else if (me.hasAttribute('data-words')) wordsPage();
  else if (exam) examPage();
  else if (hand) handPage();
  else if (lp) listPage();
  else if (id) {
    var h1 = document.querySelector('h1');
    var after = h1.nextElementSibling && h1.nextElementSibling.classList.contains('sub') ? h1.nextElementSibling : h1;
    after.parentNode.insertBefore(box(true), after.nextSibling);
    var end = document.querySelector('nav.pn') || document.querySelector('footer');
    if (end) end.parentNode.insertBefore(box(true), end);
  } else if (!list) {
    var first = document.querySelector('.go');
    if (first) first.parentNode.insertBefore(box(false), first.nextSibling);
  }

  function row(href, title, sub, store, has, toggle) {
    var item = el('div', 'item'), link = el('a'), btn = el('button', '', '移除');
    link.href = href; link.appendChild(el('b', '', title)); link.appendChild(el('span', '', sub));
    btn.type = 'button';
    btn.addEventListener('click', function () {
      if (!toggle()) return;
      var gone = !has();
      item.classList.toggle('gone', gone);
      btn.textContent = gone ? '復原' : '移除';
      count();
    });
    var col = el('div', 'col'); col.appendChild(link); item.appendChild(col); item.appendChild(btn); list.appendChild(item);
    return col;
  }
  function count() {
    var n = total();
    document.getElementById('count').textContent =
      n ? '已收藏 ' + n + ' 項。按「移除」後，離開本頁前都可以復原。' : '目前沒有收藏。';
  }
  function render() {
    var a = read(), it = items();
    list.textContent = '';
    var mine = PAGES.filter(function (p) { return a.indexOf(p[0]) > -1; });
    var n = mine.length + it.length;
    document.getElementById('count').textContent =
      n ? '已收藏 ' + n + ' 項。按「移除」後，離開本頁前都可以復原。' : '還沒有收藏。從下面任何一頁開始，按「☆ 考前再看」，就會出現在這裡。';
    var keys = Object.keys(LISTS).concat(Object.keys(QUIZ));
    it.forEach(function (x) { if (keys.indexOf(x.p) < 0) keys.push(x.p); });
    keys.forEach(function (pg) {
      var g = it.filter(function (x) { return x.p === pg; });
      if (pg.indexOf('class/') === 0) g.sort(function (x, y) { return x.id.replace(/\D/g, '') - y.id.replace(/\D/g, ''); });
      if (!g.length) return;
      // 題目：年度由新到舊，同年依題號
      if (QUIZ[pg]) g.sort(function (x, y) { return (parseInt(y.w, 10) || 0) - (parseInt(x.w, 10) || 0) || x.id.localeCompare(y.id, undefined, { numeric: true }); });
      list.appendChild(el('h3', '', (LISTS[pg] || (QUIZ[pg] && QUIZ[pg].name) || handName(pg) || examName(pg)) + '（' + g.length + '）'));
      g.forEach(function (x) {
        var saved = x;
        var href = ROOT + pg + '.html#' + encodeURIComponent(x.id), sub = x.g;
        if (QUIZ[pg]) href = ROOT + QUIZ[pg].dir + 'index.html#q-' + encodeURIComponent(x.id);
        if (pg === 'textbook-list' && x.r) sub += '（' + x.r + '）';
        if (/^(core-vocab-|zishi-)/.test(pg)) {
          href = ROOT + pg + '.html#u' + x.r + '&w=' + encodeURIComponent(x.w.toLowerCase());
          sub += (pg.indexOf('zishi') === 0 ? '（單元 ' : '（Unit ') + x.r + '）';
        }
        if (examNo(pg)) {
          href = ROOT + 'class/index.html#e=' + examNo(pg) + '&v=list&r=' + encodeURIComponent(x.r || '') + '&w=' + encodeURIComponent(x.w);
          if (x.r) sub += '（' + String(x.r.split('|')[1] || x.r).replace('★', '') + '）';
        }
        var made = row(href, x.w, sub, null,
          function () { return find(items(), pg, x.id) > -1; },
          function () { var now = items(), i = find(now, pg, x.id); if (i > -1) now.splice(i, 1); else now.push(saved); return saveItems(now); });
        if (pg === 'gsat-vocab' && sub.indexOf('@@') > -1) {
          [].forEach.call(made.querySelectorAll('*'), function (node) {
            if (node.children.length || node.textContent !== sub) return;
            node.textContent = '';
            sub.split(/@@(.+?)@@/).forEach(function (part, i) { node.appendChild(i % 2 ? el('u', '', part) : document.createTextNode(part)); });
          });
        }
        if (QUIZ[pg]) {
          made.firstChild.appendChild(el('em', '', '再做一次 →'));
          if (x.a) {
            var det = el('details'); det.appendChild(el('summary', '', '看答案'));
            det.appendChild(el('p', 'ans', '答案：' + x.a)); if (x.n) det.appendChild(el('p', '', x.n));
            made.appendChild(det);
          }
        }
      });
    });
    if (mine.length) list.appendChild(el('h3', '', '文法單元與用法頁（' + mine.length + '）'));
    mine.forEach(function (p) {
      row(ROOT + p[0] + '.html', p[1], p[2], null,
        function () { return read().indexOf(p[0]) > -1; },
        function () { var now = read(), i = now.indexOf(p[0]); if (i > -1) now.splice(i, 1); else now.push(p[0]); return write(now); });
    });
  }
  if (list) render(); else paint();
  addEventListener('pageshow', function () { if (list) render(); else paint(); });
})();
