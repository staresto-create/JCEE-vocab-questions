/* 全站共用的「聽發音」喇叭。
 * 用法：頁面 <head> 內先載入本檔，再用 SPK.html(單字) 取得按鈕的 HTML 字串，
 * 或用 SPK.el(單字) 取得按鈕元素；回傳空字串／null 代表這個字不放喇叭。
 * 發音由瀏覽器內建語音負責；裝置沒有英文語音時，喇叭整個隱藏。
 * 不放喇叭的字集中寫在下面的 NOSPK，只改這一個檔案，全站同步。
 */
(function () {
  'use strict';

  /* 不放喇叭的字：瀏覽器語音只唸單字本身，無法指定詞性或意思，
   * 這些字會因詞性或意思不同而唸法不同，放了可能唸成學生不要的那個。 */
  var NOSPK = [
    /* 名詞與動詞（或形容詞）唸法不同 */
    "abuse", "addict", "address", "advocate", "affiliate", "appropriate", "associate", "attribute",
    "combine", "complement", "complex", "compliment", "conduct", "conflict", "console", "content",
    "contest", "contract", "contrast", "converse", "convict", "decrease", "defect", "delegate",
    "desert", "digest", "discount", "document", "elaborate", "excuse", "experiment", "exploit",
    "export", "extract", "impact", "implement", "import", "incline", "increase", "insult", "object",
    "outright", "overflow", "overlap", "perfect", "precedent", "present", "produce", "progress",
    "project", "protest", "rebel", "record", "refund", "refuse", "reject", "research", "resume",
    "subject", "supplement", "survey", "suspect", "torment", "transfer", "transplant", "transport",
    "ally",
    /* 同拼法、因詞性或意思而有不同唸法（2026-10-18 逐字對照 Merriam-Webster 查證，兩輪獨立複核）。
     * 放喇叭的條件：所有詞性共用同一組唸法，或每個唸法對每個詞性都收，
     * 或另一個唸法只是標 also／especially 的少見變體；其餘一律排除，寧可少放。 */
    "abstract", "accent", "alternate", "approximate", "arithmetic", "bass", "blessed", "bow",
    "buffet", "close", "combat", "compact", "compound", "concert", "construct", "contrary",
    "convert", "coordinate", "deliberate", "discard", "dove", "entrance", "escort", "estimate",
    "frequent", "graduate", "house", "insert", "intimate", "invite", "lead", "learned", "live",
    "lower", "minute", "moderate", "ornament", "permit", "polish", "read", "row", "sake",
    "segment", "separate", "sow", "tear", "underline", "update", "upgrade", "upset", "use", "used",
    "wind", "wound"
  ];

  var NO = {};
  NOSPK.forEach(function (w) { NO[w] = 1; });

  /* 唸法會因詞性或意思而不同的字：每一種唸法各放一個喇叭，按鈕上直接寫出要唸的短語
   * （例如 a contest／to contest），語音引擎會依前後文選唸法。
   * 只有頁面用 SPK.html(字, true) 才會出現；其他頁面照舊不放喇叭。
   * 資料由查證結果產生，欄位：lab 詞性、say 唸的短語、kk 該唸法的音標。
   * HET_SPK 設 false 時只顯示短語與音標，不放喇叭（例如試聽發現某裝置唸錯時）。 */
  var HET_SPK = true;
  var HET = {};
  /*HET-BEGIN*/
  HET["entrance"] = [{lab:"n.",say:"an entrance"},{lab:"v.",say:"to entrance"}];
  HET["frequent"] = [{lab:"adj.",say:"very frequent"},{lab:"v.",say:"to frequent"}];
  HET["contrary"] = [{lab:"adj./n.",say:"on the contrary"},{lab:"adj.（倔強）",say:"a contrary child"}];
  HET["accent"] = [{lab:"n.",say:"an accent"}];
  HET["affiliate"] = [{lab:"v.",say:"to affiliate"},{lab:"n.",say:"an affiliate"}];
  HET["ally"] = [{lab:"n.",say:"an ally"},{lab:"v.",say:"to ally"}];
  HET["appropriate"] = [{lab:"adj.",say:"very appropriate"},{lab:"v.",say:"to appropriate"}];
  HET["approximate"] = [{lab:"adj.",say:"very approximate"},{lab:"v.",say:"to approximate"}];
  HET["associate"] = [{lab:"v.",say:"to associate"},{lab:"n.",say:"an associate"}];
  HET["attribute"] = [{lab:"v.",say:"to attribute"},{lab:"n.",say:"an attribute"}];
  HET["supplement"] = [{lab:"n.",say:"a supplement"},{lab:"v.",say:"to supplement"}];
  HET["abstract"] = [{lab:"adj./n.",say:"abstract art"}];
  HET["addict"] = [{lab:"n.",say:"an addict"},{lab:"v.",say:"to addict"}];
  HET["compact"] = [{lab:"adj.",say:"very compact"},{lab:"n.",say:"a compact"}];
  HET["construct"] = [{lab:"v.",say:"to construct"},{lab:"n.",say:"a construct"}];
  HET["content"] = [{lab:"n.",say:"the content"},{lab:"adj.",say:"I am content"}];
  HET["contest"] = [{lab:"n.",say:"a contest"},{lab:"v.",say:"to contest"}];
  HET["contract"] = [{lab:"n.",say:"a contract"},{lab:"v.",say:"to contract"}];
  HET["contrast"] = [{lab:"n.",say:"a contrast"},{lab:"v.",say:"to contrast"}];
  HET["convert"] = [{lab:"v.",say:"to convert"},{lab:"n.",say:"a convert"}];
  HET["delegate"] = [{lab:"n.",say:"a delegate"},{lab:"v.",say:"to delegate"}];
  HET["deliberate"] = [{lab:"adj.",say:"very deliberate"},{lab:"v.",say:"to deliberate"}];
  HET["estimate"] = [{lab:"v.",say:"to estimate"},{lab:"n.",say:"an estimate"}];
  HET["extract"] = [{lab:"v.",say:"to extract"},{lab:"n.",say:"an extract"}];
  HET["insert"] = [{lab:"v.",say:"to insert"},{lab:"n.",say:"an insert"}];
  HET["intimate"] = [{lab:"adj.",say:"very intimate"},{lab:"v.",say:"to intimate"}];
  HET["moderate"] = [{lab:"adj.",say:"very moderate"},{lab:"v.",say:"to moderate"}];
  HET["object"] = [{lab:"n.",say:"an object"},{lab:"v.",say:"to object"}];
  HET["produce"] = [{lab:"v.",say:"to produce"},{lab:"n.",say:"fresh produce"}];
  HET["project"] = [{lab:"n.",say:"a project"},{lab:"v.",say:"to project"}];
  HET["rebel"] = [{lab:"v.",say:"to rebel"},{lab:"n.",say:"a rebel"}];
  HET["reject"] = [{lab:"v.",say:"to reject"},{lab:"n.",say:"a reject"}];
  HET["separate"] = [{lab:"adj.",say:"two separate"},{lab:"v.",say:"to separate"}];
  HET["subject"] = [{lab:"n./adj.",say:"a subject"},{lab:"v.",say:"to subject"}];
  HET["suspect"] = [{lab:"v.",say:"to suspect"},{lab:"n./adj.",say:"a suspect"}];
  HET["transfer"] = [{lab:"v.",say:"to transfer"},{lab:"n.",say:"a transfer"}];
  HET["document"] = [{lab:"n.",say:"a document"},{lab:"v.",say:"to document"}];
  /*HET-END*/
  function normw(word) { return String(word == null ? '' : word).trim().toLowerCase(); }
  function het(word) { var v = HET[normw(word)]; return v ? v.slice() : null; }

  var SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';

  /* 這個字能不能放喇叭：只收英文字母、空格、連字號、撇號；
   * 名單裡的字連同它的複數（-s、-es）、複合字的每一段也一併排除 */
  function ok(word) {
    var w = String(word == null ? '' : word).trim().toLowerCase();
    if (!w || w.length > 40 || !/^[a-z][a-z' -]*$/.test(w)) return false;
    if (NO[w]) return false;
    var parts = w.split(/[ -]/);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (NO[p]) return false;
      if (p.length > 2 && p.slice(-1) === 's' && NO[p.slice(0, -1)]) return false;
      if (p.length > 3 && p.slice(-2) === 'es' && NO[p.slice(0, -2)]) return false;
    }
    return true;
  }

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function hetHtml(word) {
    var hk = normw(word);
    var v = Object.prototype.hasOwnProperty.call(HET, hk) ? HET[hk] : null;  // constructor、toString 這類字不能取到物件內建的東西
    if (!v || !HET_SPK) return '';
    return '<span class="spkset">' + v.map(function (x) {
      var say = esc(x.say);
      return '<button class="spk spkv" type="button" data-w="' + say + '" aria-label="聽 ' + say + ' 的發音" title="聽發音">' +
        SVG + '<span class="spkt">' + say + '</span></button>';
    }).join('') + '</span>';
  }

  function html(word, withHet) {
    if (withHet && HET[normw(word)]) return hetHtml(word);
    if (!ok(word)) return '';
    var w = esc(String(word).trim());
    return '<button class="spk" type="button" data-w="' + w + '" aria-label="聽 ' + w + ' 的發音" title="聽發音">' + SVG + '</button>';
  }

  function el(word) {
    if (!ok(word)) return null;
    var b = document.createElement('button');
    b.className = 'spk'; b.type = 'button';
    b.setAttribute('data-w', String(word).trim());
    b.setAttribute('aria-label', '聽 ' + word + ' 的發音');
    b.title = '聽發音';
    b.innerHTML = SVG;
    return b;
  }

  /* 樣式：顏色沿用各頁自己的色票變數，沒有就用備用色 */
  var css = '.spk{display:none;font:inherit;vertical-align:middle;align-self:center;margin-left:.45rem;padding:.12rem .38rem;line-height:1;' +
    'background:var(--paper-card,#fff);color:var(--crimson,#AE3626);border:1px solid var(--rule,#d9d0bf);border-radius:3px;cursor:pointer}' +
    '.tts .spk{display:inline-flex;align-items:center;justify-content:center}' +
    '.spk:hover,.spk.playing{border-color:var(--crimson,#AE3626);background:var(--crimson,#AE3626);color:var(--paper-card,#fff)}' +
    '.spk svg{width:1em;height:1em;display:block;fill:currentColor;margin:0;flex:none}' +
    '.spkset{display:none;flex-wrap:wrap;gap:.3rem .4rem;margin:.2rem 0 0 .45rem;vertical-align:middle}' +
    '.tts .spkset{display:inline-flex}' +
    '.spkv{display:none;margin-left:0;font-size:.82rem;white-space:nowrap}' +
    '.tts .spkv{display:inline-flex;align-items:center;gap:.35rem}' +
    '.spkv .spkt{line-height:1.2;font-family:system-ui,-apple-system,"Noto Sans TC","Segoe UI",sans-serif;font-weight:500}' +
    '.spk-help{display:none;margin:.7rem 0;padding:.6rem .85rem;border:1px solid rgba(128,110,80,.35);border-radius:6px;background:rgba(128,110,80,.08);font-size:.92rem;line-height:1.7}' +
    'body.spk-ready:not(.tts) .spk-help{display:block}' +
    '.spk-help summary{cursor:pointer;font-weight:600}' +
    '.spk-help ul{margin:.5rem 0 .3rem;padding-left:1.3rem}' +
    '.spk-help p{margin:.3rem 0 0}' +
    '@media print{.spk-help{display:none !important}}' +
    '@media screen and (prefers-color-scheme:dark){.spk{background:transparent;color:#E4B6B0;border-color:#4F413A}' +
    '.spk:hover,.spk.playing{background:#AE3626;border-color:#AE3626;color:#FFFDF7}}';
  var st = document.createElement('style');
  st.setAttribute('data-spk', '1');
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  /* 挑英文語音：名稱不含 Multilingual 的 en-US 最優先，其次其他英文語音，
   * 多語語音（Multilingual）只在沒有別的選擇時才用。
   * 原因：多語語音會自己判斷文字屬於哪一國語言，participation、nation 這類
   * 英法拼法相同的字，可能被唸成法文。 */
  var voice = null, playing = null;
  function pickVoice() {
    try {
      var vs = window.speechSynthesis.getVoices() || [], best = null, bestScore = 0;
      for (var i = 0; i < vs.length; i++) {
        var l = (vs[i].lang || '').replace('_', '-');
        if (l.toLowerCase().indexOf('en') !== 0) continue;
        var multi = /multilingual/i.test(vs[i].name || '');
        var sc = (l === 'en-US' ? 2 : 1) + (multi ? 0 : 2);
        if (sc > bestScore) { best = vs[i]; bestScore = sc; }
      }
      voice = best;
      if (document.body) document.body.classList.toggle('tts', !!best);
    } catch (err) {}
  }
  function init() {
    if (!('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window)) return;
    pickVoice();
    try { window.speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (err) {}
    setTimeout(pickVoice, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* 沒有英文語音時的說明：頁面放 <div data-spk-help></div>，裝置沒有英文語音才會顯示（預設收合）。
   * 文字只寫在這裡，改一處全站同步。等 1.5 秒再判斷，避免語音還沒載入就先閃出說明。 */
  var HELP_HTML = '<details><summary>這台裝置沒有英文語音，所以沒有喇叭。怎麼安裝？</summary>' +
    '<ul>' +
    '<li><b>iPhone：</b>設定 → 輔助使用 → 朗讀內容 → 聲音，點「英文」，下載一個聲音。</li>' +
    '<li><b>Android：</b>設定 → 無障礙 → 文字轉語音輸出，點引擎旁邊的設定圖示，選「安裝語音資料」，下載英文。三星手機在 設定 → 一般管理 → 文字轉語音。</li>' +
    '<li><b>Windows：</b>設定 → 時間與語言 → 語音，在「管理語音」按「新增語音」，選英文（美國）。</li>' +
    '</ul>' +
    '<p>裝好後重新整理本頁，喇叭就會出現。各品牌和系統版本的選單名稱略有不同。</p>' +
    '</details>';
  function helpInit() {
    try {
      var hs = document.querySelectorAll('[data-spk-help]');
      for (var i = 0; i < hs.length; i++) {
        hs[i].className = (hs[i].className ? hs[i].className + ' ' : '') + 'spk-help';
        hs[i].innerHTML = HELP_HTML;
      }
      setTimeout(function () { if (document.body) document.body.classList.add('spk-ready'); }, 1500);
    } catch (err) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', helpInit);
  else helpInit();

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.spk');
    if (!b || !voice) return;
    ev.stopPropagation();
    try {
      var ss = window.speechSynthesis; ss.cancel();
      if (playing) playing.classList.remove('playing');
      var u = new SpeechSynthesisUtterance(b.getAttribute('data-w'));
      u.voice = voice; u.lang = voice.lang || 'en-US'; u.rate = .85;
      playing = b; b.classList.add('playing');
      u.onend = u.onerror = function () { b.classList.remove('playing'); };
      ss.speak(u);
      muteHint();
    } catch (err) {}
  });

  /* iPhone 的靜音開關打開時，瀏覽器的語音朗讀沒有聲音（喇叭按了也只是安靜）。
   * 網頁偵測不到開關狀態，所以只在 iPhone／iPad 上，每個頁面第一次按喇叭時，
   * 在畫面下方跳出一行提示，幾秒後自動消失；列印時不印。 */
  var hinted = false, hintTimer = 0;
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function muteHint() {
    if (hinted || !isIOS()) return;
    hinted = true;
    try {
      var h = document.createElement('div');
      h.setAttribute('role', 'status');
      h.setAttribute('data-spk-hint', '1');
      h.textContent = '聽不到聲音？請看螢幕左上角時間旁邊，如果有「鈴鐺加斜線」的圖示，就是靜音模式，請撥開手機側邊的靜音撥片（或在控制中心關掉靜音），再按一次喇叭。';
      h.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483001;box-sizing:border-box;max-width:min(92vw,26em);' +
        'padding:9px 14px;border-radius:8px;border:1px solid rgba(255,255,255,.4);background:#221F1A;color:#fff;' +
        'font:13px/1.6 "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.35)';
      var ps = document.createElement('style');
      ps.textContent = '@media print{[data-spk-hint]{display:none !important}}';
      h.appendChild(ps);
      document.body.appendChild(h);
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () { if (h.parentNode) h.parentNode.removeChild(h); }, 12000);
    } catch (err) {}
  }

  /* 靜態頁面用：對符合選擇器的每個元素，取開頭那段文字當單字，在它後面插入喇叭 */
  function attach(selector) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) {
      var t = nodes[i].firstChild;
      if (!t || t.nodeType !== 3 || nodes[i].querySelector('.spk')) continue;
      var b = el(t.nodeValue);
      if (b) nodes[i].insertBefore(b, t.nextSibling);
    }
  }

  window.SPK = { ok: ok, html: html, el: el, attach: attach, het: het, nospk: NOSPK.slice() };
})();
