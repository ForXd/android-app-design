(() => {
  "use strict";
  const art=document.getElementById("art"),surface=document.getElementById("surface"),status=document.getElementById("status");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
  const lerp=(a,b,p)=>a+(b-a)*p;
  const ease=t=>t*t*(3-2*t);
  const smooth=(a,b,v)=>ease(clamp((v-a)/(b-a)));
  const icon=name=>`<svg><use href="../../../icons/sprite.svg#${name}"/></svg>`;
  const photo=(name,focus="50% 50%")=>`<img alt="" draggable="false" src="./${name}.webp" style="object-position:${focus}">`;
  const cue=(text,drag=false)=>`<div class="cue">${icon(drag?"move-horizontal":"mouse-pointer-2")}<span>${text}</span></div>`;
  const track=n=>`<div class="track">${"<span></span>".repeat(n)}</div>`;
  const find=s=>art.querySelector(s),all=s=>[...art.querySelectorAll(s)];
  const names=["极地辉光","日冕耀斑","电离风暴"];
  const albums=["Tidal Lines","Low Sun","Night Rail"];
  let id,paint,resize,selection=0,demoToken=0,value,target,tilt=.5,animation,drag,suppressClick;
  let w,h,tall;
  function archive(){
    const prints=[["halo","50% 31%"],["flare","50% 27%"],["storm","50% 34%"]];
    art.innerHTML=`
      <div class="archive-head"><h1>Deep Space</h1><p>深空影像<small>03 FRAMES</small></p></div>
      <div class="darkwash"></div>
      ${prints.map(([name,focus],i)=>`<div class="contact-frame" data-index="${i}">
        ${photo(name,focus)}
        <div class="contact-label"><small>0${i+1}</small>${names[i]}${icon("arrow-up-right")}</div>
      </div>`).join("")}
      <div class="hero-label"><small></small><strong></strong></div>
      ${cue("轻触一张照片放大")}`;
    const frames=all(".contact-frame"),hero=find(".hero-label"),wash=find(".darkwash"),hint=find(".cue");
    let rects;
    resize=()=>{
      const inset=w*(tall ? .056:.041),top=h*(tall ? .182:.275),gap=tall?9:10;
      const area=h-top-find(".cue").offsetHeight;
      const width=tall?w-inset*2:(w-2*inset-2*gap)/3,height=tall?(area-2*gap)/3:area;
      rects=frames.map((el,i)=>({x:inset+(tall?0:i*(width+gap)),y:top+(tall?i*(height+gap):0),width,height}));
    };
    paint=p=>{
      const open=p>.53;
      wash.style.opacity=p;
      hero.style.opacity=smooth(.56,.95,p);
      hero.style.transform=`translateY(${(1-p)*32}px)`;
      hero.querySelector("small").textContent="0"+(selection+1)+"  /  03";
      hero.querySelector("strong").textContent=names[selection];
      hint.style.opacity=Math.abs(p-.5)*2;
      hint.querySelector("span").textContent=open?"轻触返回相册":"轻触一张照片放大";
      frames.forEach((el,i)=>{
        const active=i===selection,q=active?p:0,r=rects[i];
        const width=lerp(r.width,w,q),height=lerp(r.height,h,q);
        Object.assign(el.style,{
          transform:`translate3d(${lerp(r.x,0,q)}px,${lerp(r.y,0,q)}px,0)`,
          width:width+"px",height:height+"px",zIndex:active?4:1,
          opacity:active?1:1-smooth(.02,.62,p),borderRadius:(1-q)*10+"px"
        });
        el.style.setProperty("--fade",lerp(62,36,q)+"%");
        el.lastElementChild.style.opacity=1-smooth(0,.28,p);
      });
    };
  }

  function shutter(){
    const count=6;
    const cards=[["01","Orbit","星环掠影"],["02","Ion","电离风暴"]];
    art.innerHTML=`
      <div class="shutter">${Array.from({length:count},()=>`
        <div class="rib"><div class="rib-face front">${photo("ring")}</div>
        <div class="rib-face next">${photo("storm")}</div></div>`).join("")}
      </div>
      <div class="prism-wash"></div>
      <div class="prism-head"><strong>Orbital</strong><span>深空观测</span></div>
      ${cards.map(([index,title,zh])=>`<div class="prism-caption"><small>FRAME  ${index} / 02</small><h1>${title}</h1><strong>${zh}</strong></div>`).join("")}
      ${cue("轻触切换画面")}`;
    const ribs=all(".rib"),captions=all(".prism-caption"),hint=find(".cue span");
    resize=()=>ribs.forEach((el,i)=>{
      const left=Math.round(w*i/count),end=Math.round(w*(i+1)/count);
      el.style.left=left+"px";el.style.width=(end-left+.45)+"px";
      for(const img of el.querySelectorAll("img"))img.style.left=-left+"px";
    });
    paint=p=>{
      // Both faces use the same full-frame crop. Recede to keep the rotating hinge flush with the screen.
      ribs.forEach((el,i)=>{
        const q=smooth(.26*i/(count-1),.74+.26*i/(count-1),p),angle=q*Math.PI/2;
        const z=-h*.5*(Math.cos(angle)+Math.sin(angle));
        el.style.transform=`translateZ(${z}px) rotateX(${-90*q}deg)`;
        el.children[0].style.setProperty("--shade",q*.58);
        el.children[1].style.setProperty("--shade",(1-q)*.47);
      });
      captions.forEach((el,i)=>{
        const q=i?1-p:p;
        el.style.opacity=1-smooth(.08,.58,q);
        el.style.transform=`translate3d(0,${(i?1:-1)*q*72}px,0)`;
      });
      hint.textContent=p>.5?"轻触翻回星环":"轻触翻到风暴";
    };
  }

  function book(){
    art.innerHTML=`
      <div class="meta"><strong>星际图鉴</strong><span>ATLAS  /  01</span></div>
      <div class="bookrig">
        <div class="book-paper"><div class="inside">
          <small>NO. 07</small>${photo("flare")}<strong>Flare</strong>
        </div></div>
        <div class="leaf"><div class="leaf-back">${photo("halo")}<small>06 / HALO</small></div></div>
        <div class="leaf"><div class="leaf-back"><small>NO. 05</small>${photo("storm")}</div></div>
        <div class="book-cover">
          <div class="cover-front"><small>ORBITAL  /  01</small><strong>Space<br>Atlas</strong>${photo("ring")}<small>STELLAR SYSTEMS</small></div>
          <div class="cover-back"></div>
        </div>
      </div>
      <div class="book-caption"><strong></strong><small></small></div>
      ${cue("轻触翻开图册")}`;
    const rig=find(".bookrig"),cover=find(".book-cover"),leaves=all(".leaf"),hint=find(".cue span");
    const title=find(".book-caption strong"),subtitle=find(".book-caption small");
    paint=p=>{
      const scale=1-p*(tall ? .335:.17);
      rig.style.transform=`translate3d(${-50+47*p}%,-50%,0) rotateZ(${-6+6*p}deg) scale(${scale})`;
      cover.style.transform=`translateZ(5px) rotateY(${-2-157*p}deg)`;
      leaves.forEach((el,i)=>{
        const q=smooth(i ? .05 : .095,1,p);
        el.style.transform=`translateZ(${2+i}px) rotateY(${-2-q*(i?130:104)}deg)`;
      });
      const open=p>.5;
      hint.textContent=open?"轻触合上图册":"轻触翻开图册";
      title.textContent=open?"日冕耀斑":"环形星系";
      subtitle.textContent=open?"NO. 07":"SPACE ATLAS";
      find(".book-caption").style.opacity=Math.abs(p-.5)*2;
    };
  }

  function collection(){
    const covers=[
      ["sea","halo","Tidal<br>Lines","SPATIAL / 01","潮汐信号","#175859"],
      ["sun","flare","Low Sun","SOLAR / 02","低频恒星","#ab3936"],
      ["rail","storm","Night<br>Rail","SYNTH / 03","夜行轨道","#6630a3"]
    ];
    art.innerHTML=`
      ${covers.map(c=>`<div class="album-light" style="--glow:${c[5]}"></div>`).join("")}
      <div class="record-head"><small>空间音频　/　专辑</small><strong>Soundwave</strong></div>
      <div class="record-stage">${covers.map(([style,file,name,press])=>{
        const content=`${photo(file)}<strong>${name}</strong><small>${press}</small>`;
        return `<div class="lp"><div class="jacket ${style}">${content}</div><div class="jacket reflection ${style}">${content}</div></div>`;
      }).join("")}</div>
      <div class="record-label"><b></b><span id="album-title"></span>${track(3)}</div>
      ${cue("左右拖动选择唱片",true)}`;
    const discs=all(".lp"),lights=all(".album-light"),marks=all(".track span"),title=find("#album-title"),label=find(".record-label b");
    let spacing;
    resize=()=>{spacing=discs[0].offsetWidth*(tall ? .84:1.07);};
    paint=p=>{
      const pos=p*2;
      discs.forEach((el,i)=>{
        const d=i-pos,abs=Math.abs(d),weight=clamp(1-abs);
        el.style.transform=`translate(-50%,-50%) translateX(${d*spacing}px) translateZ(${-abs*94}px) rotateY(${-d*40}deg) scale(${1-abs*.075})`;
        el.style.zIndex=String(Math.round(50-abs*10));
        el.style.filter=`brightness(${1-abs*.23})`;
        lights[i].style.opacity=weight*.86;
        marks[i].style.opacity=.22+weight*.78;
      });
      const idx=clamp(Math.round(pos),0,2);
      if(title.textContent!==albums[idx]){
        title.textContent=albums[idx];label.textContent=covers[idx][4];
      }
    };
  }

  function depth(){
    // Sky, distant moon, planet and near sun use different camera baselines.
    art.innerHTML=`
      <div class="depth-scene">
        <div class="depth-layer sky" data-depth=".07">${photo("stars")}</div>
        <div class="depth-layer moon" data-depth=".19">${photo("luna")}</div>
        <div class="depth-layer planet" data-depth=".48">${photo("orb")}</div>
        <div class="depth-layer near" data-depth="1">${photo("sun")}</div>
      </div>
      <div class="depth-wash"></div>
      <div class="depth-index"><b>轨道视窗</b><span></span></div>
      <div class="depth-copy"><small>SECTOR  /  07</small><h1>Parallax</h1><p>星际航行</p></div>
      ${cue("左右拖动改变视角",true)}`;
    const layers=all(".depth-layer"),angle=find(".depth-index span");
    paint=p=>{
      const dx=(p-.5)*w*(tall ? .72:.45),dy=(tilt-.5)*h*.15;
      for(const layer of layers){
        const d=Number(layer.dataset.depth);
        layer.style.transform=`translate3d(${dx*d}px,${dy*d}px,0)`;
      }
      angle.textContent="AZ  "+(180+Math.round((p-.5)*72))+"°";
    };
  }
  const scenes={
    "contact-zoom":[archive,"轻触图像放大，再轻触收起。按左右键选择。",0],
    "prism-shutter":[shutter,"轻触切换星球，也可以左右拖动。",0],
    "spine-fold":[book,"轻触打开或合上星图，向左拖动可翻开。",0],
    "record-coverflow":[collection,"拖动或用左右键选择三张专辑。",.5],
    "depth-window":[depth,"拖动或用左右键改变观测角度。",.5]
  };
  function stop(){
    if(animation){cancelAnimationFrame(animation.frame);animation.resolve();animation=null;}
  }
  function apply(v){value=clamp(v);paint(value);}
  function announce(){
    if(id==="record-coverflow")status.textContent=albums[Math.round(value*2)];
    else if(id==="contact-zoom")status.textContent=names[selection]+(value===1?"，已放大":"，已收起");
    else if(id==="depth-window")status.textContent="观测角度 "+(180+Math.round((value-.5)*72))+"°";
    else if(id==="prism-shutter")status.textContent=value>.5?"电离风暴":"星环";
    else status.textContent=value>.5?"星图已翻开":"星图已合上";
  }
  function glide(to,ms=720){
    stop();target=clamp(to);
    const from=value,started=performance.now();
    if(reduced.matches||!ms||Math.abs(from-target)<.0001){apply(target);announce();return Promise.resolve();}
    return new Promise(resolve=>{
      const run={frame:0,resolve};animation=run;
      function step(now){
        if(animation!==run)return;
        const t=clamp((now-started)/ms);
        const progress=id==="record-coverflow"?1-(1-t)**3:ease(t);
        apply(lerp(from,target,progress));
        if(t<1)run.frame=requestAnimationFrame(step);else{animation=null;announce();resolve();}
      }
      run.frame=requestAnimationFrame(step);
    });
  }
  const duration=()=>id==="prism-shutter"?970:720;
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  window.demoPlay=async()=>{
    const token=++demoToken;stop();drag=null;selection=id==="contact-zoom"?1:0;tilt=.5;
    const start=scenes[id][2];target=start;apply(start);
    if(reduced.matches)return glide(1,0);
    const stops=id==="depth-window"?[[1,680],[0,930],[.5,560]]:
      id==="record-coverflow"?[[1,550],[0,850],[.5,530]]:
      [[1,duration()],[0,duration()]];
    for(const [to,ms] of stops){
      await delay(to===1?160:310);if(token!==demoToken)return;
      await glide(to,ms);if(token!==demoToken)return;
    }
  };
  function cycle(direction=1){
    demoToken++;
    if(id==="record-coverflow")glide(((Math.round(target*2)+direction+3)%3)/2,440);
    else if(id==="depth-window")glide(target>=1?0:target<=0?1:direction>0?1:0,680);
    else{
      const to=target>.5?0:1;
      glide(to,duration()*Math.max(.22,Math.abs(value-to)));
    }
  }
  surface.addEventListener("pointerdown",e=>{
    if(e.button!==0||!e.isPrimary||drag)return;
    demoToken++;suppressClick=false;
    if(id!=="contact-zoom")stop();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,value,target,tilt,last:e.clientX,at:performance.now(),velocity:0,moved:false};
    surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener("pointermove",e=>{
    if(!drag||e.pointerId!==drag.id||id==="contact-zoom")return;
    const dx=(e.clientX-drag.x)/w;
    if(!drag.moved&&Math.abs(dx)<.015)return;
    drag.moved=true;
    const now=performance.now(),dt=Math.max(8,now-drag.at);
    drag.velocity=(e.clientX-drag.last)/w/dt;drag.last=e.clientX;drag.at=now;
    if(reduced.matches)return;
    if(id==="depth-window")tilt=clamp(drag.tilt+(e.clientY-drag.y)/h);
    apply(drag.value+dx*(id==="depth-window"?1.55:id==="record-coverflow"?-1.12:-1.65));
    target=value;
  });
  surface.addEventListener("pointerup",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=(e.clientX-drag.x)/w;
    if(drag.moved){
      suppressClick=true;
      const projection=performance.now()-drag.at<90?clamp(-drag.velocity*115,-.24,.24):0;
      if(id==="record-coverflow"){
        const position=reduced.matches?drag.value-dx*1.12:value;
        glide(Math.round((position+projection)*2)/2,410);
      }else if(id==="depth-window"){
        if(reduced.matches)glide(dx<0?0:1,0);
        else glide(value-projection*.45,290);
      }else{
        const to=reduced.matches?Number(dx<0):Number(value+projection>.5);
        glide(to,duration()*Math.abs(value-to));
      }
    }else if(id==="contact-zoom"&&value===0){
      const hit=all(".contact-frame").find(el=>{
        const r=el.getBoundingClientRect();
        return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
      });
      if(hit)selection=Number(hit.dataset.index);else suppressClick=true;
    }else if(id==="record-coverflow"&&e.clientX<w*.28){
      suppressClick=true;cycle(-1);
    }
    drag=null;
  });
  function cancelDrag(e){
    if(!drag||e.pointerId!==drag.id)return;
    const origin=drag.value,destination=drag.target;
    tilt=drag.tilt;drag=null;suppressClick=true;
    if(id!=="contact-zoom")glide(id==="record-coverflow"?Math.round(origin*2)/2:destination,270);
  }
  surface.addEventListener("pointercancel",cancelDrag);
  surface.addEventListener("lostpointercapture",cancelDrag);
  surface.addEventListener("click",e=>{
    if(suppressClick&&e.detail!==0){suppressClick=false;return;}
    cycle();
  });
  surface.addEventListener("keydown",e=>{
    if(["ArrowLeft","ArrowRight"].includes(e.key)){
      e.preventDefault();
      const step=e.key==="ArrowLeft"?-1:1;
      if(id==="contact-zoom"){
        demoToken++;
        if(value===0){selection=(selection+step+3)%3;glide(1);}
        else glide(0);
      }else cycle(step);
    }
    if(e.key==="Escape"){demoToken++;tilt=.5;glide(scenes[id][2]);}
  });
  document.querySelector("#replay").addEventListener("click",()=>window.demoPlay());
  function fit(){
    w=innerWidth;h=innerHeight;tall=w<h;
    if(w&&h){resize();paint(value);}
  }
  function mount(){
    demoToken++;stop();drag=null;selection=0;tilt=.5;suppressClick=false;
    const hash=location.hash.slice(1);id=Object.hasOwn(scenes,hash)?hash:"contact-zoom";
    document.body.dataset.id=id;
    surface.setAttribute("aria-label",scenes[id][1]);document.title=scenes[id][1];
    surface.classList.toggle("drag",id!=="contact-zoom");
    resize=()=>{};target=value=scenes[id][2];scenes[id][0]();fit();
  }
  reduced.addEventListener("change",()=>{demoToken++;stop();drag=null;apply(target);});
  window.addEventListener("resize",fit);window.addEventListener("hashchange",mount);mount();
})();
