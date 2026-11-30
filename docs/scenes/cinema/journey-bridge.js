// Keep the handbook synchronized with the running cinema without navigating the iframe.
(() => {
  if (parent === window || !new URLSearchParams(location.search).has("journey")) return;
  const video = document.getElementById("video");
  let last = "", pendingResume = false, requestedEpisode = false;
  function publish(step) {
    if (!step || step === last || location.origin === "null") return;
    last = step;
    parent.postMessage({type:"cinema-journey",step},location.origin);
  }
  function pageStep(page) {
    if (page === "watch") return pendingResume ? "resume" : requestedEpisode ? "episodes" : "watch";
    return {discover:"discover",details:"details",preferences:"settings",library:"resume",recovery:"loading"}[page];
  }
  document.addEventListener("cinema-route",e=>{
    const {page,previous}=e.detail;
    publish(previous === "watch" && (page === "discover" || page === "details") ? "resume" : pageStep(page));
    pendingResume=false;requestedEpisode=false;
  });
  document.addEventListener("input",e=>{if(e.target.id==="search")publish("search");else if(e.target.id==="seek")publish("gesture")});
  document.addEventListener("click",e=>{
    const el=e.target.closest("button,a");if(!el)return;
    const action=el.dataset.action;
    if(el.id==="shell-menu-trigger")publish("settings");
    if(["category","clear-search","open-search"].includes(action))publish("search");
    if(["episode","browse-episodes","episode-list"].includes(action)){requestedEpisode=true;publish("episodes")}
    if((action==="hero-play" && el.closest(".feature")?.querySelector(".shell-resume")) || ["resume","resume-episode","history-play"].includes(action)){pendingResume=true;publish("resume")}
    if(action==="settings"||el.dataset.pref)publish("settings");
    if(["fullscreen","wide","play"].includes(action))publish("watch");
    if(["forward","rewind"].includes(action))publish("gesture");
    if(["next","cancel-next"].includes(action))publish("next");
  },true);
  document.addEventListener("cinema-gesture",()=>publish("gesture"));
  document.addEventListener("fullscreenchange",()=>{if(document.fullscreenElement)publish("watch")});
  video.addEventListener("playing",()=>{if(["loading","episodes","next",""].includes(last))publish("watch")});
  document.getElementById("sheet").addEventListener("close",()=>{
    if(location.hash==="#watch")publish("watch");
  });
  video.addEventListener("ended",()=>publish("next"));
  // Show buffering guidance only when the player itself displays its delayed loading state.
  const buffer=document.getElementById("buffer");
  if(buffer)new MutationObserver(()=>{if(!buffer.hidden)publish("loading")}).observe(buffer,{attributes:true,attributeFilter:["hidden"]});
  const overlay=document.getElementById("screen-overlay");
  new MutationObserver(()=>{
    const action=document.getElementById("overlay-action").dataset.action;
    if(!overlay.hidden && ["retry","open-recovery"].includes(action))publish("loading");
  }).observe(overlay,{attributes:true,attributeFilter:["hidden"]});
  video.addEventListener("error",()=>publish("loading"));
  publish(pageStep(location.hash.slice(1)||"discover"));
})();
