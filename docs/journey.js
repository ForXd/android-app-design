(() => {
  "use strict";
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const library = "skills/android-app-design/assets/cinema/";
  const snippets = {
    discover:["Discovery.kt","items(results, key"],search:["Discovery.kt","val results = films.filter"],
    details:["TitleDetails.kt","fun TitleDetails"],episodes:["TitleDetails.kt","items(film.episodes"],
    watch:["CinemaPlaybackHud.kt","fun togglePlay"],gesture:["CinemaPlaybackHud.kt","fun seekTo"],
    settings:["Tracks.kt","fun selectTrack"],loading:["Recovery.kt","fun retryHere"],
    next:["Playback.kt","if (state == Player.STATE_ENDED && canAdvance && autoNext"],resume:["JourneyNavigator.kt","fun leavePlayer"]
  };
  const icon=name=>`<svg aria-hidden="true" class="ic"><use href="icons/sprite.svg#${name}"/></svg>`;
  const pad=n=>String(n).padStart(2,"0");
  function lesson(s,index){
    const sections=[["用户操作",s.action],["动效设计",s.motion],["Android 实现",s.android],["验收方法",s.verify]];
    return `<details data-journey-row="${esc(s.id)}">
      <summary><span>${pad(index+1)}</span><strong>${esc(s.title)}</strong>${icon("chevron-down")}</summary>
      <dl class="journey-facts">${sections.map(([name,value])=>`<div><dt>${name}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
      <div class="row">
        <button type="button" class="journey-code" data-journey-code="${esc(s.id)}">查看 Kotlin 示例 ${icon("chevron-right")}</button>
        <button type="button" class="journey-pin" data-pin="${esc(s.id)}">固定本段讲解</button>
      </div>
    </details>`;
  }
  const reference=([app,list])=>`<details>
    <summary><strong>${esc(app)}</strong><span>${list.length} 项参考</span>${icon("chevron-down")}</summary>
    ${list.map(s=>`<article><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ${icon("arrow-up-right")}</a><p>${esc(s.observation)}</p></article>`).join("")}
  </details>`;
  let onStage = null;
  window.addEventListener("message", e => {
    const frame=document.getElementById("journey-frame");
    if(frame && e.origin===location.origin && e.source===frame.contentWindow && e.data?.type==="cinema-journey")onStage?.(e.data.step);
  });
  window.showCinemaJourney = (page, journey, openCode) => {
    const byId=new Map(journey.steps.map((s,i)=>[s.id,{...s,index:i}]));
    const refs=new Map();
    for(const s of journey.sources){if(!refs.has(s.app))refs.set(s.app,[]);refs.get(s.app).push(s);}
    const steps=journey.steps.map((s,i)=>`<option value="${esc(s.id)}">${pad(i+1)} · ${esc(s.title)}</option>`).join("");
    const frameHTML='<iframe id="journey-frame" src="scenes/cinema/?journey=1#discover" allow="fullscreen; picture-in-picture" allowfullscreen title="从发现到续播的帧间影院"></iframe>';
    page.innerHTML=`
      <nav class="crumb" aria-label="面包屑"><a href="#home">场景手册</a>${icon("chevron-right")}<span aria-current="page">影视全流程</span></nav>
      <header class="journey-title">
        <div>
          <h1>${esc(journey.title)}</h1>
          <p>找到《潮汐之间》，播放第 2 集「回流」。退出再续播，检查能否回到刚才的画面。</p>
        </div>
        <a href="preview.html?demo=cinema#discover" class="text guide-link">独立打开影院 ${icon("arrow-up-right")}</a>
      </header>
      <div class="journey-workspace">
        <aside id="journey-live" aria-label="影院操作指引">
          <div class="journey-indicator"><strong>阶段讲解</strong><span id="journey-count"></span></div>
          <progress id="journey-progress" aria-label="当前讲解位置" max="${byId.size}"></progress>
          <label class="journey-picker">查看讲解<select id="journey-step"><option value="follow">跟随手机操作</option>${steps}</select></label>
          <div class="journey-fixed" hidden><span>已固定讲解，不影响播放</span><button type="button" id="journey-follow">恢复跟随</button></div>
          <div class="journey-current"><h2 id="journey-current" aria-live="polite"></h2><p id="journey-action"></p></div>
          <div class="case-actions">
            <button class="btn" id="journey-try" type="button">${icon("play")} 操作手机</button>
            <button class="btn outline" id="journey-code" type="button">${icon("code-xml")} 查看 Kotlin 示例</button>
          </div>
          <details class="journey-extra">
            <summary>设计与验收</summary>
            <dl class="journey-facts">
              <div><dt>动效设计</dt><dd id="journey-motion"></dd></div>
              <div><dt>Android 实现</dt><dd id="journey-android"></dd></div>
              <div><dt>验收方法</dt><dd id="journey-verify"></dd></div>
            </dl>
          </details>
        </aside>
        <section class="journey-app" aria-label="可操作的帧间影院" data-device-host>
          <div class="journey-toolbar"><strong>帧间影院</strong>${window.phoneOrientationControl()}</div>
          <div class="journey-stage device-plinth">${window.phonePreview(frameHTML)}</div>
        </section>
      </div>
      <section class="journey-notes">
        <div class="section-head"><h2>逐段查看设计规则</h2><span class="meta">${byId.size} 个阶段</span></div>
        <div class="journey-rows">${journey.steps.map(lesson).join("")}</div>
      </section>
      <section class="journey-sources">
        <div class="section-head"><h2>影视产品参考</h2><span class="meta">${refs.size} 个产品</span></div>
        <div class="journey-source-list">${[...refs].map(reference).join("")}</div>
      </section>
      <nav class="journey-end" aria-label="后续阅读">
        <a class="btn" href="#skill/cinema">获取设计 Skill ${icon("chevron-right")}</a>
        <a class="text" href="#scene/cinema/browse">全部影视案例 ${icon("chevron-right")}</a>
      </nav>`;
    const picker=page.querySelector("#journey-step"),frame=page.querySelector("#journey-frame");
    const workspace=page.querySelector(".journey-workspace"),notes=page.querySelector(".journey-notes");
    let live=journey.steps[0].id,shown="";
    function update(){
      const follow=picker.value==="follow",id=follow?live:picker.value;
      page.querySelector(".journey-fixed").hidden=follow;
      if(shown===id)return;
      shown=id;
      const s=byId.get(id);
      page.querySelector("#journey-progress").value=s.index+1;
      for(const [key,value] of Object.entries({
        count:pad(s.index+1)+" / "+pad(byId.size),current:s.title,action:s.action,motion:s.motion,android:s.android,verify:s.verify
      }))page.querySelector("#journey-"+key).textContent=value;
      page.querySelector("#journey-code").dataset.journeyCode=id;
      for(const row of notes.querySelectorAll("[data-journey-row]")){
        if(row.dataset.journeyRow===id)row.setAttribute("aria-current","step");
        else row.removeAttribute("aria-current");
        row.classList.toggle("in-progress",row.dataset.journeyRow===id);
      }
    }
    picker.onchange=update;
    onStage=id=>{if(byId.has(id)){live=id;update();}};
    page.querySelector("#journey-follow").onclick=()=>{
      picker.value="follow";
      update();
      picker.focus({preventScroll:true});
    };
    page.querySelector("#journey-try").onclick=()=>{
      frame.closest(".device-shell").scrollIntoView({block:"center"});
      frame.focus({preventScroll:true});
    };
    const handleCode=e=>{
      const button=e.target.closest("[data-journey-code]");
      if(!button)return;
      const [name,anchor]=snippets[button.dataset.journeyCode];
      openCode({code:library+name,anchor});
    };
    workspace.addEventListener("click",handleCode);
    notes.addEventListener("click",e=>{
      const button=e.target.closest("[data-pin]");
      if(!button)return handleCode(e);
      picker.value=button.dataset.pin;
      update();
      workspace.scrollIntoView({block:"start"});
      picker.focus({preventScroll:true});
    });
    update();
  };
})();
