(() => {
  const script=document.currentScript;
  const outer=new URL("preview.html",script.src);
  outer.search=location.search;outer.searchParams.set("demo",script.dataset.demo);outer.hash=location.hash;
  if(window.parent===window) {
    location.replace(outer.href);
    return;
  }
  // Only our own handset intercepts documentation links and system presentation.
  try { if(!window.frameElement?.closest(".device-shell"))return; } catch { return; }
  document.documentElement.dataset.inDevice="";
  const announce=()=>parent.postMessage({type:"atlas-device-location"},location.origin);
  addEventListener("pageshow",announce);addEventListener("hashchange",announce);
  document.addEventListener("cinema-route",announce);
  document.addEventListener("click",event=>{
    const link=event.target.closest('a[href]');
    if(!link || link.target || link.hasAttribute("download"))return;
    const url=new URL(link.href,location.href), base=new URL("./",script.src);
    if(url.origin!==base.origin || (url.pathname.startsWith(base.pathname) &&
      !/^(scenes|motion\/studies)\//.test(url.pathname.slice(base.pathname.length))))link.target="_top";
  },true);
})();