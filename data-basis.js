/* 每頁「資料基準與更新日期」：讀 site-meta.json，在頁尾前加一行。
   頁面載入本程式（defer）即可；讀不到資料或這一頁沒有登記，就什麼都不顯示。
   每次上傳時，只要改 site-meta.json 的 updated 和各頁文字。 */
(function(){
'use strict';
var BASE=(function(){var s=document.currentScript&&document.currentScript.src;return s?s.slice(0,s.lastIndexOf('/')+1):'';})();
function key(){var p=location.pathname,i=p.indexOf(BASE.replace(/^https?:\/\/[^/]+/,''));var rel=i===0?p.slice(BASE.replace(/^https?:\/\/[^/]+/,'').length):p.replace(/^\//,'');return rel.replace(/index\.html$/,'');}
function run(){
  fetch(BASE+'site-meta.json').then(function(r){return r.ok?r.json():null;}).then(function(j){
    if(!j||!j.pages)return;var t=j.pages[key()];if(!t)return;
    var d=String(j.updated||'').replace(/^(\d{4})-(\d{2})-(\d{2})$/,function(a,y,m,dd){return y+' 年 '+(+m)+' 月 '+(+dd)+' 日';});
    var p=document.createElement('p');p.className='data-basis';
    p.style.cssText='margin:14px auto 0;max-width:720px;padding:0 16px;font-size:12px;line-height:1.8;color:var(--ink-soft,#666);text-align:center';
    p.textContent='資料基準：'+t+(d?'　最後更新：'+d+'。':'');
    var f=document.querySelector('footer');
    if(f&&f.parentNode)f.parentNode.insertBefore(p,f);else document.body.appendChild(p);
  }).catch(function(){});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
