(() => {
  const register=window.componentDemos??={};
  const photos=[
    ["film","海岬灯塔","灯塔立在落日的海岬"],["episode-2","潮汐河道","潮水绕过金色沙洲"],
    ["episode-3","蓝调渔港","蓝色夜幕下的港口"],["ridge","红岩山脊","暖光落在红色山脊"]
  ];
  const src=i=>"../scenes/cinema/media/"+photos[i][0]+".jpg";
  const photo=(i,cls="pd-photo")=>'<img class="'+cls+'" src="'+src(i)+'" alt="'+photos[i][2]+'" draggable="false">';
  const reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const recipes=[
    ['反差与轮廓','海岬灯塔','暖光穿过云层，灯塔的垂直轮廓留在海面与天空之间。'],
    ['线条与潮痕','潮汐河道','退潮后的沙洲分开河道，弯曲的水纹带着视线走向远处。'],
    ['低光与倒影','蓝调渔港','岸边的灯刚亮起来，湿润的码头在夜色里保留着柔软的反光。'],
    ['远近与层次','红岩山脊','暮色越过山头，山脊的红色和远山的冷影把空间分成三层。']
  ];
  function photoNote(i) { const n=recipes[i];return '<aside class="pd-plate-note"><small>拍摄笔记</small><b>'+n[0]+'</b><p>'+n[2]+'</p></aside>'; }
  function desk(root,title,edition,body){
    root.classList.add("photo-desk");
    root.innerHTML='<div class="pd-body"><div class="pd-head"><span>海岸摄影档案</span><span>'+edition+'</span></div><div class="pd-workspace"><h3 class="pd-title">'+title+'</h3>'+body+'</div></div>';
    const stage=root.querySelector('.pd-workspace');
    if(edition==='FIELD NOTES')stage.querySelector('h3').insertAdjacentHTML('afterend','<figure class="pd-log-photo">'+photo(1)+'<figcaption>拍摄地点 · 潮汐河道</figcaption></figure>');
    if(edition==='PROOF INBOX')stage.querySelector('h3').insertAdjacentHTML('afterend','<figure class="pd-log-photo">'+photo(0)+'<figcaption>本次送审 · 海岬灯塔</figcaption></figure>');
    if(['CONTACT SHEET','COLOR PROOF','PRINT INSPECTION'].includes(edition))stage.insertAdjacentHTML('beforeend',photoNote(edition==='COLOR PROOF'?1:0));
  }
  register["photo-reel"]=root=>{
    desk(root,"沿岸，一卷四帧","CONTACT SHEET",'<div class="pd-scroll" tabindex="0" role="region" aria-label="沿岸影集，可左右翻页">'+photos.map((_,i)=>'<figure data-frame="'+i+'">'+photo(i)+'</figure>').join("")+'</div><div class="pd-info"><strong class="pd-caption" aria-live="polite"></strong><div class="pd-tools"><button class="pd-prev" aria-label="上一张">←</button><button class="pd-next" aria-label="下一张">→</button></div></div><div class="pd-pips" aria-label="按缩略图选片">'+photos.map(([_,name],i)=>'<button aria-label="'+name+'" data-thumb="'+i+'"><img src="'+src(i)+'" alt=""></button>').join("")+'</div>');
    const scroller=root.querySelector(".pd-scroll"), frames=[...scroller.children], thumbs=[...root.querySelectorAll("[data-thumb]")];
    const prev=root.querySelector(".pd-prev"), next=root.querySelector(".pd-next");
    let active=0, pending=0;
    function select(i){active=pending=i;thumbs.forEach((b,n)=>{if(i===n)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current");});prev.disabled=i===0;next.disabled=i===photos.length-1;root.querySelector(".pd-caption").textContent="0"+(i+1)+" / 04　"+photos[i][1];root.querySelector(".pd-plate-note").outerHTML=photoNote(i);}
    function go(i){pending=clamp(i,0,3);scroller.scrollTo({left:scroller.clientWidth*pending,behavior:reduce()?"instant":"smooth"});}
    prev.onclick=()=>go(pending-1);next.onclick=()=>go(pending+1);thumbs.forEach((b,n)=>b.onclick=()=>go(n));
    scroller.onkeydown=e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();go(pending+(e.key==="ArrowRight"?1:-1));}};
    let observer;
    if("onscrollsnapchange" in scroller)scroller.addEventListener("scrollsnapchange",e=>{if(e.snapTargetInline)select(frames.indexOf(e.snapTargetInline));});
    else{observer=new IntersectionObserver(entries=>{const e=entries.find(x=>x.isIntersecting&&x.intersectionRatio>=.75);if(e)select(frames.indexOf(e.target));},{root:scroller,threshold:.75});frames.forEach(el=>observer.observe(el));}
    select(active);return ()=>observer?.disconnect();
  };
  register["contact-layout"]=root=>{
    desk(root,"成片档案","EDIT SELECTS",'<div class="pd-layout-head"><strong class="pd-selection" role="status"></strong><div class="pd-tools"><button data-mode="grid" aria-pressed="true">网格</button><button data-mode="list" aria-pressed="false">清单</button></div></div><div class="pd-tiles">'+photos.map((p,i)=>'<button class="pd-tile" aria-pressed="false">'+photo(i)+'<span><strong>'+p[1]+'</strong><small>COAST / 0'+(i+1)+'</small></span></button>').join("")+'</div>');
    const box=root.querySelector(".pd-tiles"), tiles=[...box.children], modes=[...root.querySelectorAll("button[data-mode]")];
    function choose(i){tiles.forEach((tile,n)=>tile.setAttribute("aria-pressed",String(n===i)));root.querySelector(".pd-selection").textContent="已选 · "+photos[i][1];}
    tiles.forEach((tile,i)=>tile.onclick=()=>choose(i));choose(0);
    for(const mode of modes)mode.onclick=()=>{
      const rects=tiles.map(el=>el.getBoundingClientRect());
      tiles.forEach(el=>el.getAnimations().forEach(an=>an.cancel()));
      box.dataset.mode=mode.dataset.mode;modes.forEach(b=>b.setAttribute("aria-pressed",String(mode===b)));
      if(reduce())return;
      tiles.forEach((el,i)=>{const r=el.getBoundingClientRect(),before=rects[i];el.animate([{transform:"translate("+(before.left-r.left)+"px,"+(before.top-r.top)+"px)"},{transform:"none"}],{duration:240,easing:"cubic-bezier(.2,.75,.2,1)"});});
    };
  };
  register["section-fold"]=root=>{
    const groups=[["日出前",["检查潮汐与能见度","收好滤镜与测光表"]],["上岸后",["复核灯塔逆光构图","记录渡船航线"]],["回到暗房",["备份存储卡","标记本日选片"]]];
    desk(root,"海边拍摄清单","FIELD NOTES",groups.map(([name,tasks],i)=>'<section class="pd-fold"><button class="pd-fold-label" aria-expanded="false" aria-controls="pd-section-'+i+'">'+name+'<small>0 / '+tasks.length+'</small><b aria-hidden="true">›</b></button><div class="pd-fold-panel" id="pd-section-'+i+'" inert><div>'+tasks.map(t=>'<label><input type="checkbox">'+t+'</label>').join("")+'</div></div></section>').join(""));
    root.querySelectorAll(".pd-fold").forEach((section,i)=>{const button=section.querySelector("button"),panel=section.querySelector(".pd-fold-panel");const expand=value=>{panel.inert=!value;panel.classList.toggle("open",value);button.setAttribute("aria-expanded",String(value));};button.onclick=()=>expand(panel.inert);section.onchange=()=>{button.querySelector("small").textContent=section.querySelectorAll(":checked").length+" / "+groups[i][1].length;};expand(i===0);});
  };
  register["proof-divider"]=root=>{
    desk(root,"日暮校样","COLOR PROOF",'<div class="pd-canvas">'+photo(1)+'<div class="pd-grade">'+photo(1)+'</div><span class="pd-tag">黑白样张</span><span class="pd-tag right">彩色成片</span><i class="pd-handle"></i><input class="pd-range" type="range" min="0" max="100" value="48" aria-label="两种调色的分割位置"></div><div class="pd-info pd-actions"><output></output><button>分割线居中</button></div>');
    const range=root.querySelector("input"), out=root.querySelector("output");
    const sync=()=>{root.querySelector(".pd-canvas").style.setProperty("--split",range.value+"%");out.textContent="黑白 "+range.value+"%";range.setAttribute("aria-valuetext",out.textContent);};
    range.oninput=sync;root.querySelector("button").onclick=()=>{range.value="50";sync();};sync();
  };
  register["detail-loupe"]=root=>{
    desk(root,"查看海岬细节","PRINT INSPECTION",'<div class="pd-canvas pd-zoom" tabindex="0" role="region" aria-label="可放大的灯塔照片，方向键移动">'+photo(0)+'</div><div class="pd-info pd-actions"><output aria-live="polite"></output><div class="pd-tools"><button data-zoom="out" aria-label="缩小">−</button><button data-zoom="in" aria-label="放大">＋</button><button data-zoom="reset">适合画框</button></div></div>');
    const canvas=root.querySelector(".pd-zoom"), img=canvas.querySelector("img"), pointers=new Map();
    const out=root.querySelector("output"), plus=root.querySelector("[data-zoom=in]"),minus=root.querySelector("[data-zoom=out]");
    let z=1,x=0,y=0;
    function paint(){
      const maxX=(z-1)*canvas.clientWidth/2,maxY=(z-1)*canvas.clientHeight/2;
      x=clamp(x,-maxX,maxX);y=clamp(y,-maxY,maxY);
      img.style.transform="translate("+x+"px,"+y+"px) scale("+z+")";
      canvas.classList.toggle("zoomed",z>1);plus.disabled=z>=3;minus.disabled=z<=1;
      const label=Math.round(z*100)+"%";if(out.textContent!==label)out.textContent=label;
    }
    function zoom(next,px=0,py=0){next=clamp(next,1,3);const ratio=next/z;x=px+(x-px)*ratio;y=py+(y-py)*ratio;z=next;paint();}
    function point(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};}
    function mid(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};}
    plus.onclick=()=>zoom(z+.5);minus.onclick=()=>zoom(z-.5);root.querySelector("[data-zoom=reset]").onclick=()=>zoom(1);
    canvas.ondblclick=e=>{const p=point(e);zoom(z>1?1:2,p.x,p.y);};
    canvas.onpointerdown=e=>{if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));};
    canvas.onpointermove=e=>{
      if(!pointers.has(e.pointerId))return;
      const before=[...pointers.values()],p=point(e),last=pointers.get(e.pointerId);pointers.set(e.pointerId,p);const now=[...pointers.values()];
      if(now.length===1){x+=p.x-last.x;y+=p.y-last.y;paint();}
      if(now.length===2){const a=mid(...before),b=mid(...now);if(a.d<1)return;zoom(z*b.d/a.d,a.x,a.y);x+=b.x-a.x;y+=b.y-a.y;paint();}
    };
    canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
    canvas.onkeydown=e=>{const d={ArrowLeft:[28,0],ArrowRight:[-28,0],ArrowUp:[0,28],ArrowDown:[0,-28]}[e.key];if(d && z>1){e.preventDefault();x+=d[0];y+=d[1];paint();}else if(e.key==="+"||e.key==="-"){e.preventDefault();zoom(z+(e.key==="+"?.5:-.5));}};
    const resize=new ResizeObserver(paint);resize.observe(canvas);paint();return ()=>resize.disconnect();
  };
  register["swipe-tools"]=root=>{
    desk(root,"待审的三张底片","PROOF INBOX",'<div class="pd-inbox">'+photos.slice(0,3).map((p,i)=>'<div class="pd-swipe"><button class="pd-flag" disabled>加星</button><div class="pd-letter">'+photo(i)+'<strong>'+p[1]+'</strong><small></small><button class="pd-more" aria-label="'+p[1]+'的操作" aria-expanded="false">•••</button></div></div>').join("")+'</div><p class="pd-status" role="status">尚未标记底片</p>');
    const rows=[...root.querySelectorAll(".pd-swipe")];
    rows.forEach((row,i)=>{
      const face=row.querySelector(".pd-letter"),more=row.querySelector(".pd-more"),flag=row.querySelector(".pd-flag");
      let start=null,open=false,star=false,distance=0,suppress=false;
      function show(value){open=value;face.style.setProperty("--offset",value?"-78px":"0px");more.setAttribute("aria-expanded",String(value));flag.disabled=!value;}
      more.onclick=e=>{if(e.detail===0||!suppress)show(!open);};
      flag.onclick=()=>{star=!star;flag.textContent=star?"取消星标":"加星";row.querySelector("small").textContent=star?"★":"";
        root.querySelector(".pd-status").textContent=photos[i][1]+(star?"已加星":"已取消星标");show(false);more.focus({preventScroll:true});};
      face.onpointerdown=e=>{if(e.button!==0)return;start={x:e.clientX,y:e.clientY};distance=0;suppress=false;};
      face.onpointermove=e=>{if(!start)return;if(!e.buttons){start=null;face.classList.remove("moving");show(open);return;}distance=e.clientX-start.x;const dy=e.clientY-start.y;
        if(!face.classList.contains("moving")){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(distance)){start=null;return;}if(Math.abs(distance)<8)return;face.setPointerCapture(e.pointerId);face.classList.add("moving");suppress=true;}
        face.style.setProperty("--offset",clamp((open?-78:0)+distance,-78,0)+"px");};
      face.onpointerup=()=>{if(start && face.classList.contains("moving"))show(Math.abs(distance)>22?distance<0:open);start=null;face.classList.remove("moving");};
      face.onpointercancel=()=>{start=null;face.classList.remove("moving");show(open);};
      more.onkeydown=e=>{if(e.key==="Escape")show(false);};row.addEventListener("keydown",e=>{if(e.key==="Escape"){show(false);more.focus();}});
    });
  };
  register["location-index"]=root=>{
    const sections=[["北岸",["海雾哨所","北坡灯站","旧盐田","礁石湾","云梯台阶","西侧礁台"]],["河口",["金色浅滩","候潮渡口","回流航道","滩尾堤坝","海草湿地","滩头船屋"]],["南港",["夜港平台","渔船棚","转运栈桥","港务灯楼","泊船石阶","旧防波堤"]]];
    desk(root,"沿岸勘景簿","LOCATION INDEX",'<div class="pd-index"><div class="pd-address" tabindex="0" role="region" aria-label="按海岸分区排列的勘景地址">'+sections.map(([name,places],i)=>'<section data-area="'+i+'"><h4>'+name+'</h4>'+places.map((place,n)=>'<p><span>'+place+'</span><small>LOC '+(i+1)+'0'+(n+1)+'</small></p>').join("")+'</section>').join("")+'</div><nav aria-label="跳至海岸分区">'+sections.map(([name],i)=>'<button data-jump="'+i+'">'+name+'</button>').join("")+'</nav></div>');
    const pane=root.querySelector(".pd-address"),groups=[...pane.children],buttons=[...root.querySelectorAll("[data-jump]")];
    function sync(){const top=pane.getBoundingClientRect().top;const section=groups.filter(g=>g.getBoundingClientRect().top<=top+3).at(-1)||groups[0];
      buttons.forEach((b,i)=>{if(groups[i]===section)b.setAttribute("aria-current","location");else b.removeAttribute("aria-current");});}
    buttons.forEach((b,i)=>b.onclick=()=>pane.scrollTo({top:groups[i].offsetTop,behavior:reduce()?"instant":"smooth"}));
    pane.onscroll=sync;sync();
  };
  register['proof-flag-deck']=root=>{
    desk(root,'今天的底片','EDITING ROOM','<div class="pd-deck" role="region" tabindex="0" aria-label="底片卡，上划入选、下划淘汰；Esc 取消"><div class="pd-under-card"></div><div class="pd-top-card"></div><output class="pd-decision" aria-hidden="true"></output></div><div class="pd-deck-info"><div><small>本卷审片</small><b></b></div><output aria-live="polite"></output></div><div class="pd-deck-actions"><button data-flag="reject">↓ 淘汰</button><button data-flag="undo">撤回</button><button data-flag="pick">↑ 入选</button></div>');
    const box=root.querySelector('.pd-deck'),card=box.querySelector('.pd-top-card'),under=box.querySelector('.pd-under-card'),label=box.querySelector('.pd-decision'),actions=root.querySelector('.pd-deck-actions');
    const history=[];let drag=null,dy=0,fly=null;
    function paint(){const fraction=clamp(dy/Math.max(70,box.clientHeight*.4),-1,1);card.style.transform='translateY('+dy+'px) rotate('+(reduce()?0:-fraction*4)+'deg)';under.style.transform='scale('+(reduce()?1:.93+Math.abs(fraction)*.07)+')';box.dataset.decision=dy<-12?'pick':dy>12?'reject':'';label.textContent=dy<-12?'↑ 入选':dy>12?'↓ 淘汰':'';}
    function draw(){const i=history.length,done=i===photos.length;box.dataset.complete=String(done);card.innerHTML=done?'<div class="pd-roll-complete"><b>审片完成</b><span>4 张底片</span></div>':photo(i)+'<div><small>COAST / FRAME '+String(i+1).padStart(2,'0')+'</small><b>'+photos[i][1]+'</b></div>';
      under.innerHTML=photos[i+1]?photo(i+1):'';root.querySelector('.pd-deck-info b').textContent=done?'已完成':photos[i][1];
      root.querySelector('.pd-deck-info output').textContent='入选 '+history.filter(v=>v==='pick').length+' · 淘汰 '+history.filter(v=>v==='reject').length;
      actions.querySelectorAll('button').forEach(b=>b.disabled=b.dataset.flag==='undo'?!history.length:done);dy=0;paint();}
    function cancel(){drag=null;if(fly){fly.cancel();fly=null;}dy=0;box.classList.remove('pd-follow');paint();}
    function commit(kind){
      if(fly||history.length===photos.length)return;drag=null;box.classList.remove('pd-follow');
      const next=()=>{history.push(kind);fly=null;draw();};if(reduce()||!card.animate){next();return;}
      const sign=kind==='pick'?-1:1;fly=card.animate([{transform:card.style.transform,opacity:1},{transform:'translateY('+sign*(box.clientHeight*.74)+'px) rotate('+(-sign*5)+'deg)',opacity:0}],{duration:165,easing:'ease-in',fill:'forwards'});
      fly.onfinish=()=>{fly.cancel();next();};
    }
    actions.onclick=e=>{const kind=e.target.closest('button')?.dataset.flag;if(!kind)return;if(kind==='undo'){cancel();history.pop();draw();}else commit(kind);};
    box.onpointerdown=e=>{if(!e.isPrimary||e.button!==0||history.length===photos.length||fly)return;drag={id:e.pointerId,y:e.clientY};box.setPointerCapture(e.pointerId);box.classList.add('pd-follow');};
    box.onpointermove=e=>{if(drag?.id!==e.pointerId)return;dy=clamp(e.clientY-drag.y,-box.clientHeight*.8,box.clientHeight*.8);paint();};
    box.onpointerup=e=>{if(drag?.id!==e.pointerId)return;if(Math.abs(dy)>Math.max(34,box.clientHeight*.17))commit(dy<0?'pick':'reject');else cancel();};box.onpointercancel=cancel;box.onlostpointercapture=()=>{if(drag)cancel();};
    box.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();cancel();}if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();commit(e.key==='ArrowUp'?'pick':'reject');}};
    draw();return cancel;
  };
  register['horizon-dial']=root=>{
    const ticks=Array.from({length:61},(_,i)=>'<i class="'+(i%5===0?'major':'')+'">'+(i%10===0?'<span>'+(i-30)+'°</span>':'')+'</i>').join('');
    desk(root,'校正潮线','DARKROOM / ROTATE','<div class="pd-level-frame">'+photo(1)+'<i class="pd-level-grid"></i><i class="pd-level-horizon"></i></div><div class="pd-dial-value"><span>水平校正</span><output aria-live="off">0°</output></div><div class="pd-dial" role="slider" tabindex="0" aria-label="水平角度" aria-valuemin="-15" aria-valuemax="15"><div class="pd-rule">'+ticks+'</div><i class="pd-needle"></i></div><div class="pd-dial-keys"><button data-angle="minus" aria-label="减少半度">−</button><button data-angle="zero">归零</button><button data-angle="plus" aria-label="增加半度">＋</button></div><div class="pd-dial-commit"><span role="status"></span><button data-angle="cancel">取消</button><button data-angle="apply">应用</button></div>');
    const dial=root.querySelector('.pd-dial'),image=root.querySelector('.pd-level-frame img'),out=root.querySelector('.pd-dial-value output'),note=root.querySelector('[role=status]');let saved=0,angle=0,drag=null;
    function paint(next){angle=Math.round(clamp(next,-15,15)*2)/2;const r=Math.abs(angle)*Math.PI/180;
      const frame=image.parentElement,ratio=Math.max(frame.clientWidth/Math.max(1,frame.clientHeight),frame.clientHeight/Math.max(1,frame.clientWidth));
      image.style.transform='rotate('+angle+'deg) scale('+(Math.cos(r)+Math.sin(r)*ratio)+')';dial.style.setProperty('--shift',(-angle*9)+'px');const text=(angle>0?'+':'')+Number(angle.toFixed(1))+'°';out.textContent=text;dial.setAttribute('aria-valuenow',angle);dial.setAttribute('aria-valuetext',text);root.querySelector('[data-angle=apply]').disabled=angle===saved;root.querySelector('[data-angle=cancel]').disabled=angle===saved;note.textContent=angle===saved?'已应用 '+text:'尚未应用';}
    root.querySelector('.pd-workspace').addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.angle;if(!a)return;if(a==='apply')saved=angle;paint(a==='cancel'?saved:a==='zero'?0:a==='minus'?angle-.5:a==='plus'?angle+.5:angle);});
    dial.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,initial:angle};dial.setPointerCapture(e.pointerId);dial.classList.add('pd-follow');};
    dial.onpointermove=e=>{if(drag?.id===e.pointerId)paint(drag.initial+(drag.x-e.clientX)/9);};
    const end=cancel=>{if(!drag)return;if(cancel)paint(drag.initial);drag=null;dial.classList.remove('pd-follow');};
    dial.onpointerup=()=>end(false);dial.onpointercancel=()=>end(true);dial.onlostpointercapture=()=>end(true);
    dial.onkeydown=e=>{const change={ArrowLeft:angle-.5,ArrowRight:angle+.5,Home:-15,End:15,'0':0};if(e.key==='Escape'){e.preventDefault();if(drag)end(true);else paint(saved);}if(Object.hasOwn(change,e.key)){e.preventDefault();paint(change[e.key]);}};
    const obs=new ResizeObserver(()=>paint(angle));obs.observe(image.parentElement);paint(0);return ()=>obs.disconnect();
  };
})();
