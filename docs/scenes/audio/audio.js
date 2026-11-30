(() => {
 const T=sceneTools,key='shengjian.audio.v1',tracks=[
   {title:'清晨，第一班渡船',dur:28,desc:'低音托住船身，四个缓慢的音符从水面上浮起。',colors:['#214d42','#f4cd76'],parts:['解开缆绳','河心回响','靠岸']},
   {title:'雨里的旧钟表店',dur:24,desc:'细碎的金属泛音排成一行，让雨声有了刻度。',colors:['#a75139','#f3d8a0'],parts:['街角落雨','钟摆之间','雨停']},
   {title:'路灯最后一班岗',dur:26,desc:'夜色压低底噪，路灯间距被写成一组温柔的和弦。',colors:['#4b466a','#e4c8fa'],parts:['开灯','影子交错','天将亮']}
 ];
 const s=T.read(key,{id:0,positions:{},speed:1,queue:[1],saved:[],timer:null});
 const valid=i=>Number.isInteger(i)&&tracks[i];s.id=valid(s.id)?s.id:0;
 const validList=list=>Array.isArray(list)?[...new Set(list.filter(valid))]:[];
 s.queue=validList(s.queue).filter(i=>i!==s.id);s.saved=validList(s.saved);if(![.75,1,1.25,1.5,2].includes(s.speed))s.speed=1;
 if(!s.positions||typeof s.positions!=='object')s.positions={};
 if(s.timer!=='end' && (!Number.isFinite(s.timer)||s.timer<=Date.now()))s.timer=null;
 const view=document.querySelector('#view'),panel=document.querySelector('#panel'),audio=document.querySelector('#sound'),note=document.querySelector('#notice');
 let screen='discover',loaded=-1,lastSaved=-1,initialSeek=0;
 const save=()=>T.write(key,s), time=t=>'0:'+String(Math.max(0,Math.floor(t||0))).padStart(2,'0');
 const pos=(id=s.id)=>Math.max(0,Math.min(tracks[id].dur,Number(s.positions[id])||0));
 const button=(text,a,cls='pill',attrs='')=>'<button class="'+cls+'" data-action="'+a+'" '+attrs+'>'+text+'</button>';
 function cover(id,mini=false){const c=tracks[id].colors,div=id===1?4:3;return '<svg class="cover" viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="'+c[0]+'"/><g stroke="'+c[1]+'" fill="none" stroke-width="'+(id===1?1.6:1.2)+'">'+Array.from({length:19},(_,j)=>{const y=26+j*3.8;return '<path d="M-6 '+y+' Q20 '+(y+27*Math.sin(j/div))+' 47 '+(y-6)+' T84 '+(y+16*Math.cos(j/div))+' T126 '+(y-11)+'"/>';}).join('')+'</g>'+(mini?'':'<text x="7" y="14" font-size="8" fill="'+c[1]+'" font-family="monospace">SOUND JOURNAL</text><text x="112" y="112" text-anchor="end" font-weight="bold" font-size="10" fill="'+c[1]+'" font-family="monospace">0'+(id+1)+'</text>')+'</svg>';}
 function capture(){if(loaded===s.id && audio.readyState>=1 && !audio.seeking) s.positions[s.id]=audio.ended?0:audio.currentTime;save();}
 function load(id){if(loaded===id)return;loaded=id;initialSeek=pos(id);lastSaved=-1;audio.src=sceneSound.make(id,tracks[id].dur);audio.playbackRate=s.speed;audio.load();}
 function timerText(){if(s.timer==='end')return '本集结束';if(typeof s.timer==='number'){const seconds=Math.max(0,Math.ceil((s.timer-Date.now())/1000));return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}return '关闭';}
 function play(){try{load(s.id);audio.playbackRate=s.speed;const promise=audio.play();promise?.catch(e=>{if(e.name!=='AbortError'){note.textContent='播放未开始，请再次点播放。';}});}catch{note.textContent='此浏览器无法播放本地合成音频。';}}
 function selectTrack(id,auto){capture();if(s.id!==id){audio.pause();s.id=id;if(s.timer==='end')s.timer=null;}s.queue=s.queue.filter(i=>i!==id);save();load(id);render();if(auto)play();}
 function episodeRow(id,opt='add'){const t=tracks[id];const queued=s.queue.includes(id),now=id===s.id;const suffix=opt==='queue'?'':opt==='saved'?button('移除','unsave-'+id,'quiet','aria-label="取消收藏'+t.title+'"'):button(now?'当前':queued?'已排队':'排入队列','add-'+id,'quiet',now||queued?'disabled':'aria-label="将'+t.title+'排入队列"');
 return '<li><button class="item-link" data-play="'+id+'"><span class="tile">'+cover(id,true)+'</span><span class="episode-copy"><strong>'+t.title+'</strong><small>'+time(t.dur)+(pos(id)>0?' / 听至 '+time(pos(id)):' / 原创声景')+'</small></span></button>'+suffix+'</li>';}
 function mini(){return '<button class="mini" data-action="'+(pos()>0&&audio.paused?'resume':'player')+'"><span class="tile">'+cover(s.id,true)+'</span><span><small>迷你播放器</small><strong>'+tracks[s.id].title+'</strong></span><span class="mini-flag" data-status></span></button>';}
 function discover(){view.innerHTML='<div class="lead">'+cover(0)+'<div><p class="kicker">本期选听</p><h1>'+tracks[0].title+'</h1><p class="subtle">原创合成声景 / 28 秒</p><button class="primary" data-play="0">试听本集</button></div></div>'+mini()+'<div class="section-head"><h2>全部单集</h2><div>'+button('收藏','saved','quiet')+button('队列 '+s.queue.length,'queue','quiet')+'</div></div><ul class="list">'+tracks.map((_,i)=>episodeRow(i)).join('')+'</ul>';}
 function player(){const t=tracks[s.id];view.innerHTML='<div class="toolbar">'+button('全部单集','discover','quiet')+button(s.saved.includes(s.id)?'已收藏':'收藏本集','star','pill','aria-pressed="'+s.saved.includes(s.id)+'"')+'</div><div class="player">'+cover(s.id)+'<div class="player-info"><p class="kicker">正在收听 / 原创合成声景</p><h1>'+t.title+'</h1><p class="note">'+t.desc+'</p></div></div><label class="sr" for="scrub">播放位置（秒）</label><input id="scrub" type="range" min="0" max="'+t.dur+'" step=".1" value="'+pos()+'"><div class="times"><span id="elapsed">'+time(pos())+'</span><span>'+time(t.dur)+'</span></div><div class="transport">'+button('退 5 秒','rewind','quiet')+button('播放','play','primary')+button('进 5 秒','forward','quiet')+'</div><div class="actions">'+button(s.speed+'× 倍速','speed')+button('定时','timer')+button('章节','chapters')+button('队列 '+s.queue.length,'queue')+'</div><p class="nowline" data-timer></p>';}
 function seek(n){const dur=tracks[s.id].dur;const v=Math.max(0,Math.min(dur,n));s.positions[s.id]=v;initialSeek=v;if(audio.readyState>=1)audio.currentTime=v;save();update();}
 function update(){const ready=loaded===s.id&&audio.readyState>=1;const seconds=ready?audio.currentTime:pos();
 const progress=document.querySelector('#scrub');if(progress&&!progress.matches(':active'))progress.value=seconds;
 const elapsed=document.querySelector('#elapsed');if(elapsed)elapsed.textContent=time(seconds);
 const playBtn=document.querySelector('[data-action="play"]');if(playBtn)playBtn.textContent=audio.paused?'播放':'暂停';
 document.querySelectorAll('[data-status]').forEach(e=>e.textContent=(audio.paused?'已暂停':'播放中')+' / '+time(seconds));
 document.querySelectorAll('[data-timer]').forEach(e=>e.textContent=s.timer?'定时停止 / '+timerText():'');
 }
 function showPanel(name){let title,body;
 if(name==='speed'){title='播放速度';body='<div class="pills">'+[.75,1,1.25,1.5,2].map(v=>button(v+'×','rate-'+v,'pill','aria-pressed="'+(s.speed===v)+'"')).join('')+'</div>';}
 if(name==='timer'){title='定时停止';body='<p class="note" data-timer></p><div class="pills">'+[['10','10 秒体验'],['300','5 分钟'],['end','本集结束'],['off','关闭定时']].map(([n,l])=>button(l,'sleep-'+n)).join('')+'</div>';}
 if(name==='queue'){title='接下来播放';body='<p class="note">当前 / '+tracks[s.id].title+'</p>'+(s.queue.length?'<ul class="list queue-sort">'+s.queue.map((id,i)=>'<li data-queue-id="'+id+'"><button class="queue-handle" aria-label="拖动'+tracks[id].title+'排序，或按上下方向键" '+(s.queue.length<2?'disabled':'')+'>⠿</button><button class="item-link" data-play="'+id+'"><span><strong>'+tracks[id].title+'</strong><small>'+time(tracks[id].dur)+'</small></span></button>'+button('提前','up-'+id,'quiet',i===0?'disabled':'aria-label="提前'+tracks[id].title+'"')+button('移除','drop-'+id,'quiet','aria-label="移除'+tracks[id].title+'"')+'</li>').join('')+'</ul>':'<p class="note">队列已空。在全部单集里加入下一段声音。</p>')+button('回全部单集','discover','button');}
 if(name==='saved'){title='收藏的单集';body=(s.saved.length?'<ul class="list">'+s.saved.map(id=>episodeRow(id,'saved')).join('')+'</ul>':'<p class="note">还没有收藏。先收藏正在听的这一集吧。</p>')+button(s.saved.includes(s.id)?'已收藏当前集':'收藏当前集','star','button','aria-pressed="'+s.saved.includes(s.id)+'"');}
 if(name==='chapters'){title='本集章节';body='<ul class="list">'+tracks[s.id].parts.map((v,i)=>'<li><button class="item-link" data-anchor="'+Math.floor(tracks[s.id].dur*i/3)+'"><span><strong>'+v+'</strong><small>'+time(Math.floor(tracks[s.id].dur*i/3))+'</small></span></button></li>').join('')+'</ul>';}
 if(name==='resume'){title='继续收听';body='<p>'+tracks[s.id].title+' / 已听至 '+time(pos())+'</p><div class="pills">'+button('从此处播放','continue','primary')+button('从头播放','restart','button')+'</div>';}
 T.modal(panel,title,body,()=>open(name==='saved'?'discover':'player',true));if(name==='queue')wireQueueOrder();}
 // A queue edit is staged during a drag and persisted once, on release.
 function wireQueueOrder() {
   const list=panel.querySelector('.queue-sort');
   if(!list || s.queue.length<2)return;
   const rows=[...list.children], initial=s.queue.slice();let gesture=null;
   function commit(order,id) {
     if(initial.some((v,i)=>s.queue[i]!==v)||s.queue.length!==initial.length)return;
     s.queue=order;save();render();
     panel.querySelector('[data-queue-id="'+id+'"] .queue-handle')?.focus({preventScroll:true});
     note.textContent=tracks[id].title+'，已移至队列第 '+(order.indexOf(id)+1)+' 位。';
   }
   for(const row of rows) {
     const handle=row.querySelector('.queue-handle'), id=+row.dataset.queueId, index=initial.indexOf(id);
     handle.onkeydown=e=>{
       if(!['ArrowUp','ArrowDown'].includes(e.key))return;
       e.preventDefault();
       const to=Math.max(0,Math.min(initial.length-1,index+(e.key==='ArrowUp'?-1:1)));
       if(to===index)return;
       const order=initial.slice();order.splice(index,1);order.splice(to,0,id);commit(order,id);
     };
     handle.onpointerdown=e=>{
       if(e.button!==0||!e.isPrimary||gesture)return;
       const boxes=rows.map(r=>r.getBoundingClientRect());
       gesture={pointer:e.pointerId,start:e.clientY,target:index,boxes};
       handle.setPointerCapture(e.pointerId);row.classList.add('queue-lifted');
     };
     handle.onpointermove=e=>{
       if(!gesture||gesture.pointer!==e.pointerId)return;
       const {boxes,start}=gesture;
       const delta=Math.max(boxes[0].top-boxes[index].top,
         Math.min(boxes.at(-1).bottom-boxes[index].bottom,e.clientY-start));
       const middle=boxes[index].top+boxes[index].height/2+delta;
       let target=index;
       let nearest=Infinity;
       boxes.forEach((box,i)=>{
         const distance=Math.abs(middle-(box.top+box.height/2));
         if(distance<nearest){nearest=distance;target=i;}
       });
       gesture.target=target;
       rows.forEach((r,i)=>{
         if(r===row){r.style.transform='translateY('+delta+'px) scale(1.015)';return;}
         const slot=i>index&&i<=target?i-1:i<index&&i>=target?i+1:i;
         r.style.transform='translateY('+(boxes[slot].top-boxes[i].top)+'px)';
       });
     };
     function end(e) {
       if(!gesture||gesture.pointer!==e.pointerId)return;
       const target=gesture.target;gesture=null;
       rows.forEach(r=>{r.style.transform='';r.classList.remove('queue-lifted')});
       if(e.type==='pointerup'&&target!==index){
         const order=initial.slice();order.splice(index,1);order.splice(target,0,id);commit(order,id);
       }
     }
     handle.onpointerup=end;handle.onpointercancel=end;handle.onlostpointercapture=end;
   }
 }
 const panels=['speed','timer','queue','saved','chapters','resume'];
 function render(){if(screen==='discover'||screen==='saved')discover();else player();if(panels.includes(screen))showPanel(screen);else if(panel.open)panel.close();update();}
 function open(name,replace=false){screen=['discover','player','seek',...panels].includes(name)?name:'discover';T.route(screen,replace);render();if(screen==='seek')document.querySelector('#scrub')?.focus();}
 function rerender(a){render();(panel.open?panel:view).querySelector('[data-action="'+a+'"]:not(:disabled)')?.focus();}
 document.addEventListener('click',e=>{const el=e.target.closest('button');if(!el)return;const a=el.dataset.action;if(el.classList.contains('queue-handle'))return;
 if(el.dataset.play!==undefined){open('player');selectTrack(+el.dataset.play,true);return;}
 if(el.dataset.anchor!==undefined){seek(+el.dataset.anchor);open('player');return;}
 if(a==='close'){open(screen==='saved'?'discover':'player',true);return;}
 if(a==='discover'||a==='player'||panels.includes(a)){open(a);return;}
 if(a==='continue'||a==='restart'){if(a==='restart')seek(0);open('player');play();return;}
 if(a==='play'){if(audio.paused)play();else audio.pause();return;}
 if(a==='rewind'||a==='forward'){seek((audio.readyState>=1?audio.currentTime:pos())+(a==='rewind'?-5:5));return;}
 if(a.startsWith('rate-')){s.speed=+a.slice(5);audio.playbackRate=s.speed;note.textContent='播放速度已设为 '+s.speed+' 倍';}
 else if(a.startsWith('sleep-')){const mode=a.slice(6);s.timer=mode==='end'?'end':mode==='off'?null:Date.now()+(+mode)*1000;note.textContent=s.timer?'已设置定时停止':'已关闭定时';}
 else if(a.startsWith('add-')){const id=+a.slice(4);if(id!==s.id&&!s.queue.includes(id))s.queue.push(id);}
 else if(a.startsWith('drop-'))s.queue=s.queue.filter(i=>i!==+a.slice(5));
 else if(a.startsWith('up-')){const i=s.queue.indexOf(+a.slice(3));if(i>0)[s.queue[i],s.queue[i-1]]=[s.queue[i-1],s.queue[i]];}
 else if(a==='star'||a.startsWith('unsave-')){const id=a==='star'?s.id:+a.slice(7);s.saved=s.saved.includes(id)?s.saved.filter(i=>i!==id):[...s.saved,id];}
 else return;save();rerender(a);
 });
 document.addEventListener('input',e=>{if(e.target.id==='scrub')seek(+e.target.value);});
 audio.addEventListener('loadedmetadata',()=>{audio.currentTime=Math.min(initialSeek,Math.max(0,audio.duration-.05));audio.playbackRate=s.speed;update();});
 audio.addEventListener('timeupdate',()=>{if(audio.readyState>=1&&Math.floor(audio.currentTime)!==lastSaved){lastSaved=Math.floor(audio.currentTime);capture();}update();});
 audio.addEventListener('play',update);audio.addEventListener('pause',update);
 audio.addEventListener('ended',()=>{s.positions[s.id]=0;const stop=s.timer==='end'||(typeof s.timer==='number'&&Date.now()>=s.timer);if(stop){s.timer=null;note.textContent='定时结束，已停止播放。';}if(stop||!s.queue.length){seek(0);save();render();return;}const next=s.queue.shift();selectTrack(next,true);});
 setInterval(()=>{if(typeof s.timer==='number'&&Date.now()>=s.timer){s.timer=null;audio.pause();capture();note.textContent='定时结束，已暂停。';}update();},500);
 window.addEventListener('pagehide',capture);window.addEventListener('hashchange',()=>open(T.hash()||'discover',true));
 load(s.id);open(T.hash()||'discover',true);
})();
