(function app(){
"use strict";
const data=window.atlas,root=document.querySelector("#main"),dialog=document.querySelector("#codebox");
if(!data){root.innerHTML="<h1>暂时无法加载案例</h1><p>请刷新页面，或<a href='android-app-design.zip'>下载离线 Skill</a>。</p>";return;}
const {scenes,code}=data,base="https://github.com/ForXd/android-app-design",byId=new Map(scenes.map(s=>[s.id,s]));
let currentView="",sceneId="",caseId="",source="";
const escape=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[x]);
const icons={search:"search",play:"play",code:"code-xml",open:"arrow-up-right",chev:"chevron-right",down:"arrow-down",close:"x"};
const ico=k=>`<svg class="ic" aria-hidden="true"><use href="icons/sprite.svg#${icons[k]}"/></svg>`;
const total=scenes.reduce((n,s)=>n+s.cases.length,0);
const path=(s,c)=>`#scene/${s.id}/${c.id}`;
const demo=(s,c)=>`scenes/${s.id}/${c.surface ? c.surface + "/" : ""}#${c.entry}`;
const types={live:"可操作预览",simulation:"模拟流程",native:"Android 专项"};
let lastQuery="",lastResult="";
const shortcuts={
  cinema:[["episodes","选集"],["scrub","拖动预览"],["resume","续播"]],
  audio:[["queue","播放队列"],["timer","睡眠定时"]],
  reader:[["bookmark","添加书签"],["type","夜间阅读"]]
};
const promptByScene={
  cinema:"使用 $android-app-design 为现有影视 App 设计选集、全屏播放和退出续播。沿用项目主题，参考 references/cinema-journey.md。用同一集验证切换横竖屏、断网恢复和退出后的播放位置。",
  audio:"使用 $android-app-design 为现有播客 App 设计播放队列和断点续听。沿用项目主题，参考 references/audio.md。验证调整顺序、拔下耳机和从后台返回后，当前节目和播放位置是否正确。",
  reader:"使用 $android-app-design 为长文阅读 App 设计目录、书签和正文检索。沿用项目主题，参考 references/reader.md。用同一段文字验证更改字号、返回目录和重新打开时的阅读位置。",
  components:"使用 $android-app-design 为现有 Android App 设计手机和平板的导航。参考 references/components.md，沿用项目主题。给出适合各窗口宽度的组件和 Kotlin 实现，说明切换分区和旋转后如何保留列表位置。",
  motion:"使用 $android-app-design 实现清单项拖放排序。参考 references/motion-studies.md，沿用项目动效规范。说明候选落点与提交时机，提供 Compose 示例，并验证中途取消、键盘操作和减少动态效果时的表现。"
};
const crumb=(label)=>`<nav class="crumb" aria-label="面包屑"><a href="#home">场景手册</a>${ico("chev")}<span aria-current="page">${escape(label)}</span></nav>`;
function sceneArt(id) {
  if(id==="cinema")return '<img src="scenes/cinema/media/film.jpg" width="1280" height="720" alt="" fetchpriority="high">';
  if(id==="audio")return '<div class="art audio-art" aria-hidden="true"><span class="record"></span><span class="sleeve">声间<br>录音</span></div>';
  return '<div class="art reader-art" aria-hidden="true"><span class="paperbook">城市边角</span></div>';
}
function sceneCover(s){
  const links=(shortcuts[s.id]||[]).map(([id,title])=>{
    const c=s.cases.find(c=>c.id===id);
    if(!c)return "";
    return `<a href="${path(s,c)}" title="${escape(c.title)}">${title}</a>`;
  }).join("");
  return `<article class="scene-cover cover-${s.id}">
    <div class="cover-art">${sceneArt(s.id)}</div>
    <div class="cover-caption">
      <span class="cover-count">${s.cases.length} 个案例</span>
      <h3><a href="${path(s,s.cases[0])}">${escape(s.name)} ${ico("chev")}</a></h3>
      <p>${escape(s.tagline)}</p>
      <nav aria-label="${escape(s.name)}常用案例">${links}</nav>
    </div>
  </article>`;
}
function showHome(){
  sceneId="";caseId="";
  root.innerHTML=`<section class="book-lead home-lead">
    <div><h1>Android 场景手册</h1><p>在模拟手机里试用交互，对照 Kotlin 源码和验收步骤。</p></div>
    <form class="book-search" role="search">
      <label for="query">搜索全部场景案例</label>
      <div class="search">${ico("search")}<input type="search" id="query" placeholder="试试「续播」或「播客 倍速」" autocomplete="off"><button id="clear-query" class="clear-query" type="button" aria-label="清空搜索" hidden>${ico("close")}</button></div>
    </form>
  </section>
  <div id="home-suites">
    <section aria-labelledby="scene-library">
      <div class="section-head"><h2 id="scene-library">按场景浏览</h2><span class="meta">${scenes.length} 套场景 · ${total} 个案例</span></div>
      <div class="scene-covers">${scenes.map(sceneCover).join("")}</div>
    </section>
    <div class="book-paths">
      <section><div><h2>体验从选片到续播的全过程</h2><p>在帧间影院选集、播放、退出，再从上次的位置继续。讲解会跟随操作切换。</p></div><a class="btn" href="#journey">${ico("play")} 进入影视全流程</a></section>
      <section><div><h2>在项目里复用这些交互</h2><p>下载设计 Skill，给编程助手提供场景指南、验收步骤和 Kotlin 源码。</p></div><a class="btn outline" href="#skill">获取设计 Skill ${ico("chev")}</a></section>
    </div>
  </div>
  <section id="hits" class="search-results" aria-label="案例搜索结果" hidden>
    <div class="section-head"><h2>搜索结果</h2><span class="meta" id="hit-count"></span></div>
    <div id="hit-list"></div>
  </section><p class="sr-only" id="search-announcement" role="status"></p>`;
  const input=document.getElementById("query");
  input.value=lastQuery;
  input.form.onsubmit=e=>{e.preventDefault();root.querySelector("#hit-list a[data-result]")?.focus();};
  input.oninput=()=>search(input.value);
  root.querySelector("#clear-query").onclick=()=>{input.value="";search("");input.focus();};
  root.querySelector("#hit-list").onclick=e=>{const a=e.target.closest("a[data-result]");if(a)lastResult=a.dataset.result;};
  search(lastQuery);
}
const normalize=value=>value.normalize("NFKC").toLowerCase().trim();
const aliases={"续播":"续听","跳片头":"片头","倍速":"速度","缓存":"下载","离线":"断网","夜间":"夜读","小窗":"画中画"};
function search(raw){
  if(lastQuery!==raw)lastResult="";
  lastQuery=raw;
  const q=normalize(raw),hits=root.querySelector("#hits"),list=root.querySelector("#hit-list");
  root.querySelector("#home-suites").hidden=Boolean(q);hits.hidden=!q;root.querySelector("#clear-query").hidden=!raw;
  const announce=root.querySelector("#search-announcement");
  if(!q){announce.textContent="";list.replaceChildren();return;}
  const words=q.split(/\s+/),matches=[];
  for(const s of scenes)for(const c of s.cases){
    const shortcut=shortcuts[s.id]?.find(([id])=>id===c.id);
    const fields=[c.title,s.name,shortcut?.[1]||"",c.intent,c.gesture,c.id,s.id,c.android,c.motion,c.edge,types[c.preview||"live"]].map(normalize);
    let score=0;
    for(const word of words){
      const primary=fields.findIndex(v=>v.includes(word));
      const alias=Object.hasOwn(aliases,word)?fields.findIndex(v=>v.includes(aliases[word])):-1;
      if(primary<0&&alias<0){score=Infinity;break;}
      score+=Math.min(primary<0?Infinity:primary,alias<0?Infinity:alias+3);
    }
    if(Number.isFinite(score))matches.push([s,c,score]);
  }
  matches.sort((a,b)=>a[2]-b[2]);
  root.querySelector("#hit-count").textContent=matches.length+" 个案例";
  announce.textContent="找到 "+matches.length+" 个场景案例";
  list.innerHTML=(matches.length?matches.map(([s,c])=>`<a class="result-row" data-result="${s.id}/${c.id}" href="${path(s,c)}"><div><span class="meta">${escape(s.name)} · ${types[c.preview||"live"]}</span><strong>${escape(c.title)}</strong><small>${escape(c.intent)}</small></div>${ico("chev")}</a>`).join(""):'<p class="empty-result">没有匹配的案例。减少一个关键词，或试试「播放」「队列」「阅读」。</p>')+
    '<a class="related-search" href="components/?q='+encodeURIComponent(q)+'">在组件图鉴中查找「'+escape(raw.trim())+'」 '+ico("chev")+'</a>';
}
function showSkill(topic){
  caseId="";sceneId="";
  root.innerHTML=crumb("设计 Skill")+`<section class="book-lead skill-lead">
    <div><h1>Android 设计 Skill</h1><p>让编程助手选组件、写 Kotlin 代码，检查返回、恢复和异常状态。</p></div>
    <div class="skill-download"><a class="btn" href="android-app-design.zip" download>${ico("down")} 下载 Skill 包</a><a class="text" href="${base}/tree/main/skills/android-app-design">在 GitHub 查看目录 ${ico("open")}</a></div>
  </section>
  <div class="skill-manual">
    <section class="install-section">
      <h2>安装到项目</h2>
      <ol class="install-steps">
        <li><strong>解压下载包</strong><p>保留整个 <code>android-app-design</code> 文件夹，包括指南和源码。</p></li>
        <li><strong>放进项目的技能目录</strong><p>使用 Codex 时，把文件夹放到项目的 <code>.agents/skills/</code> 下，确保下面的文件存在。其他助手请使用各自的技能目录。</p><code class="install-path">.agents/skills/android-app-design/SKILL.md</code></li>
        <li><strong>在新会话里试用</strong><p>复制一个示例，把其中的任务换成你的需求，再发送给编程助手。</p></li>
      </ol>
    </section>
    <section class="skill-example">
      <h2>调用示例</h2>
      <label for="prompt-scene">选择任务</label>
      <select id="prompt-scene">${scenes.map(s=>`<option value="${s.id}">${escape(s.name)}</option>`).join("")}<option value="components">组件选型</option><option value="motion">动效实现</option></select>
      <pre id="prompt"></pre>
      <button class="btn outline" type="button" id="copy-prompt">复制调用示例</button><span class="sr-only" id="prompt-status" role="status"></span>
    </section>
  </div>
  <section class="package-list"><div class="section-head"><h2>下载包内容</h2></div><dl>
    <div><dt>SKILL.md</dt><dd>指导助手按任务选择场景，确认需要实现的交互。</dd></div>
    <div><dt>references/</dt><dd>解释何时使用哪种组件、哪些状态需要保存、如何处理异常。</dd></div>
    <div><dt>assets/</dt><dd>按场景与组件组织的 Kotlin 源文件，可单独取用。</dd></div>
  </dl></section>
  <section class="skill-check"><h2>如何验收</h2><p>在网页上试用交互与媒体播放。下载、会员与投屏为模拟流程。系统画中画、后台音频、真实下载和进程恢复需要在 Android 设备上验证。</p><div class="row"><a class="text" href="components/">打开组件图鉴 ${ico("chev")}</a><a class="text" href="${base}/actions/workflows/verify.yml">查看 Android 编译记录 ${ico("open")}</a></div></section>`;
  const picker=root.querySelector("#prompt-scene"),prompt=root.querySelector("#prompt"),button=root.querySelector("#copy-prompt");
  if(Object.hasOwn(promptByScene,topic))picker.value=topic;
  function setPrompt(){prompt.textContent=promptByScene[picker.value];button.textContent="复制调用示例";root.querySelector("#prompt-status").textContent="";}
  picker.onchange=()=>{
    setPrompt();
    history.replaceState(history.state,"","#skill/"+picker.value);
  };
  setPrompt();
  button.onclick=async()=>{await copy(prompt,button);root.querySelector("#prompt-status").textContent=button.textContent;};
}
function focusPhone(frame){
  frame.closest(".device-shell").scrollIntoView({block:"center"});frame.focus({preventScroll:true});
}
function shell(s){
  const frame='<iframe id="stage" class="preview-frame" title="'+escape(s.name)+'交互演示" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>';
  const groups=s.groups.map(g=>`<details class="case-group" data-group="${g.id}"><summary>${escape(g.title)}</summary>${s.cases.filter(c=>c.group===g.id).map(c=>`<a data-case="${c.id}" href="${path(s,c)}">${escape(c.title)}</a>`).join("")}</details>`).join("");
  root.innerHTML=crumb(s.name)+`<section class="scene-title"><div><h1>${escape(s.name)}</h1><p>${escape(s.tagline)}</p></div><a class="text guide-link" href="${base}/blob/main/skills/android-app-design/references/${s.id}.md">场景设计文档 ${ico("open")}</a></section>
  <div class="studio"><aside class="side" aria-label="场景案例目录"><header><strong>阶段与案例</strong><span>${s.cases.length} 项</span></header>${groups}</aside>
  <div class="workpane" data-device-host><div class="mobile-case"><label>阶段<select id="phase-select">${s.groups.map(g=>`<option value="${g.id}">${escape(g.title)}</option>`).join("")}</select></label><label>案例<select id="mobile-select"></select></label></div>
  <div id="case-info"></div><div class="case-actions"><button type="button" class="btn" id="try-stage">${ico("play")} 操作手机</button><button type="button" class="btn outline" id="see-code">${ico("code")} 查看 Kotlin 示例</button></div>
  <div class="case-preview"><div class="preview-bar"><span id="preview-type"></span>${window.phoneOrientationControl()}<a id="open-demo" target="_blank" rel="noopener">独立打开 ${ico("open")}</a></div>
  <div class="device-plinth">${window.phonePreview(frame)}</div></div><div id="spec"></div><details class="source-group"><summary>场景设计取舍与参考资料</summary><p>${escape(s.design)}</p><ul>${s.sources.map(ref=>`<li><a href="${escape(ref.url)}" target="_blank" rel="noopener">${escape(ref.label)} ${ico("open")}</a></li>`).join("")}</ul></details>
  <nav class="case-continue" id="case-continue" aria-label="更多场景案例"></nav></div></div>`;
  root.querySelector("#try-stage").onclick=()=>focusPhone(root.querySelector("#stage"));
  root.querySelector("#phase-select").onchange=e=>{const c=s.cases.find(c=>c.group===e.target.value);if(c)location.hash=path(s,c);};
  root.querySelector("#mobile-select").onchange=e=>location.hash=path(s,{id:e.target.value});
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
  const phaseSelect=root.querySelector("#phase-select"), caseSelect=root.querySelector("#mobile-select");
  root.querySelectorAll(".side a").forEach(a=>{if(a.dataset.case===c.id){a.setAttribute("aria-current","page");a.closest("details").open=true;}else a.removeAttribute("aria-current");});
  const sidebar=root.querySelector(".side"), active=sidebar.querySelector("a[aria-current]");
  if(sidebar.clientHeight){
    const top=active.getBoundingClientRect().top-sidebar.getBoundingClientRect().top;
    if(top<0 || top+active.offsetHeight>sidebar.clientHeight)sidebar.scrollTop+=top-sidebar.clientHeight/2;
  }
  phaseSelect.value=c.group;
  if(caseSelect.dataset.group!==c.group){caseSelect.dataset.group=c.group;caseSelect.innerHTML=s.cases.filter(x=>x.group===c.group).map(x=>`<option value="${x.id}">${escape(x.title)}</option>`).join("");}
  caseSelect.value=c.id;
  const ordered=s.groups.flatMap(g=>s.cases.filter(x=>x.group===g.id)),position=ordered.indexOf(c);
  const previous=ordered[position-1],next=ordered[position+1];
  root.querySelector("#case-info").innerHTML=`<section class="case-body" aria-labelledby="case-title"><span class="case-phase">${escape(phase.title)} · ${position+1} / ${ordered.length}</span><h2 id="case-title" tabindex="-1" aria-live="polite">${escape(c.title)}</h2><p>${escape(c.intent)}</p><div class="how"><strong>${c.preview==="native"?"设备验证":c.preview==="simulation"?"模拟操作":"试一试"}</strong><p>${escape(c.gesture)}</p></div></section>`;
  root.querySelector("#preview-type").textContent=badge+(c.preview==="native"?" · 关联入口":"");
  root.querySelector("#spec").innerHTML=`<section class="readbox"><h2>实现与验收</h2><dl><div><dt>动效</dt><dd>${escape(c.motion)}</dd></div><div><dt>Android</dt><dd>${escape(c.android)}</dd></div><div><dt>边界状态</dt><dd>${escape(c.edge)}</dd></div></dl><a class="text" href="${escape(c.source)}" target="_blank" rel="noopener">${escape(s.sources.find(x=>x.url===c.source)?.label || "设计参考")} ${ico("open")}</a></section>`;
  const continueNav=root.querySelector("#case-continue");
  const fromPager=continueNav.contains(document.activeElement);
  continueNav.innerHTML=`
    ${previous?`<a class="text previous" href="${path(s,previous)}">${ico("chev")} 上一例 · ${escape(previous.title)}</a>`:""}
    ${next?`<a class="text" href="${path(s,next)}">下一例 · ${escape(next.title)} ${ico("chev")}</a>`:""}
    <a class="text" href="#skill/${s.id}">获取${escape(s.name)}示例指令 ${ico("chev")}</a>`;
  const frame=document.getElementById("stage"),href=demo(s,c);document.getElementById("open-demo").href=window.phoneDemoUrl(href);
  const url=new URL(href,location.href).href;
  const info=document.getElementById("case-info");
  if(same && (fromPager || info.getBoundingClientRect().top<0))info.scrollIntoView({block:"start"});
  if(fromPager)document.getElementById("case-title").focus({preventScroll:true});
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

 if(dialog.open)dialog.close();
 const s=byId.get(id),newView=r==="scene"&&s?"scene":r==="journey"?"journey":r==="skill"?"skill":"home",caseChange=currentView==="scene"&&newView==="scene"&&sceneId===id;
 currentView=newView;
 if(newView==="scene"){const c=s.cases.find(c=>c.id===caseKey)||s.cases[0];showCase(s,c);document.title=c.title+" · "+s.name+" · Motion Atlas";}
 else if(newView==="journey"){sceneId="";caseId="";window.showCinemaJourney(root,data.cinemaJourney,openCode);document.title="影视全流程 · Motion Atlas";}
 else if(newView==="skill"){showSkill(id);document.title="使用 Skill · Motion Atlas";}
 else {showHome();document.title="Motion Atlas · Android 场景设计手册";}
 document.querySelectorAll("[data-nav]").forEach(link=>{if(link.dataset.nav===(newView==="skill"?"skill":"home"))link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");});
 if(!caseChange){const saved=newView==="home"&&lastQuery&&lastResult?root.querySelector('[data-result="'+CSS.escape(lastResult)+'"]'):null;
   if(!initial&&saved){saved.focus();}else{if(!initial)root.focus({preventScroll:true});window.scrollTo(0,0);}}

}
document.querySelector(".skip").onclick=e=>{e.preventDefault();root.focus();root.scrollIntoView({block:"start"});};
window.addEventListener("hashchange",()=>route());route(true);
})();
