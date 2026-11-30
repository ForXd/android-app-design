(() => {
  "use strict";
  const main=document.getElementById("content"), library=window.motionLibrary;
  if(!library){main.innerHTML="<h1>动效观察室暂时无法加载</h1><a href='android-app-design.zip'>下载离线 Skill</a>";return}
  const groupNames={spatial:"空间转场",tactile:"手势操控",expressive:"状态反馈",product:"产品交互"};
  const order=["prism-shutter","signal-bloom","drop-insert","crate-order","record-coverflow","digit-drift","harbor-sheet","ink-trace","contact-zoom","field-dial","glyph-forge","spine-fold","swipe-pass","notice-fan","depth-window","hold-archive"];
  const items=library.items.slice().sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  const byId=new Map(items.map(x=>[x.id,x]));
  const icons={up:'<path d="M6 18 18 6M6 6h12v12"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14m8-14v14"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',back:'<path d="m10 5-7 7 7 7m-7-7h18"/>',code:'<path d="m7 6-5 6 5 6m10-12 5 6-5 6m-4-15-3 18"/>',replay:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>'};
  const ic=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const poster=c=>"motion/previews/"+c.id+".jpg";
  const clip=c=>"motion/previews/"+c.id+".mp4";
  const detail=c=>"#motion/"+c.id;
  const sceneLinks={"contact-zoom":["影视 · 选片到详情","handbook.html#scene/cinema/browse"],"crate-order":["播客 · 播放队列","scenes/audio/#queue"],"ink-trace":["阅读 · 正文查找","scenes/reader/#search"]};
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let previews=!reduced.matches, filter="all", query="", playing=null, observer=null, oldScroll=0, view="", current=null, restoreFocus="";
  function stop(){if(playing){playing.pause();playing=null}}
  function start(video,repeat){
    if(!video||!previews||document.hidden)return;
    if(playing!==video){stop();playing=video}
    if(!video.src)video.src=video.dataset.clip;
    video.loop=repeat;video.play().catch(()=>{});
  }
  function card(c){return '<article class="card" data-study="'+esc(c.id)+'"><a class="study-link" href="'+detail(c)+'"><div class="artwork"><video playsinline muted preload="none" tabindex="-1" aria-hidden="true" poster="'+poster(c)+'" data-clip="'+clip(c)+'"></video><span class="corner">'+ic("play")+'</span></div><h2>'+esc(c.title)+'</h2></a><div class="card-caption"><a class="byline" aria-label="观看原作：'+esc(c.sourceTitle)+'" href="'+esc(c.sourceUrl)+'" rel="noopener" target="_blank">'+esc(c.author)+' · '+esc(c.sourceTitle)+' ↗</a><span class="case-num">'+esc(groupNames[c.group])+'</span></div></article>'}
  function bindCards(autostart=false){
    observer?.disconnect();
    const nodes=[...main.querySelectorAll(".card")];
    nodes.forEach(a=>{
      const video=a.querySelector("video");
      const play=()=>start(video,true);
      const pause=()=>{if(playing===video)stop()};
      a.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")play()});
      a.addEventListener("pointerleave",pause);
      a.querySelector(".study-link").onfocus=play;a.querySelector(".study-link").onblur=pause;
      a.onclick=()=>{if(view==="gallery"){oldScroll=scrollY;restoreFocus=a.dataset.study}};
    });
    if("IntersectionObserver" in window){
      observer=new IntersectionObserver(entries=>{
        for(const e of entries){if(!e.isIntersecting&&e.target===playing)stop()}
      });nodes.forEach(a=>observer.observe(a.querySelector("video")));
    }
    if(autostart && nodes[0])start(nodes[0].querySelector("video"),false)
  }
  function buttonState(){
    const button=document.getElementById("motion-toggle");if(!button)return;
    button.setAttribute("aria-pressed",String(previews));button.innerHTML=ic(previews?"pause":"play")+(previews?"暂停预览":"播放预览")
  }
  function drawGrid(auto=false){
    stop();const filtered=items.filter(c=>(filter==="all"||c.group===filter)&&(!query||[c.title,c.en,c.sourceTitle,c.author,c.instruction,c.adaptation,groupNames[c.group]].join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())));
    const grid=document.getElementById("cards");grid.classList.toggle("featured",filter==="all"&&!query);
    grid.innerHTML=filtered.length?filtered.map(card).join(""):'<p class="empty">没有找到匹配的动效。换个关键词，或切换到全部作品。</p>';
    document.getElementById("matches").textContent=filtered.length+" 个作品";
    document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===filter)));
    bindCards(auto)
  }
  function gallery(returning){
    view="gallery";current=null;document.title="动效观察室 · Motion Atlas";
    main.innerHTML='<section class="intro"><div><h1>动效观察室<sup aria-label="'+items.length+' 个作品">'+String(items.length).padStart(2,"0")+'</sup></h1></div><p>看原作，拆动作。亲手试一遍，再把适合的交互带回你的 Android App。</p></section><section aria-label="动效作品"><div class="filterbar"><div class="filters" aria-label="按动作分类">'+Object.entries({all:"全部作品",...groupNames}).map(([k,v])=>'<button type="button" data-filter="'+k+'">'+v+'</button>').join("")+'</div><div class="filter-actions"><label class="find">'+ic("search")+'<input type="search" aria-label="搜索作品或作者" placeholder="搜索作品或作者"></label><button type="button" id="motion-toggle" class="motion-toggle"></button></div></div><span id="matches" class="sr" role="status"></span><div id="cards" class="grid"></div></section>';
    document.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;drawGrid()});
    const input=main.querySelector("input");input.value=query;input.oninput=()=>{query=input.value;drawGrid()};
    document.getElementById("motion-toggle").onclick=()=>{previews=!previews;buttonState();if(!previews)stop();else start(main.querySelector(".card video"),false)};
    buttonState();drawGrid(!returning);
    if(returning){requestAnimationFrame(()=>{window.scrollTo({top:oldScroll,behavior:"instant"});main.querySelector('[data-study="'+restoreFocus+'"] .study-link')?.focus({preventScroll:true})})}
  }
  function showCode(c){
    const box=document.getElementById("code"), body=box.querySelector("code");
    const lines=library.code[c.code].split("\n"),n=lines.findIndex(row=>row.includes(c.anchor));
    body.innerHTML=lines.map((row,i)=>i===n?"<mark>"+esc(row)+"</mark>":esc(row)).join("\n");
    box.querySelector("h2").textContent=c.code.split("/").pop();const copy=box.querySelector("[data-copy]");copy.textContent="复制文件";
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(library.code[c.code]);copy.textContent="已复制"}catch{const range=document.createRange();range.selectNodeContents(body);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent=document.execCommand("copy")?"已复制":"请复制已选文字"}};
    box.querySelector("[data-source]").href="https://github.com/ForXd/android-app-design/blob/main/"+c.code+"#L"+(n+1);
    box.querySelector("[data-close]").onclick=()=>box.close();box.showModal();const pre=body.parentElement,mark=body.querySelector("mark");if(mark)pre.scrollTop+=mark.getBoundingClientRect().top-pre.getBoundingClientRect().top-40;
  }
  function study(c){
    const first=view==="";view="study";current=c.id;document.title=c.title+" · Motion Atlas";
    const link=sceneLinks[c.id], stage="motion/studies/"+c.group+"/index.html#"+c.id;
    const next=items.filter(x=>x!==c).sort((a,b)=>Number(b.group===c.group)-Number(a.group===c.group)).slice(0,3);
    main.innerHTML='<div class="backline"><a class="minor" href="#">'+ic("back")+' 全部作品</a><a href="'+stage+'" target="_blank" rel="noopener" class="minor">独立体验 '+ic("up")+'</a></div><article class="detail-layout"><div class="display"><div class="live"><iframe src="'+stage+'" title="'+esc(c.title)+'交互预览"></iframe><video hidden controls muted playsinline preload="none" poster="'+poster(c)+'"></video></div><div class="media-controls"><div class="modes"><button id="hands" aria-pressed="true">亲手试</button><button id="slow" aria-pressed="false">0.5× 慢放</button></div><button id="replay">'+ic("replay")+' 重演动作</button></div><p class="steps">'+esc(c.instruction)+'</p></div><section class="detail-head"><div class="collection-name">'+esc(groupNames[c.group])+'</div><h1 tabindex="-1">'+esc(c.title)+'</h1><p class="ename">'+esc(c.en)+'</p><a class="source" href="'+esc(c.sourceUrl)+'" rel="noopener" target="_blank">观看原作 · '+esc(c.sourceTitle)+' / '+esc(c.author)+' '+ic("up")+'</a><dl class="spec">'+[["看哪里",c.observation],["在 App 里怎么用",c.adaptation],["运动节奏",c.motion]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join("")+'</dl><div class="actions"><button class="pill solid" id="show-code">'+ic("code")+' Compose 源码</button>'+(link?'<a class="pill" href="'+link[1]+'">'+link[0]+' ↗</a>':'')+'</div></section></article><section class="next-studies"><h2>继续看</h2><div class="grid">'+next.map(card).join("")+'</div></section><dialog id="code" class="sheet" aria-labelledby="code-title"><div class="sheet-head"><h2 id="code-title"></h2><button class="minor-button" data-close>关闭</button></div><pre tabindex="0"><code></code></pre><footer><a class="minor" data-source target="_blank" rel="noopener">GitHub 原文件 ↗</a><button class="pill solid" data-copy>复制文件</button></footer></dialog>';
    const frame=main.querySelector("iframe"),video=main.querySelector(".live video"),slow=document.getElementById("slow"),hands=document.getElementById("hands");
    function mode(s){frame.hidden=s;video.hidden=!s;slow.setAttribute("aria-pressed",String(s));hands.setAttribute("aria-pressed",String(!s));if(s){if(!video.src)video.src=clip(c);video.playbackRate=.5;video.play().catch(()=>{})}else video.pause()}
    slow.onclick=()=>mode(true);hands.onclick=()=>mode(false);
    document.getElementById("replay").onclick=()=>{if(!video.hidden){video.currentTime=0;video.play().catch(()=>{})}else frame.contentWindow?.demoPlay?.()};
    document.getElementById("show-code").onclick=()=>showCode(c);bindCards();
    window.scrollTo({top:0,behavior:"instant"});if(!first)main.querySelector("h1").focus({preventScroll:true})
  }
  function route(){const hash=location.hash.slice(1);if(hash==="content"&&view)return;
    if(/^(?:home|skill|scene)(?:\/|$)/.test(hash)){location.replace("handbook.html#"+hash);return}
    stop();observer?.disconnect();const c=byId.get(hash.split("/")[1]);
    if(hash.startsWith("motion/")&&c)study(c);else gallery(view==="study")
  }
  window.addEventListener("hashchange",route);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
  reduced.addEventListener("change",e=>{previews=!e.matches;if(!previews)stop();buttonState()});
  route()
})();