(function app(){
"use strict";
const data=window.atlas,root=document.querySelector("#main"),dialog=document.querySelector("#codebox");
if(!data){root.innerHTML="<h1>暂时无法加载案例</h1><p>请刷新页面，或从 GitHub 仓库获取 skill。</p>";return;}
const {scenes,code}=data,base="https://github.com/ForXd/android-app-design",byId=new Map(scenes.map(s=>[s.id,s]));
let currentView="",sceneId="",caseId="",source="";
const escape=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[x]);
const icons={search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',panel:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',play:'<path d="m8 5 11 7-11 7V5Z"/>',code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',open:'<path d="M14 4h6v6m0-6L10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>',chev:'<path d="m9 5 7 7-7 7"/>',down:'<path d="M12 3v12m-5-4 5 5 5-5M4 16v4h16v-4"/>'};
const ico=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`;
const total=scenes.reduce((n,s)=>n+s.cases.length,0);
const path=(s,c)=>`#scene/${s.id}/${c.id}`;
const demo=(s,c)=>`scenes/${s.id}/${c.surface ? c.surface + "/" : ""}#${c.entry}`;
const types={live:"可操作预览",simulation:"模拟流程",native:"Android 专项"};
function showHome(){
  sceneId="";caseId="";
  const cinema=byId.get("cinema");
  root.innerHTML=`<section class="intro"><div><h1>Android 场景设计手册</h1><p>从一套可操作的 App 场景，找到交互设计和 Kotlin 实现。</p></div><label class="search">${ico("search")}<input type="search" aria-label="搜索全部交互案例" placeholder="搜索交互，如「续播」" id="query" autocomplete="off"></label></section>
  <div id="home-suites"><section class="hero" aria-labelledby="cinema-name"><img src="scenes/cinema/media/film.jpg" alt="" width="1280" height="720" fetchpriority="high"><span class="meta">${cinema.cases.length} 个交互案例</span><h2 id="cinema-name">影视点播</h2><p>从找片、选集，到离线与续播。跟随《潮汐之间》，走完一次观看。</p><div class="row"><a class="btn white" href="scenes/cinema/#discover">${ico("play")} 从找片开始</a><a class="btn ghost" href="#journey">边操作边看搭配规则</a><a class="btn ghost" href="${path(cinema,cinema.cases[0])}">影视案例索引</a></div></section>
  <section class="block"><div class="section-head"><h2>更多场景</h2><span class="meta">${scenes.length} 套场景 / ${total} 个场景案例</span></div><div class="pair">${["audio","reader"].map(id=>{const s=byId.get(id);return `<a class="suite" href="${path(s,s.cases[0])}"><div class="art ${id}-art" aria-hidden="true">${id==="audio"?'<span class="record"></span><span class="sleeve">声间<br>录音</span>':'<span class="paperbook">城市边角</span>'}</div><div class="copy"><h3>${escape(s.name)}</h3><p>${escape(s.tagline)}</p><span class="meta">${s.cases.length} 个交互案例</span></div></a>`;}).join("")}</div></section>
  <section class="strip"><span class="mark" aria-hidden="true">{ }</span><div><h3>把这套设计方法交给你的 agent</h3><p>安装场景设计 skill，一起使用场景说明、交互约定与 Kotlin 示例。</p></div><a class="btn outline" href="#skill">使用 Skill</a></section></div>
  <section id="hits" class="search-results" aria-label="案例搜索结果" hidden></section>`;
  const input=document.getElementById("query");input.addEventListener("input",()=>search(input.value));
}
function search(raw){
  const q=raw.trim().toLocaleLowerCase();
  const hits=document.querySelector("#hits");document.querySelector("#home-suites").hidden=Boolean(q);hits.hidden=!q;
  if(!q)return;
  const aliases={"续播":"恢复","跳片头":"片头","倍速":"速度","字幕":"字幕","缓存":"下载","离线":"断网","书签":"标记"};
  const matches=[];
  for(const s of scenes)for(const c of s.cases){
    const hay=[s.name,c.title,c.intent,c.gesture,c.android,c.id].join(" ").toLocaleLowerCase();
    if(hay.includes(q)||(aliases[q]&&hay.includes(aliases[q])))matches.push([s,c]);
  }
  hits.innerHTML=`<div class="section-head"><h2>搜索结果</h2><span class="meta" role="status">${matches.length} 个案例</span></div>`+(matches.length?matches.map(([s,c])=>`<a href="${path(s,c)}"><div><strong>${escape(c.title)}</strong><small>${escape(c.intent)}</small></div><span class="meta">${escape(s.name)} ${ico("chev")}</span></a>`).join(""):"<p>没有匹配的案例。可以换用「播放」「队列」「阅读」或「离线」再试。</p>");
  const components=document.createElement("a");components.href="components/?q="+encodeURIComponent(q);components.textContent="在组件图鉴中查找「"+q+"」 →";hits.append(components);
}
function showSkill(){
  caseId="";sceneId="";
  root.innerHTML=`<div class="crumb"><a href="#home">场景手册</a> / 使用 Skill</div><section class="intro"><div><h1>使用 Android 设计 Skill</h1><p>把场景说明、Kotlin 示例和同一套交互约定装进 agent 的工作环境。也可先到<a class="text" href="components/">组件图鉴</a>对照不同方案。</p></div></section>
  <div class="skill-grid"><article><h2>安装到项目</h2><ol><li>下载并解压 skill 包，保留整个 <code>android-app-design</code> 文件夹。</li><li>对支持项目级 Agent Skills 的 Codex，将文件夹放入项目的 <code>.agents/skills/</code>。其他 agent 使用其支持的 skills 目录。</li><li>开启新的 agent 会话，输入下面的调用示例。</li></ol><div class="row"><a class="btn" href="android-app-design.zip" download>${ico("down")} 下载 Skill</a><a class="text" href="${base}/tree/main/skills/android-app-design">查看目录</a></div></article>
  <article><h2>试一次真实任务</h2><pre id="prompt">使用 $android-app-design，沿用项目主题，为影视 App 串起找片、详情、选集、全屏手势和退出续播。先读取 references/cinema-journey.md，用同一集验收返回栈、缓冲恢复和续播时间。</pre><button type="button" class="btn outline small" id="copy-prompt">复制调用示例</button></article>
  <article><h2>随包提供的内容</h2><p><a class="text" href="./">动效观察室 ↗</a> 收录产品和设计师原作、可操作改编、逐项源码与按 App 类型推荐的搭配。</p><ul><li><code>SKILL.md</code> 定义如何从产品任务找到适用场景。</li><li><code>references/</code> 包含视觉角色、动作语义、状态归属、系统边界与验收路径。</li><li><code>assets/</code> 提供按场景整理的 Kotlin 源文件，基础动效可单独接入。</li></ul></article>
  <article><h2>预览与 Android 验收</h2><p>文档站以 Web 实现交互。影视和播客使用真实媒体；模拟下载、会员与投屏等流程均有标注。系统画中画、后台音频、真实下载和进程恢复需要 Android 环境验收。</p><div class="row"><a class="text" href="${base}/actions/workflows/verify.yml">查看 Android 示例编译记录</a></div></article></div>`;
 document.querySelector("#copy-prompt").onclick=e=>copy(document.querySelector("#prompt"),e.currentTarget);
}
function shell(s){
  root.innerHTML=`<div class="crumb"><a href="#home">场景手册</a> / ${escape(s.name)}</div><section class="scene-title"><div><h1>${escape(s.name)}</h1><p>${escape(s.tagline)}</p></div><a class="btn outline small" href="${base}/blob/main/skills/android-app-design/references/${s.id}.md">场景设计文档 ${ico("open")}</a></section>
  <div class="studio"><aside class="side" aria-label="场景案例目录"><strong>案例目录</strong>${s.groups.map(g=>`<div class="group-title">${escape(g.title)}</div>${s.cases.filter(c=>c.group===g.id).map(c=>`<a data-case="${c.id}" href="${path(s,c)}">${escape(c.title)}</a>`).join("")}`).join("")}</aside>
  <div class="workpane" data-device-host><label class="mobile-case">切换案例<select id="mobile-select">${s.groups.map(g=>`<optgroup label="${escape(g.title)}">${s.cases.filter(c=>c.group===g.id).map(c=>`<option value="${c.id}">${escape(c.title)}</option>`).join("")}</optgroup>`).join("")}</select></label><div id="case-info"></div><div class="preview-bar"><span id="preview-type"></span>${window.phoneOrientationControl()}<a id="open-demo" target="_blank" rel="noopener">单独体验 ${ico("open")}</a></div>
  <div class="device-plinth">${window.phonePreview('<iframe id="stage" class="preview-frame" title="'+escape(s.name)+'交互演示" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>')}</div>
  <div id="spec"></div><details class="source-group"><summary>本场景的设计取舍与参考资料</summary><p>${escape(s.design)}</p><ul>${s.sources.map(ref=>`<li><a href="${escape(ref.url)}" target="_blank" rel="noopener">${escape(ref.label)}</a></li>`).join("")}</ul></details></div></div>`;
  document.querySelector("#mobile-select").onchange=e=>location.hash=path(s,{id:e.target.value});
}
function locatePreview() {
  const frame=document.getElementById("stage"),c=byId.get(sceneId)?.cases.find(x=>x.id===caseId);
  if(frame && c && sceneId==="cinema" && !c.surface && location.origin!=="null")
    frame.contentWindow.postMessage({type:"atlas-locate",id:c.id,entry:c.entry},location.origin);
}
window.addEventListener("message",e=>{
  if(e.origin===location.origin && e.source===document.getElementById("stage")?.contentWindow &&
    e.data?.type==="atlas-preview-ready")locatePreview();
});
function showCase(s,c){
  const same=sceneId===s.id && document.getElementById("stage");
  if(!same)shell(s);
  sceneId=s.id;caseId=c.id;
  const phase=s.groups.find(g=>g.id===c.group), badge=types[c.preview||"live"];
  document.querySelectorAll(".side a").forEach(a=>{if(a.dataset.case===c.id)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  document.getElementById("mobile-select").value=c.id;
  document.getElementById("case-info").innerHTML=`<section class="case-body" aria-labelledby="case-title"><span class="meta">${escape(phase.title)}</span><h2 id="case-title">${escape(c.title)}</h2><p>${escape(c.intent)}</p><p class="how"><strong>${c.preview==="native"?"验证方式":"试一试"}</strong>${escape(c.gesture)}</p></section>`;
  document.getElementById("preview-type").textContent=badge+(c.preview==="native"?" · 网页展示关联入口":c.preview==="simulation"?" · 使用演示状态":" · Web");
  document.getElementById("spec").innerHTML=`<section class="readbox"><dl><dt>动效</dt><dd>${escape(c.motion)}</dd><dt>Android</dt><dd>${escape(c.android)}</dd><dt>边界状态</dt><dd>${escape(c.edge)}</dd></dl><div class="row"><button class="btn" type="button" id="see-code">${ico("code")} 查看 Kotlin 示例</button><a class="text" href="${escape(c.source)}" target="_blank" rel="noopener">${escape(s.sources.find(x=>x.url===c.source)?.label || "设计参考")} ${ico("open")}</a></div></section>`;
  const frame=document.getElementById("stage"),href=demo(s,c);document.getElementById("open-demo").href=window.phoneDemoUrl(href);
  const url=new URL(href,location.href).href;
  if(same && document.getElementById("case-info").getBoundingClientRect().bottom<0)document.getElementById("case-info").scrollIntoView({block:"start"});
  let current="";try{current=frame.contentWindow.location.href;}catch{}
  if(current!==url)frame.src=href;else locatePreview();
  if(s.id==="cinema" && !c.surface)document.getElementById("open-demo").href=window.phoneDemoUrl(href.replace("#","?example="+encodeURIComponent(c.id)+"#"));
  document.getElementById("see-code").onclick=()=>openCode(c);
}
function openCode(c){
 source=code[c.code];document.getElementById("code-title").textContent=c.code.split("/").pop();
 const lines=source.split("\n"),at=c.anchor?lines.findIndex(line=>line.includes(c.anchor)):-1;
 const el=document.getElementById("code-content");
 el.innerHTML=lines.map((line,i)=>i===at?"<mark>"+escape(line)+"</mark>":escape(line)).join("\n");
 document.getElementById("source-file").href=base+"/blob/main/"+c.code+(at>=0?"#L"+(at+1):"");
 document.getElementById("copy-code").textContent="复制文件";dialog.showModal();dialog.scrollTop=0;
 const pre=el.parentElement,row=el.querySelector("mark");
 pre.scrollTop=row?row.getBoundingClientRect().top-pre.getBoundingClientRect().top+pre.scrollTop-60:0;
}
async function copy(el,button){
 let ok=false;try{await navigator.clipboard.writeText(el.textContent);ok=true;}catch{}
 if(!ok){const range=document.createRange(),sel=getSelection();range.selectNodeContents(el);sel.removeAllRanges();sel.addRange(range);try{ok=document.execCommand("copy");}catch{}if(ok)sel.removeAllRanges();}
 button.textContent=ok?"已复制":"请复制选中的文字";
}
document.getElementById("close-code").onclick=()=>dialog.close();
document.getElementById("copy-code").onclick=e=>copy(document.getElementById("code-content"),e.currentTarget);
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}};
function route(initial=false){
 const [r,id,caseKey]=location.hash.slice(1).split("/");
 if(r==="main")return;
 if(dialog.open)dialog.close();
 const s=byId.get(id),newView=r==="scene"&&s?"scene":r==="journey"?"journey":r==="skill"?"skill":"home",caseChange=currentView==="scene"&&newView==="scene"&&sceneId===id;
 currentView=newView;
 if(newView==="scene"){const c=s.cases.find(c=>c.id===caseKey)||s.cases[0];showCase(s,c);document.title=c.title+" · "+s.name+" · Motion Atlas";}
 else if(newView==="journey"){sceneId="";caseId="";window.showCinemaJourney(root,data.cinemaJourney,openCode);document.title="影视全流程 · Motion Atlas";}
 else if(newView==="skill"){showSkill();document.title="使用 Skill · Motion Atlas";}
 else {showHome();document.title="Motion Atlas · Android 场景设计手册";}
 document.querySelectorAll("[data-nav]").forEach(link=>{if(link.dataset.nav===(newView==="skill"?"skill":"home"))link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");});
 if(!caseChange){if(!initial)root.focus({preventScroll:true});window.scrollTo(0,0);}
}
window.addEventListener("hashchange",()=>route());route(true);
})();
