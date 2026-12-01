(() => {
  'use strict';

  const films = {
    tide: { title:'潮汐之间', en:'Between Tides', category:'自然', kind:'纪录短片', image:'film.jpg',
      line:'沿着潮线，看海岸如何醒来，又如何沉入夜色。',
      synopsis:'从海岬灯塔出发，沿退潮显露的沙洲走向入夜的港口。三个短章，将晨昏之间的海岸拼成一部流动的风景志。' },
    ridge: { title:'群山来信', en:'Letters from the Ridge', category:'自然', kind:'山野随笔', image:'ridge.jpg',
      line:'顺着山脊，读一封没有落款的信。',
      synopsis:'日光掠过峰尖，山谷还沉在影子里。一条步道沿山脊展开，把赶路的人带进清晨。' },
    night: { title:'夜航手记', en:'Night Passage', category:'城市', kind:'城市漫游', image:'night.jpg',
      line:'穿过最后一班灯火，把夜色带回岸上。',
      synopsis:'一场夜行从码头启程。船只穿过港湾，岸边的窗口在水面依次亮起，成为夜航时辨认方向的坐标。' }
  };
  const episodes = ['潮起', '回流', '归岸'];
  const shellEpisodePosters = ['film.jpg', 'episode-2.jpg', 'episode-3.jpg'];
  const shellEpisodeNotes = ['海岬灯塔，晨光掠过第一道潮线。', '沙洲显露，小舟沿着退潮的水道缓行。', '雨后的夜港，渔船驶向村落的暖灯。'];
  const pages = { discover:'发现', details:'影片详情', watch:'正在放映', preferences:'播放偏好', library:'我的片库', recovery:'连接与恢复' };
  const paths = {
    lock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    unlock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 7.6-1.7M12 15v2"/>',
    rewind10:'<path d="m10 2-4 4 4 3M7 5.7a8.4 8.4 0 1 1-3.2 6.5"/><text x="12.5" y="16" fill="currentColor" stroke="none" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700">10</text>',
    forward10:'<path d="m14 2 4 4-4 3m3-3.3a8.4 8.4 0 1 0 3.2 6.5"/><text x="11.5" y="16" fill="currentColor" stroke="none" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700">10</text>',
    subs:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M6 10h4m3 0h4M6 14h2m3 0h6"/>',
    skip:'<path d="m5 5 9 7-9 7zM18 6v12"/>',
    play:'<path fill="currentColor" stroke="none" d="M7 4.5v15l12-7.5z"/>',
    pause:'<path stroke-width="3.8" d="M8 5v14M16 5v14"/>',
    sliders:'<path d="M3 7h7m4 0h7M3 17h12m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="17" cy="17" r="2"/>',
    wide:'<rect x="2.5" y="5.5" width="19" height="13" rx="1.5"/>',
    full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
    mini:'<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><rect x="11.5" y="11.5" width="7" height="5" rx=".5"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>', search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
    plus:'<path d="M12 4v16M4 12h16"/>', tick:'<path d="m4 12 5 5 11-11"/>',
    down:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    back:'<path d="m14 6-6 6 6 6"/>'
  };
  const svg = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
  const $ = selector => document.querySelector(selector);
  const button = (key, label, cls='secondary', attrs='') => '<button type="button" class="'+cls+'" data-action="'+key+'" '+attrs+'>'+label+'</button>';
  const link = (page,label,cls='secondary') => '<a class="'+cls+'" href="#'+page+'">'+label+'</a>';
  const esc = str => String(str).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const time = sec => Number.isFinite(sec) ? Math.floor(sec/60).toString().padStart(2,'0')+':'+Math.floor(sec%60).toString().padStart(2,'0') : '--:--';
  const epName = i => '第 '+(i+1)+' 集 · '+episodes[i];
  const validEp = i => Number.isInteger(i) && i>=0 && i<episodes.length;
  const defaultPrefs = {rate:1, captions:false, muted:false, autoplay:false};
  const storageKey = 'motion-atlas.cinema.v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch {}
  const state = {
    film: Object.hasOwn(films, saved.film) ? saved.film : 'tide',
    ep: validEp(saved.ep) ? saved.ep : 0,
    favorites: Array.isArray(saved.favorites) ? [...new Set(saved.favorites.filter(k=>Object.hasOwn(films,k)))] : [],
    prefs: {...defaultPrefs}, history: {}, downloads: {}
  };
  if ([.75,1,1.25,1.5,2].includes(saved.prefs?.rate)) state.prefs.rate = saved.prefs.rate;
  for (const key of ['captions','muted','autoplay']) state.prefs[key] = saved.prefs?.[key] === true;
  episodes.forEach((_,i) => {
    const item = saved.history?.[i];
    if (item && Number.isFinite(item.t) && item.t>=0) state.history[i] = {t:item.t, d:Math.max(0,Number(item.d)||0), at:Number(item.at)||0, done:item.done===true};
    const job = saved.downloads?.[i];
    if (job && Number.isFinite(job.p) && ['fetching','paused','failed','done'].includes(job.status)) state.downloads[i] = {p:Math.min(100,Math.max(0,job.p)),status:job.status};
  });
  function persist() { try {localStorage.setItem(storageKey,JSON.stringify(state));} catch {} }

  const video=$('#video'), player=$('#player'), views=$('#views'), seek=$('#seek'), sheet=$('#sheet');
  let route, mini=false, loadedEp=null, pendingSeek=0, initialPosition=null, wantPlay=false, requestId=0;
  const episodeMedia = [
    {file:'film', length:24, cues:['晨光照亮海岬，浪花拍过礁石。','海浪从灯塔下方涌过。','远处的太阳落在橙红色的天幕中。','灯塔安静地立在崖顶。']},
    {file:'episode-2', length:48, cues:['河口的水道在金色浅滩间蜿蜒。','一枚扇贝壳半浸在浅浅的水纹里。','白色浪线向沙洲推进。','斜阳染亮潮水退去的河口。']},
    {file:'episode-3', length:48, cues:['港口灯火在雨后的水面摇动。','甲板的粗绳旁，一艘渔船泊在码头。','暖色灯影从村庄延伸到港湾。','远处的岸灯映照着船头。']}
  ];
  const mediaCopies = new Map();
  let expectedSource='', converting=false, conversion=0, bufferTimer;
  let problem='', fakeOffline=false, libTab='favorites', filter='全部', query='';
  let toastTimer, lastWrite=-1, sheetOpener=null, sheetBackPending=false, handledHash='', focusOrigin=new Map();
  let scrubbing=false, restoring=false, realTrack=null, fallbackTheater=false, wasBeforeOffline=false;
  const offline = () => fakeOffline || !navigator.onLine;
  const currentPage = () => Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'discover';

  function announce(msg) { clearTimeout(toastTimer); $('#notice').textContent=msg; toastTimer=setTimeout(()=>$('#notice').textContent='',2300); }
  function saveProgress(force=false) {
    if (loadedEp===null || restoring || video.seeking || video.currentSrc!==expectedSource || !Number.isFinite(video.duration) || (!force && lastWrite === Math.floor(video.currentTime))) return;
    const t=video.currentTime, existing=state.history[loadedEp];
    if (t<.2 && !existing && video.paused) return;
    if (existing?.done && t>=video.duration-.2 && !video.ended) return;
    state.history[loadedEp] = {t, d:video.duration, at:Date.now(), done:video.ended};
    lastWrite=Math.floor(t);
    persist();
  }
  function savedAt(i) { const h=state.history[i]; return h && !h.done ? h.t : 0; }

  function recentEpisode() {
    const open = Object.entries(state.history).filter(([,item]) => !item.done && item.t >= .2);
    open.sort((a,b) => b[1].at - a[1].at || Number(b[0] === String(state.ep)) - Number(a[0] === String(state.ep)));
    return open.length ? Number(open[0][0]) : null;
  }
  function progressMeter(item) {
    if (!item || !(item.d > 0)) return '';
    const progress = Math.min(1, Math.max(0, item.t / item.d));
    return '<span class="shell-progress" aria-hidden="true"><i style="transform:scaleX('+progress+')"></i></span>';
  }
  function cards(ids) {
    return '<ul class="movie-grid">'+ids.map(id => {
      const film=films[id];
      const available=id==='tide'?'全 3 集':'即将上映';
      return '<li><button type="button" class="movie poster-'+id+'" data-action="details" data-film="'+id+'">'+
        '<span class="shell-poster"><img width="480" height="320" loading="lazy" src="./media/'+film.image+'" alt="">'+
        '<span class="poster-state">'+available+'</span><span aria-hidden="true" class="poster-title">'+film.en+'</span></span>'+
        '<strong>'+film.title+'</strong><small>'+film.kind+'<i></i>'+film.category+'</small></button></li>';
    }).join('')+'</ul>';
  }
  function filterMovies() {
    const results=$('#search-results');
    const before=new Map([...results.querySelectorAll('.movie')].map(card=>[card.dataset.film,card.getBoundingClientRect()]));
    const ids=Object.keys(films).filter(id => {
      const film=films[id], term=query.trim().toLowerCase();
      return (filter==='全部'||film.category===filter) && (film.title+' '+film.en+' '+film.category+' '+film.kind).toLowerCase().includes(term);
    });
    $('#search-results').innerHTML=ids.length?cards(ids):emptyShelf('没有找到影片','试试其他片名，或查看所有题材。',button('clear-search','清除搜索和筛选'));
    if (before.size && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      results.querySelectorAll('.movie').forEach((card,index)=>{
        const old=before.get(card.dataset.film), now=card.getBoundingClientRect();
        const dx=old?old.left-now.left:0,dy=old?old.top-now.top:7;
        if(dx || dy || !old)card.animate([
          {transform:'translate('+dx+'px,'+dy+'px)',opacity:old?1:.2},
          {transform:'translate(0,0)',opacity:1}
        ],{duration:220,delay:old?0:index*24,easing:'cubic-bezier(.22,.7,.3,1)'});
      });
    }
    $('#count').textContent=ids.length+' 部作品';
    views.querySelectorAll('[data-action=category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===filter)));
  }
  function favoriteLabel() {
    const on=state.favorites.includes(state.film);
    return svg(on?'tick':'plus')+(on?'已加入片单':'加入片单');
  }
  function filmHero(id, detail) {
    const film=films[id], playable=id==='tide';
    const resume=playable?recentEpisode():null;
    const selected=resume??0;
    const seriesFirst=!detail && resume===null;
    const play=playable?button('hero-play',svg('play')+(resume===null?'开始放映':'继续观看'),seriesFirst?'secondary':'primary','data-ep="'+selected+'"'):'';
    const series=button('details',seriesFirst?'查看剧集':'影片详情',seriesFirst?'primary':'secondary','data-film="'+id+'"');
    const favorite=detail?button('favorite',favoriteLabel(),'secondary','aria-pressed="'+state.favorites.includes(id)+'"'):'';
    const actions=detail?play+favorite:seriesFirst?series+play:play+series;
    const resumeCopy=resume===null?'':'<p class="shell-resume">'+progressMeter(state.history[resume])+
      '<span>上次看到 '+epName(resume)+' / '+time(state.history[resume].t)+'</span></p>';
    return '<div class="feature'+(detail?' detail':'')+' hero-'+id+'">'+
      '<img alt="" width="960" height="540" fetchpriority="high" src="./media/'+film.image+'">'+
      '<div class="shell-hero-copy"><p class="meta"><span>'+film.kind+'</span><span>'+(playable?'全 3 集':'海报预告')+'</span></p>'+
      '<h1 tabindex="-1">'+film.title+'</h1><p class="hero-en" lang="en">'+film.en+'</p>'+
      '<p class="hero-copy">'+film.line+'</p>'+resumeCopy+'<div class="actions">'+actions+'</div></div></div>';
  }
  function discover() {
    views.innerHTML='<section class="view shell-discover">'+filmHero('tide',false)+
      '<section class="section discovery"><div class="title-row"><h2>本期片架</h2>'+
      '<search class="search-box"><span>'+svg('search')+'</span><label class="sr" for="search">搜索片名或题材</label>'+
      '<input type="search" id="search" placeholder="搜索片名或题材" value="'+esc(query)+'"></search></div>'+
      '<div class="heading-row"><div class="chips" aria-label="筛选题材">'+['全部','自然','城市'].map(c=>button('category',c,'filter','data-cat="'+c+'" aria-pressed="'+(filter===c)+'"')).join('')+
      '</div><span class="minor" role="status" id="count"></span></div><div id="search-results"></div></section></section>';
    filterMovies();
  }
  function episodesUI(watching=false) {
    return '<div class="episodes shell-episodes">'+episodes.map((name,i)=>{
      const item=state.history[i];
      const active=watching && i===state.ep;
      const status=active?'当前集':item?.done?'已看完':item?.t>=.2?'已看 '+time(item.t):'';
      const art='<span class="episode-still"><img alt="" loading="lazy" width="180" height="100" src="./media/'+shellEpisodePosters[i]+'">'+progressMeter(item)+'</span>';
      const copy='<span class="episode-copy"><small>第 '+(i+1)+' 集'+(status?' / '+status:'')+'</small>'+
        '<strong>'+name+'</strong><span>'+shellEpisodeNotes[i]+'</span></span>';
      return button('episode',art+copy+'<span class="episode-play">'+svg('play')+'</span>','episode-row',
        'data-ep="'+i+'" aria-label="'+epName(i)+(status?'，'+status:'')+'"'+(active?' aria-current="true"':''));
    }).join('')+'</div>';
  }
  function details() {
    const id=state.film,film=films[id],playable=id==='tide';
    views.innerHTML='<section class="view shell-detail"><div class="film-top">'+button('back',svg('back')+'返回','back')+
      '<span class="minor">'+film.category+' / '+film.kind+'</span></div>'+filmHero(id,true)+
      '<div class="detail-columns"><section class="section summary-block"><h2>故事简介</h2><p class="copy">'+film.synopsis+'</p></section>'+
      '<section class="section episode-block"><div class="title-row"><h2>'+(playable?'剧集':'放映信息')+'</h2>'+
      (playable?'<span class="minor">共 3 集</span>':'')+'</div>'+
      (playable?episodesUI():'<p class="copy">现已开放海报与简介。可先加入片单，稍后从片库查看。</p>')+'</section></div></section>';
  }
  function watch() {
    $('#now-episode').textContent=epName(state.ep);
    $('#hud-episode').textContent='潮汐之间 / '+epName(state.ep);
    video.setAttribute('aria-label','潮汐之间，'+epName(state.ep));
    views.innerHTML='<section class="view watch-extras"><section class="section"><h2>选集</h2>'+episodesUI(true)+'</section><section class="section watch-actions"><h2>本集操作</h2><div class="actions">'+button('download',svg('down')+(state.downloads[state.ep]?'查看下载任务':'模拟下载本集'))+button('details','影片详情','secondary','data-film="tide"')+'</div><p class="fine">双击画面左右两侧可后退或前进 10 秒。使用键盘时，按空格播放或暂停，按左右方向键定位。</p></section></section>';
  }
  function opts(values,sel) {return values.map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(sel)?' selected':'')+'>'+t+'</option>').join('');}
  function controlsSettings(prefix) {
    const p=state.prefs, resolution=video.videoWidth?video.videoWidth+' × '+video.videoHeight:'960 × 540';
    function select(key,title,sub,choices,current,disabled=false) {
      const id=prefix+'-'+key;
      return '<li class="set-row"><label for="'+id+'"><b>'+title+'</b><small>'+sub+'</small></label><select id="'+id+'" data-pref="'+key+'"'+(disabled?' disabled':'')+'>'+opts(choices,current)+'</select></li>';
    }
    return '<ul class="settings">'+select('rate','播放速度','应用于当前和后续剧集。',[.75,1,1.25,1.5,2].map(n=>[n,n+' 倍']),p.rate)
      +select('captions','字幕','中文画面描述，可随时开关。',[[0,'关闭'],[1,'简体中文']],Number(p.captions))
      +select('muted','音轨','样片含一条原创环境音乐音轨。',[[0,'原始音轨'],[1,'静音']],Number(p.muted))
      +select('quality','画质','此样片仅提供一个清晰度。',[[0,'原画 · '+resolution]],0,true)
      +'<li class="set-row"><label for="'+prefix+'-auto"><b>自动连播</b><small>本集结束后播放下一集，最后一集结束后停止。</small></label><input type="checkbox" id="'+prefix+'-auto" data-pref="autoplay"'+(p.autoplay?' checked':'')+'></li></ul>';
  }
  function preferences() {
    views.innerHTML='<section class="view shell-panel"><h1 tabindex="-1">播放偏好</h1><p class="lede">下次放映将沿用这些设置。</p>'+controlsSettings('page')+'<div class="actions">'+link('watch','打开播放器','primary')+'</div></section>';
  }
  function tabButton(id,t){return button('library-tab',t,'tab','data-tab="'+id+'" aria-pressed="'+(libTab===id)+'"');}
  function library() {
    views.innerHTML='<section class="view shell-library"><header class="library-head"><h1 tabindex="-1">我的片库</h1>'+
      '<span class="minor">本机收藏与观看记录</span></header><div class="tabset" aria-label="片库分类">'+
      tabButton('favorites','片单')+tabButton('history','观看历史')+tabButton('downloads','下载任务')+'</div><div id="shelf"></div></section>';
    shelf();
  }
  const emptyShelf=(title,copy,action) => '<div class="empty"><svg viewBox="0 0 48 40" class="empty-reel" aria-hidden="true">'+
    '<path d="m5 9 29-6 3 18-29 6zM11 15l4-1m4-1 4-1m4-1 4-1M13 30h30V12" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6"/></svg>'+
    '<h3>'+title+'</h3><p>'+copy+'</p>'+action+'</div>';
  function shelf() {
    const el=$('#shelf'); if(!el)return;
    if (libTab==='favorites') {
      el.innerHTML=state.favorites.length?cards(state.favorites):emptyShelf('片单还是空的',
        '打开一部感兴趣的作品，点「加入片单」。',link('discover','去发现影片'));return;
    }
    if (libTab==='history') {
      const list=Object.entries(state.history).filter(([,item])=>item.done||item.t>=.2).sort((a,b)=>b[1].at-a[1].at);
      el.innerHTML=list.length?'<ul class="list history-list">'+list.map(([key,item])=>{
        const ep=Number(key);
        const meta=item.done?'已看完':'已看 '+time(item.t)+(item.d>0?' / '+time(item.d):'');
        return '<li class="list-row"><span class="history-art"><img width="160" height="90" src="./media/'+shellEpisodePosters[ep]+'" alt="">'+progressMeter(item)+'</span>'+
          '<div class="item-copy"><small>潮汐之间</small><b>'+epName(ep)+'</b><small>'+meta+'</small></div>'+
          button('episode',svg('play')+(item.done?'重新观看':'继续观看'),'secondary','data-ep="'+ep+'"')+'</li>';
      }).join('')+'</ul>':emptyShelf('尚无观看记录','播放影片后，可从这里继续上一次的放映。',link('discover','去发现影片'));return;
    }
    const keys=Object.keys(state.downloads);
    el.innerHTML='<p class="fine">此处演示下载队列的状态变化，不会下载影片或创建离线媒体。</p>'+(keys.length?'<ul class="list">'+keys.map(key=>{
      const i=Number(key), j=state.downloads[i];return '<li class="list-row" data-job="'+i+'"><div class="item-copy"><b>潮汐之间 / '+epName(i)+'</b><small data-job-label></small><progress max="100" aria-label="模拟下载进度"></progress></div><div class="actions">'+(j.status==='failed'?button('retry-job','重试','secondary','data-ep="'+i+'"'):j.status!=='done'?button('toggle-job',j.status==='paused'?'继续':'暂停','secondary','data-ep="'+i+'"')+button('fail-job','模拟失败','secondary','data-ep="'+i+'"'):'')+button('delete-job','删除','danger','data-ep="'+i+'"')+'</div></li>';
    }).join('')+'</ul>':emptyShelf('下载队列为空','在播放器下方选择「模拟下载本集」。',link('watch','前往放映')));
    updateJobsUI();
  }
  function updateJobsUI() {
    views.querySelectorAll('[data-job]').forEach(row=>{
      const j=state.downloads[row.dataset.job]; if(!j)return;
      const status={fetching:offline()?'等待网络':'模拟下载中',paused:'已暂停',failed:'模拟失败，可重试',done:'模拟已完成'}[j.status];
      row.querySelector('[data-job-label]').textContent=status+' / '+j.p+'%';
      row.querySelector('progress').value=j.p;
    });
  }
  function recovery() {
    const actual=!navigator.onLine;
    views.innerHTML='<section class="view shell-panel"><h1 tabindex="-1">连接与恢复</h1><p class="lede">练习离线、播放失败和重试，保留已经观看的位置。</p><div class="network-row"><div><b>浏览器网络</b><small>读取设备报告的连接状态。</small></div><span class="net-status">'+(actual?'离线':'已连接')+'</span></div><div class="network-row"><div><b>模拟离线</b><small>暂停放映，模拟下载等待恢复连接。</small></div>'+button('offline',fakeOffline?'恢复连接':'进入离线','secondary','aria-pressed="'+fakeOffline+'"')+'</div><div class="network-row"><div><b>播放失败演练</b><small>在播放器中显示可重试的错误。</small></div>'+button('interrupt','模拟失败')+'</div><div class="actions">'+link('watch','返回播放器','primary')+button('view-downloads','查看模拟下载','secondary')+'</div></section>';
  }

  function applyPrefs() {
    video.playbackRate=state.prefs.rate;
    video.muted=state.prefs.muted;
    if (realTrack) realTrack.mode=state.prefs.captions?'showing':'disabled';
    $('#hud-rate').textContent=state.prefs.rate+'×';
    $('[data-action=captions]').setAttribute('aria-pressed', String(state.prefs.captions));
  }
  function buildCaptions() {
    if (typeof window.VTTCue!=='function' || !Number.isFinite(video.duration)) return;
    if (!realTrack) realTrack=video.addTextTrack('captions','简体中文 · 画面描述','zh-CN');
    realTrack.mode='hidden';
    for(const cue of Array.from(realTrack.cues || []))realTrack.removeCue(cue);
    const segment=video.duration/4;
    episodeMedia[loadedEp].cues.forEach((line,i)=>realTrack.addCue(new VTTCue(i*segment,(i+1)*segment,line)));
    applyPrefs();
  }
  function setSource(src) {
    expectedSource=new URL(src,location.href).href;
    video.src=expectedSource;
    video.preload='metadata';
    video.load();
  }
  function start(i, playNow, reset=false) {
    if (!validEp(i)) return;
    const old=loadedEp;
    saveProgress(true);
    state.film='tide';state.ep=i;persist();
    if (old!==i || !video.getAttribute('src') || reset || video.error) {
      const resume=initialPosition ?? savedAt(i);
      initialPosition=null;
      conversion++;requestId++;converting=false;restoring=true;scrubbing=false;
      loadedEp=i;pendingSeek=resume;wantPlay=playNow;lastWrite=-1;
      video.pause();
      clearBuffer();
      video.poster='./media/'+episodeMedia[i].file+'.jpg';
      const storyboard='./media/'+episodeMedia[i].file+'-scrub.jpg';
      $('#seek-card').hidden=true;
      $('#seek-card i').style.backgroundImage='url("'+storyboard+'")';
      new Image().src=storyboard;
      setSource(mediaCopies.get(i)?.url || './media/'+episodeMedia[i].file+'.mp4');
      player.dispatchEvent(new Event('cinemaepisode'));
    } else {
      wantPlay=playNow;
      if (video.ended) video.currentTime=0;
    }
    if(playNow && !problem && !offline()) play();
    updatePlayer();
  }
  function play() {
    if (offline() || problem) {updatePlayer();return;}
    if (!video.getAttribute('src')) {start(state.ep,true);return;}
    if (video.ended) video.currentTime=0;
    wantPlay=true;
    const id=++requestId;
    video.play().catch(err=>{
      if(id!==requestId||err.name==='AbortError')return;
      wantPlay=false;
      if (err.name==='NotAllowedError') announce('请点按播放，开始放映。');
      else problem='media';
      updatePlayer();
    });
  }
  function pause() {wantPlay=false;requestId++;saveProgress(true);video.pause();}
  function needsSeekableCopy(target) {
    return target>.15 && !expectedSource.startsWith('blob:') && /^https?:$/.test(location.protocol) &&
      (!video.seekable.length || target>video.seekable.end(video.seekable.length-1)+.1);
  }
  async function seekWithLocalCopy(target) {
    pendingSeek=target;
    if(converting)return;
    converting=true;restoring=true;
    const ep=loadedEp, token=++conversion;
    let copy=mediaCopies.get(ep);
    if(!copy) {
      copy={};mediaCopies.set(ep,copy);
      // Small, same-origin episode files can be made seekable on hosts without byte ranges.
      copy.promise=fetch('./media/'+episodeMedia[ep].file+'.mp4').then(response=>{
        if(!response.ok)throw Error('media unavailable');
        return response.blob();
      }).then(blob=>(copy.url=URL.createObjectURL(blob))).catch(err=>{mediaCopies.delete(ep);throw err;});
    }
    try {
      const url=await copy.promise;
      if(token!==conversion || ep!==loadedEp)return;
      setSource(url);
      if(wantPlay && !offline() && !problem)play();
    } catch {
      if(token===conversion){problem='media';restoring=false;updatePlayer();}
    } finally {
      if(token===conversion)converting=false;
    }
  }
  function jump(t) {
    if(!Number.isFinite(t)||!Number.isFinite(video.duration)||offline()||problem)return;
    const target=Math.max(0, Math.min(video.duration,t));
    // A committed seek still counts if the user exits before a native seek or blob load finishes.
    if(loadedEp!==null && video.currentSrc===expectedSource){
      state.history[loadedEp]={t:target,d:video.duration,at:Date.now(),done:false};
      lastWrite=Math.floor(target);persist();
    }
    if(converting||needsSeekableCopy(target)){seekWithLocalCopy(target);return;}
    restoring=false;pendingSeek=0;
    video.currentTime=target;
    updatePlayer();
  }
  function previewSeek(t) {
    if(!Number.isFinite(t) || !Number.isFinite(video.duration) || video.duration<=0) return;
    scrubbing=true;
    seek.value=Math.max(0,Math.min(video.duration,t));
    $('#elapsed').textContent=time(Number(seek.value));
    seek.setAttribute('aria-valuetext',time(Number(seek.value))+'，共 '+time(video.duration));
    seek.style.setProperty('--played',(100*Number(seek.value)/video.duration)+'%');
    const card=$('#seek-card');
    const index=Math.min(11,Math.floor(12*Number(seek.value)/video.duration));
    card.querySelector('i').style.backgroundPosition=(index%4)*100/3+'% '+Math.floor(index/4)*50+'%';
    card.querySelector('span').textContent=time(Number(seek.value));
    card.hidden=false;
  }
  function updatePlayer() {
    const duration=video.duration, t=video.currentTime||0, blocked=offline()||!!problem;
    const ready=Number.isFinite(duration)&&duration>0;
    const playing=!video.paused && !video.ended;
    const playButton=$('[data-action=play]');
    playButton.querySelector('[data-symbol]').innerHTML=svg(playing?'pause':'play');
    playButton.querySelector('.play-word').textContent=playing?'暂停':'播放';
    playButton.setAttribute('aria-label',playing?'暂停播放':'播放');
    playButton.disabled=blocked;
    $('[data-action=mini-toggle]').innerHTML=svg(playing?'pause':'play');
    $('#duration').textContent=ready?time(duration):'--:--';
    if (!scrubbing) {$('#elapsed').textContent=time(t);seek.max=ready?duration:1;seek.value=ready?t:0;seek.style.setProperty('--played',(ready?100*t/duration:0)+'%');seek.setAttribute('aria-valuetext',time(t)+'，共 '+time(duration));}
    seek.disabled=!ready||blocked;
    for (const key of ['rewind','forward','intro']) $('[data-action='+key+']').disabled=!ready||blocked;
    $('[data-action=intro]').hidden=t>=4||video.ended;
    const overlay=$('#screen-overlay'), action=$('#overlay-action');
    let title='',desc='',label='',command='';
    if(offline()) {title='当前离线';desc='连接恢复后，可从刚才的位置继续。';label='连接设置';command='open-recovery';}
    else if(problem) {title='播放暂时中断';desc=problem==='injected'?'模拟的播放故障。重试后将回到原进度。':'媒体暂时无法加载，请检查连接后重试。';label='重试播放';command='retry';}
    else if(video.ended) {
      title=state.ep===episodes.length-1?'本片已放映完毕':'本集已结束';
      desc=state.ep===episodes.length-1?'可以重看本集，或返回发现。':'下一集 / '+episodes[state.ep+1];
      label=state.ep===episodes.length-1?'重播本集':'播放下一集';
      command=state.ep===episodes.length-1?'replay':'next';
    }
    overlay.hidden=!title;player.toggleAttribute('data-overlay',!!title);
    if(title){$('#overlay-title').textContent=title;$('#overlay-desc').textContent=desc;action.textContent=label;action.dataset.action=command;}
  }
  function clearBuffer() {clearTimeout(bufferTimer);$('#buffer').hidden=true;}
  video.addEventListener('waiting',()=>{
    clearBuffer();
    if(!video.paused&&!video.ended)bufferTimer=setTimeout(()=>{
      if(!video.paused&&!video.ended&&!problem&&!offline()&&video.readyState<3)$('#buffer').hidden=false;
    },350);
  });
  for(const event of ['playing','canplay','pause','ended','error','emptied'])video.addEventListener(event,clearBuffer);
  video.addEventListener('seeked',()=>{
    if(video.currentSrc!==expectedSource || converting)return;
    if(video.readyState>=3)clearBuffer();
    if(restoring && Math.abs(video.currentTime-pendingSeek)<.8){restoring=false;pendingSeek=0;}
    saveProgress(true);updatePlayer();
  });
  video.addEventListener('loadedmetadata',()=>{
    if(loadedEp===null||video.currentSrc!==expectedSource||!Number.isFinite(video.duration))return;
    buildCaptions();applyPrefs();
    if(restoring) {
      pendingSeek=Math.max(0,Math.min(pendingSeek,video.duration-.15));
      if(needsSeekableCopy(pendingSeek)){seekWithLocalCopy(pendingSeek);return;}
      if(pendingSeek>.05)video.currentTime=pendingSeek;
      else {restoring=false;pendingSeek=0;}
    }
    updatePlayer();
  });
  video.addEventListener('loadeddata',()=>{if(video.currentSrc===expectedSource && problem==='media' && !video.error)problem='';updatePlayer();});
  video.addEventListener('error',()=>{if(video.currentSrc!==expectedSource || !video.error)return;restoring=false;wantPlay=false;problem='media';updatePlayer();});
  video.addEventListener('timeupdate',()=>{saveProgress();updatePlayer();});
  video.addEventListener('play',updatePlayer);
  video.addEventListener('pause',()=>{saveProgress(true);updatePlayer();});
  video.addEventListener('ended',()=>{
    if(video.currentSrc!==expectedSource||!video.ended||restoring)return;
    saveProgress(true);wantPlay=false;updatePlayer();
    if(state.prefs.autoplay && state.ep<episodes.length-1 && !offline()){
      start(state.ep+1,true);if(route==='watch')watch();announce('已开始'+epName(state.ep));
    }
  });
  seek.addEventListener('input',()=>previewSeek(Number(seek.value)));
  function finishScrub(target){
    scrubbing=false;$('#seek-card').hidden=true;jump(target);
  }
  seek.addEventListener('change',()=>finishScrub(Number(seek.value)));
  function cancelScrub(){scrubbing=false;$('#seek-card').hidden=true;updatePlayer();}
  seek.addEventListener('pointercancel',cancelScrub);
  seek.addEventListener('blur',()=>{if(scrubbing)cancelScrub();});
  player.addEventListener('cinemapreview',e=>previewSeek(e.detail));
  player.addEventListener('cinemacancel',cancelScrub);
  player.addEventListener('cinemaseek',e=>finishScrub(e.detail));
  function exitWatch(){
    pause();exitTheater(true);mini=false;
    navigate('discover');
    views.querySelector('[data-action=hero-play]')?.focus({preventScroll:true});
  }
  function exitTheater(leaving=false) {
    if(document.fullscreenElement===player){document.exitFullscreen().catch(()=>{});return true;}
    if(!fallbackTheater)return false;
    fallbackTheater=false;player.classList.remove('theater');
    if(history.state?.cinemaTheater && !history.state?.cinemaSheet){
      if(leaving){
        const next={...history.state};delete next.cinemaTheater;
        history.replaceState(next,'',location.href);
      }else history.back();
    }
    fullscreenLabel();
    if(!leaving)$('[data-action=fullscreen]').focus({preventScroll:true});
    return true;
  }
  async function fullscreen() {
    if(exitTheater())return;
    if(!document.documentElement.hasAttribute('data-in-device') && player.requestFullscreen){
      try {
        await player.requestFullscreen();
        fullscreenLabel();
        return;
      } catch {
        // Some embedding contexts decline the browser request. Use the player viewport.
      }
    }
    fallbackTheater=true;player.classList.add('theater');
    if(!history.state?.cinemaTheater)history.pushState({...history.state,cinemaTheater:true},'',location.href);
    announce('已进入全屏播放，按 Esc 或再次点击全屏按钮退出。');
    fullscreenLabel();
  }
  function fullscreenLabel() {
    const on=document.fullscreenElement===player||fallbackTheater;
    player.setAttribute('data-immersive',String(on));
    if(document.documentElement.hasAttribute('data-in-device')) {
      parent.postMessage({type:'atlas-device-immersive',active:on},location.origin);
    }
    const b=$('[data-action=fullscreen]');b.setAttribute('aria-label',on?'退出全屏':'全屏播放');b.title=on?'退出全屏':'全屏播放';
  }
  document.addEventListener('fullscreenchange',fullscreenLabel);

  function showSheet(trigger, push=true) {
    if(sheet.open)return;
    sheetOpener=trigger;$('#sheet-body').innerHTML=controlsSettings('sheet');
    if(push)history.pushState({...history.state,cinemaSheet:true},'',location.href);
    if(document.fullscreenElement===player)player.appendChild(sheet);
    sheet.showModal();
  }
  function hideSheet() {
    if(!sheet.open)return;
    if(history.state?.cinemaSheet && !sheetBackPending){sheetBackPending=true;history.back();}
    else if(!sheetBackPending)closeSheetNow();
  }
  function closeSheetNow() {
    sheetBackPending=false;
    if(sheet.open)sheet.close();
    if(sheet.parentElement===player)document.body.appendChild(sheet);
    const target=sheetOpener;sheetOpener=null;
    if(target?.isConnected)target.focus({preventScroll:true});
  }
  sheet.addEventListener('cancel',e=>{e.preventDefault();hideSheet();});
  sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideSheet();}});
  sheet.addEventListener('close',()=>{
    // Some browsers natively close light-dismiss dialogs before our pointer handler.
    if(!sheetBackPending && history.state?.cinemaSheet){sheetBackPending=true;history.back();}
  });

  function networkChanged() {
    $('#offline-strip').hidden=!offline();
    if(offline()) {wasBeforeOffline=!video.paused;pause();}
    else if(wasBeforeOffline){wasBeforeOffline=false;announce('连接已恢复，可以继续播放。');}
    if(route==='recovery')recovery();
    if(route==='library')updateJobsUI();
    updatePlayer();
  }
  window.addEventListener('online',networkChanged);window.addEventListener('offline',networkChanged);

  let coverOrigin=null, coverTransition=null;
  function coverFor(page) {
    if(page==='details')return views.querySelector('.feature.detail > img');
    if(!coverOrigin || page!==coverOrigin.page)return null;
    return coverOrigin.hero ? views.querySelector('.feature > img') :
      views.querySelector('.movie[data-film="'+coverOrigin.film+'"] img');
  }
  function render(focus=false,backward=false,withinTransition=false) {
    const next=currentPage(), previous=route;
    if(!withinTransition && coverTransition){coverTransition.skipTransition();coverTransition=null;}
    const movingCover=coverOrigin && ((previous===coverOrigin.page && next==='details') ||
      (previous==='details' && next===coverOrigin.page));
    if(!withinTransition && movingCover && document.startViewTransition &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches && !mini){
      const source=coverFor(previous);
      if(source){
        const requestedHash=location.hash;
        handledHash=requestedHash;
        source.style.viewTransitionName='cinema-cover';
        let destination;
        const transition=document.startViewTransition(()=>{
          if(location.hash!==requestedHash)return;
          render(focus,backward,true);
          destination=coverFor(next);
          if(destination)destination.style.viewTransitionName='cinema-cover';
        });
        coverTransition=transition;
        transition.finished.catch(()=>{}).then(()=>{
          if(coverTransition!==transition)return;
          source.style.removeProperty('view-transition-name');
          destination?.style.removeProperty('view-transition-name');
          coverTransition=null;
        });
        return;
      }
    }
    route=next;handledHash=location.hash;document.title='帧间 · '+pages[next];
    if(next!=='watch' && !mini && (previous==='watch' || !video.paused)){pause();exitTheater(true);fullscreenLabel();}
    if(next==='watch'){
      mini=false;
      if(loadedEp!==state.ep || !video.getAttribute('src'))start(state.ep,false);
    }
    $('#watch-heading').hidden=next!=='watch';
    player.hidden=next!=='watch'&&!mini;
    player.classList.toggle('mini',mini);document.body.classList.toggle('with-mini',mini);
    const ariaPage=next==='watch'||next==='details'?'discover':next;
    document.querySelectorAll('nav a').forEach(a=>{
      if(a.hash==='#'+ariaPage)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    ({discover,details,watch,preferences,library,recovery})[next]();
    $('#offline-strip').hidden=!offline();
    if(focus){
      const anchor=backward?(history.state?.cinemaOrigin || focusOrigin.get(next)):null;
      let target=anchor && [...document.querySelectorAll('button,a')].find(el=>anchor.action ? el.dataset.action===anchor.action && el.classList.contains('movie')===Boolean(anchor.poster) && (el.dataset.film||'')===anchor.film && (el.dataset.ep||'')===anchor.ep : el.getAttribute('href')===anchor.href);
      if(!target)target=next==='watch'?$('#watch-heading h1'):views.querySelector('h1');
      target?.focus({preventScroll:true});
      if (backward && Number.isFinite(anchor?.y)) window.scrollTo({top:anchor.y,behavior:'instant'});
      else if(target && backward)target.scrollIntoView({block:'nearest'});
      else window.scrollTo(0,0);
    }
    updatePlayer();
    document.dispatchEvent(new CustomEvent('cinema-route',{detail:{page:next,previous}}));
  }
  function navigate(page, trigger) {
    if(!Object.hasOwn(pages,page))return;
    // Two taps during the poster transition still represent one navigation.
    if (route !== page && location.hash === '#'+page && coverTransition) return;
    if (trigger && route) {
      const origin={action:trigger.dataset.action,film:trigger.dataset.film||'',ep:trigger.dataset.ep||'',
        href:trigger.getAttribute('href'),poster:trigger.classList.contains('movie'),y:window.scrollY};
      focusOrigin.set(route,origin);
      history.replaceState({...history.state,cinemaOrigin:origin},'');
    }
    if(route===page){render(true);return;}
    const depth=Number(history.state?.cinemaDepth)||0;
    history.pushState({cinemaDepth:depth+1},'','#'+page);render(true);
  }
  function back() {
    if(sheet.open){hideSheet();return;}
    if(exitTheater()){fullscreenLabel();return;}
    if(mini){mini=false;pause();render(true);return;}
    if((Number(history.state?.cinemaDepth)||0)>0){history.back();return;}
    navigate(route==='watch'?'details':'discover');
  }
  window.addEventListener('popstate',()=>{
    const previousHash=handledHash;
    if(fallbackTheater && !history.state?.cinemaTheater){
      fallbackTheater=false;player.classList.remove('theater');fullscreenLabel();
      if(location.hash===previousHash)$('[data-action=fullscreen]').focus({preventScroll:true});
    }else if(!fallbackTheater && history.state?.cinemaTheater && currentPage()==='watch'){
      fallbackTheater=true;player.classList.add('theater');fullscreenLabel();
    }
    if(sheet.open || sheetBackPending)closeSheetNow();
    if(location.hash!==previousHash){mini=false;render(true,true);}
    if(history.state?.cinemaSheet && route==='watch' && !sheet.open)showSheet($('[data-action=settings]'),false);
  });
  window.addEventListener('hashchange',()=>{if(location.hash!==handledHash){if(sheet.open)closeSheetNow();mini=false;render(true);}});
  document.addEventListener('keydown',e=>{
    if(sheet.open || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey)return;
    if(e.key==='Escape' && (fallbackTheater||mini||route==='watch')){e.preventDefault();if(fallbackTheater||mini)back();else if(!document.fullscreenElement)exitWatch();return;}
    if(e.target.closest('input,select,textarea,button,a')||route!=='watch'||offline()||problem)return;
    if(e.key===' '){e.preventDefault();video.paused?play():pause();}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(video.currentTime+(e.key==='ArrowLeft'?-10:10));}
  });
  function switchEpisode(i,trigger) {
    if(!validEp(i))return;
    problem='';start(i,true);navigate('watch',trigger);
  }
  function showDownloads(trigger) {libTab='downloads';navigate('library',trigger);}
  function changeLibraryTab(tab) {
    if(!['favorites','history','downloads'].includes(tab))return;
    const previous=libTab;
    libTab=tab;shelf();
    if(previous!==tab && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const order=['favorites','history','downloads'];
      const from=order.indexOf(tab)>order.indexOf(previous)?12:-12;
      const target=$('#shelf');
      target.getAnimations().forEach(effect=>effect.cancel());
      target.animate([{opacity:.45,transform:'translateX('+from+'px)'},{opacity:1,transform:'none'}],
        {duration:190,easing:'cubic-bezier(.22,.68,.3,1)'});
    }
    views.querySelectorAll('[data-action=library-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===libTab)));
  }
  function refreshJobFocus(i,action) {
    shelf();const list=views.querySelectorAll('[data-action="'+action+'"]');
    const next=[...list].find(b=>Number(b.dataset.ep)===i)||list[0]||views.querySelector('[data-tab=downloads]');next?.focus({preventScroll:true});
  }
  function act(b) {
    const key=b.dataset.action,i=Number(b.dataset.ep);
    switch(key) {
      case 'category': filter=b.dataset.cat;filterMovies();break;
      case 'clear-search': query='';filter='全部';$('#search').value='';filterMovies();$('#search').focus();break;
      case 'details':
        state.film=Object.hasOwn(films,b.dataset.film)?b.dataset.film:'tide';
        coverOrigin=(route==='discover'||route==='library')?{page:route,film:state.film,hero:!!b.closest('.feature')}:null;
        persist();navigate('details',b);break;
      case 'hero-play': switchEpisode(validEp(i)?i:state.ep,b);break;
      case 'episode': switchEpisode(i,b);break;
      case 'favorite': {
        const id=state.film;const added=!state.favorites.includes(id);
        state.favorites=added?[...state.favorites,id]:state.favorites.filter(item=>item!==id);persist();
        b.innerHTML=favoriteLabel();b.setAttribute('aria-pressed',String(added));announce(added?'已加入片单':'已从片单移除');break;
      }
      case 'back': back();break;
      case 'exit-watch': exitWatch();break;
      case 'captions': state.prefs.captions=!state.prefs.captions;applyPrefs();persist();break;
      case 'mini-toggle':
      case 'play': if(video.paused||video.ended)play();else pause();break;
      case 'forward': jump(video.currentTime+10);break;
      case 'rewind': jump(video.currentTime-10);break;
      case 'intro': jump(4);announce('已跳过片头');break;
      case 'replay': problem='';video.currentTime=0;play();break;
      case 'next': if(state.ep<episodes.length-1)switchEpisode(state.ep+1,b);break;
      case 'settings':showSheet(b);break;
      case 'close-sheet':hideSheet();break;
      case 'wide': b.setAttribute('aria-pressed',String(player.classList.toggle('wide')));break;
      case 'fullscreen':fullscreen();break;
      case 'mini': exitTheater(true);fullscreenLabel();mini=true;navigate('discover',b);announce('已切换为页内小窗');break;
      case 'restore': navigate('watch',b);break;
      case 'close-mini': mini=false;pause();render(true);break;
      case 'library-tab':changeLibraryTab(b.dataset.tab);break;
      case 'view-downloads':showDownloads(b);break;
      case 'download':
        if(!state.downloads[state.ep]){state.downloads[state.ep]={p:0,status:'fetching'};persist();announce('已加入模拟下载队列');}
        showDownloads(b);break;
      case 'toggle-job': {
        const job=state.downloads[i];if(!job||job.status==='done')break;
        job.status=job.status==='paused'?'fetching':'paused';persist();refreshJobFocus(i,key);break;
      }
      case 'fail-job':
      case 'retry-job': {
        const job=state.downloads[i];if(!job||job.status==='done')break;
        job.status=key==='retry-job'?'fetching':'failed';persist();
        refreshJobFocus(i,job.status==='failed'?'retry-job':'toggle-job');
        announce(job.status==='failed'?'模拟下载失败，已保留进度':'已从上次进度重新加入队列');break;
      }
      case 'delete-job':delete state.downloads[i];persist();refreshJobFocus(i,key);announce('已移除模拟下载任务');break;
      case 'offline':fakeOffline=!fakeOffline;networkChanged();views.querySelector('[data-action=offline]')?.focus({preventScroll:true});break;
      case 'open-recovery':mini=false;navigate('recovery',b);break;
      case 'interrupt':pause();problem='injected';navigate('watch',b);break;
      case 'retry':problem='';start(state.ep,true,true);announce('正在重新加载');break;
    }
  }
  document.addEventListener('click',e=>{
    if(!(e.target instanceof Element))return;
    const b=e.target.closest('[data-action]');if(b&&!b.disabled){act(b);return;}
    const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    if(a.classList.contains('skip')){e.preventDefault();$('#content').focus();return;}
    const name=a.getAttribute('href')?.slice(1);if(Object.hasOwn(pages,name)){e.preventDefault();navigate(name,a);}
  });
  views.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;filterMovies();}});
  document.addEventListener('change',e=>{
    const input=e.target, key=input.dataset.pref;
    if(!key || !Object.hasOwn(defaultPrefs,key))return;
    if(key==='rate')state.prefs.rate=Number(input.value);
    else if(key==='autoplay')state.prefs.autoplay=input.checked;
    else state.prefs[key]=input.value==='1';
    applyPrefs();persist();announce('播放偏好已保存');
  });
  window.setInterval(()=>{
    if(offline())return;
    let updated=false,completed=false;
    for(const job of Object.values(state.downloads)){
      if(job.status!=='fetching')continue;
      job.p=Math.min(100,job.p+4);updated=true;
      if(job.p===100){job.status='done';completed=true;}
    }
    if(updated){persist();if(route==='library'&&libTab==='downloads'){if(completed)shelf();else updateJobsUI();}}
  },600);
  window.addEventListener('pagehide',()=>saveProgress(true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)saveProgress(true);});
  document.querySelectorAll('[data-symbol]').forEach(el=>el.innerHTML=svg(el.dataset.symbol));

  if(!history.state?.cinemaDepth || history.state?.cinemaSheet || history.state?.cinemaTheater)history.replaceState({cinemaDepth:Number(history.state?.cinemaDepth)||0},'',location.href);
  // Share links are one-time entry positions. Reloads subsequently use normal resume history.
  const entry=new URL(location.href);
  if(entry.hash==='#watch' && (entry.searchParams.has('ep') || entry.searchParams.has('t'))){
    const e=entry.searchParams.get('ep')??'', t=entry.searchParams.get('t')??'';
    if(/^[1-3]$/.test(e) && /^(0|[1-9][0-9]?)$/.test(t) && Number(t)<episodeMedia[Number(e)-1].length){
      state.film='tide';state.ep=Number(e)-1;initialPosition=Number(t);persist();
    }
    entry.searchParams.delete('ep');entry.searchParams.delete('t');
    history.replaceState(history.state,'',entry.href);
  }
  applyPrefs();render();
})();
