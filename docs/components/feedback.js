(() => {
  'use strict';
  const asset = new URL('../scenes/cinema/media/', document.currentScript.src);
  const shots = [
    {title:'灯塔晨光', film:'film.jpg', note:'海岬 · 朝阳', time:'00:24'},
    {title:'退潮河口', film:'episode-2.jpg', note:'沙洲 · 近景', time:'00:48'},
    {title:'渔船归岸', film:'episode-3.jpg', note:'港湾 · 夜景', time:'00:48'},
    {title:'山脊薄雾', film:'ridge.jpg', note:'山野 · 清晨', time:'00:32'},
    {title:'城市夜航', film:'night.jpg', note:'水岸 · 夜景', time:'00:36'}
  ];
  const iconPaths = {
    mark:'<path d="M3 17 8 6l4 10 4-10 5 11M5 19h15"/>',
    refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 12-4L20 8M4 16l2.5 3a7 7 0 0 0 12-4"/>',
    folder:'<path d="M3 6h7l2 2h9v11H3z"/>', check:'<path d="m5 13 4 4L19 7"/>',
    down:'<path d="M12 4v14m-6-6 6 6 6-6"/>', star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    send:'<path d="M3 11 21 3l-5 18-4-7-9-3Zm9 3 9-11"/>', plus:'<path d="M12 5v14M5 12h14"/>',
    archive:'<path d="M3 4h18v4H3zm2 4v12h14V8m-10 4h6"/>', cloud:'<path d="M7 18a4.5 4.5 0 1 1 .8-8.9 6 6 0 0 1 11.3 1.8A3.6 3.6 0 0 1 18 18z"/>',
    file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4m-9 5h6m-6 4h5"/>'
  };
  const icon = name => '<svg class="cf-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+iconPaths[name]+'</svg>';
  const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const image = (i,css='') => '<img class="'+css+'" src="'+new URL(shots[i].film,asset).href+'" alt="" draggable="false">';
  const button = (key,label,style='',extra='') => '<button type="button" data-cf="'+key+'" class="cf-button '+style+'" '+extra+'>'+label+'</button>';
  const heading = (title,detail='') => '<div class="cf-heading"><h3>'+title+'</h3>'+(detail?'<span>'+detail+'</span>':'')+'</div>';
  const row = (i,right='') => '<div class="cf-row">'+image(i)+'<div><strong>'+shots[i].title+'</strong><small>'+shots[i].note+'</small></div><span>'+right+'</span></div>';
  const flag = (label,type='') => '<p class="cf-flag '+type+'">'+label+'</p>';
  const action = (...items)=>'<div class="cf-actions">'+items.join('')+'</div>';

  function studio(root,channel,content,command) {
    const page=document.createElement('section');
    page.className='cf-work';page.setAttribute('aria-label',channel);
    page.innerHTML='<header class="cf-bar"><span>'+icon('mark')+'潮汐制片室</span><small>'+channel+'</small></header><div class="cf-content"></div><div class="cf-sr" role="status" aria-atomic="true"></div>';
    root.replaceChildren(page);
    const body=page.querySelector('.cf-content'), live=page.querySelector('.cf-sr');
    const controller=new AbortController(), timers=new Set();
    let active=true;
    const api={
      page,body,signal:controller.signal,
      draw(focusKey){
        if(!active)return;
        const old=document.activeElement,inBody=body.contains(old), prior=old?.dataset.cf;
        const pane=body.querySelector('.cf-scroll'),scroll= pane?.scrollTop || 0;
        body.innerHTML=content();
        if(scroll && body.querySelector('.cf-scroll'))body.querySelector('.cf-scroll').scrollTop=scroll;
        if(inBody || old===page){
          const target=body.querySelector('[data-cf="'+(focusKey||prior||'')+'"]:not(:disabled)')
            || body.querySelector('button:not(:disabled),input,textarea,a[href]') || page;
          if(target===page)page.tabIndex=-1;
          target.focus({preventScroll:true});
        }
      },
      tell(message){live.textContent=message;},
      later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(active)fn();},ms);timers.add(id);return id;},
      cancel(id){clearTimeout(id);timers.delete(id);},
      dispose(){active=false;controller.abort();timers.forEach(clearTimeout);timers.clear();page.remove();}
    };
    page.addEventListener('click',e=>{
      const b=e.target.closest('button[data-cf]');
      if(b && page.contains(b) && !b.disabled){
        if(document.activeElement!==b)b.focus({preventScroll:true});
        command(b.dataset.cf,api,b);
      }
    },{signal:controller.signal});
    api.draw();
    return api;
  }

  function skeleton(root){
    let ready=false,timer;
    const card=(i)=>'<article class="cf-frame">'+image(i)+'<strong>'+shots[i].title+'</strong><small>'+shots[i].note+'</small></article>';
    const placeholder=()=>'<div class="cf-frame cf-skeleton" aria-hidden="true"><i></i><b></b><em></em></div>';
    const ui=studio(root,'素材库',()=>heading('今日入库','摄影组')+'<div class="cf-grid" aria-busy="'+!ready+'">'+(ready?[0,1].map(card).join(''):placeholder()+placeholder())+'</div>'+action(button('load',icon('refresh')+'重新载入','cf-sub'),'<span class="cf-meta">'+(ready?'已载入 2 段素材':'正在读取素材…')+'</span>'),()=>load());
    function load(){ui.cancel(timer);ready=false;ui.draw();timer=ui.later(()=>{ready=true;ui.draw();ui.tell('已载入两段素材');},1150);}
    load();return ()=>ui.dispose();
  }

  function exportProgress(root){
    let phase='idle',processed=0,failedOnce=false,timer,url;
    const parts=['片名','集号','片长','机位','镜号','光线','标签','版本'];
    const labels={idle:'准备打包',working:'正在整理',failed:'读取中断',cancelled:'已取消',done:'清单已生成'};
    function draw(){
      const controls=phase==='working'?button('cancel','取消导出','cf-sub'):phase==='failed'?button('retry','从断点重试')+button('cancel','取消导出','cf-sub'):phase==='done'?'<a class="cf-button" href="'+url+'" download="潮汐素材清单.txt">下载清单</a>'+button('again','再次导出','cf-sub'):button('start',phase==='cancelled'?'重新导出':'开始导出');
      return heading('导出素材清单','TXT')+'<div class="cf-export">'+image(0)+'<div><small>粗剪交付 / 场记单</small><strong>潮汐之间</strong><span>3 段影像 · 8 项字段</span></div></div><div class="cf-meter-label"><strong>'+labels[phase]+'</strong><span>'+Math.round(processed/8*100)+'%</span></div><progress class="cf-progress" aria-label="导出进度" max="8" value="'+processed+'"></progress>'+(phase==='failed'?flag('镜号字段读取超时，前 4 项已保留。','cf-warn'):'')+action(controls);
    }
    const ui=studio(root,'交付工作台',draw,key=>{
      if(key==='cancel'){ui.cancel(timer);processed=0;phase='cancelled';ui.draw('start');ui.tell('已取消导出');return;}
      if(key!=='retry'){processed=0;failedOnce=false;if(url){URL.revokeObjectURL(url);url=null;}}
      phase='working';ui.draw('cancel');tick();
    });
    function tick(){
      timer=ui.later(()=>{
        if(processed===4&&!failedOnce){failedOnce=true;phase='failed';ui.draw('retry');ui.tell('读取中断，可从第 5 项重试');return;}
        processed++;
        if(processed===8){
          const rows=shots.slice(0,3).map((s,i)=>['潮汐之间',i+1,s.time,'外景机位','S0'+(i+1),s.note.split(' · ')[1],s.title,'v1'].join('\t'));
          url=URL.createObjectURL(new Blob([[parts.join('\t'),...rows].join('\n')],{type:'text/plain;charset=utf-8'}));
          phase='done';ui.draw();ui.tell('清单已生成，可下载');return;
        }
        // Progress updates preserve focus on the cancel button.
        ui.page.querySelector('progress').value=processed;
        ui.page.querySelector('.cf-meter-label span').textContent=Math.round(processed/8*100)+'%';tick();
      },250);
    }
    return ()=>{if(url)URL.revokeObjectURL(url);ui.dispose();};
  }

  function refreshInbox(root){
    let busy=false,count=0,start=null,drag=0,pointer=null;
    const notes=[['林禾','码头夜景的对白已对齐。'],['乔安','请确认灯塔这一镜的色温。'],['陈澄','河口环境声已补齐。'],['林禾','夜港第二版已上传。'],['乔安','今日调色样张已确认。']];
    function draw(){
      const list=notes.slice(0,2+count).reverse();
      return heading('审片收件箱',list.length+' 条')+'<div class="cf-pull" aria-label="下拉刷新区域">'+icon('down')+'<span>'+(busy?'正在收取…':'从这里下拉刷新')+'</span></div><div class="cf-notes cf-scroll">'+list.map(([name,line])=>'<div class="cf-note"><i>'+name.slice(-1)+'</i><div><strong>'+name+'</strong><small>'+line+'</small></div></div>').join('')+'</div>'+action(button('refresh',icon('refresh')+'刷新收件箱','cf-sub',busy?'disabled':''),'<span class="cf-meta">'+(count===3?'已收齐最新消息':count?'已更新':'上次同步 09:40')+'</span>');
    }
    const ui=studio(root,'审片沟通',draw,()=>refresh());
    function refresh(){
      if(busy)return;
      busy=true;ui.draw();
      ui.later(()=>{busy=false;const old=count;count=Math.min(3,count+1);ui.draw('refresh');ui.tell(count>old?'已收取一条审片消息':'已是最新');},650);
    }
    ui.page.addEventListener('pointerdown',e=>{
      const pad=e.target.closest('.cf-pull');if(!pad||busy||!e.isPrimary||e.button!==0)return;
      start=e.clientY;drag=0;pointer=e.pointerId;pad.setPointerCapture(pointer);
    },{signal:ui.signal});
    ui.page.addEventListener('pointermove',e=>{
      if(start===null||pointer!==e.pointerId)return;
      drag=Math.max(0,e.clientY-start);const pad=ui.body.querySelector('.cf-pull');
      pad.style.setProperty('--pull',Math.min(drag/4,14)+'px');pad.querySelector('span').textContent=drag>=48?'松开刷新':'继续下拉';
    },{signal:ui.signal});
    function release(e){if(start===null||pointer!==e.pointerId)return;const commit=e.type==='pointerup'&&drag>=48;start=null;pointer=null;drag=0;if(commit)refresh();else ui.draw();}
    ui.page.addEventListener('pointerup',release,{signal:ui.signal});ui.page.addEventListener('pointercancel',release,{signal:ui.signal});
    ui.page.addEventListener('lostpointercapture',release,{signal:ui.signal});
    return ()=>ui.dispose();
  }

  function pagination(root){
    let count=2,phase='idle',failed=false;
    const ui=studio(root,'镜头索引',()=>heading('外景镜头','共 5 段')+'<div class="cf-list cf-scroll">'+shots.slice(0,count).map((s,i)=>row(i,s.time)).join('')+'</div>'+(phase==='error'?flag('下一页暂未返回，现有镜头已保留。','cf-warn'):'')+action(button('more',phase==='error'?'重试下一页':phase==='loading'?'读取中…':count===5?'重新浏览':'加载更多','cf-sub',phase==='loading'?'disabled':''),'<span class="cf-meta">已显示 '+count+' / 5</span>'),()=>{
      if(phase==='loading')return;
      if(count===5){count=2;failed=false;phase='idle';ui.draw();return;}
      phase='loading';ui.draw();ui.later(()=>{
        if(!failed){failed=true;phase='error';ui.tell('下一页未返回，可重试');}
        else {count=Math.min(5,count+2);phase='idle';ui.tell('已显示 '+count+' 段');}
        ui.draw('more');
      },550);
    });
    return ()=>ui.dispose();
  }

  function collection(root){
    let mode='empty',title='',error='';
    function draw(){
      const head=heading('我的素材集',mode==='saved'?'1 个':'0 个');
      if(mode==='saved')return head+'<div class="cf-collection">'+image(1)+'<div><small>新建素材集</small><strong>'+esc(title)+'</strong><span>等待加入镜头</span></div></div>'+action(button('reset','重新体验','cf-sub'));
      if(mode==='form')return head+'<form class="cf-form"><label>素材集名称<input data-cf="name" name="name" maxlength="32" autocomplete="off" value="'+esc(title)+'" placeholder="例如：海岸取景参考" '+(error?'aria-invalid="true"':'')+'></label>'+(error?flag(error,'cf-warn'):'')+action('<button class="cf-button" type="submit">创建素材集</button>',button('cancel','取消','cf-sub'))+'</form>';
      return head+'<div class="cf-empty">'+icon('folder')+'<strong>还没有素材集</strong><span>把同一主题的镜头收进一个地方。</span></div>'+action(button('new',icon('plus')+'创建第一个素材集'));
    }
    const ui=studio(root,'素材管理',draw,key=>{
      if(key==='new'){mode='form';ui.draw('name');}
      if(key==='reset'||key==='cancel'){mode='empty';title='';error='';ui.draw('new');}
    });
    ui.page.addEventListener('keydown',e=>{
      if(e.key==='Escape' && mode==='form'){
        e.preventDefault();e.stopPropagation();mode='empty';title='';error='';ui.draw('new');
      }
    },{signal:ui.signal});
    ui.page.addEventListener('submit',e=>{
      e.preventDefault();title=new FormData(e.target).get('name').trim();
      if(!title){error='请输入素材集名称。';ui.draw('name');ui.tell(error);return;}
      mode='saved';error='';ui.draw('reset');ui.tell('已创建素材集 '+title);
    },{signal:ui.signal});
    return ()=>ui.dispose();
  }

  function optimistic(root){
    let chosen=false,busy=false,failed=false,message='未加入精选';
    const ui=studio(root,'精选镜头',()=>heading('导演精选','镜头 03')+'<div class="cf-hero">'+image(2)+'<div><small>港湾 / 夜景</small><strong>渔船归岸</strong></div></div>'+action(button('star',icon('star')+(chosen?'已加入精选':'加入精选'),chosen?'cf-on':'','aria-pressed="'+chosen+'"'+(busy?' disabled':'')),'<span class="cf-meta">'+message+'</span>'),()=>{
      if(busy)return;
      const before=chosen;chosen=!chosen;busy=true;message='正在确认…';ui.draw();
      ui.later(()=>{busy=false;
        if(!failed){failed=true;chosen=before;message='同步失败，已恢复';}
        else message=chosen?'已同步到精选集':'已从精选移出';
        ui.draw('star');ui.tell(message);
      },850);
    });
    return ()=>ui.dispose();
  }

  function undoDispatch(root){
    let sent=false,notice=false;
    const ui=studio(root,'审片交付',()=>heading('剪辑室发件箱',sent?'已发送 1':'草稿 1')+
      '<div class="cf-letter"><div>'+icon('send')+'<span>'+ (sent?'已发给调色组':'收件人 / 调色组')+'</span></div><strong>河口段落 · 审片意见</strong><p>保留水面的高光，下一版稍微压低岸边阴影。</p></div>'+
      (!sent?action(button('send','发送审片意见')):notice?'<div class="cf-snack" role="region" aria-label="操作反馈"><span>'+icon('check')+'意见已发送</span>'+button('undo','撤销发送','cf-link')+button('dismiss','关闭','cf-link')+'</div>':action(button('new','再写一封','cf-sub'))),key=>{
      if(key==='send'){sent=true;notice=true;ui.draw('undo');ui.tell('意见已发送，可撤销');}
      if(key==='undo'||key==='new'){sent=false;notice=false;ui.draw('send');ui.tell(key==='undo'?'已撤回，草稿已保留':'新草稿已准备');}
      if(key==='dismiss'){notice=false;ui.draw('new');ui.tell('已关闭通知，意见保存在已发送中');}
    });
    return ()=>ui.dispose();
  }

  function offlineDraft(root){
    let draft='保留末尾三秒的海浪声。',saved=draft,phase='offline',dirty=false;
    const status=()=>({offline:'当前离线，草稿保留在本页。',error:'暂时无法同步，编辑内容已保留。',online:'连接已恢复，草稿待同步。',saving:'正在同步审片意见…',saved:'云端已保存当前版本。'})[phase];
    const ui=studio(root,'场记文稿',()=>heading('声音剪辑批注',phase==='offline'||phase==='error'?'离线':'在线')+'<label class="cf-editor">河口段落<textarea data-cf="draft" rows="2" maxlength="180" '+(phase==='saving'?'readonly':'')+'>'+esc(draft)+'</textarea></label>'+
      flag(status(),phase==='error'?'cf-warn':'')+action(button('save',phase==='saving'?'同步中…':phase==='saved'&&!dirty?'已同步':'保存到云端','',phase==='saving'||(phase==='saved'&&!dirty)?'disabled':''),
      phase==='error'?button('connect','恢复连接','cf-sub'):phase==='saved'?button('disconnect','再次离线','cf-sub'):''),key=>{
      if(key==='connect'){phase='online';ui.draw('save');ui.tell(status());return;}
      if(key==='disconnect'){phase='offline';ui.draw('draft');return;}
      if(key!=='save'||phase==='saving')return;
      if(phase==='offline'||phase==='error'){phase='error';ui.draw('connect');ui.tell(status());return;}
      phase='saving';ui.draw();ui.later(()=>{saved=draft;dirty=false;phase='saved';ui.draw('disconnect');ui.tell(status());},680);
    });
    ui.page.addEventListener('input',e=>{
      if(e.target.dataset.cf!=='draft')return;draft=e.target.value;dirty=draft!==saved;
      if(phase==='saved'){phase='online';ui.body.querySelector('.cf-flag').textContent=status();const b=ui.body.querySelector('[data-cf=save]');b.textContent='保存到云端';b.disabled=false;}
    },{signal:ui.signal});
    return ()=>ui.dispose();
  }

  function syncHandoff(root){
    let step=0;
    const stages=['本地版本','加入队列','传送文件','云端就绪'];
    const ui=studio(root,'版本同步',()=>heading('母版同步','同一文件')+'<div class="cf-cloud-file">'+image(1)+'<div><strong>河口调色母版</strong><small>调色工程 · v03</small></div>'+icon(step===3?'check':'cloud')+'</div><ol class="cf-steps">'+stages.map((s,i)=>'<li class="'+(i<=step?'cf-lit':'')+'" '+(i===step?'aria-current="step"':'')+'><i></i><span>'+s+'</span></li>').join('')+'</ol>'+action(button('sync',step===3?'重新同步':step===0?'同步这个版本':'同步中…','',step===1||step===2?'disabled':''),'<span class="cf-meta">'+['修改已保存在本机','排队等待连接','正在上传母版','本地与云端版本一致'][step]+'</span>'),()=>{
      if(step===1||step===2)return;step=1;ui.draw();ui.tell('已加入同步队列');
      ui.later(()=>{step=2;ui.draw();ui.tell('正在传送文件');},720);
      ui.later(()=>{step=3;ui.draw('sync');ui.tell('云端版本已就绪');},1700);
    });
    return ()=>ui.dispose();
  }

  function batchArchive(root){
    let selected=new Set(),archived=new Set(),view='active';
    function draw(){
      const isActive=view==='active', ids=[0,1,2].filter(i=>isActive?!archived.has(i):archived.has(i));
      return heading('镜头校样','归档 '+archived.size)+'<div class="cf-tabs">'+button('active','待整理 '+(3-archived.size),'cf-tab','aria-pressed="'+isActive+'"')+button('archived','已归档 '+archived.size,'cf-tab','aria-pressed="'+!isActive+'"')+'</div><div class="cf-picks">'+(ids.length?ids.map(i=>'<button type="button" data-cf="pick-'+i+'" aria-pressed="'+selected.has(i)+'" aria-label="'+shots[i].title+'" class="cf-pick">'+image(i)+'<i aria-hidden="true">'+(selected.has(i)?'✓':'')+'</i><span>'+shots[i].title+'</span></button>').join(''):'<p>此处暂无镜头。</p>')+'</div>'+action(button('apply',icon('archive')+(isActive?'归档所选':'移回待整理'),'',
      selected.size?'':'disabled'),'<span class="cf-meta">已选 '+selected.size+' 段</span>');
    }
    const ui=studio(root,'镜头整理',draw,key=>{
      if(key==='active'||key==='archived'){view=key;selected.clear();ui.draw();return;}
      if(key.startsWith('pick-')){const i=Number(key.slice(5));if(selected.has(i))selected.delete(i);else selected.add(i);ui.draw();ui.tell('已选 '+selected.size+' 段');return;}
      if(key==='apply'&&selected.size){const n=selected.size;for(const i of selected){if(view==='active')archived.add(i);else archived.delete(i);}selected.clear();ui.draw(view==='active'?'archived':'active');ui.tell('已'+(view==='active'?'归档':'移回')+n+' 段镜头');}
    });
    return ()=>ui.dispose();
  }

  function uploadQueue(root){
    let jobs=[],started=false;
    function reset(){jobs=[0,1,2].map(i=>({id:i,done:0,paused:false,total:[12,16,9][i]}));started=false;}
    reset();
    function completed(){return jobs.filter(j=>j.done===j.total).length;}
    function draw(){
      return heading('素材上传队列','本地模拟')+'<div class="cf-queue">'+jobs.map(j=>{
        const end=j.done===j.total;
        return '<div class="cf-upload" data-job="'+j.id+'">'+image(j.id)+'<div><strong>'+shots[j.id].title+'</strong><small>'+j.done+' / '+j.total+' MB</small><progress aria-label="'+shots[j.id].title+'上传进度" class="cf-progress" value="'+j.done+'" max="'+j.total+'"></progress></div>'+
          (end?'<span class="cf-jobstate">'+icon('check')+'完成</span>':started?button('pause-'+j.id,j.paused?'继续':'暂停','cf-sub','aria-label="'+(j.paused?'继续':'暂停')+shots[j.id].title+'"'):'<span class="cf-jobstate">待上传</span>')+'</div>';
      }).join('')+'</div>'+action(!started?button('start','开始并行上传'):completed()===jobs.length?button('reset','重新排队','cf-sub'):'','<span class="cf-meta" data-count>已完成 '+completed()+' / 3</span>');
    }
    const ui=studio(root,'素材传输',draw,key=>{
      if(key==='reset'){reset();ui.draw('start');return;}
      if(key==='start'&&!started){started=true;ui.draw('pause-0');jobs.forEach(schedule);return;}
      if(!key.startsWith('pause-'))return;
      const job=jobs[Number(key.slice(6))];if(!job||job.done===job.total)return;
      job.paused=!job.paused;ui.draw(key);ui.tell(shots[job.id].title+(job.paused?'已暂停':'继续上传'));
      if(job.paused)ui.cancel(job.timer);else schedule(job);
    });
    function schedule(job){
      if(job.paused||job.done===job.total)return;
      job.timer=ui.later(()=>{
        job.done++;
        const node=ui.body.querySelector('[data-job="'+job.id+'"]');
        node.querySelector('small').textContent=job.done+' / '+job.total+' MB';
        node.querySelector('progress').value=job.done;
        if(job.done===job.total){ui.draw();ui.tell(shots[job.id].title+'上传完成');}
        else schedule(job);
      },320);
    }
    return ()=>ui.dispose();
  }

  function staleCallsheet(root){
    let phase='cached';
    const messages={cached:'本机保存了 07:20 的通告。',slow:'连接较慢，正在核对最新通告…',offline:'当前离线，继续显示 07:20 的版本。',recovery:'连接已恢复，正在获取最新通告…',fresh:'已更新至 08:15 · 与现场一致。'};
    function draw(){
      const fresh=phase==='fresh',waiting=phase==='slow'||phase==='recovery';
      return heading('今日拍摄通告','海岸组')+flag(messages[phase],phase==='offline'?'cf-warn':'')+
        '<div class="cf-call">'+image(fresh?1:0)+'<div><span>集合时间</span><strong>'+(fresh?'09:10':'08:40')+'</strong></div></div>'+
        '<div class="cf-callrow"><span>集合地点</span><strong>'+(fresh?'河口东侧栈桥':'灯塔西侧停车场')+'</strong></div>'+
        action(button(phase==='offline'?'reconnect':fresh?'reset':'check',phase==='offline'?'恢复联网':fresh?'再看旧版':waiting?'核对中…':'检查更新','cf-sub',waiting?'disabled':''),'<span class="cf-meta">'+(fresh?'新版通告':'本地副本')+'</span>');
    }
    const ui=studio(root,'现场通告',draw,key=>{
      if(key==='reset'){phase='cached';ui.draw('check');return;}
      if(key==='check'&&phase==='cached'){
        phase='slow';ui.draw();ui.tell(messages.slow);ui.later(()=>{phase='offline';ui.draw('reconnect');ui.tell(messages.offline);},1050);return;
      }
      if(key==='reconnect'&&phase==='offline'){
        phase='recovery';ui.draw();ui.tell(messages.recovery);ui.later(()=>{phase='fresh';ui.draw('reset');ui.tell(messages.fresh+'，09:10 在河口东侧栈桥集合。');},820);
      }
    });
    return ()=>ui.dispose();
  }

  function reviewBundle(root) {
    const comments=[
      ['乔安','河口镜头','请再留半秒的环境声。'],
      ['陈澄','河口镜头','远景水纹已经对齐。'],
      ['林禾','河口镜头','第二版可以送往调色。'],
      ['乔安','河口镜头','字幕开头已校正。'],
      ['云帆','河口镜头','新的声音样张已附上。']
    ];
    let count=1, expanded=false, receiving=false;
    const read=new Set();
    const unread=()=>count-read.size;
    function draw(){
      const newest=comments[count-1];
      const head=heading('审片动态','今日 · 收件匣');
      const card='<button class="cf-bundle" type="button" data-cf="expand" aria-expanded="'+expanded+'">'+
        image(1)+'<span><small>河口镜头 · '+count+' 条消息</small><strong>'+newest[0]+'：'+newest[2]+'</strong></span><em>'+unread()+' 未读</em></button>';
      const list=expanded?'<div class="cf-bundle-list">'+comments.slice(0,count).map(([sender,,msg],i)=>
        '<article class="cf-bundle-row"><i aria-hidden="true">'+sender.slice(-1)+'</i><div><strong>'+sender+'</strong><p>'+msg+'</p></div>'+
        (read.has(i)?'<small>已读</small>':button('read-'+i,'标已读','cf-sub','aria-label="将'+sender+'的第'+(i+1)+'条消息标为已读"'))+'</article>').reverse().join('')+'</div>':'';
      return head+card+list+action(button('batch',receiving?'正在接收…':count===comments.length?'从首条重新体验':'接收一批消息','',receiving?'aria-disabled="true"':''),
        expanded?button('fold','收起消息','cf-sub'):'');
    }
    const ui=studio(root,'审片收件匣',draw,key=>{
      if(key==='expand'||key==='fold'){expanded=key==='expand'?!expanded:false;ui.draw('expand');return;}
      if(key.startsWith('read-')){const index=Number(key.slice(5));read.add(index);
        let next=-1;for(let j=count-1;j>=0;j--)if(!read.has(j)){next=j;break;}
        ui.draw(next>=0?'read-'+next:'expand');ui.tell(unread()+' 条未读');return;}
      if(key!=='batch'||receiving)return;
      if(count===comments.length){count=1;expanded=false;read.clear();ui.draw('batch');return;}
      const goal=Math.min(count+2,comments.length);receiving=true;ui.draw('batch');
      function arrive(){count++;receiving=count<goal;ui.draw();if(receiving)ui.later(arrive,320);else ui.tell('同一镜头的消息已合并，'+unread()+' 条未读');}
      ui.later(arrive,280);
    });
    return ()=>ui.dispose();
  }

  function versionConflict(root){
    const fields=['集合时间','机位地点'];
    const versions=[['18:10','东坡木栈桥'],['18:25','西侧登船口']];
    let mode='notice',choice=[0,1],savedChoice=[0,1],result=null;
    const pair=(title,v)=>'<article class="cf-version"><small>'+title+'</small><strong>'+v[0]+'</strong><span>'+v[1]+'</span></article>';
    function draw(){
      const head=heading('傍晚机位单','海岸组 · 文档');
      if(mode==='done')return head+flag(result==='both'?'已保留两份带署名的版本。':'已生成合并版，来源版本保留。')+
        '<div class="cf-version-grid">'+(result==='both'?pair('我的副本',versions[0])+pair('制片副本',versions[1]):pair('合并版 · v04',result))+'</div>'+
        action(button('again','重新比较','cf-sub'));
      if(mode==='notice')return head+'<div class="cf-conflict-cover">'+image(1)+'<span>SCENE 02 / 河口</span></div>'+
        flag('两人同时改动了机位单，发现 2 处差异。','cf-warn')+
        '<div class="cf-version-grid">'+pair('我的版本 · 17:22',versions[0])+pair('制片版 · 17:29',versions[1])+'</div>'+
        action(button('review','比较两个版本'));
      return head+'<div class="cf-merge">'+fields.map((field,i)=>'<fieldset><legend>'+field+'</legend><div>'+versions.map((v,j)=>
        '<button class="cf-merge-option" type="button" data-cf="field-'+i+'-'+j+'" aria-pressed="'+(choice[i]===j)+'"><small>'+(j?'制片':'我的')+'</small><b>'+v[i]+'</b></button>').join('')+'</div></fieldset>').join('')+'</div>'+
        flag('合并预览 · '+versions[choice[0]][0]+' / '+versions[choice[1]][1])+
        action(button('merge','保存合并版'),button('both','保留两份','cf-sub'),button('cancel','取消比较','cf-sub'));
    }
    const ui=studio(root,'版本核对',draw,key=>{
      if(key==='review'||key==='again'){choice=[...savedChoice];mode='compare';ui.draw('field-0-0');return;}
      if(key==='cancel'){mode=result?'done':'notice';ui.draw(mode==='done'?'again':'review');return;}
      if(key.startsWith('field-')){const [,field,source]=key.split('-');choice[Number(field)]=Number(source);ui.draw(key);return;}
      if(key==='both'||key==='merge'){result=key==='both'?'both':[versions[choice[0]][0],versions[choice[1]][1]];savedChoice=[...choice];mode='done';ui.draw('again');ui.tell(key==='both'?'已保留两份版本':'合并版已保存');}
    });
    ui.page.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='compare'){e.preventDefault();e.stopPropagation();mode=result?'done':'notice';ui.draw(mode==='done'?'again':'review');}},{signal:ui.signal});
    return ()=>ui.dispose();
  }
  window.componentDemos ??= {};
  Object.assign(window.componentDemos,{
    'asset-skeleton':skeleton,'export-progress':exportProgress,'inbox-refresh':refreshInbox,
    'paged-takes':pagination,'first-collection':collection,'optimistic-star':optimistic,
    'undo-dispatch':undoDispatch,'offline-draft':offlineDraft,'sync-handoff':syncHandoff,'batch-archive':batchArchive,
    'upload-queue':uploadQueue,'stale-callsheet':staleCallsheet,'review-bundle':reviewBundle,'version-conflict':versionConflict
  });
})();
