/* 「加到手機主畫面」小提示：放在單字本、單字記憶卡這兩個學生最常回來的頁面最上方。
   點了會回首頁，並自動展開首頁的「加到主畫面」那張卡（網址帶 #hs-card）。
   不顯示的情況：已經從主畫面圖示開啟、學生按過「×」或點過連結、用電腦（滑鼠）瀏覽、列印。
   用法：頁面載入這支程式（defer）就好；要放在頁首導覽列（backbar.js）之後，所以 script 標籤寫在 backbar.js 後面。
   首頁路徑：寫完整網址，在任何資料夾都通。 */
(function () {
  'use strict';
  var KEY = 'hsHintV1';
  function rd() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function wr() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  try {
    if (window.navigator.standalone) return;
    if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return;
  } catch (e) {}
  if (rd() === '1') return;
  var host = document.querySelector('.wrap') || document.querySelector('main') || document.body;
  var HOME = 'https://staresto-create.github.io/JCEE-vocab-questions/';
  var closed = false;
  var st = document.createElement('style');
  st.textContent =
    '.hsHint{display:flex;align-items:center;gap:4px;margin:0 0 .6rem;padding:0 0 0 .8rem;border:1px solid rgba(176,141,60,.7);border-radius:10px;background:rgba(176,141,60,.12);font-size:.9rem;line-height:1.5;color:inherit}' +
    '.hsHint a{flex:1;display:flex;text-wrap:balance;align-items:center;min-height:44px;padding:4px 0;color:inherit;text-decoration:underline;text-underline-offset:3px}' +
    '.hsHint button{flex:none;width:44px;height:44px;border:0;background:none;color:inherit;font:inherit;font-size:1.2rem;cursor:pointer;border-radius:10px}' +
    '.hsHint a:focus-visible,.hsHint button:focus-visible{outline:2px solid currentColor;outline-offset:-2px}' +
    '@media (hover:hover) and (pointer:fine){.hsHint{display:none}}' +
    '@media print{.hsHint{display:none!important}}';
  document.head.appendChild(st);
  var box = document.createElement('div');
  box.className = 'hsHint';
  box.setAttribute('role', 'note');
  var a = document.createElement('a');
  a.href = HOME + '#hs-card';
  a.textContent = '常用這個題庫？加到手機主畫面，下次一點就能進站。';
  a.addEventListener('click', function () { closed = true; wr(); });
  var x = document.createElement('button');
  x.type = 'button';
  x.setAttribute('aria-label', '關閉這則提示');
  x.textContent = '×';
  x.addEventListener('click', function () {
    closed = true; wr();
    var f = document.querySelector('.pgnav a') || document.querySelector('h1');
    if (f) { if (!f.hasAttribute('tabindex') && f.tagName !== 'A') f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    box.remove();
  });
  box.appendChild(a);
  box.appendChild(x);
  function put() {
    var nav = host.querySelector('.pgnav');
    if (nav && nav.nextSibling) host.insertBefore(box, nav.nextSibling);
    else if (nav) host.appendChild(box);
    else host.insertBefore(box, host.firstChild);
  }
  put();
  if (window.MutationObserver) {
    new MutationObserver(function () { if (!box.isConnected && !closed && rd() !== '1') put(); }).observe(host, { childList: true });
  }
})();
