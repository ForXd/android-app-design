(() => {
  'use strict';
  const {groups,items,code}=window.componentLibrary;
  const $=id=>document.getElementById(id);
  const byId=new Map(items.map(item=>[item.id,item]));
  const groupsWithItems=new Map(Object.keys(groups).map(key=>[key,items.filter(item=>item.group===key)]));
  const aliases={
    navigation:'nav route tab 导航 路由',
    feedback:'loading refresh error empty feedback 加载 反馈',
    controls:'button input menu dialog sheet 按钮 输入 菜单 浮层',
    content:'photo image layout list gallery 图片 相册 内容 布局 图库'
  };
  const shortNames={navigation:'导航与路由',controls:'输入与控件',feedback:'加载与反馈',content:'内容与布局'};
  const groupPaths={
    navigation:'<path d="m4 10 16-6-6 16-3-7-7-3Z"/>',
    controls:'<path d="M3 7h5m5 0h8M3 17h10m5 0h3"/><circle cx="10.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
    feedback:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    content:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 16 5-5 4 4 3-3 4 5"/><circle cx="15.5" cy="8.5" r="1"/>'
  };
  const canon=s=>s.normalize('NFKC').toLowerCase();
  const searchIndex=items.map((item,index)=>({
    item,index,title:canon(item.title),family:canon(item.family),
    body:canon([item.id,item.sourceTitle,item.context,item.action,item.motion,item.pairing,item.android,item.anchor,groups[item.group],aliases[item.group]].join(' '))
  }));
  const search=$('lib-search'),links=$('lib-links'),sourceDialog=$('lib-dialog'),browserDialog=$('lib-browse-dialog');
  const drawer=$('lib-directory'),opener=$('lib-open-directory'),mobile=matchMedia('(max-width:760px)');
  const groupButtons=new Map();
  const reset=$('lib-reset');
  let active,cleanup,selecting=false,directoryKey='',resetTimer;
  const query=()=>search.value.trim();
  const allGroups=()=>new URLSearchParams(location.search).get('scope')==='all';

  function find(value) {
    const words=canon(value).trim().split(/\s+/).filter(Boolean);
    if(!words.length)return [];
    return searchIndex.map(({item,index,title,family,body})=>{
      let score=0;
      for(const word of words){
        if(title.includes(word))score+=12;
        else if(family.includes(word))score+=6;
        else if(body.includes(word))score+=1;
        else return null;
      }
      return {item,index,score};
    }).filter(Boolean).sort((a,b)=>b.score-a.score||a.index-b.index).map(hit=>hit.item);
  }
  function href(id,value,all=allGroups()) {
    const url=new URL(location.href);
    if(value)url.searchParams.set('q',value);else url.searchParams.delete('q');
    if(all)url.searchParams.set('scope','all');else url.searchParams.delete('scope');
    url.hash=id;
    return url.pathname+url.search+url.hash;
  }
  function mount(){
    cleanup?.();
    clearTimeout(resetTimer);
    reset.classList.remove('is-reset');
    reset.lastElementChild.textContent='重置';
    const node=document.createElement('div');
    node.dataset.demoGroup=active.group;node.dataset.demoId=active.id;
    $('lib-preview').replaceChildren(node);
    node.closest('.device-surface').scrollTop=0;
    node.closest('.device-shell').dataset.group=active.group;
    cleanup=window.componentDemos[active.id](node);
  }
  function linkRow(item){
    const a=document.createElement('a'),label=document.createElement('span');
    a.href=href(item.id,query());a.dataset.case=item.id;a.setAttribute('aria-label',item.title);
    const term=canon(query()).split(/\s+/).find(word=>word && canon(item.title).includes(word));
    if(term){
      const first=canon(item.title).indexOf(term),end=first+term.length;
      const highlight=document.createElement('mark');
      highlight.textContent=item.title.slice(first,end);
      label.append(item.title.slice(0,first),highlight,item.title.slice(end));
    }else label.textContent=item.title;
    a.append(label);
    if(item===active)a.setAttribute('aria-current','page');
    return a;
  }
  function revealActive(){
    // Scroll only the list, leaving the device and page in place.
    const row=links.querySelector('[aria-current]');
    if(!row || !links.clientHeight)return;
    const box=links.getBoundingClientRect(),item=row.getBoundingClientRect();
    if(item.top<box.top || item.bottom>box.bottom){
      links.scrollTop+=item.top-box.top-(box.height-item.height)/2;
    }
  }
  function updatePager(collection){
    const idx=collection.indexOf(active);
    $('lib-position').textContent=(idx+1)+' / '+collection.length;
    for(const [id,d,word] of [['lib-prev',-1,'上一个案例'],['lib-next',1,'下一个案例']]){
      const a=$(id),item=collection[idx+d];
      if(item){a.href=href(item.id,query());a.dataset.case=item.id;a.removeAttribute('aria-disabled');a.removeAttribute('role');}
      else {a.removeAttribute('href');delete a.dataset.case;a.setAttribute('role','link');a.setAttribute('aria-disabled','true');}
      a.title=item?word+' · '+item.title:word;
      a.setAttribute('aria-label',a.title);
    }
  }
  function directory() {
    const value=query(),groupItems=groupsWithItems.get(active.group);
    const all=allGroups();
    const matches=value?find(value):all?items:groupItems;
    const key=value?'search/'+value+'/'+all:all?'all':'group/'+active.group;
    const previousScroll=links.scrollTop;
    if(directoryKey!==key){
      directoryKey=key;links.replaceChildren();
      const sections=new Map();
      for(const item of matches){
        const name=value||all?groups[item.group]:item.family;
        if(!sections.has(name)){
          const section=document.createElement('div'),heading=document.createElement('h3');
          section.className='lib-link-group';heading.textContent=name;section.append(heading);sections.set(name,section);links.append(section);
        }
        sections.get(name).append(linkRow(item));
      }
      if(!matches.length){
        const empty=document.createElement('div'),title=document.createElement('strong'),hint=document.createElement('p'),clear=document.createElement('button');
        empty.className='lib-empty';title.textContent='没有匹配的组件';hint.textContent='试试「选座」「放大」或产品名「Airbnb」。';
        clear.type='button';clear.textContent='清除搜索';clear.onclick=clearQuery;
        empty.append(title,hint,clear);links.append(empty);
      }
      links.scrollTop=0;
    }else{
      for(const a of links.querySelectorAll('a[data-case]')){
        if(a.dataset.case===active.id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
      }
      links.scrollTop=previousScroll;
    }
    $('dir-name').textContent=value?'搜索结果':all?'全部组件':'本组组件';
    $('lib-scope').hidden=Boolean(value);
    $('lib-scope').textContent=all?'只看本组':'浏览全部';
    $('lib-scope').setAttribute('aria-pressed',String(all));
    $('dir-count').textContent=matches.length+' 项';
    $('lib-clear').hidden=!search.value;
    for(const [key,a] of groupButtons){
      if(key===active.group)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
      a.href=href(key,'',false);
    }
    const ordered=Array.from(links.querySelectorAll('a[data-case]'),el=>byId.get(el.dataset.case));
    updatePager(ordered.includes(active)?ordered:groupItems);
    if(!value || document.activeElement!==search)revealActive();
  }
  function render(){
    const url=new URL(location.href),key=url.hash.slice(1);
    const urlQuery=url.searchParams.get('q')||'';
    if(query()!==urlQuery)search.value=urlQuery;
    const fromSearch=!key&&urlQuery&&find(urlQuery)[0];
    const item=byId.get(key)||fromSearch||groupsWithItems.get(Object.hasOwn(groups,key)?key:'navigation')[0];
    if(item!==active){
      if(sourceDialog.open)sourceDialog.close();
      active=item;document.title=item.title+' · 组件图鉴 · Motion Atlas';
      for(const field of ['title','context','action','motion','pairing','android','family'])$('lib-'+field).textContent=item[field];
      $('lib-mobile-context').querySelector('p').textContent=item.context;
      $('lib-source').textContent=item.sourceTitle+' ↗';$('lib-source').href=item.sourceUrl;
      mount();
    }
    directory();
    if(selecting){
      selecting=false;
      if(browserDialog.open)browserDialog.close();
      const title=$('lib-title');
      title.focus({preventScroll:true});
      const heading=title.closest('.lib-heading');
      const bounds=heading.getBoundingClientRect();
      if(bounds.top<0 || mobile.matches && bounds.top>innerHeight*.32){
        heading.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
  }
  function changeQuery(){
    const url=new URL(location.href),value=query();
    if(value)url.searchParams.set('q',value);else url.searchParams.delete('q');
    // Keep the preview pinned while the user is still comparing possible results.
    if(!url.hash)url.hash=active.id;
    history.replaceState(history.state,'',url);directory();
  }
  function clearQuery(){search.value='';changeQuery();search.focus({preventScroll:true});}
  function adaptDirectory(){
    opener.hidden=!mobile.matches;
    if(!mobile.matches && browserDialog.open)browserDialog.close();
    (mobile.matches?$('lib-browse-body'):$('lib-directory-dock')).append(drawer);
    revealActive();
  }
  $('lib-phone').innerHTML=window.phonePreview('<div id="lib-preview"></div>');
  $('lib-orientation').innerHTML=window.phoneOrientationControl();
  $('lib-count').textContent=items.length;
  for(const [key,label] of Object.entries(groups)){
    const a=document.createElement('a'),name=document.createElement('span'),count=document.createElement('small');
    a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+groupPaths[key]+'</svg>';
    a.dataset.group=key;
    name.textContent=label;name.className='lib-group-full';
    const short=document.createElement('span');short.className='lib-group-short';short.textContent=shortNames[key]||label;
    count.textContent=groupsWithItems.get(key).length;
    a.append(name,short,count);$('lib-groups').append(a);groupButtons.set(key,a);
  }
  opener.onclick=()=>{browserDialog.showModal();revealActive();};
  $('browse-close').onclick=()=>browserDialog.close();
  $('lib-scope').onclick=()=>{
    const url=new URL(location.href);
    if(allGroups())url.searchParams.delete('scope');else url.searchParams.set('scope','all');
    history.replaceState(history.state,'',url);directory();
  };
  $('lib-clear').onclick=clearQuery;search.oninput=changeQuery;
  search.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Escape' && search.value){e.preventDefault();clearQuery();return;}
    const first=links.querySelector('a');
    if(!first)return;
    if(e.key==='ArrowDown'){e.preventDefault();first.focus();}
    if(e.key==='Enter'){e.preventDefault();first.click();}
  });
  links.addEventListener('keydown',e=>{
    if(e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)return;
    const rows=Array.from(links.querySelectorAll('a')),index=rows.indexOf(e.target);
    if(index<0)return;
    const next={ArrowUp:rows[index-1]||search,ArrowDown:rows[index+1],Home:rows[0],End:rows.at(-1)};
    if(Object.hasOwn(next,e.key)){e.preventDefault();next[e.key]?.focus();}
  });
  function selectLink(e){
    const a=e.target.closest('a[data-case],a[data-group]');
    if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();selecting=!!a.dataset.case;
    if(a.href!==location.href)history.pushState(history.state,'',a.href);
    render();
  }
  $('lib-groups').addEventListener('click',selectLink);
  links.addEventListener('click',selectLink);
  document.querySelector('.lib-pager').addEventListener('click',selectLink);
  mobile.addEventListener('change',adaptDirectory);adaptDirectory();
  reset.onclick=()=>{
    mount();
    reset.classList.add('is-reset');
    reset.lastElementChild.textContent='已重置';
    resetTimer=setTimeout(()=>{
      reset.classList.remove('is-reset');
      reset.lastElementChild.textContent='重置';
    },1400);
  };
  $('lib-code').onclick=()=>{
    const file=active.code,src=code[file],lines=src.split('\n');
    const row=lines.findIndex(s=>new RegExp('\\bfun\\s+'+active.anchor+'\\s*\\(').test(s));
    $('code-title').textContent=file.split('/').at(-1);
    $('code-online').href='https://github.com/ForXd/android-app-design/blob/main/'+file+(row<0?'':'#L'+(row+1));
    const body=$('code-body'),mark=document.createElement('mark');
    if(row>=0){mark.textContent=lines[row];body.replaceChildren(lines.slice(0,row).map(s=>s+'\n').join(''),mark,'\n'+lines.slice(row+1).join('\n'));}
    else body.textContent=src;
    $('code-copy').textContent='复制文件';sourceDialog.showModal();
    const pre=body.parentElement;pre.scrollTop=0;pre.scrollLeft=0;
    if(row>=0)pre.scrollTop=mark.getBoundingClientRect().top-pre.getBoundingClientRect().top-50;
  };
  $('code-copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(code[active.code]);$('code-copy').textContent='已复制';}
    catch{const range=document.createRange();range.selectNodeContents($('code-body'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);$('code-copy').textContent='源码已选中，可手动复制';}
  };
  $('code-close').onclick=()=>sourceDialog.close();
  if(!('closedBy' in HTMLDialogElement.prototype))for(const d of [sourceDialog,browserDialog]){
    let beganOutside=false;
    const outside=e=>{const b=d.getBoundingClientRect();return e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom;};
    d.addEventListener('pointerdown',e=>{beganOutside=outside(e);});
    d.addEventListener('pointerup',e=>{if(beganOutside&&outside(e))d.close();beganOutside=false;});
  }
  addEventListener('popstate',render);addEventListener('hashchange',render);render();
})();
