(() => {
  const safe = value => String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const library = "skills/android-app-design/assets/cinema/";
  const codeFor = {
    discover:"Discovery.kt",search:"Discovery.kt",details:"TitleDetails.kt",
    episodes:"TitleDetails.kt",watch:"CinemaPlaybackHud.kt",gesture:"CinemaPlaybackHud.kt",
    settings:"Tracks.kt",loading:"Recovery.kt",next:"Playback.kt",resume:"JourneyNavigator.kt"
  };
  const codeLink = (step) => '<button type="button" class="journey-code" data-journey-code="'+safe(step.id)+'">查看 Android 示例 ↗</button>';
  const facts = (s) => '<dl class="journey-facts"><div><dt>用户操作</dt><dd>'+safe(s.action)+'</dd></div><div><dt>动效搭配</dt><dd>'+safe(s.motion)+'</dd></div><div><dt>Android 落地</dt><dd>'+safe(s.android)+'</dd></div><div><dt>验证</dt><dd>'+safe(s.verify)+'</dd></div></dl>';
  let page, data, openCode, active;
  function renderLive(id) {
    const aside=page?.querySelector("#journey-live");
    const index=data?.steps.findIndex(s=>s.id===id)??-1;
    if(!aside || index<0 || (active===id&&aside.childElementCount))return;
    active=id;const s=data.steps[index];
    aside.innerHTML='<div class="journey-indicator"><span>随操作讲解</span><span>'+String(index+1).padStart(2,"0")+' / '+String(data.steps.length).padStart(2,"0")+'</span></div><h2>'+safe(s.title)+'</h2><p>'+safe(s.motion)+'</p><details><summary>操作与验收</summary><p>'+safe(s.action)+'</p><p>'+safe(s.verify)+'</p></details>'+codeLink(s);
    const indexList=page.querySelectorAll("[data-journey-row]");indexList.forEach(row=>row.classList.toggle("in-progress",row.dataset.journeyRow===id));
  }
  window.addEventListener("message",event=>{
    const frame=document.querySelector("#journey-frame");
    if(!frame || event.origin!==location.origin || event.source!==frame.contentWindow || event.data?.type!=="cinema-journey")return;
    renderLive(event.data.step);
  });
  window.showCinemaJourney = function(container, journey, showCode) {
    data=journey;page=container;openCode=showCode;active=null;
    page.innerHTML='<div class="crumb"><a href="#home">场景手册</a> / 影视全流程</div><section class="journey-title"><div><h1>'+safe(data.title)+'</h1><p>'+safe(data.summary)+'</p></div><a href="scenes/cinema/#discover" class="btn">独立打开影院 ↗</a></section>'+
      '<div class="journey-workspace"><div class="journey-app" data-size="wide"><div class="journey-toolbar"><strong>帧间影院</strong><div role="group" aria-label="预览宽度"><button type="button" data-width="mobile" aria-pressed="false">手机</button><button type="button" data-width="wide" aria-pressed="true">宽屏</button></div></div><div class="journey-stage"><iframe id="journey-frame" src="scenes/cinema/?journey=1#discover" allow="fullscreen; picture-in-picture" allowfullscreen title="可从发现操作至续播的帧间影院"></iframe></div></div><aside id="journey-live" aria-label="随影院当前操作变化的搭配说明"></aside></div>'+
      '<section class="journey-notes"><h2>整套搭配规则</h2><p>展开任一步，查看它如何与前后页面接续。</p><div class="journey-rows">'+journey.steps.map((s,i)=>'<details data-journey-row="'+safe(s.id)+'"><summary><span>'+String(i+1).padStart(2,"0")+'</span><strong>'+safe(s.title)+'</strong><i aria-hidden="true">＋</i></summary>'+facts(s)+codeLink(s)+'</details>').join("")+'</div></section>'+
      '<section class="journey-sources"><h2>参考了哪些影视 App</h2><div>'+journey.sources.map(s=>'<article><h3>'+safe(s.app)+'</h3><p>'+safe(s.observation)+'</p><a href="'+safe(s.url)+'" target="_blank" rel="noopener">'+safe(s.label)+' ↗</a></article>').join("")+'</div></section><div class="journey-end"><a class="btn" href="#skill">给 agent 安装这套设计规则</a><a class="text" href="#scene/cinema/browse">查看全部影视案例</a></div>';
    page.querySelectorAll("[data-width]").forEach(b=>b.onclick=()=>{const app=page.querySelector(".journey-app");app.dataset.size=b.dataset.width;app.querySelectorAll("[data-width]").forEach(el=>el.setAttribute("aria-pressed",String(el===b)))});
    renderLive("discover");
  };
  document.addEventListener("click",event=>{
    const button=event.target.closest("[data-journey-code]");
    if(!button || !document.getElementById("journey-frame"))return;
    openCode({code:library+codeFor[button.dataset.journeyCode]});
  });
})();
