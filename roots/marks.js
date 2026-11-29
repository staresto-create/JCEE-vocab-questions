/* 字根樹與單字排排站共用：「標記我不會」、看過的字、選項。
   資料只存在學生自己的瀏覽器（localStorage），兩頁用同一組鍵，所以在一頁標記，另一頁也看得到。 */
(function(){
'use strict';
var ok=true,NS='http://www.w3.org/2000/svg';
function ld(k,d){var v=null;try{v=localStorage.getItem(k)}catch(e){ok=false;return d}try{return v?JSON.parse(v):d}catch(e){return d}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){ok=false}}
try{localStorage.setItem('rt_t','1');localStorage.removeItem('rt_t')}catch(e){ok=false}
var FLAG=ld('rt_flag',{}),SEEN=ld('rt_seen',{}),subs=[];
function emit(w){subs=subs.filter(function(f){try{return f(w)!==false}catch(e){return true}})}
function label(on){return on?'已標記不會（再按一次取消）':'標記我不會'}
function pennant(cls){var s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');if(cls)s.setAttribute('class',cls);
 var p=document.createElementNS(NS,'path');p.setAttribute('d','M8 3v14M8 3h11l-3 4 3 4H8');p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round');s.appendChild(p);return s}
var RTM={
 ok:function(){return ok},
 isFlag:function(w){return !!FLAG[w]},
 count:function(){return Object.keys(FLAG).length},
 list:function(){return Object.keys(FLAG)},
 toggle:function(w){if(FLAG[w])delete FLAG[w];else FLAG[w]=1;sv('rt_flag',FLAG);emit(w);return !!FLAG[w]},
 seen:function(w){return !!SEEN[w]},
 markSeen:function(w){if(!SEEN[w]){SEEN[w]=1;sv('rt_seen',SEEN)}},
 opt:function(){return ld('rt_opt',{mask:0,ans:0,flag:0})},
 saveOpt:function(o){sv('rt_opt',o)},
 on:function(f){subs.push(f);return function(){subs=subs.filter(function(g){return g!==f})}},
 label:label,
 pennant:pennant,
 /* 旗子按鈕：text=true 時顯示文字（說明卡用），否則只有旗子（排排站每列用） */
 button:function(w,text){
  var b=document.createElement('button');b.type='button';b.className='mkb'+(text?' mkt':'');
  b.appendChild(pennant());b.setAttribute('aria-label','標記我不會：'+w);var t=null;if(text){t=document.createElement('span');b.appendChild(t)}
  function sync(){if(b.isConnected)b._c=1;else if(b._c)return false;var on=!!FLAG[w];b.setAttribute('aria-pressed',on?'true':'false');
   if(t)t.textContent=label(on);b.title=label(on)}
  b.onclick=function(){RTM.toggle(w)};
  /* 用完要呼叫 dispose()，把這顆按鈕從訂閱清單移掉（說明卡每開一次就換一顆新按鈕） */
  b.dispose=RTM.on(function(x){if(x===w||x==null)return sync()});sync();return b},
 /* 儲存不能用時（例如無痕模式），給一句提醒 */
 warnText:function(){return ok?'':'這個瀏覽器沒有開放儲存，標記只會留到關掉這一頁為止。'}
};
window.addEventListener('storage',function(e){if(e.key==='rt_flag'||e.key===null){FLAG=ld('rt_flag',{});emit(null)}});
window.RTM=RTM;
})();
