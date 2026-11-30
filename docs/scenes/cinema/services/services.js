(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const screen=$('#service');
  const routes={profiles:'观看资料',entitlement:'会员权益',cast:'投屏演练',ad:'片前广告',share:'分享放映进度'};
  const chapters=['潮起','回流','归岸'];
  const lastSecond=ep=>ep===1?23:47;
  const clock=t=>'00:'+Math.floor(t).toString().padStart(2,'0');
  const btn=(id,text,className='secondary',extra='')=>'<button type="button" data-action="'+id+'" class="'+className+'" '+extra+'>'+text+'</button>';
  const lead=(title,text)=>'<h1 tabindex="-1">'+title+'</h1><p class="intro-line">'+text+'</p>';
  const escaped=text=>String(text).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const serviceKey='motion-atlas.cinema.services.v1';
  function read(key){try{return JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{return {};}}
  const stored=read(serviceKey);
  const model={profile:stored.profile==='child'?'child':'adult',member:['active','cancelled'].includes(stored.member)?stored.member:'inactive'};
  function save(){try{localStorage.setItem(serviceKey,JSON.stringify(model));}catch{}}
  function progressFromCinema(){
    const data=read('motion-atlas.cinema.v1');
    const index=Number.isInteger(data.ep)&&data.ep>=0&&data.ep<3?data.ep:0;
    const h=data.history?.[index], t=h&&!h.done&&Number.isFinite(h.t)?Math.min(lastSecond(index+1),Math.max(0,Math.floor(h.t))):0;
    return {ep:index+1,t};
  }
  function filmLink(ep,t){
    const url=new URL('../index.html',location.href);
    url.searchParams.set('ep',String(ep));
    url.searchParams.set('t',String(Math.min(lastSecond(ep),Math.max(0,Math.floor(t)))));
    url.hash='watch';
    return url.href;
  }
  const targetLink=(ep,t,label)=>'<a class="primary" href="'+escaped(filmLink(ep,t))+'">'+label+'</a>';
  let route='',toastTimer;
  function say(text) {clearTimeout(toastTimer);$('#feedback').textContent=text;toastTimer=setTimeout(()=>$('#feedback').textContent='',3600);}
  function focusAction(id) {screen.querySelector('[data-action="'+id+'"]')?.focus({preventScroll:true});}

  // The profile shelf and membership bonus are deliberately local to these rehearsals.
  function profiles(){
    const child=model.profile==='child';
    const films=[['film','潮汐之间','纪录短片'],['ridge','群山来信','山野随笔'],['night','夜航手记','城市漫游']];
    return lead('观看资料','切换成人或少儿资料，看看同一个家庭片架如何呈现不同的作品。这里的资料只对扩展片架生效。')+
      '<div class="profiles" aria-label="选择观看资料">'+
      ['adult','child'].map((type,i)=>btn('profile-'+type,'<span class="avatar" aria-hidden="true">'+(i?'小':'成')+'</span><span><strong>'+(i?'少儿资料':'成人资料')+'</strong><small>'+(i?'家庭精选':'完整片架')+'</small></span>','profile','aria-pressed="'+(model.profile===type)+'"')).join('')+'</div>'+
      '<section class="section"><div class="heading-row"><h2>'+(child?'少儿精选':'成人片架')+'</h2><span class="minor">'+(child?'2':'3')+' 部作品</span></div><ul class="film-strip">'+films.slice(0,child?2:3).map(([img,title,type])=>'<li><img alt="" src="../media/'+img+'.jpg" width="420" height="263"><b>'+title+'</b><small>'+type+'</small></li>').join('')+'</ul>'+
      '<p class="svc-help">'+(child?'少儿片架仅展示本次精选的两部自然题材作品。':'成人片架包含自然、城市等全部题材。')+'</p></section>';
  }
  function entitlement(){
    const active=model.member==='active',cancelled=model.member==='cancelled';
    return lead('会员权益','在本浏览器体验内容授权的开通、取消和恢复。演练免费，无需登录，也不会产生订单。')+
      '<div class="member-banner"><img alt="" src="../media/film.jpg" width="780" height="300"><p>潮汐之间</p><h2>幕后札记</h2></div><section class="section svc-panel"><div class="chips-row"><h2>'+(active?'札记已解锁':'札记已锁定')+'</h2><span class="minor">'+(active?'体验会员生效中':cancelled?'已取消体验':'尚未开通体验')+'</span></div>'+
      (active?'<article class="member-note"><h3>从一条浪线开始</h3><p>先让灯塔停在画面的边缘，再把时间留给潮水。剪辑时保留下每一次退潮的间隙，让海岸的节奏带动三个章节。</p></article>'+
        '<div class="actions">'+btn('cancel-member','取消体验')+'</div><p class="fine">取消后立即收回本页札记的阅读权限，之后可恢复。</p>':
        '<p>此篇拍摄手记在体验会员生效期间开放。主影院样片始终可观看。</p><div class="actions">'+btn(cancelled?'restore-member':'start-member',cancelled?'恢复体验':'模拟开通','primary')+'</div>')+'</section>';
  }

  const cast={phase:'idle',device:'',failedBefore:false,ep:1,t:0,since:0,timer:null};
  const devices={living:'客厅电视',study:'书房投影'};
  function castPosition(){return Math.min(lastSecond(cast.ep),cast.t+(cast.phase==='connected'?(performance.now()-cast.since)/1000:0));}
  function castView(){
    const d=devices[cast.device]||'';
    let content='';
    switch(cast.phase){
      case 'idle':
        content='<h2>本机播放</h2><p>发现模拟接收端后，可观察进度交接与断开恢复。</p><div class="actions">'+btn('discover-devices','搜索模拟设备','primary')+'</div>';break;
      case 'discovering':
        content='<h2>正在搜索设备</h2><p>正在准备本地设备列表…</p><div class="actions">'+btn('cancel-cast','取消搜索')+'</div>';break;
      case 'devices':
        content='<h2>选择接收设备</h2><ul class="device-list">'+Object.entries(devices).map(([k,name])=>'<li class="device"><div><strong>'+name+'</strong><small>'+(k==='study'?'首次连接会模拟失败，可重试。':'可直接连接。')+'</small></div>'+btn('connect-'+k,'连接','secondary','aria-label="连接'+name+'"')+'</li>').join('')+'</ul>';break;
      case 'connecting':
        content='<h2>正在连接'+d+'</h2><p>正在移交影片和播放位置…</p><div class="actions">'+btn('cancel-cast','取消连接')+'</div>';break;
      case 'failed':
        content='<h2>未能连接'+d+'</h2><p>模拟握手超时，已经保留本机进度。</p><div class="actions">'+btn('retry-cast','重试连接','primary')+btn('devices','改选设备')+'</div>';break;
      case 'connected':
        content='<div class="cast-screen"><h2>'+d+' · 模拟接收中</h2><p>《潮汐之间》第 '+cast.ep+' 集 / <span id="remote-time" class="pos">'+clock(castPosition())+'</span></p></div><p>接收端时间会推进。停止投屏可带回当前时间。</p><div class="actions">'+btn('stop-cast','停止投屏','primary')+'</div>';break;
      case 'returned':
        content='<h2>已恢复到本机</h2><p>已接回《潮汐之间》第 '+cast.ep+' 集，进度 <span class="pos">'+clock(cast.t)+'</span>。</p><div class="actions">'+targetLink(cast.ep,cast.t,'从此处本机续播')+btn('discover-devices','再次搜索')+'</div>';break;
    }
    return lead('投屏演练','在页面内练习设备发现、连接失败和接回进度。设备名称与接收端均为模拟，无需访问局域网。')+'<section class="svc-panel">'+content+'</section>';
  }
  function castPhase(phase,focus){
    cast.phase=phase;
    if(route==='cast'){draw();if(focus)focusAction(focus);}
  }
  function findDevices(){
    clearTimeout(cast.timer);
    const pos=cast.phase==='returned'?{ep:cast.ep,t:cast.t}:progressFromCinema();
    Object.assign(cast,pos);cast.failedBefore=false;cast.device='';
    castPhase('discovering','cancel-cast');cast.timer=setTimeout(()=>castPhase('devices','connect-living'),750);
  }
  function connect(device){
    clearTimeout(cast.timer);cast.device=device;castPhase('connecting','cancel-cast');
    cast.timer=setTimeout(()=>{
      if(device==='study'&&!cast.failedBefore){cast.failedBefore=true;castPhase('failed','retry-cast');return;}
      cast.since=performance.now();castPhase('connected','stop-cast');
    },850);
  }

  const ad={phase:'ready',elapsed:0,started:0};
  const adTime=()=>Math.min(8,ad.elapsed+(ad.phase==='playing'?(performance.now()-ad.started)/1000:0));
  function adView(){
    const done=ad.phase==='done'||ad.phase==='skipped',playing=ad.phase==='playing',started=ad.phase!=='ready'&&!done;
    const title=done?'放映即将开始':'在海岸，慢一点。';
    return lead('片前广告','这段 8 秒原创放映预告用于演练片前广告。播放 3 秒后可跳过，也可看完再进入正片。')+
      '<div class="ad-stage" data-playing="'+started+'" data-paused="'+(ad.phase==='paused')+'"><img src="../media/film.jpg" alt="" width="780" height="315"><span class="ad-tag">'+(done?'广告已结束':'原创片前广告')+'</span><h2>'+title+'</h2><p>'+(done?'《潮汐之间》已就绪。':'岸线放映社，邀你在潮声中看一场短片。')+'</p></div>'+
      '<div class="ad-status"><progress max="8" value="'+(done?8:adTime())+'" aria-label="广告播放进度"></progress><output id="ad-clock" aria-live="off">'+(done?ad.phase==='skipped'?'已跳过':'已看完':'剩余 '+Math.ceil(8-adTime())+' 秒')+'</output></div><div class="actions">'+
      (done?targetLink(1,0,'进入正片')+btn('reset-ad','重看广告'):!started?btn('start-ad','播放片前广告','primary'):btn(playing?'pause-ad':'continue-ad',playing?'暂停广告':'继续广告','primary')+btn('skip-ad','跳过广告','secondary',adTime()<3?'disabled':''))+'</div>';
  }
  function pauseAd(){if(ad.phase==='playing'){ad.elapsed=adTime();ad.phase='paused';}}
  function finishAd(skipped){ad.elapsed=adTime();ad.phase=skipped?'skipped':'done';draw();screen.querySelector('.actions a')?.focus({preventScroll:true});say(skipped?'已跳过广告，可以进入正片。':'片前广告放映结束，可以进入正片。');}

  let share=progressFromCinema();
  function shareView(){
    return lead('分享放映进度','从某一集、某一秒邀请别人观看《潮汐之间》。复制或打开链接后，播放器将停在选定的位置。')+
      '<div class="svc-panel share-form"><div><label for="episode">选择剧集</label><select id="episode">'+chapters.map((c,i)=>'<option value="'+(i+1)+'"'+(share.ep===i+1?' selected':'')+'>第 '+(i+1)+' 集 · '+c+'</option>').join('')+'</select></div>'+
      '<div><label for="time">起始时间 <output id="share-time" for="time" class="pos">'+clock(share.t)+'</output></label><input id="time" type="range" min="0" max="'+lastSecond(share.ep)+'" step="1" value="'+share.t+'"></div>'+
      '<div><label for="share-url">放映链接</label><input type="url" id="share-url" readonly value="'+escaped(filmLink(share.ep,share.t))+'"></div><div class="actions">'+
      '<button type="button" class="primary" command="--copy" commandfor="share-url" id="copy">复制链接</button><a id="open-share" class="secondary" href="'+escaped(filmLink(share.ep,share.t))+'">打开播放器</a></div></div>';
  }
  function syncShare(){
    const ep=Number($('#episode').value);
    $('#time').max=lastSecond(ep);
    share={ep,t:Number($('#time').value)};
    $('#share-time').textContent=clock(share.t);
    $('#time').setAttribute('aria-valuetext',clock(share.t));
    $('#share-url').value=filmLink(share.ep,share.t);$('#open-share').href=$('#share-url').value;
    $('#feedback').textContent='';
  }
  async function copy(){
    const field=$('#share-url');if(!field)return;
    try {await navigator.clipboard.writeText(field.value);say('放映链接已复制。');return;}catch{}
    field.focus();field.select();
    try{if(document.execCommand('copy')){$('#copy').focus();say('放映链接已复制。');return;}}catch{}
    say('链接已选中，请使用系统复制操作。');
  }

  function draw(){screen.innerHTML=({profiles,entitlement,cast:castView,ad:adView,share:shareView})[route]();}
  function navigate(focus=false){
    const key=location.hash.slice(1), next=Object.hasOwn(routes,key)?key:'profiles';
    if(route==='ad'&&next!=='ad')pauseAd();
    if(route===next && focus)return;
    route=next;draw();$('#feedback').textContent='';
    document.title='帧间 · '+routes[next];document.querySelectorAll('.service-nav a').forEach(a=>{if(a.hash==='#'+next)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    if(focus){screen.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0);}
  }
  function handle(action){
    if(action==='profile-adult'||action==='profile-child'){model.profile=action==='profile-child'?'child':'adult';save();draw();focusAction(action);say('已切换为'+(model.profile==='child'?'少儿资料。':'成人资料。'));return;}
    if(['start-member','restore-member','cancel-member'].includes(action)){model.member=action==='cancel-member'?'cancelled':'active';save();draw();focusAction(model.member==='active'?'cancel-member':'restore-member');say(model.member==='active'?'札记已解锁。':'已取消体验，札记已锁定。');return;}
    switch(action){
      case 'discover-devices':findDevices();break;
      case 'connect-living':case 'connect-study':connect(action.slice(8));break;
      case 'retry-cast':connect(cast.device);break;
      case 'devices':castPhase('devices','connect-living');break;
      case 'cancel-cast':clearTimeout(cast.timer);castPhase(cast.phase==='discovering'?'idle':'devices',cast.phase==='discovering'?'discover-devices':'connect-living');break;
      case 'stop-cast':cast.t=Math.floor(castPosition());castPhase('returned');screen.querySelector('.actions a').focus({preventScroll:true});say('已接回本机进度。');break;
      case 'start-ad':case 'continue-ad':ad.phase='playing';ad.started=performance.now();draw();focusAction('pause-ad');break;
      case 'pause-ad':pauseAd();draw();focusAction('continue-ad');break;
      case 'skip-ad':if(adTime()>=3)finishAd(true);break;
      case 'reset-ad':ad.phase='ready';ad.elapsed=0;draw();focusAction('start-ad');break;
    }
  }
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-action]');if(b&&!b.disabled)handle(b.dataset.action);});
  document.addEventListener('command',e=>{if(e.command==='--copy'&&e.target.id==='share-url')copy();},true);
  if(!('CommandEvent' in window))document.addEventListener('click',e=>{if(e.target.closest?.('#copy'))copy();});
  screen.addEventListener('input',e=>{if(route==='share'&&['episode','time'].includes(e.target.id))syncShare();});
  screen.addEventListener('change',e=>{if(route==='share'&&e.target.id==='episode')syncShare();});
  window.setInterval(()=>{
    if(route==='cast'&&cast.phase==='connected')$('#remote-time').textContent=clock(castPosition());
    if(route!=='ad'||ad.phase!=='playing')return;
    const t=adTime();if(t>=8){finishAd(false);return;}
    screen.querySelector('progress').value=t;$('#ad-clock').textContent='剩余 '+Math.ceil(8-t)+' 秒';
    const skip=screen.querySelector('[data-action=skip-ad]');if(skip.disabled&&t>=3){skip.disabled=false;say('现在可以跳过广告。');}
  },160);
  document.addEventListener('visibilitychange',()=>{if(document.hidden && ad.phase==='playing'){pauseAd();if(route==='ad')draw();}});
  window.addEventListener('hashchange',()=>navigate(true));
  navigate();
})();
