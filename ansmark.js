/* 單字旁的「當過答案／當過誘答」標示（各單字表頁共用）。
   資料 ansmark-data.js 由程式逐題比對學測、指考（含聯考）詞彙題的選項產生；
   題目裡是變化形（twisted 之於 twist、gave up 之於 give up）也算，衍生字（appreciation 之於 appreciate）不算。
   用法：頁面載入 ansmark-data.js 與本程式後，AM.html(單字) 回傳標示（沒有就回傳空字串），
   AM.has(單字) 回傳 0（沒有）、1（只當過誘答）、2（當過答案）。 */
(function(){
'use strict';
if(window.AM)return;
var D=window.ANSMARK;if(!D||!D.w)return;
var BASE=(function(){var s=document.currentScript&&document.currentScript.src;return s?s.slice(0,s.lastIndexOf('/')+1):'';})();
var SITE='https://staresto-create.github.io/JCEE-vocab-questions/';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function key(w){return String(w||'').trim().toLowerCase()}
function own(k){return Object.prototype.hasOwnProperty.call(D.w,k)}
function get(w){var k=key(w);if(own(k))return D.w[k];
 if(!/[(.…]/.test(k))return null;
 /* 課本片語常寫成 run out (of...)、break...up、in return (for something)：依序試「括號內容併入」「去掉括號」「只去掉刪節號」 */
 k=k.replace(/\//g,' ');var c=[k.replace(/\(([^)]*)\)/g,' $1 '),k.replace(/\([^)]*\)/g,' '),k.replace(/\. ?\. ?\.|…/g,' ')];
 for(var i=0;i<c.length;i++){var t=c[i].replace(/\. ?\. ?\.|…/g,' ').replace(/\b(someone|something|one's|one’s|doing)\b/g,' ').replace(/\s+/g,' ').trim();if(t&&t!==k&&own(t))return D.w[t]}
 return null}
function has(w){var e=get(w);return e?(e[0].length?2:(e[1].length?1:0)):0}
function item(it,w){
 var p=it.split(':'),id=p[0],f=p[1],q=D.q[id];if(!q)return'';
 var href=SITE+(q[1]==='zhikao'?'zhikao/':'gsat/')+'#q-'+id;
 return'<li><a href="'+href+'" target="_blank" rel="noopener">'+esc(q[0])+'</a>'+(f&&f!==key(w)?'<span class="amf">　題目裡的選項是 <b>'+esc(f)+'</b></span>':'')+'</li>';
}
function body(w,d){
 var e=get(w),na=e[0].length,nd=e[1].length,h='<span class="amw">'+esc(d||w)+'</span>';
 if(na)h+='<span class="amh">當過答案（'+na+' 題）</span><ul>'+e[0].map(function(i){return item(i,w)}).join('')+'</ul>';
 if(nd)h+='<span class="amh">當過誘答（'+nd+' 題）</span><ul>'+e[1].map(function(i){return item(i,w)}).join('')+'</ul>';
 return h;
}
function html(w){
 var e=get(w);if(!e)return'';
 var na=e[0].length,nd=e[1].length;if(!na&&!nd)return'';
 var h='<span class="am"><button type="button" class="amq" data-w="'+esc(key(w))+'" data-d="'+esc(w)+'" aria-expanded="false" aria-label="'+esc(w)+'：'+(na?'當過答案 '+na+' 題':'')+(na&&nd?'、':'')+(nd?'當過誘答 '+nd+' 題':'')+'，按一下看是哪幾題">';
 if(na)h+='<span class="amt a">當過答案</span>';
 if(nd)h+='<span class="amt d">當過誘答</span>';
 return h+'<span class="amc" aria-hidden="true">＋ 展開</span></button></span>';
}
var seq=0;
document.addEventListener('click',function(ev){
 var b=ev.target.closest&&ev.target.closest('button.amq');if(!b)return;
 ev.stopPropagation();
 if(!b._box){var host=b.closest('.e')||b.closest('li')||b.parentNode,box=document.createElement('div');box.className='amb';box.innerHTML=body(b.getAttribute('data-w'),b.getAttribute('data-d'));box.style.gridColumn='1 / -1';box.id='amb'+(++seq);b.setAttribute('aria-controls',box.id);host.appendChild(box);b._box=box;box.hidden=true}
 var on=b._box.hidden;b._box.hidden=!on;b.setAttribute('aria-expanded',on?'true':'false');b.querySelector('.amc').textContent=on?'－ 收合':'＋ 展開';
 if(on){var r=b._box.getBoundingClientRect(),need=r.bottom-(window.innerHeight-76),room=b.getBoundingClientRect().top-8;if(need>0&&room>0)window.scrollBy(0,Math.min(need,room))}
},true);
function count(w){var e=get(w);if(!e)return 0;var s={};e[0].concat(e[1]).forEach(function(i){s[i.split(':')[0]]=1});return Object.keys(s).length}
var st=document.createElement('style');
st.textContent='.am{display:inline-block;vertical-align:middle;margin:0 0 0 6px;font-weight:400}'
+'.am .amq{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;gap:4px;align-items:center;min-height:44px;padding:0 4px;font:inherit;font-size:.76rem;color:inherit}'
+'.am .amq:focus-visible{outline:2px solid currentColor;outline-offset:1px;border-radius:8px}'
+'.am .amc{margin:0;font-size:.76rem;white-space:nowrap}'
+'.am{max-width:100%}span.am.am{margin:0 0 0 6px}.am .amt,.am .amc{margin:0}'
+'.am .amq{flex-wrap:wrap;row-gap:2px;max-width:100%}'
+'.am .amq:hover .amt{box-shadow:0 0 0 1px currentColor}.am .amq:hover .amc{text-decoration:underline}'
+'@media screen{html body .am .amc{color:#5B5648!important;opacity:1!important}}'
+'.amt{margin:0;display:inline-block;font-size:.76rem;border:1px solid var(--line,#c8ced8);border-radius:999px;padding:0 8px;line-height:1.7;white-space:nowrap}'
+'.amt.a{background:#F7E3DF;color:#8F2B1E;border-color:#AE3626;font-weight:700}'
+'.amt.d{background:transparent;color:inherit;border-color:#8E826A}'
+'.amb{display:block;box-sizing:border-box;margin:4px 0 8px;padding:8px 12px;border:1px solid #D9CDB0;border-radius:8px;background:#FFFDF7;font-size:.88rem;line-height:1.6;max-width:32em;font-weight:400;color:#221F1A;scroll-margin-bottom:76px}'
+'.amb[hidden]{display:none}.amb .amf{overflow-wrap:anywhere}'
+'@media print{.am .amc{display:none}.amb{display:none}.am .amq{min-height:0}.amt.a{background:#fff;color:#000;border:2px solid #000;font-weight:700}.amt.d{color:#000;border-color:#555}}'
+'.amb .amw{display:block;font-weight:700;margin-bottom:2px}.amb .amh{display:block;margin:4px 0 2px;font-weight:600}.amb ul{margin:0 0 4px;padding-left:1.3em}.amb li{display:list-item;margin:0;padding:13px 0}.amb a{display:inline;padding:14px 0;color:#AE3626;text-decoration:underline}'
;
function dk(r){return r+' .amt.a{background:#4A2B27;color:#FBE3DE;border-color:#E08A7C}'+r+' .amt.d{border-color:#8A8172}'+r+' .amb{background:#2F2C28;border-color:#4B473B;color:#EDE8DE}'+r+' .amb a{color:#F0A99D}'+r+' body .am .amc{color:#C2BFBB!important}'}
st.textContent+='@media screen and (prefers-color-scheme:dark){'+dk('html:root:not([data-theme=light])')+'}@media screen{'+dk('html:root[data-theme=dark]')+'}';
document.head.appendChild(st);
window.AM={html:html,has:has,count:count,get:get};
})();
