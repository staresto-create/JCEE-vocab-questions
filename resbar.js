/* 單字資源列：每個單字頁共用。
   用法：
   RES.mount(要插在它後面的元素, {cur:'roots'})  → 立刻畫出資源列（不等資料，版面不跳）
   RES.load()                                  → 頁面自己的字表畫好後再呼叫，才去抓單字輪、核單資料（不跟頁面搶頻寬）
   RES.fill(資源列, 本頁所有字)                  → 資料到了以後，在按鈕下面補上「幾字」
   RES.chips(word)                             → 回傳該字的小標籤列（資料還沒到時回傳 null）
   資料來源：單字輪讀 wordwheel_words.json（單字輪頁的字改了，要重新產生；讀不到時才退回解析 wordwheel.html 內嵌的 DATA）（wordwheel_data.json 是段考字源庫，跟單字輪頁面收的字不一樣，不能用）；
   核單讀 cards/corevocab_data.json；查單字頁（cards/word.html）大考詞彙表的字都查得到，不必另外抓資料。 */
(function(){
var S=document.currentScript, BASE=S?S.src.replace(/[^\/]*$/,''):'';
var PAGES=[['roots','字根家族表','roots/'],['tree','字根樹','roots/tree.html'],['aff','字首字尾表','affixes/'],['list','單字總表','wordlist.html'],['wheel','單字輪','wordwheel.html'],['core','核心字彙','core-vocab-3.html'],['lt','龍騰課本單字','textbook/longteng.html'],['sm','三民課本單字','textbook/sanmin.html'],['gept','單字分級查詢','wordlevel.html'],['toeic','多益單字','toeic.html'],['card','單字記憶卡','cards/']];
var CORE_PAGES={3:1,4:1,5:1,6:1}; /* 目前只有第 3 到 6 冊有 core-vocab-N.html */
var css=''+
'.vrbar{--rb-bg:#fff;--rb-line:#cdd6d6;--rb-cur:#F3E3DE;--rb-curline:#AE3626;--rb-off:rgba(128,128,128,.14);display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 6px;padding:0;list-style:none}'+
'.vrnav{display:block;margin:0;padding:0}.vrd{margin:12px 0 8px}.vrd>summary{display:flex;align-items:center;min-height:44px;padding:6px 12px;border:1px solid var(--rb-line,#cdd6d6);border-radius:6px;font-weight:700;font-size:15px;cursor:pointer;list-style:none}.vrd>summary::-webkit-details-marker{display:none}.vrd>summary::before{content:none!important}.vrd>summary::after{content:"＋ 展開";white-space:nowrap;border:1px solid currentColor;border-radius:999px;padding:1px 12px;margin-left:auto;font-weight:400;font-size:13px;opacity:.8}.vrd[open]>summary::after{content:"－ 收合"}html body .vrbar a[aria-current]{color:#8E2A1D!important}@media screen and (prefers-color-scheme:dark){html:root:not([data-theme=light]) body .vrbar a[aria-current]{color:#F6D5CF!important}}html body .vrd>summary{border-color:#DCD3BB}@media screen and (prefers-color-scheme:dark){html:root:not([data-theme=light]) body .vrd>summary{border-color:#514A37}}html body .vrd>summary::after{border-color:#AE3626!important;color:#AE3626!important;font-size:13px!important;font-weight:700!important;opacity:1!important}@media screen and (prefers-color-scheme:dark){html:root:not([data-theme=light]) body .vrd>summary::after{border-color:#E4B6B0!important;color:#E4B6B0!important}}.vrd>summary:focus-visible{outline:2px solid currentColor;outline-offset:2px}'+
'.vrbar li{margin:0;padding:0;border:0!important}'+
'.vrbar a{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:64px;min-height:48px;padding:6px 10px;border:1px solid var(--rb-line);border-radius:6px;background:var(--rb-bg);color:inherit;text-decoration:none;font-family:inherit;font-weight:700;font-size:15px;line-height:1.25}'+
'.vrbar a:hover{border-color:var(--rb-curline)}'+
'.vrbar a:focus-visible,.rchips a:focus-visible{outline:2px solid currentColor;outline-offset:2px}'+
'.vrbar a small{font-weight:400;font-size:12px;opacity:.8}'+
'.vrbar a[aria-current]{background:var(--rb-cur);box-shadow:inset 0 -3px 0 var(--rb-curline);font-weight:800}'+
'.reshint{font-size:13px;opacity:.85;margin:0 0 10px}'+
'.rchips{--rb-line:#7fa9a6;--rb-link:#AE3626;--rb-off:rgba(128,128,128,.14);display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;font-size:12.5px;line-height:1.4}'+
'.rchips a{min-height:44px;padding:2px 12px}.rchips span{min-height:28px;padding:2px 9px}.rchips a,.rchips span{display:inline-flex;align-items:center;border-radius:14px;text-decoration:none}'+
'.rchips a{border:1px solid var(--rb-line);color:var(--rb-link)}'+
'.rchips a:hover{background:rgba(31,111,106,.08)}'+
'.rchips .has{border:0;opacity:.85}'+
'.rchips .lab{min-height:28px;display:inline-flex;align-items:center;opacity:.8}'+
'@media screen and (prefers-color-scheme: dark){.vrbar{--rb-bg:#2D2A25;--rb-line:#4F5959;--rb-cur:#4A2A25;--rb-curline:#E4B6B0}.rchips{--rb-line:#6A5A45;--rb-link:#E4B6B0;--rb-off:rgba(255,255,255,.08)}.rchips .has{border-color:#5E6A6A}}'+
'@media print{.vrnav,.vrd,.vrbar,.reshint,.rchips{display:none!important}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function url(p){return BASE+p}
var D={wheel:null,core:null};
function key(w){return String(w).toLowerCase().replace(/\(.*/,'').trim()}
var ready=null;
function load(){
 if(ready)return ready;
 ready=Promise.all([
  fetch(url('wordwheel_words.json')).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(a){var o={};a.forEach(function(w){o[key(w)]=1});D.wheel=o}).catch(function(){return fetch(url('wordwheel.html')).then(function(r){return r.text()}).then(function(t){
   var m=/const DATA\s*=\s*(\[[\s\S]*?\]);\s*\n/.exec(t);if(!m)return;
   var o={};JSON.parse(m[1]).forEach(function(d){(d.items||[]).forEach(function(it){o[key(it.w)]=1})});D.wheel=o;
  })}).catch(function(){}),
  fetch(url('cards/corevocab_data.json')).then(function(r){return r.json()}).then(function(d){D.core=d.w||{}}).catch(function(){})
 ]);
 return ready}
function mount(after,o){
 o=o||{};var nav=document.createElement('nav');nav.className='vrnav';nav.setAttribute('aria-label','單字資源');var dt=document.createElement('details');dt.className='vrd';if(!(window.matchMedia&&matchMedia('(max-width:700px)').matches))dt.open=true;var sm=document.createElement('summary');sm.textContent='更多單字資源（共 11 頁）';dt.appendChild(sm);var ul=document.createElement('ul');ul.className='vrbar';dt.appendChild(ul);nav.appendChild(dt);
 PAGES.forEach(function(p){var li=document.createElement('li');var a=document.createElement('a');a.href=url(p[2]);a.dataset.k=p[0];
  var b=document.createElement('span');b.textContent=p[1];a.appendChild(b);
  if(p[0]===o.cur){var same=(a.pathname===location.pathname)||(a.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,''));a.setAttribute('aria-current',same?'page':'true')}
  li.appendChild(a);ul.appendChild(li)});
 var h=document.createElement('p');h.className='reshint';h.textContent='想多了解一個單字，可以到這些頁面接著查。'+(o.counts?'「單字輪」「核心字彙」按鈕下面的數字，是本頁有幾個字也收在那一頁。':'');
 dt.appendChild(h);after.insertAdjacentElement('afterend',nav);return ul}
function fill(bar,words){
 var ks={};(words||[]).forEach(function(w){ks[key(w)]=1});
 var src={wheel:D.wheel,core:D.core};
 [].forEach.call(bar.querySelectorAll('a[data-k]'),function(a){
  var o=src[a.dataset.k];if(!o||a.getAttribute('aria-current'))return;
  var n=0;for(var k in ks)if(o[k])n++;
  var s=a.querySelector('small')||a.appendChild(document.createElement('small'));s.textContent=n+' 字';
  var t='本頁有 '+n+' 個字也在「'+a.firstChild.textContent+'」'+(a.dataset.k==='core'?'（第 1 到 6 冊合計）':'');a.title=t;a.setAttribute('aria-label',a.firstChild.textContent+'，'+t);
 })}
var CACHE={};
function chips(w){
 if(!D.wheel&&!D.core)return null;
 var k=key(w);if(CACHE[k])return CACHE[k].cloneNode(true);
 var box=document.createElement('div');box.className='rchips';
 function add(t,href,cls,tip){var e=document.createElement(href?'a':'span');e.textContent=t;if(href)e.href=href;if(cls)e.className=cls;if(tip)e.title=tip;box.appendChild(e)}
 var lab=document.createElement('span');lab.className='lab';lab.textContent='這個單字也在：';box.appendChild(lab);
 if(D.wheel&&D.wheel[k])add('單字輪',url('wordwheel.html#w='+encodeURIComponent(k)),'','到單字輪看 '+k);
 if(D.core){var co=D.core[k];
  if(co&&co.length){var m=/L(\d)U(\d+)/.exec(co[0]),lab2='核心字彙 '+(m?'B'+m[1]+'U'+m[2]:'');
   if(m&&CORE_PAGES[m[1]])add(lab2,url('core-vocab-'+m[1]+'.html#u'+m[2]+'&w='+encodeURIComponent(k)),'','到《核心字彙》第 '+m[1]+' 冊 Unit '+m[2]);
   else add(lab2+'（第 '+(m?m[1]:'')+' 冊目前沒有單元頁）',null,'has')}}
 add('查單字',url('cards/word.html#w='+encodeURIComponent(k)),'','查 '+k+' 的級別、課本出處與歷屆試題');
 CACHE[k]=box;return box.cloneNode(true)}
/* 掛到沒有自己寫資源列的頁面：放在 h1 後面第一段說明之後（或 pgbar 之後）；words 是回傳本頁全部字的函式（可省略） */
function auto(cur,words){
 var h=document.querySelector('h1')||document.querySelector('header.top');if(!h)return null;
 var cs=document.currentScript,pv=cs&&cs.previousElementSibling;while(pv&&/^(SCRIPT|STYLE)$/.test(pv.tagName))pv=pv.previousElementSibling;var after=pv||h;
 var bar=mount(after,{cur:cur,counts:!!words});
 if(words)load().then(function(){fill(bar,words())});
 return bar}
window.RES={mount:mount,auto:auto,load:load,fill:fill,chips:chips,data:D,key:key};
})();
