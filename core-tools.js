/* 核心字彙第 3 到 6 冊頁面共用：冊別切換、單字資源列、每個字的「查單字」連結、Quizlet／Anki 匯出 */
(function(){
'use strict';
var m=/core-vocab-(\d)\.html/.exec(location.pathname);if(!m)return;var book=+m[1];
var $=function(s,r){return (r||document).querySelector(s)};
var done=false;
function early(){
if(done)return;done=true;
/* 1. 冊別切換列 */
var sub=$('p.sub');
if(sub){
 var st=document.createElement('style');st.textContent='.bookbar{display:flex;flex-wrap:wrap;gap:6px;margin:.6rem 0 .2rem;padding:0;list-style:none}.bookbar li{margin:0;padding:0;border:0}.bookbar a,.bookbar span{display:flex;align-items:center;justify-content:center;min-width:64px;min-height:44px;padding:4px 12px;border:1px solid var(--rule,rgba(128,128,128,.45));border-radius:6px;background:var(--card,transparent);color:inherit;text-decoration:none;font-weight:700;font-size:15px}.bookbar a[aria-current=page]{background:var(--selbg,#F3E3DE);color:var(--selfg,#8E2A1D);border-color:var(--a,#AE3626);box-shadow:inset 0 -3px 0 var(--a,#AE3626)}.bookbar a:hover{border-color:var(--a,#AE3626)}.bookbar .na{color:var(--mut,#5B5648);font-weight:400;border-style:dashed}@media print{.bookbar{display:none}}.rlk{margin:.5rem 0 .2rem;font-size:.92rem}.rlk a{color:inherit;text-underline-offset:3px;display:inline-block;padding:.45rem 0}';
 st.textContent+='@media print{.bknote{display:none!important}}';st.textContent+='.bookbar{gap:4px}.bookbar li{flex:1 1 0;min-width:0}.bookbar a,.bookbar span{width:100%;min-width:0;padding:4px 2px;font-size:14px;white-space:nowrap}';document.head.appendChild(st);
 var nav=document.createElement('nav');nav.setAttribute('aria-label','選擇冊別');var ul=document.createElement('ul');ul.className='bookbar';nav.appendChild(ul);
 [1,2,3,4,5,6].forEach(function(b){var li=document.createElement('li'),e;
  if(b<3){e=document.createElement('span');e.className='na';e.textContent='第 '+b+' 冊';e.title='第 1、2 冊目前沒有單元頁';}
  else{e=document.createElement('a');e.href='core-vocab-'+b+'.html';e.textContent='第 '+b+' 冊';if(b===book)e.setAttribute('aria-current','page');}
  li.appendChild(e);ul.appendChild(li)});
 var anch=sub;if(anch.nextElementSibling&&anch.nextElementSibling.classList.contains('note'))anch=anch.nextElementSibling;anch.insertAdjacentElement('afterend',nav);
 var tip=document.createElement('p');tip.className='note bknote';tip.textContent='第 1、2 冊目前沒有單元頁。';nav.insertAdjacentElement('afterend',tip);
}

if(window.RES){var anc=nav&&nav.nextElementSibling;if(anc)window.CT_BAR=RES.mount(anc,{cur:'core',counts:true});}
}
function late(){
/* 2. 每個字下面加「查單字」連結 */
var lis=[].slice.call(document.querySelectorAll('li.w'));
function word(li){var e=li.querySelector('.wcol');return e?e.textContent.trim():''}
/* 查單字頁只能查單一個字：片語不放連結；有重音符號的字去掉符號；括號字（afterward(s)）取括號前；本題庫查不到的字（NOLINK）不放連結 */
var NOLINK=["adorable", "alteration", "boundless", "deception", "deceptive", "enchant", "erection", "extinction", "fiance", "meddle", "nobility", "passerby", "penetration", "prodigy", "righteous", "stinky", "submissive", "wrongdoing"];
function lk(w){var x=String(w).split(/\s*\/\s*/)[0].replace(/\(.*$/,'').trim();if(/\s/.test(x))return '';x=x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(!/^[a-z][a-z'-]*$/.test(x)||NOLINK.indexOf(x)>=0)return '';return x}
lis.forEach(function(li){var d=li.querySelector('details');var w=word(li);var k=lk(w);if(!d||!w||!k)return;
 var p=document.createElement('p');p.className='rlk';var a=document.createElement('a');a.href='cards/word.html#w='+encodeURIComponent(k);a.textContent='查 '+w+' 的級別、課本出處與歷屆試題 →';p.appendChild(a);d.appendChild(p)});
/* 3. 單字資源列（資料等字表畫好後才去抓） */
function words(){return lis.map(word)}
function boot(){ /* 資源列已在 early 畫出，這裡等字表畫好後補字數 */
 if(window.RES&&window.CT_BAR)RES.load().then(function(){RES.fill(window.CT_BAR,words())});
}
/* 4. 匯出：整冊全部單字 */
function gl(li){var g=li.querySelector('.gl');if(!g)return '';var c=g.cloneNode(true);[].forEach.call(c.querySelectorAll('.fq'),function(e){e.remove()});return c.textContent.trim()}
function items(rows){return rows.map(function(li){return {w:word(li),d:VE.plain?VE.plain(gl(li)):gl(li)}}).filter(function(x){return x.w})}
function curU(){var a=document.querySelector('.ur[aria-current]');return a?a.dataset.u:''}
function unitLis(){var u=curU();return u?lis.filter(function(li){var s=li.closest('.un-sec');return s&&s.getAttribute('data-u')===u}):[]}
function addVE(){
 if(!window.VE)return;var host=$('#list');if(!host)return;
 var b1=document.createElement('div');host.parentNode.insertBefore(b1,host);
 VE.mount(b1,function(){return items(unitLis())},{scope:'目前點開的這個單元的字（要先點上面的單元）',file:'core-vocab-'+book+'-unit',title:'複製這個單元的字，到 Quizlet、Anki 背'});
 var t=b1.querySelector('.veT');
 function upd(){var u=curU();if(t)t.textContent=u?('複製 Unit '+u+' 的 '+unitLis().length+' 個字，到 Quizlet、Anki 背'):'要背單字？先點上面的單元，這裡就能複製那個單元的字'}
 upd();document.querySelectorAll('.ur').forEach(function(a){a.addEventListener('click',function(){setTimeout(upd,0)})});
 var dt=document.createElement('details');dt.className='veWhole';dt.style.margin='8px 0';var sm=document.createElement('summary');sm.textContent='要整冊一次匯出？（第 '+book+' 冊全部 '+lis.length+' 個字）';sm.style.cssText='min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700';dt.appendChild(sm);var b2=document.createElement('div');dt.appendChild(b2);b1.insertAdjacentElement('afterend',dt);
 VE.mount(b2,function(){return items(lis)},{scope:'本冊全部單字（每個單元的字，不論有沒有點開）',file:'core-vocab-'+book});
}
/* 目前的單元寫進網址（#u5），看完整資料再按上一頁時，會回到同一個單元 */
document.querySelectorAll('.ur').forEach(function(a){a.addEventListener('click',function(){try{history.replaceState(null,'','#u'+a.dataset.u)}catch(e){}})});
function ld(src,cb){var s=document.createElement('script');s.src=src;s.onload=cb;document.head.appendChild(s)}
boot();
ld('kk.js',function(){ld('vocab-export.js',addVE)});
}
window.CT={early:early,late:late};
})();
