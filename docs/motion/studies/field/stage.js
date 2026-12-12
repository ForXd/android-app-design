(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const canvas=document.querySelector("canvas"), ctx=canvas.getContext("2d");
  const study=location.hash.slice(1)||"particle-core";
  const wave=study==="light-field";
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  document.documentElement.toggleAttribute("data-wave",wave);
  $("label").textContent=wave?"LIGHT FIELD":"PARTICLE CORE";
  $("parameter").textContent=wave?"波源位置":"展开程度";
  document.title=wave?"空间光场":"粒子聚合";

  const {sin,cos,pow,PI,sqrt}=Math, tau=2*PI;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const range=$("amount"), play=$("play"), change=$("switch");
  let width,height,size,cy,amount=wave ? .22 : 0,phase=.4,running=!reduced.matches;
  let raf=0,last=0,drag=null,auto=null,onscreen=true;
  // A single set of stable point identities for both the sphere and the spiral disk.
  const points=Array.from({length:2400},(_,i)=>{
    const t=(i+.5)/2400,y=1-t*2;
    return {y,r:sqrt(1-y*y),angle:i*PI*(3-sqrt(5)),arm:sqrt(t)*tau*1.53+(i%4)*PI/2,
      noise:sin(i*950.31)*cos(i*149.1),disk:sqrt(t)};
  });
  function stars(){
    const zoom=size*.37, spin=phase*.47+amount*.86;
    const pitch=.31+.22*sin(phase*.55),c=cos(pitch),s=sin(pitch);
    for(const p of points){
      const k=clamp((amount-.08*p.noise)/.92);
      const a=p.angle+spin, f=p.arm+spin+.27*p.noise;
      const r=p.r*(1+.05*cos(a*5+p.y*6-phase*1.9)+.028*sin(a*3-p.y*11+phase*2.5));
      const d=(.12+p.disk*1.06+.065*p.noise);
      const x=r*cos(a)*(1-k)+d*cos(f)*k;
      const y=p.y*(1-k)+(.06*p.noise+.045*sin(4*f+phase))*k;
      const z=r*sin(a)*(1-k)+d*sin(f)*k;
      const v=z*c-y*s, u=y*c+z*s;
      const px=zoom/(1-.21*v),sx=x*px,sy=u*px-.19*x*k*px;
      const b=clamp(.55+.42*v+.25*p.noise);
      const radius=(.65+1.72*b)*size/355;
      ctx.fillStyle=palette[Math.round(clamp(.52+.32*u+.21*x+.1*p.noise)*63)];
      ctx.globalAlpha=.22+.76*b;
      ctx.fillRect(sx-radius*.5,sy-radius*.5,radius,radius);
      if(b>.66){
        ctx.globalAlpha=.077*b;
        ctx.beginPath();ctx.arc(sx,sy,radius*2.6,0,tau);ctx.fill();
      }
    }
  }
  const palette=Array.from({length:64},(_,i)=>wave?
    'hsl('+(272+i*2.16)+' 100% '+(60+.21*i)+'%)':
    'hsl('+(167+i*1.86)+' 100% '+(66+.12*i)+'%)');
  function landscape(){
    const sx=width*.68,sy=Math.min(width,height*1.23)*.39,focus=(amount-.5)*1.23;
    for(let j=0;j<=55;j++){
      const z=j/55, p=1/(1.5-z*.71);
      const t=(z-.5)*2.28;
      ctx.beginPath();
      for(let i=-70;i<=70;i++){
        const x=i/65,offset=x-focus;
        const dist=sqrt(offset*offset+t*t*.38);
        const field=cos(9*dist-phase*2.4-amount*5)*Math.exp(-dist*1.56);
        const h=.63*field+.21*cos(5*x+4*z+phase*1.15)+.12*sin(7*x-7*z-phase*1.48);
        const dx=x*sx*p,dy=(t*.55-h-.13*x)*sy*p;
        const f=clamp(.55+.41*field-.22*x+.14*sin(phase+z*4)+.2*h);
        const a=(.1+.9*pow(sin(PI*z),.6))*(.52+.48*f);
        const r=Math.min(width,560)/370*(.93+.94*f)*p;
        ctx.fillStyle=palette[Math.round(f*63)];
        ctx.globalAlpha=a;ctx.fillRect(dx,dy,r,r);
        if(i%2===0){ctx.lineTo(dx,dy);}
      }
      ctx.lineWidth=.52;ctx.globalAlpha=.17;ctx.strokeStyle=palette[Math.round(52-38*z)];ctx.stroke();
    }
    ctx.beginPath();ctx.fillStyle="#ffdcbe";ctx.globalAlpha=.97;
    ctx.arc(focus*sx*.875,sy*.78,3.5,0,tau);ctx.fill();
  }
  function draw(){
    ctx.clearRect(0,0,width,height);
    ctx.save();ctx.translate(width/2,cy);
    ctx.globalCompositeOperation="lighter";
    if(wave)landscape();else stars();
    ctx.restore();
  }
  function setAmount(v){
    amount=clamp(v);
    const percent=Math.round(amount*100);
    range.value=percent;
    range.style.setProperty("--pos",percent+"%");
    $("value").textContent=percent+"%";
    const label=wave?(amount<.5?"移向右侧":"移向左侧"):(amount<.5?"展开星盘":"聚合成球");
    if(change.textContent!==label)change.textContent=label;
  }
  function setPlay(on){
    running=on;
    play.setAttribute('aria-label',on?"暂停循环":"播放循环");
    play.querySelector("path").setAttribute("d",on?"M6 4h4v16H6zM14 4h4v16h-4z":"M6 3L21 12L6 21Z");
    refresh();
  }
  function interrupt(){
    if(auto){auto.resolve();auto=null}
  }
  function tick(now){
    raf=0;
    if(last&&running)phase+=Math.min(now-last,65)*.001;
    last=now;
    if(auto){
      const {start,from,to,ms,demo}=auto;
      const t=clamp((now-start)/ms);
      const u=demo?clamp(Math.min((t-.064)*2.7,(.954-t)*2.8)):t;
      const ease=u*u*u*(10-15*u+6*u*u);
      setAmount(from+(to-from)*ease);
      if(t===1)interrupt();
    }
    draw();
    if(running||auto)raf=requestAnimationFrame(tick);
  }
  function refresh(){
    cancelAnimationFrame(raf);last=0;raf=0;
    if(!document.hidden&&onscreen&&(running||auto))raf=requestAnimationFrame(tick);
  }
  function move(to,demo=false){
    interrupt();
    if(reduced.matches){setAmount(to);draw();return Promise.resolve()}
    return new Promise(resolve=>{
      auto={resolve,from:amount,start:performance.now(),to,ms:demo?2920:720,demo};
      refresh();
    });
  }
  change.onclick=()=>move(amount<.5?1:0);
  play.onclick=()=>{interrupt();setPlay(!running)};
  range.oninput=()=>{interrupt();setAmount(range.valueAsNumber/100);draw()};
  // Invert the projection used for the wave marker, including its perspective factor.
  const wavePosition=x=>.5+(x/width-.5)/(1.23*.68*.875);
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    interrupt();canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,amount,moved:false};
    if(wave){setAmount(wavePosition(e.clientX));draw()}
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    if(Math.abs(e.clientX-drag.x)>3)drag.moved=true;
    setAmount(wave?wavePosition(e.clientX):drag.amount+(e.clientX-drag.x)/(.69*width));
    draw();
  };
  canvas.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    if(!wave&&!drag.moved)change.click();drag=null;
  };
  canvas.onlostpointercapture=()=>{drag=null};
  window.demoPlay=()=>{
    phase=.4;setAmount(0);draw();
    return move(1,true);
  };
  new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,2);
    width=canvas.clientWidth;height=canvas.clientHeight;
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const tall=width/height<.8;cy=height*(tall ? .432 : .5);
    size=Math.min(width,height*(tall ? .85 : .99));
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;refresh()}).observe(canvas);
  document.addEventListener("visibilitychange",refresh);
  reduced.addEventListener("change",()=>{interrupt();setPlay(!reduced.matches)});
  setAmount(amount);setPlay(running);
})();
