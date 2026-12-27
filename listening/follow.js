/* 逐字稿：唸到哪句亮哪句，點一句從那裡播。時間在 follow_times.json。 */
(function(){
  var page=(location.pathname.split('/').pop()||'').replace(/\.html$/,'');
  var css='.script-body .s{cursor:pointer;border-radius:3px;-webkit-tap-highlight-color:transparent}'
    +'.script-body .s:focus-visible{outline:2px solid currentColor}'
    +'.script-body .s.on{background:#ffe680;color:#111}'
    +'.script-body .s.wait{text-decoration:underline dotted;text-underline-offset:3px;opacity:.6}'
    +'.follow-hint{font-size:.85rem;margin:.4rem 0 0;opacity:.75}'
    +'.follow-hint.err{color:#c00;opacity:1}'
    +'@media print{.follow-hint{display:none}.script-body .s.on{background:none;color:inherit}}'
    +'@media screen and (prefers-color-scheme:dark){.script-body .s.on{background:#6b5a00;color:#fff}.follow-hint.err{color:#ff8a80}}';
  var HINT='點任一句，就從那一句播放；再點一次暫停。';
  var FAIL='錄音載入失敗，請檢查網路後再點一次。';
  /* 這幾份官方錄音沒有索引，Chrome 跳播時會往後偏，偏差和時間成正比。 */
  var SKEW={s9:0.0023,s10:0.0023,s11:0.0023,ref111:0.0015};
  var K=/Chrome\/\d/.test(navigator.userAgent)?(SKEW[page]||0):0;
  var all=[],active=null;

  function state(a){return a._f||(a._f={off:0,stop:0,ours:false,wait:null});}
  function now(a){return a.currentTime+state(a).off;}
  function unwait(a){var f=state(a);if(f.wait){f.wait.el.classList.remove('wait');f.wait=null;}}
  function fail(a){
    var f=state(a),m=f.wait; if(!m)return;
    unwait(a);f.stop=0;m.hint.textContent=FAIL;m.hint.classList.add('err');
  }
  function play(m){
    var a=m.audio,f=state(a);
    unwait(a);active=a;
    f.wait=m;m.el.classList.add('wait');
    m.hint.textContent=HINT;m.hint.classList.remove('err');
    f.stop=m.last+0.5;
    function go(){f.ours=true;a.currentTime=Math.max(m.a-0.15,0)/(1+K);f.off=a.currentTime*K;}
    if(a.error)a.load();
    if(a.readyState===0){a.addEventListener('loadedmetadata',function(){if(f.wait===m)go();},{once:true});}else go();
    var p=a.play();
    if(p&&p.catch)p.catch(function(e){if(!e||e.name!=='AbortError')fail(a);});
  }
  function wrap(box,list,audio){
    var ps=box.querySelectorAll('p'),i=0,made=[];
    Array.prototype.forEach.call(ps,function(p){
      var text=p.textContent,pos=0,frag=document.createDocumentFragment(),hit=false;
      while(i<list.length){
        var at=text.indexOf(list[i][0],pos);
        if(at<0){
          /* 逐字稿改過、某句找不到時，跳過那一句，不影響後面。 */
          var later=false,j,q=Array.prototype.indexOf.call(ps,p);
          for(j=q+1;j<ps.length;j++)if(ps[j].textContent.indexOf(list[i][0])>=0){later=true;break;}
          if(later)break;
          i++;continue;
        }
        frag.appendChild(document.createTextNode(text.slice(pos,at)));
        var s=document.createElement('span');s.className='s';s.textContent=list[i][0];
        s.setAttribute('role','button');s.tabIndex=0;
        frag.appendChild(s);made.push({el:s,a:list[i][1],b:list[i][2],audio:audio});
        pos=at+list[i][0].length;i++;hit=true;
      }
      if(!hit)return;
      frag.appendChild(document.createTextNode(text.slice(pos)));
      p.textContent='';p.appendChild(frag);
    });
    if(!made.length)return;
    var h=document.createElement('p');h.className='follow-hint';h.textContent=HINT;h.setAttribute('aria-live','polite');
    box.parentNode.insertBefore(h,box);
    var last=Math.max.apply(null,made.map(function(m){return m.b;}));
    made.forEach(function(m){
      m.hint=h;m.last=last;
      function act(){
        var f=state(audio);
        if(f.wait===m){unwait(audio);f.stop=0;audio.pause();}
        else if(m.el.classList.contains('on')&&!audio.paused)audio.pause();
        else play(m);
      }
      m.el.addEventListener('click',function(){
        var sel=window.getSelection&&String(window.getSelection());
        if(!sel)act();
      });
      m.el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();act();}});
      all.push(m);
    });
  }
  function mark(m,on){
    m.el.classList.toggle('on',on);
    if(on)m.el.setAttribute('aria-current','true');else m.el.removeAttribute('aria-current');
  }
  function paint(audio){
    if(audio!==active)return;
    var f=state(audio),t=now(audio),cur=null;
    if(f.wait&&!audio.paused&&!audio.seeking&&audio.readyState>=3)unwait(audio);
    all.forEach(function(m){ if(m.audio===audio&&t>=m.a-0.2&&t<=m.b+0.5)cur=m; });
    all.forEach(function(m){ if(m.audio===audio)mark(m,m===cur); });
    /* 點句子播放的，唸完這一題就停，不會接著唸到下一題。 */
    if(f.stop&&!f.wait&&!audio.seeking&&t>=f.stop){f.stop=0;audio.pause();}
  }
  function watch(audio){
    var id=0;
    function focus(){
      active=audio;
      all.forEach(function(m){if(m.audio!==audio){mark(m,false);if(state(m.audio).wait===m)unwait(m.audio);}});
    }
    function loop(){paint(audio);if(!audio.paused&&audio===active)id=requestAnimationFrame(loop);}
    audio.addEventListener('play',function(){focus();cancelAnimationFrame(id);loop();});
    audio.addEventListener('seeking',function(){var f=state(audio);f.off=audio.currentTime*K;if(!f.ours)f.stop=0;});
    audio.addEventListener('seeked',function(){
      var f=state(audio);
      f.off=audio.currentTime*K;
      if(!f.ours)f.stop=0; /* 自己拉播放器的，就照一般播放器 */
      f.ours=false;
      active=audio;paint(audio);
    });
    audio.addEventListener('timeupdate',function(){paint(audio);});
    audio.addEventListener('error',function(){fail(audio);});
  }
  (window.FOLLOW?Promise.resolve(window.FOLLOW):fetch('follow_times.json?v=1').then(function(r){return r.json();})).then(function(d){
    var T=d[page]; if(!T)return;
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    /* 加提示列會增加高度，記住目前看到的位置，加完捲回原處。 */
    var root=document.documentElement,oa=root.style.overflowAnchor;root.style.overflowAnchor='none';
    var ref=document.elementFromPoint(window.innerWidth/2,20),top=ref?ref.getBoundingClientRect().top:0;
    var main=document.querySelector('audio'),seen=[];
    var exs=document.querySelectorAll('details.ex'),n=0,exBox={};
    if(typeof DATA!=='undefined')DATA.forEach(function(sec){
      if(!sec.example)return;
      var el=exs[n++]; if(el){var b=el.querySelectorAll('.script-body');exBox['ex-'+sec.id]=b[b.length-1];}
    });
    Object.keys(T).forEach(function(key){
      var box,audio;
      if(key.indexOf('ex-')===0){box=exBox[key];audio=main;}
      else{
        var u=document.getElementById(key); if(!u)return;
        box=u.querySelector('.script-body');audio=u.querySelector('audio')||main;
      }
      if(!box||!audio)return;
      wrap(box,T[key],audio);
      if(seen.indexOf(audio)<0){seen.push(audio);watch(audio);}
    });
    if(ref&&window.scrollY){var d2=ref.getBoundingClientRect().top-top;if(d2)window.scrollBy({top:d2,behavior:'instant'});}
    root.style.overflowAnchor=oa;
  }).catch(function(){});
})();
