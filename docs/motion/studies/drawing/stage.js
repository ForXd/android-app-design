(() => {
  const $ = id => document.getElementById(id);
  const pad=$('pad'), snap=$('snap'), demo=$('demo');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const TAU=2*Math.PI;
  const HOLD=440;
  let boardHeight=250,offsetY=0;
  const original=[...pad.children];
  function layoutPad(){
    const h=innerWidth/innerHeight<.8?Math.max(310,pad.clientHeight*480/pad.clientWidth):250;
    const previous=offsetY;boardHeight=h;offsetY=(h-250)*.49;
    pad.setAttribute('viewBox','0 0 480 '+h);
    for(const el of original){
      if(el.tagName.toLowerCase()==='rect'){el.setAttribute('height',h);continue;}
      if(el.id==='measure'){el.setAttribute('y',h-26);continue;}
      if(el.id||el.tagName.toLowerCase()==='defs')continue;
      if(el.tagName.toLowerCase()==='g'&&el.getAttribute('fill')==='#242c35')continue;
      if(el.tagName.toLowerCase()==='path')continue;
      if(!el.dataset.origin)el.dataset.origin=el.getAttribute('transform') || ' ';
      el.setAttribute('transform','translate(0 '+offsetY+') '+el.dataset.origin);
    }
    return offsetY-previous;
  }
  layoutPad();
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>t*t*(3-2*t);
  const point=(x,y,pressure=.5)=>({x,y,pressure});
  function specimen(){
    return Array.from({length:99},(_,i)=>{
      const t=i/98, a=t*TAU-.67;
      const radius=76+7*Math.sin(a*3+.3)+5*Math.sin(a*5-1.1)+2*Math.sin(a*9);
      return point(239+Math.cos(a)*radius,144+offsetY+Math.sin(a)*(radius*.97),.55+.3*Math.sin(a*2+.8));
    });
  }
  // Near circles must close, surround the center, and remain close to a common radius.
  function inspect(points){
    if(points.length<12)return null;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,length=0;
    points.forEach((p,i)=>{left=Math.min(left,p.x);right=Math.max(right,p.x);top=Math.min(top,p.y);bottom=Math.max(bottom,p.y);if(i)length+=dist(points[i-1],p);});
    const w=right-left,h=bottom-top;
    if(Math.min(w,h)<24||Math.min(w,h)/Math.max(w,h)<.72)return null;
    const center=point((left+right)/2,(top+bottom)/2),r=(w+h)/4;
    if(dist(points[0],points[points.length-1])>.56*r||length<TAU*r*.8||length>TAU*r*1.22)return null;
    let mse=0;
    const bins=new Set();
    const matched=points.map(p=>{
      const a=Math.atan2(p.y-center.y,p.x-center.x);
      mse+=(dist(p,center)-r)**2;bins.add(Math.floor((a+Math.PI)*12/TAU)%12);
      return point(center.x+r*Math.cos(a),center.y+r*Math.sin(a),p.pressure);
    });
    if(bins.size<11||Math.sqrt(mse/points.length)/r>.16)return null;
    matched[matched.length-1]={...matched[0]};
    return {matched,r};
  }
  // Keep pressure during correction. Render the brush as a ribbon, with one offset print color.
  function ribbon(points){
    if(points.length===0)return '';
    if(points.length===1){const p=points[0];return 'M'+(p.x-3)+' '+p.y+'a3 3 0 1 0 6 0a3 3 0 1 0-6 0';}
    const left=[],right=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
      const dx=next.x-prev.x,dy=next.y-prev.y,m=Math.hypot(dx,dy)||1;
      const width=3.2+3.3*p.pressure;
      left.push((p.x-width*dy/m).toFixed(2)+','+(p.y+width*dx/m).toFixed(2));
      right.push((p.x+width*dy/m).toFixed(2)+','+(p.y-width*dx/m).toFixed(2));
    }
    return 'M'+left.join('L')+'L'+right.reverse().join('L')+'Z';
  }
  let raw=specimen(), fit=inspect(raw), amount=0, visible=raw.length, held=null, holdOrigin=null;
  let holdTimer=0,frame=0,complete=null,goal=false,mode='手绘稿';
  function paint(){
    const pts=raw.slice(0,visible).map((p,i)=>{
      const q=fit?.matched[i];
      return q?point(p.x+(q.x-p.x)*amount,p.y+(q.y-p.y)*amount,p.pressure):p;
    });
    const d=ribbon(pts);
    $('main-ink').setAttribute('d',d);$('offset-ink').setAttribute('d',d);
    const end=pts[pts.length-1],nib=$('nib');
    nib.style.display=end&&['落笔中','停笔待校正','套准中'].includes(mode)?'':'none';
    if(end)nib.setAttribute('transform','translate('+end.x+' '+end.y+')');
    $('measure').textContent=fit?'Ø '+(fit.r*2).toFixed(0):'Ø —';
  }
  function describe(next,hint){
    mode=next;$('mode').textContent=next;$('hint').textContent=hint;
    $('status').textContent=next+'，'+hint;snap.disabled=!fit;
    snap.textContent=goal?'还原手稿':'套准';
    snap.setAttribute('aria-label',goal?'还原原始手绘笔迹':'将当前近圆套准为圆形');
  }
  function cancel(){
    clearTimeout(holdTimer);cancelAnimationFrame(frame);
    if(complete){const done=complete;complete=null;done();}
  }
  function run(ms,render){
    cancel();
    return new Promise(resolve=>{
      complete=resolve;const start=performance.now();
      function tick(now){const u=clamp((now-start)/ms);render(u);if(u<1)frame=requestAnimationFrame(tick);else{complete=null;resolve();}}
      frame=requestAnimationFrame(tick);
    });
  }
  function settle(){
    describe(goal?'已套准':'手绘稿',goal?'保留原笔迹，可随时还原':'画个近圆，按住收笔处');paint();
  }
  function correct(on){
    if(!fit)return;
    visible=raw.length;
    goal=on;const from=amount,to=on?1:0;
    describe(on?'套准中':'还原中',on?'保留笔触，只整理轮廓':'返回原来的笔迹');
    if(reduce.matches){cancel();amount=to;settle();return;}
    return run(330,t=>{amount=from+(to-from)*ease(t);if(t===1)settle();else paint();});
  }
  function pointerPoint(e){
    const ctm=pad.getScreenCTM(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse());
    return point(Math.max(2,Math.min(478,p.x)),Math.max(2,Math.min(boardHeight-2,p.y)),e.pressure>0?e.pressure:.5);
  }
  function waitForHold(p){
    clearTimeout(holdTimer);holdOrigin=p;
    holdTimer=setTimeout(()=>{
      if(held===null||goal)return;
      fit=inspect(raw);
      if(fit)correct(true);
    },HOLD);
  }
  pad.addEventListener('pointerdown',e=>{
    if(held!==null||!e.isPrimary||e.button!==0)return;
    cancel();held=e.pointerId;pad.setPointerCapture(held);
    raw=[pointerPoint(e)];visible=1;fit=null;amount=0;goal=false;
    describe('落笔中','画个近圆，回到起点');paint();waitForHold(raw[0]);
  });
  pad.addEventListener('pointermove',e=>{
    if(held!==e.pointerId||goal)return;
    const p=pointerPoint(e);if(dist(p,raw[raw.length-1])<.9)return;
    raw.push(p);visible=raw.length;fit=inspect(raw);
    if(dist(p,holdOrigin)>2.5)waitForHold(p);
    const next=fit?'停笔待校正':'落笔中';
    if(mode!==next)describe(next,fit?'保持按下，等待套准':'画个近圆，回到起点');
    paint();
  });
  function release(e){
    if(e.pointerId!==held)return;
    clearTimeout(holdTimer);held=null;
    if(!goal){fit=inspect(raw);describe('手绘稿',fit?'可点套准，也可重画':'保留自由笔迹，仅校正近圆');paint();}
  }
  pad.addEventListener('pointerup',release);
  pad.addEventListener('pointercancel',release);
  pad.addEventListener('lostpointercapture',release);
  snap.addEventListener('click',()=>{if(held===null)correct(!goal);});
  window.demoPlay=()=>{
    cancel();if(held!==null&&pad.hasPointerCapture(held))pad.releasePointerCapture(held);held=null;
    raw=specimen();fit=inspect(raw);amount=0;goal=false;visible=0;
    if(reduce.matches){visible=raw.length;goal=true;amount=1;settle();return Promise.resolve();}
    describe('落笔中','示范 / 沿纸面画下近圆');paint();
    return run(2380,t=>{
      if(t<.49){visible=Math.max(1,Math.round(raw.length*ease(t/.49)));}
      else if(t<.68){visible=raw.length;if(mode!=='停笔待校正')describe('停笔待校正','保持按下，等待套准');}
      else if(t<.84){goal=true;amount=ease(clamp((t-.68)/.16));if(mode!=='套准中')describe('套准中','保留笔触，只整理轮廓');}
      else{visible=raw.length;goal=true;amount=1;if(mode!=='已套准')settle();}
      paint();
    });
  };
  demo.addEventListener('click',()=>window.demoPlay());
  reduce.addEventListener('change',()=>{cancel();amount=goal?1:0;visible=raw.length;settle();});
  let previousWidth=pad.clientWidth,previousHeight=pad.clientHeight;
  new ResizeObserver(()=>{if(!pad.clientWidth||!pad.clientHeight||(pad.clientWidth===previousWidth&&pad.clientHeight===previousHeight))return;
    previousWidth=pad.clientWidth;previousHeight=pad.clientHeight;
    const delta=layoutPad();raw=raw.map(p=>({...p,y:p.y+delta}));fit=inspect(raw);paint();
  }).observe(pad);
  settle();
})();
