(() => {
  const shell = document.querySelector("[data-site-header]");
  if (!shell) return;
  const root = new URL("./", document.currentScript.src);
  const url = path => new URL(path, root).href;
  const sections = [
    ["gallery", "动效观察室", "index.html"],
    ["components", "组件图鉴", "components/"],
    ["journey", "影视全流程", "handbook.html#journey"],
    ["home", "场景手册", "handbook.html#home"],
    ["skill", "设计 Skill", "handbook.html#skill"]
  ];
  shell.innerHTML = '<div class="site-line"><a class="site-name" href="'+url("index.html")+'"><img src="'+url("mark.svg")+'" width="28" height="28" alt="">Motion Atlas</a><nav aria-label="主导航">'+
    sections.map(([id,title,path])=>'<a data-section="'+id+'" href="'+url(path)+'">'+title+'</a>').join("")+
    '</nav><a class="site-repo" href="https://github.com/ForXd/android-app-design">GitHub ↗</a></div>';
  function select() {
    const route = location.hash.slice(1).split("/")[0];
    const section = shell.dataset.siteHeader === "handbook" ?
      (["skill","journey"].includes(route) ? route : "home") :
      shell.dataset.siteHeader === "components" ? "components" : "gallery";
    shell.querySelectorAll("[data-section]").forEach(a=>{
      if(a.dataset.section === section) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
  }
  select(); addEventListener("hashchange",select);
  const skip = document.querySelector('a.skip[href="#main"]');
  if (skip) skip.addEventListener("click",e=>{
    e.preventDefault();
    const main = document.getElementById("main");
    main.focus({preventScroll:true});
    main.scrollIntoView({block:"start"});
  });
  const footer = document.querySelector("[data-site-footer]");
  if (footer) footer.innerHTML = '<a class="signature" href="'+url("index.html")+'">Motion Atlas</a><nav aria-label="更多资源">'+
    '<a href="'+url("interactions/foundations.html#library")+'">基础动效</a><a href="'+url("interactions/foundations.html#recipes")+'">App 类型搭配</a><a href="'+url("handbook.html#skill")+'">获取 Skill ↗</a></nav>';
})();
