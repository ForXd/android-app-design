(() => {
  'use strict';
  const art = document.querySelector('#art');
  const surface = document.querySelector('#surface');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const media = '../../../scenes/cinema/media/';
  const films = ['film', 'ridge', 'night'];
  const names = ['潮汐之间', '群山来信', '夜航手记'];
  const clamp = (v, lo=0, hi=1) => Math.max(lo,Math.min(hi,v));
  const lerp = (a,b,p) => a+(b-a)*p;
  const ease = t => t*t*(3-2*t);
  const svg = (view, inside) => '<svg viewBox="'+view+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+inside+'</svg>';
  const foot = text => '<span class="abs footline">'+text+'</span>';
  let id, value, target, paint, selection=0, demoToken=0, animation=null, drag=null;
  let xTilt=.5, suppressClick=false;
  const portrait=()=>innerWidth/innerHeight < .8;
  function logicalHeight(){return art.offsetHeight;}
  function notes(rows){return '<dl class="phone-notes">'+rows.map(([term,value])=>'<div><dt>'+term+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';}

  function archive(){
    art.innerHTML='<div class="abs archive-head meta"><b>沿岸影像档案</b><small class="mono">FIELD ARCHIVE</small></div><div class="abs archive-word">Contact sheet</div><div class="abs archive-sub">从光线与地貌中，选一帧放大。</div>'+
      films.map((_,i)=>'<span class="abs contact-label mono" style="left:'+(22+i*147)+'px">'+('0'+(i+1))+' / '+names[i]+'</span>').join('')+foot('点按任一底片查看大图')+'<div class="abs darkwash"></div>'+
      films.map((file,i)=>'<div class="frame contact-frame" data-index="'+i+'"><img class="film-img" src="'+media+file+'.jpg" alt=""></div>').join('')+
      '<div class="abs hero-label"><small>沿岸影像档案 / 精选</small><strong></strong></div>';
    const frames=[...art.querySelectorAll('.contact-frame')], hero=art.querySelector('.hero-label'), shade=art.querySelector('.darkwash');
    paint=p=>{
      shade.style.opacity=p;hero.style.opacity=clamp((p-.52)/.48);hero.querySelector('strong').textContent=names[selection];
      frames.forEach((el,i)=>{
        const active=i===selection, q=active?p:0;
        const tall=portrait(), H=logicalHeight(), gap=(H-190)/3;
        const x=tall?22:22+i*147, y=tall?143+i*gap:114+([6,-1,6][i]);
        const w=tall?436:137,h=tall?gap-47:135;
        const label=art.querySelectorAll('.contact-label')[i];
        label.style.left=x+'px';label.style.top=(tall?y+h+6:261)+'px';
        Object.assign(el.style,{left:lerp(x,0,q)+'px',top:lerp(y,0,q)+'px',width:lerp(w,480,q)+'px',height:lerp(h,H,q)+'px',zIndex:active?'4':'1',opacity:active?1:1-p});
      });
    };
  }
  function shutter(){
    const count=6, width=440/count;
    art.innerHTML='<div class="abs prism-name">Afterlight</div><div class="abs prism-index mono">影像变奏<br>COLOR STUDY</div><div class="shutter-window"><div class="abs shutter">'+Array.from({length:count},(_,i)=>
      '<div class="rib" style="left:'+i*width+'px;width:'+(width+.35)+'px"><div class="rib-face front" style="background-image:url('+media+'night.jpg);background-position:'+(-i*width)+'px center"></div><div class="rib-face next" style="background-image:url('+media+'ridge.jpg);background-position:'+(-i*width)+'px center"></div></div>').join('')+'</div></div><div class="abs prism-caption"><b></b><small class="mono"></small></div>'+foot('点按翻动棱片')+notes([['片目','海岸摄影选集'],['画面','港口暮色 / 山地晨雾']]);
    const ribs=[...art.querySelectorAll('.rib')];
    paint=p=>{
      ribs.forEach((el,i)=>{
        const q=ease(clamp((p-i*.052)/(1-(count-1)*.052))), a=q*Math.PI/2;
        // Keep the leading edge inside the frame while each full cuboid turns.
        const half=art.querySelector('.shutter').offsetHeight/2;
        const depth=-half*(Math.cos(a)+Math.sin(a));
        el.style.transform='translateZ('+depth+'px) rotateX('+(-q*90)+'deg)';
        el.children[0].style.setProperty('--shade', q*.54);
        el.children[1].style.setProperty('--shade',(1-q)*.49);
      });
      art.querySelector('.prism-caption b').textContent=p<.5?'港口 · 蓝调时刻':'山脊 · 最后一束光';
      art.querySelector('.prism-caption small').textContent=p<.5?'NIGHT / 01':'RIDGE / 02';
    };
  }
  function botanical(stroke,filled){
    const leaves=[];
    for(let i=0;i<10;i++){
      const a=22+i*5.8, b=93-i*7.1, w=(12-i*.7);
      leaves.push('<path d="M'+a+' '+b+'q-'+w+' -2 -'+(w+4)+' -16q'+(w+4)+' 1 '+(w+4)+' 16Zm0 0q8 -15 22 -17q-4 12 -22 17Z"/>');
    }
    return svg('0 0 110 110','<g fill="'+filled+'" stroke="'+stroke+'" stroke-width="1.1"><path d="M14 106Q50 57 86 14" fill="none"/>'+leaves.join('')+'</g>');
  }
  function book(){
    const plate=botanical('#55654a','#bdc3a2');
    art.innerHTML='<div class="abs shelf-top meta"><b>野外采集簿</b><span class="mono">BOTANICAL PRESS</span></div><div class="abs shelf-line"></div><div class="bookrig"><div class="book-paper"><div class="inside"><small>植物手记 / 图版 07</small><strong>Wild fern</strong><div class="plant">'+plate+'</div></div></div><div class="leaf"></div><div class="leaf"></div><div class="book-cover"><div class="cover-front"><span>林间采集 · 第一册</span><strong>Field<br>Notes</strong>'+botanical('#d8c78c','none')+'<small>BOTANICAL FIELD SERIES</small></div><div class="cover-back"></div></div></div>'+foot('点按封面翻阅植物图版')+notes([['标本','蕨类 / 羽状叶'],['图版','林间采集 · 第 07 页']]);
    const rig=art.querySelector('.bookrig'), cover=rig.querySelector('.book-cover'), leaves=[...rig.querySelectorAll('.leaf')];
    paint=p=>{
      rig.style.transform='translateX('+((portrait()?-95:-75)+p*(portrait()?84:64))+'px) rotateZ('+(-5+p*5)+'deg)';
      cover.style.transform='translateZ(5px) rotateY('+(-6-p*151)+'deg)';
      leaves.forEach((el,i)=>{
        const q=ease(clamp((p-(.05+i*.045))/(.95-i*.045)));
        el.style.zIndex=i+2;el.style.transform='translateZ('+(2+i)+'px) rotateY('+(-2-q*(104+i*26))+'deg)';
      });
    };
  }
  function jacket(i){
    if(i===0)return svg('0 0 176 176','<rect width="176" height="176" fill="#a74429"/><g fill="none" stroke="#eeb97d" stroke-width="1.2">'+Array.from({length:16},(_,j)=>'<path d="M-20 '+(55+j*5)+'Q48 '+(132-j*1.5)+' 94 '+(64+j)+'T192 '+(25+j*6)+'"/>').join('')+'</g>');
    if(i===1)return svg('0 0 176 176','<defs><clipPath id="sun-disc"><circle cx="88" cy="82" r="54"/></clipPath></defs><rect width="176" height="176" fill="#e9c96a"/><circle cx="88" cy="82" r="54" fill="#d04e2d"/><g clip-path="url(#sun-disc)" fill="#35342c">'+Array.from({length:13},(_,j)=>'<rect x="28" y="'+(78+j*4.7)+'" width="125" height="'+(1+j*.24)+'"/>').join('')+'</g><path d="M16 138h144" stroke="#49422b"/>');
    return svg('0 0 176 176','<rect width="176" height="176" fill="#254b54"/>'+Array.from({length:9},(_,j)=>'<path fill="none" stroke="'+(j%2?'#f1ba8e':'#a9c6ac')+'" stroke-width="2" d="M'+(-80+j*12)+' 132Q89 48 241 '+(25+j*12)+'"/>').join('')+'<circle cx="132" cy="42" r="11" fill="#edbb8e"/>');
  }
  function collection(){
    const titles=['Tidal Lines','Low Sun','Night Rail'], cn=['潮线录音','低空日照','夜行电台'];
    art.innerHTML='<div class="abs record-head meta"><strong>Listening room</strong><small class="mono">原声唱片 / 33⅓ RPM</small></div><div class="record-stage">'+titles.map((t,i)=>'<div class="lp"><div class="jacket">'+jacket(i)+'<small class="mono">STEREO / SIDE A</small><strong>'+t+'</strong></div></div>').join('')+'</div><div class="abs record-label"></div>'+foot('横向拖动选片 · 方向键切换')+notes([['唱片','<span id="album-title"></span>'],['转速','33⅓ RPM / 立体声']]);
    const discs=[...art.querySelectorAll('.lp')], text=art.querySelector('.record-label');
    paint=p=>{
      const pos=p*2;
      discs.forEach((el,i)=>{
        const d=i-pos, abs=Math.abs(d);
        el.style.transform='translateX('+(d*146)+'px) translateZ('+(-abs*75)+'px) rotateY('+(-d*40)+'deg) scale('+(1-abs*.055)+')';
        el.style.zIndex=String(Math.round(50-abs*10));el.style.filter='brightness('+(1-abs*.22)+')';
      });
      const i=clamp(Math.round(pos),0,2);text.innerHTML='<b>'+cn[i]+'</b> / '+titles[i];art.querySelector('#album-title').textContent=titles[i];
    };
  }
  function depth(){
    const stars=Array.from({length:42},(_,i)=>'<circle cx="'+((i*89+21)%500)+'" cy="'+((i*29+7)%112)+'" r="'+(.45+i%3*.25)+'"/>').join('');
    const ripples=Array.from({length:38},(_,i)=>{const y=168+i*3.1,wide=8+(i%7)*4.3;return '<path d="M'+(220+Math.sin(i*2.1)*31-i*.25)+' '+y+'q'+(wide*.5)+' 1 '+wide+' 0"/>';}).join('');
    const trees=Array.from({length:29},(_,i)=>{const x=-50+i*17,h=8+(i*7%17),base=174+Math.sin(i*.9)*4;return '<path d="M'+(x-5)+' '+base+'l5 -'+h+' 6 '+h+'z"/>';}).join('');
    const rail='<g fill="#091e28"><path d="M-65 242Q22 237 86 277L160 335H-65zM300 320q77-51 110-51l100-48v122z"/><path d="M-40 229L109 277l114 56h-21L-40 242Z"/><path d="M18 248h8v58h-8zm57 19h6v54h-6zM386 280h7v44h-7zm47-18h8v61h-8z"/><path d="m350 292 180-69v10l-180 68z"/></g>';
    art.innerHTML='<div class="depth-scene">'+svg('0 0 480 320','<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#142f49"/><stop offset=".53" stop-color="#689597"/><stop offset="1" stop-color="#efd49c"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#7baca4"/><stop offset="1" stop-color="#215464"/></linearGradient></defs><rect width="480" height="320" fill="url(#sky)"/><g data-depth=".07" fill="#ebdbb7">'+stars+'<circle cx="251" cy="83" r="24" fill="#edd6a5"/></g><g data-depth=".19" fill="#537b82"><path d="M-70 173l86-45 32 10 75-60 24 25 35-22 63 56 40-31 39 22 53-62 36 39 22-5 88 62v35H-70z"/></g><g data-depth=".36"><path d="M-70 164q65-35 100-20t84-3l35-17 23 8 45-10 52 25 26-7 49 12 55-30 20 9 74-14 69 29v58H-70z" fill="#2d5e67"/><path d="M-70 168q93-18 154-4l49 6 51-12 42 11 41-7 31 5 109-14 130 1v36H-70z" fill="#254e58"/></g><g data-depth=".48"><rect x="-80" y="170" width="640" height="158" fill="url(#water)"/><g stroke="#ddcb97" opacity=".75">'+ripples+'</g><g fill="#224c53">'+trees+'</g></g><g data-depth=".76" fill="#142f3b"><path d="m286 195 42-2-6 6-29 1z"/><path d="m309 191 0-33-14 30z" fill="#e3c89d"/><path d="m312 161 8 28-8 1z" fill="#c49c72"/></g><g data-depth="1">'+rail+'</g>')+'</div><div class="depth-frame"></div><div class="depth-label"><small>山湖夜航 / FIELD WINDOW</small><strong>Blue hour</strong></div><span class="depth-foot">横向拖动，改变观景视角</span>';
    const layers=[...art.querySelectorAll('[data-depth]')];
    const landscape=art.querySelector('.depth-scene svg');
    landscape.setAttribute('preserveAspectRatio','xMidYMid slice');
    landscape.setAttribute('viewBox',portrait()?'35 0 480 320':'0 0 480 320');
    paint=p=>{layers.forEach(el=>{
      const d=Number(el.dataset.depth),dx=(p-.5)*80*d,dy=(xTilt-.5)*17*d;
      el.setAttribute('transform','translate('+dx+' '+dy+')');
    });};
  }

  const scenes={
    'contact-zoom':[archive,'点按底片放大，再点返回',0],
    'prism-shutter':[shutter,'点按切换夜港和山脊',0],
    'spine-fold':[book,'点按打开或合上植物手记',0],
    'record-coverflow':[collection,'拖动或使用左右方向键浏览三张唱片',.5],
    'depth-window':[depth,'拖动或使用左右方向键改变山湖视角',.5]
  };
  function stop(){
    if(animation){cancelAnimationFrame(animation.frame);animation.resolve();animation=null;}
  }
  function apply(v){value=clamp(v);paint(value);}
  function glide(to,ms=760){
    stop();target=clamp(to);
    const from=value,started=performance.now();
    if(reduced.matches||Math.abs(from-target)<.0001){apply(target);return Promise.resolve();}
    return new Promise(resolve=>{
      const run={frame:0,resolve};animation=run;
      function step(now){
        if(animation!==run)return;
        const t=clamp((now-started)/ms);
        apply(lerp(from,target,ease(t)));
        if(t<1)run.frame=requestAnimationFrame(step);else{animation=null;resolve();}
      }
      run.frame=requestAnimationFrame(step);
    });
  }
  function delay(ms){return new Promise(done=>setTimeout(done,ms));}
  window.demoPlay=async()=>{
    const token=++demoToken;stop();selection=0;xTilt=.5;
    const start=scenes[id][2];target=start;apply(start);
    if(reduced.matches){apply(1);target=1;return;}
    await delay(170);if(token!==demoToken)return;
    await glide(1,850);if(token!==demoToken)return;
    await delay(305);if(token!==demoToken)return;
    await glide(id==='depth-window'?0:start,760);if(token!==demoToken)return;
    if(id==='depth-window')await glide(.5,320);
    document.querySelector('#status').textContent='动效已演示';
  };
  function cycle(direction=1){
    demoToken++;
    if(id==='record-coverflow')glide(((Math.round(target*2)+direction+3)%3)/2,560);
    else if(id==='depth-window')glide(target>=1?0:target<=0?1:direction>0?1:0,680);
    else glide(target>.5?0:1, id==='prism-shutter'?970:720);
  }
  surface.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||drag)return;demoToken++;suppressClick=false;if(['depth-window','record-coverflow'].includes(id)){stop();target=value;}drag={id:e.pointerId,x:e.clientX,y:e.clientY,value,tilt:xTilt,last:e.clientX,at:performance.now(),velocity:0,moved:false};surface.setPointerCapture(e.pointerId);});
  function pointerMove(e){
    if(!drag||e.pointerId!==drag.id||!['record-coverflow','depth-window'].includes(id))return;
    const dx=(e.clientX-drag.x)/surface.clientWidth;
    if(Math.abs(dx)>.012)drag.moved=true;
    if(!drag.moved)return;
    const now=performance.now(),dt=Math.max(8,now-drag.at);
    drag.velocity=(e.clientX-drag.last)/surface.clientWidth/dt;drag.last=e.clientX;drag.at=now;
    if(reduced.matches)return;
    if(id==='depth-window')xTilt=clamp(.5+(e.clientY-drag.y)/surface.clientHeight);
    apply(drag.value+dx*(id==='depth-window'?1.55:-1.28));target=value;
  }
  surface.addEventListener('pointermove',pointerMove);
  surface.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;const moved=drag.moved;const dx=(e.clientX-drag.x)/surface.clientWidth;
    if(moved){
      suppressClick=true;
      if(id==='record-coverflow'){
        const projected=performance.now()-drag.at<90?clamp(-drag.velocity*115,-.24,.24):0;
        const position=reduced.matches?drag.value-dx*1.28:value;
        glide(clamp(Math.round((position+projected)*2)/2),410);
      }
      if(id==='depth-window'&&reduced.matches)glide(dx<0?0:1,0);
    }else if(id==='contact-zoom'&&value<.05){
      const rect=art.getBoundingClientRect(),x=(e.clientX-rect.left)*480/rect.width;
      if(portrait()){
        const hit=[...art.querySelectorAll('.contact-frame')].find(el=>{const r=el.getBoundingClientRect();return e.clientY>=r.top&&e.clientY<=r.bottom+22;});
        if(hit)selection=Number(hit.dataset.index);else suppressClick=true;
      }else selection=clamp(Math.floor((x-18)/147),0,2);
      paint(value);
    }
    drag=null;
  });
  function cancelDrag(e){
    if(!drag||e.pointerId!==drag.id)return;
    const origin=drag.value,tilt=drag.tilt;drag=null;suppressClick=true;
    xTilt=tilt;glide(id==='record-coverflow'?Math.round(origin*2)/2:origin,270);
  }
  surface.addEventListener('pointercancel',cancelDrag);surface.addEventListener('lostpointercapture',cancelDrag);
  surface.addEventListener('click',()=>{if(suppressClick){suppressClick=false;return;}cycle();});
  surface.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1);}if(e.key==='Escape'){demoToken++;glide(scenes[id][2]);}});
  document.querySelector('#replay').addEventListener('click',()=>window.demoPlay());
  function mount(){
    demoToken++;stop();drag=null;selection=0;xTilt=.5;const hash=location.hash.slice(1);id=Object.hasOwn(scenes,hash)?hash:'contact-zoom';
    document.body.dataset.id=id;surface.setAttribute('aria-label',scenes[id][1]);document.title=scenes[id][1];
    scenes[id][0]();target=scenes[id][2];apply(target);
  }
  function fit(){const scale=Math.min(innerWidth/480,innerHeight/320);
    art.style.setProperty('--fit',scale);art.style.height=(portrait()?innerHeight/scale:320)+'px';
    art.querySelector('.depth-scene svg')?.setAttribute('viewBox',portrait()?'35 0 480 320':'0 0 480 320');
    if(paint)paint(value);
  }
  reduced.addEventListener('change',()=>{demoToken++;stop();apply(target);});
  window.addEventListener('resize',fit);window.addEventListener('hashchange',mount);fit();mount();
})();
