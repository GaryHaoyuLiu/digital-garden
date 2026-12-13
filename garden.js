(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const { notes, signature, districts, subtitle } = window.GARDEN;
  const byId = new Map(notes.map(n => [n.id, n]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = el('garden'), map=el('map'), clusters=el('clusters');
  const flower = el('pollen');
  const home = el('reset'), nav = el('index'), dialog = el('sheet'), paper = el('paper');
  const siteName = signature.join(' ');
  const clip = (x, min, max) => Math.max(min,Math.min(max,x));
  const node = (name,cls,text) => {
    const n = document.createElement(name);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const arrow = () => {
    const ns = 'http://www.w3.org/2000/svg';
    const a = document.createElementNS(ns,'svg'), u = document.createElementNS(ns,'use');
    u.setAttribute('href','#arrow'); a.setAttribute('aria-hidden','true'); a.append(u); return a;
  };

  const gate=el('gate'),inside=el('inside'),curtain=el('curtain'),fade=el('fade'),areas=[], links=[], blooms=[], roots=document.body.style;
  const fine=matchMedia('(any-pointer:fine)'), LAST=districts.length-1;
  let W=innerWidth,H=innerHeight,active=-1, lastDrawn='';
  document.title=siteName;
  function pick(i,trigger) {
    if(!districts[i]?.notes.length)return;
    const choices=districts[i].notes.filter(id=>id!==lastDrawn&&byId.has(id));
    lastDrawn=choices[Math.floor(Math.random()*choices.length)]||districts[i].notes[0];
    spark();read(byId.get(lastDrawn),trigger);
  }
  function card(n,area,i,j){
    const b=node('button','window'+(n?'':' shuffle'));
    b.type='button'; b.setAttribute('aria-haspopup','dialog');b.lang='en';
    if(n){b.dataset.note=n.id;b.setAttribute('aria-label',n.cn+' · '+n.title)}
    else b.setAttribute('aria-label','随机抽取一条灵感');
    const lights=node('span','light');lights.append(node('i'),node('i'),node('i'));
    const foot=node('span','code',n?'READ NOTE':'再抽一颗种子');foot.append(arrow());
    b.append(lights,node('span','kind',area.label+' / '+(n?String(j+1).padStart(2,'0'):'?')),
      node('span','window-title',n?n.title:'Surprise me'),
      node('span','summary',n?n.summary:'Pick a thought at random.'),foot);
    b.addEventListener('click',()=>n?read(n,b):pick(i,b));return b;
  }

  const art=window.GardenArt.mount({motif:el('motif'),curtain});
  // Three identical passes form a seamless loop. Only the middle pass participates
  // in accessibility order. Gesture momentum and touch scrolling belong to the UA.
  const rings=[];
  const fmt=n=>String(n).padStart(2,'0');
  function bindRing(s,deck,i){
    const scroll=node('div','port');
    scroll.setAttribute('aria-label',districts[i].cn+' · 循环浏览手记');
    const cards=[...deck.children];
    const row={scroll,deck,cards,offsets:[],period:0,y:0,pick:0};
    function shadow(){
      const copy=deck.cloneNode(true);copy.classList.add('echo');copy.setAttribute('aria-hidden','true');
      [...copy.children].forEach((b,k)=>{
        b.tabIndex=-1;b.removeAttribute('data-note');
        // Keep the focus origin on the actual visible card, also at a wrap.
        b.addEventListener('click',()=>cards[k].dataset.note?read(byId.get(cards[k].dataset.note),b):pick(i,b));
      });
      return copy;
    }
    if(!cards.length){scroll.classList.add('vacant');deck.append(node('p','empty-bed','这里还没有手记。'));scroll.append(deck)}
    else if(cards.length===1)scroll.append(deck);
    else scroll.append(shadow(),deck,shadow());s.append(scroll);rings.push(row);
    cards.forEach((card,k)=>{
      card.addEventListener('focus',()=>{
        if(active!==i||dialog.open||busy||document.body.matches(':active')||!card.matches(':focus-visible'))return;
        const area=scroll.getBoundingClientRect(),r=card.getBoundingClientRect();
        if(r.top<area.top+16||r.bottom>area.bottom-64)hop(i,k,0,true);
      });
    });
    scroll.addEventListener('scroll',()=>{if(i===active&&!busy&&!dialog.open){scrollFrame();rustle()}},{passive:true});
    for(const event of ['wheel','touchstart','pointerdown'])scroll.addEventListener(event,()=>{row.motion=false},{passive:true});
  }
  function ringLayout(i) {
    const r=rings[i],p=r.scroll;
    el('turner').hidden=r.cards.length<2;
    if(r.cards.length<2){p.style.overflowY='auto';r.period=0;return}
    const old=r.period;
    r.period=r.deck.offsetHeight;
    r.offsets=r.cards.map(b=>b.offsetTop-r.cards[0].offsetTop);
    if(!r.period)return;
    r.start=r.deck.offsetTop-Math.round(parseFloat(getComputedStyle(p).paddingTop));
    if(old!==r.period||!r.init){
      r.init=true;r.motion=false;
      p.scrollTop=r.start+(old?r.y*r.period/old:0);
    }
    scrollFrame();
  }
  function hop(i,k,direction=0,jump=false){
    const r=rings[i]; if(!r||!r.period||!r.cards.length)return;
    k=((k%r.cards.length)+r.cards.length)%r.cards.length;
    let aim=r.start+r.offsets[k],y=r.scroll.scrollTop;
    const span=r.period;
    if(direction>0&&aim<y-2)aim+=span;
    if(direction<0&&aim>y+2)aim-=span;
    if(direction===0)aim+=Math.round((y-aim)/span)*span;
    r.motion=false;
    if(reduced.matches||jump){r.scroll.scrollTop=aim;scrollFrame();return}
    const token={},start=performance.now();
    r.motion=token;r.destination=k;
    function move(t){
      if(r.motion!==token||i!==active||dialog.open||busy)return;
      const u=clip((t-start)/370,0,1);
      r.scroll.scrollTop=y+(aim-y)*(.5-.5*Math.cos(Math.PI*u));
      if(u<1)requestAnimationFrame(move);
      else{r.motion=false;scrollFrame()}
    }
    requestAnimationFrame(move);
  }
  function turn(d){
    if(active<0||dialog.open||busy)return;
    const r=rings[active];
    if(!r||!r.period)return;
    const k=(r.motion?r.destination:r.pick)+d;
    hop(active,k,d);
  }
  el('previous').addEventListener('click',()=>turn(-1));
  el('following').addEventListener('click',()=>turn(1));
  function scrollFrame(){
    if(active<0)return;
    const r=rings[active],p=r.scroll,L=r.period;
    if(!L)return;
    let y=p.scrollTop-r.start;
    if(!r.motion&&(y<0||y>=L)){
      y=(y%L+L)%L;
      // Identical card positions before and after; no cross-district routing.
      p.scrollTop=r.start+y;
    }
    r.y=(y%L+L)%L;
    let id=0,distance=Infinity;
    r.offsets.forEach((at,j)=>{const delta=Math.abs(r.y-at),dist=Math.min(delta,L-delta);if(dist<distance){distance=dist;id=j}});
    r.pick=id;
    const tag=fmt(id+1)+' / '+fmt(r.cards.length);
    if(el('position').textContent!==tag)el('position').textContent=tag;

  }

  const directory=[];
  el('owner').textContent=signature[0];el('title').textContent=signature[1];
  districts.forEach((d,i)=>{
    const id='garden-'+d.id;
    const key='tab-'+d.id;
    const a=node('a');a.href='#'+id;a.dataset.area=d.id;
    a.style.setProperty('--accent',d.tint);
    a.append(node('small',null,'0'+(i+1)),node('span',null,d.cn),arrow());
    a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();visit(i)});
    el('choices').append(a);directory.push(a);
    const link=node('button',null,d.cn);link.type='button';link.id=key;link.dataset.area=d.id;
    link.setAttribute('role','tab');link.setAttribute('aria-controls',id);
    link.addEventListener('click',()=>visit(i));
    link.addEventListener('keydown',e=>{
      const j=({ArrowRight:(i+1)%districts.length,ArrowLeft:(i+LAST)%districts.length,Home:0,End:LAST})[e.key];
      if(j===undefined)return;
      e.preventDefault();links.forEach((b,k)=>b.tabIndex=k===j?0:-1);links[j].focus();
    });
    links.push(link);map.append(link);
    const img=node('img');img.alt='';img.src='./assets/'+d.art+'.webp';img.draggable=false;
    const f=node('div','cluster sprite');f.dataset.flower=d.art;f.append(img);blooms.push(f);clusters.append(f);
    const s=node('section','bed'+(i%2?' alt':''));s.id=id;s.setAttribute('role','tabpanel');s.setAttribute('aria-labelledby',key);s.tabIndex=0;
    s.style.setProperty('--accent',d.tint);areas.push(s);
    const head=node('header','head'),title=node('h2','name');head.lang='en';
    (d.heading||['Study','Materials']).forEach(row=>title.append(node('span',null,row)));
    head.append(title,node('p',null,d.subtitle||'Notes from the margins.'));s.append(head);
    const deck=node('div','leaves');
    d.notes.forEach((key,j)=>{
      const n=byId.get(key);if(!n)return;
      n.category=d.cn;n.group=i;deck.append(card(n,d,i,j));
    });
    if(i===LAST&&deck.children.length)deck.append(card(null,d,i,d.notes.length));
    bindRing(s,deck,i);stage.append(s);s.hidden=f.hidden=true;
  });
  flower.addEventListener('click',()=>{if(active>=0&&!readerEffect)showIndex(active,flower)});
  const hitMap=el('petalHit'),hitShape=el('petalPath');
  home.addEventListener('click',()=>visit(-1));
  function layout(){
    W=innerWidth;H=innerHeight;
    if(active<0)return;
    const [fx,fy]=districts[active].hotspot||[.5,.5];
    const w=clusters.offsetWidth,h=clusters.offsetHeight;
    hitMap.style.width=w+'px';hitMap.style.height=h+'px';
    hitMap.style.left='calc(50% - '+(fx*w)+'px)';hitMap.style.top='calc(50% - '+(fy*h)+'px)';
    flower.style.left=(clusters.offsetLeft+fx*clusters.offsetWidth)+'px';
    flower.style.top=(clusters.offsetTop+fy*clusters.offsetHeight)+'px';
    art.resize?.();ringLayout(active);
  }
  function display(i,focus=false){
    const before=active;if(before>=0)rings[before].motion=false;active=i;
    gate.hidden=i>=0;inside.hidden=i<0;
    areas.forEach((s,j)=>{
      links[j].tabIndex=i===j?0:-1;links[j].setAttribute('aria-selected',String(i===j));
      s.hidden=blooms[j].hidden=i!==j;
    });
    if(i<0){
      if(enabled)sound.click();
      gate.scrollTop=0;
      if(focus)directory[Math.max(0,before)].focus({preventScroll:true});
    }else{
      roots.setProperty('--tone',districts[i].tint);
      rings[i].scroll.append(flower);
      hitShape.setAttribute('d',window.BloomHit[districts[i].art]||'');
      flower.title='打开'+districts[i].cn+'目录';
      flower.setAttribute('aria-label',flower.title);
      art.setDistrict(districts[i].id);layout();
      if(focus)links[i].focus({preventScroll:true});
    }
    document.body.dataset.area=i<0?'gate':districts[i].id;
    const label=i<0?siteName:districts[i].cn+' · '+siteName;
    el('announce').textContent=document.title=label;
  }

  // The outgoing and incoming views never cross-fade through each other.
  // Once both leaves are closed, retain two paint frames before reopening.
  let requested=-1, busy=false, pendingRoute=null;
  function locationKey(i){return i<0?'':areas[i].id}
  function visit(i,fromHistory=false){
    if(i!==-1&&!areas[i])return;
    clearCurtain();
    if(dialog.open)takeDown();
    requested=i;
    if(!fromHistory){pendingRoute=null}
    if(busy)return;
    if(i===active){
      if(i>=0&&!fromHistory)hop(i,0);
      if(pendingRoute){const fn=pendingRoute;pendingRoute=null;fn()}return;
    }
    busy=true;
    const calm=reduced.matches,screen=calm?fade:curtain;
    const closeMs=calm?85:510,openMs=calm?105:580;
    let t0=performance.now(),phase=0,closedFrames=0;
    const ease=t=>.5-.5*Math.cos(Math.PI*clip(t,0,1));
    const set=v=>{if(calm)fade.style.opacity=String(v);else art.cover(v)};
    screen.hidden=false;set(0);rustle();
    document.body.dataset.changing='closing';
    function step(now){
      if(phase===0){
        const c=(now-t0)/closeMs;set(ease(c));
        if(c>=1){set(1);phase=1;t0=now;document.body.dataset.changing='closed'}
      }else if(phase===1){
        if(closedFrames++===0){
          if(requested!==active){
            display(requested,true);
            if(!fromHistory&&!pendingRoute)route(locationKey(active),true);
          }
        }else if(now-t0>46){phase=2;t0=now;document.body.dataset.changing='opening'}
      }else{
        const c=(now-t0)/openMs;set(1-ease(c));
        if(c>=1){
          set(0);screen.hidden=true;delete document.body.dataset.changing;busy=false;
          if(requested!==active){visit(requested,!!pendingRoute)}
          else if(pendingRoute){const fn=pendingRoute;pendingRoute=null;fn()}
          return;
        }
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  // Eased, bounded offsets on different planes. No pointer capture; no wheel/touch cancellation.
  let mx=0,my=0,px=0,py=0,lookTick=0,lookTime=0;
  function easeLook(t){
    const a=reduced.matches?1:1-Math.exp(-Math.min(50,t-lookTime)/145);lookTime=t;
    px+=(mx-px)*a;py+=(my-py)*a;
    const done=Math.hypot(mx-px,my-py)<.002;
    if(done){px=mx;py=my}
    const ax=px*Math.min(W*.014,18),ay=py*Math.min(H*.017,15);
    for(const [k,v] of Object.entries({mx:-ax,my:-ay,hx:ax*.13,hy:ay*.11,wx:-ax*.19,wy:-ay*.19,gx:ax*.58,gy:ay*.58}))
      roots.setProperty('--'+k,Math.round(v)+'px');
    lookTick=done?0:requestAnimationFrame(easeLook);
  }
  function look(x,y){
    mx=reduced.matches?0:clip(x,-1,1);my=reduced.matches?0:clip(y,-1,1);
    if(!lookTick){lookTime=performance.now();lookTick=requestAnimationFrame(easeLook)}
  }
  addEventListener('pointermove',e=>{
    if(!fine.matches||e.pointerType==='touch'||dialog.open||e.buttons||reduced.matches)return;
    look(2*e.clientX/W-1,2*e.clientY/H-1);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>look(0,0),{passive:true});
  addEventListener('blur',()=>look(0,0));reduced.addEventListener('change',()=>{look(0,0);scrollFrame()});
  // A modal lives above the document stacking context. Move the same painted
  // foliage into it exactly when the shutter is fully closed, before revealing.
  let readerEffect=null;
  function clearCurtain(){
    const fx=readerEffect;if(!fx)return;
    readerEffect=null;cancelAnimationFrame(fx.frame);
    fx.screen.hidden=true;
    if(fx.calm)fade.style.opacity='0';else art.cover(0);
    document.body.insertBefore(fx.screen,el('announce'));
    delete document.body.dataset.changing;delete document.body.dataset.readingTransition;
  }
  function openPage(install){
    if(busy||readerEffect||closing)return;
    if(active>=0)rings[active].motion=false;
    const calm=reduced.matches,screen=calm?fade:curtain;
    const fx={screen,calm,frame:0,start:performance.now(),phase:0};readerEffect=fx;
    const timeIn=calm?60:430,timeOut=calm?80:540;
    const set=u=>{const v=(1-Math.cos(Math.PI*clip(u,0,1)))*.5;if(calm)screen.style.opacity=String(v);else art.cover(v)};
    if(dialog.open)dialog.append(screen);
    document.body.dataset.readingTransition='yes';
    document.body.dataset.changing='closing';
    set(0);screen.hidden=false;rustle();
    function step(t){
      if(readerEffect!==fx)return;
      if(fx.phase===0){
        const v=(t-fx.start)/timeIn;set(v);
        if(v>=1){fx.phase=1;document.body.dataset.changing='closed'}
      }else if(fx.phase===1){
        install();
        if(dialog.open&&!dialog.contains(screen))dialog.append(screen);
        set(1);fx.phase=2;fx.start=t;
      }else if(fx.phase===2){
        if(t-fx.start>=45){document.body.dataset.changing='opening';fx.phase=3;fx.start=t}
      }else{
        const v=(t-fx.start)/timeOut;set(1-v);
        if(v>=1){clearCurtain();return}
      }
      fx.frame=requestAnimationFrame(step);
    }
    fx.frame=requestAnimationFrame(step);
  }
  // One readable, addressable article for each note. All editable text is
  // assigned as text content; no embedded HTML or external loader is required.
  let opener=null, routeActive=false,closing=false;
  const sprig=el('sprig'),meta=document.querySelector('meta[name="theme-color"]');
  function present(origin) {
    if(!dialog.open){
      opener=origin||document.activeElement;
      if(active>=0)rings[active].motion=false;
      dialog.showModal();
    }
    meta.content='#fbf8ed';
    dialog.scrollTop=0;
    el('dismiss').focus({preventScroll:true});
  }
  function label(text){const title=node('h1',null,text);title.id='heading';return title}
  function route(key,push=false,state={}){
    try{history[push?'pushState':'replaceState'](state,'',location.pathname+location.search+(key?'#'+encodeURIComponent(key):''))}catch{}
  }
  function readerRoute(key,origin){
    if(!routeActive) {
      const existing=dialog.open;
      const state=history.state||{};
      const pageState={reader:true,garden:active,returnable:existing?state.returnable===true:true};
      route(key,!existing,pageState);
    }
    present(origin);
  }
  function read(n,origin=null,immediate=false){
    if(!n||(busy&&!routeActive))return;
    if(!immediate&&!routeActive)return openPage(()=>read(n,origin,true));
    const d=districts[n.group];if(!d)return;
    dialog.dataset.view='article';sprig.src='./assets/'+d.art+'.webp';
    const top=node('header','article-head'),text=node('div','prose');
    const eyebrow=node('div','folio'),group=node('button','topic',d.cn);
    group.title='查看本栏目录';group.addEventListener('click',()=>showIndex(n.group));
    eyebrow.append(group);
    if(n.date)eyebrow.append(node('time',null,n.date));
    top.append(eyebrow,label(n.title||n.cn));
    if(n.cn&&n.title&&n.cn.trim()!==n.title.trim())top.append(node('h2',null,n.cn));
    if(n.tags?.length){
      const tags=node('div','note-tags');
      for(const tag of n.tags){
        const name=String(tag).replace(/^#/,'');if(!name)continue;
        const b=node('button','tag-link','#'+name);
        b.addEventListener('click',()=>openPage(()=>showIndex(-1,nav,'#'+name)));
        tags.append(b);
      }
      top.append(tags);
    }
    if(n.markdown?.trim())window.GardenMarkdown.render(text,n.markdown,byId,target=>read(target));
    else (n.body||[]).forEach(para=>text.append(node('p',null,para)));
    paper.replaceChildren(top,text);
    const related=(n.related||[]).map(id=>byId.get(id)).filter(Boolean);
    if(related.length){
      const rel=node('div','links');rel.append(node('span','tiny','延伸阅读'));
      related.forEach(other=>{
        const button=node('button',null,other.cn||other.title);button.append(arrow());
        button.addEventListener('click',()=>read(other));rel.append(button);
      });paper.append(rel);
    }
    if(n.group===LAST&&d.notes.length>1) {
      lastDrawn=n.id;
      const again=node('button','inline','再抽一条灵感');again.append(arrow());again.addEventListener('click',()=>pick(LAST,null));paper.append(again);
    }
    if(n.demo)paper.append(node('div','private-note','示例手记 · 可替换'));
    el('list').disabled=false;document.title=(n.title||n.cn)+' · '+siteName;
    readerRoute(n.id,origin);
  }
  function showIndex(scope=-1,origin=nav,query=''){
    if(busy||active<0||closing)return;
    if(readerEffect&&readerEffect.phase!==1)clearCurtain();
    if(!Number.isInteger(scope)||!districts[scope])scope=-1;
    const all=scope===-1,displayGroup=all?active:scope;
    dialog.dataset.view='index';
    dialog.dataset.scope=all?'all':districts[scope].id;
    sprig.src='./assets/'+districts[displayGroup].art+'.webp';
    const heading=all?'花园目录':districts[scope].cn;
    const picker=node('nav','index-tabs');picker.setAttribute('aria-label','按花区筛选手记');
    const find=node('input');find.id='find';find.type='search';find.value=query;
    find.placeholder=all?'搜索所有花区的手记或 #标签':'搜索本栏手记或 #标签';
    find.setAttribute('aria-label',find.placeholder);
    [null,...districts].forEach((d,j)=>{
      const b=node('button',null,d?d.cn:'全部');b.type='button';
      b.setAttribute('aria-pressed',String(scope===j-1));
      b.addEventListener('click',()=>{showIndex(j-1,origin,find.value);paper.querySelector('.index-tabs [aria-pressed=true]')?.focus({preventScroll:true})});
      picker.append(b);
    });
    const output=node('div','index-groups');output.setAttribute('aria-live','polite');
    paper.replaceChildren(label(heading),picker,find,output);
    function update(){
      const q=find.value.trim().toLowerCase();output.replaceChildren();
      let count=0;
      districts.forEach((d,i)=>{
        if(!all&&scope!==i)return;
        const selected=d.notes.map(id=>byId.get(id)).filter(n=>{
          if(!n)return false;
          if(!q)return true;
          const tags=n.tags||[];
          if(q.startsWith('#'))return tags.some(t=>('#'+String(t).replace(/^#/,'').toLowerCase()).includes(q));
          return [n.category,n.title,n.summary,n.cn,n.markdown,...(n.body||[]),...tags].join(' ').toLowerCase().includes(q);
        });
        if(q&&!selected.length)return;
        const group=node('section','index-group');
        const title=node('h2','indexSection'),open=node('button','group-link');
        const img=node('img');img.alt='';img.src='./assets/'+d.art+'.webp';img.draggable=false;
        open.append(img,node('span',null,d.cn),node('small',null,fmt(selected.length)));
        if(all)open.addEventListener('click',()=>showIndex(i,origin,find.value));
        else open.disabled=true;
        title.append(open);group.append(title);output.append(group);
        if(!selected.length)group.append(node('p','guide','这里还没有手记。'));
        count+=selected.length;
        selected.forEach(n=>{
          const b=node('button','entry'),lines=node('span');
          lines.append(node('strong',null,n.cn||n.title));
          if(n.cn&&n.title&&n.title!==n.cn)lines.append(node('small',null,n.title));
          b.append(lines);
          if(n.date)b.append(node('time',null,n.date));
          b.append(arrow());b.addEventListener('click',()=>read(n));group.append(b);
        });
      });
      if(q&&!count)output.append(node('p','guide','没有找到相关手记。'));
    }
    update();find.addEventListener('input',update);
    find.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();output.querySelector('button.entry')?.click()}});
    el('list').disabled=all;document.title=heading+' · '+siteName;
    readerRoute(all?'index':'index-'+districts[scope].id,origin);
  }
  function takeDown(){
    clearCurtain();
    if(!dialog.open)return;
    const prior=opener;
    opener=null;dialog.close();closing=false;
    meta.content='#10241b';
    document.title=active<0?siteName:districts[active].cn+' · '+siteName;
    if(prior?.isConnected&&!prior.closest('[hidden]')){
      if(prior.closest('.echo'))areas[active].focus({preventScroll:true});
      else prior.focus({preventScroll:true});
    }
    if(active>=0)scrollFrame();
  }
  function dismiss(){
    if(!dialog.open||closing)return;
    clearCurtain();
    if(history.state?.returnable&&location.hash){
      closing=true;history.back();
    }else{
      takeDown();route(locationKey(active));
    }
  }
  nav.addEventListener('click',()=>showIndex());el('list').addEventListener('click',()=>showIndex());el('dismiss').addEventListener('click',dismiss);
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  // A narrow band of filtered noise, modulated slowly. Generated locally and only after a user gesture.
  const sound=el('wind');let audio,gain,swell,enabled=false,breathAt=0;
  function setup(){
    audio=new (window.AudioContext||window.webkitAudioContext)();
    gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);
    const noise=audio.createBufferSource(), buf=audio.createBuffer(1,Math.floor(audio.sampleRate*4.17),audio.sampleRate), track=buf.getChannelData(0);
    for(let i=0;i<track.length;i++)track[i]=Math.random()*2-1;
    noise.buffer=buf;noise.loop=true;
    const soft=audio.createBiquadFilter();soft.type='lowpass';soft.frequency.value=650;soft.Q.value=.2;
    const leaves=audio.createBiquadFilter();leaves.type='bandpass';leaves.frequency.value=3000;leaves.Q.value=.9;
    swell=audio.createGain();swell.gain.value=.07;
    noise.connect(soft).connect(gain);noise.connect(leaves).connect(swell).connect(gain);
    const breeze=audio.createOscillator(),amount=audio.createGain();
    breeze.frequency.value=.087;amount.gain.value=210;
    breeze.connect(amount).connect(soft.frequency);breeze.start();noise.start();
  }
  function rustle(){
    if(!enabled||audio.currentTime<breathAt)return;
    const now=audio.currentTime;breathAt=now+.25;
    swell.gain.cancelScheduledValues(now);swell.gain.setTargetAtTime(.29,now,.055);swell.gain.setTargetAtTime(.07,now+.12,.19);
  }
  function spark(){
    if(!enabled)return;
    [880,1318.5].forEach((f,i)=>{
      const n=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+.075*i;
      n.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.61);
      n.connect(g).connect(gain);n.start(t);n.stop(t+.63);
    });
  }
  if(!window.AudioContext&&!window.webkitAudioContext)sound.hidden=true;
  sound.addEventListener('click',async()=>{
    try{
      if(!audio)setup();if(audio.state==='suspended')await audio.resume();
      enabled=!enabled;gain.gain.setTargetAtTime(enabled ? .155 : 0,audio.currentTime,.13);
      sound.setAttribute('aria-pressed',String(enabled));sound.title=enabled?'关闭叶声':'开启叶声';rustle();
      if(!enabled)setTimeout(()=>{if(!enabled)audio.suspend().catch(()=>{})},720);
    }catch{sound.title='当前浏览器无法使用音频';sound.disabled=true}
  });
  document.addEventListener('visibilitychange',()=>{
    if(!audio||!enabled)return;
    if(document.hidden)audio.suspend().catch(()=>{});else audio.resume().catch(()=>{});
  });


  function restore(first=false){
    let key='';try{key=decodeURIComponent(location.hash.slice(1))}catch{}
    clearCurtain();
    const scope=districts.findIndex(d=>'index-'+d.id===key);
    const note=byId.get(key),reading=!!note||key==='index'||scope>=0;
    const context=history.state?.garden;
    const i=reading?(Number.isInteger(context)&&areas[context]?context:note?note.group:scope>=0?scope:0):areas.findIndex(s=>s.id===key);
    if(dialog.open&&!reading)takeDown();
    const finish=()=>{
      routeActive=true;
      if(note){
        let origin=nav;
        if(note.group===i){
          const row=rings[i],slot=row.cards.findIndex(b=>b.dataset.note===key);
          if(slot>=0){
            origin=row.cards[slot];
            if(first||!history.state?.returnable)hop(i,slot,0,true);
          }
        }
        read(note,origin);
      }else if(key==='index'||scope>=0)showIndex(scope);
      routeActive=false;
    };
    if(first){display(i);finish()}
    else if(!busy&&active===i)finish();
    else{pendingRoute=finish;visit(i,true)}
  }
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  addEventListener('hashchange',()=>restore());
  addEventListener('resize',layout);document.fonts.ready.then(layout);
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||dialog.open||active<0||busy)return;
    if(readerEffect){if(e.key==='Escape')clearCurtain();return}
    if(e.key.toLowerCase()==='i'){showIndex();return}
    if(e.key==='Escape'){visit(-1);return}
    if(e.target.closest('[role=tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const d=({ArrowUp:-1,ArrowDown:1,PageUp:-1,PageDown:1})[e.key];
    if(d){e.preventDefault();turn(d)}
    if(['Home','End'].includes(e.key)){
      e.preventDefault();hop(active,e.key==='Home'?0:rings[active].cards.length-1);
    }
  });
  restore(true);
})();

