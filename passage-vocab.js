/* 文章生字表（共用）：把一段英文文章依詞彙表覆蓋清單分級，產生「這一篇的生字表」。
 * 字形還原、分級與中文意思的做法和 cards/mark.html（貼上文章查單字）相同；
 * 詞彙表以外的字、詞彙表裡還沒有中文的字，中文放在 lexicon/passage_gloss.json。資料在使用時才下載。
 * 用法：PV.html(文章字串或字串陣列, {th:4}) 回傳 Promise，內容是 <details> 的 HTML。
 * cards/mark.html（貼上文章查單字）也用同一套：PV.load() 讀完資料後，PV.analyze(文章)、PV.glossOf(字)、PV.ctx()。
 * 中文：一字多義 → 共用字表 → 詞彙表出現過的釋義 → lexicon/passage_gloss.json；音標：全站 kk_data.json（kk.js）。 */
(function(){
'use strict';
var BASE=(function(){var s=document.currentScript&&document.currentScript.src;return s?s.slice(0,s.lastIndexOf('/')+1):'';})();
/* 教材標記連結（同 tb-link.js） */
var PVBASE=(function(){var s=document.currentScript;return s&&s.src?s.src.replace(/[^\/]*(\?.*)?$/,''):'';})();
(function(){if(document.head&&!document.getElementById('tblcss')){var s=document.createElement('style');s.id='tblcss';s.textContent='a.tbl{color:inherit;text-underline-offset:3px;display:inline-block;padding:10px 2px;margin:-10px 0}';document.head.appendChild(s);}})();
if(!window.TBL){(function(){function esc2(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function html(text,base){
 base=base||'';
 return esc2(text).replace(/(龍|乙115|乙|甲|核) ((?:B\d[LRU]\d+△?(?:、)?)+)/g,function(all,tag,codes){
  var out=codes.split('、').map(function(c){
   var m=/^B(\d)([LRU])(\d+)(△?)$/.exec(c);if(!m)return c;
   var b=+m[1],k=m[2],n=+m[3],href='',tip='';
   if(tag==='龍'){href=base+'textbook/longteng.html#b'+b+'-l'+(k==='R'?9+n:n);tip='到龍騰第 '+b+' 冊'+(k==='R'?' Review '+n:' Lesson '+n);}
   else if(tag==='核'){if(b>=3&&b<=6){href=base+'core-vocab-'+b+'.html#u'+n;tip='到《核心字彙》第 '+b+' 冊 Unit '+n;}}
   else{/* 三民：sanmin.html#b索引-u單元；索引：乙版第 1–5 冊＝0–4，乙版 115 改版（只有第 1 冊）＝5，甲版第 1–5 冊＝6–10 */
    var si=tag==='乙'?b-1:tag==='甲'?5+b:(tag==='乙115'&&b===1?5:-1);
    if(si>=0){href=base+'textbook/sanmin.html#b'+si+'-u'+n;tip='到三民'+(tag==='甲'?'甲版':tag==='乙'?'乙版':'乙版 115 改版')+'第 '+b+' 冊 Unit '+n;}
   }
   return href?'<a class="tbl" href="'+href+'" title="'+tip+'">'+c+'</a>':c;
  }).join('、');
  return tag+' '+out;
 });
}
window.TBL={html:html};})();}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
var D=null, IDX={}, ROWS=[], GROUP={}, POLY={}, LEX={}, EX={}, TB=null, CV=null, loading=null;
/* 不規則變化 */
var IRR={fined:'fine',was:'be',were:'be',been:'be',being:'be',am:'be',is:'be',are:'be',had:'have',has:'have',having:'have',did:'do',done:'do',does:'do',doing:'do',went:'go',gone:'go',goes:'go',going:'go',made:'make',said:'say',took:'take',taken:'take',came:'come',saw:'see',seen:'see',got:'get',gotten:'get',gave:'give',given:'give',knew:'know',known:'know',thought:'think',found:'find',told:'tell',felt:'feel',left:'leave',kept:'keep',began:'begin',begun:'begin',brought:'bring',bought:'buy',built:'build',caught:'catch',chose:'choose',chosen:'choose',drew:'draw',drawn:'draw',drove:'drive',driven:'drive',ate:'eat',eaten:'eat',fell:'fall',fallen:'fall',flew:'fly',flown:'fly',forgot:'forget',forgotten:'forget',grew:'grow',grown:'grow',heard:'hear',held:'hold',lay:'lie',lain:'lie',led:'lead',lost:'lose',meant:'mean',met:'meet',paid:'pay',ran:'run',rode:'ride',ridden:'ride',rose:'rise',risen:'rise',sang:'sing',sung:'sing',sat:'sit',slept:'sleep',spoke:'speak',spoken:'speak',spent:'spend',stood:'stand',swam:'swim',swum:'swim',taught:'teach',threw:'throw',thrown:'throw',understood:'understand',woke:'wake',woken:'wake',wore:'wear',worn:'wear',wrote:'write',written:'write',broke:'break',broken:'break',hid:'hide',hidden:'hide',shook:'shake',shaken:'shake',stole:'steal',stolen:'steal',sold:'sell',sent:'send',shot:'shoot',sought:'seek',lent:'lend',bent:'bend',dealt:'deal',dug:'dig',fed:'feed',fought:'fight',hung:'hang',laid:'lay',lit:'light',won:'win',wound:'wind',men:'man',women:'woman',children:'child',people:'person',feet:'foot',teeth:'tooth',mice:'mouse',geese:'goose',better:'good',best:'good',worse:'bad',worst:'bad',more:'much',most:'much',less:'little',least:'little',farther:'far',further:'far',elder:'old',eldest:'old',lives:'life',wives:'wife',knives:'knife',wolves:'wolf',leaves:'leaf',halves:'half',shelves:'shelf',thieves:'thief',loaves:'loaf',selves:'self',analyses:'analysis',crises:'crisis',phenomena:'phenomenon',criteria:'criterion',data:'datum',bacteria:'bacterium',became:'become',ripest:'ripe',riper:'ripe',bred:'breed',blown:'blow',blew:'blow',drank:'drink',drunk:'drink',shown:'show',torn:'tear',tore:'tear',sprung:'spring',sprang:'spring',struck:'strike',undone:'undo',undid:'undo',frozen:'freeze',froze:'freeze',withdrawn:'withdraw',withdrew:'withdraw',cannot:'can',sped:'speed',strung:'string',overthrew:'overthrow',burnt:'burn',arose:'arise',arisen:'arise',bitten:'bite',borne:'bear',born:'bear',bled:'bleed',burst:'burst',clung:'cling',crept:'creep',dwelt:'dwell',fled:'flee',flung:'fling',forbade:'forbid',forbidden:'forbid',foresaw:'foresee',foreseen:'foresee',forgave:'forgive',forgiven:'forgive',knelt:'kneel',leapt:'leap',overcame:'overcome',rang:'ring',rebuilt:'rebuild',retold:'retell',rewrote:'rewrite',rewritten:'rewrite',sank:'sink',sunk:'sink',shone:'shine',shrank:'shrink',shrunk:'shrink',slid:'slide',stuck:'stick',stung:'sting',swept:'sweep',swore:'swear',sworn:'swear',swung:'swing',undertook:'undertake',undertaken:'undertake',wove:'weave',woven:'weave',wept:'weep',wrung:'wring',overtook:'overtake',overtaken:'overtake',awoke:'awake',awoken:'awake',strove:'strive',strode:'stride',misled:'mislead',mimicked:'mimic',mimicking:'mimic'};
var PLACE={};'taiwan taiwanese france paris germany berlin italy rome spain madrid portugal britain england english london scotland ireland wales netherlands dutch belgium switzerland swiss austria vienna sweden swedish norway norwegian denmark danish finland finnish iceland russia russian moscow ukraine ukrainian poland polish greece greek turkey turkish egypt egyptian israel iran iraq syria lebanon india indian pakistan bangladesh nepal tibet china chinese beijing shanghai taipei taichung kaohsiung tainan hsinchu taoyuan keelung hualien taitung penghu kinmen matsu hongkong macau japan japanese tokyo osaka kyoto korea korean seoul vietnam vietnamese thailand thai bangkok singapore malaysia malaysian indonesia indonesian jakarta philippines filipino manila cambodia laos myanmar mongolia mongolian asia asian europe european africa african america american canada canadian toronto vancouver mexico mexican brazil brazilian argentina chile peru colombia cuba australia australian sydney melbourne oceania zealand antarctica arctic pacific atlantic mediterranean nigeria kenya ethiopia morocco ghana california texas florida hawaii alaska york chicago boston seattle washington francisco angeles vegas'.split(' ').forEach(function(x){PLACE[x]=1;});
var BASIC={};'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety fourth fifth sixth seventh eighth ninth tenth could might should would ought does did monday tuesday wednesday thursday friday saturday sunday january february april june july august september october november december according mr mrs ms dr ok oh hi bye ones tens hundreds thousands cm kg km mm ml co non anti pre pro th st nd rd'.split(' ').forEach(function(w){BASIC[w]=1;});
var SKIP={};
/* 詞彙表沒有單獨收的常用片語字（according to），不要還原成第 5 級的 accord */
var NOLEM={according:1,insure:1,discord:1,impale:1,inhere:1,distill:1,instill:1,inflate:1,dispatch:1,disposition:1};  /* distill 不是 dis＋till、instill 不是 in＋still、inflate 不是 in＋flat，後兩個同理 */
/* 還原時會抓錯原字的字：historically 是 historical 不是 historic；disgraceful(ly) 是 disgrace 不是 graceful */
var OWN={historically:'historical',disgraceful:'disgrace',disgracefully:'disgrace'};
/* 文章裡的人名（Saint Phalle、Foster’s rule 等），不當一般單字 */
var NAMES=/Saint Phalle|J\. Bristol Foster|Foster['’]s rule|Mrs\. Tuck|Grace Wambui/g;
var DBL=/([b-df-hj-np-tv-z])\1$/;
function setup(rows){
  ROWS=rows;
  var i,r,k;
  for(i=0;i<rows.length;i++){
    r=rows[i]; k=r[6]||r[0];
    var g=GROUP[k]||(GROUP[k]={st:2,tested:[],gloss:'',pos:r[2]});
    if(r[3]<g.st)g.st=r[3];
    if(r[4]&&r[4].length)g.tested=g.tested.concat(r[4]);
    if(!g.gloss&&r[5])g.gloss=r[5];
    var f=r[0].toLowerCase();
    if(!IDX[f]||r[1]<rows[IDX[f]-1][1])IDX[f]=i+1;
  }
}
function look(f){var i=IDX[f];return i?ROWS[i-1]:null;}
var CVC=/(^|[^aeiou])[aeiou][^aeiouwxy]$/;
function cands(t){
  var c=[],n=t.length;
  if(IRR[t])c.push(IRR[t]);
  if(n>3&&/ies$/.test(t))c.push(t.slice(0,-3)+'y');
  if(n>2&&/(s|x|z|ch|sh)es$/.test(t))c.push(t.slice(0,-2));
  if(n>4&&/oes$/.test(t))c.push(t.slice(0,-2));
  if(n>2&&/s$/.test(t))c.push(t.slice(0,-1));
  if(n>3&&/ied$/.test(t))c.push(t.slice(0,-3)+'y');
  if(n>2&&/ed$/.test(t)){var b=t.slice(0,-2);if(CVC.test(b)){c.push(b+'e');c.push(b);}else{c.push(b);c.push(b+'e');}if(DBL.test(b))c.push(b.slice(0,-1));}
  if(n>4&&/ing$/.test(t)){var s=t.slice(0,-3);if(CVC.test(s)){c.push(s+'e');c.push(s);}else{c.push(s);c.push(s+'e');}if(DBL.test(s))c.push(s.slice(0,-1));if(/ying$/.test(t))c.push(t.slice(0,-4)+'ie');}
  if(n>3&&/ier$/.test(t))c.push(t.slice(0,-3)+'y');
  if(n>3&&/iest$/.test(t))c.push(t.slice(0,-4)+'y');
  if(n>3&&/er$/.test(t)){var e=t.slice(0,-2);c.push(e);c.push(e+'e');if(DBL.test(e))c.push(e.slice(0,-1));}
  if(n>4&&/est$/.test(t)){var e2=t.slice(0,-3);c.push(e2);c.push(e2+'e');if(DBL.test(e2))c.push(e2.slice(0,-1));}
  if(n>4&&/ily$/.test(t))c.push(t.slice(0,-3)+'y');
  if(n>5&&/ically$/.test(t)){c.push(t.slice(0,-4));c.push(t.slice(0,-2));}
  if(n>4&&/ably$|ibly$/.test(t))c.push(t.slice(0,-1)+'e');
  if(n>4&&/lly$/.test(t))c.push(t.slice(0,-1));
  if(n>3&&/ly$/.test(t)){c.push(t.slice(0,-2));c.push(t.slice(0,-2)+'le');}
  if(n>6&&/iness$/.test(t))c.push(t.slice(0,-5)+'y');
  if(n>5&&/ness$/.test(t))c.push(t.slice(0,-4));
  return c;
}
function lemma0(t){
  if(look(t))return t;
  var c=cands(t);
  for(var i=0;i<c.length;i++)if(okBase(t,c[i],c))return c[i];
  return null;
}
/* 字形還原的把關：-ly 只接形容詞或副詞（belly 不是 bell、heavenly 不是 heaven）；-s 不拆 ss 結尾的字（hiss 不是 his）；
   -er、-est 只接形容詞或副詞（比較級、最高級：finer 是 fine）；-er 結尾的人物名詞（developer、explorer）詞彙表依〈編輯原則〉(11) 另外列入，沒列的就不併到動詞。 */
function okBase(t,c,cs){
  var r=look(c);if(!r||c.length<2)return false;
  var adj=/adj|adv/.test(r[2]);
  if(/ly$/.test(t)&&!adj)return false;
  if(/ss$/.test(t)&&c===t.slice(0,-1))return false;
  if(/(er|est)$/.test(t)&&!adj&&!IRR[t]&&!(EX[t]&&EX[t].s))return false;  /* s=1 是人工確認過「詞彙表裡算在原字底下」的字（scanner、bidder），不受這條限制 */
  return true;
}
function lemma(t){
  /* am、being 在文章裡幾乎都是 be 的變化形（I am、is being），不是「上午」「生物」；先還原成 be，其他同形字（found、left、rose…）詞義兩可，維持原樣並在中文裡註明過去式 */
  if((t==='am'||t==='being')&&look(IRR[t]))return IRR[t];
  if(look(t))return t;
  if(OWN[t]&&look(OWN[t]))return OWN[t];
  var c=cands(t);
  for(var i=0;i<c.length;i++)if(okBase(t,c[i],c))return c[i];
  if(NOLEM[t]||c.some(function(x){return NOLEM[x];}))return null;
  /* 否定字首：依詞彙表〈編輯原則〉算回原字；un-、in-、im-、il-、ir-、non- 只接形容詞或副詞，dis- 不限詞性 */
  var P=['un','in','im','il','ir','non','dis'];
  for(var j=0;j<P.length;j++){
    var p=P[j];
    if(t.indexOf(p)!==0||t.length-p.length<4)continue;
    var rest=t.slice(p.length),rl=lemma0(rest);
    if(!rl)continue;
    var rr=look(rl);
    if(p==='dis'||/adj|adv/.test(rr[2]))return rl;
  }
  return null;
}

function analyze(text){
  var raw=text;
  text=text.replace(NAMES,function(x){return x.replace(/./g,' ');});
  text=text.replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|(?:https?:\/\/|www\.)[^\s)]+/g,function(x){return x.replace(/./g,' ');});
  var re=/T-shirt|[A-Za-z\u00C0-\u024F]+/g, m, toks=[], props={};
  function atStart(pos){
    var j=pos-1;
    while(j>=0&&/[\s"'“”‘’(\[\-—]/.test(text.charAt(j)))j--;
    return j<0||/[.!?:;…\n]/.test(text.charAt(j))||/\n/.test(text.slice(j+1,pos));
  }
  while((m=re.exec(text))){
    var w=m[0], p=m.index, prev=text.charAt(p-1), nx=text.slice(p+w.length,p+w.length+2);
    var o={w:w,p:p,len:w.length,kind:'skip'};
    var apos=/['’]/;
    if(apos.test(prev)&&/^(s|t|re|ve|ll|d|m)$/i.test(w)){toks.push(o);continue;}
    if(apos.test(nx.charAt(0))&&/^t/i.test(nx.charAt(1))&&/n$/i.test(w)){toks.push(o);continue;}
    var low=w.toLowerCase();
    if(w==='I'||w.length<2){toks.push(o);continue;}
    if(/[0-9]/.test(prev)){toks.push(o);continue;}
    if(/[^\x00-\x7F]/.test(w)||SKIP[low]){o.kind='prop';toks.push(o);continue;}
    var lm=NOLEM[low]?null:lemma(low);
    if(EX[low]&&EX[low].x){var bb=EX[low].b,lb=bb&&lemma(bb);if(lb){o.kind='list';o.lm=lb;}else{o.kind='out';o.cap=false;}toks.push(o);continue;}
    var cap=/^[A-Z]/.test(w), allcap=(w===w.toUpperCase());
    if(lm){o.kind='list';o.lm=lm;}
    else if(BASIC[low]){o.kind='skip';}
    else if(PLACE[low]){o.kind='prop';}
    else if(allcap){o.kind='skip';}
    else if(cap&&!atStart(p)){o.kind='prop';props[low]=1;}
    else{o.kind='out';o.cap=cap;}
    toks.push(o);
  }
  var i,o2;
  for(i=0;i<toks.length;i++){o2=toks[i];if(o2.kind==='out'&&o2.cap&&props[o2.w.toLowerCase()])o2.kind='prop';}
  /* 句首的字不在詞彙表、後面緊接著另一個大寫開頭的字（French President、Emmanuel Macron），當成專有名詞 */
  for(i=0;i<toks.length-1;i++){
    o2=toks[i];var nx2=toks[i+1];
    if(o2.kind==='out'&&o2.cap&&/^[A-Z]/.test(nx2.w)&&/^[ \t]+$/.test(text.slice(o2.p+o2.len,nx2.p)))o2.kind='prop';
  }
  /* 彙整 */
  var by={},order=[];
  for(i=0;i<toks.length;i++){
    o2=toks[i]; if(o2.kind!=='list'&&o2.kind!=='out')continue;
    var lw=o2.w.toLowerCase();
    /* s=1：這個字形在詞彙表裡算在原字底下（級別照原字），但意思和原字不同（scanner 不是 scan、unfortunately 不是 fortunate），
       所以自成一列、用補充字表的中文，不借原字的釋義 */
    var key=o2.kind==='list'?((EX[lw]&&EX[lw].s)?lw:o2.lm):((EX[lw]&&EX[lw].b)||exSing(lw)||lw);
    var e=by[key];
    if(!e){
      e={key:key,out:o2.kind==='out',n:0,forms:{},first:i};
      if(!e.out){var r=look(o2.lm);e.lv=r[1];e.pos=r[2];e.row=r;e.grp=GROUP[r[6]||r[0]];}
      by[key]=e;order.push(e);
    }
    e.n++; e.forms[o2.w.toLowerCase()]=1; o2.e=e; o2.fi=i;
  }
  var cnt=0;for(i=0;i<toks.length;i++)if(toks[i].kind!=='skip')cnt++;
  return {text:text,raw:raw,toks:toks,by:by,order:order,total:cnt};
}

function plain(g){return String(g).replace(/(^|；)\s*((?:[a-z]+\.(?:\/[a-z]+\.)*\s*)?)[^；→]*→/g,'$1$2');}
/* 詞彙表以外的名詞，補充字表只收單數時，複數形（developers）併到單數那一列，沿用單數的中文 */
function exSing(w){
  if(EX[w]||LEX[w]||w.length<4||!/s$/.test(w))return null;
  var b=/ies$/.test(w)?w.slice(0,-3)+'y':(/(s|x|z|ch|sh)es$/.test(w)?w.slice(0,-2):w.slice(0,-1)),x=EX[b],l=LEX[b];
  if(x&&!x.b&&!x.x&&/^n\./.test(x.p||''))return b;
  if(!x&&l&&/^n\./.test(l.g||''))return b;
  return null;
}
function exOf(e){var x=EX[e.key];if(x)return x;var k=Object.keys(e.forms);for(var i=0;i<k.length;i++)if(EX[k[i]])return EX[k[i]];return null;}
function exGloss(x){return x&&x.z?((x.p&&!/^[a-z.\/]+\.\s/.test(x.z))?x.p+' ':'')+x.z:'';}
/* 詞彙表外、補充字表也沒有的字：借單字頁的中文（wordlevel-data.js，有載入才用）。
   變化形只拆字尾 -s、-es、-ies、-ed、-ied、-ing，而且原形要有對得上的詞性。 */
function wlGloss(t){
  var W=window.WL;if(!W)return '';
  function get(k,need){
    var h=Object.prototype.hasOwnProperty;
    var v=(W.z&&h.call(W.z,k)&&W.z[k])||(W.zc&&h.call(W.zc,k)&&W.zc[k]);
    var f=W.zf&&h.call(W.zf,k)&&W.zf[k];
    var pos=f?f:(v?v[0]:'');
    if(!pos||(need&&!need.test(pos)))return '';
    return f||(v[0]+' '+v[1]);
  }
  var r=get(t);if(r)return r;
  var n=/(^|[^a-z])(n|v)\./,v=/(^|[^a-z])v\./,m,c=[];
  if(/ies$/.test(t))c.push([t.slice(0,-3)+'y',n]);
  if(/(s|x|z|ch|sh)es$/.test(t))c.push([t.slice(0,-2),n]);
  if(/[^s]s$/.test(t))c.push([t.slice(0,-1),n]);
  if(/ied$/.test(t))c.push([t.slice(0,-3)+'y',v]);
  if((m=/^(.+?)(ed|ing)$/.exec(t))&&t.length>4){var s=m[1];if(!/ied$/.test(t)){c.push([s+'e',v]);c.push([s,v]);if(/([bdgklmnprt])\1$/.test(s))c.push([s.slice(0,-1),v]);}}
  for(var i=0;i<c.length;i++){r=get(c[i][0],c[i][1]);if(r)return r;}
  return '';
}
function glossOf(e){
  if(e.out){var le=LEX[e.key];if(le&&le.g&&!le.tb)return plain(le.g);var xg=exGloss(exOf(e));if(xg)return xg;return (le&&le.g)?plain(le.g):wlGloss(e.key);}
  var p=POLY[e.key]; if(p&&String(p.w).toLowerCase()===e.key)return p.fam&&p.test?p.fam+'；'+p.test:(p.fam||p.test||'');
  if(LEX[e.key]&&LEX[e.key].g)return plain(LEX[e.key].g);
  /* 補充字表是逐字查證的，詞性不同的字（例如 amaze 與 amazement 同組）要優先用它，不能借同組字的釋義 */
  var xg2=exGloss(EX[e.key]);if(xg2)return xg2;
  if(e.grp&&e.grp.gloss)return plain(e.grp.gloss);
  return '';
}
/* 教材標記：龍騰、三民課本單字表（textbook/tb_index.json）與核心字彙（cards/corevocab_data.json）。
   寫法和單字卡、貼上文章查單字（cards/mark.html）完全相同；兩份資料讀不到就不顯示，不影響生字表。 */
function tbKeys(e){var ks=[e.key].concat(Object.keys(e.forms||{})),o=[],seen={};ks.forEach(function(k){k=String(k).toLowerCase();if(!seen[k]){seen[k]=1;o.push(k);}});return o;}
/* 教材標記（簡式）：圖例說明一次，每個字只列編號。龍＝龍騰、乙＝三民乙版、乙115＝三民乙版 115 改版、甲＝三民甲版、核＝核心字彙；
   編號後面有 △ 表示列在 Words for Recognition。單字卡、貼上文章查單字與各題庫的生字表都用這一組寫法（PV.tb）。 */
function tbGather(keys,tb,cv){
  var s=[],l=[],c=[],z=[];
  keys.forEach(function(k){
    k=String(k).toLowerCase();
    if(cv&&cv.z&&cv.z[k])cv.z[k].forEach(function(x){if(z.indexOf(x)<0)z.push(x);});
    if(tb&&tb.w&&tb.w[k]){(tb.w[k].s||[]).forEach(function(x){s.push(x);});(tb.w[k].l||[]).forEach(function(x){l.push(x);});}
    if(cv&&cv.w&&cv.w[k])cv.w[k].forEach(function(x){if(c.indexOf(x)<0)c.push(x);});
  });
  return {s:s,l:l,c:c,z:z};
}
function tbCodes(items){
  var seen={},order=[];
  items.forEach(function(it){
    var o=seen[it[0]];
    if(!o){o=seen[it[0]]={p:false,r:false};order.push(it[0]);}
    if(it[1])o.r=true;else o.p=true;
  });
  function key(c){var m=/^B(\d+)([LRU])(\d+)$/.exec(c);return m?[+m[1],'LUR'.indexOf(m[2]),+m[3]]:[99,0,0];}
  order.sort(function(x,y){var a=key(x),b=key(y);return (a[0]-b[0])||(a[1]-b[1])||(a[2]-b[2]);});
  return order.map(function(k){return seen[k].p?k:k+'△';}).join('、');
}
function tbLine1(k,tb,cv){
  var g=tbGather([k],tb,cv),out=[];
  var lt=g.l.map(function(x){return [(x[1]>=10)?'B'+x[0]+'R'+(x[1]-9):'B'+x[0]+'L'+x[1],x[2]==='r'];});
  if(lt.length)out.push('龍 '+tbCodes(lt));
  [['n','乙'],['r','乙115'],['o','甲']].forEach(function(ed){
    var it=[];g.s.forEach(function(x){if(x[0]===ed[0])it.push(['B'+x[1]+'U'+x[2],x[3]==='r']);});
    if(it.length)out.push(ed[1]+' '+tbCodes(it));
  });
  var cc=[];g.c.forEach(function(t){var m=/^L(\d+)U(\d+)$/.exec(t);var q=m?'B'+m[1]+'U'+m[2]:t;if(cc.indexOf(q)<0)cc.push(q);});
  cc.sort(function(x,y){var a=/^B(\d+)U(\d+)$/.exec(x),b=/^B(\d+)U(\d+)$/.exec(y);return a&&b?(a[1]-b[1])||(a[2]-b[2]):0;});
  if(cc.length)out.push('核 '+cc.join('、'));
  [['34','3&4'],['5','5']].forEach(function(bk){
    var us=g.z.filter(function(t){return t.split(':')[0]===bk[0];}).map(function(t){return t.split(':')[1];});
    us.sort(function(a,b){var x=a.split('-').map(Number),y=b.split('-').map(Number);return (x[0]-y[0])||((x[1]||0)-(y[1]||0));});
    if(us.length)out.push('字識 '+bk[1]+' U'+us.join('、U'));
  });
  return out.join('　');
}
/* keys[0] 是要查的字（生字表列出的原形）。課本或核心字彙收的是其他字形時（fortunately 之於 fortunate），
   依大考中心《高中英文參考詞彙表》〈編輯原則〉，規則變化的 -ly 副詞不另列入，所以仍然列出，但在標記前面寫明課本收的是哪個字形。 */
function tbLine(keys,tb,cv){
  var out=[],seen={},done={};
  keys.forEach(function(k,idx){
    k=String(k).toLowerCase();
    if(done[k])return;done[k]=1;
    var gs=tbLine1(k,tb,cv).split('\u3000').filter(function(x){return x&&!seen[x];});
    if(!gs.length)return;
    gs.forEach(function(x){seen[x]=1;});
    out.push(idx===0?gs.join('\u3000'):k+'：'+gs.join('\u3000'));
  });
  /* 第一個字沒有資料、只有其他字形有：標記前仍寫明字形 */
  return out;
}
function tbLegend(opt){
  return '教材標記：龍＝龍騰、乙＝三民乙版、乙115＝三民乙版 115 改版、甲＝三民甲版、核＝《核心字彙》、字識＝《英文字彙字識+》。B 後面是冊數，L 是 Lesson，R 是 Review，U 是 Unit，例如龍 B2L5 是龍騰第 2 冊 Lesson 5，龍 B3R2 是龍騰第 3 冊 Review 2，乙 B1U3 是三民乙版第 1 冊 Unit 3；核 B3U12 是《核心字彙》第 3 冊 Unit 12。字識 3&4 U3-2 是《英文字彙字識+ Levels 3&4》第 3 章第 2 單元，字識 5 U3-1 是《英文字彙字識+ Level 5》第 3 章第 1 單元。編號後面有 △ 的，列在 Words for Recognition；沒有 △ 的，列在 Words for Production，或是那本書的單字表沒有分這兩類（例如《核心字彙》）。'+((opt&&opt.form)?'標記前面寫著另一個字（例如 fortunately：龍 B1L1），表示課本、《核心字彙》或《字識》收錄的是那個字形。大考中心詞彙表沒有另外列出這個字形，所以一併列在原字這裡。':'')+((opt&&opt.none)?'沒有教材標記的字，表示龍騰、三民課本、《核心字彙》和《字識》都沒有收錄。':'');
}
function tbRows(e){return tbLine(tbKeys(e),TB,CV);}
function camUrl(w){return 'https://dictionary.cambridge.org/us/search/direct/?datasetsearch=english-chinese-traditional&q='+encodeURIComponent(w);}
function jget(u){return fetch(BASE+u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json();});}
function loadVE(){
  if(window.VE)return null;
  return new Promise(function(ok){var t=document.createElement('script');t.src=BASE+'vocab-export.js';t.onload=ok;t.onerror=ok;document.head.appendChild(t);});
}
/* 教材標記的兩份資料只在產生生字表（PV.html）時才下載，不拖慢其他用到 PV.load() 的頁面 */
var tbLoading=null;
function loadTb(){
  if(!tbLoading)tbLoading=Promise.all([jget('textbook/tb_index.json').catch(function(){return null;}),jget('cards/corevocab_data.json').catch(function(){return null;})]).then(function(r){
    if(r[0]&&r[0].w)TB=r[0];
    if(r[1]&&r[1].w)CV=r[1];
  });
  return tbLoading;
}
function load(){
  if(!loading)loading=Promise.all([jget('cards/reverse_data.json'),jget('cards/polysemy_data.json?v=103').catch(function(){return null;}),jget('lexicon/lexicon_data.json').catch(function(){return null;}),jget('lexicon/passage_gloss.json').catch(function(){return null;}),(window.KK&&KK.ready)||null,loadVE()]).then(function(r){
    D=r[0];setup(D.rows);
    if(r[1])r[1].w.forEach(function(x){POLY[String(x.w).toLowerCase()]=x;});
    // 卡片教的是複數形的字（goods、proceeds），查複數形也要連得到卡片
    if(r[1])r[1].w.forEach(function(x){if(x.ans===x.w+'s'&&x.test&&x.test.indexOf(x.ans+'（')===0){var k=x.ans.toLowerCase();if(!POLY[k])POLY[k]=x;}});
    if(r[2]){var W=r[2].words;Object.keys(W).forEach(function(k){LEX[k.toLowerCase()]=W[k];});}
    if(r[3]){var G=r[3].words||{};Object.keys(G).forEach(function(k){EX[k.toLowerCase()]=G[k];});(r[3].skip||[]).forEach(function(k){SKIP[String(k).toLowerCase()]=1;});}
  });
  return loading;
}
var css='.pvBox{margin:1rem 0;border:1px solid rgba(128,128,128,.35);border-left:4px solid var(--crimson,#9b2c1f);border-radius:.4rem;padding:.2rem .8rem;background:rgba(155,44,31,.05)}.pvBox summary{cursor:pointer;font-weight:700;padding:.5rem 0}.pvHint{display:block;font-weight:400;font-size:.82em;opacity:.8;margin-top:.15rem}'+
 '.pvNote{font-size:.85em;opacity:.8;margin:.2rem 0 .6rem;line-height:1.7}.pvList{list-style:none;margin:0 0 .8rem;padding:0}.pvList li{padding:.45rem 0;border-top:1px dashed rgba(128,128,128,.35);line-height:1.6}'+
 '.pvW{font-weight:700;margin-right:.3rem}.pvMeta{font-size:.82em;opacity:.75;margin-left:.4rem}.pvZh{display:block}.pvHd{font-size:.95em;margin:.8rem 0 .2rem}.pvHd small{font-weight:400;opacity:.75;margin-left:.4rem}.pvNo a{font-size:.85em}.pvTb{display:block;font-size:.82em;opacity:.85;line-height:1.7;margin-top:.1rem}';
function addCss(){if(document.getElementById('pv-css'))return;var s=document.createElement('style');s.id='pv-css';s.textContent=css;document.head.appendChild(s);}
function li(e){
  var g=glossOf(e), f=Object.keys(e.forms).filter(function(x){return x!==e.key;}).join('、');
  var vd=g?((!e.out&&e.pos&&!/^[a-z.\/]+\.\s/.test(g))?e.pos+' ':'')+g:'';
  var h='<li data-ve-w="'+esc(e.key)+'" data-ve-d="'+esc(vd)+'"><span class="pvW" lang="en">'+esc(e.key)+'</span>'+(window.SPK?SPK.html(e.key,true):'')+(window.KK?KK.html(e.key):'');
  h+='<span class="pvMeta">'+(e.out?'':e.lv+' 級'+(/^[a-z.\/]+\.\s/.test(g)?'':'　'+esc(e.pos||'')))+(f?(e.out?'':'　')+'文中：<span lang="en">'+esc(f)+'</span>':'')+'</span>';
  h+=g?'<span class="pvZh">'+esc(g)+'</span>':'<span class="pvZh pvNo"><a href="'+camUrl(e.key)+'" target="_blank" rel="noopener">查劍橋英漢 →</a></span>';
  var tr=tbRows(e);
  if(tr.length)h+='<span class="pvTb">教材　'+TBL.html(tr.join('；'),PVBASE)+'</span>';
  return h+'</li>';
}
function html(text,opt){
  var th=(opt&&opt.th)||4;
  if(Array.isArray(text))text=text.join('\n');
  return load().then(loadTb).then(function(){
    addCss();
    var A=analyze(String(text));
    var ins=A.order.filter(function(e){return !e.out&&e.lv>=th;}).sort(function(a,b){return a.first-b.first;});
    var out=A.order.filter(function(e){return e.out;}).sort(function(a,b){return a.first-b.first;});
    var h='<details class="pvBox" data-ve-root><summary>這一篇的生字表 <small>（詞彙表第 '+th+' 級以上 '+ins.length+' 個'+(out.length?'、詞彙表以外 '+out.length+' 個':'')+'）</small><span class="pvHint">點開看：每個字都有發音、音標和中文</span></summary>'+
      '<div class="pvNote">依文章出現的順序排列。級別依大考中心《高中英文參考詞彙表》（111 學年度起適用），中文意思與音標和本題庫的單字記憶卡一致。複數、過去式這類變化，列的是原形；文中的寫法標在「文中」。'+((TB||CV)?'<br>'+esc(tbLegend({none:!!(TB&&CV),form:ins.concat(out).some(function(e){return tbHasForm(tbRows(e));})})):'')+'</div>';
    if(window.VE)h+=VE.bar({scope:'這一篇生字表裡的全部字',file:'passage_vocab'});
    h+=ins.length?'<ul class="pvList">'+ins.map(li).join('')+'</ul>':'<p class="pvNote">這一篇沒有第 '+th+' 級以上的字。</p>';
    if(out.length)h+='<h3 class="pvHd">詞彙表以外<small>不在大考中心詞彙表裡，所以沒有級別；中文意思與音標對照 Merriam-Webster</small></h3><ul class="pvList">'+out.map(li).join('')+'</ul>';
    return h+'</details>';
  });
}
function tbHasForm(lines){return lines.some(function(r){return /：/.test(r);});}
/* 搜尋框用：輸入變化形（studied、children、happier）時，找出頁面有收的原形。
   list 是 [單字, 詞性] 的陣列；詞性不合的不算（number 不是 numb、news 不是 new）。頁面本來就有收這個字時，回傳空陣列。 */
var XIRR={ground:'grind',bound:'bind',spun:'spin',withheld:'withhold',upheld:'uphold',underwent:'undergo',undergone:'undergo',beaten:'beat',sprung:'spring',criteria:'criterion',oxen:'ox',lice:'louse',dying:'die',lying:'lie',tying:'tie'};
function bases(q,list){
  var pos={},out=[],c;
  if(!/^[a-z]{3,}$/.test(q))return out;
  list.forEach(function(x){(pos[x[0]]=pos[x[0]]||[]).push(x[1]);});
  function is(w,re){return !!pos[w]&&pos[w].some(function(p){return re.test(p);});}
  if(pos[q])return out;
  c=cands(q);if(XIRR[q])c.unshift(XIRR[q]);
  c.forEach(function(w){
    if(out.length||w.length<2||!pos[w])return;
    var irr=IRR[q]===w||XIRR[q]===w;
    if(irr||(/s$/.test(q)&&!/ss$/.test(q)&&is(w,/^(n|v)/))||(/(ed|ing)$/.test(q)&&w.length>2)||(/(er|est)$/.test(q)&&is(w,/^ad/))||(/ly$/.test(q)&&is(w,/^adj/))||(/ness$/.test(q)&&is(w,/^adj/)))out.push(w);
  });
  return out;
}
/* #w= 連結進來時，把標色的那一格捲到畫面中間。喇叭、導覽列晚一點才出現會推動版面，所以稍後再對準一次；使用者已經自己捲動就不動。 */
function jump(el){
  if(!el)return;
  function go(){if(document.contains(el))el.scrollIntoView({block:'center'});}
  var moved=false;['wheel','touchstart','keydown','mousedown'].forEach(function(n){window.addEventListener(n,function(){moved=true;},{once:true,passive:true});});
  go();setTimeout(function(){if(!moved)go();},400);setTimeout(function(){if(!moved)go();},1000);
}
window.PV={bases:bases,jump:jump,tb:{line:tbLine,legend:tbLegend,hasForm:tbHasForm},html:html,load:load,analyze:analyze,glossOf:glossOf,exOf:exOf,camUrl:camUrl,ctx:function(){return {D:D,POLY:POLY,LEX:LEX,EX:EX};}};
})();
