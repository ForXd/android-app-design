(() => {
  "use strict";
  const main=document.getElementById("content"), library=window.motionLibrary;
  if(!library){main.innerHTML="<h1>动效观察室暂时无法加载</h1><a href='android-app-design.zip'>下载离线 Skill</a>";return}
  const groupNames={spatial:"空间转场",tactile:"手势操控",expressive:"状态反馈",product:"产品交互"};
  const category = c => c.group==="field" ? (c.id==="light-field"?"expressive":"spatial") : ["drawing","navigation"].includes(c.group) ? "product" : c.group;
  const recipes = {
    realtime: ["实时图形", ["particle-core","light-field","signal-bloom","depth-window"], "在粒子和光场演示中先暂停循环，再拖动滑杆。对照另外两例，看声纹和远近景物如何响应输入。"],
    cinema: ["影视点播", ["contact-zoom","prism-shutter","peek-window","depth-window"], "点开影片时，让海报从片单原位放大。切换章节时再用棱片翻转，避免每次浏览都要等动画播完。"],
    audio: ["音乐播客", ["record-coverflow","crate-order","signal-bloom","notice-fan"], "用封面滑动浏览专辑，拖动队列安排下一首。只有用户触发录音或试听时才出现声纹。"],
    reading: ["阅读资讯", ["ink-trace","peek-window","spine-fold","contact-zoom"], "搜索结果先定位到正文，再描出命中词。跨文查看引用可用临时预览，书脊翻动适合从书架进入。"],
    plan: ["清单与协作", ["drop-insert","crate-order","hold-archive","notice-fan","peek-window"], "拖动时先让相邻任务腾出位置，松手再插入。长按归档时显示进度，提前松手即可取消。"],
    creation: ["绘画与编辑", ["quick-circle","glyph-forge","field-dial","signal-bloom"], "切换工具时让图标变形，微调角度时显示刻度。等画笔停下再校正轮廓，并保留撤销入口。"],
    field: ["户外与通勤", ["harbor-sheet","field-dial","swipe-pass","digit-drift","depth-window"], "拉起路线卡时，让目的地留在地图上。里程更新时只滚动变化的数字，方便行进中快速扫读。"]
  };
  const order=["particle-core","prism-shutter","light-field","glyph-forge","record-coverflow","signal-bloom","drop-insert","depth-window","quick-circle","ink-trace","spine-fold","harbor-sheet","digit-drift","contact-zoom","crate-order","swipe-pass","field-dial","notice-fan","peek-window","hold-archive"];
  const items=library.items.slice().sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  const byId=new Map(items.map(x=>[x.id,x]));
  const icons={up:"arrow-up-right",back:"arrow-left",code:"code-xml",replay:"rotate-ccw",all:"layout-grid",spatial:"layers",tactile:"hand",expressive:"activity",product:"boxes",saved:"bookmark"};
  const ic=k=>`<svg class="ico" aria-hidden="true"><use href="icons/sprite.svg#${icons[k]||k}"/></svg>`;
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const media=(c,thumbnail=false,ext="jpg")=>"motion/previews/"+(thumbnail?"wide/":"")+c.id+"."+ext+"?v=20261212b";
  const poster=c=>media(c);
  const clip=c=>media(c,false,"mp4");
  const detail=c=>"#motion/"+c.id;
  const sceneLinks={"contact-zoom":["影视 · 选片到详情","handbook.html#scene/cinema/browse"],"crate-order":["播客 · 播放队列","scenes/audio/#queue"],"ink-trace":["阅读 · 正文查找","scenes/reader/#search"]};
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const filters={all:"全部",...groupNames,saved:"收藏"};
  const savedKey="motion-atlas:bookmarks";
  let saved=new Set();
  function loadBookmarks(){
    try {
      const ids=JSON.parse(localStorage.getItem(savedKey)||"[]");
      if(Array.isArray(ids))saved=new Set(ids.filter(id=>byId.has(id)));
    }catch {/* Keep a session-only collection if storage is disabled. */}
  }
  loadBookmarks();
  window.addEventListener("storage",event=>{
    if(event.key!==savedKey && event.key!==null)return;
    loadBookmarks();
    if(view==="gallery"&&filter==="saved")drawGrid();
    else updateBookmarks();
  });
  let previews=!reduced.matches, filter="all", appType="", query="", oldScroll=0, view="", restoreFocus="";
  let playing=null, manual=false, observer, announce, unmount, renderedURL="";
  function readFilters(){
    const params=new URLSearchParams(location.search);
    filter=Object.hasOwn(filters,params.get("type"))?params.get("type"):"all";
    appType=Object.hasOwn(recipes,params.get("app"))?params.get("app"):"";
    query=params.get("q")||"";
  }
  function writeFilters(){
    const url=new URL(location.href);
    for(const [name,value] of Object.entries({type:filter==="all"?"":filter,app:appType,q:query})){
      if(value)url.searchParams.set(name,value);else url.searchParams.delete(name);
    }
    history.replaceState(history.state,"",url);
    renderedURL=location.href;
  }
  function selection(){
    const recipe=recipes[appType], terms=query.normalize("NFKC").trim().toLowerCase().split(/\s+/);
    const filtered=items.filter(c=>{
      if(recipe&&!recipe[1].includes(c.id))return false;
      if(filter==="saved"?!saved.has(c.id):filter!=="all"&&category(c)!==filter)return false;
      const text=[c.title,c.en,c.sourceTitle,c.author,c.observation,c.instruction,c.adaptation,c.motion,groupNames[category(c)]].join(" ").normalize("NFKC").toLowerCase();
      return terms.every(word=>text.includes(word));
    });
    if(recipe)filtered.sort((a,b)=>recipe[1].indexOf(a.id)-recipe[1].indexOf(b.id));
    return filtered;
  }
  function saveButton(c){
    return `<button type="button" class="save" data-save="${c.id}" aria-label="收藏${esc(c.title)}" aria-pressed="${saved.has(c.id)}" title="${saved.has(c.id)?"取消收藏":"收藏到此浏览器"}">${ic("bookmark")}</button>`;
  }
  function updateBookmarks(){
    main.querySelectorAll("[data-save]").forEach(button=>{
      const active=saved.has(button.dataset.save);
      button.setAttribute("aria-pressed",String(active));
      button.title=active?"取消收藏":"收藏到此浏览器";
    });
    const count=document.getElementById("saved-count");
    if(count)count.textContent=saved.size||"";
    const pager=main.querySelector(".pager");
    if(pager&&filter==="saved")pager.innerHTML=paging(byId.get(pager.dataset.current));
  }
  main.addEventListener("click",event=>{
    const button=event.target.closest("[data-save]");
    if(!button)return;
    const id=button.dataset.save;
    if(saved.has(id))saved.delete(id);else saved.add(id);
    let temporary=false;
    try{localStorage.setItem(savedKey,JSON.stringify([...saved]));}catch{temporary=true;}
    updateBookmarks();
    if(filter==="saved"&&view==="gallery"){
      const index=[...main.querySelectorAll("[data-save]")].indexOf(button);
      drawGrid();
      const remaining=main.querySelectorAll("[data-save]");
      (remaining[Math.min(index,remaining.length-1)]||main.querySelector("[data-filter=saved]")).focus({preventScroll:true});
    }
    const note=main.querySelector(".saved-note");
    note.textContent=saved.has(id)?(temporary?"已收藏，关闭页面后失效":"已收藏到此浏览器"):"已取消收藏";
    clearTimeout(note.timer);
    note.timer=setTimeout(()=>{note.textContent=""},1800);
  });
  function stop(){
    if(!playing)return;
    const video=playing;
    playing=null;
    manual=false;
    video.pause();
    video.closest(".card").classList.remove("playing");
    const button=video.closest(".card").querySelector(".preview");
    button.setAttribute("aria-pressed","false");
    button.title="播放预览";
  }
  function start(video,explicit=false){
    if(document.hidden||(!explicit&&!previews))return;
    if(playing===video)return;
    stop();
    playing=video;
    manual=explicit;
    if(!video.src)video.src=video.dataset.clip;
    video.muted=true;
    video.currentTime=0;
    const card=video.closest(".card"),button=card.querySelector(".preview");
    video.play().then(()=>{
      if(playing!==video)return;
      card.classList.add("playing");
      button.setAttribute("aria-pressed","true");
      button.title="停止预览";
    }).catch(()=>{
      if(playing!==video)return;
      stop();
      if(explicit)location.hash=card.querySelector(".study-link").hash;
    });
  }
  // Credit the project on the compact card and the full creator name in the study.
  const sourceNames={
    "particle-core":"Phantom",
    "prism-shutter":"Codrops","spine-fold":"Codrops","record-coverflow":"Swiper",
    "peek-window":"Arc","drop-insert":"Things 3","signal-bloom":"SiriWave",
    "ink-trace":"Rough Notation","digit-drift":"NumberFlow","contact-zoom":"PhotoSwipe",
    "depth-window":"parallax.js","glyph-forge":"SVG Morpheus","harbor-sheet":"Vaul",
    "swipe-pass":"Sonner","crate-order":"Motion","notice-fan":"Sonner"
  };
  function card(c){
    const src=media(c,true);
    const source=sourceNames[c.id]||c.author;
    const credit=source===c.author?source:source+" · "+c.author;
    return `<article class="card" data-study="${c.id}">
      <a class="study-link" href="${detail(c)}">
        <div class="artwork">
          <img src="${src}" alt="" loading="lazy" decoding="async">
          <video playsinline muted loop preload="none" tabindex="-1" aria-hidden="true" data-clip="${media(c,true,"mp4")}"></video>
        </div>
        <h3>${esc(c.title)}</h3>
      </a>
      <button type="button" class="preview" aria-label="预览${esc(c.title)}" title="播放预览" aria-pressed="false">${ic("play")}${ic("pause")}</button>
      ${saveButton(c)}
      <div class="card-caption"><span>${groupNames[category(c)]}</span><a class="byline" href="${esc(c.sourceUrl)}" rel="noopener" target="_blank" title="${esc(c.author)} · ${esc(c.sourceTitle)}" aria-label="查看原作 ${esc(credit)}">${esc(source)}${ic("up")}</a></div>
    </article>`;
  }
  function bindCards(){
    observer?.disconnect();
    if("IntersectionObserver" in window)observer=new IntersectionObserver(entries=>{
      for(const e of entries)if(!e.isIntersecting&&e.target===playing)stop();
    });
    for(const node of main.querySelectorAll(".card")){
      const video=node.querySelector("video"),link=node.querySelector(".study-link");
      const pause=()=>{if(playing===video&&!manual)stop()};
      let stoppedHere=false;
      link.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&!stoppedHere)start(video)});
      node.addEventListener("pointerleave",()=>{stoppedHere=false;pause()});
      link.onfocus=()=>{if(link.matches(":focus-visible"))start(video)};
      link.onblur=pause;
      link.onclick=()=>{if(view==="gallery"){oldScroll=scrollY;restoreFocus=node.dataset.study}};
      node.querySelector(".preview").onclick=()=>{
        stoppedHere=playing===video;
        if(stoppedHere)stop();else start(video,true);
      };
      observer?.observe(video);
    }
  }
  function buttonState(){
    const button=document.getElementById("motion-toggle");
    if(!button)return;
    button.setAttribute("aria-pressed",String(previews));
    button.title=previews?"关闭悬停和聚焦预览":"开启悬停和聚焦预览";
  }
  function drawGrid(){
    stop();
    const recipe=recipes[appType], needle=query.trim(), filtered=selection();
    const tip=document.getElementById("recipe-tip");
    tip.hidden=!recipe;
    if(recipe)tip.textContent=recipe[0]+" · "+recipe[2];
    const grid=document.getElementById("cards");
    const emptySaved=filter==="saved"&&!saved.size;
    grid.innerHTML=filtered.length?filtered.map(card).join(""):`<div class="empty"><h3>${emptySaved?"还没有收藏":"没有匹配的作品"}</h3><p>${emptySaved?"点作品名称旁的书签，就能在此浏览器里找到它。":"换个关键词，或清除当前筛选再试。"}</p><button type="button" data-reset>${emptySaved?"浏览全部作品":"清除筛选"}</button></div>`;
    const count=filtered.length+" 个作品";
    clearTimeout(announce);
    announce=setTimeout(()=>{const region=document.getElementById("filter-announcement");if(region)region.textContent="找到 "+count;},200);
    const componentSearch=document.getElementById("component-search");
    componentSearch.hidden=!needle;
    componentSearch.href="components/?q="+encodeURIComponent(needle);
    componentSearch.textContent="在组件图鉴中查找「"+needle+"」 ↗";
    main.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===filter)));
    const reset=document.getElementById("clear-filter");
    reset.hidden=!filtered.length||(!needle&&!recipe);
    reset.textContent=count+" · 清除筛选";
    const resetAll=()=>{
      filter="all";appType="";query="";
      document.getElementById("app-type").value="";
      document.getElementById("study-search").value="";
      writeFilters();drawGrid();
      main.querySelector("[data-filter=all]").focus({preventScroll:true});
    };
    reset.onclick=resetAll;
    grid.querySelector("[data-reset]")?.addEventListener("click",resetAll);
    bindCards();
    updateBookmarks();
  }
  function focusWorks(){
    const heading=document.getElementById("works");
    if(!heading)return;
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:"start",behavior:reduced.matches?"instant":"smooth"});
  }
  const savedNote='<div class="saved-note" role="status"></div>';
  function gallery(returning){
    view="gallery";document.title="动效观察室 · Motion Atlas";
    main.replaceChildren(document.getElementById("gallery-cover").content.cloneNode(true));
    const sequence=main.querySelector(".sequence");
    if(window.mountSequence && "IntersectionObserver" in window && "ResizeObserver" in window)
      unmount=window.mountSequence(sequence,reduced,ic);
    else sequence.hidden=true;
    main.insertAdjacentHTML("beforeend",`
      <section class="work-browser" aria-labelledby="works-title" id="works" tabindex="-1">
        <h2 class="sr" id="works-title">动效作品</h2>
        <div class="filterbar">
          <div class="filters" role="group" aria-label="按动作分类">${Object.entries(filters).map(([k,v])=>`<button type="button" data-filter="${k}">${ic(k)}${v}${k==="all"?'<small>'+items.length+'</small>':k==="saved"?'<small id="saved-count"></small>':""}</button>`).join("")}</div>
          <div class="filter-actions">
            <label class="find" for="study-search">${ic("search")}<span class="sr">搜索作品或作者</span><input id="study-search" type="search" placeholder="搜索作品或作者" autocomplete="off"></label>
            <label class="app-select"><select id="app-type" aria-label="按 App 类型查看推荐搭配"><option value="">适用场景</option>${Object.entries(recipes).map(([key,value])=>'<option value="'+key+'">'+value[0]+'</option>').join("")}</select>${ic("chevron-down")}</label>
            <button type="button" id="motion-toggle" class="motion-toggle"><span>悬停预览</span><i aria-hidden="true"></i></button>
          </div>
        </div>
        <div class="filter-summary"><p id="recipe-tip" class="recipe-tip" hidden></p><a id="component-search" hidden></a><button type="button" id="clear-filter" hidden></button></div>
        <span class="sr" role="status" id="filter-announcement"></span><div id="cards" class="grid"></div>
      </section>${savedNote}`);
    main.append(document.getElementById("component-door").content.cloneNode(true));
    main.querySelectorAll(".component-door a").forEach(a=>a.insertAdjacentHTML("beforeend",ic("arrow-right")));
    function filterChanged(){
      const scrolled=main.querySelector("#works").getBoundingClientRect().top < -2;
      writeFilters();
      drawGrid();
      if(scrolled)document.getElementById("works").scrollIntoView({block:"start",behavior:"instant"});
    }
    main.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{
      filter=b.dataset.filter;filterChanged();
    });
    const picker=document.getElementById("app-type");picker.value=appType;
    picker.onchange=()=>{appType=picker.value;filterChanged()};
    const input=document.getElementById("study-search");input.value=query;
    input.onkeydown=event=>{
      if(event.key==="Enter"&&!event.isComposing)main.querySelector("#cards .study-link")?.click();
    };
    input.oninput=()=>{query=input.value;filterChanged()};
    document.getElementById("motion-toggle").onclick=()=>{
      previews=!previews;buttonState();
      if(!previews)stop();
    };
    main.querySelector('a[href="#works"]').onclick=event=>{
      if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
      event.preventDefault();
      if(location.hash!=="#works")history.pushState(null,"","#works");
      renderedURL=location.href;
      focusWorks();
    };
    buttonState();drawGrid();
    const previous=restoreFocus&&main.querySelector('[data-study="'+restoreFocus+'"] .study-link');
    if(returning&&previous)requestAnimationFrame(()=>{
      window.scrollTo({top:oldScroll,behavior:"instant"});
      previous.focus({preventScroll:true});
    });
    else if(returning||location.hash==="#works")requestAnimationFrame(focusWorks);
  }
  function showCode(c){
    const box=document.getElementById("code"), body=box.querySelector("code");
    const lines=library.code[c.code].split("\n"),n=lines.findIndex(row=>row.includes(c.anchor));
    body.innerHTML=lines.map((row,i)=>i===n?"<mark>"+esc(row)+"</mark>":esc(row)).join("\n");
    box.querySelector("h2").textContent=c.code.split("/").pop();const copy=box.querySelector("[data-copy]");copy.textContent="复制文件";
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(library.code[c.code]);copy.textContent="已复制"}catch{const range=document.createRange();range.selectNodeContents(body);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent=document.execCommand("copy")?"已复制":"请复制已选文字"}};
    box.querySelector("[data-source]").href="https://github.com/ForXd/android-app-design/blob/main/"+c.code+"#L"+(n+1);
    box.querySelector("[data-close]").onclick=()=>box.close();
    box.addEventListener("close",()=>document.getElementById("show-code")?.focus({preventScroll:true}),{once:true});
    box.showModal();const pre=body.parentElement,mark=body.querySelector("mark");if(mark)pre.scrollTop+=mark.getBoundingClientRect().top-pre.getBoundingClientRect().top-40;
  }
  function paging(c){
    const matched=selection();
    const playlist=matched.includes(c)?matched:filter==="saved"?[]:items;
    const index=playlist.indexOf(c);
    const adjacent=delta=>playlist[(index+delta+playlist.length)%playlist.length];
    return playlist.length>1?`
          <a href="${detail(adjacent(-1))}" aria-label="上一个作品" title="${esc(adjacent(-1).title)}">${ic("arrow-left")}</a>
          <span>${index+1} / ${playlist.length}</span>
          <a href="${detail(adjacent(1))}" aria-label="下一个作品" title="${esc(adjacent(1).title)}">${ic("arrow-right")}</a>`:"";
  }
  function study(c) {
    const first=view==="";view="study";document.title=c.title+" · Motion Atlas";
    const link=sceneLinks[c.id], stage="motion/studies/"+c.group+"/index.html?v=20261212b#"+c.id;
    const monitor=window.phonePreview('<div class="live"><iframe src="'+stage+'" title="'+esc(c.title)+'交互预览"></iframe><video hidden controls muted playsinline preload="none" poster="'+poster(c)+'"></video></div>');
    const next=items.filter(x=>x!==c).sort((a,b)=>Number(category(b)===category(c))-Number(category(a)===category(c))).slice(0,3);
    main.innerHTML=`
      <nav class="backline" aria-label="作品路径">
        <a class="minor" href="#works">${ic("back")} 返回作品列表</a>
        <div class="pager" data-current="${c.id}">${paging(c)}</div>
      </nav>${savedNote}
      <article class="detail-layout">
        <header class="detail-head">
          <p class="collection-name">${ic(category(c))} ${esc(groupNames[category(c)])}</p>
          <h1 tabindex="-1">${esc(c.title)}</h1><p class="ename" lang="en">${esc(c.en)}</p>
          <div class="actions"><button class="pill solid" id="show-code">${ic("code")} Compose 源码</button>${saveButton(c)}<a class="source" href="${esc(window.phoneDemoUrl(stage))}" target="_blank" rel="noopener">独立体验 ${ic("up")}</a></div>
        </header>
        <div class="display" data-device-host>
          <div class="media-controls">
            <div class="modes" role="group" aria-label="预览模式"><button id="hands" aria-pressed="true">亲手试</button><button id="slow" aria-pressed="false">0.5× 慢放</button></div>
            ${window.phoneOrientationControl()}
            <button id="replay" aria-label="重演动作" title="重演动作">${ic("replay")}<span>重演动作</span></button>
          </div>
          <p class="steps">${esc(c.instruction)}</p>
          <div class="device-plinth study-device" data-group="${esc(category(c))}">${monitor}</div>
        </div>
        <section class="design-notes" aria-label="动效设计说明">
          <dl class="spec">
            ${[["观察原作",c.observation],["运动节奏",c.motion],["Android 实现",c.adaptation]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join("")}
          </dl>
          <div class="source-credit"><span>查看原作</span><a href="${esc(c.sourceUrl)}" rel="noopener" target="_blank">${esc(c.sourceTitle)} ${ic("up")}</a><p>${esc(c.author)}</p></div>
          ${link?'<a class="scene-related" href="'+link[1]+'">相关场景 · '+link[0]+' ↗</a>':''}
        </section>
      </article>
      <section class="next-studies"><div class="work-heading"><h2>继续看</h2><a class="gallery-components" href="#works">返回作品列表 ${ic("up")}</a></div><div class="grid">${next.map(card).join("")}</div></section>
      <dialog closedby="any" id="code" class="sheet" aria-labelledby="code-title">
        <div class="sheet-head"><h2 id="code-title"></h2><button class="minor-button" data-close>关闭</button></div>
        <pre tabindex="0" aria-label="Kotlin 源文件"><code></code></pre>
        <footer><a class="minor" data-source target="_blank" rel="noopener">GitHub 原文件 ↗</a><button class="pill solid" aria-live="polite" data-copy>复制文件</button></footer>
      </dialog>`;
    let frame=main.querySelector("iframe"), replayWork=null;
    const video=main.querySelector(".live video");
    video.onplay=stop;
    function cancelReplay() {
      if(!replayWork)return;
      replayWork=null;
      // A demo can open a native dialog while it replays. Unmounting it cancels pending frame jobs.
      const fresh=frame.cloneNode(false);
      frame.replaceWith(fresh);
      frame=fresh;
    }
    const slow=document.getElementById("slow"),hands=document.getElementById("hands");
    const rotation=main.querySelector(".device-rotate");
    rotation.addEventListener("click",cancelReplay);
    function mode(isSlow) {
      if(isSlow)cancelReplay();
      rotation.hidden=isSlow;
      main.querySelector(".study-device").classList.toggle("recording",isSlow);
      main.querySelector(".steps").textContent=isSlow?"可暂停或拖动进度条，逐段观察动作。":c.instruction;
      frame.hidden=isSlow;video.hidden=!isSlow;
      slow.setAttribute("aria-pressed",String(isSlow));hands.setAttribute("aria-pressed",String(!isSlow));
      if(isSlow){if(!video.src)video.src=clip(c);video.playbackRate=.5;video.play().catch(()=>{});}
      else video.pause();
    }
    slow.onclick=()=>mode(true);hands.onclick=()=>mode(false);
    document.getElementById("replay").onclick=()=>{
      if(!video.hidden){video.currentTime=0;video.play().catch(()=>{});}
      else if(typeof frame.contentWindow?.demoPlay==="function"){
        const job=Promise.resolve(frame.contentWindow.demoPlay());
        replayWork=job;
        const finished=()=>{if(replayWork===job)replayWork=null;};
        job.then(finished,finished);
      }
    };
    document.getElementById("show-code").onclick=()=>{cancelReplay();showCode(c);};
    bindCards();window.scrollTo({top:0,behavior:"instant"});
    if(!first)main.querySelector("h1").focus({preventScroll:true});
  }
  function route(){
    // History entries with different filter queries may fire only popstate, or both events.
    if(location.href===renderedURL)return;
    renderedURL=location.href;
    const hash=location.hash.slice(1);if(hash==="content"&&view)return;
    if(/^(?:home|journey|skill|scene)(?:\/|$)/.test(hash)){location.replace("handbook.html#"+hash);return}
    stop();observer?.disconnect();unmount?.();unmount=null;
    readFilters();
    const c=byId.get(hash.split("/")[1]);
    if(hash.startsWith("motion/")&&c)study(c);else gallery(view==="study")
  }
  window.addEventListener("hashchange",route);
  window.addEventListener("popstate",route);
  addEventListener("keydown",e=>{
    if(view!=="study"||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented||e.isComposing||
       document.querySelector("dialog[open]")||e.target.closest("input,select,textarea,video,[contenteditable]"))return;
    const which=e.key==="ArrowLeft"?"first":e.key==="ArrowRight"?"last":null;
    if(which)main.querySelector(".pager a:"+which+"-child")?.click();
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
  reduced.addEventListener("change",e=>{previews=!e.matches;if(!previews)stop();buttonState()});
  route()
})();
