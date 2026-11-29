/* 教材標記變連結：把「龍 B2L5　甲 B1U3　核 B3U17」裡的每個編號連到那一冊那一課。
   TBL.html(文字, 站根網址)：回傳 HTML 字串（文字已跳脫）。
   龍騰：連到 textbook/longteng.html#bN-lM（Review 1–3 對應 M=10–12）；核心字彙：第 3 到 6 冊連到 core-vocab-N.html#uM；
   三民：頁面還沒有直達課的網址，維持純文字；第 1、2 冊核單還沒有單元頁，也維持純文字。 */
(function(){
'use strict';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function html(text,base){
 base=base||'';
 return esc(text).replace(/(龍|乙115|乙|甲|核) ((?:B\d[LRU]\d+△?(?:、)?)+)/g,function(all,tag,codes){
  var out=codes.split('、').map(function(c){
   var m=/^B(\d)([LRU])(\d+)(△?)$/.exec(c);if(!m)return c;
   var b=+m[1],k=m[2],n=+m[3],href='',tip='';
   if(tag==='龍'){href=base+'textbook/longteng.html#b'+b+'-l'+(k==='R'?9+n:n);tip='到龍騰第 '+b+' 冊'+(k==='R'?' Review '+n:' Lesson '+n);}
   else if(tag==='核'){if(b>=3&&b<=6){href=base+'core-vocab-'+b+'.html#u'+n;tip='到《核心字彙》第 '+b+' 冊 Unit '+n;}}
   else{/* 三民：頁面還沒有直達課的網址，連過去只會停在乙版第 1 冊，先維持純文字 */}
   return href?'<a class="tbl" href="'+href+'" title="'+tip+'">'+c+'</a>':c;
  }).join('、');
  return tag+' '+out;
 });
}
window.TBL={html:html};
})();
