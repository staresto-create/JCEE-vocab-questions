/* class/ 與 class/handout/ 各頁的頁首導覽列（2026-12-02）
   為什麼要有：從手機主畫面開啟時沒有瀏覽器的上一頁鍵，學生走進深處就回不來。
   做法：照網址判斷這一頁的「上一層」是哪一頁，固定放在最上面；不靠瀏覽紀錄，所以從任何連結進來都有用。
   校內版（檔名有 -school，或在 class/ 底下）回到段考單字練習首頁；校外版回到題庫首頁。列印時不印。 */
(function () {
  'use strict';
  if (document.body && document.body.hasAttribute('data-no-nav')) return;
  if (document.querySelector('.cnav')) return;
  var path = location.pathname;
  var base = path.replace(/\/class\/.*$/, '/');
  if (base === path) return;
  var CLASS = base + 'class/', HAND = CLASS + 'handout/';
  var file = path.split('/').pop() || 'index.html';
  var inHand = path.indexOf('/class/handout/') >= 0;
  var links = [];
  function add(href, text) { links.push([href, text]); }
  var m;
  if (!inHand) {
    if (file === 'index.html' || file === '') return;
    add(CLASS, '← 段考單字練習首頁');
  } else if (file === 'index.html' || file === '') {
    add(base, '← 題庫首頁');
  } else if (file === 'outside.html') {
    add(base, '← 題庫首頁');
  } else if (file === 'school.html') {
    add(CLASS, '← 段考單字練習首頁');
  } else if (file === 'notes-school.html') {
    add(HAND + 'school.html', '← 講義總覽');
    add(CLASS, '段考單字練習首頁');
  } else if ((m = /^b(\d)(-school)?\.html$/.exec(file))) {
    add(HAND + (m[2] ? 'school.html' : 'outside.html'), '← 講義總覽');
    add(m[2] ? CLASS : base, m[2] ? '段考單字練習首頁' : '題庫首頁');
  } else if ((m = /^(?:b(\d)-)?l\d+(-school)?\.html$/.exec(file))) {
    var vol = m[1] || '3', sch = m[2] || '';
    add(HAND + 'b' + vol + sch + '.html', '← 第 ' + vol + ' 冊');
    add(HAND + (sch ? 'school.html' : 'outside.html'), '講義總覽');
    add(sch ? CLASS : base, sch ? '段考單字練習首頁' : '題庫首頁');
  } else {
    return;
  }
  var st = document.createElement('style');
  st.textContent =
    '.cnav{display:flex;flex-wrap:wrap;gap:0 1.2rem;align-items:center;margin:0 0 .4rem;padding:0 16px;font-size:.9rem;line-height:1.4;font-family:inherit}' +
    '.cnav a{display:inline-flex;align-items:center;min-height:44px;color:inherit;text-decoration:underline;text-underline-offset:3px}' +
    '.cnav a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '@media print{.cnav{display:none!important}}';
  document.head.appendChild(st);
  var bar = document.createElement('nav');
  bar.className = 'cnav';
  bar.setAttribute('aria-label', '頁面導覽');
  links.forEach(function (l) {
    var a = document.createElement('a');
    a.href = l[0]; a.textContent = l[1];
    bar.appendChild(a);
  });
  var host = document.body;
  host.insertBefore(bar, host.firstChild);
  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (!bar.isConnected) host.insertBefore(bar, host.firstChild);
    }).observe(host, { childList: true });
  }
})();
