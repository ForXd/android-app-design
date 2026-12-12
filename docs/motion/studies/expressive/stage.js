(() => {
  'use strict';
  const art = document.getElementById('art');
  const stage = document.getElementById('stage');
  const result = document.getElementById('result');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const media = '../../../scenes/cinema/media/';
  const node = name => document.getElementById(name);
  const limit = t => Math.max(0, Math.min(1, t));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
  const smooth = t => t*t*(3-2*t);
  const list = (count, fn) => Array.from({length:count}, (_, i) => fn(i)).join('');
  const icon = name => `<svg class="icon"><use href="../../../icons/sprite.svg#${name}"/></svg>`;
  const action = (label, glyph) => `<span class="action">${icon(glyph)}<b id="label">${label}</b></span>`;
  function label(name, text) {
    const el = node(name);
    if (el.textContent !== text) el.textContent = text;
  }

  // The climbing profile and readout advance together between two checkpoints.
  const before = [0, 8, 4, 7, 2], after = [1, 0, 8, 3, 6];
  const heights = [70,61,62,55,59,53,42,41,35,27,33,31,40,39,49,50,44,47,43,37,38,28,20,24,15,7,13,12,21,32,30,38,43,40,43,32,35,28,19,20,14,18,24,18,21,17,30,35,40,38,46,55,53,59,61,66,65];
  const ridge = 'M' + heights.map((v, i) => `${i*320/(heights.length-1)} ${v}`).join('L');
  function trail() {
    art.innerHTML = `
      <img class="summit" alt="" src="${media}ridge.jpg">
      <span class="log-brand">${icon('activity')} TRAIL LOG <small>北岭穿越</small></span>
      <span class="mileage">
        <span class="log-caption">累计徒步里程 <b>KM</b></span>
        <svg viewBox="0 0 320 86" class="odometer">
          <defs><linearGradient id="edges" x2="0" y2="1">
            <stop stop-color="white" stop-opacity="0"/><stop offset=".12" stop-color="white"/>
            <stop offset=".88" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
          </linearGradient><mask id="rolling"><rect width="320" height="86" fill="url(#edges)"/></mask></defs>
          <g mask="url(#rolling)" text-anchor="middle" fill="currentColor">
            ${[28,85,142,218,275].map((x,i) => `<g id="digit-${i}" transform="translate(${x} 0)"><text/><text/></g>`).join('')}
            <circle cx="180" cy="72" r="8" fill="var(--accent)"/>
          </g>
        </svg>
      </span>
      <span class="elevation">
        <svg class="elevation-chart" viewBox="-6 0 332 95" preserveAspectRatio="none">
          <defs>
            <linearGradient id="slope" x2="0" y2="1">
              <stop stop-color="currentColor" stop-opacity=".54"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
            </linearGradient>
            <path id="profile" d="${ridge}" fill="none"/>
            <clipPath id="distance"><rect id="traveled" width="0" height="96"/></clipPath>
          </defs>
          <path d="M0 17H320M0 50H320M0 83H320" stroke="#fff" opacity=".28" stroke-dasharray="2 4"/>
          <use href="#profile" stroke="#758382" stroke-width="1.5"/>
          <g clip-path="url(#distance)">
            <path d="${ridge}V94H0Z" fill="url(#slope)"/>
            <use href="#profile" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
          </g>
          <g id="checkpoint">
            <path d="M0 0V90" stroke="currentColor" stroke-dasharray="2 3" opacity=".8"/>
            <circle r="9" fill="currentColor" opacity=".3"/>
            <circle r="5" fill="currentColor" stroke="#0a1819" stroke-width="2"/>
          </g>
        </svg>
        <span class="log-axis"><span>0</span><span>60</span><span>120 km</span></span>
      </span>
      <span class="log-stats"><span>累计爬升<strong id="ascent"></strong></span><span>全程进度<strong id="percent"></strong></span></span>
      ${action('切换里程','activity')}`;
  }
  function paintTrail(p) {
    before.forEach((digit, i) => {
      const u = ease(limit((p - i*.028)/.888));
      const v = digit + ((after[i]-digit+10)%10)*u;
      const n = Math.floor(v), y = 79 - (v-n)*86;
      const [a,b] = node('digit-'+i).children;
      a.setAttribute('y', y); b.setAttribute('y', y+86);
      a.textContent = n%10; b.textContent = (n+1)%10;
    });
    const t = ease(p), fraction = mix(84.72,108.36,t)/120;
    const position = fraction*(heights.length-1), i = Math.floor(position);
    const y = mix(heights[i], heights[i+1], position-i);
    node('checkpoint').setAttribute('transform',`translate(${fraction*320} ${y})`);
    node('traveled').setAttribute('width',fraction*320);
    label('ascent', Math.round(mix(2468,2875,t)).toLocaleString('en-US')+' m');
    label('percent',(fraction*100).toFixed(1)+'%');
  }

  // Nine paired corners share a winding direction. Each depth layer uses the
  // same outline, including when the user reverses halfway through a morph.
  const pointer = [[-61,-68],[69,-8],[30,8],[18,14],[55,52],[30,75],[-8,36],[-33,70],[-47,2]];
  const pen = [[-17,-44],[6,-67],[66,-7],[43,16],[39,12],[17,39],[-63,65],[-39,-16],[-12,-39]];
  function tools() {
    art.innerHTML = `
      <span class="studio-title">${icon('layers')} 图标设计 <small>VECTOR / 09</small></span>
      <span class="tool-name"><b id="tool">指针</b><small id="kind">Pointer</small></span>
      <svg viewBox="-140 -127 280 254" class="selection">
        <defs>
          <linearGradient id="enamel" x1="0" x2=".65" y2="1">
            <stop stop-color="#e7fffc"/><stop offset=".19" stop-color="#7ff6ff"/>
            <stop offset=".38" stop-color="#97a7ff"/><stop offset=".45" stop-color="#f7f4ff"/>
            <stop offset=".52" stop-color="#c6d4ff"/><stop offset=".76" stop-color="#9883fd"/>
            <stop offset=".92" stop-color="#efc6ff"/><stop offset="1" stop-color="#7ec4ff"/>
          </linearGradient>
          <linearGradient id="depth" x1="0" x2=".95" y2=".2">
            <stop stop-color="#7166ef"/><stop offset=".46" stop-color="#35238f"/>
            <stop offset=".65" stop-color="#7967ef"/><stop offset=".98" stop-color="#6448c9"/>
          </linearGradient>
          <path id="silhouette"/>
          <g id="handle"><rect x="-3" y="-3" width="6" height="6" fill="#fff" stroke="#6a59ed" stroke-width="1.2"/></g>
        </defs>
        <g id="framing" fill="none">
          <rect x="-94" y="-94" width="188" height="188" stroke="#8276ed" stroke-width=".9" />
          ${[-94,94].map(x=>[-94,94].map(y=>`<use href="#handle" x="${x}" y="${y}"/>`).join('')).join('')}
        </g>
        <g id="model" stroke-linejoin="round">
          ${list(9,i=>`<use href="#silhouette" x="${(8-i)*.45}" y="${9-i}" fill="url(#depth)" stroke="#4130a2" stroke-width="5"/>`)}
          <use href="#silhouette" fill="url(#enamel)" stroke="#5d4ad6" stroke-width="5"/>
          <use href="#silhouette" fill="none" stroke="#f9fbff" stroke-width="2.4"/>
          <g id="slit" stroke="#5343bb" stroke-width="5" fill="#f7f4ff" stroke-linecap="round">
            <path d="M-61 63L-14 14"/><circle cx="-10" cy="10" r="8"/>
            <path d="M-12 -39L39 12"/>
          </g>
        </g>
      </svg>
      <span class="palette"><i></i><i></i><i></i><i></i><small>9 个锚点</small></span>
      ${action('换成钢笔','rotate-ccw')}`;
  }
  function paintTools(p) {
    const u = ease(p);
    const d = pointer.map(([x,y],i) => (i?'L':'M')+mix(x,pen[i][0],u)+' '+mix(y,pen[i][1],u)).join(' ')+'Z';
    const angle = -10*Math.sin(Math.PI*u);
    node('silhouette').setAttribute('d',d);
    node('model').setAttribute('transform', `translate(0 -5) rotate(${angle})`);
    node('framing').setAttribute('transform',`rotate(${angle*.45}) scale(${1-.08*u})`);
    node('slit').setAttribute('opacity',limit((p-.5)*2));
    label('kind', p<.5?'Pointer':'Pen nib');
    label('tool', p<.5?'指针':'钢笔');
    label('label', p<.5?'换成钢笔':'换成指针');
  }

  function sound() {
    art.innerHTML = `
      <span class="audio-brand"><i></i> PULSE</span>
      <span class="audio-title" id="signal-state">轻触，感受声波</span>
      <svg viewBox="0 -150 400 300" class="soundfield" preserveAspectRatio="none">
        <defs>
          <linearGradient id="spectrum" x1="0" x2="1">
            <stop stop-color="#5367fd"/><stop offset=".18" stop-color="#59d8ff"/>
            <stop offset=".36" stop-color="#7dfddd"/><stop offset=".54" stop-color="#7a83ff"/>
            <stop offset=".73" stop-color="#f993ff"/><stop offset=".9" stop-color="#ff7870"/>
            <stop offset="1" stop-color="#ffd596"/>
          </linearGradient>
        </defs>
        <g id="strands" fill="none" stroke="url(#spectrum)" stroke-linecap="round">
          ${list(9, i=>`<path id="tone-${i}" stroke-width="${i%3===1?1.95:.95}" opacity="${i%3===1?1:.76}"/>`)}
        </g>
        <use href="#strands" class="halo"/>
        <path id="threads" fill="none" stroke="url(#spectrum)" stroke-width=".58" opacity=".48"/>
      </svg>
      <span class="meter">${list(41,()=>'<i></i>')}</span>
      ${action('触发脉冲','activity')}
      <small class="privacy">模拟语音信号，未启用麦克风</small>`;
  }
  function paintSound(p, phase) {
    const energy = .6+.54*p;
    let threads = '';
    for (let i=0; i<=40; i++) {
      const k = (i-20)/20;
      let d = 'M0 0';
      for(let j=1; j<=104; j++) {
        const u = j/104, a = u*Math.PI*2;
        const envelope = Math.pow(Math.max(0,Math.sin(Math.PI*u)),1.12);
        const wave = Math.sin(1.45*a+phase+2.24*k)*.64+Math.sin(2.55*a-phase*.5+k*.84)*.3+Math.cos(a+phase*1.5-k)*.16;
        const y = envelope*(energy*wave*113+k*12);
        d += 'L'+(u*400).toFixed(1)+' '+y.toFixed(1);
      }
      if (i%5===0) node('tone-'+i/5).setAttribute('d',d);
      else threads += d;
    }
    node('threads').setAttribute('d',threads);
    for (const [i,bar] of art.querySelectorAll('.meter i').entries()) {
      const envelope = Math.sin(Math.PI*i/40);
      const level = Math.abs(Math.sin(i*2.36+phase))*.55 + Math.abs(Math.cos(i*.38+phase))*.45;
      bar.style.height = (3+envelope*level*(9+p*29))+'px';
    }
    label('signal-state',p>.09?'正在接收脉冲':'轻触，感受声波');
  }

  const lines = ['我们看见的星光，','来自很久以前。'];
  function reader() {
    art.innerHTML = `
      <svg class="horizon" viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="atmosphere">
            <stop offset=".83" stop-color="#081329"/><stop offset=".913" stop-color="#163461"/>
            <stop offset=".924" stop-color="#619dfa"/><stop offset=".929" stop-color="#ecfeff"/>
            <stop offset=".935" stop-color="#74ceff"/><stop offset=".952" stop-color="#225cde"/>
            <stop offset="1" stop-color="#4477ff" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${list(152,i=>`<circle cx="${i*357%409}" cy="${i*i*37%181}" r="${.27+(i%7)/10}" fill="#cef6ff" opacity="${.25+(i%8)*.08}"/>`)}
        <circle cx="265" cy="585" r="540" fill="url(#atmosphere)"/>
      </svg>
      <span class="folio"><span>ORBIT</span><small>018 / 096</small></span>
      <span class="chapter">02　光的旅行</span>
      <span class="paragraph opening">夜晚的观测站里，最后一盏灯熄灭了。</span>
      <span class="quote">
        ${lines.map((line,i)=>`<span class="line">${line}<svg viewBox="0 0 300 60" preserveAspectRatio="none">
          <defs>
            <linearGradient id="beam-${i}" gradientUnits="userSpaceOnUse" x1="0" x2="300">
              <stop stop-color="#2368ff"/><stop offset=".67" stop-color="#594bff"/><stop offset="1" stop-color="#8730df"/>
            </linearGradient>
          </defs>
          <g id="stroke-${i}" fill="none" stroke-dasharray="1 1">
            <path pathLength="1" d="M2 31 Q52 ${i?32:29} 129 30 T284 29" stroke="url(#beam-${i})" stroke-width="39" opacity=".82"/>
            <path pathLength="1" d="M2 52 Q94 49 145 51 T287 49" stroke="#69deff" stroke-width="1.8" opacity=".9"/>
          </g>
        </svg></span>`).join('')}
      </span>
      <span class="paragraph ending">屏幕上的光点越来越密。它们从不同的年代出发，却在同一个夜晚，抵达这座山顶。</span>
      <span class="annotation"><span>深空手记</span>${action('标记摘句','bookmark')}</span>`;
  }
  function paintReader(p) {
    node('stroke-0').setAttribute('stroke-dashoffset',1-ease(limit(p/.54)));
    node('stroke-1').setAttribute('stroke-dashoffset',1-ease(limit((p-.43)/.57)));
    label('label',p>.5?'清除标记':'标记摘句');
  }

  const slips = [
    ['素材已同步','山脊 · 36 个文件','09:12','ridge'],
    ['预览已生成','夜港 · 1080p','09:24','night'],
    ['渲染已完成','沿岸 · 4K HDR','09:38','film']
  ];
  function inbox() {
    art.innerHTML = `
      <svg class="orbit" viewBox="-195 -180 390 360">
        <defs>
          <linearGradient id="glass" gradientTransform="rotate(33 .5 .5)">
            <stop stop-color="#bcffff"/><stop offset=".12" stop-color="#57d1ff"/>
            <stop offset=".34" stop-color="#2862f6"/><stop offset=".5" stop-color="#bb99ff"/>
            <stop offset=".65" stop-color="#fbccff"/><stop offset=".78" stop-color="#8962ff"/>
            <stop offset="1" stop-color="#64f4ff"/>
          </linearGradient>
        </defs>
        <g id="coil" stroke="url(#glass)" stroke-width="1.35" fill="#081441" fill-opacity=".075">
          ${list(132,i=>{
            const a=i/132*Math.PI*2, x=103*Math.cos(a), y=84*Math.sin(a)+23*Math.sin(2*a);
            const radius=36+17*Math.cos(a*3);
            return `<ellipse rx="${radius}" ry="68" transform="translate(${x} ${y}) rotate(${i*360/132+32*Math.cos(2*a)})"/>`;
          })}
        </g>
      </svg>
      <span class="press-title">云端渲染 <small>3 条动态</small></span>
      <span class="notifications">${slips.map(([title,subject,time,image],i)=>`
        <span id="slip-${i}" class="notice">
          <img src="${media+image}.jpg" alt="">
          <span><b>${title}</b><small>${subject}</small></span><time>${time}</time>
        </span>`).join('')}
      </span>
      ${action('展开通知','layers')}`;
  }
  function paintInbox(p) {
    slips.forEach((_,i)=>{
      const depth = 2-i, delay = i===0 ? .08 : 0;
      const u = smooth(limit((p-delay)/(1-delay)));
      const y = -depth*mix(.23,1.11,u), scale = 1-depth*.063*(1-u);
      node('slip-'+i).style.transform = `translateY(${y*100}%) rotate(${-depth*2.1*(1-u)}deg) scale(${scale})`;
    });
    node('coil').setAttribute('transform',`rotate(${-28+smooth(p)*50})`);
    label('label',p>.5?'收起通知':'展开通知');
  }

  const studies = {
    'digit-drift': ['里程滚轮', trail, paintTrail, 790],
    'glyph-forge': ['矢量铸形', tools, paintTools, 760],
    'signal-bloom': ['声纹脉冲', sound, paintSound, 1610],
    'ink-trace': ['光笔摘句', reader, paintReader, 980],
    'notice-fan': ['通知抽屉', inbox, paintInbox, 790]
  };
  let id, progress=0, phase=0, target=0, raf=0, settle=null, quietPulse=0;
  function draw(p, angle=0) {
    progress = limit(p);
    phase = angle;
    studies[id][2](progress, phase);
  }
  function describe() {
    const detail = {
      'digit-drift':target?'108.36 公里':'84.72 公里',
      'glyph-forge':target?'钢笔工具':'指针工具',
      'signal-bloom':'合成信号，未使用麦克风',
      'ink-trace':lines.join('')+(target?'已标记':'未标记'),
      'notice-fan':target?'已展开。'+slips.map(s=>s[0]+' '+s[2]).join('。'):'三条通知，最新一条是渲染已完成，09:38'
    }[id];
    result.textContent = detail;
    stage.setAttribute('aria-label',studies[id][0]+'。'+detail+'。'+node('label').textContent);
    if (id==='notice-fan') stage.setAttribute('aria-expanded',String(!!target));
    else stage.removeAttribute('aria-expanded');
  }
  function stop() {
    clearTimeout(quietPulse);
    cancelAnimationFrame(raf);
    if (settle) { const done=settle; settle=null; done(); }
  }
  function animate(duration, render) {
    stop();
    return new Promise(resolve=>{
      const started = performance.now();
      settle = resolve;
      function frame(now) {
        const t = limit((now-started)/duration);
        render(t);
        if (t<1) raf = requestAnimationFrame(frame);
        else { settle=null; describe(); resolve(); }
      }
      raf = requestAnimationFrame(frame);
    });
  }
  function activate() {
    const duration = studies[id][3];
    if (id==='signal-bloom') {
      const amplitude=progress, angle=phase;
      result.textContent='已触发合成脉冲';
      if (reduced.matches) {
        stop(); label('signal-state','已接收脉冲');
        quietPulse=setTimeout(()=>{draw(0);describe();},800);
        return;
      }
      return animate(duration,t=>{
        const pulse = Math.sin(Math.PI*t)**1.15;
        draw(amplitude*(1-t)+(1-amplitude)*pulse,angle+Math.PI*4*t);
      });
    }
    const start=progress;
    target = target?0:1;
    const end=target;
    if (reduced.matches) { stop(); draw(end); describe(); return; }
    return animate(Math.max(105,duration*Math.abs(end-start)),t=>draw(mix(start,end,t)));
  }
  stage.onclick = activate;
  window.demoPlay = () => {
    stop(); target=0; draw(0);
    if (reduced.matches) {
      if (id==='signal-bloom') { activate(); return Promise.resolve(); }
      target=1; draw(target); describe(); return Promise.resolve();
    }
    return animate(2450,t=>{
      if(id==='signal-bloom') {
        const k=limit((t-.1)/.8);
        draw(Math.sin(Math.PI*k)**1.15,Math.PI*4*k);
      } else {
        target=t<.69?1:0;
        draw(t<.1?0:t<.53?(t-.1)/.43:t<.69?1:1-limit((t-.69)/.29));
      }
    });
  };
  function init() {
    stop();
    const key=location.hash.slice(1);
    id=Object.hasOwn(studies,key)?key:'digit-drift';
    document.body.dataset.study=id;
    document.title=studies[id][0];
    studies[id][1]();
    target=0; draw(0); describe();
  }
  reduced.addEventListener('change', ()=>{stop();draw(target);describe();});
  window.addEventListener('hashchange',init);
  init();
})();
