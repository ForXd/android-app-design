(() => {
  "use strict";
  const base = new URL("./", document.currentScript.src);
  const routes = {
    cinema: "scenes/cinema/", services: "scenes/cinema/services/",
    audio: "scenes/audio/", reader: "scenes/reader/"
  };
  for (const group of ["field","spatial","tactile","expressive","navigation","product","drawing"]) {
    routes["motion-"+group] = "motion/studies/"+group+"/";
  }
  const radio = '<svg viewBox="0 0 43 13" aria-hidden="true"><path fill="currentColor" d="M1 11h2V9H1zm4 0h2V7H5zm4 0h2V4H9zm4 0h2V1h-2zM18 4q6-5 12 0l-6 7z"/><rect x="32" y="3" width="9" height="7" rx="1.3" fill="none" stroke="currentColor"/><path fill="currentColor" d="M33.5 4.5H39v4h-5.5zM42 5h1v3h-1z"/></svg>';
  window.phonePreview = (content, {compact=false}={}) => '<div class="device-shell'+(compact?' device-compact':'')+'" data-orientation="portrait"><div class="device-glass"><div class="device-status" aria-hidden="true"><span>9:41</span><i></i>'+radio+'</div><div class="device-screen"><div class="device-surface">'+content+'</div></div><div class="device-gesture" aria-hidden="true"><i></i></div></div></div>';
  window.phoneOrientationControl = () => '<button type="button" class="device-rotate" aria-pressed="false"><span class="device-outline" aria-hidden="true"></span><span>横屏预览</span></button>';
  function orient(shell, position) {
    shell.dataset.orientation=position;
    const control=shell.closest("[data-device-host]")?.querySelector(".device-rotate");
    if(control) {
      const landscape=position==="landscape";
      control.setAttribute("aria-pressed",String(landscape));
      control.lastElementChild.textContent=landscape?"返回竖屏":"横屏预览";
    }
  }
  document.addEventListener("click",event=>{
    const toggle=event.target.closest(".device-rotate");
    if (!toggle) return;
    const shell=toggle.closest("[data-device-host]")?.querySelector(".device-shell");
    if (shell) orient(shell,shell.dataset.orientation==="landscape"?"portrait":"landscape");
  });
  function routeId(url) {
    return Object.keys(routes).find(id=>url.origin===base.origin &&
      url.pathname.replace(/index\.html$/,"")===new URL(routes[id],base).pathname);
  }
  window.phoneDemoUrl = href => {
    const target = new URL(href,location.href), id=routeId(target);
    if(!id) return target.href;
    const outer=new URL("preview.html",base);
    outer.search=target.search;outer.searchParams.set("demo",id);outer.hash=target.hash;
    return outer.href;
  };
  if(document.getElementById("standalone-device")) {
    const outer=new URL(location.href), id=outer.searchParams.get("demo");
    const target=new URL(routes[Object.hasOwn(routes,id)?id:"cinema"],base);
    outer.searchParams.delete("demo");
    target.search=outer.search;target.hash=outer.hash;
    const back=document.getElementById("standalone-return");
    const example=target.searchParams.get("example");
    let path="handbook.html#journey", label="影视全流程";
    if (id?.startsWith("motion-") && Object.hasOwn(routes,id)) {
      path=/^#[a-z0-9-]+$/.test(target.hash)?"index.html#motion/"+target.hash.slice(1):"index.html#works";
      label="动效观察室";
    } else if (id==="cinema" && example && /^[a-z0-9-]+$/.test(example)) {
      path="handbook.html#scene/cinema/"+example;label="影视案例";
    } else if (["services","audio","reader"].includes(id)) {
      path="handbook.html#scene/"+(id==="services"?"cinema":id);label="场景手册";
    }
    back.href=new URL(path,base).href;back.lastElementChild.textContent="返回"+label;
    document.getElementById("standalone-controls").innerHTML=window.phoneOrientationControl();
    const holder=document.getElementById("standalone-device");
    holder.innerHTML=window.phonePreview('<iframe title="App 交互预览" allow="picture-in-picture; fullscreen" allowfullscreen></iframe>');
    holder.querySelector("iframe").src=target.href;
  }
  window.addEventListener("message",event=>{
    if(event.origin!==location.origin || !event.data || !["atlas-device-location","atlas-device-immersive"].includes(event.data.type)) return;
    const frame=[...document.querySelectorAll(".device-screen iframe")].find(el=>el.contentWindow===event.source);
    if(!frame)return;
    const shell=frame.closest(".device-shell");
    if(event.data.type==="atlas-device-immersive"){
      if(event.data.active && !shell.hasAttribute("data-before-player")) {
        shell.dataset.beforePlayer=shell.dataset.orientation;orient(shell,"landscape");
      } else if (!event.data.active && shell.hasAttribute("data-before-player")) {
        orient(shell,shell.dataset.beforePlayer);delete shell.dataset.beforePlayer;
      }
    } else if(frame.closest("#standalone-device")){
      const url=new URL(frame.contentWindow.location.href);
      if(!routeId(url))return;
      const href=window.phoneDemoUrl(url);
      if(location.href!==href)history.replaceState(history.state,"",href);
      const title=frame.contentDocument.title || "App 交互预览";
      document.getElementById("standalone-title").textContent=title.split(" · ")[0];
      document.title=title+" · 手机预览";
    }
  });
  // Measure the physical glass, leaving the layout viewport wide enough for a landscape App on a narrow page.
  const size=new ResizeObserver(entries=>{
    for(const {target,contentRect} of entries){
      const shell=target.closest(".device-shell");
      if(!shell || !contentRect.width)continue;
      const minWidth=shell.dataset.orientation==="landscape"?600:320;
      const scale=Math.min(1,contentRect.width/minWidth);
      target.style.setProperty("--device-scale",String(scale));
    }
  });
  function observe(root, add) {
    if(root.nodeType!==1)return;
    const visit=el=>{if(!el.closest(".device-compact")){if(add)size.observe(el);else size.unobserve(el);}};
    if(root.matches(".device-screen"))visit(root);
    root.querySelectorAll(".device-screen").forEach(visit);
  }
  observe(document.documentElement,true);
  new MutationObserver(records=>{for(const r of records){
    r.removedNodes.forEach(node=>observe(node,false));r.addedNodes.forEach(node=>observe(node,true));
  }}).observe(document.body,{childList:true,subtree:true});
})();
