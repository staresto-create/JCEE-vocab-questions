/* 選介系詞點選練習（動詞＋介系詞、形容詞＋介系詞兩頁共用）。句子取自頁面上的歷屆試題例句；o 的第一個是答案。 */
(function(){
var SETS={
 "verb": [
  {
   "s": "Her incredible story and superior swimming skills won her the opportunity to participate ___ the Olympic Games.",
   "o": [
    "in",
    "to",
    "of"
   ],
   "tip": "participate in + 活動：參加",
   "zh": "她不凡的故事和過人的游泳實力，讓她有機會參加奧運。",
   "src": "學測 111 年・混合題",
   "url": "https://staresto-create.github.io/mixed-format/?hl=participate%20in#p-MX111"
  },
  {
   "s": "In 1904, she patented her Landlord’s Game, which consisted ___ a circuit of streets and landmarks for sale.",
   "o": [
    "of",
    "by",
    "from"
   ],
   "tip": "consist of：由……組成",
   "zh": "1904 年，她為自己的「地主遊戲」申請到專利，這個遊戲由一圈可以買賣的街道和地標組成。",
   "src": "學測 110 年試辦考試・閱讀測驗",
   "url": "https://staresto-create.github.io/reading-comprehension/p/g110tp2.html#hl=consisted%20of"
  },
  {
   "s": "The shop focuses ___ selling various “good goods” that showcase the skill and spirit of neighborhood artisans.",
   "o": [
    "on",
    "at",
    "to"
   ],
   "tip": "focus on：專注於，後面接動詞要用 V-ing",
   "zh": "這家店主打販售各種「好物」，展現社區工匠的手藝和精神。",
   "src": "學測 115 年・混合題",
   "url": "https://staresto-create.github.io/mixed-format/?hl=focuses%20on#p-MX115"
  },
  {
   "s": "Plants and animals in some deserts must cope ___ a climate of extremes—freezing winters and very hot summers.",
   "o": [
    "with",
    "to",
    "from"
   ],
   "tip": "cope with + 困難：應付",
   "zh": "有些沙漠的動植物必須應付極端的氣候：冬天嚴寒，夏天酷熱。",
   "src": "指考 105 年・詞彙題",
   "url": "https://staresto-create.github.io/JCEE-vocab-questions/zhikao/#q-ZK0068"
  },
  {
   "s": "Global demand for African-inspired fashion has led ___ incredible sales for some African designers and brands.",
   "o": [
    "to",
    "for",
    "at"
   ],
   "tip": "lead to：導致、帶來（led 是過去式和過去分詞）",
   "zh": "全球對非洲風格時尚的需求，為一些非洲設計師和品牌帶來驚人的銷售量。",
   "src": "指考 108 年・克漏字",
   "url": "https://staresto-create.github.io/zhikao-cloze-test/#set-Z108_11,Z108_12,Z108_13,Z108_14,Z108_15|%E7%89%87%E8%AA%9E%E5%8B%95%E8%A9%9E"
  },
  {
   "s": "People with high self-esteem are not hurt by criticism; they do not regard criticism ___ personal rejection.",
   "o": [
    "as",
    "for",
    "like"
   ],
   "tip": "regard A as B：把 A 看成 B",
   "zh": "高自尊的人不會因為批評而受傷，他們不會把批評看成是在否定自己這個人。",
   "src": "學測 83 年・克漏字",
   "url": "https://staresto-create.github.io/grammar-cloze-test/q/g83-29-2/"
  }
 ],
 "adj": [
  {
   "s": "Most businessmen are more interested ___ the commercial success of their products than their educational values.",
   "o": [
    "in",
    "at",
    "for"
   ],
   "tip": "be interested in：對……有興趣",
   "zh": "大多數生意人比較在意產品能不能賺錢，而不是產品的教育價值。",
   "src": "學測 91 年・詞彙題",
   "url": "https://staresto-create.github.io/JCEE-vocab-questions/gsat/#q-V0124"
  },
  {
   "s": "Although Capoeira appears dancelike, many of its basic techniques are similar ___ those in other martial arts.",
   "o": [
    "to",
    "with",
    "as"
   ],
   "tip": "be similar to：和……相似",
   "zh": "卡波耶拉雖然看起來像舞蹈，許多基本技巧卻和其他武術很相似。",
   "src": "學測 106 年・閱讀測驗",
   "url": "https://staresto-create.github.io/reading-comprehension/p/g106p2.html#hl=similar%20to"
  },
  {
   "s": "There was plenty of landscape for him to paint in America, much different ___ his hometown.",
   "o": [
    "from",
    "of",
    "with"
   ],
   "tip": "be different from：和……不同",
   "zh": "美國有許多風景可以讓他畫，和他的家鄉很不一樣。",
   "src": "學測 113 年・閱讀測驗",
   "url": "https://staresto-create.github.io/reading-comprehension/p/g113p2.html#hl=different%20from"
  },
  {
   "s": "This popular beach destination is now famous ___ its white sand beaches, slender palms, and turquoise seas.",
   "o": [
    "for",
    "of",
    "by"
   ],
   "tip": "be famous for：以……聞名",
   "zh": "這個熱門的海灘景點現在以白沙灘、修長的棕櫚樹和藍綠色的海水聞名。",
   "src": "學測 112 年・閱讀測驗",
   "url": "https://staresto-create.github.io/reading-comprehension/p/g112p3.html#hl=famous%20for"
  },
  {
   "s": "Perhaps most of us are familiar ___ the saying “Laugh and the world laughs with you, weep and you weep alone.”",
   "o": [
    "with",
    "of",
    "about"
   ],
   "tip": "be familiar with：熟悉",
   "zh": "大概我們大多數人都聽過這句話：「你笑，全世界跟著你笑；你哭，就只有你自己哭。」",
   "src": "學測 87 年・克漏字",
   "url": "https://staresto-create.github.io/grammar-cloze-test/#set-G87_31_2,G87_32_2,G87_33_2,G87_34_2,G87_35_2,G87_36_2,G87_37_2,G87_38_2,G87_39_2,G87_40_2|%E7%89%87%E8%AA%9E%E5%8B%95%E8%A9%9E"
  },
  {
   "s": "We all know that too much stress is not good ___ our health, but too little is not ideal, either.",
   "o": [
    "for",
    "to",
    "at"
   ],
   "tip": "be good for：對……有益",
   "zh": "我們都知道壓力太大對健康不好，但壓力太小也不理想。",
   "src": "指考 110 年・克漏字",
   "url": "https://staresto-create.github.io/zhikao-cloze-test/#set-Z110_12,Z110_14,Z110_15,Z110_11,Z110_13|%E7%89%87%E8%AA%9E%E5%8B%95%E8%A9%9E"
  }
 ]
};
var me=document.currentScript, set=SETS[me.getAttribute('data-set')], lede=document.querySelector('.lede');
if(!set||!lede) return;
var css=document.createElement('style');
css.textContent=[
'.pp-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 1.2rem}',
'.pp-tabs button{font:inherit;font-size:1rem;font-weight:700;min-height:48px;border:2px solid var(--ad-vcrimson-border);border-radius:6px;background:var(--ad-vpapercard-bg);color:var(--ad-vcrimson-fg);cursor:pointer}',
'.pp-tabs button[aria-pressed=true]{background:var(--crimson);color:#fff}',
'.pp-hide{display:none !important}',
'.pp-num{font-size:.85rem;color:var(--ad-vinksoft-fg);margin:0 0 .4rem}',
'.pp-s{font-family:var(--serif);font-size:1.25rem;line-height:1.75;margin:0 0 .9rem}',
'.pp-b{display:inline-block;min-width:3.2em;text-align:center;border-bottom:2px solid var(--ad-vink-border);font-weight:700}',
'.pp-b.ok{color:var(--ad-vsage-fg);border-color:var(--sage)}',
'.pp-opts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
'.pp-opts button{font-family:var(--serif);font-size:1.3rem;min-height:56px;border:1px solid var(--ad-vink-border);border-radius:8px;background:var(--ad-vpapercard-bg);color:var(--ad-vink-fg);cursor:pointer;touch-action:manipulation}',
'.pp-opts button:disabled,.pp-opts button[aria-disabled=true]{cursor:default;opacity:.55}',
'.pp-s:focus,#ppPanel h2:focus{outline:none}',
'.pp-opts button.no{opacity:1;text-decoration:line-through;color:var(--ad-vcrimson-fg);border-color:var(--ad-vcrimson-border);background:var(--ad-xF7ECE8-bg)}',
'.pp-opts button.ok{opacity:1;font-weight:700;border:2px solid var(--sage);background:var(--ad-vsagesoft-bg);color:var(--ad-vsage-fg)}',
'.pp-msg{font-weight:700;margin:.8rem 0 0;min-height:1.7em}',
'.pp-exp p{margin:.3rem 0}.pp-exp .zh{font-size:.95rem}.pp-exp a{color:var(--ad-vcrimson-fg);font-size:.85rem}',
'.pp-go{display:block;width:100%;font:inherit;font-size:1.05rem;font-weight:700;min-height:52px;margin-top:.8rem;border:0;border-radius:8px;background:var(--crimson);color:#fff;cursor:pointer}',
'.pp-go.sub{background:transparent;color:var(--ad-vcrimson-fg);border:1px solid var(--ad-vcrimson-border)}',
'@media print{.pp-tabs,#ppPanel{display:none !important}.pp-hide{display:block !important}}'
].join('');
document.head.appendChild(css);
function el(t,c,x){var e=document.createElement(t); if(c)e.className=c; if(x!=null)e.textContent=x; return e;}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
var tabs=el('div','pp-tabs'), bList=el('button',null,'看用法清單'), bPlay=el('button',null,'點選練習（'+set.length+' 題）');
bList.type=bPlay.type='button'; tabs.appendChild(bList); tabs.appendChild(bPlay);
var panel=el('section','card pp-hide'); panel.id='ppPanel';
lede.after(tabs); tabs.after(panel);
var others=[]; for(var n=panel.nextElementSibling;n;n=n.nextElementSibling){ if(n.tagName!=='FOOTER') others.push(n); }
var q=[],i=0,first=0,missed=[],started=false,shown=0;
tabs.setAttribute('role','group'); tabs.setAttribute('aria-label','清單或練習'); panel.setAttribute('aria-label','點選練習');
function toTop(){ tabs.scrollIntoView({block:'start'}); }
function focusQ(){ var h=panel.querySelector('.pp-s,h2'); if(h) h.focus({preventScroll:true}); }
function start(list){q=mix(list);i=0;first=0;missed=[];started=true;show();}
function show(){
  panel.textContent='';
  var it=q[i], parts=it.s.split('___'), erred=false;
  panel.appendChild(el('p','pp-num','第 '+(i+1)+' 題，共 '+q.length+' 題・選出正確的介系詞'));
  var s=el('p','pp-s'); s.lang='en'; s.tabIndex=-1; var b=el('span','pp-b','\u00a0');
  s.append(parts[0],b,parts[1]); panel.appendChild(s);
  var box=el('div','pp-opts'), msg=el('p','pp-msg'), exp=el('div','pp-exp'); msg.setAttribute('role','status');
  mix(it.o).forEach(function(v){
    var btn=el('button',null,v); btn.type='button'; btn.lang='en';
    btn.onclick=function(){
      if(Date.now()-shown<400||btn.getAttribute('aria-disabled')==='true') return;
      if(v!==it.o[0]){ erred=true; btn.classList.add('no'); btn.setAttribute('aria-disabled','true'); msg.textContent='✗ '+v+' 不對，再選一次'; return; }
      box.querySelectorAll('button').forEach(function(x){x.disabled=true;}); btn.classList.add('ok');
      b.textContent=v; b.classList.add('ok'); msg.textContent='✓ 答對了';
      if(erred) missed.push(it); else first++;
      exp.appendChild(el('p',null,it.tip)); exp.appendChild(el('p','zh',it.zh));
      var p=el('p'), a=el('a',null,'看原題：'+it.src); a.href=it.url; a.target='_blank'; a.rel='noopener'; p.appendChild(a); exp.appendChild(p);
      var go=el('button','pp-go',i+1<q.length?'下一題':'看成績'); go.type='button';
      var ready=Date.now();
      go.onclick=function(){ if(Date.now()-ready<400) return; i++; if(i<q.length) show(); else done(); toTop(); focusQ(); };
      exp.appendChild(go); go.focus({preventScroll:true}); go.scrollIntoView({block:'nearest'});
    };
    box.appendChild(btn);
  });
  panel.append(box,msg,exp);
  shown=i?Date.now():0;
}
function done(){
  panel.textContent='';
  var h=el('h2',null,'做完了'); h.tabIndex=-1; panel.appendChild(h);
  var ready=Date.now();
  panel.appendChild(el('p',null,q.length+' 題中，第一次就答對 '+first+' 題。'));
  if(missed.length){ var m=missed.slice(), r=el('button','pp-go','只重做剛才選錯的 '+m.length+' 題'); r.type='button'; r.onclick=function(){ if(Date.now()-ready<400) return; start(m); toTop(); focusQ(); }; panel.appendChild(r); }
  var a=el('button','pp-go sub',set.length+' 題全部再做一次'); a.type='button'; a.onclick=function(){ if(Date.now()-ready<400) return; start(set); toTop(); focusQ(); }; panel.appendChild(a);
}
function mode(play){
  bPlay.setAttribute('aria-pressed',play); bList.setAttribute('aria-pressed',!play);
  panel.classList.toggle('pp-hide',!play);
  others.concat(lede,[].slice.call(document.querySelectorAll('footer'))).forEach(function(x){x.classList.toggle('pp-hide',play);});
  if(play&&!started) start(set);
}
bList.onclick=function(){mode(false); if(location.hash==='#practice') history.replaceState(null,'',location.pathname+location.search);};
bPlay.onclick=function(){mode(true); history.replaceState(null,'','#practice'); toTop();};
window.addEventListener('hashchange',function(){ if(location.hash==='#practice'){mode(true); toTop();} else if(!location.hash) mode(false); });
mode(location.hash==='#practice');
})();
