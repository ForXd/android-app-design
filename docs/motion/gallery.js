(() => {
  "use strict";
  const main=document.getElementById("content"), library=window.motionLibrary;
  if(!library){main.innerHTML="<h1>动效观察室暂时无法加载</h1><a href='android-app-design.zip'>下载离线 Skill</a>";return}
  const groupNames={spatial:"空间转场",tactile:"手势操控",expressive:"状态反馈",product:"产品交互"};
  const category = c => ["drawing","navigation"].includes(c.group) ? "product" : c.group;
  const recipes = {
    cinema: ["影视点播", ["contact-zoom","prism-shutter","peek-window","depth-window"], "选片到详情时沿用同一张海报。章节封面可用棱片切换，把大动作留给清晰的内容边界。"],
    audio: ["音乐播客", ["record-coverflow","crate-order","signal-bloom","notice-fan"], "用封面滑动浏览专辑，拖动队列安排下一首。只有用户触发录音或试听时才出现声纹。"],
    reading: ["阅读资讯", ["ink-trace","peek-window","spine-fold","contact-zoom"], "搜索结果先定位到正文，再描出命中词。跨文查看引用可用临时预览，书脊翻动适合从书架进入。"],
    plan: ["清单与协作", ["drop-insert","crate-order","hold-archive","notice-fan","peek-window"], "新建用拖入空隙，排序用邻项让位。候选落点和最终写入分开，重要归档给用户松手撤回的时间。"],
    creation: ["绘画与编辑", ["quick-circle","glyph-forge","field-dial","signal-bloom"], "用轮廓变化表达当前工具；调整连续量用刻度尺。绘画中的校正应发生在笔停下后，并能撤回。"],
    field: ["户外与通勤", ["harbor-sheet","field-dial","swipe-pass","digit-drift","depth-window"], "地图抽屉保留目的地上下文；观看里程时只更新变化的数位。把方向与距离留给不同的控件。"]
  };
  const order=["prism-shutter","quick-circle","drop-insert","record-coverflow","peek-window","signal-bloom","crate-order","digit-drift","harbor-sheet","ink-trace","contact-zoom","field-dial","glyph-forge","spine-fold","swipe-pass","notice-fan","depth-window","hold-archive"];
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
  let previews=!reduced.matches, filter="all", appType="", query="", playing=null, observer=null, oldScroll=0, view="", current=null, restoreFocus="";
  let announce;
  function stop(){if(playing){playing.pause();playing=null}}
  function start(video,repeat){
    if(!video||!previews||document.hidden)return;
    if(playing!==video){stop();playing=video}
    if(!video.src)video.src=video.dataset.clip;
    video.loop=repeat;video.play().catch(()=>{});
  }
  function card(c) {
    const media = '<video playsinline muted preload="none" tabindex="-1" aria-hidden="true" poster="'+poster(c)+'" data-clip="'+clip(c)+'"></video>';
    return `<article class="card" data-study="${esc(c.id)}">
      <a class="study-link" href="${detail(c)}">
        <div class="card-heading"><h3>${esc(c.title)}</h3><span>${esc(groupNames[category(c)])}</span></div>
        <div class="artwork" data-group="${esc(category(c))}">
          ${window.phonePreview(media,{compact:true})}
          <span class="corner" aria-hidden="true">${ic("play")}</span>
        </div>
      </a>
      <div class="card-caption"><a class="byline" href="${esc(c.sourceUrl)}" rel="noopener" target="_blank" title="${esc(c.sourceTitle)}">原作 · ${esc(c.author)} <span aria-hidden="true">↗</span></a></div>
    </article>`;
  }
  function bindCards() {
    observer?.disconnect();
    const cards = [...main.querySelectorAll(".card")];
    for (const node of cards) {
      const video=node.querySelector("video"),link=node.querySelector(".study-link");
      const play=()=>start(video,true);
      const pause=()=>{if(playing===video)stop()};
      link.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")play()});
      link.addEventListener("pointerleave",pause);
      link.onfocus=play;link.onblur=pause;
      link.onclick=()=>{if(view==="gallery"){oldScroll=scrollY;restoreFocus=node.dataset.study}};
    }
    if ("IntersectionObserver" in window) {
      observer=new IntersectionObserver(entries=>{
        for(const e of entries)if(!e.isIntersecting&&e.target===playing)stop();
      });
      cards.forEach(node=>observer.observe(node.querySelector("video")));
    }
  }
  function buttonState() {
    const button=document.getElementById("motion-toggle");
    if(!button)return;
    button.setAttribute("aria-pressed",String(previews));
    button.innerHTML=ic(previews?"pause":"play")+"<span>动态预览</span>";
    button.title=previews?"关闭列表动态预览":"开启列表动态预览";
  }
  function drawGrid() {
    stop();
    const recipe=recipes[appType], needle=query.trim().toLocaleLowerCase();
    const filtered=items.filter(c=>
      (!recipe||recipe[1].includes(c.id))&&(filter==="all"||category(c)===filter)&&
      (!needle||[c.title,c.en,c.sourceTitle,c.author,c.instruction,c.adaptation,groupNames[category(c)]].join(" ").toLocaleLowerCase().includes(needle))
    );
    if(recipe)filtered.sort((a,b)=>recipe[1].indexOf(a.id)-recipe[1].indexOf(b.id));
    const tip=document.getElementById("recipe-tip");
    tip.hidden=!recipe;
    if(recipe)tip.textContent=recipe[0]+" · "+recipe[2];
    const grid=document.getElementById("cards");
    grid.innerHTML=filtered.length?filtered.map(card).join(""):'<div class="empty"><h3>没有匹配的作品</h3><p>试试其他关键词，或清除当前筛选。</p><button type="button" data-reset>清除筛选</button></div>';
    document.getElementById("matches").textContent=filtered.length+" 个作品";
    clearTimeout(announce);
    announce=setTimeout(()=>{const region=document.getElementById("filter-announcement");if(region)region.textContent="找到 "+filtered.length+" 个作品";},260);
    const componentSearch=document.getElementById("component-search");
    componentSearch.hidden=!needle;
    componentSearch.href="components/?q="+encodeURIComponent(query.trim());
    componentSearch.textContent="在组件图鉴中查找「"+query.trim()+"」 ↗";
    document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===filter)));
    const reset=document.getElementById("clear-filter");
    reset.hidden=!filtered.length||(!needle&&!recipe&&filter==="all");
    const resetAll=()=>{
      filter="all";appType="";query="";
      document.getElementById("app-type").value="";
      document.getElementById("study-search").value="";
      drawGrid();document.getElementById("study-search").focus({preventScroll:true});
    };
    reset.onclick=resetAll;
    grid.querySelector("[data-reset]")?.addEventListener("click",resetAll);
    bindCards();
  }
  function focusWorks() {
    const heading=document.getElementById("works");
    if(!heading)return;
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:"start",behavior:"instant"});
  }
  function gallery(returning) {
    view="gallery";current=null;document.title="动效观察室 · Motion Atlas";
    main.replaceChildren(document.getElementById("cinema-feature").content.cloneNode(true));
    main.querySelector(".feature-phone-slot").innerHTML=window.phonePreview('<img class="feature-phone-screen" alt="" width="360" height="640" src="scenes/cinema/media/phone-home.webp">',{compact:true});
    main.insertAdjacentHTML("beforeend",`
      <section class="work-browser" aria-labelledby="works">
        <div class="work-heading">
          <div><h2 id="works" tabindex="-1">动效作品</h2><span id="matches"></span></div>
          <a href="components/" class="gallery-components">去组件图鉴 <span aria-hidden="true">↗</span></a>
        </div>
        <div class="filterbar">
          <div class="filters" role="group" aria-label="按动作分类">${Object.entries({all:"全部",...groupNames}).map(([k,v])=>'<button type="button" data-filter="'+k+'">'+v+'</button>').join("")}</div>
          <div class="filter-actions">
            <label class="find" for="study-search">${ic("search")}<span class="sr">搜索作品或作者</span><input id="study-search" type="search" placeholder="搜索作品或作者" autocomplete="off"></label>
            <select id="app-type" aria-label="按 App 类型查看推荐搭配"><option value="">适用 App</option>${Object.entries(recipes).map(([key,value])=>'<option value="'+key+'">'+value[0]+'</option>').join("")}</select>
            <button type="button" id="motion-toggle" class="motion-toggle" aria-label="列表动态预览"></button>
          </div>
        </div>
        <div class="filter-summary"><p id="recipe-tip" class="recipe-tip" hidden></p><a id="component-search" hidden></a><button type="button" id="clear-filter" hidden>清除筛选</button></div>
        <span class="sr" role="status" id="filter-announcement"></span><div id="cards" class="grid"></div>
      </section>`);
    main.append(document.getElementById("component-door").content.cloneNode(true));
    main.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;drawGrid()});
    const picker=document.getElementById("app-type");picker.value=appType;picker.onchange=()=>{appType=picker.value;drawGrid()};
    const input=document.getElementById("study-search");input.value=query;input.oninput=()=>{query=input.value;drawGrid()};
    document.getElementById("motion-toggle").onclick=()=>{
      previews=!previews;buttonState();
      if(!previews){stop();return;}
      const first=main.querySelector(".card video");
      if(first && first.getBoundingClientRect().top<innerHeight)start(first,false);
    };
    buttonState();drawGrid();
    if(returning&&restoreFocus)requestAnimationFrame(()=>{
      window.scrollTo({top:oldScroll,behavior:"instant"});
      main.querySelector('[data-study="'+restoreFocus+'"] .study-link')?.focus({preventScroll:true});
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
  const touchNotes={
    'record-coverflow':'快速甩动按末段速度预测相邻唱片。取消拖动时回到起始唱片；在吸附途中再次拖动，可以从当前位置接手。',
    'harbor-sheet':'吸附途中再按住把手，会接住当前屏幕上的位置；取消手势则回到原来的停靠点。',
    'swipe-pass':'回弹途中可以再次拖住车票。新手势从票面当前偏移开始，松手后按距离和速度判断是否离场。',
    'ink-trace':'在描线或擦除中途反向，笔迹从当前长度返回；时长随剩余距离缩短。',
    'signal-bloom':'连续触发时沿用上一帧的振幅和相位，新脉冲会从正在显示的曲线接入。'
  };
  function study(c) {
    const first=view==="";view="study";current=c.id;document.title=c.title+" · Motion Atlas";
    const link=sceneLinks[c.id], stage="motion/studies/"+c.group+"/index.html#"+c.id;
    const monitor=window.phonePreview('<div class="live"><iframe src="'+stage+'" title="'+esc(c.title)+'交互预览"></iframe><video hidden controls muted playsinline preload="none" poster="'+poster(c)+'"></video></div>');
    const next=items.filter(x=>x!==c).sort((a,b)=>Number(category(b)===category(c))-Number(category(a)===category(c))).slice(0,3);
    main.innerHTML=`
      <nav class="backline" aria-label="作品路径"><a class="minor" href="#works">${ic("back")} 全部作品</a><a class="minor" href="${esc(window.phoneDemoUrl(stage))}" target="_blank" rel="noopener">独立体验 ${ic("up")}</a></nav>
      <article class="detail-layout">
        <header class="detail-head">
          <p class="collection-name">${esc(groupNames[category(c)])}</p>
          <h1 tabindex="-1">${esc(c.title)}</h1><p class="ename" lang="en">${esc(c.en)}</p>
          <div class="actions"><button class="pill solid" id="show-code">${ic("code")} Compose 源码</button><a class="source" href="${esc(c.sourceUrl)}" rel="noopener" target="_blank">观看原作 ${ic("up")}</a></div>
        </header>
        <div class="display">
          <div class="media-controls">
            <div class="modes" role="group" aria-label="预览模式"><button id="hands" aria-pressed="true">亲手试</button><button id="slow" aria-pressed="false">0.5× 慢放</button></div>
            <button id="replay">${ic("replay")} 重演动作</button>
          </div>
          <p class="steps">${esc(c.instruction)}</p>
          <div class="device-plinth study-device" data-group="${esc(category(c))}">${monitor}</div>
        </div>
        <section class="design-notes" aria-label="动效设计说明">
          <dl class="spec">
            ${[["观察原作",c.observation],["改编到 Android",c.adaptation],["运动节奏",c.motion+(touchNotes[c.id]?" "+touchNotes[c.id]:"")]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join("")}
          </dl>
          <div class="source-credit"><span>参考作品</span><a href="${esc(c.sourceUrl)}" rel="noopener" target="_blank">${esc(c.sourceTitle)} ${ic("up")}</a><p>${esc(c.author)}</p></div>
          ${link?'<a class="scene-related" href="'+link[1]+'">在实际场景中体验 · '+link[0]+' ↗</a>':''}
        </section>
      </article>
      <section class="next-studies"><div class="work-heading"><h2>继续看</h2><a class="gallery-components" href="#works">全部作品 ↗</a></div><div class="grid">${next.map(card).join("")}</div></section>
      <dialog id="code" class="sheet" aria-labelledby="code-title">
        <div class="sheet-head"><h2 id="code-title"></h2><button class="minor-button" data-close>关闭</button></div>
        <pre tabindex="0" aria-label="Kotlin 源文件"><code></code></pre>
        <footer><a class="minor" data-source target="_blank" rel="noopener">GitHub 原文件 ↗</a><button class="pill solid" data-copy>复制文件</button></footer>
      </dialog>`;
    let frame=main.querySelector("iframe"), replayWork=null;
    const video=main.querySelector(".live video");
    function cancelReplay() {
      if(!replayWork)return;
      replayWork=null;
      // A demo can open a native dialog while it replays. Unmounting it cancels pending frame jobs.
      const fresh=frame.cloneNode(false);
      frame.replaceWith(fresh);
      frame=fresh;
    }
    const slow=document.getElementById("slow"),hands=document.getElementById("hands");
    function mode(isSlow) {
      if(isSlow)cancelReplay();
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
  function route(){const hash=location.hash.slice(1);if(hash==="content"&&view)return;
    if(hash==="works"&&view==="gallery"){focusWorks();return;}
    if(/^(?:home|journey|skill|scene)(?:\/|$)/.test(hash)){location.replace("handbook.html#"+hash);return}
    stop();observer?.disconnect();const c=byId.get(hash.split("/")[1]);
    if(hash.startsWith("motion/")&&c)study(c);else gallery(view==="study")
  }
  window.addEventListener("hashchange",route);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
  reduced.addEventListener("change",e=>{previews=!e.matches;if(!previews)stop();buttonState()});
  route()
})();
