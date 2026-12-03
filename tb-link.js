/* 教材標記變連結：把「龍 B2L5　甲 B1U3　核 B3U17」裡的每個編號連到那一冊那一課。
   TBL.html(文字, 站根網址)：回傳 HTML 字串（文字已跳脫）。
   龍騰：連到 textbook/longteng.html#bN-lM（Review 1–3 對應 M=10–12）；核心字彙：第 3 到 6 冊連到 core-vocab-N.html#uM；
   三民：連到 textbook/sanmin.html#b索引-u單元（乙版、乙版 115 改版、甲版各有對應的冊索引）；第 1、2 冊核單還沒有單元頁，也維持純文字。 */
(function(){
'use strict';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function html(text,base){
 base=base||'';
 var zs=function(t){return t.replace(/字識 (3&amp;4|5) (U[\d-]+(?:、U[\d-]+)*)/g,function(all,bk,codes){
  var pg=bk==='5'?'zishi-5.html':'zishi-34.html',lab=bk==='5'?'《字識+》Level 5':'《字識+》Levels 3&amp;4';
  return '字識 '+bk+' '+codes.split('、').map(function(c){var u=c.slice(1);return '<a class="tbl" href="'+base+pg+'#u'+u+'" title="到'+lab+' 單元 '+u+'">'+c+'</a>';}).join('、');
 });};
 return zs(esc(text)).replace(/(龍|乙115|乙|甲|核) ((?:B\d[LRU]\d+△?(?:、)?)+)/g,function(all,tag,codes){
  var out=codes.split('、').map(function(c){
   var m=/^B(\d)([LRU])(\d+)(△?)$/.exec(c);if(!m)return c;
   var b=+m[1],k=m[2],n=+m[3],href='',tip='';
   if(tag==='龍'){href=base+'textbook/longteng.html#b'+b+'-l'+(k==='R'?9+n:n);tip='到龍騰第 '+b+' 冊'+(k==='R'?' Review '+n:' Lesson '+n);}
   else if(tag==='核'){if(b>=3&&b<=6){href=base+'core-vocab-'+b+'.html#u'+n;tip='到《核心字彙》第 '+b+' 冊 Unit '+n;}}
   else{/* 三民：sanmin.html#b索引-u單元；索引依頁面資料順序：乙版第 1–5 冊＝0–4，乙版 115 改版（只有第 1 冊）＝5，甲版第 1–5 冊＝6–10 */
    var si=tag==='乙'?b-1:tag==='甲'?5+b:(tag==='乙115'&&b===1?5:-1);
    if(si>=0){href=base+'textbook/sanmin.html#b'+si+'-u'+n;tip='到三民'+(tag==='甲'?'甲版':tag==='乙'?'乙版':'乙版 115 改版')+'第 '+b+' 冊 Unit '+n;}
   }
   return href?'<a class="tbl" href="'+href+'" title="'+tip+'">'+c+'</a>':c;
  }).join('、');
  return tag+' '+out;
 });
}
window.TBL={html:html};
})();
