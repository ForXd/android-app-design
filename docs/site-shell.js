(() => {
  "use strict";
  const header = document.querySelector("[data-site-header]");
  if (!header) return;
  const root = new URL("./", document.currentScript.src);
  const url = path => new URL(path, root).href;
  const sections = [
    ["gallery", "动效观察室", "动效", "index.html"],
    ["components", "组件图鉴", "组件", "components/"],
    ["journey", "影视全流程", "影视", "handbook.html#journey"],
    ["home", "场景手册", "场景", "handbook.html#home"],
    ["skill", "设计 Skill", "Skill", "handbook.html#skill"]
  ];
  const icon = name => `<svg aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="${url('icons/sprite.svg')}#${name}"/></svg>`;
  const magnifier = icon("search");
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
  header.innerHTML = `<div class="site-line"><a class="site-name" href="${url("index.html")}"><img src="${url("mark.svg")}" width="32" height="32" alt="">Motion Atlas</a>
    <nav aria-label="主导航">${sections.map(([id,title,short,path])=>`<a data-section="${id}" href="${url(path)}" aria-label="${title}"><span class="site-full">${title}</span><span class="site-short" aria-hidden="true">${short}</span></a>`).join("")}</nav>
    <div class="site-tools"><button aria-label="全站搜索" class="site-find-open" type="button" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k">${magnifier}<span>全站搜索</span><kbd>${shortcut}</kbd></button>
    <a class="site-repo" aria-label="GitHub 仓库" href="https://github.com/ForXd/android-app-design">${icon("github")}<span>GitHub</span>${icon("arrow-up-right")}</a></div></div>`;
  function select() {
    const route = location.hash.slice(1).split("/")[0];
    const section = header.dataset.siteHeader === "handbook" ?
      (["skill","journey"].includes(route) ? route : "home") :
      header.dataset.siteHeader === "components" ? "components" :
      header.dataset.siteHeader === "gallery" ? "gallery" : "";
    header.querySelectorAll("[data-section]").forEach(a=>{
      if(a.dataset.section === section) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
  }
  select();
  addEventListener("hashchange",select);
  const skip = document.querySelector("a.skip");
  if (skip) skip.addEventListener("click",event=>{
    const target = document.getElementById(skip.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"start"});
  });

  const footer = document.querySelector("[data-site-footer]");
  if (footer) footer.innerHTML = `<a class="signature" href="${url("index.html")}"><img src="${url("mark.svg")}" width="18" height="18" alt="">Motion Atlas</a><nav aria-label="更多资源">
    <a href="${url("interactions/foundations.html#library")}">基础动效</a><a href="${url("interactions/foundations.html#recipes")}">App 类型搭配</a><a href="${url("handbook.html#skill")}">获取 Skill</a></nav>`;
  if (header.dataset.siteHeader === "basics" && footer) {
    const markFooter = () => {
      const active = location.hash.startsWith("#recipes") ? "#recipes" : "#library";
      footer.querySelectorAll("nav a").forEach(a=>{
        if (a.hash === active) a.setAttribute("aria-current","page");
        else a.removeAttribute("aria-current");
      });
    };
    markFooter(); addEventListener("hashchange",markFooter);
  }

  const opener = header.querySelector(".site-find-open");
  const finder = document.createElement("dialog");
  finder.id = "site-finder";
  finder.setAttribute("aria-labelledby","site-finder-title");
  finder.innerHTML = `<form class="finder-head" method="dialog"><label id="site-finder-title" for="site-find-query">全站搜索</label><button type="submit" aria-label="关闭全站搜索">${icon("x")}</button></form>
    <div class="finder-field">${magnifier}<input type="search" id="site-find-query" placeholder="搜索动效、组件、场景或产品名" autocomplete="off" autofocus></div>
    <div class="finder-summary" role="status"></div><div class="finder-results"></div>
    <div class="finder-hints" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>↵</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span></div>`;
  document.body.append(finder);
  const input = finder.querySelector("input");
  const status = finder.querySelector(".finder-summary");
  const results = finder.querySelector(".finder-results");
  const startingPoints = [
    ["影视播放全流程","场景导览","handbook.html#journey","播放器 影视 选集 全屏 手势 续播 视频"],
    ["组件图鉴","设计目录","components/","导航 菜单 按钮 loading 加载 输入 反馈 布局"],
    ["动效观察室","设计目录","index.html","动画 motion 优秀作品 灵感"],
    ["基础动效","设计目录","interactions/foundations.html#library","点击 收藏 标签 撤销 底部筛选 卡片"],
    ["按 App 类型搭配","搭配指南","interactions/foundations.html#recipes","场景搭配 阅读 旅行 效率"],
    ["获取 Android 设计 Skill","使用指南","handbook.html#skill","下载 安装 agent 技能 Kotlin"]
  ];
  const normalize = value => value.normalize("NFKC").toLowerCase().trim();
  const synonyms = {loading:"加载",buffering:"缓冲",toast:"提示",sheet:"抽屉",player:"播放",seek:"进度",navigation:"导航",menu:"菜单",scroll:"滚动",drag:"拖动",swipe:"滑动",resume:"续播",transition:"转场",progress:"进度",back:"返回",button:"按钮",dialog:"弹窗",tab:"标签",search:"搜索",wave:"波形",list:"列表",收藏夹:"收藏"};
  let library = [], phase = "idle";
  function render() {
    const query = normalize(input.value);
    const words = query.split(/\s+/).filter(Boolean);
    let matches = startingPoints;
    if (words.length) {
      const scored = [];
      for (const item of [...startingPoints,...library]) {
        const title = normalize(item[0]), meta = normalize(item[1]), all = normalize(item.join(" "));
        let score = 0;
        for (const word of words) {
          const variants = [word,synonyms[word]].filter(Boolean);
          if (!variants.some(v=>all.includes(v))) { score = -1; break; }
          score += Math.max(...variants.map(v=>title===v?12:title.includes(v)?7:meta.includes(v)?3:1));
        }
        if (score >= 0) scored.push({item,score});
      }
      matches = scored.sort((a,b)=>b.score-a.score).map(x=>x.item);
    }
    results.replaceChildren();
    results.scrollTop=0;
    status.textContent = !query ? "常用入口" : phase==="loading" ? "正在读取案例索引…" :
      phase==="error" ? "完整索引未能载入，仍可使用目录入口。" :
      matches.length ? `找到 ${matches.length} 个结果` : "没有找到结果";
    if (!matches.length && phase!=="loading") {
      const help = document.createElement("p"); help.className="finder-help";
      help.textContent = "试试「导航」「续播」或「Procreate」，也可以从目录开始。"; results.append(help);
      matches = startingPoints;
    }
    if (phase==="error") {
      const retry = document.createElement("button"); retry.type="button"; retry.className="finder-retry";
      retry.textContent="重新读取索引"; retry.onclick=()=>{load();input.focus();}; results.append(retry);
    }
    for (const [name,kind,href] of matches) {
      const link=document.createElement("a"), title=document.createElement("strong"), label=document.createElement("small");
      link.href=url(href); title.textContent=name; label.textContent=kind;
      link.append(title,label); results.append(link);
    }
  }
  function load() {
    if (phase==="ready" || phase==="loading") return;
    phase="loading"; render();
    const script=document.createElement("script");
    script.src=url("search-index.js?v=20261212");
    script.onload=()=>{
      library=window.atlasSearchIndex || [];
      phase=library.length?"ready":"error";
      if (input.value.trim() || phase==="error") render();
    };
    script.onerror=()=>{ phase="error"; script.remove(); render(); };
    document.head.append(script);
  }
  let returnFocus;
  function open() {
    if (finder.open || document.querySelector("dialog[open]")) return;
    returnFocus=document.activeElement;
    input.value=""; finder.showModal(); input.focus(); load(); render();
  }
  opener.addEventListener("click",open);
  document.addEventListener("keydown",event=>{
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && !event.isComposing && event.key.toLowerCase()==="k" && !document.querySelector("dialog[open]")) {
      event.preventDefault(); open();
    }
  });
  input.addEventListener("input",render);
  finder.addEventListener("keydown",event=>{
    if (event.isComposing) return;
    if (event.key==="Escape") {
      event.preventDefault();
      finder.close();
      return;
    }
    const links=Array.from(results.querySelectorAll("a"));
    const current=links.indexOf(document.activeElement);
    if (document.activeElement!==input && current<0) return;
    if (event.key==="Enter" && document.activeElement===input && links[0] && (!input.value.trim() || phase==="ready" && !results.querySelector(".finder-help"))) {
      event.preventDefault(); links[0].click();
    } else if (event.key==="ArrowDown" && (current<links.length-1)) {
      event.preventDefault();links[current+1].focus();
    } else if (event.key==="ArrowUp" && current>=0) {
      event.preventDefault();(links[current-1] || input).focus();
    }
  });
  finder.addEventListener("click",event=>{
    if (event.target.closest(".finder-results a")) finder.close("navigate");
    if (event.target!==finder) return;
    const box=finder.getBoundingClientRect();
    if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) finder.close();
  });
  finder.addEventListener("close",()=>{
    if (finder.returnValue!=="navigate" && returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    finder.returnValue="";
  });
})();
