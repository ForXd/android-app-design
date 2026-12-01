(() => {
  'use strict';
  const media = '../scenes/cinema/media/';
  const films = [
    {title:'潮汐之间', en:'Between Tides', image:'film.jpg', venue:'灯塔放映厅', time:'16:40', no:'01', note:'从灯塔出发，沿着潮线走向入夜的渔港。'},
    {title:'群山来信', en:'Letters from the Ridge', image:'ridge.jpg', venue:'山脚礼堂', time:'18:15', no:'02', note:'循山脊间的足迹，寻找迟到的春天。'},
    {title:'夜航手记', en:'Night Passage', image:'episode-3.jpg', venue:'港湾露台', time:'20:30', no:'03', note:'雨水退去，港湾的灯火引领渔船回家。'}
  ];
  const paths={
    film:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M7 5l3 5m4-5 3 5"/>',
    pin:'<path d="M19 10c0 6-7 11-7 11S5 16 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    ticket:'<path d="M3 6h18v4c-3 0-3 4 0 4v4H3v-4c3 0 3-4 0-4Z"/><path stroke-dasharray="2 2" d="M15 6v12"/>',
    menu:'<path d="M3 6h18M3 12h12M3 18h18"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    back:'<path d="M20 12H5m6-6-6 6 6 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
    folder:'<path d="M3 8V5h7l2 3h9v12H3z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    split:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 4v16"/>',tick:'<path d="m4 12 5 5L20 6"/>',
    up:'<path d="M12 20V4m-6 6 6-6 6 6"/>',down:'<path d="M12 4v16m-6-6 6 6 6-6"/>'
  };
  const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
  const button=(action,label,cls='',attrs='')=>'<button type="button" data-cn="'+action+'" class="'+cls+'" '+attrs+'>'+label+'</button>';
  const mark='<span class="cn-sign" aria-hidden="true">≋</span>';
  const mast=(label,right='')=>'<div class="cn-mast"><span>'+mark+' 海线影展</span>'+(right||'<small>'+label+'</small>')+'</div>';
  const num=n=>String(n+1).padStart(2,'0');
  const art=(i,cls='')=>'<img class="cn-image '+cls+'" alt="" draggable="false" src="'+media+films[i].image+'">';
  const screening=(i)=>'<dl class="cn-screening"><div><dt>放映时间</dt><dd>'+films[i].time+'</dd></div><div><dt>场馆</dt><dd>'+films[i].venue+'</dd></div></dl>';
  const hero=(i,meta,title=films[i].title,sub=films[i].en)=>'<div class="cn-hero">'+art(i)+'<div><small>'+meta+'</small><strong>'+title+'</strong><em lang="en">'+sub+'</em></div></div>';
  const row=(i,action,title=films[i].title,sub=films[i].venue+' · '+films[i].time,sel=false)=>button(action,art(i)+'<span><b>'+title+'</b><small>'+sub+'</small></span>'+icon('arrow'),'cn-row','data-index="'+i+'"'+(sel?' aria-current="true"':''));
  function setup(root, name) {
    const app=document.createElement('section');
    app.className='cn-app cn-'+name;
    app.setAttribute('aria-label','海线影展互动预览');
    root.replaceChildren(app);
    const events=new AbortController();
    return {app,$:s=>app.querySelector(s),
      on:(target,event,fn,opts={})=>target.addEventListener(event,fn,{...opts,signal:events.signal}),
      click(fn){app.addEventListener('click',e=>{const b=e.target.closest('button[data-cn]');if(b&&app.contains(b))fn(b.dataset.cn,Number(b.dataset.index),b);},{signal:events.signal});},
      focus(s){app.querySelector(s)?.focus({preventScroll:true});},
      dispose(){events.abort();app.remove();}
    };
  }
  function move(el,dir=1) {
    if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches||!el.animate)return;
    el.getAnimations().forEach(animation=>animation.cancel());
    el.animate([{transform:'translateX('+dir*15+'px)',opacity:.58},{transform:'none',opacity:1}],{duration:220,easing:'cubic-bezier(.22,.72,.24,1)'});
  }
  const destLabels=['放映','场馆','行程'],destIcons=['film','pin','ticket'];
  function destinations(current,action) {
    return destLabels.map((name,i)=>button(action,icon(destIcons[i])+'<span>'+name+'</span>','cn-destination','data-index="'+i+'"'+(i===current?' aria-current="page"':''))).join('');
  }
  function bottomStacks(root) {
    const ui=setup(root,'bottom');let active=0;
    const stacks=[[],[],[]];
    ui.app.innerHTML=mast('COASTLINE / GUIDE')+'<div class="cn-content"></div><nav class="cn-bottomnav" aria-label="影展主导航"></nav>';
    function draw() {
      const stack=stacks[active],i=stack[0]??0;
      const back=button('back',icon('back')+'返回','cn-back');
      const listings=active===0?[0,1,2]:active===1?[2,0,1]:[0,2];
      const titles=['今日放映','沿岸场馆','我的行程'];
      let body='<div class="cn-headline"><small>'+['DAILY PROGRAMME','VENUE INDEX','MY ITINERARY'][active]+'</small><h3>'+titles[active]+'</h3></div>'+listings.map((j,index)=>{
        if(active===0 && index===0)return button('push',hero(j,'开幕展映 / '+films[j].time)+'<span class="cn-feature-arrow">'+icon('arrow')+'</span>','cn-featured','data-index="'+j+'"');
        return row(j,'push',active===1?films[j].venue:films[j].title,active===1?films[j].title+' · '+films[j].time:films[j].venue+' · '+films[j].time);
      }).join('');
      if(stack.length===1)body=back+hero(i,active===1?'沿岸场馆':'放映场次',active===1?films[i].venue:films[i].title)+button('more',active===1?'查看放映时间':'查看场馆信息','cn-link')+'<p class="cn-note">'+films[i].note+'</p>';
      if(stack.length===1)body+=screening(i);
      if(stack.length===2)body=back+'<div class="cn-pass">'+icon('ticket')+'<small>COASTLINE · 场次信息</small><h3>'+films[i].venue+'</h3><strong>'+films[i].time+'</strong><p>'+films[i].title+' · 放映前 15 分钟入场</p></div>';
      ui.$('.cn-content').innerHTML=body;
      const nav=ui.$('.cn-bottomnav');
      if(!nav.children.length)nav.innerHTML=destinations(active,'destination');
      nav.style.setProperty('--cn-active',active);
      [...nav.children].forEach((b,j)=>j===active?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
    }
    ui.click((a,i)=>{let dir=1;const previousItem=stacks[active][0];
      if(a==='destination'){if(i===active)return;dir=i>active?1:-1;active=i;}
      if(a==='push')stacks[active].push(i);
      if(a==='more')stacks[active].push('info');
      if(a==='back'){stacks[active].pop();dir=-1;}
      draw();move(ui.$('.cn-content'),dir);
      if(a==='back')ui.focus(stacks[active].length?'[data-cn=more]':'[data-cn=push][data-index="'+previousItem+'"]');
      else if(a!=='destination')ui.focus('.cn-back');
    });
    draw();return ui.dispose;
  }
  function swipeTabs(root) {
    const ui=setup(root,'tabs');let page=0,gesture=null;
    const days=['周五 06.12','周六 06.13','周日 06.14'];
    const tabId='cn-day-'+(++instance);
    ui.app.innerHTML=mast('SCREENINGS')+'<div class="cn-headline"><small>PROGRAMME</small><h3>放映日历</h3></div><div class="cn-tabbar" role="tablist" aria-label="影展日期">'+days.map((name,i)=>button('day',name,'','role="tab" id="'+tabId+'-'+i+'" aria-controls="'+tabId+'-panel-'+i+'" data-index="'+i+'"')).join('')+'</div><div class="cn-pageport"><div class="cn-pagetrack">'+films.map((f,i)=>'<div role="tabpanel" tabindex="0" id="'+tabId+'-panel-'+i+'" aria-labelledby="'+tabId+'-'+i+'">'+hero(i,f.time+' / '+f.venue)+'<p class="cn-note">'+f.note+'</p>'+screening(i)+'</div>').join('')+'</div></div>';
    const port=ui.$('.cn-pageport'),track=ui.$('.cn-pagetrack'),tabs=[...ui.app.querySelectorAll('[role=tab]')];
    function select(i,focus=false){
      page=Math.max(0,Math.min(days.length-1,i));
      track.style.transform='translateX('+(-100*page)+'%)';
      tabs.forEach((tab,j)=>{tab.setAttribute('aria-selected',String(j===page));tab.tabIndex=j===page?0:-1;track.children[j].inert=j!==page;track.children[j].setAttribute('aria-hidden',String(j!==page));});
      ui.$('.cn-tabbar').style.setProperty('--cn-active',page);
      if(focus)tabs[page].focus({preventScroll:true});
    }
    ui.click((_,i)=>select(i,true));
    ui.on(ui.$('.cn-tabbar'),'keydown',e=>{const keys={ArrowLeft:Math.max(0,page-1),ArrowRight:Math.min(2,page+1),Home:0,End:2};if(e.key in keys){e.preventDefault();select(keys[e.key],true);}});
    ui.on(port,'pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;gesture={x:e.clientX,id:e.pointerId};port.setPointerCapture(e.pointerId);track.classList.add('cn-dragging');});
    ui.on(port,'pointermove',e=>{if(!gesture||e.pointerId!==gesture.id)return;let delta=e.clientX-gesture.x;if(page===0&&delta>0||page===2&&delta<0)delta*=.2;delta=Math.max(-port.clientWidth,Math.min(port.clientWidth,delta));track.style.transform='translateX(calc('+(-100*page)+'% + '+delta+'px))';});
    const end=(e,cancel)=>{if(!gesture||e.pointerId!==gesture.id)return;const delta=e.clientX-gesture.x;gesture=null;track.classList.remove('cn-dragging');select(page+(cancel||Math.abs(delta)<port.clientWidth*.18?0:delta<0?1:-1));};
    ui.on(port,'pointerup',e=>end(e,false));ui.on(port,'pointercancel',e=>end(e,true));ui.on(port,'lostpointercapture',e=>end(e,true));select(0);
    return ui.dispose;
  }
  let instance=0;
  function sideDrawer(root){
    const ui=setup(root,'drawer');let current=0,opened=false;
    const sections=['全景放映','沿岸单元','山野单元'],ids=[[0,1,2],[0,2],[1]];
    const drawerId='cn-drawer-'+(++instance);
    ui.app.innerHTML='<div class="cn-drawerpage">'+mast('',button('open',icon('menu')+'目录','cn-ghost','aria-expanded="false" aria-controls="'+drawerId+'"'))+'<div class="cn-content"></div></div><div class="cn-scrim" hidden></div><div class="cn-drawerpane" id="'+drawerId+'" role="dialog" aria-label="影展目录" inert><div class="cn-mast"><span>'+mark+' 影展目录</span>'+button('close',icon('close'),'cn-icon','aria-label="关闭目录"')+'</div><p class="cn-menu-caption">节目单元</p>'+sections.map((s,i)=>button('section',icon(['grid','sun','pin'][i])+'<span>'+s+'</span><small>'+num(ids[i].length-1)+'</small>','cn-draweritem','data-index="'+i+'"')).join('')+'</div>';
    const pane=ui.$('.cn-drawerpane'),page=ui.$('.cn-drawerpage'),scrim=ui.$('.cn-scrim'),trigger=ui.$('[data-cn=open]');
    function draw(){ui.$('.cn-content').innerHTML=hero(ids[current][0],sections[current],sections[current],['Panorama','By the Sea','In the Hills'][current])+'<div class="cn-schedule">'+ids[current].map(i=>'<p><time>'+films[i].time+'</time><b>'+films[i].title+'</b></p>').join('')+'</div>';pane.querySelectorAll('[data-cn=section]').forEach((b,i)=>i===current?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));}
    function show(open){opened=open;ui.app.classList.toggle('cn-open',open);pane.inert=!open;page.inert=open;scrim.hidden=!open;trigger.setAttribute('aria-expanded',String(open));(open?pane.querySelector('[aria-current]'):trigger).focus({preventScroll:true});}
    ui.click((a,i)=>{if(a==='section'){current=i;draw();move(ui.$('.cn-content'));}show(a==='open');});
    ui.on(scrim,'click',()=>show(false));ui.on(ui.app,'keydown',e=>{if(!opened)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();show(false);}else if(e.key==='Tab'){const all=[...pane.querySelectorAll('button')];if(e.shiftKey&&document.activeElement===all[0]||!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();(e.shiftKey?all.at(-1):all[0]).focus();}}});
    draw();return ui.dispose;
  }
  function adaptiveRail(root){
    const ui=setup(root,'rail');let active=0,compact=null;
    ui.app.innerHTML=mast('',button('format',icon('split')+'<span>切换布局</span>','cn-ghost'))+'<div class="cn-workspace"><nav aria-label="场刊栏目" class="cn-railnav">'+destinations(0,'section')+'</nav><div class="cn-railcontent"></div></div>';
    const nav=ui.$('.cn-railnav'),body=ui.$('.cn-railcontent');
    function layout(){const narrow=compact??(ui.app.clientWidth<400);ui.app.dataset.format=narrow?'narrow':'wide';ui.$('[data-cn=format] span').textContent=narrow?'切换侧栏':'切换底栏';}
    function draw(){const i=[1,0,2][active];body.innerHTML=hero(i,['放映 / 精选影片','场馆 / 今日开放','行程 / 下一场'][active],active===1?films[i].venue:films[i].title)+'<div class="cn-ledger"><small>'+films[i].venue+'</small><strong>'+films[i].time+'</strong></div>';[...nav.children].forEach((b,i)=>i===active?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));nav.style.setProperty('--cn-active',active);}
    ui.click((a,i)=>{if(a==='format'){compact=ui.app.dataset.format!=='narrow';layout();}else{const d=i>active?1:-1;active=i;draw();move(body,d);}});
    const observer=new ResizeObserver(layout);observer.observe(ui.app);draw();layout();return ()=>{observer.disconnect();ui.dispose();};
  }
  function listDetail(root) {
    const ui=setup(root,'split');let selected=null,forceSingle=false;
    ui.app.innerHTML=mast('',button('layout',icon('split')+'<span>单栏查看</span>','cn-ghost'))+'<div class="cn-columns"><div class="cn-master"><div class="cn-headline"><small>VENUE INDEX</small><h3>场馆索引</h3></div><figure class="cn-folder-cover">'+art(0)+'<figcaption>海线 / 三处放映场地</figcaption></figure>'+films.map((_,i)=>row(i,'item',films[i].venue,films[i].title)).join('')+'</div><div class="cn-detail"></div></div>';
    const detail=ui.$('.cn-detail');
    function draw(){const narrow=forceSingle||ui.app.clientWidth<420;
      ui.app.dataset.format=narrow?'narrow':'wide';ui.app.dataset.selected=selected===null?'none':'yes';
      ui.$('[data-cn=layout]').hidden=ui.app.clientWidth<420;ui.$('[data-cn=layout] span').textContent=forceSingle?'双栏查看':'单栏查看';
      ui.app.querySelectorAll('[data-cn=item]').forEach((b,i)=>selected===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
      detail.innerHTML=selected===null?'<div class="cn-detail-empty">'+icon('pin')+'<p>选择场馆，查看放映安排</p></div>':button('back',icon('back')+'场馆列表','cn-back')+hero(selected,'场馆 / '+films[selected].no,films[selected].venue,films[selected].en)+'<p class="cn-note">'+films[selected].time+' 放映《'+films[selected].title+'》</p>'+screening(selected);
    }
    ui.click((a,i)=>{if(a==='layout')forceSingle=!forceSingle;
      if(a==='item'){selected=i;draw();move(detail);if(ui.app.dataset.format==='narrow')ui.focus('[data-cn=back]');return;}
      if(a==='back'){const old=selected;selected=null;draw();ui.focus('[data-cn=item][data-index="'+old+'"]');return;}
      draw();});
    let lastWidth=ui.app.clientWidth;const obs=new ResizeObserver(()=>{const width=ui.app.clientWidth;if((width<420)!==(lastWidth<420))draw();lastWidth=width;});obs.observe(ui.app);
    draw();return ()=>{obs.disconnect();ui.dispose();};
  }
  const folders={
    root:{label:'档案',en:'Archive',children:['coast','mountain']},
    coast:{label:'海岸',en:'Coast',children:['tide','harbour']},
    mountain:{label:'山野',en:'Highlands',children:['ridge']},
    tide:{label:'潮汐之间',en:'Between Tides',film:0},
    harbour:{label:'夜航手记',en:'Night Passage',film:2},
    ridge:{label:'群山来信',en:'Letters from the Ridge',film:1}
  };
  function breadcrumbs(root){
    const ui=setup(root,'crumbs');let path=['root','coast'];const positions=new Map();
    ui.app.innerHTML=mast('FILM ARCHIVE')+'<nav class="cn-crumbbar" aria-label="档案位置"></nav><div class="cn-archive"></div>';
    function draw(){const current=folders[path.at(-1)];ui.$('.cn-crumbbar').innerHTML=path.map((k,i)=>(i?'<i aria-hidden="true">/</i>':'')+(i===path.length-1?'<span aria-current="page">'+folders[k].label+'</span>':button('ancestor',folders[k].label,'','data-index="'+i+'"'))).join('');
      const content=ui.$('.cn-archive');
      content.innerHTML=current.children?'<div class="cn-headline"><small>FILM ARCHIVE</small><h3>'+current.label+'</h3><em>'+current.en+'</em></div><figure class="cn-folder-cover">'+art(path.at(-1)==='mountain'?1:0)+'<figcaption>'+current.children.length+' 件馆藏</figcaption></figure>'+current.children.map((key,i)=>{const c=folders[key];return button('child',(c.film!=null?art(c.film):icon('folder'))+'<span><b>'+c.label+'</b><small>'+c.en+'</small></span>'+icon('arrow'),'cn-row','data-index="'+i+'"');}).join(''):hero(current.film,'影展档案 / 作品')+'<p class="cn-note">'+films[current.film].note+'</p>'+button('up',icon('back')+'返回'+folders[path.at(-2)].label,'cn-back');
    }
    ui.click((a,i)=>{if(a==='child'){positions.set(path.join('/'),i);path.push(folders[path.at(-1)].children[i]);draw();move(ui.$('.cn-archive'));ui.focus(folders[path.at(-1)].children?'[data-cn=child]':'[data-cn=up]');}else{path=path.slice(0,a==='up'?-1:i+1);draw();move(ui.$('.cn-archive'),-1);ui.focus('[data-cn=child][data-index="'+(positions.get(path.join('/'))??0)+'"]');}});
    draw();return ui.dispose;
  }
  function stepRoute(root) {
    const ui=setup(root,'steps');let step=0,show=0,seat=null;
    const slots=['16:40','20:30'],seats=['A1','A2','A3','A4','B1','B2','B3','B4'];
    const taken=[[2,6],[0,4]];
    ui.app.innerHTML=mast('FESTIVAL PASS')+'<div class="cn-stepbar" aria-label="入场行程步骤"></div><div class="cn-stepbody"></div>';
    function draw(){
      ui.$('.cn-stepbar').innerHTML=['选场','选座','核对'].map((s,i)=>'<span '+(i===Math.min(step,2)?'aria-current="step"':'')+' class="'+(i<=step?'cn-complete':'')+'"><i>'+ (step>i?'✓':num(i))+'</i>'+s+'</span>').join('');
      let body='';
      if(!step)body='<div class="cn-headline"><small>SCREENING</small><h3>选择入场场次</h3></div><figure class="cn-folder-cover">'+art(show*2)+'<figcaption>'+films[show*2].venue+'</figcaption></figure>'+slots.map((t,i)=>button('show','<time>'+t+'</time><span>'+films[i*2].title+'<small>'+films[i*2].venue+'</small></span>'+icon(show===i?'tick':'film'),'cn-slot','data-index="'+i+'" aria-pressed="'+(show===i)+'"')).join('');
      if(step===1)body='<div class="cn-headline"><small>'+slots[show]+' / '+films[show*2].venue+'</small><h3>选一个座位</h3></div><div class="cn-screenline">银幕</div><div class="cn-seats">'+seats.map((s,i)=>button('seat',s,'','data-index="'+i+'" aria-label="座位 '+s+'" aria-pressed="'+(seat===i)+'"'+(taken[show].includes(i)?' disabled title="此座已占用"':''))).join('')+'</div>';
      if(step>=2)body='<div class="cn-ticket"><div><small>'+(step===2?'核对入场行程':'已生成入场行程')+'</small><h3>'+films[show*2].title+'</h3><p>'+films[show*2].venue+' · 座位 '+seats[seat]+'</p><strong>'+slots[show]+'</strong></div><i aria-hidden="true"></i></div>';
      let footer='';
      if(step>0&&step<3)footer+=button('prev',icon('back')+'上一步','cn-back');
      footer+=button(step===3?'reset':'next',step===3?'重新安排':step===0?'选择座位':step===1?'核对行程':'生成行程','cn-primary',step===1&&seat==null?'disabled':'');
      ui.$('.cn-stepbody').innerHTML=body+'<div class="cn-stepfoot">'+footer+'</div>';
    }
    ui.click((a,i)=>{if(a==='show'){show=i;if(taken[show].includes(seat))seat=null;}
      if(a==='seat'&&!taken[show].includes(i))seat=i;
      if(a==='prev')step--;if(a==='next'&&(step!==1||seat!==null))step++;if(a==='reset'){step=0;seat=null;show=0;}
      draw();
      if(a==='seat'||a==='show')ui.focus('[data-cn="'+a+'"][data-index="'+i+'"]');
      else{move(ui.$('.cn-stepbody'),a==='prev'?-1:1);ui.focus(step===0?'[data-cn=show][aria-pressed=true]':step===1?'[data-cn=seat]:not(:disabled)':step===2?'[data-cn=next]':'[data-cn=reset]');}
    });
    draw();return ui.dispose;
  }
  function collapsingBar(root) {
    const ui=setup(root,'collapse');
    const notes=[['涨潮之后','灯塔将第一道光投向海面。水位上升，岸边的石阶一层层浸入薄雾。'],['滩涂露面','在河口停留片刻，观察细小的支流如何划过湿润的沙地。'],['山脊上的风','翻过山口，山脚礼堂的屋顶从林荫间露出。'],['驶回港湾','夜幕降临，渔船依次穿过暖黄色的灯影，回到泊位。']];
    ui.app.innerHTML='<div class="cn-readhead">'+mast('FIELD NOTES')+'</div><div class="cn-scrollpage" role="region" tabindex="0" aria-label="沿岸手记，可滚动阅读"><div class="cn-journalbar"><b>沿岸手记</b><span>FIELD NOTES</span></div>'+notes.map(([t,p],i)=>'<article class="cn-note-page">'+art([0,0,1,2][i])+'<small>随行笔记 / '+num(i)+'</small><h3>'+t+'</h3><p>'+p+'</p></article>').join('')+'</div><div class="cn-readfoot">'+button('up',icon('up')+'上一段','cn-back')+'<output aria-label="当前段落"></output>'+button('down','下一段'+icon('down'),'cn-back')+'</div>';
    const scroll=ui.$('.cn-scrollpage'),bar=ui.$('.cn-journalbar'),entries=[...ui.app.querySelectorAll('article')];let last=0,offset=0,section=0;
    function sync(){const y=Math.max(0,scroll.scrollTop);offset=Math.max(0,Math.min(bar.offsetHeight,offset+y-last));last=y;if(y<1)offset=0;bar.style.transform='translateY('+(-offset)+'px)';
      section=Math.max(0,entries.findLastIndex(e=>e.offsetTop<=y+bar.offsetHeight+10));if(y+scroll.clientHeight>=scroll.scrollHeight-1)section=entries.length-1;
      ui.$('output').textContent=num(section)+' / 04';ui.$('[data-cn=up]').disabled=!section && y===0;ui.$('[data-cn=down]').disabled=section===entries.length-1;
    }
    ui.on(scroll,'scroll',sync,{passive:true});
    ui.click(a=>{const i=Math.min(3,Math.max(0,section+(a==='up'?-1:1)));scroll.scrollTo({top:i?entries[i].offsetTop-bar.offsetHeight:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
    sync();return ui.dispose;
  }
  function predictiveBack(root) {
    const ui=setup(root,'predict');
    let detail=true,drag=null,progress=0,timer=0,settling=false,manual=false,reopenFocus=false;
    ui.app.innerHTML=mast('FIELD PASS')+'<div class="cn-backstage"><div class="cn-under"><small>COASTLINE / PROGRAMME</small><h3>海岸场次</h3>'+row(0,'reopen')+'</div><div class="cn-toproute"><div class="cn-edgetrack" aria-hidden="true"><i></i></div>'+hero(0,'正在查看 / 放映详情')+'<p class="cn-note">海岬灯塔 · 灯塔放映厅 · 16:40</p></div></div><div class="cn-edgefoot"><output aria-live="polite">放映详情</output><div></div></div>';
    const page=ui.$('.cn-toproute'),under=ui.$('.cn-under'),stage=ui.$('.cn-backstage'),controls=ui.$('.cn-edgefoot>div');
    function reflect(value){progress=Math.max(0,Math.min(1,value));page.style.setProperty('--cn-progress',progress);under.style.setProperty('--cn-progress',progress);}
    function toolbar(){
      controls.innerHTML=!detail?'':manual?button('cancel','取消预览','cn-back')+button('commit','确认返回','cn-primary'):button('preview','预览返回','cn-back')+button('commit',icon('back')+'返回场次','cn-primary');
      ui.$('output').textContent=!detail?'海岸场次':manual?'正在预览场次':'放映详情';
      under.inert=detail;
    }
    function settle(commit){
      clearTimeout(timer);drag=null;manual=false;settling=true;page.classList.remove('cn-follow');under.classList.remove('cn-follow');reflect(commit?1:0);
      const finish=()=>{
        settling=false;detail=!commit;page.hidden=!detail;page.inert=!detail;toolbar();
        if(commit)ui.focus('[data-cn=reopen]');else if(reopenFocus)ui.focus('[data-cn=preview]');
        reopenFocus=false;
      };
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();else timer=setTimeout(finish,205);
    }
    ui.click((a)=>{
      if(a==='reopen'){clearTimeout(timer);settling=false;detail=true;page.inert=false;page.hidden=false;reflect(0);toolbar();move(page);ui.focus('[data-cn=preview]');}
      if(a==='preview'){clearTimeout(timer);settling=false;manual=true;reflect(.43);toolbar();ui.focus('[data-cn=cancel]');}
      if(a==='cancel'||a==='commit'){reopenFocus=true;settle(a==='commit');}
    });
    ui.on(stage,'pointerdown',e=>{const bounds=stage.getBoundingClientRect();if(!e.isPrimary||e.button!==0||!detail||e.clientX-bounds.left>42)return;
      clearTimeout(timer);settling=false;const visible=new DOMMatrixReadOnly(getComputedStyle(page).transform).m41/(bounds.width*1.04);
      drag={id:e.pointerId,start:e.clientX-visible*bounds.width,w:bounds.width};manual=false;page.classList.add('cn-follow');under.classList.add('cn-follow');reflect(visible);stage.setPointerCapture(e.pointerId);});
    ui.on(stage,'pointermove',e=>{if(drag&&e.pointerId===drag.id)reflect((e.clientX-drag.start)/drag.w);});
    function end(e,canceled){if(!drag||e.pointerId!==drag.id)return;settle(!canceled&&progress>=.42);}
    ui.on(stage,'pointerup',e=>end(e,false));ui.on(stage,'pointercancel',e=>end(e,true));ui.on(stage,'lostpointercapture',e=>end(e,true));
    ui.on(ui.app,'keydown',e=>{if(e.key==='Escape'&&(manual||drag||settling)){e.preventDefault();reopenFocus=true;settle(false);}});
    reflect(0);toolbar();return ()=>{clearTimeout(timer);ui.dispose();};
  }
  const records=films.flatMap((f,i)=>[
    {type:'影片',name:f.title,sub:f.en,term:f.title+' '+f.en+' '+f.venue+' 海线',i},
    {type:'场馆',name:f.venue,sub:f.time+' / '+f.title,term:f.venue+' '+f.title+' 海线',i}
  ]);
  function searchRoute(root){
    const ui=setup(root,'searchroute');let selected=null,filter='全部',query='海线',lastTop=0;
    ui.app.innerHTML=mast('FESTIVAL FINDER')+'<div class="cn-searchpage"><div class="cn-headline"><small>FESTIVAL FINDER</small><h3>搜索影展</h3></div><label class="cn-searchfield"><span aria-hidden="true">⌕</span><input type="search" aria-label="搜索影片或场馆" placeholder="搜索影片、场馆或英文片名"></label><div class="cn-searchfilter" aria-label="结果类型">'+['全部','影片','场馆'].map((name,i)=>button('filter',name,'','data-index="'+i+'"')).join('')+'<output aria-live="polite"></output></div><div class="cn-resultlist"></div></div><div class="cn-resultpage" hidden></div>';
    const input=ui.$('input'),list=ui.$('.cn-resultlist'),search=ui.$('.cn-searchpage'),target=ui.$('.cn-resultpage');input.value=query;
    function results(){const term=query.trim().toLowerCase();const matches=records.map((record,index)=>({record,index})).filter(({record})=>(filter==='全部'||record.type===filter)&&record.term.toLowerCase().includes(term));
      ui.$('output').textContent=matches.length+' 项';ui.app.querySelectorAll('[data-cn=filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===filter)));
      list.innerHTML=matches.map(({record:r,index})=>button('result',(r.type==='影片'?art(r.i):icon('pin'))+'<span><small>'+r.type+'</small><b>'+r.name+'</b><small>'+r.sub+'</small></span>'+icon('arrow'),'cn-row','data-index="'+index+'"')).join('')||'<p class="cn-noresult">没有找到匹配项。'+button('clear','清除查询','cn-back')+'</p>';
    }
    function back(){if(selected===null)return;const prev=selected;selected=null;target.hidden=true;search.hidden=false;list.scrollTop=lastTop;move(search,-1);ui.focus('[data-cn=result][data-index="'+prev+'"]');}
    ui.click((a,i)=>{if(a==='filter'){filter=['全部','影片','场馆'][i];results();list.scrollTop=0;}
      if(a==='clear'){query='';input.value='';results();input.focus();}
      if(a==='back')back();
      if(a==='result'){lastTop=list.scrollTop;selected=i;const r=records[i],f=films[r.i];
        target.innerHTML=button('back',icon('back')+'搜索结果','cn-back')+hero(r.i,r.type,r.name,r.type==='影片'?f.en:'Screening venue')+(r.type==='影片'?'<p class="cn-note">'+f.note+'</p>':'<div class="cn-ledger"><small>今日放映 / '+f.title+'</small><strong>'+f.time+'</strong></div>');
        search.hidden=true;target.hidden=false;move(target);ui.focus('[data-cn=back]');}
    });
    ui.on(input,'input',()=>{query=input.value;results();list.scrollTop=0;});ui.on(target,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();back();}});results();return ui.dispose;
  }
  function miniPlayer(root) {
    const ui=setup(root,'miniplayer');
    let chosen=0,expanded=false,progress=0,drag=null,suppress=false,transitionTimer=0;
    const clips=['film','episode-2','episode-3'];
    const titles=['潮起','回流','归岸'],english=['First Light','The Estuary','Homeward'],notes=['海岬灯塔迎来清晨，浪花沿石岸铺开。','退潮显露的沙洲把水道分开，小舟停在浅滩。','渔船驶回雨后的港口，岸边的暖灯穿过薄雾。'];
    ui.app.innerHTML=mast('SCREENING ROOM')+'<div class="cn-minilist"><div class="cn-headline"><small>SCREENING ROOM</small><h3>随身放映室</h3></div>'+hero(0,'海线短片 / 片目')+clips.map((file,i)=>button('clip','<img class="cn-image" alt="" src="'+media+file+'.jpg"><span><b>'+titles[i]+'</b><small>第 '+(i+1)+' 集 · '+(i===0?'00:24':'00:48')+'</small></span>'+icon('film'),'cn-row','data-index="'+i+'"')).join('')+'</div><div class="cn-mini-panel"><div class="cn-mini-grab" tabindex="0" role="button" aria-label="展开播放器" aria-expanded="false"><i></i><span>正在放映</span></div><div class="cn-mini-film"><video preload="none" muted playsinline aria-label="影展短片"></video></div><div class="cn-nowmeta"><small>正在放映</small><b></b><span></span></div>'+button('play','播放','cn-mini-play')+'<div class="cn-mini-track"><output></output><input type="range" value="0" step=".1" min="0" max="24" aria-label="影片进度"></div><p class="cn-mini-summary"></p></div>';
    const panel=ui.$('.cn-mini-panel'),handle=ui.$('.cn-mini-grab'),video=ui.$('video'),range=ui.$('.cn-mini-track input'),list=ui.$('.cn-minilist');
    const setProgress=value=>{progress=Math.max(0,Math.min(1,value));panel.style.setProperty('--expand',progress);};
    function syncOpen(open){clearTimeout(transitionTimer);drag=null;panel.classList.remove('cn-follow');expanded=open;setProgress(+open);panel.dataset.open=String(open);handle.setAttribute('aria-expanded',String(open));handle.setAttribute('aria-label',open?'收起播放器':'展开播放器');panel.querySelector('.cn-mini-track').inert=!open;list.inert=open;}
    function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');}
    function timing(){range.max=Number.isFinite(video.duration)?video.duration:(chosen===0?24:48);range.value=video.currentTime;ui.$('.cn-mini-track output').textContent=clock(video.currentTime)+' / '+clock(Number(range.max));}
    function playing(){ui.$('[data-cn=play]').textContent=video.paused?'播放':'暂停';}
    function choose(i){chosen=i;video.pause();video.src=media+clips[i]+'.mp4';video.poster=media+clips[i]+'.jpg';video.setAttribute('aria-label',titles[i]);ui.$('.cn-nowmeta b').textContent=titles[i];ui.$('.cn-nowmeta span').textContent=english[i];ui.$('.cn-mini-summary').textContent=notes[i];ui.app.querySelectorAll('[data-cn=clip]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));timing();playing();}
    ui.click((a,i)=>{if(a==='clip'){if(i!==chosen)choose(i);syncOpen(true);handle.focus({preventScroll:true});}if(a==='play'){if(video.paused)video.play().catch(()=>{ui.$('[data-cn=play]').textContent='重试播放';});else video.pause();}});
    ui.on(video,'timeupdate',timing);ui.on(video,'loadedmetadata',timing);ui.on(video,'play',playing);ui.on(video,'pause',playing);
    ui.on(range,'input',()=>{if(video.readyState)video.currentTime=Number(range.value);});
    ui.on(handle,'pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;clearTimeout(transitionTimer);suppress=false;drag={y:e.clientY,id:e.pointerId,start:progress};panel.classList.add('cn-follow');handle.setPointerCapture(e.pointerId);});
    ui.on(handle,'pointermove',e=>{if(drag?.id!==e.pointerId)return;const delta=drag.y-e.clientY;if(Math.abs(delta)>5)suppress=true;setProgress(drag.start+delta/Math.max(90,ui.app.clientHeight*.52));});
    function finish(e,cancel){if(drag?.id!==e.pointerId)return;const changed=Math.abs(progress-drag.start)>.22;syncOpen(cancel?expanded:(changed?progress>drag.start:expanded));if(suppress)transitionTimer=setTimeout(()=>{suppress=false;},250);}
    ui.on(handle,'pointerup',e=>finish(e,false));ui.on(handle,'pointercancel',e=>finish(e,true));ui.on(handle,'lostpointercapture',e=>finish(e,true));
    ui.on(handle,'click',()=>{if(!suppress)syncOpen(!expanded);});ui.on(handle,'keydown',e=>{if(['Enter',' ','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();syncOpen(e.key==='ArrowUp'?true:e.key==='ArrowDown'?false:!expanded);}});
    ui.on(ui.app,'keydown',e=>{if(e.key==='Escape'&&(drag||expanded)){e.preventDefault();syncOpen(drag?expanded:false);handle.focus({preventScroll:true});}});
    choose(0);syncOpen(false);return ()=>{clearTimeout(transitionTimer);video.pause();video.removeAttribute('src');video.load();ui.dispose();};
  }
  function venueMap(root){
    const ui=setup(root,'map');const locations=[[30,65],[68,25],[74,70]],world={x:0,y:0};
    let chosen=0,drag=null,open=false;
    const shape='<svg class="cn-map-ink" aria-hidden="true" viewBox="0 0 400 310" preserveAspectRatio="none"><rect width="400" height="310" fill="#a9cace"/><path d="M0 0H400V133C333 89 322 159 272 145S191 208 155 164 101 134 96 178 45 211 0 195Z" fill="#e5e0c9"/><path d="M0 286Q89 240 140 275T275 239 400 228V310H0Z" fill="#b4bf92"/><g fill="none" stroke="#a9b38b" stroke-width="3"><path d="M13 121Q57 101 43 66T118 17m17 5q-35 35-13 62t64 27m20-100q-40 40-4 65t57 37m42-107q-42 48-21 84t55 27"/><path d="M7 112Q48 94 34 61T101 10m96-3q-38 44-6 70t60 45m40-109q-38 51-16 80t53 37"/></g><g fill="none" stroke="#f7f3e9" stroke-width="9"><path d="M-6 167C44 142 91 159 139 121S225 99 245 73 340 40 414 63"/><path d="M80-10C69 46 120 50 131 74s8 61 33 87m117-164c-25 52-10 79 26 102s31 33 33 63"/></g><g fill="none" stroke="#b49a6f" stroke-width="2"><path d="M-6 167C44 142 91 159 139 121S225 99 245 73 340 40 414 63"/><path d="M80-10C69 46 120 50 131 74s8 61 33 87m117-164c-25 52-10 79 26 102s31 33 33 63"/></g><path d="M24 232Q124 202 190 229T386 185" fill="none" stroke="#709aa2" stroke-width="2" stroke-dasharray="4 5"/></svg>';
    ui.app.innerHTML=mast('VENUE MAP')+'<div class="cn-headline"><small>FESTIVAL GROUNDS</small><h3>沿岸放映地图</h3></div><div class="cn-mapview" tabindex="0" role="region" aria-label="场馆地图，可拖动或用方向键移动"><div class="cn-mapworld">'+shape+locations.map(([x,y],i)=>button('pin','<i>'+num(i)+'</i><span>'+films[i].venue+'</span>','cn-pin','data-index="'+i+'" style="left:'+x+'%;top:'+y+'%" aria-label="'+films[i].venue+'"')).join('')+'</div>'+button('center','◎','cn-locate','aria-label="将所选场馆移到中央"')+'</div><div class="cn-mapcard"></div>';
    const view=ui.$('.cn-mapview'),map=ui.$('.cn-mapworld'),card=ui.$('.cn-mapcard');
    function paint(){const dx=Math.max(0,(map.offsetWidth-view.clientWidth)/2),dy=Math.max(0,(map.offsetHeight-view.clientHeight)/2);world.x=Math.min(dx,Math.max(-dx,world.x));world.y=Math.min(dy,Math.max(-dy,world.y));map.style.setProperty('--map-x',world.x+'px');map.style.setProperty('--map-y',world.y+'px');}
    function recenter(){const [x,y]=locations[chosen];world.x=(.5-x/100)*map.offsetWidth;world.y=(.5-y/100)*map.offsetHeight;paint();}
    function draw(){const f=films[chosen];ui.app.querySelectorAll('[data-cn=pin]').forEach((pin,i)=>pin.setAttribute('aria-pressed',String(i===chosen)));card.innerHTML='<div class="cn-maptop">'+art(chosen)+'<span><small>场馆 '+num(chosen)+' / 03</small><b>'+f.venue+'</b><em>'+f.time+' · '+f.title+'</em></span>'+button('expand',open?'收起':'场次','cn-back','aria-expanded="'+open+'"')+'</div>'+(open?'<p class="cn-note">'+f.note+'</p>':'')+'<div class="cn-mapfoot">'+button('prev',icon('back')+'上一站','cn-back',chosen===0?'disabled':'')+button('next','下一站'+icon('arrow'),'cn-back',chosen===2?'disabled':'')+'</div>';}
    ui.click((a,i)=>{if(a==='expand'){open=!open;draw();ui.focus('[data-cn=expand]');return;}if(a!=='center'){chosen=a==='pin'?i:Math.max(0,Math.min(2,chosen+(a==='next'?1:-1)));open=false;draw();if(a!=='pin')ui.focus('[data-cn='+(chosen===0?'next':chosen===2?'prev':a)+']');}recenter();});
    ui.on(view,'pointerdown',e=>{if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,x:world.x,y:world.y};map.classList.add('cn-follow');view.setPointerCapture(e.pointerId);});
    ui.on(view,'pointermove',e=>{if(drag?.id!==e.pointerId)return;world.x=drag.x+e.clientX-drag.sx;world.y=drag.y+e.clientY-drag.sy;paint();});
    function end(cancel){if(!drag)return;if(cancel){world.x=drag.x;world.y=drag.y;}drag=null;map.classList.remove('cn-follow');paint();}
    ui.on(view,'pointerup',()=>end(false));ui.on(view,'pointercancel',()=>end(true));ui.on(view,'lostpointercapture',()=>end(true));
    ui.on(view,'keydown',e=>{if(e.key==='Escape'&&drag){e.preventDefault();end(true);return;}const d={ArrowLeft:[25,0],ArrowRight:[-25,0],ArrowUp:[0,25],ArrowDown:[0,-25]}[e.key];if(d){e.preventDefault();world.x+=d[0];world.y+=d[1];paint();}});
    const observer=new ResizeObserver(paint);observer.observe(view);draw();paint();return ()=>{observer.disconnect();ui.dispose();};
  }
  window.componentDemos??={};
  Object.assign(window.componentDemos,{
    'nav-bottom-stacks':bottomStacks,'nav-swipe-tabs':swipeTabs,'nav-side-drawer':sideDrawer,
    'nav-adaptive-rail':adaptiveRail,'nav-list-detail':listDetail,'nav-breadcrumbs':breadcrumbs,
    'nav-step-route':stepRoute,'nav-collapsing-bar':collapsingBar,
    'nav-predictive-back':predictiveBack,'nav-global-search':searchRoute,
    'nav-mini-player':miniPlayer,'nav-venue-map':venueMap
  });
})();
