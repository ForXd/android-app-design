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
let lastQuery="",lastResult="";
const promptByScene={
  cinema:"使用 $android-app-design，沿用项目主题，为影视 App 串起找片、详情、选集、全屏手势和退出续播。先读 references/cinema-journey.md，用同一集验收返回栈、缓冲恢复和续播时间。",
  audio:"使用 $android-app-design，沿用项目主题，为播客 App 串起选集、播放、队列和续听。先读 references/audio.md，用同一集验证耳机中断、后台控制和恢复位置。",
  reader:"使用 $android-app-design，沿用项目主题，为长文阅读 App 串起书架、章节、书签和检索。先读 references/reader.md，用同一段内容验证改字号、返回目录和再次打开时的阅读位置。"
};
const crumb=(label)=>`<nav class="crumb" aria-label="面包屑"><a href="#home">场景手册</a>${ico("chev")}<span aria-current="page">${escape(label)}</span></nav>`;
function sceneArt(id) {
  if(id==="cinema")return '<img src="scenes/cinema/media/film.jpg" width="1280" height="720" alt="" fetchpriority="high">';
  if(id==="audio")return '<div class="art audio-art" aria-hidden="true"><span class="record"></span><span class="sleeve">声间<br>录音</span></div>';
  return '<div class="art reader-art" aria-hidden="true"><span class="paperbook">城市边角</span></div>';
}
function showHome(){
  sceneId="";caseId="";
  root.innerHTML=`<section class="book-lead home-lead"><div><h1>Android 场景设计手册</h1><p>选一个 App 场景，试用其中的交互，再查看对应的 Kotlin 实现。</p></div>
    <form class="book-search" role="search"><label for="query">搜索全部场景案例</label><div class="search">${ico("search")}<input type="search" id="query" placeholder="试试「续播」「离线」「书签」" autocomplete="off"><button id="clear-query" class="clear-query" type="button" aria-label="清空搜索" hidden>×</button></div></form></section>
    <div id="home-suites"><section aria-labelledby="scene-library"><div class="section-head"><h2 id="scene-library">按 App 场景浏览</h2><span class="meta">${scenes.length} 套场景 · ${total} 个案例</span></div>
    <div class="scene-covers">${scenes.map(s=>`<a class="scene-cover cover-${s.id}" href="${path(s,s.cases[0])}"><div class="cover-art">${sceneArt(s.id)}</div><div class="cover-caption"><span class="cover-count">${s.cases.length} 个案例</span><h3>${escape(s.name)}</h3><p>${escape(s.tagline)}</p><span class="cover-open">浏览案例 ${ico("chev")}</span></div></a>`).join("")}</div></section>
    <div class="book-paths"><section><div><h2>跟随一次完整观影</h2><p>在帧间影院选片、播放、退出。旁边的讲解随实际操作切换。</p></div><a class="btn" href="#journey">${ico("play")} 进入影视全流程</a></section>
    <section><div><h2>把设计规则装进项目</h2><p>下载 Agent Skill，带走场景指引、验收步骤和可复用源码。</p></div><a class="btn outline" href="#skill">获取设计 Skill ${ico("chev")}</a></section></div></div>
    <section id="hits" class="search-results" aria-label="案例搜索结果" hidden><div class="section-head"><h2>搜索结果</h2><span class="meta" id="hit-count"></span></div><div id="hit-list"></div></section><p class="sr-only" id="search-announcement" role="status"></p>`;
  const input=document.getElementById("query");
  input.value=lastQuery;
  input.form.onsubmit=e=>{e.preventDefault();const first=root.querySelector("#hit-list a");if(first)first.focus();};
  input.oninput=()=>search(input.value);
  root.querySelector("#clear-query").onclick=()=>{input.value="";search("");input.focus();};
  root.querySelector("#hit-list").onclick=e=>{const a=e.target.closest("a[data-result]");if(a)lastResult=a.dataset.result;};
  search(lastQuery);
}
function search(raw){
  if(lastQuery!==raw)lastResult="";
  lastQuery=raw;
  const q=raw.trim().toLocaleLowerCase(),hits=root.querySelector("#hits");
  root.querySelector("#home-suites").hidden=Boolean(q);hits.hidden=!q;root.querySelector("#clear-query").hidden=!raw;
  const announce=root.querySelector("#search-announcement");
  if(!q){announce.textContent="";return;}
  const aliases={"续播":"恢复","跳片头":"片头","倍速":"速度","字幕":"字幕","缓存":"下载","离线":"断网","书签":"标记"};
  const matches=[];
  for(const s of scenes)for(const c of s.cases){
    const fields=[c.title,c.intent,c.gesture,c.android,c.id,s.name].map(v=>String(v||"").toLocaleLowerCase());
    const primary=fields.findIndex(v=>v.includes(q));
    const alt=aliases[q]?fields.findIndex(v=>v.includes(aliases[q])):-1;
    if(primary>=0||alt>=0)matches.push([s,c,Math.min(primary<0?Infinity:primary,alt<0?Infinity:alt+2) ]);
  }
  matches.sort((a,b)=>a[2]-b[2]);
  root.querySelector("#hit-count").textContent=matches.length+" 个案例";
  announce.textContent="找到 "+matches.length+" 个场景案例";
  const list=root.querySelector("#hit-list");
  list.innerHTML=(matches.length?matches.map(([s,c])=>`<a class="result-row" data-result="${s.id}/${c.id}" href="${path(s,c)}"><div><span class="meta">${escape(s.name)}</span><strong>${escape(c.title)}</strong><small>${escape(c.intent)}</small></div>${ico("chev")}</a>`).join(""):'<p class="empty-result">没有匹配的案例。可以换用「播放」「队列」「阅读」或「离线」。</p>')+
    '<a class="related-search" href="components/?q='+encodeURIComponent(q)+'">在组件图鉴中查找「'+escape(raw.trim())+'」 '+ico("chev")+'</a>';
}
function showSkill(){
  caseId="";sceneId="";
  root.innerHTML=crumb("获取设计 Skill")+`<section class="book-lead skill-lead"><div><h1>Android 设计 Skill</h1><p>把场景规则、可操作的验收步骤与 Kotlin 源码交给项目里的 agent。</p></div><div class="skill-download"><a class="btn" href="android-app-design.zip" download>${ico("down")} 下载 Skill 包</a><a class="text" href="${base}/tree/main/skills/android-app-design">在 GitHub 查看目录 ${ico("open")}</a></div></section>
  <div class="skill-manual"><section class="install-section"><h2>安装到项目</h2><ol class="install-steps"><li><strong>解压下载包</strong><p>保留完整的 <code>android-app-design</code> 文件夹。</p></li><li><strong>放入项目目录</strong><p>使用项目级 Agent Skills 的 Codex，把文件夹放入 <code>.agents/skills/</code>。其他 agent 使用其支持的 skills 目录。</p></li><li><strong>开始新的会话</strong><p>选一个场景，将右侧或下方的调用示例贴给 agent。</p></li></ol></section>
  <section class="skill-example"><h2>试用一次</h2><label for="prompt-scene">调用场景</label><select id="prompt-scene">${scenes.map(s=>`<option value="${s.id}">${escape(s.name)}</option>`).join("")}</select><pre id="prompt"></pre><button class="btn outline" type="button" id="copy-prompt">复制调用示例</button><span class="sr-only" id="prompt-status" role="status"></span></section></div>
  <section class="package-list"><div class="section-head"><h2>下载包里有什么</h2></div><dl><div><dt>SKILL.md</dt><dd>从产品任务选择场景并确认要实现的能力。</dd></div><div><dt>references/</dt><dd>视觉角色、动作语义、状态归属和系统边界的设计指引。</dd></div><div><dt>assets/</dt><dd>按场景与组件组织的 Kotlin 源文件，可单独取用。</dd></div></dl></section>
  <section class="skill-check"><h2>在哪里验收</h2><p>网页可验证交互与媒体播放。下载、会员与投屏演练有单独标注。系统画中画、后台音频、真实下载和进程恢复需在 Android 端验收。</p><div class="row"><a class="text" href="components/">打开组件图鉴 ${ico("chev")}</a><a class="text" href="${base}/actions/workflows/verify.yml">查看 Android 编译记录 ${ico("open")}</a></div></section>`;
  const picker=root.querySelector("#prompt-scene"),prompt=root.querySelector("#prompt"),button=root.querySelector("#copy-prompt");
  function setPrompt(){prompt.textContent=promptByScene[picker.value];button.textContent="复制调用示例";root.querySelector("#prompt-status").textContent="";}
  picker.onchange=setPrompt;setPrompt();
  button.onclick=async()=>{await copy(prompt,button);root.querySelector("#prompt-status").textContent=button.textContent;};
}
function focusPhone(frame){
  frame.scrollIntoView({block:"start"});frame.focus({preventScroll:true});
}
function shell(s){
  const frame='<iframe id="stage" class="preview-frame" title="'+escape(s.name)+'交互演示" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>';
  const groups=s.groups.map(g=>`<details class="case-group" data-group="${g.id}"><summary>${escape(g.title)}</summary>${s.cases.filter(c=>c.group===g.id).map(c=>`<a data-case="${c.id}" href="${path(s,c)}">${escape(c.title)}</a>`).join("")}</details>`).join("");
  root.innerHTML=crumb(s.name)+`<section class="scene-title"><div><h1>${escape(s.name)}</h1><p>${escape(s.tagline)}</p></div><a class="text guide-link" href="${base}/blob/main/skills/android-app-design/references/${s.id}.md">场景设计文档 ${ico("open")}</a></section>
  <div class="studio"><aside class="side" aria-label="场景案例目录"><header><strong>阶段与案例</strong><span>${s.cases.length} 项</span></header>${groups}</aside>
  <div class="workpane" data-device-host><div class="mobile-case"><label>阶段<select id="phase-select">${s.groups.map(g=>`<option value="${g.id}">${escape(g.title)}</option>`).join("")}</select></label><label>案例<select id="mobile-select"></select></label></div>
  <div id="case-info"></div><div class="case-actions"><button type="button" class="btn" id="try-stage">${ico("play")} 操作手机</button><button type="button" class="btn outline" id="see-code">${ico("code")} 查看 Kotlin 示例</button></div>
  <div class="preview-bar"><span id="preview-type"></span>${window.phoneOrientationControl()}<a id="open-demo" target="_blank" rel="noopener">独立打开 ${ico("open")}</a></div>
  <div class="device-plinth">${window.phonePreview(frame)}</div><div id="spec"></div><details class="source-group"><summary>场景设计取舍与参考资料</summary><p>${escape(s.design)}</p><ul>${s.sources.map(ref=>`<li><a href="${escape(ref.url)}" target="_blank" rel="noopener">${escape(ref.label)} ${ico("open")}</a></li>`).join("")}</ul></details>
  <div class="case-continue" id="case-continue"></div></div></div>`;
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
  phaseSelect.value=c.group;
  if(caseSelect.dataset.group!==c.group){caseSelect.dataset.group=c.group;caseSelect.innerHTML=s.cases.filter(x=>x.group===c.group).map(x=>`<option value="${x.id}">${escape(x.title)}</option>`).join("");}
  caseSelect.value=c.id;
  root.querySelector("#case-info").innerHTML=`<section class="case-body" aria-labelledby="case-title"><span class="case-phase">${escape(phase.title)}</span><h2 id="case-title">${escape(c.title)}</h2><p>${escape(c.intent)}</p><div class="how"><strong>${c.preview==="native"?"验证方式":"怎么操作"}</strong><p>${escape(c.gesture)}</p></div></section>`;
  root.querySelector("#preview-type").textContent=badge+(c.preview==="native"?" · 关联入口":"");
  root.querySelector("#spec").innerHTML=`<section class="readbox"><h2>实现与验收</h2><dl><div><dt>动效</dt><dd>${escape(c.motion)}</dd></div><div><dt>Android</dt><dd>${escape(c.android)}</dd></div><div><dt>边界状态</dt><dd>${escape(c.edge)}</dd></div></dl><a class="text" href="${escape(c.source)}" target="_blank" rel="noopener">${escape(s.sources.find(x=>x.url===c.source)?.label || "设计参考")} ${ico("open")}</a></section>`;
  const ordered=s.groups.flatMap(g=>s.cases.filter(x=>x.group===g.id)),next=ordered[ordered.indexOf(c)+1];
  root.querySelector("#case-continue").innerHTML=(next?`<a class="text" href="${path(s,next)}">下一个案例 · ${escape(next.title)} ${ico("chev")}</a>`:"")+'<a class="text" href="#skill">获取设计 Skill '+ico("chev")+'</a>';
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

 if(dialog.open)dialog.close();
 const s=byId.get(id),newView=r==="scene"&&s?"scene":r==="journey"?"journey":r==="skill"?"skill":"home",caseChange=currentView==="scene"&&newView==="scene"&&sceneId===id;
 currentView=newView;
 if(newView==="scene"){const c=s.cases.find(c=>c.id===caseKey)||s.cases[0];showCase(s,c);document.title=c.title+" · "+s.name+" · Motion Atlas";}
 else if(newView==="journey"){sceneId="";caseId="";window.showCinemaJourney(root,data.cinemaJourney,openCode);document.title="影视全流程 · Motion Atlas";}
 else if(newView==="skill"){showSkill();document.title="使用 Skill · Motion Atlas";}
 else {showHome();document.title="Motion Atlas · Android 场景设计手册";}
 document.querySelectorAll("[data-nav]").forEach(link=>{if(link.dataset.nav===(newView==="skill"?"skill":"home"))link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");});
 if(!caseChange){const saved=newView==="home"&&lastQuery&&lastResult?root.querySelector('[data-result="'+CSS.escape(lastResult)+'"]'):null;
   if(!initial&&saved){saved.focus();}else{if(!initial)root.focus({preventScroll:true});window.scrollTo(0,0);}}

}
document.querySelector(".skip").onclick=e=>{e.preventDefault();root.focus();root.scrollIntoView({block:"start"});};
window.addEventListener("hashchange",()=>route());route(true);
})();
