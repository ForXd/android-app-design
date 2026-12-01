(() => {
  const {groups,items,code} = window.componentLibrary;
  const byId = new Map(items.map(item=>[item.id,item]));
  const $ = id=>document.getElementById(id);
  $("lib-phone").innerHTML=window.phonePreview('<div id="lib-preview"></div>');
  $("lib-orientation").innerHTML=window.phoneOrientationControl();
  const search=$("lib-search"), links=$("lib-links"), list=$("lib-mobile-list"), dialog=$("lib-dialog");
  const first = group=>items.find(item=>item.group===group);
  const aliases={navigation:"nav route tab 导航 路由",feedback:"loading refresh error empty feedback 加载 反馈",controls:"button input menu dialog sheet 按钮 输入 菜单 浮层",content:"layout list gallery 内容 布局 图库"};
  const groupButtons = new Map();
  let active, cleanup;
  search.value=new URLSearchParams(location.search).get("q") || "";
  function matchesText(item,query){
    return [item.title,item.family,item.id,item.sourceTitle,item.context,item.action,groups[item.group],aliases[item.group],item.anchor].join(" ").toLowerCase().includes(query);
  }
  function mount() {
    cleanup?.();
    const node=document.createElement("div");
    node.dataset.demoGroup=active.group;
    node.dataset.demoId=active.id;
    $("lib-preview").replaceChildren(node);
    $("lib-preview").closest(".device-surface").scrollTop=0;
    $("lib-preview").closest(".device-shell").dataset.group=active.group;
    cleanup=window.componentDemos[active.id](node);
  }
  function directory() {
    const query=search.value.trim().toLowerCase();
    const matches=items.filter(item=>query ? matchesText(item,query) : item.group===active.group);
    $("dir-name").textContent=query?"搜索结果":groups[active.group];
    $("dir-count").textContent=matches.length+" 个组件";
    search.closest("aside").dataset.searching=String(Boolean(query));
    links.replaceChildren();list.replaceChildren();
    for(const item of matches){
      const a=document.createElement("a");
      a.href="#"+item.id;a.textContent=item.title;
      if(item.id===active.id)a.setAttribute("aria-current","page");
      links.append(a);
      list.add(new Option(item.title,item.id,false,active.id===item.id));
    }
    if(!matches.length){const p=document.createElement("p");p.textContent="没有匹配的组件，试试「导航」「输入」或「加载」。";links.append(p);}
    for(const [group,a] of groupButtons){
      if(group===active.group)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");
    }
  }
  function render(){
    const key=location.hash.slice(1);
    const initialMatch=!key && search.value && items.find(item=>matchesText(item,search.value.trim().toLowerCase()));
    const item=byId.get(key) || initialMatch || first(Object.hasOwn(groups,key)?key:"navigation");
    if(active===item){directory();return;}
    if(dialog.open)dialog.close();
    active=item;
    document.title=item.title+" · 组件图鉴 · Motion Atlas";
    for(const field of ["title","context","action","motion","pairing","android","family"]){
      $("lib-"+field).textContent=item[field];
    }
    $("lib-source").textContent=item.sourceTitle+" ↗";$("lib-source").href=item.sourceUrl;
    directory();mount();
  }
  $("lib-count").textContent=items.length;
  for(const [key,label] of Object.entries(groups)){
    const a=document.createElement("a"), count=document.createElement("small");
    a.href="#"+key;a.textContent=label;count.textContent=items.filter(item=>item.group===key).length;
    a.append(count);$("lib-groups").append(a);groupButtons.set(key,a);
  }
  $("lib-groups").addEventListener("click",e=>{if(e.target.closest("a")){search.value="";directory();}});
  links.addEventListener("click",e=>{
    if(!e.target.closest("a") || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    search.value="";
    setTimeout(()=>{directory();$("lib-title").focus({preventScroll:true});},0);
  });
  list.onchange=()=>{location.hash=list.value;};
  search.oninput=directory;
  $("lib-reset").onclick=mount;
  $("lib-code").onclick=()=>{
    const file=active.code, src=code[file], lines=src.split("\n");
    const row=lines.findIndex(s=>new RegExp("\\bfun\\s+"+active.anchor+"\\s*\\(").test(s));
    $("code-title").textContent=file.split("/").at(-1);
    $("code-online").href="https://github.com/ForXd/android-app-design/blob/main/"+file+(row<0?"":"#L"+(row+1));
    const mark=document.createElement("mark");
    mark.textContent=lines[row];
    const body=$("code-body");
    if(row>=0)body.replaceChildren(lines.slice(0,row).map(s=>s+"\n").join(""),mark,"\n"+lines.slice(row+1).join("\n"));
    else body.textContent=src;
    $("code-copy").textContent="复制文件";dialog.showModal();
    const pre=body.parentElement;
    pre.scrollTop=0;pre.scrollLeft=0;
    if(row>=0)pre.scrollTop=mark.getBoundingClientRect().top-pre.getBoundingClientRect().top-50;
  };
  $("code-copy").onclick=async()=>{
    const button=$("code-copy");
    try{await navigator.clipboard.writeText(code[active.code]);button.textContent="已复制";}
    catch{const range=document.createRange();range.selectNodeContents($("code-body"));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);button.textContent="源码已选中，可手动复制";}
  };
  $("code-close").onclick=()=>dialog.close();
  dialog.addEventListener("click",e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  addEventListener("hashchange",render);
  render();
})();
