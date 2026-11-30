(() => {
  'use strict';

  const films = {
    tide: { title: '潮汐之间', category: '自然', kind: '纪录短片', image: 'film.jpg', line: '一封由海岸写下的、关于时间的信。', synopsis: '沿着潮线，观察浪、雾与礁石在同一片海面上的更替。三个章节从海岸出发，又回到海岸。' },
    ridge: { title: '群山来信', category: '自然', kind: '山野随笔', image: 'ridge.jpg', line: '顺着山脊，读一封没有落款的信。', synopsis: '穿过清晨的山口，一条步道在雾里展开。此作品当前收录海报与故事简介，可加入片单，正片尚未开放。' },
    night: { title: '夜航手记', category: '城市', kind: '城市漫游', image: 'night.jpg', line: '穿过最后一班灯火，把夜色带回岸上。', synopsis: '一场夜行从码头启程，城市的窗口在水面上依次亮起。此作品当前收录海报与故事简介，可加入片单，正片尚未开放。' }
  };
  const episodes = ['潮起', '回流', '归岸'];
  const pages = { discover:'发现', details:'影片详情', watch:'正在放映', preferences:'播放偏好', library:'我的片库', recovery:'连接与恢复' };
  const paths = {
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
  let blobURL='', blobPromise=null, converting=false, conversion=0, bufferTimer;
  let problem='', fakeOffline=false, libTab='favorites', filter='全部', query='';
  let toastTimer, lastWrite=-1, sheetOpener=null, sheetBackPending=false, handledHash='', focusOrigin=new Map();
  let scrubbing=false, restoring=false, realTrack=null, fallbackTheater=false, wasBeforeOffline=false;
  const offline = () => fakeOffline || !navigator.onLine;
  const currentPage = () => Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'discover';

  function announce(msg) { clearTimeout(toastTimer); $('#notice').textContent=msg; toastTimer=setTimeout(()=>$('#notice').textContent='',2300); }
  function saveProgress(force=false) {
    if (loadedEp===null || restoring || !Number.isFinite(video.duration) || (!force && lastWrite === Math.floor(video.currentTime))) return;
    const t=video.currentTime, existing=state.history[loadedEp];
    if (t<.2 && !existing && video.paused) return;
    if (existing?.done && t>=video.duration-.2 && !video.ended) return;
    state.history[loadedEp] = {t, d:video.duration, at:Date.now(), done:video.ended || t >= video.duration-.1};
    lastWrite=Math.floor(t);
    persist();
  }
  function savedAt(i) { const h=state.history[i]; return h && !h.done ? h.t : 0; }

  function cards(ids) {
    return '<ul class="movie-grid">'+ids.map(id => { const f=films[id];return '<li><button class="movie" type="button" data-action="details" data-film="'+id+'"><img width="480" height="300" src="./media/'+f.image+'" alt=""><strong>'+f.title+'</strong><small>'+f.kind+' / '+(id==='tide'?'可观看':'海报预告')+'</small></button></li>'; }).join('')+'</ul>';
  }
  function filterMovies() {
    const ids=Object.keys(films).filter(id => {
      const f=films[id];return (filter==='全部'||f.category===filter) && (f.title+' '+f.category+' '+f.kind).includes(query.trim());
    });
    $('#search-results').innerHTML=ids.length?cards(ids):'<div class="empty"><h3>没有找到影片</h3><p>试试其他片名，或查看所有题材。</p>'+button('clear-search','清除搜索和筛选')+'</div>';
    $('#count').textContent=ids.length+' 部作品';
    views.querySelectorAll('[data-action=category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===filter)));
  }
  function discover() {
    views.innerHTML='<section class="view"><div class="feature"><img alt="" width="960" height="540" fetchpriority="high" src="./media/film.jpg"><p class="meta"><span>纪录短片</span><span>全 3 集</span></p><h1 tabindex="-1">潮汐之间</h1><p class="hero-copy">'+films.tide.line+'</p><div class="actions">'+button('hero-play',svg('play')+(savedAt(state.ep)>0?'继续观看':'开始放映'),'primary')+button('details','影片详情','secondary','data-film="tide"')+'</div></div><section class="section discovery"><div class="title-row"><h2>发现影片</h2><search class="search-box"><span>'+svg('search')+'</span><label class="sr" for="search">搜索片名或题材</label><input type="search" id="search" placeholder="搜索片名或题材" value="'+esc(query)+'"></search></div><div class="heading-row"><div class="chips" aria-label="筛选题材">'+['全部','自然','城市'].map(c=>button('category',c,'filter','data-cat="'+c+'" aria-pressed="'+(filter===c)+'"')).join('')+'</div><span class="minor" role="status" id="count"></span></div><div id="search-results"></div></section></section>';
    filterMovies();
  }
  function episodesUI(watching=false) {
    return '<div class="episodes">'+episodes.map((name,i)=>button('episode',(i+1)+' '+name,'secondary','data-ep="'+i+'" aria-label="'+epName(i)+'"'+(i===state.ep?' aria-current="true"':''))).join('')+'</div><p class="fine">三个章节用于演示选集和续播，均使用同一段原创样片。'+(watching?'各集进度分别保存。':'')+'</p>';
  }
  function favoriteLabel() { const on=state.favorites.includes(state.film);return svg(on?'tick':'plus')+(on?'已加入片单':'加入片单'); }
  function details() {
    const id=state.film, f=films[id], playable=id==='tide';
    views.innerHTML='<section class="view"><div class="film-top">'+button('back',svg('back')+'返回','back')+'<span class="minor">影片详情</span></div><div class="feature detail"><img width="960" height="540" src="./media/'+f.image+'" alt=""><p class="meta"><span>'+f.kind+'</span><span>'+(playable?'全 3 集':'海报预告')+'</span></p><h1 tabindex="-1">'+f.title+'</h1><p class="hero-copy">'+f.line+'</p><div class="actions">'+(playable?button('hero-play',svg('play')+(savedAt(state.ep)>0?'继续观看':'播放样片'),'primary'):'')+button('favorite',favoriteLabel(),'secondary','aria-pressed="'+state.favorites.includes(id)+'"')+'</div></div><div class="body-grid"><section class="section"><h2>故事简介</h2><p class="copy">'+f.synopsis+'</p></section><section class="section"><h2>'+(playable?'剧集':'放映信息')+'</h2>'+(playable?episodesUI():'<p class="copy">开放内容为海报与简介。加入片单后，可从「片库」再次查看。</p>')+'</section></div></section>';
  }
  function watch() {
    $('#now-episode').textContent=epName(state.ep);
    views.innerHTML='<section class="view body-grid"><section class="section"><h2>选集</h2>'+episodesUI(true)+'</section><section class="section"><h2>本集操作</h2><div class="actions">'+button('download',svg('down')+(state.downloads[state.ep]?'查看下载任务':'模拟下载本集'))+button('details','查看详情','secondary','data-film="tide"')+'</div><p class="fine">按空格播放或暂停，左右方向键快退或快进 5 秒。</p></section></section>';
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
    views.innerHTML='<section class="view"><h1 tabindex="-1">播放偏好</h1><p class="lede">设置适用于本浏览器内的放映与续播。</p>'+controlsSettings('page')+'<div class="actions">'+link('watch','打开播放器','primary')+'</div></section>';
  }
  function tabButton(id,t){return button('library-tab',t,'tab','data-tab="'+id+'" aria-pressed="'+(libTab===id)+'"');}
  function library() {
    views.innerHTML='<section class="view"><h1 tabindex="-1">我的片库</h1><p class="lede">片单、播放进度与演示下载保存在当前浏览器。</p><div class="tabset" aria-label="片库分类">'+tabButton('favorites','片单')+tabButton('history','观看历史')+tabButton('downloads','模拟下载')+'</div><div id="shelf"></div></section>';
    shelf();
  }
  const emptyShelf=(title,copy,action) => '<div class="empty"><h3>'+title+'</h3><p>'+copy+'</p>'+action+'</div>';
  function shelf() {
    const el=$('#shelf'); if(!el)return;
    if (libTab==='favorites') {
      el.innerHTML=state.favorites.length?cards(state.favorites):emptyShelf('片单还是空的','在影片详情选择「加入片单」，就能在这里找到它。',link('discover','去发现影片'));return;
    }
    if (libTab==='history') {
      const list=Object.entries(state.history).sort((a,b)=>b[1].at-a[1].at);
      el.innerHTML=list.length?'<ul class="list">'+list.map(([key,h])=>'<li class="list-row"><img width="85" height="53" src="./media/film.jpg" alt=""><div class="item-copy"><b>潮汐之间</b><small>'+epName(+key)+' / '+(h.done?'已看完':time(h.t)+' / '+time(h.d))+'</small></div>'+button('episode',h.done?'重新观看':'继续观看','secondary','data-ep="'+key+'"')+'</li>').join('')+'</ul>':emptyShelf('尚无观看记录','开始播放后，离开页面也会保存本集进度。',link('watch','前往放映'));return;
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
    views.innerHTML='<section class="view"><h1 tabindex="-1">连接与恢复</h1><p class="lede">练习离线、播放失败和重试，保留已经观看的位置。</p><div class="network-row"><div><b>浏览器网络</b><small>读取设备报告的连接状态。</small></div><span class="net-status">'+(actual?'离线':'已连接')+'</span></div><div class="network-row"><div><b>模拟离线</b><small>暂停放映，模拟下载等待恢复连接。</small></div>'+button('offline',fakeOffline?'恢复连接':'进入离线','secondary','aria-pressed="'+fakeOffline+'"')+'</div><div class="network-row"><div><b>播放失败演练</b><small>在播放器中显示可重试的错误。</small></div>'+button('interrupt','模拟失败')+'</div><div class="actions">'+link('watch','返回播放器','primary')+button('view-downloads','查看模拟下载','secondary')+'</div></section>';
  }

  function applyPrefs() {
    video.playbackRate=state.prefs.rate;
    video.muted=state.prefs.muted;
    if (realTrack) realTrack.mode=state.prefs.captions?'showing':'disabled';
  }
  function buildCaptions() {
    if (realTrack || typeof window.VTTCue!=='function') return;
    realTrack=video.addTextTrack('captions','简体中文 · 画面描述','zh-CN');
    [[0,4,'潮水沿着礁石铺开。'],[4,10,'海面渐亮，远处的山脊浮现。'],[10,17,'沿岸的潮纹缓缓退去。'],[17,24,'暮光落下，水面回归平静。']].forEach(([a,b,t])=>realTrack.addCue(new VTTCue(a,b,t)));
    applyPrefs();
  }
  function start(i, playNow, reset=false) {
    if (!validEp(i)) return;
    const old=loadedEp;
    saveProgress(true);
    state.film='tide';state.ep=i;persist();
    if (old!==i || !video.getAttribute('src') || reset || video.error) {
      // Reuse the video element so the mini-player keeps its track and transport.
      const before = reset && old===i && !video.ended ? Math.max(video.currentTime||0,savedAt(i)) : savedAt(i);
      conversion++;converting=false;restoring=true;loadedEp=i;pendingSeek=initialPosition??before;initialPosition=null;wantPlay=playNow;lastWrite=-1;requestId++;
      video.pause();
      video.src=blobURL||'./media/film.mp4';
      video.preload='metadata';
      video.load();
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
  function pause() {wantPlay=false;requestId++;video.pause();saveProgress(true);}
  function needsSeekableCopy(target) {
    // Some static servers deliver the entire MP4 without serving byte ranges.
    return target>.15 && !blobURL && /https?:/.test(location.protocol) &&
      (!video.seekable.length || target>video.seekable.end(video.seekable.length-1)+.1);
  }
  async function seekWithLocalCopy(target) {
    pendingSeek=target;
    if(converting)return;
    converting=true;restoring=true;
    const token=++conversion;
    try {
      if(!blobPromise)blobPromise=fetch('./media/film.mp4').then(response=>{
        if(!response.ok)throw Error('media unavailable');
        return response.blob();
      }).then(blob=>URL.createObjectURL(blob)).catch(err=>{blobPromise=null;throw err;});
      const url=await blobPromise;
      if(token!==conversion)return;
      blobURL=url;
      video.src=url;
      video.load();
      if(wantPlay && !offline() && !problem)play();
    } catch {
      if(token===conversion){problem='media';restoring=false;updatePlayer();}
    } finally {
      if(token===conversion)converting=false;
    }
  }
  function jump(t) {
    if(!Number.isFinite(video.duration)||offline()||problem)return;
    const target=Math.min(video.duration,Math.max(0,t));
    if(converting||needsSeekableCopy(target)){seekWithLocalCopy(target);return;}
    if(restoring)return;
    video.currentTime=target;
    saveProgress(true);updatePlayer();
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
    $('#duration').textContent=ready?time(duration):'--:--';
    if (!scrubbing) {$('#elapsed').textContent=time(t);seek.max=ready?duration:1;seek.value=ready?t:0;seek.setAttribute('aria-valuetext',time(t)+'，共 '+time(duration));}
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
    overlay.hidden=!title;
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
  video.addEventListener('seeked',()=>{if(video.readyState>=3)clearBuffer();});
  video.addEventListener('loadedmetadata',()=>{
    if(loadedEp===null)return;
    if(Number.isFinite(video.duration)) {
      const t=Math.max(0,Math.min(pendingSeek,video.duration-.15));
      if(needsSeekableCopy(t)){seekWithLocalCopy(t);return;}
      if(t>.05)video.currentTime=t;
    }
    pendingSeek=0;restoring=false;buildCaptions();applyPrefs();updatePlayer();
  });
  video.addEventListener('loadeddata',()=>{if(problem==='media' && !video.error)problem='';updatePlayer();});
  video.addEventListener('error',()=>{if(!video.getAttribute('src'))return;restoring=false;wantPlay=false;problem='media';updatePlayer();});
  video.addEventListener('timeupdate',()=>{saveProgress();updatePlayer();});
  video.addEventListener('play',updatePlayer);
  video.addEventListener('pause',()=>{saveProgress(true);updatePlayer();});
  video.addEventListener('ended',()=>{
    saveProgress(true);wantPlay=false;updatePlayer();
    if(state.prefs.autoplay && state.ep<episodes.length-1 && !offline()){
      start(state.ep+1,true);if(route==='watch')watch();announce('已开始'+epName(state.ep));
    }
  });
  video.addEventListener('click',()=>{if(mini)navigate('watch');else if(!problem&&!offline()){if(video.paused)play();else pause();}});
  seek.addEventListener('input',()=>{
    scrubbing=true;const t=Number(seek.value);$('#elapsed').textContent=time(t);seek.setAttribute('aria-valuetext',time(t)+'，共 '+time(video.duration));jump(t);
  });
  const stopScrub=()=>{scrubbing=false;updatePlayer();};
  seek.addEventListener('change',stopScrub);seek.addEventListener('pointercancel',stopScrub);seek.addEventListener('blur',stopScrub);

  function exitTheater() {
    if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return true;}
    if(fallbackTheater){fallbackTheater=false;player.classList.remove('theater');$('[data-action=fullscreen]').focus();return true;}
    return false;
  }
  async function fullscreen() {
    if(exitTheater())return;
    try {
      if(!player.requestFullscreen)throw Error('unavailable');
      await player.requestFullscreen();
    } catch {
      fallbackTheater=true;player.classList.add('theater');
      announce('已进入页面全屏，按 Esc 或再次点击全屏按钮退出。');
    }
    fullscreenLabel();
  }
  function fullscreenLabel() {
    const on=!!document.fullscreenElement||fallbackTheater;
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
    if(next!=='watch' && !mini && (previous==='watch' || !video.paused)){pause();exitTheater();fullscreenLabel();}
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
      const anchor=backward?focusOrigin.get(next):null;
      let target=anchor && [...document.querySelectorAll('button,a')].find(el=>anchor.action ? el.dataset.action===anchor.action && (el.dataset.film||'')===anchor.film && (el.dataset.ep||'')===anchor.ep : el.getAttribute('href')===anchor.href);
      if(!target)target=next==='watch'?$('#watch-heading h1'):views.querySelector('h1');
      target?.focus({preventScroll:true});
      if(target && backward)target.scrollIntoView({block:'nearest'});else window.scrollTo(0,0);
    }
    updatePlayer();
  }
  function navigate(page, trigger) {
    if(!Object.hasOwn(pages,page))return;
    if(trigger && route)focusOrigin.set(route,{action:trigger.dataset.action,film:trigger.dataset.film||'',ep:trigger.dataset.ep||'',href:trigger.getAttribute('href')});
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
    if(sheet.open || sheetBackPending)closeSheetNow();
    if(location.hash!==previousHash){mini=false;render(true,true);}
    if(history.state?.cinemaSheet && route==='watch' && !sheet.open)showSheet($('[data-action=settings]'),false);
  });
  window.addEventListener('hashchange',()=>{if(location.hash!==handledHash){if(sheet.open)closeSheetNow();mini=false;render(true);}});
  document.addEventListener('keydown',e=>{
    if(sheet.open || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey)return;
    if(e.key==='Escape' && (fallbackTheater||mini)){e.preventDefault();back();return;}
    if(e.target.closest('input,select,textarea,button,a')||route!=='watch'||offline()||problem)return;
    if(e.key===' '){e.preventDefault();video.paused?play():pause();}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(video.currentTime+(e.key==='ArrowLeft'?-5:5));}
  });
  function switchEpisode(i,trigger) {
    if(!validEp(i))return;
    problem='';start(i,true);navigate('watch',trigger);
  }
  function showDownloads(trigger) {libTab='downloads';navigate('library',trigger);}
  function changeLibraryTab(tab) {
    if(!['favorites','history','downloads'].includes(tab))return;
    libTab=tab;shelf();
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
      case 'hero-play': switchEpisode(state.ep,b);break;
      case 'episode': switchEpisode(i,b);break;
      case 'favorite': {
        const id=state.film;const added=!state.favorites.includes(id);
        state.favorites=added?[...state.favorites,id]:state.favorites.filter(item=>item!==id);persist();
        b.innerHTML=favoriteLabel();b.setAttribute('aria-pressed',String(added));announce(added?'已加入片单':'已从片单移除');break;
      }
      case 'back': back();break;
      case 'play': if(video.paused||video.ended)play();else pause();break;
      case 'forward': jump(video.currentTime+5);break;
      case 'rewind': jump(video.currentTime-5);break;
      case 'intro': jump(4);announce('已跳过片头');break;
      case 'replay': problem='';video.currentTime=0;play();break;
      case 'next': if(state.ep<episodes.length-1)switchEpisode(state.ep+1,b);break;
      case 'settings':showSheet(b);break;
      case 'close-sheet':hideSheet();break;
      case 'wide': b.setAttribute('aria-pressed',String(player.classList.toggle('wide')));break;
      case 'fullscreen':fullscreen();break;
      case 'mini': exitTheater();fullscreenLabel();mini=true;navigate('discover',b);announce('已切换为页内小窗');break;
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
  $('[data-action=back]').innerHTML=svg('back')+'返回';
  if(!history.state?.cinemaDepth || history.state?.cinemaSheet)history.replaceState({cinemaDepth:Number(history.state?.cinemaDepth)||0},'',location.href);
  // Share links are one-time entry positions. Reloads subsequently use normal resume history.
  const entry=new URL(location.href);
  if(entry.hash==='#watch' && (entry.searchParams.has('ep') || entry.searchParams.has('t'))){
    const e=entry.searchParams.get('ep')??'', t=entry.searchParams.get('t')??'';
    if(/^[1-3]$/.test(e) && /^([0-9]|1[0-9]|2[0-3])$/.test(t)){
      state.film='tide';state.ep=Number(e)-1;initialPosition=Number(t);persist();
    }
    entry.searchParams.delete('ep');entry.searchParams.delete('t');
    history.replaceState(history.state,'',entry.href);
  }
  applyPrefs();render();
})();
