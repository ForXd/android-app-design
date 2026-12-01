(() => {
  const board = document.querySelector('#board');
  const status = document.querySelector('#status');
  const $ = selector => board.querySelector(selector);
  const all = selector => [...board.querySelectorAll(selector)];
  const clip = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const ease = t => t * t * (3 - 2 * t);
  const media = '../../../scenes/cinema/media/';
  let fit = 1, scene, run = 0;
  const portrait=()=>innerWidth/innerHeight<.8;
  function size() {
    const w=portrait()?360:480;
    fit=Math.min(innerWidth/w,innerHeight/320);
    board.style.width=w+'px';board.style.height=(portrait()?innerHeight/fit:320)+'px';
    board.style.setProperty('--fit', fit);
  }
  let portraitBefore=portrait();
  addEventListener('resize',()=>{const changed=portraitBefore!==portrait();portraitBefore=portrait();size();if(changed&&scene){++run;mount();}});size();
  function gesture(node, {start = () => {}, move, end}) {
    let active;
    node.addEventListener('pointerdown', e => {
      if (active || e.button !== 0 || !e.isPrimary) return;
      active = {id:e.pointerId, x:e.clientX, y:e.clientY, at:performance.now(), lastX:e.clientX, lastY:e.clientY, vx:0, vy:0};
      node.setPointerCapture(e.pointerId); start(e);
    });
    node.addEventListener('pointermove', e => {
      if (!active || active.id !== e.pointerId) return;
      const now = performance.now(), dt = Math.max(8, now - active.at);
      active.vx = (e.clientX - active.lastX) / fit / dt;
      active.vy = (e.clientY - active.lastY) / fit / dt;
      active.at = now; active.lastX = e.clientX; active.lastY = e.clientY;
      move?.((e.clientX - active.x) / fit, (e.clientY - active.y) / fit);
    });
    function finish(e) {
      if (!active || active.id !== e.pointerId) return;
      const a = active; active = null;
      const stale = performance.now() - a.at > 100;
      end(e.type !== 'pointerup', stale ? 0 : a.vx, stale ? 0 : a.vy);
    }
    ['pointerup','pointercancel','lostpointercapture'].forEach(type => node.addEventListener(type, finish));
  }
  function timing(node, enabled, duration=330) {
    node.style.transition = enabled && !reduced() ? 'transform '+duration+'ms cubic-bezier(.22,.78,.21,1)' : 'none';
  }
  function animate(ms, frame, token) {
    return new Promise(resolve => {
      const start = performance.now();
      function next(now) {
        if (run !== token) { resolve(false); return; }
        const p = reduced() ? 1 : clip((now-start)/ms, 0, 1);
        frame(p); if (p < 1) requestAnimationFrame(next); else resolve(true);
      }
      requestAnimationFrame(next);
    });
  }

  function sheet() {
    const streets = Array.from({length:28},(_,i)=>'<path d="M'+(-130+i*32)+' -40 l95 310 M-20 '+(i*16)+' l520 -79"/>').join('');
    const land = 'M-25 -10H350Q314 19 284 28Q254 32 235 61L192 76L186 103L152 119L130 154L87 172L95 191L47 218L-10 219Z';
    board.innerHTML = '<div class="map-back"><svg viewBox="0 0 480 320" aria-hidden="true"><defs><clipPath id="land"><path d="'+land+'"/></clipPath><pattern id="water" width="18" height="12" patternUnits="userSpaceOnUse"><path d="M2 6q3 -2 6 0t6 0" fill="none" stroke="#739e9e" stroke-width=".65"/></pattern></defs><rect width="480" height="320" fill="#a7c8c7"/><rect width="480" height="320" fill="url(#water)"/><path d="'+land+'" fill="#e9e4c6" stroke="#769583" stroke-width="3"/><g clip-path="url(#land)" stroke="#bdc5a6" fill="none">'+streets+'</g><path d="M-18 159Q75 119 109 126T183 96Q205 56 253 45" fill="none" stroke="#f8f0d4" stroke-width="11"/><path d="M74 164 Q155 123 185 111 T289 83 T381 51" stroke="#cd6041" stroke-width="3" stroke-dasharray="5 5" fill="none"/><circle cx="291" cy="83" r="9" fill="#f7f1df" stroke="#bd5035" stroke-width="3"/><circle cx="291" cy="83" r="3" fill="#bd5035"/><text x="305" y="92" fill="#365451" font-size="12">南岬港</text></svg></div><div class="map-top"><b>South Cape</b><span class="mono">35° 08′ N / 139° 37′ E</span></div><div class="compass">N</div><section class="sheet"><button class="sheet-handle grab" aria-label="拖动路线抽屉，或用上下方向键"></button><div class="sheet-heading"><h1>沿岸步道</h1><em>4.8 km</em></div><div class="route"><i>↗</i><div><b>南岬灯塔</b><small>沿栈道向东，经过旧码头。</small></div></div><div class="route"><i>◉</i><div><b>船坞观景台</b><small>终点，海湾东岸</small></div></div><div class="route phone-extra"><i>◷</i><div><b>步行约 65 分钟</b><small>单程 4.8 公里 · 沿海岸线</small></div></div></section>';
    const panel=$('.sheet'), map=$('.map-back'), handle=$('.sheet-handle');
    const stops=portrait()?[0,Math.round(board.offsetHeight*.23),Math.round(board.offsetHeight*.51)]:[0,76,135];
    let index=1,pos=stops[1],origin=pos,moved=false;
    map.querySelector('svg').setAttribute('preserveAspectRatio','xMidYMid slice');
    function set(y, smooth=false) {
      pos=y; timing(panel,smooth);timing(map,smooth);
      panel.style.transform='translateY('+y+'px)';
      map.style.transform='scale('+(0.97+clip(y,0,stops[2])/stops[2]*.035)+')';
    }
    function settle(i) {index=clip(i,0,2);set(stops[index],true);status.textContent=['路线已展开','路线半展开','路线已收起'][index];}
    set(stops[1]);
    gesture(handle,{start(){const matrix=getComputedStyle(panel).transform;
      origin=matrix==='none'?pos:new DOMMatrixReadOnly(matrix).m42;
      set(origin);moved=false;},move(x,y){moved||=Math.abs(y)>3;const raw=origin+y;set(raw<0?raw*.15:raw>stops[2]?stops[2]+(raw-stops[2])*.15:raw);},end(cancel,x,v){if(cancel){settle(index);return;}if(moved){let aim=pos+v*75;settle(stops.indexOf(stops.reduce((best,y)=>Math.abs(y-aim)<Math.abs(best-aim)?y:best)));}}});
    handle.onclick=e=>{if(!moved || e.detail===0)settle(index===0?2:0);moved=false;};
    handle.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();settle(index+(e.key==='ArrowUp'?-1:1));}};
    return async (anim,pause)=>{await pause(250);await anim(600,t=>set(stops[1]-(stops[1]+13)*ease(t)));settle(0);await pause(570);await anim(510,t=>set(stops[1]*ease(t)));settle(1);await pause(250);};
  }

  function passes() {
    let order=[0,1,2],at=0;
    const names=['Eastbound','Night train','Coast line'],colors=['#fff0bf','#f1ae7c','#ace0cb'];
    board.innerHTML='<div class="pass-bg"></div><div class="rail-top"><i>R</i><span>海港通勤票夹</span></div><div class="tickets"></div><div class="queue-footer"><span>滑走已用车票</span><button type="button">下一张</button></div>';
    const ticketRoom=$('.tickets');
    function render(focus=false){
      $('.tickets').innerHTML=order.slice().reverse().map((id,j)=>{
        const level=2-j,from=['北港','海门','西山'][id],to=['东岸','南站','海岬'][id];
        return '<button class="ticket grab" data-id="'+id+'" style="background:'+colors[id]+';transform:translateY('+(-level*10)+'px) scale('+(1-level*.04)+')" '+(level?'inert tabindex="-1"':'aria-label="滑走 '+from+' 到 '+to+' 的车票"')+'><span class="ticket-line mono"><span>HARBOR TRANSIT</span><span>0'+(id+1)+' / 03</span></span><strong>'+names[id]+'</strong><span>'+from+'　→　'+to+'</span><span class="ticket-spec phone-extra"><span><small>发车时间</small><b>'+['08:40','11:15','18:30'][id]+'</b></span><span><small>站台</small><b>0'+(id+2)+'</b></span></span><span class="bottom mono"><span>VALIDATED / 已检票</span><i class="bar"></i></span></button>';}).join('');
      at=0;const node=$('.ticket:not([inert])');arm(node);if(focus)node.focus({preventScroll:true});
    }
    let ticketGeneration=0,busy=false;
    function pull(x,slow=false){const n=$('.ticket:not([inert])');at=x;timing(n,slow,230);n.style.transform='translateX('+x+'px) rotate('+(x/32)+'deg)';}
    function dismiss(dir,focus=false){
      if(busy)return;busy=true;pull(dir*490,true);const g=++ticketGeneration;
      setTimeout(()=>{if(g!==ticketGeneration||!ticketRoom.isConnected||document.body.dataset.study!=='swipe-pass')return;
        order.push(order.shift());busy=false;render(focus);status.textContent='下一张票 '+names[order[0]];},reduced()?1:240);
    }
    function arm(n){let moved=false,origin=0;gesture(n,{start(){
      moved=false;if(busy)return;
      const matrix=getComputedStyle(n).transform;origin=matrix==='none'?0:new DOMMatrixReadOnly(matrix).m41;
      pull(origin);
    },move(x){if(!busy){moved||=Math.abs(x)>4;pull(origin+x);}},end(cancel,v){if(!busy){if(!cancel&&(Math.abs(at)>80||Math.abs(at)>6&&Math.abs(v)>.55))dismiss(Math.sign(at));else pull(0,true);}}});n.onclick=e=>{if(!moved&&!busy)dismiss(1,e.detail===0);};}
    $('.queue-footer button').onclick=()=>dismiss(1);render();
    return async(anim,pause)=>{await pause(220);await anim(370,t=>pull(44*ease(t)));pull(0,true);await pause(420);await anim(390,t=>pull(-105*ease(t)));dismiss(-1);await pause(580);};
  }

  function crate() {
    const names=['Moss Radio','Sun Dial','After Hours'],subs=['苔藓电台 / 自然声场','日晷 / 午后现场','深夜频段 / 合成器'];
    const pitch=portrait()?90:77;let order=[0,1,2],holding=null,origin=0,startSlot=0,dragY=0;
    board.innerHTML='<div class="crate-top"><b>Record crate</b><span>播放队列 / 03</span></div><ol class="crate-list">'+names.map((n,i)=>'<li class="record" data-id="'+i+'"><span class="sleeve" data-art="'+i+'"><i></i></span><span><b>'+n+'</b><small>'+subs[i]+'</small></span><button class="grip grab" aria-label="移动 '+n+'，按上下方向键" type="button">⠿</button></li>').join('')+'</ol>';
    board.insertAdjacentHTML('beforeend','<div class="crate-cover phone-extra"><div></div><span>自然声场<br><b>Moss Radio</b></span></div>');
    const nodes=all('.record'), list=$('.crate-list');
    function layout(){order.forEach((id,slot)=>{const n=nodes[id];n.style.transform='translateY('+(holding===id?dragY:slot*pitch)+'px) scale('+(holding===id?1.035:1)+')';n.classList.toggle('picked',holding===id);});}
    function place(id,target){order.splice(order.indexOf(id),1);order.splice(target,0,id);}
    function lift(id){holding=id;startSlot=order.indexOf(id);const matrix=getComputedStyle(nodes[id]).transform;
      origin=matrix==='none'?startSlot*pitch:new DOMMatrixReadOnly(matrix).m42;
      dragY=origin;layout();}
    function move(y){dragY=clip(origin+y,-10,2*pitch+12);place(holding,clip(Math.round(dragY/pitch),0,2));layout();}
    function drop(cancel){const id=holding;if(id===null)return;if(cancel)place(id,startSlot);holding=null;layout();const focus=document.activeElement===nodes[id].querySelector('button');order.forEach(i=>list.append(nodes[i]));if(focus)nodes[id].querySelector('button').focus({preventScroll:true});status.textContent=names[id]+'，第 '+(order.indexOf(id)+1)+' 首';}
    for(const n of nodes){const id=+n.dataset.id,btn=n.querySelector('button');gesture(btn,{start:()=>lift(id),move:(x,y)=>move(y),end:c=>drop(c)});btn.onkeydown=e=>{if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;e.preventDefault();lift(id);move((e.key==='ArrowUp'?-1:1)*pitch);drop(false);};btn.onclick=e=>{if(e.detail===0){lift(id);move(startSlot===2?-2*pitch:pitch);drop(false);}};}
    layout();return async(anim,pause)=>{await pause(250);lift(0);await anim(760,t=>move(132*ease(t)));await anim(340,t=>move(132-48*ease(t)));drop(false);await pause(620);};
  }

  function dial(){
    board.innerHTML='<div class="finder"><img src="'+media+'ridge.jpg" alt="山峰取景预览"><span class="serial mono">FIELD CAMERA / 35 MM</span><i class="level-mark"></i></div><div class="dial-case"><div class="dial-head"><span>水平校正</span><output></output></div><div class="ruler grab" role="slider" tabindex="0" aria-label="水平校正角度" aria-valuemin="-18" aria-valuemax="18"><div class="ruler-strip"></div><i class="indicator"></i></div></div>';
    const ticks=$('.ruler-strip'),ruler=$('.ruler'),out=$('output');let angle=-6,origin=angle;
    for(let i=-38;i<=38;i++){const mark=document.createElement('i');mark.style.left=i*9+'px';if(i%5===0){mark.className='big';const num=document.createElement('em');num.textContent=i;num.style.left=i*9+'px';ticks.append(num);}ticks.append(mark);}
    function set(v,soft=false){angle=clip(v,-18,18);timing(ticks,soft,170);ticks.style.transform='translateX('+(-angle*9)+'px)';$('.finder img').style.setProperty('--roll',angle+'deg');out.textContent=(angle>0?'+':'')+angle.toFixed(1)+'°';ruler.setAttribute('aria-valuenow',angle.toFixed(1));}
    gesture(ruler,{start(){origin=angle;},move(x){set(origin-x/9);},end(cancel){set(cancel?origin:Math.round(angle*2)/2,true);}});
    ruler.onkeydown=e=>{const keys={ArrowLeft:-.5,ArrowRight:.5,Home:-36,End:36};if(e.key in keys){e.preventDefault();set(angle+keys[e.key],true);}};
    set(angle);return async(anim,pause)=>{await pause(210);await anim(740,t=>set(-6+14*ease(t)));await pause(220);await anim(565,t=>set(8-8*ease(t)));set(0,true);await pause(230);};
  }

  function hold(){
    board.innerHTML='<div class="darkroom"></div><div class="film" aria-hidden="true">'+['film','ridge','night'].map(i=>'<img src="'+media+i+'.jpg" alt="">').join('')+'</div><div class="archive-head"><b>Contact sheet</b><small>暗房底片 / 三幅</small></div><button class="hold"><span class="fill"></span><span class="label"></span></button>';
    const btn=$('.hold'),label=$('.label'),fill=$('.fill');let amount=0,finished=false,af=0,pressed=false;
    function paint(v){amount=clip(v,0,1);fill.style.setProperty('--p',amount);label.textContent=finished?'已封存 · 重新取出':amount>0?'继续按住以封存':'按住封存底片';}
    function done(){finished=true;pressed=false;board.classList.add('finished');paint(1);status.textContent='三幅底片已封存';}
    function begin(){if(pressed||finished)return;pressed=true;cancelAnimationFrame(af);let start=performance.now()-amount*940;function tick(n){if(!pressed||!btn.isConnected)return;paint((n-start)/940);if(amount===1)done();else af=requestAnimationFrame(tick);}af=requestAnimationFrame(tick);}
    function release(){pressed=false;cancelAnimationFrame(af);if(finished)return;const original=amount,at=performance.now();function tick(n){if(pressed||!btn.isConnected)return;const t=reduced()?1:clip((n-at)/170,0,1);paint(original*(1-ease(t)));if(t<1)af=requestAnimationFrame(tick);}af=requestAnimationFrame(tick);}
    function reset(){pressed=false;finished=false;board.classList.remove('finished');paint(0);}
    let restoreClick=false;
    btn.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;btn.setPointerCapture(e.pointerId);restoreClick=finished;if(!finished)begin();};
    btn.onpointermove=e=>{if(!pressed)return;const r=btn.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)release();};
    btn.onpointerup=()=>{release();if(restoreClick){reset();restoreClick=false;}};
    btn.onpointercancel=release;btn.onlostpointercapture=release;btn.onblur=release;
    btn.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat){restoreClick=finished;if(!finished)begin();}}};
    btn.onkeyup=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();release();if(restoreClick){reset();restoreClick=false;}}};
    btn.onclick=e=>{if(e.detail===0&&!e.pointerType&&!pressed){if(finished)reset();else done();}};
    paint(0);return async(anim,pause)=>{await pause(220);await anim(285,t=>paint(t*.36));await anim(160,t=>paint(.36*(1-ease(t))));await pause(180);await anim(940,t=>paint(t));done();await pause(395);};
  }

  const entries={'harbor-sheet':sheet,'swipe-pass':passes,'crate-order':crate,'field-dial':dial,'hold-archive':hold};
  function mount(){board.classList.remove('finished');const id=location.hash.slice(1);document.body.dataset.study=Object.hasOwn(entries,id)?id:'harbor-sheet';status.textContent='';scene=entries[document.body.dataset.study]();}
  for(const type of ['pointerdown','keydown'])board.addEventListener(type,()=>{++run;},true);
  addEventListener('hashchange',()=>{++run;mount();});
  window.demoPlay=async()=>{const token=++run;mount();const check=()=>{if(token!==run)throw new DOMException('演示已中断','AbortError');};try{await scene(async(ms,f)=>{check();await animate(ms,f,token);check();},async ms=>{check();await wait(ms);check();});}catch(e){if(e.name!=='AbortError')throw e;}};
  mount();
})();
