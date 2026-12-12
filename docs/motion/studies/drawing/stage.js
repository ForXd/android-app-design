(() => {
  const $ = id => document.getElementById(id);
  const pad=$('pad'), snap=$('snap'), demo=$('demo');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const TAU=2*Math.PI;
  const HOLD=440;
  let boardHeight=400,centerY=200;
  for(const button of document.querySelectorAll('[data-ink]')){
    button.style.setProperty('--color',button.dataset.ink);
    button.onclick=()=>{
      document.documentElement.style.setProperty('--ink',button.dataset.ink);
      for(const swatch of button.parentNode.children)swatch.setAttribute('aria-pressed',String(swatch===button));
    };
  }
  function layoutPad(){
    boardHeight=pad.clientHeight*480/pad.clientWidth;
    centerY=boardHeight/2;
    pad.setAttribute('viewBox','0 0 480 '+boardHeight);
  }
  layoutPad();
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>t*t*(3-2*t);
  const point=(x,y,pressure=.5)=>({x,y,pressure});
  function specimen(){
    return Array.from({length:169},(_,i)=>{
      const t=i/168, a=t*TAU-.67;
      const radius=Math.min(146,centerY*.68)*(1+.095*Math.sin(a*3+.3)+.072*Math.sin(a*5-1.1)+.024*Math.sin(a*9));
      return point(240+Math.cos(a)*radius,centerY+Math.sin(a)*(radius*.97),.55+.3*Math.sin(a*2+.8));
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
    return {matched,r,center};
  }
  // Preserve pressure and pull a thin dry edge alongside the brush.
  function ribbon(points){
    if(points.length===0)return '';
    if(points.length===1){const p=points[0];return 'M'+(p.x-3)+' '+p.y+'a3 3 0 1 0 6 0a3 3 0 1 0-6 0';}
    const left=[],right=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
      const dx=next.x-prev.x,dy=next.y-prev.y,m=Math.hypot(dx,dy)||1;
      const width=Math.min(1,centerY/155)*(3+11*p.pressure);
      left.push((p.x-width*dy/m).toFixed(2)+','+(p.y+width*dx/m).toFixed(2));
      right.push((p.x+width*dy/m).toFixed(2)+','+(p.y-width*dx/m).toFixed(2));
    }
    $('hair').setAttribute('d','M'+right.slice(Math.round(right.length*.17)).join('L'));
    return 'M'+left.join('L')+'L'+right.reverse().join('L')+'Z';
  }
  let raw=specimen(), fit=inspect(raw), amount=0, visible=raw.length, held=null, holdOrigin=null;
  let holdTimer=0,frame=0,complete=null,goal=false,mode='手绘稿';
  function paint(){
    const pts=raw.slice(0,visible).map((p,i)=>{
      const q=fit?.matched[i];
      return q?point(p.x+(q.x-p.x)*amount,p.y+(q.y-p.y)*amount,p.pressure):p;
    });
    if(pts.length<2)$('hair').setAttribute('d','');
    const d=ribbon(pts);
    const cross=$('guides');
    cross.style.display=fit?'':'none';
    if(fit){
      cross.setAttribute("transform",'translate('+fit.center.x+' '+fit.center.y+')');
      $('guide').setAttribute('r',fit.r);
      const radius=fit.r+Math.min(33,fit.r*.21);
      if(cross.dataset.r!==String(radius)){
        cross.dataset.r=radius;
        $('ticks').innerHTML=Array.from({length:72},(_,i)=>'<path stroke-width="'+(i%9?.8:1.8)+'" transform="rotate('+i*5+')" d="M0 -'+radius+'v-'+(i%9?4:11)+'"/>').join('');
      }
    }
    $('main-ink').setAttribute('d',d);$('offset-ink').setAttribute('d',d);
    const end=pts[pts.length-1],nib=$('nib');
    nib.style.display=end&&['落笔中','停笔待校正','整圆中'].includes(mode)?'':'none';
    if(end)nib.setAttribute('transform','translate('+end.x+' '+end.y+')');
    $('measure').textContent=fit?'Ø '+(fit.r*2).toFixed(0):'Ø —';
  }
  function holdProgress(fraction){
    $('progress').setAttribute('stroke-dashoffset',1-clamp(fraction));
  }
  function describe(next,hint){
    if(next!=='停笔待校正')holdProgress(0);
    mode=next;$('mode').textContent=next;$('hint').textContent=hint;
    $('status').textContent=next+'，'+hint;snap.disabled=!fit;
    snap.textContent=goal?'还原手稿':'整圆';
    snap.setAttribute('aria-label',goal?'还原原始手绘笔迹':'将当前近圆校正为正圆');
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
    describe(goal?'已整圆':'手绘稿',goal?'保留原笔迹，可随时还原':'画个近圆，按住收笔处');paint();
  }
  function correct(on){
    if(!fit)return;
    visible=raw.length;
    goal=on;const from=amount,to=on?1:0;
    describe(on?'整圆中':'还原中',on?'保留笔触，只整理轮廓':'返回原来的笔迹');
    if(reduce.matches){cancel();amount=to;settle();return;}
    return run(330,t=>{amount=from+(to-from)*ease(t);if(t===1)settle();else paint();});
  }
  function pointerPoint(e){
    const ctm=pad.getScreenCTM(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse());
    return point(Math.max(2,Math.min(478,p.x)),Math.max(2,Math.min(boardHeight-2,p.y)),e.pressure>0?e.pressure:.5);
  }
  function waitForHold(p){
    clearTimeout(holdTimer);holdOrigin=p;
    cancelAnimationFrame(frame);
    const at=performance.now();
    function indicate(now){
      if(!fit||goal||held===null)return;
      holdProgress((now-at)/HOLD);
      if(now-at<HOLD)frame=requestAnimationFrame(indicate);
    }
    if(fit&&!reduce.matches)frame=requestAnimationFrame(indicate);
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
    if(mode!==next)describe(next,fit?'保持按下，等待整圆':'画个近圆，回到起点');
    paint();
  });
  function release(e){
    if(e.pointerId!==held)return;
    clearTimeout(holdTimer);held=null;
    if(!goal){fit=inspect(raw);describe('手绘稿',fit?'可点整圆，也可重画':'保留自由笔迹，仅校正近圆');paint();}
  }
  pad.addEventListener('pointerup',release);
  pad.addEventListener('pointercancel',release);
  pad.addEventListener('lostpointercapture',release);
  snap.addEventListener('click',()=>{if(held===null)correct(!goal);});
  window.demoPlay=()=>{
    cancel();if(held!==null&&pad.hasPointerCapture(held))pad.releasePointerCapture(held);held=null;
    raw=specimen();fit=inspect(raw);amount=0;goal=false;visible=0;
    if(reduce.matches){visible=raw.length;goal=true;amount=1;settle();return Promise.resolve();}
    describe('落笔中','沿纸面画一个近圆');paint();
    return run(2380,t=>{
      if(t<.49){visible=Math.max(1,Math.round(raw.length*ease(t/.49)));}
      else if(t<.68){visible=raw.length;holdProgress((t-.49)/.19);if(mode!=='停笔待校正')describe('停笔待校正','保持按下，等待整圆');}
      else if(t<.82){goal=true;amount=ease(clamp((t-.68)/.14));if(mode!=='整圆中')describe('整圆中','保留笔触，只整理轮廓');}
      else{visible=raw.length;goal=true;amount=1;if(mode!=='已整圆')settle();}
      paint();
    });
  };
  demo.addEventListener('click',()=>window.demoPlay());
  reduce.addEventListener('change',()=>{cancel();amount=goal?1:0;visible=raw.length;settle();});
  let previousWidth=pad.clientWidth,previousHeight=pad.clientHeight;
  new ResizeObserver(()=>{if(!pad.clientWidth||!pad.clientHeight||(pad.clientWidth===previousWidth&&pad.clientHeight===previousHeight))return;
    previousWidth=pad.clientWidth;previousHeight=pad.clientHeight;
    const prev=centerY;layoutPad();
    const scale=Math.min(146,centerY*.68)/Math.min(146,prev*.68);
    raw=raw.map(p=>({...p,x:240+(p.x-240)*scale,y:centerY+(p.y-prev)*scale}));fit=inspect(raw);paint();
  }).observe(pad);
  settle();
})();
