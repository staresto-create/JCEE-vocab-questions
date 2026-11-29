/* 詳解與搭配欄裡的「N 年學測第 M 題」「N 年指考第 M 題」變成連結（2026-11-29）。
   只連寫明考試名稱、而且在題庫裡剛好對得到一題的；沒寫考試名稱（例如「88 年第 15 題」）或對不到的，維持原來的文字。
   連結在新分頁開啟，不會打斷正在做的題目。
   用法：QREF.run([容器元素…], 本站題目陣列, 'gsat' 或 'zhikao')。 */
(function(){
'use strict';
var RE=/(\d{2,3}) 年(學測補考|學測|指考補考|指考|聯考)第 (\d+) 題/g;
var CROSS={ /* 另一站的題目，只列有被指到的 */
 zhikao:{'學測|105|13':'V0373','學測|112|5':'V0465','學測|85|11':'V0031'},
 gsat:{}
};
var SITE_OF={'學測':'gsat','學測補考':'gsat','指考':'zhikao','指考補考':'zhikao','聯考':'zhikao'};
function resolve(own,Q,name,y,q){
  var site=SITE_OF[name];
  if(site===own){
    var hit=Q.filter(function(x){return x.t===name&&String(x.y)===y&&String(x.q)===q;});
    return hit.length===1?'./#q-'+hit[0].id:null;
  }
  var id=(CROSS[own]||{})[name+'|'+y+'|'+q];
  return id?'../'+site+'/#q-'+id:null;
}
function walk(node,own,Q){
  var kids=Array.prototype.slice.call(node.childNodes);
  kids.forEach(function(n){
    if(n.nodeType===3){
      var t=n.nodeValue;RE.lastIndex=0;if(!RE.test(t))return;
      RE.lastIndex=0;var frag=document.createDocumentFragment(),last=0,m,any=false;
      while((m=RE.exec(t))){
        var href=resolve(own,Q,m[2],m[1],m[3]);
        if(!href)continue;any=true;
        frag.appendChild(document.createTextNode(t.slice(last,m.index)));
        var a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener';
        a.title='在新分頁開啟這一題';a.textContent=m[0];a.style.cssText='color:var(--link-crimson);text-decoration:underline;text-underline-offset:2px';
        frag.appendChild(a);last=m.index+m[0].length;
      }
      if(!any)return;
      frag.appendChild(document.createTextNode(t.slice(last)));n.parentNode.replaceChild(frag,n);
    }else if(n.nodeType===1&&n.tagName!=='A'&&n.tagName!=='SCRIPT'&&n.tagName!=='STYLE'){walk(n,own,Q);}
  });
}
window.QREF={run:function(boxes,Q,own){try{(boxes||[]).forEach(function(b){if(b)walk(b,own,Q||[]);});}catch(e){}}};
})();
