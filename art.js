/* Passive artwork. The host chooses district and transition progress.
 * Each leaf bank has an opaque lining, a painted midplane and a loose frond.
 * Motion updates only six compositor transforms; no pixel reads or timers. */
(() => {
  'use strict';
  const artRoot = new URL('assets/',document.currentScript.src).href;
  let serial=0;
  function panel(right,plane) {
    const id='canopy-'+(++serial);
    const edge=right?'M0 0H785 Q717 131 784 200 Q846 252 778 316 T727 460 Q828 526 724 620 T789 767 Q827 844 727 909 L740 1000H0Z':'M0 0H713 Q839 93 749 166 T702 283 Q820 375 721 488 Q656 563 773 660 T753 830 Q705 874 796 1000H0Z';
    const spr=(name,x,y,w,h,deg,opacity=1,flip=false)=>'<image mask="url(#'+id+'-soft)" width="'+w+'" height="'+h+'" preserveAspectRatio="none" href="'+artRoot+name+'.webp" transform="translate('+x+' '+y+') rotate('+deg+')'+(flip?' translate('+w+' 0) scale(-1 1)':'')+'" opacity="'+opacity+'"/>';
    const open='<div class="canopy '+(right?'east':'west')+' plane-'+plane+'"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="none">'+
      '<defs><clipPath id="'+id+'"><path d="'+edge+'"/></clipPath><linearGradient id="'+id+'-fade" x2="0" y2="1"><stop offset=".58" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="'+id+'-soft" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1"><rect width="1" height="1" fill="url(#'+id+'-fade)"/></mask></defs>';
    let draw='';
    if(plane===0){
      // Both solid painted contours extend past the midline. The foreground tips may be sparse.
      draw='<g clip-path="url(#'+id+')"><rect width="1000" height="1000" fill="#0e2318"/><image href="'+artRoot+'bg.webp" x="'+(right?-920:-150)+'" y="-60" width="1940" height="1120" preserveAspectRatio="xMidYMid slice"/>'+
           spr('blades',-315,490,1430,750,-14,.48,!right)+'</g>'+
          (right?spr('branches',543,1150,1460,425,-94,.98):spr('branches',492,1210,1520,489,-90,.96,true));
    }else if(plane===1){
      draw=right?spr('blades',971,-168,1430,540,90,1,true)+spr('branches',360,-224,1470,525,69,.77,true)
                :spr('blades',982,-145,1420,514,93,1)+spr('branches',425,1000,1220,485,-100,.9);
    }else{
      // Close-up leaves pass on a shorter arc, exposing the grain of the oil paint.
      draw=right?spr('branches',-78,1004,1610,850,-68,.98,true)+spr('blades',777,551,1210,854,118,.92)
                :spr('branches',168,1090,1350,808,-96,1)+spr('blades',842,-720,1236,900,105,.98,true);
    }
    return open+draw+'</svg></div>';
  }
  function mount({motif,curtain}) {
    curtain.setAttribute('aria-hidden','true');
    motif.setAttribute('aria-hidden','true');
    curtain.innerHTML=[0,1,2].map(i=>panel(false,i)+panel(true,i)).join('');
    const leaves=Array.from(curtain.children);
    let current='study',lastWidth=0,lastHeight=0;
    // Displacement lags are zero at both endpoints, reversible even on interrupted tabs.
    const delays=[-.28,-.44,.31,.19,.59,.77], bends=[-3,3,9,-8,-22,18];
    function cover(p){
      p=Math.max(0,Math.min(1,Number(p)||0));
      curtain.toggleAttribute('data-active',p>0);
      if(!p)return;
      const lag=p*(1-p);
      for(let i=0;i<6;i++){
        const x=(i%2?1:-1)*(1-p-delays[i]*lag)*106;
        leaves[i].style.transform='translate3d('+x.toFixed(3)+'%,0,0) rotate('+(bends[i]*lag).toFixed(3)+'deg)';
      }
    }
    function resize(force=false) {
      const w=motif.clientWidth||innerWidth,h=motif.clientHeight||innerHeight;
      if(!force&&w===lastWidth&&h===lastHeight)return;
      lastWidth=w;lastHeight=h;
      motif.innerHTML=diagram(current,w,h);
    }
    function setDistrict(id){current=id;resize(true)}
    cover(0);resize();
    return {cover,resize,setDistrict};
  }
  window.GardenArt={mount};
  function diagram(id,w,h){
    const tall=w/h<.94;
    const cx=w*(tall?.55:.643),cy=h*(tall?.525:.51),r=Math.min(w*.407,h*.326);
    const color=({study:'#afd8b8',research:'#c5c0ec',hobbies:'#e1a482',finds:'#e9ce7a',ideas:'#e5bccf'})[id]||'#afd8b8';
    const n=x=>Math.round(x*10)/10;
    let out='';
    function path(s,a=.45,b=1,d=''){out+='<path d="'+s+'" stroke-opacity="'+a+'" stroke-width="'+b+'" '+(d?'stroke-dasharray="'+d+'"':'')+'/>'}
    function spot(x,y,size=2,a=.8){out+='<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+size+'" fill="currentColor" stroke="none" opacity="'+a+'"/>'}
    function circle(x,y,size,a=.48,d=''){out+='<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(size)+'" stroke-opacity="'+a+'" stroke-dasharray="'+(d||'none')+'"/>'}
    function line(x,y,X,Y,a,b,d){path('M'+n(x)+' '+n(y)+'L'+n(X)+' '+n(Y),a,b,d)}
    function chain(points,a,b,d,close=false){path(points.map(([x,y],i)=>(i?'L':'M')+n(x)+' '+n(y)).join('')+(close?'Z':''),a,b,d)}
    function polar(t,R=r){return [cx+R*Math.cos(t),cy+R*Math.sin(t)]}
    function move(kind,dx,dy){
      out+='<g class="rule" style="--mid-x:'+n(dx*.5)+'px;--mid-y:'+n(dy*.5)+'px;--end-x:'+n(dx)+'px;--end-y:'+n(dy)+'px">';
    }
    const cen='style="transform-origin:'+cx+'px '+cy+'px"';
    if(id==='study'){
      const x=cx-r*.83,y=cy-r*.56,step=r*.283;
      for(let j=-1;j<=7;j++)line(x+step*j,y-step*1.43,x+step*j,y+step*5.7,j===0||j===6?.47:.17,j===0||j===6?1:.8);
      for(let i=-1;i<=5;i++)line(x-step*1.5,y+step*i,w,y+step*i,i===0||i===4?.43:.17,i===0||i===4?1:.8);
      line(x-4*step,y+4*step,x+8*step,y-.6*step,.55,1.1);
      for(let j=0;j<=24;j++){
        const X=x+step*j*.25;line(X,y,X,y-(j%4===0?8:3),.57);
        if(j%8===0)spot(X,y,2.5);
      }
      for(let k=0;k<3;k++){let X=x+3*k*step,Y=y+(4-4.6*(3*k+4)/12)*step;circle(X,Y,4,.71);spot(X,Y,1.5)}

      // Two projectors and a cursor read the same inclined line.
      const Y=y+step*(4-4.6/3), dx=step*6,dy=-step*2.3;
      move('x',dx,0);line(x,y-.43*step,x,y+step*4.42,.69,1,'5 3');
      path('M'+n(x-5)+' '+n(y-13)+'h10l-5 7z',.85,1.3);
      out+='</g>';
      move('y',0,dy);line(x-step*2,Y,x+7.6*step,Y,.54,.9,'3 4');out+='</g>';
      move('point',dx,dy);spot(x,Y,3.2,1);circle(x,Y,8,.8);out+='</g>';
    }else if(id==='research'){
      for(let i=1;i<5;i++)circle(cx,cy,r*i/4,i===4?.67:.39,i===3?'3 5':'');
      line(cx-1.35*r,cy,cx+1.35*r,cy,.42);
      line(cx,cy-1.18*r,cx,cy+1.18*r,.43);
      for(let i=0;i<72;i++){let t=i*Math.PI/36;line(...polar(t,r+3),...polar(t,r+(i%6?6:13)),i%6?.33:.78)}
      for(let [t,z] of [[3.35,.78],[.49,.47],[1.72,.9],[5.86,.83],[4.36,.57],[2.58,.51]]){
        let [x,y]=polar(t,z*r);spot(x,y,2.75);circle(x,y,7,.42);
        out+='<circle class="response" style="--phase:'+(14*t/(Math.PI*2)-14)+'s" cx="'+x+'" cy="'+y+'" r="8" stroke-width="1.45"/>';
      }
      out+='<g class="scan" '+cen+'>';
      for(let i=0;i<14;i++){
        const [X,Y]=polar(-i*.033),[u,v]=polar(-(i+1)*.033);
        out+='<path d="M'+cx+' '+cy+'L'+X+' '+Y+'L'+u+' '+v+'Z" fill="currentColor" opacity="'+(.185-i*.012)+'" stroke="none" />';
      }
      line(cx,cy,...polar(0),.92,1.3);spot(...polar(0),2.5,1);
      out+='</g>';
    }else if(id==='hobbies'){
      const corners=[1,.83,1.17,.84,1.12,.92,1.27].map((f,i)=>polar(.12+i*2*Math.PI/7,f*r));
      const inner=corners.map((_,i)=>polar(.47+i*2*Math.PI/7,r*(i%2?.44:.59)));
      out+='<g class="cut" '+cen+'>';
      chain(corners,.62,1.05,'',true);chain(inner,.52,1,'',true);
      corners.forEach(([x,y],i)=>{
        line(x,y,...inner[i],.49);line(x,y,...inner[(i+6)%7],.34);spot(x,y,2.8);spot(...inner[i],1.8);
        const vertices=[corners[i],corners[(i+1)%7],inner[i]].map(a=>a.map(n).join(',')).join(' ');
        out+='<polygon class="facet" points="'+vertices+'" style="--phase:'+(i/7-1)*11+'s"/>';
      });
      chain([inner[1],inner[3],inner[5],inner[0]],.39);out+='</g>';
    }else if(id==='finds'){
      const stars=[[.025,.52],[.29,.433],[.39,.23],[.478,.43],[.625,.50],[.72,.35],[.785,.49],[.967,.185],[.86,.75],[.74,.659],[.60,.817],[.499,.688],[.314,.747]].map(([x,y])=>[x*w,y*h]);
      for(const [arr,dur] of [[stars.slice(0,8),9.5],[stars.slice(8).reverse().concat([stars[6]]),7.2]]){
        chain(arr,.49,1.04);
        out+='<polyline points="'+arr.map(a=>a.map(n).join(',')).join(' ')+'" class="thread" pathLength="100" style="--period:'+dur+'s"/>';
      }
      chain([stars[4],stars[11]],.53,1,'4 6');
      stars.forEach(([x,y],i)=>{let s=i%3?4.75:9.5;out+='<path class="star" style="--phase:'+(-i*.633)+'s" d="M'+n(x)+' '+n(y-s)+'l'+n(s*.28)+' '+n(s*.74)+' '+n(s*.72)+' '+n(s*.26)+' '+n(-s*.72)+' '+n(s*.26)+' '+n(-s*.28)+' '+n(s*.74)+' '+n(-s*.28)+' '+n(-s*.74)+' '+n(-s*.72)+' '+n(-s*.26)+' '+n(s*.72)+' '+n(-s*.26)+'Z" stroke="none" fill="currentColor" opacity=".81"/>';});
    }else{
      // Each path extends one full wavelength past the frame, hiding the loop seam.
      line(0,cy,w,cy,.29,.86,'4 7');
      for(const [f,p,A,a,T,dir] of [[tall?3:4.3,.64,r*.6,.74,14,1],[tall?3:4.3,-.51,r*.61,.45,18,-1],[tall?6:8.6,1.15,r*.23,.48,11,1]]){
        const lambda=2*w/f, pts=Array.from({length:360},(_,i)=>{
          const x=i*(w+lambda)/359-(dir>0?lambda:0);
          return [x,cy+A*Math.sin(x/w*f*Math.PI+p)]
        });
        out+='<g class="carrier" style="--period:'+T+'s;--shift:'+dir*lambda+'px">';
        chain(pts,a,a>.5?1.35:1,a===.48?'2 5':'');out+='</g>';
        if(a>.5)for(let i=1;i<9;i++){
          const x=w*i/9, theta=x/w*f*.5+p/(2*Math.PI),delay=-T*((5-.25-theta)%1);
          line(x,cy-A-4,x,cy+A+4,.24,.84,'2 6');
          out+='<circle class="sample" style="--top:'+-A+'px;--bottom:'+A+'px;--period:'+T+'s;--phase:'+delay+'s" cx="'+x+'" cy="'+cy+'" r="2.5" fill="currentColor" stroke="none" opacity=".91"/>';
        }
      }
    }
    return '<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true" style="color:'+color+';stroke:currentColor;stroke-width:1;stroke-linecap:round;stroke-linejoin:round">'+out+'</svg>';
  }
})();

