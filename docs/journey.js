(() => {
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const library = "skills/android-app-design/assets/cinema/";
  const snippets = {
    discover:["Discovery.kt","items(results, key"],search:["Discovery.kt","val results = films.filter"],
    details:["TitleDetails.kt","fun TitleDetails"],episodes:["TitleDetails.kt","items(film.episodes"],
    watch:["CinemaPlaybackHud.kt","fun togglePlay"],gesture:["CinemaPlaybackHud.kt","fun seekTo"],
    settings:["Tracks.kt","fun selectTrack"],loading:["Recovery.kt","fun retryHere"],
    next:["Playback.kt","if (state == Player.STATE_ENDED && canAdvance && autoNext"],resume:["JourneyNavigator.kt","fun leavePlayer"]
  };
  const chevron='<svg aria-hidden="true" class="ic" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>';
  const codeLink=id=>'<button type="button" class="journey-code" data-journey-code="'+esc(id)+'">查看 Kotlin 示例 '+chevron+'</button>';
  const facts = s => '<dl class="journey-facts">'+[["用户操作",s.action],["动效搭配",s.motion],["Android 落地",s.android],["验收",s.verify]].map(([name,value])=>'<div><dt>'+name+'</dt><dd>'+esc(value)+'</dd></div>').join("")+'</dl>';
  let onStage = null;
  window.addEventListener("message", e => {
    const frame=document.getElementById("journey-frame");
    if(frame && e.origin===location.origin && e.source===frame.contentWindow && e.data?.type==="cinema-journey")onStage?.(e.data.step);
  });
  window.showCinemaJourney = (page, journey, openCode) => {
    const byId=new Map(journey.steps.map((s,i)=>[s.id,{...s,index:i}]));
    const refs=new Map();
    for(const s of journey.sources){if(!refs.has(s.app))refs.set(s.app,[]);refs.get(s.app).push(s);}
    const steps=journey.steps.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.title)+'</option>').join("");
    const rules=journey.steps.map((s,i)=>'<details data-journey-row="'+esc(s.id)+'"><summary><span>'+String(i+1).padStart(2,"0")+'</span><strong>'+esc(s.title)+'</strong><i aria-hidden="true"></i></summary>'+facts(s)+codeLink(s.id)+'</details>').join("");
    const sources=[...refs].map(([app,list])=>'<details><summary><strong>'+esc(app)+'</strong><span>'+list.length+' 项观察</span><i aria-hidden="true"></i></summary>'+list.map(s=>'<article><a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.label)+' ↗</a><p>'+esc(s.observation)+'</p></article>').join("")+'</details>').join("");
    page.innerHTML='<nav class="crumb" aria-label="面包屑"><a href="#home">场景手册</a>'+chevron+'<span aria-current="page">影视全流程</span></nav><header class="journey-title"><div><h1>'+esc(journey.title)+'</h1><p>'+esc(journey.summary)+'</p></div><a href="preview.html?demo=cinema#discover" class="text guide-link">独立打开影院 ↗</a></header>'+
      '<div class="journey-workspace"><aside id="journey-live" aria-label="影院操作指引"><div class="journey-indicator"><strong>阶段指引</strong><span id="journey-count"></span></div><label class="journey-picker">讲解进度<select id="journey-step"><option value="follow">跟随手机操作</option>'+steps+'</select></label><div class="journey-current"><h2 id="journey-current" aria-live="polite"></h2><p id="journey-action"></p></div><div class="case-actions"><button class="btn" id="journey-try" type="button">操作手机 '+chevron+'</button><button class="btn outline" id="journey-code" type="button">查看 Kotlin 示例</button></div><details class="journey-extra"><summary>动效与验收</summary><p id="journey-motion"></p><p id="journey-verify"></p></details></aside>'+
      '<section class="journey-app" aria-label="可操作的帧间影院" data-device-host><div class="journey-toolbar"><strong>帧间影院</strong>'+window.phoneOrientationControl()+'</div><div class="journey-stage device-plinth">'+window.phonePreview('<iframe id="journey-frame" src="scenes/cinema/?journey=1#discover" allow="fullscreen; picture-in-picture" allowfullscreen title="从发现到续播的帧间影院"></iframe>')+'</div></section></div>'+
      '<section class="journey-notes"><div class="section-head"><h2>逐段查看设计规则</h2><span class="meta">'+journey.steps.length+' 个阶段</span></div><div class="journey-rows">'+rules+'</div></section>'+
      '<section class="journey-sources"><div class="section-head"><h2>影视产品参考</h2><span class="meta">'+refs.size+' 个产品</span></div><div class="journey-source-list">'+sources+'</div></section><nav class="journey-end" aria-label="后续阅读"><a class="btn" href="#skill">获取设计 Skill '+chevron+'</a><a class="text" href="#scene/cinema/browse">全部影视案例 '+chevron+'</a></nav>';
    const picker=page.querySelector("#journey-step"),frame=page.querySelector("#journey-frame");
    let live=journey.steps[0].id,shown="";
    function update(){
      const id=picker.value==="follow"?live:picker.value;
      if(shown===id)return;
      shown=id;
      const s=byId.get(id);
      for(const [selector,value] of Object.entries({"#journey-count":String(s.index+1).padStart(2,"0")+" / "+String(byId.size).padStart(2,"0"),"#journey-current":s.title,"#journey-action":s.action,"#journey-motion":s.motion,"#journey-verify":s.verify})){
        page.querySelector(selector).textContent=value;
      }
      page.querySelector("#journey-code").dataset.journeyCode=id;
      page.querySelectorAll("[data-journey-row]").forEach(row=>row.classList.toggle("in-progress",row.dataset.journeyRow===id));
    }
    picker.onchange=update;
    onStage=id=>{if(byId.has(id)){live=id;update();}};
    page.querySelector("#journey-try").onclick=()=>{frame.scrollIntoView({block:"start"});frame.focus({preventScroll:true});};
    const workspace=page.querySelector(".journey-workspace"),notes=page.querySelector(".journey-notes");
    const handleCode=e=>{const button=e.target.closest("[data-journey-code]");if(!button)return;const [name,anchor]=snippets[button.dataset.journeyCode];openCode({code:library+name,anchor});};
    workspace.addEventListener("click",handleCode);notes.addEventListener("click",handleCode);
    update();
  };
})();
