/* 全站共用的「聽發音」喇叭。
 * 用法：頁面 <head> 內先載入本檔，再用 SPK.html(單字) 取得按鈕的 HTML 字串，
 * 或用 SPK.el(單字) 取得按鈕元素；回傳空字串／null 代表這個字不放喇叭。
 * 發音先播錄好的音檔（audio/ 資料夾，清單是 audio/manifest.json）；清單裡沒有的字，
 * 或音檔播不出來，才用瀏覽器內建語音。
 * 有自己播放程式的頁面：用 <script src=".../speaker.js" data-core="1"> 載入，
 * 只取播放功能 SPKA（has／ready／play／say／stop），不產生按鈕和樣式。
 * 不放喇叭的字集中寫在下面的 NOSPK，只改這一個檔案，全站同步。
 */
(function () {
  'use strict';

  var SC = document.currentScript;

  /* ---- 播放核心 ---- */
  if (!window.SPKA) window.SPKA = (function () {
    var base = 'https://staresto-create.github.io/JCEE-vocab-questions/audio/';
    try { if (SC && SC.src) base = new URL('audio/', SC.src).href; } catch (err) {}
    var MAN = null, waiting = [], au = null, token = 0, done = null, timer = 0, bad = {};
    var ss = window.speechSynthesis, rawCancel = ss && ss.cancel;

    function find(t) {
      if (!MAN) return null;
      var k = String(t == null ? '' : t).replace(/[\u2018\u2019]/g, "'").trim().toLowerCase();
      var f = Object.prototype.hasOwnProperty.call(MAN, k) ? MAN[k] : null;
      return f && !bad[f] ? f : null;   // 播不出來過的檔案，下次直接用手機語音
    }
    function finish() { var d = done; done = null; if (d) d(); }
    function stop() {
      token++;
      clearTimeout(timer);
      if (au) { au.onended = au.onerror = au.onplaying = null; try { au.pause(); } catch (err) {} }
      finish();
    }
    /* 各頁原本用 speechSynthesis.cancel() 停止朗讀，讓它一併停掉音檔 */
    if (ss) { try { ss.cancel = function () { stop(); return rawCancel.call(ss); }; } catch (err) {} }

    /* texts 可以是一段文字或多句。全部都有音檔才播並回傳 true。
     * opt.onend：播完或被停止；opt.onfail：音檔播不出來（呼叫端改用手機語音）。 */
    function play(texts, opt) {
      opt = opt || {};
      var files = [].concat(texts).map(find);
      if (!files.length || files.indexOf(null) >= 0 || !window.Audio) return false;
      stop();
      if (ss) { try { rawCancel.call(ss); } catch (err) {} }
      var mine = ++token, i = 0;
      au = au || new Audio();   // 同一個播放器重複用，iPhone 才能一句接一句
      done = opt.onend || null;
      function fail(e) {
        if (mine !== token || (e && e.name === 'AbortError')) return;
        token++;
        clearTimeout(timer);
        if (i > 0) bad[files[i - 1]] = 1;
        au.onended = au.onerror = au.onplaying = null;
        try { au.pause(); } catch (err) {}
        var d = done; done = null;
        if (window.console) console.info('[spk] 音檔播放失敗：' + au.src);
        if (opt.onfail) opt.onfail(); else if (d) d();
      }
      function next() {
        if (mine !== token) return;
        if (i >= files.length) { clearTimeout(timer); finish(); return; }
        au.src = base + files[i++];
        clearTimeout(timer);
        timer = setTimeout(fail, 5000);   // 網路卡住時不會有 error 事件
        au.onplaying = function () { clearTimeout(timer); };
        var p = au.play();
        if (p && p.catch) p.catch(fail);
      }
      au.onended = next;
      au.onerror = function () { fail(); };
      next();
      return true;
    }

    /* 給沒有自己處理手機語音的頁面：播音檔，沒有音檔才唸 */
    function say(text, opt) {
      opt = opt || {};
      function tts() {
        if (!ss || !window.SpeechSynthesisUtterance) { if (opt.onend) opt.onend(); return; }
        try {
          ss.cancel();
          var u = new SpeechSynthesisUtterance(text);
          var vs = ss.getVoices().filter(function (v) { return /^en/i.test(v.lang) && !/multilingual/i.test(v.name); });
          var v = vs.filter(function (x) { return /^en[-_]US/i.test(x.lang); })[0] || vs[0];
          if (v) u.voice = v;
          u.lang = v ? v.lang : 'en-US'; u.rate = opt.rate || .85;
          if (opt.onend) u.onend = u.onerror = opt.onend;
          ss.speak(u);
        } catch (err) {}
      }
      if (!play(text, { onend: opt.onend, onfail: tts })) {
        if (MAN && window.console) console.info('[spk] 沒有音檔：' + text);
        stop(); tts();
      }
    }

    if (window.fetch && window.Audio) {
      fetch(base + 'manifest.json')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j) return;
          MAN = j;
          waiting.splice(0).forEach(function (f) { try { f(); } catch (err) {} });
        })
        .catch(function () {});
    }
    window.addEventListener('pagehide', stop);

    return {
      has: function (t) { return !!find(t); },
      ready: function (f) { if (MAN) f(); else waiting.push(f); },
      play: play, say: say, stop: stop
    };
  })();
  if (SC && SC.getAttribute('data-core')) return;
  var A = window.SPKA;

  /* 不放喇叭的字：瀏覽器語音只唸單字本身，無法指定詞性或意思，
   * 這些字會因詞性或意思不同而唸法不同，放了可能唸成學生不要的那個。 */
  var NOSPK = [
    /* 名詞與動詞（或形容詞）唸法不同 */
    "abuse", "addict", "address", "advocate", "affiliate", "appropriate", "associate", "attribute",
    "combine", "complement", "complex", "compliment", "conduct", "conflict", "console", "content",
    "contest", "contract", "contrast", "converse", "convict", "decrease", "defect", "delegate",
    "desert", "digest", "document", "elaborate", "excuse", "experiment", "exploit",
    "export", "extract", "impact", "implement", "import", "incline", "increase", "insult", "object",
    "outright", "overflow", "overlap", "perfect", "present", "produce", "progress",
    "project", "protest", "rebel", "record", "refund", "refuse", "reject", "resume",
    "subject", "supplement", "survey", "suspect", "torment", "transfer", "transplant", "transport",
    "ally",
    /* 同拼法、因詞性或意思而有不同唸法（2026-10-18 逐字對照 Merriam-Webster 查證，兩輪獨立複核）。
     * 放喇叭的條件：所有詞性共用同一組唸法，或每個唸法對每個詞性都收，
     * 或另一個唸法只是標 also／especially 的少見變體；其餘一律排除，寧可少放。 */
    "abstract", "accent", "alternate", "approximate", "arithmetic", "bass", "blessed", "bow",
    "buffet", "close", "combat", "compact", "compound", "concert", "construct", "contrary",
    "convert", "coordinate", "deliberate", "discard", "dove", "entrance", "escort", "estimate",
    "frequent", "graduate", "house", "insert", "intimate", "invite", "lead", "learned", "live",
    "lower", "minute", "moderate", "ornament", "permit", "read", "row", "sake",
    "segment", "separate", "sow", "tear", "underline", "update", "upset", "use", "used",
    "wind", "wound"
  ];

  var NO = {};
  NOSPK.forEach(function (w) { NO[w] = 1; });

  /* 唸法會因詞性或意思而不同的字：每一種唸法各放一個喇叭，按鈕上直接寫出短語
   * （例如 a contest／to contest）。全站只有這一份資料，每一頁的 SPK.html、SPK.el 都會用到。
   * 欄位：lab 詞性或意思、say 按鈕上顯示的短語、tts 語音引擎實際朗讀的拼法（和 say 相同就省略）。
   * 音標寫在 kk_data.json。
   * HET_SPK 設 false 時只顯示短語與音標，不放喇叭（例如試聽發現某裝置唸錯時）。 */
  var HET_SPK = true;
  var HET = {};
  /*HET-BEGIN*/
  HET["abstract"] = [{lab:"名詞",say:"an abstract"},{lab:"形容詞、動詞",say:"to abstract"}];
  HET["abuse"] = [{lab:"動詞",say:"to abuse"},{lab:"名詞",say:"drug abuse"}];
  HET["accent"] = [{lab:"名詞",say:"an accent"},{lab:"動詞",say:"to accent"}];
  HET["addict"] = [{lab:"名詞",say:"an addict"},{lab:"動詞",say:"to addict"}];
  HET["address"] = [{lab:"動詞",say:"to address"},{lab:"名詞",say:"an address"}];
  HET["advocate"] = [{lab:"動詞",say:"to advocate"},{lab:"名詞",say:"an advocate"}];
  HET["affiliate"] = [{lab:"動詞",say:"to affiliate"},{lab:"名詞",say:"an affiliate"}];
  HET["ally"] = [{lab:"名詞",say:"an ally"},{lab:"動詞",say:"to ally"}];
  HET["alternate"] = [{lab:"形容詞、名詞",say:"an alternate route"},{lab:"動詞",say:"to alternate"}];
  HET["animate"] = [{lab:"形容詞",say:"animate beings",tts:"an-uh-mit beings"},{lab:"動詞",say:"to animate a cartoon"}];
  HET["appropriate"] = [{lab:"形容詞",say:"very appropriate"},{lab:"動詞",say:"to appropriate"}];
  HET["approximate"] = [{lab:"形容詞",say:"very approximate"},{lab:"動詞",say:"to approximate"}];
  HET["arithmetic"] = [{lab:"名詞",say:"basic arithmetic"},{lab:"形容詞",say:"an arithmetic mean"}];
  HET["associate"] = [{lab:"動詞",say:"to associate"},{lab:"名詞",say:"an associate"}];
  HET["attribute"] = [{lab:"動詞",say:"to attribute"},{lab:"名詞",say:"an attribute"}];
  HET["bass"] = [{lab:"低音",say:"a bass guitar"},{lab:"鱸魚",say:"a bass fish"}];
  HET["blessed"] = [{lab:"形容詞",say:"a blessed day"},{lab:"bless 的過去式、過去分詞",say:"she was blessed"}];
  HET["bow"] = [{lab:"鞠躬",say:"to bow"},{lab:"弓、蝴蝶結",say:"a bow tie"}];
  HET["buffet"] = [{lab:"打擊",say:"to buffet"},{lab:"自助餐",say:"a lunch buffet"}];
  HET["close"] = [{lab:"動詞",say:"to close"},{lab:"形容詞",say:"very close"}];
  HET["combat"] = [{lab:"名詞",say:"in combat"},{lab:"動詞",say:"to combat"}];
  HET["combine"] = [{lab:"名詞",say:"a combine"},{lab:"動詞",say:"to combine"}];
  HET["compact"] = [{lab:"形容詞",say:"very compact"},{lab:"名詞",say:"a compact"}];
  HET["complement"] = [{lab:"名詞",say:"a complement"},{lab:"動詞",say:"to complement"}];
  HET["complex"] = [{lab:"形容詞",say:"very complex"},{lab:"名詞",say:"a sports complex"}];
  HET["compliment"] = [{lab:"名詞",say:"a compliment"},{lab:"動詞",say:"to compliment"}];
  HET["compound"] = [{lab:"名詞",say:"a compound"},{lab:"動詞",say:"to compound"}];
  HET["concert"] = [{lab:"名詞",say:"a concert"},{lab:"動詞",say:"to concert"}];
  HET["conduct"] = [{lab:"動詞",say:"to conduct"},{lab:"名詞",say:"good conduct"}];
  HET["conflict"] = [{lab:"名詞",say:"a conflict"},{lab:"動詞",say:"to conflict"}];
  HET["console"] = [{lab:"名詞",say:"a console"},{lab:"動詞",say:"to console"}];
  HET["construct"] = [{lab:"動詞",say:"to construct"},{lab:"名詞",say:"a construct"}];
  HET["content"] = [{lab:"名詞",say:"the content"},{lab:"形容詞",say:"feel content",tts:"feel kun-tent"}];
  HET["contest"] = [{lab:"名詞",say:"a contest"},{lab:"動詞",say:"to contest"}];
  HET["contract"] = [{lab:"名詞",say:"a contract"},{lab:"動詞",say:"to contract"}];
  HET["contrary"] = [{lab:"形容詞、名詞",say:"on the contrary"},{lab:"形容詞（倔強）",say:"a contrary child"}];
  HET["contrast"] = [{lab:"名詞",say:"a contrast"},{lab:"動詞",say:"to contrast"}];
  HET["converse"] = [{lab:"動詞",say:"to converse"},{lab:"名詞、形容詞",say:"the converse"}];
  HET["convert"] = [{lab:"動詞",say:"to convert"},{lab:"名詞",say:"a convert"}];
  HET["convict"] = [{lab:"動詞",say:"to convict"},{lab:"名詞",say:"a convict"}];
  HET["coordinate"] = [{lab:"名詞",say:"a coordinate"},{lab:"動詞",say:"to coordinate"}];
  HET["decrease"] = [{lab:"動詞",say:"to decrease",tts:"to dih-krees"},{lab:"名詞",say:"a decrease"}];
  HET["defect"] = [{lab:"名詞",say:"a defect"},{lab:"動詞",say:"to defect"}];
  HET["delegate"] = [{lab:"名詞",say:"a delegate"},{lab:"動詞",say:"to delegate"}];
  HET["deliberate"] = [{lab:"形容詞",say:"very deliberate"},{lab:"動詞",say:"to deliberate"}];
  HET["desert"] = [{lab:"動詞",say:"to desert",tts:"to de-zert"},{lab:"名詞",say:"the desert"}];
  HET["digest"] = [{lab:"動詞",say:"to digest",tts:"to dye jest"},{lab:"名詞",say:"a digest"}];
  HET["discard"] = [{lab:"名詞",say:"a discard"},{lab:"動詞",say:"to discard"}];
  HET["document"] = [{lab:"名詞",say:"a document"},{lab:"動詞",say:"to document"}];
  HET["dove"] = [{lab:"鴿子",say:"a dove"},{lab:"dive 的過去式",say:"he dove in"}];
  HET["duplicate"] = [{lab:"名詞、形容詞",say:"a duplicate"},{lab:"動詞",say:"to duplicate"}];
  HET["elaborate"] = [{lab:"形容詞",say:"an elaborate plan"},{lab:"動詞",say:"to elaborate"}];
  HET["entrance"] = [{lab:"名詞",say:"an entrance"},{lab:"動詞",say:"to entrance"}];
  HET["escort"] = [{lab:"名詞",say:"an escort"},{lab:"動詞",say:"to escort"}];
  HET["estimate"] = [{lab:"動詞",say:"to estimate"},{lab:"名詞",say:"an estimate"}];
  HET["excuse"] = [{lab:"動詞",say:"to excuse"},{lab:"名詞",say:"a good excuse",tts:"a good ekskyoos"}];
  HET["experiment"] = [{lab:"名詞",say:"an experiment"},{lab:"動詞",say:"to experiment"}];
  HET["exploit"] = [{lab:"動詞",say:"to exploit"},{lab:"名詞",say:"an exploit"}];
  HET["export"] = [{lab:"名詞",say:"an export"},{lab:"動詞",say:"to export",tts:"to ik-sport"}];
  HET["extract"] = [{lab:"動詞",say:"to extract"},{lab:"名詞",say:"an extract"}];
  HET["frequent"] = [{lab:"形容詞",say:"very frequent"},{lab:"動詞",say:"to frequent"}];
  HET["graduate"] = [{lab:"名詞",say:"a graduate"},{lab:"動詞",say:"to graduate"}];
  HET["house"] = [{lab:"名詞",say:"a house"},{lab:"動詞",say:"to house"}];
  HET["impact"] = [{lab:"名詞",say:"an impact"},{lab:"動詞",say:"to impact",tts:"to ihm-pact"}];
  HET["implement"] = [{lab:"動詞",say:"to implement"},{lab:"名詞",say:"an implement"}];
  HET["import"] = [{lab:"名詞",say:"an import"},{lab:"動詞",say:"to import"}];
  HET["incline"] = [{lab:"動詞",say:"to incline"},{lab:"名詞",say:"an incline"}];
  HET["increase"] = [{lab:"名詞",say:"an increase"},{lab:"動詞",say:"to increase",tts:"to ihn-krees"}];
  HET["insert"] = [{lab:"動詞",say:"to insert"},{lab:"名詞",say:"an insert"}];
  HET["insult"] = [{lab:"動詞",say:"to insult"},{lab:"名詞",say:"an insult"}];
  HET["intimate"] = [{lab:"形容詞",say:"very intimate"},{lab:"動詞",say:"to intimate"}];
  HET["invite"] = [{lab:"名詞",say:"an invite"},{lab:"動詞",say:"to invite"}];
  HET["lead"] = [{lab:"帶領",say:"to lead"},{lab:"鉛",say:"a lead pipe",tts:"a led pipe"}];
  HET["learned"] = [{lab:"有學問的",say:"a learned professor"},{lab:"learn 的過去式、過去分詞",say:"I learned"}];
  HET["live"] = [{lab:"動詞",say:"to live"},{lab:"形容詞",say:"a live show"}];
  HET["lower"] = [{lab:"動詞",say:"to lower"}];
  HET["minute"] = [{lab:"名詞",say:"one minute"},{lab:"形容詞",say:"a minute detail",tts:"a my-nyoot detail"}];
  HET["moderate"] = [{lab:"形容詞",say:"very moderate"},{lab:"動詞",say:"to moderate"}];
  HET["object"] = [{lab:"名詞",say:"a strange object"},{lab:"動詞",say:"to object"}];
  HET["ornament"] = [{lab:"名詞",say:"an ornament"},{lab:"動詞",say:"to ornament"}];
  HET["outright"] = [{lab:"副詞",say:"to win outright"},{lab:"形容詞",say:"an outright lie"}];
  HET["overflow"] = [{lab:"動詞",say:"to overflow"},{lab:"名詞",say:"an overflow"}];
  HET["overlap"] = [{lab:"動詞",say:"to overlap"},{lab:"名詞",say:"an overlap"}];
  HET["presents"] = [{lab:"名詞",say:"birthday presents"},{lab:"動詞",say:"she presents"}];
  HET["aged"] = [{lab:"年老的",say:"the aged"},{lab:"…歲的",say:"a child aged five"}];
  HET["aggregate"] = [{lab:"名詞、形容詞",say:"the aggregate"},{lab:"動詞",say:"to aggregate"}];
  HET["articulate"] = [{lab:"動詞",say:"to articulate"},{lab:"形容詞",say:"an articulate speaker"}];
  HET["conserve"] = [{lab:"名詞",say:"a fruit conserve",tts:"a fruit kon-surv"},{lab:"動詞",say:"to conserve"}];
  HET["correlate"] = [{lab:"名詞",say:"a correlate",tts:"a corra-lit"},{lab:"動詞",say:"to correlate"}];
  HET["costume"] = [{lab:"名詞",say:"a costume"},{lab:"動詞",say:"to costume"}];
  HET["degenerate"] = [{lab:"形容詞、名詞",say:"a degenerate"},{lab:"動詞",say:"to degenerate"}];
  HET["diffuse"] = [{lab:"動詞",say:"to diffuse"},{lab:"形容詞",say:"diffuse light"}];
  HET["essay"] = [{lab:"名詞",say:"an essay"},{lab:"動詞",say:"to essay",tts:"to eh-SAY"}];
  HET["excerpt"] = [{lab:"名詞",say:"an excerpt"},{lab:"動詞",say:"to excerpt"}];
  HET["farewell"] = [{lab:"名詞、動詞",say:"a fond farewell"},{lab:"形容詞",say:"a farewell party"}];
  HET["initiate"] = [{lab:"名詞、形容詞",say:"an initiate"},{lab:"動詞",say:"to initiate"}];
  HET["intercept"] = [{lab:"名詞",say:"an intercept"},{lab:"動詞",say:"to intercept"}];
  HET["intrigue"] = [{lab:"名詞",say:"an intrigue"},{lab:"動詞",say:"to intrigue"}];
  HET["misuse"] = [{lab:"動詞",say:"to misuse"},{lab:"名詞",say:"the misuse"}];
  HET["mouth"] = [{lab:"名詞",say:"a mouth"},{lab:"動詞",say:"to mouth the words"}];
  HET["orient"] = [{lab:"名詞",say:"the Orient"},{lab:"動詞",say:"to orient"}];
  HET["overestimate"] = [{lab:"名詞",say:"an overestimate"},{lab:"動詞",say:"to overestimate"}];
  HET["overlook"] = [{lab:"名詞",say:"a scenic overlook"},{lab:"動詞",say:"to overlook"}];
  HET["overpass"] = [{lab:"名詞",say:"an overpass"},{lab:"動詞",say:"to overpass"}];
  HET["overrun"] = [{lab:"動詞",say:"to overrun"},{lab:"名詞",say:"a cost overrun"}];
  HET["oversupply"] = [{lab:"名詞",say:"an oversupply"},{lab:"動詞",say:"to oversupply"}];
  HET["overuse"] = [{lab:"名詞",say:"the overuse"},{lab:"動詞",say:"to overuse"}];
  HET["postulate"] = [{lab:"動詞",say:"to postulate"},{lab:"名詞",say:"a postulate"}];
  HET["precipitate"] = [{lab:"動詞",say:"to precipitate"},{lab:"形容詞",say:"a precipitate decision"}];
  HET["refill"] = [{lab:"動詞",say:"to refill"},{lab:"名詞",say:"a refill"}];
  HET["regiment"] = [{lab:"名詞",say:"a regiment"},{lab:"動詞",say:"to regiment"}];
  HET["replay"] = [{lab:"動詞",say:"to replay"},{lab:"名詞",say:"a replay"}];
  HET["reset"] = [{lab:"名詞",say:"a reset"},{lab:"動詞",say:"to reset"}];
  HET["rethink"] = [{lab:"名詞",say:"a rethink"},{lab:"動詞",say:"to rethink"}];
  HET["reuse"] = [{lab:"名詞",say:"the reuse"},{lab:"動詞",say:"to reuse"}];
  HET["rewrite"] = [{lab:"名詞",say:"a rewrite"},{lab:"動詞",say:"to rewrite"}];
  HET["subordinate"] = [{lab:"名詞、形容詞",say:"a subordinate"},{lab:"動詞",say:"to subordinate"}];
  HET["syndicate"] = [{lab:"名詞",say:"a syndicate"},{lab:"動詞",say:"to syndicate"}];
  HET["transform"] = [{lab:"名詞",say:"a transform"},{lab:"動詞",say:"to transform"}];
  HET["underestimate"] = [{lab:"名詞",say:"an underestimate"},{lab:"動詞",say:"to underestimate"}];
  HET["upstairs"] = [{lab:"副詞",say:"to go upstairs"},{lab:"形容詞",say:"an upstairs window"},{lab:"名詞",say:"the upstairs"}];
  HET["warehouse"] = [{lab:"名詞",say:"a warehouse"},{lab:"動詞",say:"to warehouse"}];
  HET["accents"] = [{lab:"名詞",say:"the accents"},{lab:"動詞",say:"he accents"}];
  HET["associates"] = [{lab:"動詞",say:"she associates"},{lab:"名詞",say:"business associates"}];
  HET["compliments"] = [{lab:"名詞",say:"nice compliments"},{lab:"動詞",say:"he compliments"}];
  HET["conflicts"] = [{lab:"名詞",say:"two conflicts"},{lab:"動詞",say:"it conflicts"}];
  HET["contests"] = [{lab:"名詞",say:"two contests"},{lab:"動詞",say:"he contests"}];
  HET["contracts"] = [{lab:"名詞",say:"two contracts"},{lab:"動詞",say:"it contracts"}];
  HET["converts"] = [{lab:"動詞",say:"she converts"},{lab:"名詞",say:"new converts"}];
  HET["documents"] = [{lab:"名詞",say:"the documents"},{lab:"動詞",say:"she documents"}];
  HET["increases"] = [{lab:"名詞",say:"price increases"},{lab:"動詞",say:"it increases"}];
  HET["lives"] = [{lab:"名詞複數，life",say:"many lives"},{lab:"動詞，live",say:"he lives"}];
  HET["objects"] = [{lab:"名詞",say:"strange objects"},{lab:"動詞",say:"she objects"}];
  HET["overlooks"] = [{lab:"名詞",say:"scenic overlooks"},{lab:"動詞",say:"he overlooks"}];
  HET["protests"] = [{lab:"名詞",say:"street protests"},{lab:"動詞",say:"he protests"}];
  HET["rebels"] = [{lab:"動詞",say:"he rebels"},{lab:"名詞",say:"the rebels"}];
  HET["rejects"] = [{lab:"名詞",say:"the rejects"},{lab:"動詞",say:"she rejects"}];
  HET["subjects"] = [{lab:"名詞",say:"school subjects"},{lab:"動詞",say:"it subjects"}];
  HET["transfers"] = [{lab:"動詞",say:"she transfers"},{lab:"名詞",say:"two transfers"}];
  HET["transforms"] = [{lab:"名詞",say:"the transforms"},{lab:"動詞",say:"it transforms"}];
  HET["perfect"] = [{lab:"形容詞",say:"a perfect day"},{lab:"動詞",say:"to perfect"}];
  HET["permit"] = [{lab:"名詞",say:"a permit"},{lab:"動詞",say:"to permit"}];
  HET["present"] = [{lab:"形容詞、名詞",say:"a birthday present"},{lab:"動詞",say:"to present"}];
  HET["produce"] = [{lab:"動詞",say:"to produce"},{lab:"名詞",say:"fresh produce",tts:"fresh proh-doos"}];
  HET["progress"] = [{lab:"名詞",say:"some progress"},{lab:"動詞",say:"to progress"}];
  HET["project"] = [{lab:"名詞",say:"a project"},{lab:"動詞",say:"to project"}];
  HET["protest"] = [{lab:"名詞",say:"a protest"},{lab:"動詞",say:"to protest",tts:"to pruh-test"}];
  HET["read"] = [{lab:"現在式",say:"to read"},{lab:"過去式",say:"read it yesterday",tts:"red it yesterday"}];
  HET["rebel"] = [{lab:"動詞",say:"to rebel"},{lab:"名詞",say:"a rebel"}];
  HET["record"] = [{lab:"名詞",say:"a world record",tts:"a world reck-erd"},{lab:"動詞",say:"to record"}];
  HET["refund"] = [{lab:"名詞",say:"a refund"},{lab:"動詞",say:"to refund"}];
  HET["refuse"] = [{lab:"名詞",say:"household refuse",tts:"household ref-yoos"},{lab:"動詞",say:"to refuse"}];
  HET["reject"] = [{lab:"動詞",say:"to reject"},{lab:"名詞",say:"a reject"}];
  HET["resume"] = [{lab:"動詞",say:"to resume"},{lab:"名詞",say:"a resume",tts:"a rez-uh-may"}];
  HET["row"] = [{lab:"一排或划船",say:"to row a boat"},{lab:"爭吵",say:"a family row",tts:"a family rau"}];
  HET["sake"] = [{lab:"名詞",say:"for the sake of"}];
  HET["segment"] = [{lab:"名詞",say:"a segment"},{lab:"動詞",say:"to segment"}];
  HET["separate"] = [{lab:"形容詞",say:"two separate rooms"},{lab:"動詞",say:"to separate",tts:"to sep-uh-rate"}];
  HET["sewer"] = [{lab:"下水道",say:"a sewer pipe",tts:"a soo-er pipe"},{lab:"縫紉的人",say:"a skilled sewer",tts:"a skilled so-er"}];
  HET["sow"] = [{lab:"名詞",say:"a sow",tts:"a sau"},{lab:"動詞",say:"to sow seeds"}];
  HET["subject"] = [{lab:"名詞、形容詞",say:"a subject"},{lab:"動詞",say:"to subject"}];
  HET["supplement"] = [{lab:"名詞",say:"a supplement"},{lab:"動詞",say:"to supplement"}];
  HET["survey"] = [{lab:"動詞",say:"to survey"},{lab:"名詞",say:"a survey"}];
  HET["suspect"] = [{lab:"動詞",say:"to suspect",tts:"to suh-spect"},{lab:"名詞、形容詞",say:"a suspect"}];
  HET["tear"] = [{lab:"名詞",say:"tears in her eyes"},{lab:"動詞",say:"to tear paper",tts:"to tare paper"}];
  HET["torment"] = [{lab:"名詞",say:"a torment"},{lab:"動詞",say:"to torment"}];
  HET["transfer"] = [{lab:"動詞",say:"to transfer"},{lab:"名詞",say:"a transfer"}];
  HET["transplant"] = [{lab:"動詞",say:"to transplant"},{lab:"名詞",say:"a transplant"}];
  HET["transport"] = [{lab:"動詞",say:"to transport"},{lab:"名詞",say:"public transport"}];
  HET["underline"] = [{lab:"動詞",say:"to underline"}];
  HET["update"] = [{lab:"名詞",say:"an update"},{lab:"動詞",say:"to update"}];
  HET["upset"] = [{lab:"名詞",say:"an upset"},{lab:"動詞、形容詞",say:"to upset"}];
  HET["use"] = [{lab:"名詞",say:"the use of"},{lab:"動詞",say:"to use"}];
  HET["used"] = [{lab:"一般",say:"a used car"},{lab:"used to",say:"I used to"}];
  HET["wind"] = [{lab:"名詞",say:"the wind"},{lab:"動詞",say:"to wind a clock"}];
  HET["wound"] = [{lab:"傷口",say:"a wound"},{lab:"wind 的過去式",say:"he wound it"}];
  /*HET-END*/
  function normw(word) { return String(word == null ? '' : word).trim().toLowerCase(); }
  function het(word) { var k = normw(word); return Object.prototype.hasOwnProperty.call(HET, k) ? HET[k].slice() : null; }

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
      var say = esc(x.say), tts = esc(x.tts || x.say);
      return '<button class="spk spkv" type="button" data-w="' + tts + '" aria-label="聽 ' + say + ' 的發音" title="聽發音">' +
        SVG + '<span class="spkt">' + say + '</span></button>';
    }).join('') + '</span>';
  }

  function html(word, withHet) {
    if (Object.prototype.hasOwnProperty.call(HET, normw(word))) return hetHtml(word);
    if (!ok(word)) return '';
    var w = esc(String(word).trim());
    return '<button class="spk" type="button" data-w="' + w + '" aria-label="聽 ' + w + ' 的發音" title="聽發音">' + SVG + '</button>';
  }

  /* 只要某個詞性的喇叭（同義字、名詞清單這類依詞性排的頁面用）。pos 寫 'n.'、'v.'、'adj.'、'adv.'；
   * 標示是意思而不是詞性的字，在下面對照；挑不出來就全部保留。 */
  var POSZH = { 'n.': '名詞', 'v.': '動詞', 'adj.': '形容詞', 'adv.': '副詞' };
  var SENSE = { '有學問的': '形容詞', 'learn 的過去式、過去分詞': '動詞', '一般': '形容詞', 'used to': '動詞',
    '低音': '名詞、形容詞', '鱸魚': '名詞', '鴿子': '名詞', 'dive 的過去式': '動詞', '傷口': '名詞、動詞', 'wind 的過去式': '動詞',
    '打擊': '名詞、動詞', '自助餐': '名詞', '現在式': '動詞', '過去式': '動詞', 'bless 的過去式、過去分詞': '動詞',
    '帶領': '動詞', '鉛': '名詞', '鞠躬': '動詞', '弓、蝴蝶結': '名詞', '一排或划船': '名詞、動詞', '爭吵': '名詞',
    '下水道': '名詞', '年老的': '形容詞', '…歲的': '形容詞', '無效': '形容詞', '病弱者': '名詞', '割草': '動詞', '乾草堆': '名詞', '縫紉的人': '名詞' };
  function byPos(word, pos) {
    var v = het(word), all = html(word);
    var want = String(pos).split('/').map(function (x) { return POSZH[x]; }).filter(Boolean);
    if (!v || !want.length || !all) return all;
    var box = document.createElement('span'); box.innerHTML = all;
    var bs = [].slice.call(box.querySelectorAll('.spkv'));
    var keep = bs.filter(function (b, i) { var l = v[i].lab, z = SENSE[l] || l; return want.some(function (x) { return z.indexOf(x) >= 0; }); });
    if (!keep.length || keep.length === bs.length) return all;
    bs.forEach(function (b) { if (keep.indexOf(b) < 0) b.parentNode.removeChild(b); });
    return box.innerHTML;
  }

  function el(word) {
    var set = hetHtml(word);
    if (set) { var t = document.createElement('span'); t.innerHTML = set; return t.firstChild; }
    if (!ok(word)) return null;
    var b = document.createElement('button');
    b.className = 'spk'; b.type = 'button';
    b.setAttribute('data-w', String(word).trim());
    b.setAttribute('aria-label', '聽 ' + word + ' 的發音');
    b.title = '聽發音';
    b.innerHTML = SVG;
    return b;
  }

  function helpDark(r) {
    return r + ' body .spk-help{background:#2F2C28;border-color:#4B473B;color:#EDE8DE}' +
      r + ' body .spk-help>details>summary:focus-visible{outline-color:#E4B6B0}';
  }

  /* 樣式：顏色沿用各頁自己的色票變數，沒有就用備用色 */
  var css = '.spk{display:none;font:inherit;vertical-align:middle;align-self:center;margin-left:.45rem;padding:.12rem .38rem;line-height:1;' +
    'background:var(--paper-card,#fff);color:var(--crimson,#AE3626);border:1px solid var(--rule,#d9d0bf);border-radius:3px;cursor:pointer}' +
    '.tts .spk{display:inline-flex;align-items:center;justify-content:center}' +
    '.spk:hover,.spk.playing{border-color:var(--crimson,#AE3626);background:var(--crimson,#AE3626);color:var(--paper-card,#fff)}' +
    '.spk svg{width:1em;height:1em;display:block;fill:currentColor;margin:0;flex:none}' +
    '.spkset{display:none;flex-wrap:wrap;gap:.3rem .4rem;margin:.2rem 0 0 .45rem;vertical-align:middle;max-width:100%;text-indent:0;white-space:normal}' +
    '.tts .spkset{display:inline-flex}' +
    '.spkv{display:none;margin-left:0;font-size:.82rem;max-width:100%;min-height:36px}' +
    '@media print{.spk,.spkset{display:none !important}}' +
    '.tts .spkv{display:inline-flex;align-items:center;gap:.35rem}' +
    '.spkv .spkt{line-height:1.2;font-family:system-ui,-apple-system,"Noto Sans TC","Segoe UI",sans-serif;font-weight:500}' +
    '.spk-help{display:none;margin:.7rem 0;padding:.6rem .85rem;border:1px solid #DCD3BB;border-radius:8px;background:#FFFDF7;color:#221F1A;font-size:.92rem;line-height:1.7}' +
    'body.spk-ready:not(.tts) .spk-help{display:block}' +
    '.spk-help summary{cursor:pointer;font-weight:600}' +
    'html body .spk-help>details>summary{display:flex;align-items:center;justify-content:space-between;gap:.6rem;min-height:48px;margin:0;padding:0!important;list-style:none;color:inherit!important}' +
    'html body .spk-help>details>summary::-webkit-details-marker{display:none}' +
    'html body .spk-help>details>summary::before{content:none}' +
    'html body .spk-help>details>summary::after{content:"＋ 展開";position:static!important;transform:none!important;display:block!important;flex:none;margin:0!important;padding:2px 10px!important;border:1px solid currentColor!important;border-radius:999px!important;color:inherit!important;background:transparent!important;opacity:.85;font:400 12.5px/1.5 "Noto Sans TC",system-ui,sans-serif!important;white-space:nowrap}' +
    'html body .spk-help>details[open]>summary::after{content:"－ 收合"}' +
    'html body .spk-help li{border:0;padding:0;background:none}' +
    'html body .spk-help>details>summary:focus-visible{outline:3px solid #AE3626;outline-offset:2px;border-radius:6px}' +
    '@media screen and (prefers-color-scheme:dark){' + helpDark('html:root:not([data-theme=light])') + '}' +
    '@media screen{' + helpDark('html:root[data-theme=dark]') + '}' +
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
      showState();
    } catch (err) {}
  }
  /* 有音檔清單或有英文語音就顯示喇叭；沒有英文語音的裝置，只顯示有音檔的喇叭 */
  var haveMan = false, watching = null;
  function showState() {
    if (!document.body) return;
    document.body.classList.toggle('tts', !!(voice || haveMan));
    if (haveMan) { filterBtns(); watch(); }
    if (voice && watching) { watching.disconnect(); watching = null; }
  }
  function filterBtns() {
    var bs = document.querySelectorAll('.spk[data-w]');
    for (var i = 0; i < bs.length; i++) {
      var hide = !voice && !A.has(bs[i].getAttribute('data-a') || bs[i].getAttribute('data-w'));
      if (hide) { bs[i].style.display = 'none'; bs[i].setAttribute('data-noau', ''); }
      else if (bs[i].hasAttribute('data-noau')) { bs[i].style.display = ''; bs[i].removeAttribute('data-noau'); }
    }
  }
  function watch() {
    if (watching || voice || !window.MutationObserver) return;
    watching = new MutationObserver(filterBtns);
    watching.observe(document.body, { childList: true, subtree: true });
  }
  A.ready(function () {
    haveMan = true;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showState);
    else showState();
  });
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

  function unmark() { if (playing) playing.classList.remove('playing'); playing = null; }
  function tts(b) {
    unmark();
    if (!voice) return;
    try {
      var ss = window.speechSynthesis; ss.cancel();
      var u = new SpeechSynthesisUtterance(b.getAttribute('data-w'));
      u.voice = voice; u.lang = voice.lang || 'en-US'; u.rate = .85;
      playing = b; b.classList.add('playing');
      u.onend = u.onerror = function () { b.classList.remove('playing'); };
      ss.speak(u);
      muteHint();
    } catch (err) {}
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.spk');
    if (!b) return;
    var w = b.getAttribute('data-w');
    var a = b.getAttribute('data-a') || w;   // 一字兩唸：音檔只唸單字
    if (w === null || (!voice && !A.has(a))) return;
    ev.stopPropagation();
    A.stop(); unmark();
    var ok = A.play(a, {
      onend: function () { b.classList.remove('playing'); },
      onfail: function () { tts(b); }
    });
    if (ok) { playing = b; b.classList.add('playing'); }
    else {
      if (haveMan && window.console) console.info('[spk] 沒有音檔：' + w);
      tts(b);
    }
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

  window.SPK = { byPos: byPos, ok: ok, html: html, el: el, attach: attach, het: het, nospk: NOSPK.slice() };
})();
