/* 字根樹畫法：資料在 roots-data.js（window.ROOTS），這支只負責畫目前這一棵 */
(function(){
'use strict';
var R=window.ROOTS||[],NS='http://www.w3.org/2000/svg',W=360,PH=50,GAP=8,PAD=24,MAXB=4;
var $=function(i){return document.getElementById(i)};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- 標記與選項：共用 marks.js，只存學生自己的瀏覽器 ---------- */
var OPT=RTM.opt();
/* ---------- 索引：單字 → 家族 ---------- */
var XA=Object.create(null),XR=Object.create(null),WM=Object.create(null),CM=Object.create(null),AL=Object.create(null);
/* 搜尋用別名：資料裡有 refine（ment）、medium/media 這類合併的鍵，學生會打完整的字 */
function alias(k){var a=[k];k.split('/').forEach(function(p){a.push(p);var m=p.match(/^(.*)（(.*)）$/);if(m){a.push(m[1],m[1]+m[2])}});return a}
R.forEach(function(f,fi){CM[f.c]=fi;f.b.forEach(function(b){b.i.forEach(function(it){if(it[9]&&it[9].v)it[9].v.forEach(function(r){var k=r[3].toLowerCase();if(!(k in XA)){XA[k]=it[0];XR[k]=r[4]?1:0}})})});f.b.forEach(function(b){b.i.forEach(function(it){if(!(it[0] in WM))WM[it[0]]=fi;alias(it[0]).forEach(function(a){if(!(a in AL))AL[a]=it[0]})})})});
/* ---------- 小工具 ---------- */
function E(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function H(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e}
function rng(s){return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}}
function hash(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
var cv=document.createElement('canvas').getContext('2d');
function tw(txt,size,wt){cv.font=(wt||700)+' '+size+'px "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif';return cv.measureText(txt).width}
var GREENS=['#46a85f','#5cbc72','#80d28d','#a8e4a2'];
var cur=-1,expanded=false,selW='',plates={};
var stage=$('stage'),sheet=$('sheet'),ST={};
function lab(w,it){return w+'，'+(it[2]&&it[3]?'當過答案也當過誘答':it[2]?'當過答案':it[3]?'當過誘答':'沒當過歷屆詞彙題的答案或誘答')+(RTM.isFlag(w)?'，已標記不會':'')}
function pos(zh){return zh.replace(/^(?:\s*(?:n|v|adj|adv|prep|conj)\.(?:\/(?:n|v|adj|adv))*\s*)/,'')}
/* ---------- 篩選 ---------- */
function keep(it){if(OPT.ans&&!it[2])return false;if(OPT.flag&&!RTM.isFlag(it[0]))return false;return true}
function view(f){return f.b.map(function(b,o){return {l:b.l,s:b.s,o:o,i:b.i.filter(keep)}}).filter(function(b){return b.i.length})}
/* ---------- 排版：先量字寬再排 ---------- */
function layout(f,bs,all){
 var y=112,rows=[],vis=all?bs:bs.slice(0,MAXB),pl=[],tags=[];
 vis.forEach(function(b,bi){
  var lw=Math.min(W-2*PAD,tw(b.l,13)+26),fs=13;if(tw(b.l,13)+26>W-2*PAD){fs=11}
  tags.push({l:b.l,x:PAD,y:y,w:lw,fs:fs,bi:bi,o:b.o});y+=34;
  var x=PAD,maxw=W-2*PAD,rowy=y;
  b.i.forEach(function(it){
   var w=Math.min(maxw,Math.max(112,tw(it[0],16)+58));
   if(x+w>PAD+maxw+0.5&&x>PAD){x=PAD;rowy+=PH+GAP}
   pl.push({it:it,x:x,y:rowy,w:w,bi:bi,o:b.o});x+=w+GAP});
  y=rowy+PH+14});
 return {pl:pl,tags:tags,Hc:y+6,vis:vis.length,hidden:bs.length-vis.length}}
/* ---------- 畫樹 ---------- */
function draw(fi,anim){
 var f=R[fi],bs=view(f);
 if(f.list){drawList(fi,f,bs);return}
 var all=expanded||OPT.ans||OPT.flag,L=layout(f,bs,all),rd=rng(hash(f.c));
 stage.innerHTML='';plates={};cur=fi;
 var IW=250,IH=Math.round(525*IW/480),it0=L.Hc-34,Ht=it0+IH+16;
 var svg=E('svg',{'class':'t',viewBox:'0 0 '+W+' '+Ht,role:'group','aria-label':f.k+' 字根樹'},stage);
 E('ellipse',{cx:W/2,cy:Ht-26,rx:130,ry:8,fill:'#d8cfb8',opacity:.7,'aria-hidden':'true'},svg);
 var im=E('image',{x:(W-IW)/2,y:it0,width:IW,height:IH,'aria-hidden':'true'},svg);im.setAttribute('href','trunk.webp');
 /* 樹冠：數量設上限，避免低階手機掉格 */
 var g=E('g',{'aria-hidden':'true'},svg),cx0=14,cx1=W-14,cy0=66,cy1=L.Hc,cs=[];
 var nb=Math.min(46,Math.max(12,Math.round((cy1-cy0)/18)));
 for(var k=0;k<nb;k++){var r=34+rd()*16;cs.push([cx0+rd()*(cx1-cx0),cy0+r*.5+rd()*Math.max(1,cy1-cy0-r),r])}
 for(var k=0;k<Math.min(14,(cy1-cy0)/36);k++){var yy=cy0+30+k*36;cs.push([cx0+10,yy,30],[cx1-10,yy,30])}
 cs.push([W/2,cy0+16,46],[W/2-70,cy0+26,38],[W/2+70,cy0+26,38],[W/2-40,cy1-8,40],[W/2+40,cy1-8,40]);
 cs.forEach(function(c){E('circle',{cx:c[0].toFixed(1),cy:c[1].toFixed(1),r:c[2].toFixed(1),fill:'#46a85f'},g)});
 for(var k=0;k<Math.min(70,cs.length);k++){var c=cs[Math.floor(rd()*cs.length)],a=rd()*6.283,rr=c[2]*(.2+rd()*.9);E('circle',{cx:(c[0]+rr*Math.cos(a)).toFixed(1),cy:(c[1]+rr*Math.sin(a)).toFixed(1),r:(9+rd()*13).toFixed(1),fill:GREENS[1+Math.floor(rd()*3)],opacity:.9},g)}
 var nl=Math.min(300,cs.length*5);
 for(var k=0;k<nl;k++){var c=cs[Math.floor(rd()*cs.length)],a=rd()*6.283,rr=c[2]*(.3+rd()*.85),s=.7+rd();E('path',{d:'M0 0Q8 -10 0 -22Q-8 -10 0 0Z',transform:'translate('+(c[0]+rr*Math.cos(a)).toFixed(1)+' '+(c[1]+rr*Math.sin(a)).toFixed(1)+') rotate('+Math.floor(rd()*360)+') scale('+s.toFixed(2)+')',fill:GREENS[Math.floor(rd()*4)],opacity:.85},g)}
 /* 字根橢圓：先量字寬 */
 var kf=23,kw=tw(f.k,kf);if(kw>300){kf=Math.max(13,Math.floor(23*300/kw));kw=tw(f.k,kf)}
 var ew=Math.min(340,Math.max(150,kw+50));
 E('ellipse',{cx:W/2,cy:46,rx:ew/2,ry:34,fill:'#fffdf5',stroke:'#1f6f6a','stroke-width':3.5},svg);
 E('text',{x:W/2,y:46,'text-anchor':'middle','font-size':kf,'font-weight':700,fill:'#17282f','class':'tx'},svg).textContent=f.k;
 var zf=14,zt=f.zh||'';while(zf>10&&tw(zt,zf,600)>ew-30)zf--;
 E('text',{x:W/2,y:66,'text-anchor':'middle','font-size':zf,'font-weight':600,fill:'#3d5059','class':'tx'},svg).textContent=zt;
 /* 樹根：字源寫在樹根上 */
 if(f.n){var ln=wrap(f.n,12.5,216),ry=it0+IH-58-ln.length*8,rh=ln.length*16+12;
  E('rect',{x:W/2-110,y:ry,width:220,height:rh,rx:10,fill:'#fff8e6',opacity:.94,stroke:'#8a6b48','stroke-width':1.5},svg);
  ln.forEach(function(s,i){E('text',{x:W/2,y:ry+18+i*16,'text-anchor':'middle','font-size':12.5,'font-weight':600,fill:'#4a3a28','class':'tx'},svg).textContent=s})}
 /* 枝標籤與名牌 */
 var order=[],tg=[];
 L.tags.forEach(function(t){var gg=E('g',{'class':'tag b'+(t.o%3)},svg);E('rect',{x:t.x,y:t.y-3,width:t.w,height:24,rx:12,'class':'tgp'},gg);
  E('text',{x:t.x+t.w/2,y:t.y+13,'text-anchor':'middle','font-size':t.fs,'font-weight':700,fill:'#17282f','class':'tx'},gg).textContent=t.l;t.g=gg;tg.push(t)});
 L.pl.forEach(function(p,i){
  var it=p.it,w=it[0],r=((Math.floor(rd()*5)-2)*.8);
  var o=E('g',{transform:'translate('+p.x+' '+p.y+') rotate('+r+' '+p.w/2+' '+PH/2+')',role:'button',tabindex:0,'aria-controls':'sheet','aria-label':lab(w,it),'aria-expanded':'false'},svg);
  var n=E('g',{'class':'plate b'+(p.o%3)+(RTM.seen(w)?' seen':'')+(RTM.isFlag(w)?' flag':'')},o);
  E('rect',{x:2,y:4,width:p.w,height:PH,rx:10,fill:'#17282f',opacity:.22},n);
  E('rect',{x:0,y:0,width:p.w,height:PH,rx:10,'class':'pr'},n);
  E('text',{x:12,y:PH/2+6,'font-size':16,'font-weight':700,fill:'#17282f','class':'tx'},n).textContent=w;
  var mx=p.w-14;
  if(it[3]){E('circle',{cx:mx,cy:PH-13,r:5.5,'class':'md'},n);mx-=15}
  if(it[2]){E('circle',{cx:mx,cy:PH-13,r:5.5,'class':'ma'},n)}
  
  E('path',{d:'M8 3v14M8 3h11l-3 4 3 4H8','stroke-linejoin':'round','stroke-linecap':'round','class':'fl'},n);
  o._n=n;o._it=it;o._y=p.y;plates[w]=o;order.push(o);
  o.onclick=function(){pick(w,o)};o.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(w,o)}};
 });
 if(selW&&plates[selW]){plates[selW]._n.classList.add('on');plates[selW].setAttribute('aria-expanded','true')}
 /* 長出來：由下往上，播完就關掉動畫 */
 if(anim&&!reduce){var all2=order.map(function(o){return {g:o._n,y:o._y}}).concat(tg.map(function(t){return {g:t.g,y:t.y}}));
  all2.sort(function(a,b){return b.y-a.y});
  all2.forEach(function(a,i){a.g.style.animation='grow .6s cubic-bezier(.34,1.56,.64,1) both';a.g.style.animationDelay=Math.min(.1+i*.05,1.6)+'s';
   a.g.addEventListener('animationend',function(){a.g.style.animation='none'},{once:true})});
  for(var k=0;k<4;k++){var o2=E('g',{transform:'translate('+(50+k*80)+' '+(80+rd()*30)+')','aria-hidden':'true'},svg);var lf=E('path',{d:'M0 0Q8 -10 0 -22Q-8 -10 0 0Z',fill:GREENS[k%4],'class':'fall'},o2);lf.style.animationDelay=(1+k*1.8)+'s';lf.style.setProperty('--fy',Math.round(L.Hc-90)+'px')}}
 ST.tags=tg;ST.hidden=L.hidden;
 /* 「還有 N 枝」 */
 $('again').onclick=function(){draw(cur,true)};var mb=$('more');if(L.hidden>0){mb.hidden=false;mb.textContent='＋ 還有 '+L.hidden+' 枝';mb.setAttribute('aria-expanded','false');mb.onclick=function(){expanded=true;draw(cur,true)}}else if(expanded&&!OPT.ans&&!OPT.flag&&bs.length>MAXB){mb.hidden=false;mb.textContent='－ 收合';mb.setAttribute('aria-expanded','true');mb.onclick=function(){expanded=false;draw(cur,true)}}else mb.hidden=true;
 info(f,bs);chips(f,bs);plist(f,bs);
}
/* 沒有畫成樹的字：清單版面，同一套名牌樣式 */
function drawList(fi,f,bs){
 stage.innerHTML='';plates={};cur=fi;$('more').hidden=true;
 var box=H('div','lst');
 bs.forEach(function(b){var h=H('h3','lh',b.l);box.appendChild(h);var row=H('div','lrow');
  b.i.forEach(function(it){var w=it[0],c=H('button','pchip b'+(b.o%3)+(RTM.seen(w)?' seen':'')+(RTM.isFlag(w)?' flag':''));c.type='button';c.appendChild(H('span','',w));
   if(it[2])c.appendChild(H('i','dot a','●'));if(it[3])c.appendChild(H('i','dot d','○'));
   c.setAttribute('aria-label',w+'，'+(it[2]&&it[3]?'當過答案也當過誘答':it[2]?'當過答案':it[3]?'當過誘答':'沒當過歷屆詞彙題的答案或誘答'));
   c.onclick=function(){lastTrigger=c;selW=w;RTM.markSeen(w);c.classList.add('seen');openSheet(w)};
   plates[w]={_n:c,setAttribute:function(){}};row.appendChild(c)});
  box.appendChild(row)});
 stage.appendChild(box);ST.tags=[];ST.hidden=0;info(f,bs);$('jump').hidden=true;plist(f,bs)}
function wrap(s,fs,mw){var tk=s.match(/[A-Za-z0-9'’\-\/]+|[^A-Za-z0-9]/g)||[],out=[],ln='';tk.forEach(function(t){var u=ln+t;if(tw(u,fs,600)>mw&&ln.trim()){out.push(ln.trim());ln=t.trim()?t:''}else ln=u});if(ln.trim())out.push(ln.trim());if(out.length>4){out=out.slice(0,4);out[3]=out[3].replace(/.$/,'')+'…'}return out}
/* ---------- 家族資訊列 ---------- */
function info(f,bs){
 var n=0,a=0;f.b.forEach(function(b){b.i.forEach(function(i){n++;if(i[2])a++})});
 $('origin').textContent=f.n?(f.list?'':'字源：')+f.n:'';
 var fam=R.filter(function(g){return g.t===f.t}),N=0,A=0,D=0,B=0;
 fam.forEach(function(g){g.b.forEach(function(bb){bb.i.forEach(function(i){N++;if(i[2])A++;if(i[3])D++;if(i[2]&&i[3])B++})})});
 var sm=$('sum');sm.textContent='';
 var tx=f.part[1]>1?'這個家族共 '+N+' 個單字（分成 '+f.part[1]+' 棵樹，這是第 '+f.part[0]+' 棵）':'共 '+N+' 個單字';
 if(!A&&!D)tx+='，都沒當過歷屆詞彙題的答案或誘答';
 else{var q=[];if(A)q.push('當過答案 '+A+' 個');if(D)q.push('當過誘答 '+D+' 個');tx+='，其中'+q.join('、');if(A&&D&&B)tx+='（有 '+B+' 個兩種都當過）'}
 
 sm.appendChild(document.createTextNode(tx));
 sm.appendChild(H('span','srange','詞彙題範圍：學測 83–115 年、指考與聯考 81–110 年（含補考、補救考試與參考試卷）'));
 var w=$('warns');w.innerHTML='';
 f.w.forEach(function(t){w.appendChild(H('p','warn',t))});
 if(f.mo){var d=H('details','more');d.appendChild(H('summary','',f.mt||'更多'));d.appendChild(H('p','',f.mo));w.appendChild(d)}
 if(f.al!=null&&window.ALIGN_URL){var ap=H('p','alink');var aa=H('a','','到「單字排排站」看這個字根家族');aa.href=window.ALIGN_URL+'#f'+f.al;ap.appendChild(aa);w.appendChild(ap)}
 var e=$('empty');e.hidden=!!bs.length;
 e.textContent=OPT.flag&&!RTM.count()?'你還沒有標記任何單字。先關掉「只看我標記不會的單字」，再點名牌，按說明卡裡的「標記我不會」。':'這棵樹沒有符合條件的單字。';
 var all=[f.n,f.mo].concat(f.w);f.b.forEach(function(b){b.i.forEach(function(i){all.push(i[5])})});var tx=all.join(' '),nt=[];
 if(/[→←]/.test(tx))nt.push('說明裡的「→」表示意思一步步演變，「←」表示來自。');
 if(tx.indexOf('*')>=0)nt.push('原始印歐語是歐洲、印度許多語言共同的祖先，沒有留下文字；字形前面加星號 * 的，是語言學家推測出來的古老字形。');
 $('starnote').textContent=nt.join('');$('starnote').hidden=!nt.length;
 document.title=f.k+'｜字根樹｜高中英文參考詞彙表';
}
function chips(f,bs){var c=$('jump');c.innerHTML='';if(bs.length<2){c.hidden=true;return}c.hidden=false;
 bs.forEach(function(b,i){var x=H('button','jc',b.l);x.type='button';x.onclick=function(){if(i>=MAXB&&!(expanded||OPT.ans||OPT.flag)){expanded=true;draw(cur,false)}var t=ST.tags[i];if(t){var sv0=stage.querySelector('svg'),r=sv0.getBoundingClientRect(),k=r.width/W;window.scrollTo({top:window.scrollY+r.top+t.y*k-120,behavior:reduce?'auto':'smooth'})}};c.appendChild(x)})}
/* 列印：改成清單，不印中文、不印說明 */
function plist(f,bs){var p=$('plist');p.innerHTML='';p.appendChild(H('h2','',f.k+'　'+f.zh));bs.forEach(function(b){p.appendChild(H('h3','',b.l));p.appendChild(H('p','',b.i.map(function(i){return i[0]+(i[2]?' ●':'')+(i[3]?' ○':'')}).join('　'))) })}
/* ---------- 說明卡（畫面底部升起） ---------- */
var revealed=false;
function pick(w,o){
 lastTrigger=o;selW=w;revealed=false;RTM.markSeen(w);
 for(var k in plates){plates[k]._n.classList.remove('on');plates[k].setAttribute('aria-expanded','false')}
 if(o){o._n.classList.add('on','seen');o.setAttribute('aria-expanded','true');if(!reduce&&o._n.animate)o._n.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:320,easing:'ease-out'})}
 openSheet(w)}
function find(w){var fi=WM[w];if(fi==null)return null;var f=R[fi];for(var b=0;b<f.b.length;b++)for(var i=0;i<f.b[b].i.length;i++)if(f.b[b].i[i][0]===w)return {f:f,fi:fi,b:f.b[b],it:f.b[b].i[i]};return null}

/* ---------- 說明卡：歷屆試題中的這個單字 ---------- */
var CLN={gcz:'學測克漏字',zcz:'指考克漏字',tr:'中譯英'};
function xlink(txt,url){var a=H('a','xl',txt);a.href=url;a.target='_blank';a.rel='noopener';return a}
/* 一串列：最多先顯示 3 筆，其餘收進「另有 N 題」 */
function xlist(rows,mk){var ul=H('ul','xv'),more=null,rest=rows.length-3,u2=null;
 rows.forEach(function(r,ix){var li=mk(r);if(ix<3)ul.appendChild(li);else{if(!more){more=H('details','xm');more.appendChild(H('summary','','另有 '+rest+' 題'));u2=H('ul','xv');more.appendChild(u2)}u2.appendChild(li)}});
 var f=document.createDocumentFragment();f.appendChild(ul);if(more)f.appendChild(more);return f}
function examBlock(w,it){
 var e=it[9];if(!e)return null;var box=H('div','ex');box.appendChild(H('h3','exh','歷屆試題中的 '+w));
 var v=e.v||[],main=v.filter(function(r){return !r[4]}),rel=v.filter(function(r){return r[4]});
 main=main.filter(function(r){return r[2]==='a'}).concat(main.filter(function(r){return r[2]!=='a'}));
 if(main.length){var na=main.filter(function(r){return r[2]==='a'}).length;
  var nd=main.length-na,xq=[];if(na)xq.push('答案 '+na+' 題');if(nd)xq.push('誘答 '+nd+' 題');box.appendChild(H('p','xs','詞彙題：'+xq.join('、')));
  box.appendChild(xlist(main,function(r){var li=H('li','');li.appendChild(H('span','xr '+r[2],r[2]==='a'?'● 答案':'○ 誘答'));li.appendChild(xlink(r[0],r[1]));
   if(r[3].toLowerCase()!==w.toLowerCase())li.appendChild(H('span','xf','題目裡寫的是 '+r[3]));return li}))}
 if(rel.length){var forms=[];rel.forEach(function(r){if(forms.indexOf(r[3])<0)forms.push(r[3])});
  box.appendChild(H('p','xs','相關字形：'+forms.join('、')+'（是另一個單字，不算 '+w+' 本身）'));
  rel=rel.filter(function(r){return r[2]==='a'}).concat(rel.filter(function(r){return r[2]!=='a'}));
  box.appendChild(xlist(rel,function(r){var li=H('li','');if(forms.length>1)li.appendChild(H('b','xfm',r[3]));li.appendChild(H('span','xr2',r[2]==='a'?'答案':'誘答'));li.appendChild(xlink(r[0],r[1]));return li}))}
 var by={};(e.o||[]).forEach(function(r){(by[r[0]]=by[r[0]]||[]).push(r)});
 ['gcz','zcz','tr'].forEach(function(st){if(!by[st])return;var p=H('p','xo');p.appendChild(H('b','',CLN[st]+'　'));
  by[st].forEach(function(r,ix){if(ix)p.appendChild(document.createTextNode('、'));p.appendChild(xlink(r[1],r[2]));
   if(st!=='tr'&&r[3])p.appendChild(document.createTextNode(r[3]==='a'?'（答案）':'（誘答）'))});
  if(st==='tr')p.appendChild(document.createTextNode('（參考答案用到這個單字）'));
  box.appendChild(p)});
 return box}
var GN={1:'初級',2:'中級',3:'中高級'};
function lvTags(w){var L=window.RLV,o=[];if(!L)return o;if(Object.prototype.hasOwnProperty.call(L.g,w))o.push('英檢'+GN[L.g[w]]);if(L.t.indexOf(w)>=0)o.push('多益補充字表');return o}
var lastTrigger=null;
var curFb=null;
function dropFb(){if(curFb&&curFb.dispose)curFb.dispose();curFb=null}
function openSheet(w){
 var r=find(w);if(!r)return;sheet.inert=false;var it=r.it,f=r.f;dropFb();sheet.innerHTML='';sheet.classList.add('open');sheet.scrollTop=0;sheet.setAttribute('aria-hidden','false');document.body.classList.add('sh');
 var top=H('div','sh-top'),h=H('h2','',w);top.appendChild(h);
 var sp=H('span','sp');sp.dataset.spk=w;top.appendChild(sp);var kk=H('span','kk');kk.dataset.kk=w;top.appendChild(kk);
 var x=H('button','x','關閉');x.type='button';x.setAttribute('aria-label','關閉說明');x.onclick=closeSheet;top.appendChild(x);sheet.appendChild(top);
 var m=H('p','meta');m.appendChild(H('span','lv','第 '+it[1]+' 級'));
 if(it[2])m.appendChild(H('span','tg a','● 當過歷屆學測、指考（含聯考）詞彙題的答案'));
 if(it[3])m.appendChild(H('span','tg d','○ 當過歷屆學測、指考（含聯考）詞彙題的誘答'));
 if(!it[2]&&!it[3])m.appendChild(H('span','tg',it[9]&&it[9].v?'歷屆詞彙題沒有出現這個單字本身，只出現相關字形（見下方）':'沒當過歷屆詞彙題的答案或誘答'));
 var lt=lvTags(w);lt.forEach(function(x){m.appendChild(H('span','tg',x))});sheet.appendChild(m);
 var z=H('p','zh');
 if(OPT.mask&&!revealed){var rb=H('button','rev','先自己猜，再點這裡看中文');rb.type='button';rb.onclick=function(){revealed=true;openSheet(w)};z.appendChild(rb)}else z.textContent=it[4];
 sheet.appendChild(z);
 var hide=OPT.mask&&!revealed;
 if(!hide){var e=H('p','et');e.appendChild(H('b','',(it[7]==='origin'||String(it[5]).indexOf('+')<0)?'字源　':'拆解　'));
 var segs=it[5].split(/\s*\+\s*/),rt=f.k.toLowerCase().split(/[^a-z]+/).filter(Boolean);
 if(segs.length>1&&it[7]!=='origin'){segs.forEach(function(s,i){if(i)e.appendChild(document.createTextNode(' ＋ '));var tk=s.split(/[\s（(]/)[0].toLowerCase(),isr=rt.some(function(q){return tk===q||(q.length>2&&tk.indexOf(q)==0)});var sp2=H('span',isr?'root':'',s);e.appendChild(sp2)});
  if(it[5].indexOf('→')<0){var sn=pos(it[4]).split('；')[0];e.appendChild(document.createTextNode(' → '+sn))}}
 else e.appendChild(document.createTextNode(it[5]));
 sheet.appendChild(e)}
 if(it[8]&&WM[it[8]]!=null){var bl=H('p','ref');bl.appendChild(document.createTextNode('從 '));var bb=H('button','lnk',it[8]);bb.type='button';bb.onclick=function(){go(it[8])};bl.appendChild(bb);bl.appendChild(document.createTextNode(' 變來'));sheet.appendChild(bl)}
 var xb=examBlock(w,it);if(xb)sheet.appendChild(xb);
 var fb=RTM.button(w,true);curFb=fb;sheet.appendChild(fb);
 if(window.RES)RES.load().then(function(){var c=RES.chips(w);if(c&&sheet.contains(fb)&&sheet.getAttribute('aria-hidden')==='false')sheet.insertBefore(c,fb)}).catch(function(){});
 if(window.KK&&KK.ready)KK.ready.then(function(){sheet.querySelectorAll('[data-kk]').forEach(function(q){q.innerHTML=KK.html(q.dataset.kk)});sheet.querySelectorAll('[data-spk]').forEach(function(q){if(q.firstChild)return;var b=window.SPK&&SPK.el(q.dataset.spk);if(b)q.appendChild(b)})});
 else if(window.SPK)sheet.querySelectorAll('[data-spk]').forEach(function(q){var b=SPK.el(q.dataset.spk);if(b)q.appendChild(b)});
 x.focus({preventScroll:true});var pe=plates[w];if(pe&&pe.getBoundingClientRect){setTimeout(function(){var r=pe.getBoundingClientRect(),lim=window.innerHeight*.52;if(r.bottom>lim||r.top<110)window.scrollBy({top:r.bottom-lim+20,behavior:reduce?'auto':'smooth'})},30)}}
function closeSheet(){var had=sheet.contains(document.activeElement);dropFb();sheet.inert=true;sheet.classList.remove('open');sheet.setAttribute('aria-hidden','true');document.body.classList.remove('sh');selW='';for(var k in plates){plates[k]._n.classList.remove('on');plates[k].setAttribute('aria-expanded','false')}
 if(had&&lastTrigger&&lastTrigger.isConnected&&lastTrigger.focus)lastTrigger.focus({preventScroll:true})}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&sheet.classList.contains('open'))closeSheet()});
/* ---------- 切換家族、搜尋、選項 ---------- */
function show(fi,anim,hash){expanded=false;closeSheet();draw(fi,anim!==false);$('fam').value=fi;if(hash!==false){try{history.replaceState(null,'','#fam-'+R[fi].c)}catch(e){}}}
function go(w){var fi=WM[w];if(fi==null)return;expanded=true;selW=w;draw(fi,false);$('fam').value=fi;try{history.replaceState(null,'','#fam-'+R[fi].c)}catch(e){}
 var o=plates[w];if(o){pick(w,o);var el=o.getBoundingClientRect?o:o._n,r=el.getBoundingClientRect();window.scrollTo({top:window.scrollY+r.top-160})}}
function fc(){var n=RTM.count();$('fcount').textContent=n?'（已標記 '+n+' 個單字）':'';var m=RTM.warnText();$('mknote').textContent=m}
/* 標記改變（這一頁或另一頁）：只更新名牌的旗子；就算開著「只看我標記的字」，也不讓單字立刻消失，免得誤按就找不到 */
RTM.on(function(w){fc();for(var k in plates){if(w==null||k===w){plates[k]._n.classList.toggle('flag',RTM.isFlag(k));var pe=plates[k];if(pe._it)pe.setAttribute('aria-label',lab(k,pe._it))}}});
var fam=$('fam');R.forEach(function(f,i){var o=document.createElement('option');o.value=i;o.textContent=f.k+(f.part[1]>1?'（'+f.part[0]+'/'+f.part[1]+'）':'')+'　'+f.zh;fam.appendChild(o)});
fam.onchange=function(){show(+fam.value,true)};
var q=$('q'),msg=$('msg');
/* 變化形找原形：只處理 -s、-ies、-ed、-ied、-ing、-ly；排除字面巧合與另成一字的詞 */
var NOBASE={amends:1,proceeds:1,feed:1,considering:1,provided:1,mechanics:1,proceeding:1,calculating:1,accomplished:1,stunning:1,sporting:1,briefing:1,binding:1,economically:1};
function baseOf(v){if(NOBASE[v])return '';var o=[],t=function(x,r){if(v.length>x.length+1&&v.slice(-x.length)===x)o.push(v.slice(0,-x.length)+r)};
 t('ies','y');t('ied','y');t('es','');t('s','');t('ed','');t('ed','e');t('ing','');t('ing','e');t('ly','');t('ily','y');
 o.slice().forEach(function(x){if(/(.)\1$/.test(x))o.push(x.slice(0,-1))});
 for(var i=0;i<o.length;i++)if(o[i] in AL)return o[i];return ''}
function lvNote(v){var M=window.RLM,own=Object.prototype.hasOwnProperty,ls=[];if(M){if(own.call(M.g,v))ls.push('屬於英檢'+GN[M.g[v]]);if(M.t.indexOf(v)>=0)ls.push('在多益補充字表內')}return ls}
function lvLink(v,sv){var a=document.createElement('a');a.href='../wordlevel.html#w='+encodeURIComponent(v);a.textContent='到單字分級查詢看「'+sv+'」';a.style.cssText='display:inline-block;padding:10px 4px;margin-left:4px';msg.appendChild(a)}
function search(){var v=q.value.trim().toLowerCase();msg.textContent='';if(!v){closeSheet();msg.textContent='請輸入英文單字或字根。';q.focus();return}
 if(/[一-鿿]/.test(v)){closeSheet();msg.textContent='請輸入英文單字或字根（目前不能用中文搜尋）';return}
 v=v.replace(/\(/g,'（').replace(/\)/g,'）');
 if(v in AL){go(AL[v]);return}
 if(v in XA){msg.textContent=XR[v]?'「'+v+'」是另一個單字，不算 '+XA[v]+' 本身；顯示 '+XA[v]+' 所在的樹':'「'+v+'」是 '+XA[v]+' 的變化形，顯示 '+XA[v]+' 所在的樹';go(XA[v]);return}
 v=v.replace(/^\*+|-+$/g,'').replace(/^-+/,'');
 var rx=[];R.forEach(function(f,i){if(f.k.toLowerCase().split(/[^a-z]+/).indexOf(v)>=0)rx.push(i)});
 if(rx.length&&!(v in AL)){var l0=lvNote(v);msg.textContent=(l0.length?'「'+v+'」'+l0.join('、')+'，但字根樹沒有收這個單字。下面是字根 '+v+' 的樹'+(rx.length>1?'（共 '+rx.length+' 棵，可用上面的選單換另一棵）':'')+'。':'顯示 '+v+' 字根的樹'+(rx.length>1?'（這個字根共 '+rx.length+' 棵樹，可用上面的選單換另一棵）':''));if(l0.length)lvLink(v,v);show(rx[0],true);return}
 var M=window.RLM,own=Object.prototype.hasOwnProperty;
 /* 英檢、多益的字只以變化形出現（accepted、flooding…）：帶到原形的樹 */
 if(M&&(own.call(M.g,v)||M.t.indexOf(v)>=0)){var bs=baseOf(v);if(bs){msg.textContent='「'+v+'」'+lvNote(v).join('、')+'，由 '+bs+' 變化而來。下面顯示 '+bs+' 所在的樹和說明，說明裡的級別是 '+bs+' 的。';lvLink(v,v);go(AL[bs]);setTimeout(function(){window.scrollTo(0,0)},60);return}}
 var ls=lvNote(v);
 var sv=v.length>40?v.slice(0,40)+'…':v;
 if(ls.length){closeSheet();msg.textContent='「'+sv+'」'+ls.join('、')+'，但字根樹沒有收這個單字。字根樹收的是大考中心詞彙表拆得出字根的單字，以第 2 到 6 級為主。';lvLink(v,sv);return}
 var hit=Object.keys(AL).filter(function(w){return w.indexOf(v)==0})[0];hit=hit&&AL[hit];if(hit){msg.textContent='顯示 '+hit+' 所在的樹';go(hit);return}
 closeSheet();msg.textContent='字根樹沒有收「'+sv+'」。字根樹收的是大考中心詞彙表拆得出字根的單字，以第 2 到 6 級為主；也請檢查一下拼字，或到字根家族表查查。'}
q.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();search()}};$('go').onclick=search;
[['o-mask','mask'],['o-ans','ans'],['o-flag','flag']].forEach(function(p){var c=$(p[0]);c.checked=!!OPT[p[1]];c.onchange=function(){OPT[p[1]]=c.checked?1:0;RTM.saveOpt(OPT);if(p[1]==='mask'){if(selW)openSheet(selW)}else draw(cur,false)}});
window.addEventListener('hashchange',function(){var i=fromHash();if(i>=0)show(i,true,false)});
var TM={};R.forEach(function(f,i){if(!(f.t in TM))TM[f.t]=i});
function fromHash(){var h=location.hash,m=h.match(/^#fam-(.+)$/),n=h.match(/^#t(\d+)$/);return m&&m[1] in CM?CM[m[1]]:n&&+n[1] in TM?TM[+n[1]]:-1}
var fi0=Math.max(0,fromHash());
fc();show(fi0,true,false);
function fromWord(){var m=location.hash.match(/^#w-(.+)$/);if(!m)return;var w='';try{w=decodeURIComponent(m[1])}catch(e){return}q.value=w.toLowerCase();search()}
fromWord();
window.addEventListener('hashchange',fromWord);
/* 樹不在畫面內時，暫停落葉 */
if('IntersectionObserver' in window){new IntersectionObserver(function(es){stage.classList.toggle('off',!es[0].isIntersecting)}).observe(stage)}
})();
