/* 單字旁的「學測 N 份」標示（各單字表頁共用）。
   資料 freqmark-data.js 來自 35 份歷屆學測試卷的字頻統計；份數是出現在幾份試卷，不是出現幾次。
   用法：頁面載入 freqmark-data.js 與本程式後，FM.html(單字) 回傳標示（沒有就回傳空字串），
   FM.n(單字) 回傳份數（沒有就回傳 0）。點標示會到單字頁，看歷屆原句。 */
(function(){
'use strict';
if(window.FM)return;
var D=window.FREQMARK;if(!D||!D.w)return;
var BASE=(function(){var s=document.currentScript&&document.currentScript.src;return s?s.slice(0,s.lastIndexOf('/')+1):'';})();
function key(w){return String(w||'').trim().toLowerCase()}
function n(w){var k=key(w);return Object.prototype.hasOwnProperty.call(D.w,k)?D.w[k]:0}
function html(w){var c=n(w);if(!c)return'';
 return '<a class="fm" href="'+BASE+'cards/word.html#w='+encodeURIComponent(key(w))+'" title="學測 '+D.n+' 份試卷中，有 '+c+' 份出現過這個單字。點一下看歷屆原句。" aria-label="學測 '+c+' 份試卷出現過這個單字，點一下看歷屆原句">學測 '+c+' 份</a>'}
var st=document.createElement('style');st.setAttribute('data-fm','1');
st.textContent='.fm{display:inline-flex;align-items:center;min-height:32px;font-size:.78rem;font-weight:400;border:1px solid var(--line,#d8cfb8);background:transparent;color:var(--mute,#6b6256);border-radius:999px;padding:0 10px;margin-left:8px;text-decoration:none;white-space:nowrap}.fm:hover{text-decoration:underline}@media print{.fm{display:none}}';
(document.head||document.documentElement).appendChild(st);
window.FM={html:html,n:n};
})();
