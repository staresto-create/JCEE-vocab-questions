/* 我的單字本（全站共用）。學生在做詞彙題答完後、在查單字頁按「＋單字本」，單字就存在這台裝置的這個瀏覽器，
 * 不用登入、不上傳。讀不到或寫不進去（無痕視窗、瀏覽器擋掉儲存）時，單字本只在這一次開啟的頁面有效，
 * 並且直接告訴學生，不假裝存好。
 *
 * 儲存格式：鍵 mywordsV1 → {"v":1,"w":[{"w":"tolerate","t":加入時間(毫秒),"q":"V0123"},…]}
 *   w 是單字（和選項、記憶卡的寫法完全相同），t 是加入時間，q 是從哪一題加進來的（可以是空字串）。
 *
 * 用法：
 *   <script src="mywords.js"></script>          （路徑依頁面所在資料夾調整，放在 head 或 body 都可以）
 *   MW.btn('tolerate', 'V0123')                 回傳「＋單字本」按鈕的 HTML，按一下加入，再按一下取消
 *   MW.setBtn(['a','b'], 'V0123', '一起加入')   一個按鈕加入（或取消）好幾個字
 *   MW.list() / MW.has(w) / MW.add(w, q) / MW.remove(w) / MW.count()
 *   頁面上的按鈕不必自己綁事件，本檔用事件委派處理；單字本改變時會送出 document 的 mw:change 事件。
 */
(function () {
  'use strict';
  if (window.MW) return;

  var KEY = 'mywordsV1', NOTE = 'mywordsNoteV1', MAX = 3000;
  var cs = document.currentScript;
  var BASE = (function () { var u = cs && cs.src ? cs.src : ''; return u ? u.slice(0, u.lastIndexOf('/') + 1) : ''; })();
  var mem = null;        // 瀏覽器擋住儲存時，這一次開啟期間仍以這裡為準
  var blocked = false;

  function okWord(w) { return typeof w === 'string' && w.length > 0 && w.length <= 60 && /^[A-Za-z][A-Za-z' .\-\/]*$/.test(w); }
  function okQid(s) { return typeof s === 'string' && /^[A-Za-z0-9_.-]{0,40}$/.test(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function load() {
    if (mem) return mem;
    try {
      var raw = window.localStorage.getItem(KEY);
      var o = raw ? JSON.parse(raw) : null;
      if (o && o.v === 1 && Array.isArray(o.w)) {
        var seen = {};
        o.w = o.w.filter(function (x) {
          if (!x || !okWord(x.w)) return false;
          var k = x.w.toLowerCase();
          if (Object.prototype.hasOwnProperty.call(seen, k)) return false;
          seen[k] = 1; return true;
        });
        return o;
      }
    } catch (e) { /* 讀不到就當作空的 */ }
    return { v: 1, w: [] };
  }
  function store(o) {
    try { window.localStorage.setItem(KEY, JSON.stringify(o)); blocked = false; mem = null; return true; }
    catch (e) { blocked = true; mem = o; return false; }
  }

  function list() { return load().w.slice(); }
  function count() { return load().w.length; }
  function same(a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }  // Occasionally 與 occasionally 算同一個
  function has(w) { return load().w.some(function (x) { return same(x.w, w); }); }

  function changed() {
    refresh();
    try { document.dispatchEvent(new CustomEvent('mw:change')); } catch (e) { /* 舊瀏覽器略過 */ }
  }
  var pendingFull = false;
  function addMany(ws, q) {
    var o = load(), n = 0, now = Date.now(), full = false;
    ws.forEach(function (w) {
      if (!okWord(w) || o.w.some(function (x) { return same(x.w, w); })) return;
      if (o.w.length >= MAX) { full = true; return; }
      o.w.push({ w: w, t: now + n, q: okQid(q || '') ? (q || '') : '' });
      n++;
    });
    if (n) { store(o); changed(); }
    if (full) pendingFull = true;
    return n;
  }
  function add(w, q) { return addMany([w], q) === 1; }
  function removeMany(ws) {
    var hit = function (x) { return ws.some(function (w) { return same(x.w, w); }); };
    var o = load(), keep = o.w.filter(function (x) { return !hit(x); });
    var removed = o.w.filter(hit);
    if (removed.length) { o.w = keep; store(o); changed(); }
    return removed;
  }
  function remove(w) { return removeMany([w]).length === 1; }

  /* ---------- 按鈕 ---------- */
  function btn(w, q, label) {
    var on = has(w);
    return '<button type="button" class="mwBtn' + (on ? ' on' : '') + '" data-mw="' + esc(w) + '" data-mwq="' + esc(q || '') + '"' +
      ' aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(on ? '把 ' + w + ' 從單字本移除' : '把 ' + w + ' 加入單字本') + '">' +
      (on ? '已加入 ✓' : (label || '＋單字本')) + '</button>';
  }
  /* opts（可省略）：done 是全部加入後按鈕上的字，allmsg 是全部都已加入時再按一次的提示，沒有選項可按時用 */
  function setBtn(ws, q, label, opts) {
    var on = ws.length > 0 && ws.every(has);
    opts = opts || {};
    var done = opts.done || '已加入 ✓';
    return '<button type="button" class="mwBtn' + (on ? ' on' : '') + '" data-mwset="' + esc(ws.join('|')) + '" data-mwq="' + esc(q || '') + '"' +
      ' data-mwlabel="' + esc(label || '＋單字本') + '" data-mwdone="' + esc(done) + '"' + (opts.allmsg ? ' data-mwallmsg="' + esc(opts.allmsg) + '"' : '') +
      ' aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? esc(done) : esc(label || '＋單字本')) + '</button>';
  }
  function refresh() {
    var bs = document.querySelectorAll('.mwBtn');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i], w = b.getAttribute('data-mw'), set = b.getAttribute('data-mwset');
      var on = w ? has(w) : (set ? set.split('|').every(has) : false);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (w) {
        b.textContent = on ? '已加入 ✓' : '＋單字本';
        b.setAttribute('aria-label', on ? '把 ' + w + ' 從單字本移除' : '把 ' + w + ' 加入單字本');
      } else if (set) {
        b.textContent = on ? (b.getAttribute('data-mwdone') || '已加入 ✓') : (b.getAttribute('data-mwlabel') || '＋單字本');
      }
    }
  }

  /* ---------- 提示（不用跳出視窗，不擋住解析） ---------- */
  var toastEl = null, toastTimer = 0;
  function toast(html, ms) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'mwToast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = html;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); lastRemoved = null; }, ms || 3200);
  }
  function seenNote() { try { return !!localStorage.getItem(NOTE); } catch (e) { return false; } }
  function markNote() { try { localStorage.setItem(NOTE, '1'); } catch (e) { /* 略過 */ } }

  var lastRemoved = null;
  function afterAdd(ws, n, had) {
    var fullMsg = '單字本已經滿 ' + MAX + ' 個單字，請先移除一些，才能再加入。';
    var wasFull = pendingFull; pendingFull = false;
    if (!n) { if (wasFull) toast(fullMsg, 4500); return; }
    var name = ws.length === 1 ? '「' + esc(ws[0]) + '」' : ' ' + n + ' 個單字';
    var h = '已加入' + name + (had ? '（另外 ' + had + ' 個本來就在單字本裡）' : '') + '，單字本共 ' + count() + ' 個單字　<a href="' + BASE + 'mywords.html" target="_blank" rel="noopener">看我的單字本</a>';
    var ms = 2800;
    if (blocked) {
      h = '這個瀏覽器不讓網頁儲存資料，單字本只在這一頁有效，關掉就會消失。如果你開的是無痕視窗，改用一般視窗開啟，單字本就能保存。';
      ms = 7000;
    } else if (!seenNote()) {
      h += '<br><small>單字本只存在這台裝置的這個瀏覽器，換手機或清除瀏覽資料之後就會不見；換之前，<a href="' + BASE + 'backup.html">可以先備份</a>。</small>';
      markNote(); ms = 6500;
    }
    if (wasFull) { h += '<br>' + fullMsg; ms = Math.max(ms, 4500); }
    toast(h, ms);
  }
  function afterRemove(removed) {
    if (!removed.length) return;
    if (lastRemoved && toastEl && toastEl.classList.contains('show')) {
      removed.forEach(function (x) { if (!lastRemoved.some(function (y) { return same(y.w, x.w); })) lastRemoved.push(x); });
    } else lastRemoved = removed;
    removed = lastRemoved;
    var name = removed.length === 1 ? '「' + esc(removed[0].w) + '」' : removed.length + ' 個單字';
    toast('已從單字本移除' + (removed.length === 1 ? '' : ' ') + name + '　<button type="button" class="mwUndo">復原</button>', 4500);
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var u = t.closest('.mwUndo');
    if (u && lastRemoved) {
      var o = load(), back = [];
      lastRemoved.forEach(function (x) {
        if (o.w.length < MAX && !o.w.some(function (y) { return same(y.w, x.w); })) { o.w.push(x); back.push(x.w); }
      });
      o.w.sort(function (a, b) { return a.t - b.t; });
      store(o); lastRemoved = null; changed();
      if (!back.length) { toast('單字本已經滿 ' + MAX + ' 個單字，沒辦法復原。', 3200); return; }
      /* 焦點回到剛復原的那一個單字，頁面才不會跳回最上面 */
      var f = null, rms = document.querySelectorAll('#list .mwRm');
      for (var i = 0; i < rms.length && !f; i++) if (same(rms[i].getAttribute('data-rm'), back[0])) f = rms[i];
      if (!f) { var bs = document.querySelectorAll('.mwBtn[data-mw]'); for (var j = 0; j < bs.length && !f; j++) if (same(bs[j].getAttribute('data-mw'), back[0])) f = bs[j]; }
      if (f && f.focus) f.focus();
      toast('已復原', 1800);
      return;
    }
    var b = t.closest('.mwBtn');
    if (!b) return;
    ev.preventDefault();
    var w = b.getAttribute('data-mw'), set = b.getAttribute('data-mwset'), q = b.getAttribute('data-mwq') || '';
    if (w) {
      if (has(w)) afterRemove(removeMany([w]));
      else afterAdd([w], addMany([w], q));
    } else if (set) {
      var ws = set.split('|');
      /* 兩個都已加入時不再取消，免得連之前單獨加入的字一起移除；要取消請按各選項旁的按鈕 */
      if (ws.every(has)) toast(esc(b.getAttribute('data-mwallmsg') || '這些單字都已經在單字本裡了。要移除，請按選項旁邊的「已加入 ✓」。'), 3200);
      else { var had = ws.filter(has).length; afterAdd(ws, addMany(ws, q), had); }
    }
  });

  /* ---------- 樣式 ---------- */
  var CSS =
    '.mwBtn{--mw-line:#AE3626;--mw-fill:#AE3626;font:inherit;font-size:13px;font-weight:700;line-height:1.2;min-height:40px;min-width:76px;padding:0 12px;' +
    'border:1.5px solid var(--mw-line);border-radius:6px;background:transparent;color:var(--mw-line);cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent}' +
    '.mwBtn.on{background:var(--mw-fill);border-color:var(--mw-fill);color:#fff}' +
    '.mwBtn:active{transform:translateY(1px)}' +
    '.mwBtn:focus-visible,.mwToast a:focus-visible,.mwUndo:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '@media (prefers-color-scheme:dark){.mwBtn{--mw-line:#EE9A8A;--mw-fill:#C0503F}}' +
    '.mwToast{position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:calc(88px + env(safe-area-inset-bottom,0px));transform:translateY(12px);max-width:min(92vw,28rem);z-index:2147483000;' +
    'background:#221F1A;color:#fff;border-radius:8px;padding:10px 14px;font:14px/1.6 "PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;' +
    'box-shadow:0 6px 24px rgba(0,0,0,.35);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .18s,transform .18s,visibility .18s}' +
    '.mwToast.show{opacity:1;visibility:visible;transform:translateY(0)}.mwToast.show a,.mwToast.show button{pointer-events:auto}' +
    '.mwToast a{color:#FFD9A0;font-weight:700}.mwToast small{font-size:12.5px;opacity:.92}.mwToast small a{padding:10px 4px;margin:-10px 0}' +
    '.mwToast a{display:inline-block;padding:10px 4px}.mwUndo{min-height:40px;font:inherit;font-weight:700;color:#FFD9A0;background:transparent;border:1px solid #FFD9A0;border-radius:5px;padding:2px 10px;margin-left:.3rem;cursor:pointer}' +
    '@media (prefers-color-scheme:dark){.mwToast{background:#F2EEE6;color:#221F1A}.mwToast a,.mwUndo{color:#8A2418;border-color:#8A2418}}' +
    '@media print{.mwBtn,.mwToast{display:none!important}}' +
    '@media (prefers-reduced-motion:reduce){.mwToast{transition:none}}';
  var st = document.createElement('style');
  st.setAttribute('data-mw', '1');
  st.textContent = CSS;
  (document.head || document.documentElement).appendChild(st);

  /* 別的分頁改了單字本，或按「上一頁」回到快取的畫面時，按鈕和數字都要跟著更新 */
  window.addEventListener('storage', function (e) { if (e.key === KEY) { mem = null; changed(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { mem = null; changed(); } });

  /* 找不到時，試著把變化形還原成原形（offered → offer、studies → study）；hasKey(k) 回答記憶卡有沒有這個字 */
  var OWN = {}; ["alarming","athletics","attempted","basics","challenged","challenging","concerning","consuming","contented","costing","distinguished","dwelling","economics","edged","established","experienced","forwards","freezing","frustrating","justified","lighting","meaning","moving","offering","overwhelming","packed","packing","privileged","proceeding","proceeds","provided","qualified","rating","recording","remaining","retired","serving","setting","settled","striking","suffering","traveling","used","working"].forEach(function (x) { OWN[x] = 1; });
  function lemma(w, hasKey) {
    var l = String(w).toLowerCase(), c = [], m;
    if (hasKey(l)) return l;
    if (Object.prototype.hasOwnProperty.call(OWN, l)) return null;  /* 詞彙表本身就有這個字（meaning、setting…），不當成變化形 */
    if ((m = /^(.+)ies$/.exec(l)) || (m = /^(.+)ied$/.exec(l))) c.push(m[1] + 'y');
    if ((m = /^(.+?)(es|s|ed|ing)$/.exec(l))) {
      c.push(m[1]);
      if (m[2] === 'ing' || m[2] === 'ed') c.push(m[1] + 'e');
      if ((m[2] === 'ing' || m[2] === 'ed') && /(.)\1$/.test(m[1])) c.push(m[1].slice(0, -1));
    }
    if (/s$/.test(l)) c.push(l.slice(0, -1));
    for (var i = 0; i < c.length; i++) if (c[i].length > 2 && hasKey(c[i])) return c[i];
    return null;
  }

  window.MW = { lemma: lemma, list: list, count: count, has: has, add: add, remove: remove, btn: btn, setBtn: setBtn, refresh: refresh, toast: toast,
    removeWithUndo: function (ws) { afterRemove(removeMany(ws)); },
    base: BASE, isBlocked: function () { return blocked; } };
})();
