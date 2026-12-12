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
    const w=portrait()?360:clip(innerWidth/innerHeight*320,480,600);
    fit=Math.min(innerWidth/w,innerHeight/(portrait()?595:320));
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

  // Lucide v1.90.0, ISC. See ../../../icons/LICENSE-lucide.txt.
  const paths={
    "footprints": "<path d=\"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0\" /><path d=\"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0\" /><path d=\"M16 17h4\" /><path d=\"M4 13h4\" />",
    "route": "<path d=\"M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15\" /><circle cx=\"18\" cy=\"19\" r=\"3\" /><circle cx=\"6\" cy=\"5\" r=\"3\" />",
    "mountain": "<path d=\"M9.895 2.553a1 1 0 0 0-1.777-.021l-.061.135-6 17A1 1 0 0 0 3 21h18a1 1 0 0 0 .942-1.336l-5-14a1 1 0 0 0-1.717-.296l-1.208 1.993a1 1 0 0 1-1.752-.067z\" />",
    "clock-3": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 6v6h4\" />",
    "train-front": "<path d=\"M8 3.1V7a4 4 0 0 0 8 0V3.1\" /><path d=\"m9 15-1-1\" /><path d=\"m15 15 1-1\" /><path d=\"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z\" /><path d=\"m8 19-2 3\" /><path d=\"m16 19 2 3\" />",
    "chevron-right": "<path d=\"m9 18 6-6-6-6\" />",
    "grip-horizontal": "<circle cx=\"12\" cy=\"9\" r=\"1\" /><circle cx=\"19\" cy=\"9\" r=\"1\" /><circle cx=\"5\" cy=\"9\" r=\"1\" /><circle cx=\"12\" cy=\"15\" r=\"1\" /><circle cx=\"19\" cy=\"15\" r=\"1\" /><circle cx=\"5\" cy=\"15\" r=\"1\" />",
    "audio-lines": "<path d=\"M2 10v3\" /><path d=\"M6 6v11\" /><path d=\"M10 3v18\" /><path d=\"M14 8v7\" /><path d=\"M18 5v13\" /><path d=\"M22 10v3\" />",
    "grid-3x3": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /><path d=\"M3 9h18\" /><path d=\"M3 15h18\" /><path d=\"M9 3v18\" /><path d=\"M15 3v18\" />",
    "minus": "<path d=\"M5 12h14\" />",
    "plus": "<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />",
    "archive": "<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\" /><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\" /><path d=\"M10 12h4\" />",
    "archive-restore": "<path d=\"M12 13v8\" /><path d=\"M20 8v11a2 2 0 0 1-2 2h-2\" /><path d=\"M4 8v11a2 2 0 0 0 2 2h2\" /><path d=\"m9 16 3-3 3 3\" /><rect x=\"2\" y=\"3\" width=\"20\" height=\"5\" rx=\"1\" />",
    "aperture": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m14.31 8 5.74 9.94\" /><path d=\"M9.69 8h11.48\" /><path d=\"m7.38 12 5.74-9.94\" /><path d=\"M9.69 16 3.95 6.06\" /><path d=\"M14.31 16H2.83\" /><path d=\"m16.62 12-5.74 9.94\" />",
    "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" />",
    "navigation-2": "<path d=\"M5.43 20.9a1 1 0 0 1-1.36-1.28l7-17a1 1 0 0 1 1.85 0l7 17a1 1 0 0 1-1.35 1.28l-5.28-2.5a3 3 0 0 0-2.58 0z\" />",
    "check": "<path d=\"M20 6 9 17l-5-5\" />",
    "move-horizontal": "<path d=\"m18 8 4 4-4 4\" /><path d=\"M2 12h20\" /><path d=\"m6 8-4 4 4 4\" />",
    "images": "<path d=\"m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16\" /><path d=\"M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2\" /><circle cx=\"13\" cy=\"7\" r=\"1\" fill=\"currentColor\" /><rect x=\"8\" y=\"2\" width=\"14\" height=\"14\" rx=\"2\" />"
  };
  const icon=name=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+paths[name]+'</svg>';

  function sheet() {
    // Extend the coast and road network beyond the viewport so panning never exposes a tile edge.
    const shore = 'M-430 -220H680L466 -70 397 -28 377 28 343 46 311 51 290 67 298 89 281 110 250 116Q215 112 201 145L191 179 163 205 130 215Q95 222 108 257L88 275 50 269 7 307 -17 310 -61 337 -86 333 -95 349 -124 363 -164 424 -430 518Z';
    const route = 'M65 254L83 241 87 215 113 193 142 186 161 175 183 148 185 130 203 101 227 91 247 98 271 86';
    const blocks=Array.from({length:38},(_,i)=>`<path d="M${-512+i*28} -195l239 680M-427 ${-100+i*21}l1020 -245"/>`).join('');
    const stations=[
      ['南岬灯塔','起点 · 沿西侧栈道出发','film',65,254],
      ['中央旧码头','2.1 km · 过木桥后右转','episode-2',161,175],
      ['船坞观景台','4.8 km · 终点','night',271,86]
    ];
    board.innerHTML=`
      <div class="map-back">
        <svg viewBox="0 0 360 560" aria-hidden="true">
          <defs><clipPath id="land"><path d="${shore}"/></clipPath><path id="walk" d="${route}"/></defs>
          <g fill="none" stroke="#2c6878" opacity=".48">
            <path d="M-40 401 Q104 359 131 299T288 195 T400 91" stroke-dasharray="6 4"/>
            <path d="M-10 446L385 248" stroke-dasharray="5 6"/>
          </g>
          <path d="${shore}" fill="#212b3a" stroke="#183c50" stroke-width="14"/>
          <g clip-path="url(#land)">
            <g stroke="#303e50" stroke-width="4">${blocks}</g>
            <path d="M-4 8L79 -14 103 66 53 83 32 114 -12 125Z M293 -12L334 55 252 95 230 45Z M-18 206L55 188 88 231 73 296H-11Z" fill="#224a42"/>
            <path d="M-403 244L-15 181Q82 169 79 103T177 58L425 -23 M143 -184L150 -50Q140 46 235 70L313 86 M-189 -38L103 192 115 225" stroke="#415267" stroke-width="7" fill="none"/>
            <path d="M-410 398Q-104 382 -20 255T187 92Q320 70 294 -6L265 -174" stroke="#16212e" stroke-width="10" fill="none"/>
            <path d="M-410 398Q-104 382 -20 255T187 92Q320 70 294 -6L265 -174" stroke="#536782" stroke-width="6" fill="none"/>
          </g>
          <g fill="#a9bfcb" font-size="10"><text x="38" y="104">南山公园</text><text x="126" y="64">中心街</text><text x="10" y="157">港口西路</text></g>
          <g fill="none" stroke-linejoin="round"><use href="#walk" stroke="#0d202e" stroke-width="10"/><use href="#walk" stroke="#2ef1eb" stroke-width="9" opacity=".32" style="filter:blur(4px)"/><use href="#walk" stroke="#5cffe1" stroke-width="4.5"/></g>
          ${stations.map(([name,,,x,y],i)=>`<g transform="translate(${x} ${y})">
            <circle r="15" fill="#5cffe1" opacity=".19"/><circle r="9" fill="#0a2738" stroke="${i===2?'#b7fa4f':'#5cffe1'}" stroke-width="3"/>
            <circle r="4" fill="${i===2?'#b7fa4f':'#5cffe1'}"/>
            <text x="${i===2?-15:15}" y="${i===2?-8:15}" text-anchor="${i===2?'end':'start'}" fill="#f4fcff" font-size="12" font-weight="700" stroke="#0d2233" stroke-width="3" paint-order="stroke">${name}</text>
          </g>`).join('')}
          <text x="249" y="227" fill="#5698b5" font-size="15" transform="rotate(-21 249 227)" letter-spacing="5">南岬湾</text>
        </svg>
      </div>
      <div class="map-top">${icon('route')} 南岬 · 徒步路线</div><div class="compass">${icon('navigation-2')}</div>
      <section class="sheet">
        <button class="sheet-handle grab" aria-label="拖动路线抽屉，或用上下方向键"></button>
        <div class="sheet-heading"><h1>沿岸步道</h1><span>轻松</span></div>
        <div class="metrics">${icon('footprints')}4.8 km ${icon('clock-3')}65 分钟 ${icon('mountain')}爬升 86 m</div>
        <div class="route-photos">${stations.map(([name,,photo])=>`<div><img src="${media}${photo}.jpg" alt=""><span>${name}</span></div>`).join('')}</div>
        <ol>${stations.map(([name,info],i)=>`<li><i>${i+1}</i><b>${name}</b><small>${info}</small></li>`).join('')}</ol>
      </section>`;
    const panel=$('.sheet'),map=$('.map-back'),handle=$('.sheet-handle');
    const stops=portrait()?[0,147,302]:[0,85,204];
    let index=1,pos=stops[1],origin=pos,moved=false;
    function set(y,smooth=false) {
      pos=y;
      timing(panel,smooth,360);timing(map,smooth,360);
      panel.style.transform=`translateY(${pos}px)`;
      const amount=reduced()?0:clip((pos-stops[1])/stops[1],-1,1);
      map.style.transform=`translateY(${amount*44}px) scale(${1+amount*.15})`;
    }
    function settle(i) {
      index=clip(i,0,2);set(stops[index],true);
      status.textContent=['路线已展开','路线半展开','路线已收起'][index];
    }
    set(stops[1]);
    gesture(handle,{
      start(){
        const matrix=getComputedStyle(panel).transform;
        origin=matrix==='none'?pos:new DOMMatrixReadOnly(matrix).m42;
        set(origin);moved=false;
      },
      move(x,y){
        moved||=Math.abs(y)>3;
        const raw=origin+y;
        set(raw<0?raw*.15:raw>stops[2]?stops[2]+(raw-stops[2])*.15:raw);
      },
      end(cancel,x,v){
        if(cancel){settle(index);return;}
        if(moved){
          const aim=pos+v*75;
          settle(stops.indexOf(stops.reduce((best,y)=>Math.abs(y-aim)<Math.abs(best-aim)?y:best)));
        }
      }
    });
    handle.onclick=e=>{if(!moved || e.detail===0)settle(index===0?2:0);moved=false;};
    handle.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();settle(index+(e.key==='ArrowUp'?-1:1));}};
    return async (anim,pause)=>{
      await pause(240);await anim(530,t=>set(stops[1]-(stops[1]+8)*ease(t)));settle(0);
      await pause(630);await anim(480,t=>set(stops[1]*ease(t)));settle(1);await pause(300);
    };
  }

  function passes() {
    const cards=[
      ['北港','东岸','BEIGANG','DONGAN','08:40','09:25','G214','06A','night','#7df4ff'],
      ['海门','南站','HAIMEN','NANZHAN','11:15','12:30','D315','10F','ridge','#f691ff'],
      ['西山','海岬','XISHAN','HAIJIA','18:30','19:42','C162','08C','episode-2','#adc7ff']
    ];
    const order=[0,1,2];
    let at=0,busy=false;
    board.innerHTML=`
      <header class="rail-top"><h1>我的车票</h1><span class="mono"></span></header>
      <div class="tickets"></div>
      <footer class="queue-footer"><span>${icon('move-horizontal')} 左右滑动换票</span>
        <button type="button">下一张 ${icon('chevron-right')}</button>
      </footer>`;
    const ticketRoom=$('.tickets');
    function stack(level) {
      return `translateY(${-level*(portrait()?15:11)}px) scale(${1-level*.065})`;
    }
    function render(focus=false){
      ticketRoom.innerHTML=order.slice().reverse().map((id,j)=>{
        const level=2-j,[from,to,start,end,depart,arrive,train,seat,photo,tint]=cards[id];
        return `<button class="ticket grab" data-id="${id}" style="--tint:${tint};transform:${stack(level)}"
           ${level?'inert tabindex="-1"':'aria-label="滑走 '+from+' 到 '+to+' 的车票"'}>
          <span class="pass-head">
            <img src="${media}${photo}.jpg" alt="">
            <span>${icon('train-front')}海岸快线</span>
            <strong>${train}</strong>
          </span>
          <span class="trip">
            <span><b>${from}</b><small class="mono">${start}</small>${depart}</span>
            <span class="rail">${icon('train-front')}</span>
            <span><b>${to}</b><small class="mono">${end}</small>${arrive}</span>
          </span>
          <span class="ticket-spec">
            <span>日期<b>10 月 ${12+id} 日</b></span>
            <span>站台<b>0${2+id}</b></span>
            <span>车厢<b>0${5+id}</b></span>
            <span>座位<b>${seat}</b></span>
          </span>
          <span class="bottom"><span class="mono">ID &nbsp; 07${id+1} 426 510</span><span>${icon('check')}已核验</span></span>
        </button>`;
      }).join('');
      $('.rail-top span').textContent=`0${order[0]+1} / 03`;
      at=0;
      const node=$('.ticket:not([inert])');arm(node);
      if(focus)node.focus({preventScroll:true});
    }
    function pull(x,slow=false){
      const n=$('.ticket:not([inert])');
      at=x;timing(n,slow,230);
      n.style.transform=`translateX(${x}px) rotate(${clip(x/32,-10,10)}deg)`;
      const advance=clip(Math.abs(x)/165,0,1);
      all('.ticket[inert]').forEach((back,i)=>{
        timing(back,slow,235);
        back.style.transform=stack(2-i-advance);
      });
    }
    function dismiss(dir,focus=false){
      if(busy)return;
      busy=true;pull(dir*(board.offsetWidth+35),true);
      setTimeout(()=>{
        if(!ticketRoom.isConnected)return;
        order.push(order.shift());busy=false;render(focus);
        status.textContent='下一张票 '+cards[order[0]].slice(0,2).join(' 到 ');
      },reduced()?1:245);
    }
    function arm(n){
      let moved=false,origin=0;
      gesture(n,{
        start(){
          moved=false;if(busy)return;
          const matrix=getComputedStyle(n).transform;
          origin=matrix==='none'?0:new DOMMatrixReadOnly(matrix).m41;
          pull(origin);
        },
        move(x){if(!busy){moved||=Math.abs(x)>4;pull(origin+x);}},
        end(cancel,v){
          if(busy)return;
          if(!cancel&&(Math.abs(at)>80||Math.abs(at)>6&&Math.abs(v)>.55))dismiss(Math.sign(at));
          else pull(0,true);
        }
      });
      n.onclick=e=>{if(!moved||e.detail===0)dismiss(1,e.detail===0);};
      n.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();dismiss(e.key==='ArrowLeft'?-1:1,true);}};
    }
    $('.queue-footer button').onclick=()=>dismiss(1);render();
    return async(anim,pause)=>{
      await pause(220);await anim(370,t=>pull(52*ease(t)));pull(0,true);
      await pause(420);await anim(390,t=>pull(-115*ease(t)));dismiss(-1);await pause(580);
    };
  }

  // Procedural cover art. Each row uses the same radial design with a different harmonic.
  function spectrum(canvas,id,phase=0){
    const ctx=canvas.getContext('2d');
    const [a,b]=[['#59f1ff','#966dff'],['#70ffe0','#39a4f8'],['#fff570','#ff5193'],['#98a1ff','#e268ff']][id];
    const gradient=ctx.createLinearGradient(21,30,219,205);
    gradient.addColorStop(0,a);gradient.addColorStop(1,b);
    ctx.setTransform(canvas.width/240,0,0,canvas.height/240,0,0);
    ctx.clearRect(0,0,240,240);
    ctx.strokeStyle=gradient;
    ctx.lineWidth=id?1.8:.95;
    ctx.lineJoin='round';
    const layers=id?16:42,points=id?90:162;
    for(let i=0;i<layers;i++){
      const t=i/(layers-1);
      ctx.globalAlpha=.35+.65*t;
      ctx.beginPath();
      for(let j=0;j<=points;j++){
        const u=j/points*2*Math.PI;
        const angle=u+t*1.25+phase*.32;
        const ripple=Math.sin((3+id)*u+3*t+phase);
        const depth=9*Math.cos(u*(id+2)+t*2.7);
        const radius=40+43*t+16*ripple+depth;
        ctx.lineTo(120+radius*Math.cos(angle),120+radius*Math.sin(angle));
      }
      ctx.closePath();ctx.stroke();
    }
  }

  function crate() {
    const tracks=[
      ['Moss Radio','林间录音室','03:24'],
      ['Sun Dial','南方现场','04:16'],
      ['After Hours','夜班渡轮','04:02']
    ];
    const pitch=portrait()?82:74;
    let order=[0,1,2],holding=null,origin=0,startSlot=0,dragY=0;
    board.innerHTML=`
      <div class="crate-top"><h1>播放队列</h1><span>${icon('audio-lines')} 正在播放</span></div>
      <div class="crate-cover">
        <canvas width="512" height="512" aria-hidden="true"></canvas>
        <div class="song"><b>Orbital</b><small>Signal Station</small></div>
      </div>
      <div class="queue-intro"><h2>接下来播放</h2><span>3 首 · 11 分 42 秒</span></div>
      <ol class="crate-list">
        ${tracks.map(([name,artist,duration],i)=>`<li class="record" data-id="${i}">
          <canvas class="sleeve" width="132" height="132" aria-hidden="true"></canvas>
          <span class="record-name"><b>${name}</b><small>${artist}</small></span>
          <small class="duration mono">${duration}</small>
          <button class="grip grab" aria-label="移动 ${name}，按上下方向键" type="button">${icon('grip-horizontal')}</button>
        </li>`).join('')}
      </ol>`;
    const nodes=all('.record'),list=$('.crate-list');
    const cover=$('.crate-cover canvas');
    spectrum(cover,0);
    all('.sleeve').forEach((c,i)=>spectrum(c,i+1));
    let frame;
    function layout(){
      if(!reduced()){
        cancelAnimationFrame(frame);
        frame=requestAnimationFrame(()=>spectrum(cover,0,holding===null?order[0]*.46:dragY/pitch));
      }
      order.forEach((id,slot)=>{
        const n=nodes[id],raised=holding===id;
        n.style.transform=`translateY(${raised?dragY:slot*pitch}px) scale(${raised&&!reduced()?1.035:1})`;
        n.classList.toggle('picked',raised);
      });
      $('.queue-intro span').textContent=holding===null?'3 首 · 11 分 42 秒':`移至第 ${order.indexOf(holding)+1} 首`;
    }
    function place(id,target){
      order.splice(order.indexOf(id),1);order.splice(target,0,id);
    }
    function lift(id){
      holding=id;startSlot=order.indexOf(id);
      const matrix=getComputedStyle(nodes[id]).transform;
      origin=matrix==='none'?startSlot*pitch:new DOMMatrixReadOnly(matrix).m42;
      dragY=origin;layout();
    }
    function move(y){
      dragY=clip(origin+y,-10,2*pitch+12);
      place(holding,clip(Math.round(dragY/pitch),0,2));layout();
    }
    function drop(cancel){
      const id=holding;if(id===null)return;
      if(cancel)place(id,startSlot);
      holding=null;layout();
      const focus=document.activeElement===nodes[id].querySelector('button');
      order.forEach(i=>list.append(nodes[i]));
      if(focus)nodes[id].querySelector('button').focus({preventScroll:true});
      status.textContent=tracks[id][0]+'，第 '+(order.indexOf(id)+1)+' 首';
    }
    for(const n of nodes){
      const id=+n.dataset.id,btn=n.querySelector('button');
      gesture(btn,{start:()=>lift(id),move:(x,y)=>move(y),end:c=>drop(c)});
      btn.onkeydown=e=>{
        if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
        e.preventDefault();lift(id);place(id,clip(startSlot+(e.key==='ArrowUp'?-1:1),0,2));drop(false);
      };
      btn.onclick=e=>{if(e.detail===0){lift(id);place(id,(startSlot+1)%3);drop(false);}};
    }
    layout();
    return async(anim,pause)=>{
      await pause(220);lift(0);await anim(710,t=>move(2*pitch*ease(t)));await pause(160);
      await anim(370,t=>move((2-ease(t))*pitch));drop(false);await pause(560);
    };
  }

  function dial(){
    board.innerHTML=`
      <header class="camera-head">${icon('aperture')}<b>水平校正</b>
        <button class="toggle-grid" aria-label="构图网格" aria-pressed="true">${icon('grid-3x3')}</button>
      </header>
      <div class="finder">
        <img src="${media}ridge.jpg" alt="朝霞照亮雪山的取景预览">
        <div class="guide"></div><i class="level-mark"></i>
      </div>
      <div class="camera-info mono"><span>DSC_0724</span><span>35 mm &nbsp; ƒ/4 &nbsp; ISO 200</span></div>
      <div class="dial-case">
        <div class="dial-head"><button class="less" aria-label="减少半度">${icon('minus')}</button>
          <output></output><button class="more" aria-label="增加半度">${icon('plus')}</button>
        </div>
        <div class="ruler grab" role="slider" tabindex="0" aria-label="水平校正角度" aria-valuemin="-18" aria-valuemax="18">
          <div class="ruler-strip"></div><i class="indicator"></i>
        </div>
        <button class="zero">${icon('rotate-ccw')} 回正</button>
      </div>`;
    const ticks=$('.ruler-strip'),ruler=$('.ruler'),out=$('output'),photo=$('.finder img');
    let angle=-6,origin=angle;
    for(let i=-40;i<=40;i++){
      const mark=document.createElement('i');
      mark.style.left=i*9+'px';
      if(i%5===0){
        mark.className='big';
        const num=document.createElement('em');num.textContent=i;num.style.left=i*9+'px';ticks.append(num);
      }
      if(Math.abs(i)>18)mark.classList.add('muted');
      ticks.append(mark);
    }
    function set(v,soft=false){
      angle=clip(v,-18,18);
      timing(ticks,soft,170);timing(photo,soft,170);
      ticks.style.transform=`translateX(${-angle*9}px)`;
      const ratio=Math.max(photo.clientHeight/photo.clientWidth,photo.clientWidth/photo.clientHeight);
      const rad=Math.abs(angle)*Math.PI/180;
      const zoom=1.02+Math.sin(rad)*ratio;
      photo.style.transform=`scale(${zoom}) rotate(${angle}deg)`;
      out.textContent=(angle>0?'+':'')+angle.toFixed(1)+'°';
      ruler.setAttribute('aria-valuenow',angle.toFixed(1));
      ruler.setAttribute('aria-valuetext',out.textContent);
      $('.finder').classList.toggle('level',Math.abs(angle)<.1);
    }
    gesture(ruler,{start(){origin=angle;},move(x){set(origin-x/9);},end(cancel){set(cancel?origin:Math.round(angle*2)/2,true);}});
    ruler.onkeydown=e=>{
      const keys={ArrowLeft:-.5,ArrowRight:.5,Home:-36,End:36};
      if(Object.hasOwn(keys,e.key)){e.preventDefault();set(angle+keys[e.key],true);}
    };
    $('.less').onclick=()=>set(angle-.5,true);
    $('.more').onclick=()=>set(angle+.5,true);
    $('.zero').onclick=()=>set(0,true);
    $('.toggle-grid').onclick=e=>{
      const hidden=$('.guide').toggleAttribute('hidden');
      e.currentTarget.setAttribute('aria-pressed',String(!hidden));
    };
    set(angle);
    return async(anim,pause)=>{
      await pause(210);await anim(740,t=>set(-6+14*ease(t)));await pause(220);
      await anim(565,t=>set(8-8*ease(t)));set(0,true);await pause(250);
    };
  }

  function hold(){
    board.innerHTML=`
      <header class="archive-head">
        <div class="archive-kicker mono">${icon('images')} 影像归档</div>
        <h1>海岸影集</h1><span>3 张照片 · 南岬港</span>
      </header>
      <div class="archive-set" aria-hidden="true">
        <div class="storage-base"></div>
        <div class="film">
          ${['episode-2','ridge','night'].map(name=>`<div class="photo-layer"><img src="${media}${name}.jpg" alt=""></div>`).join('')}
        </div>
        <div class="archive-progress"><svg viewBox="0 0 84 84"><circle class="track" cx="42" cy="42" r="38"/><circle class="arc" cx="42" cy="42" r="38" pathLength="1"/></svg>${icon('archive')}${icon('check')}</div>
      </div>
      <button class="hold"><span class="fill"></span>${icon('archive')}${icon('archive-restore')}
        <span class="label"></span><span class="percent mono" aria-hidden="true"></span></button>
      <p class="caption">提前松开即可取消</p>`;
    const btn=$('.hold'),label=$('.label'),set=$('.archive-set');
    let amount=0,finished=false,af=0,pressed=false;
    function paint(v){
      amount=clip(v,0,1);
      btn.style.setProperty('--p',amount);
      set.style.setProperty('--p',reduced()?Number(finished):ease(amount));
      $('.arc').style.strokeDashoffset=1-amount;
      label.textContent=finished?'重新取出':amount>0?'继续按住':'按住封存照片';
      $('.percent').textContent=amount>0&&!finished?Math.floor(amount*100)+'%':'';
    }
    function done(){
      finished=true;pressed=false;board.classList.add('finished');
      $('.caption').textContent='已封存 3 张照片，可随时取出';
      paint(1);status.textContent='三张照片已封存';
    }
    function begin(){if(pressed||finished)return;pressed=true;cancelAnimationFrame(af);let start=performance.now()-amount*940;function tick(n){if(!pressed||!btn.isConnected)return;paint((n-start)/940);if(amount===1)done();else af=requestAnimationFrame(tick);}af=requestAnimationFrame(tick);}
    function release(){pressed=false;cancelAnimationFrame(af);if(finished)return;const original=amount,at=performance.now();function tick(n){if(pressed||!btn.isConnected)return;const t=reduced()?1:clip((n-at)/170,0,1);paint(original*(1-ease(t)));if(t<1)af=requestAnimationFrame(tick);}af=requestAnimationFrame(tick);}
    function reset(){pressed=false;finished=false;board.classList.remove('finished');$('.caption').textContent='提前松开即可取消';paint(0);status.textContent='照片已取出';}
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
