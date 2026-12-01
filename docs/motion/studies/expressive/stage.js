(() => {
  'use strict';
  const art = document.querySelector('#art');
  const button = document.querySelector('#stage');
  const result = document.querySelector('#result');
  const limit = (x, min=0, max=1) => Math.max(min, Math.min(max, x));
  const mix = (from,to,p) => from+(to-from)*p;
  const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  const range = n => Array.from({length:n}, (_,i)=>i);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const studyTitles = {
    'digit-drift':'里程滚轮','glyph-forge':'矢量铸形','signal-bloom':'声纹脉冲',
    'ink-trace':'纸上留痕','notice-fan':'通知抽屉'
  };
  let id, progress=0, target=0, raf=0, settle=null, quietPulse=0, signalPhase=0;
  const byId = name => document.getElementById(name);
  const text = (x,y,value,attrs='') => '<text x="'+x+'" y="'+y+'" '+attrs+'>'+value+'</text>';
  function action(x,y,copy,color,ink) {
    return '<g transform="translate('+x+' '+y+')"><rect width="116" height="31" rx="15.5" fill="'+color+'"/>'+
      '<path d="M15 16h10m-4-4 4 4-4 4" stroke="'+ink+'" fill="none" stroke-width="1.7"/>'+
      text(34,20,copy,'class="control-label" id="control-copy" font-size="12.5" font-weight="600" fill="'+ink+'"')+'</g>';
  }
  function digitScene() {
    const positions=[43,112,181,271,340];
    return '<defs><clipPath id="roll-window"><rect x="26" y="83" width="429" height="110"/></clipPath></defs>'+
      '<g fill="#1d201d"><path d="M36 32h22l-5 5H31zm-5 9h22l-5 5H26z"/>'+
      text(67,45,'步行里程','font-size="15" font-weight="700"')+text(449,43,'DISTANCE / KM','text-anchor="end" class="mono small"')+
      '<path d="M29 61H451" stroke="currentColor" stroke-width="1.2"/>'+
      '<g class="fat" font-size="117" letter-spacing="-6" clip-path="url(#roll-window)">'+
      positions.map((x,i)=>'<g id="digit-'+i+'" transform="translate('+x+' 0)"><text data-low></text><text data-high></text></g>').join('')+text(244,182,'.')+'</g>'+
      '</g><g fill="none" stroke="#20231d" stroke-width="1.1"><path d="M29 211H451"/>'+
      range(41).map(i=>'<path d="M'+(30+i*10.5)+' 211v'+(i%5?5:10)+'"/>').join('')+'</g>'+
      '<g fill="none" stroke="#20231d" stroke-width="2.5" stroke-linejoin="round"><path d="M31 273l27-14 13 5 17-20 12 6 21-13 14 10 13-4 16 12 26-20 15 6 20-11 24 14 14-6 21 14"/></g>'+
      text(30,297,'北岭步道 / 累计里程','fill="#29241d" font-size="12"')+action(333,251,'切换里程','#20231d','#ffdfae');
  }
  function paintDigits(p) {
    const before=[0,8,4,7,2],after=[1,0,8,3,6];
    for(let i=0;i<before.length;i++) {
      const col=byId('digit-'+i), u=ease(limit((p-i*.028)/(.888)));
      const value=before[i]+((after[i]-before[i]+10)%10)*u;
      const n=Math.floor(value+.000001), y=182-(value-n)*110;
      const first=col.children[0],next=col.children[1];
      first.setAttribute('y',y.toFixed(2));next.setAttribute('y',(y+110).toFixed(2));
      first.textContent=n%10;next.textContent=(n+1)%10;
    }
  }
  const pointer=[[-48,-50],[42,2],[15,9],[7,18],[28,46],[13,55],[-8,26],[-27,50],[-37,-1]];
  const nib=[[-39,42],[-22,-15],[9,-48],[43,-13],[12,17],[5,22],[-10,25],[-26,35],[-34,39]];
  function glyphScene() {
    return '<defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#7c70cc"/></pattern></defs><path fill="url(#grid)" d="M0 0h480v320H0z"/>'+
      '<g fill="#242343">'+text(28,42,'形状工具','font-weight="700" font-size="16"')+text(449,40,'VECTOR TOOLS','text-anchor="end" class="mono small"')+'</g>'+
      '<g stroke="#5f539c" stroke-width="1.2" fill="none"><path d="M110 85v-12h13m235 12v-12h-13M110 218v11h13m235-11v11h-13"/><path d="M99 151h14m239 0h14m-132-87v11m0 157v11"/></g>'+
      '<g transform="translate(236 153) scale(1.45)"><path id="glyph-shadow" fill="#6351ad" transform="translate(4 5)"/><path id="glyph-shape" fill="#e9f673" stroke="#211b3e" stroke-width="2.2" stroke-linejoin="round"/><g id="nib-slit" fill="none" stroke="#292542" stroke-width="2.2"><path d="M-38 41L1 0"/><circle cx="3" cy="-2" r="3.5"/></g></g>'+
      '<g fill="#292342">'+text(29,288,'Pointer','id="glyph-name" class="serif" font-size="33" font-style="italic"')+'</g>'+action(335,260,'换成钢笔','#332847','#f5efd8');
  }
  function paintGlyph(p) {
    const u=ease(p);const d=pointer.map(([x,y],i)=>(i?'L':'M')+mix(x,nib[i][0],u).toFixed(2)+' '+mix(y,nib[i][1],u).toFixed(2)).join(' ')+'Z';
    const angle=-10*Math.sin(Math.PI*u);
    for(const name of ['glyph-shape','glyph-shadow']) {
      const node=byId(name);node.setAttribute('d',d);
      node.setAttribute('transform',(name==='glyph-shadow'?'translate(4 5) ':'')+'rotate('+angle+')');
    }
    byId('nib-slit').setAttribute('opacity',limit((p-.5)*2));
    byId('glyph-name').textContent=p<.5?'Pointer':'Pen nib';
    byId('control-copy').textContent=p<.5?'换成钢笔':'换成指针';
  }
  const wavePalette=['#477b86','#5bd8a0','#84e0c5','#c6ed8f','#f7cd8c','#ff947d','#ed7a9a','#b688cf','#8576a7'];
  function waveScene() {
    return '<g fill="#c3e9ce">'+text(29,41,'声谱实验室','font-weight="700" font-size="15"')+text(450,39,'SIGNAL / MONO','text-anchor="end" class="mono small"')+'</g>'+
      '<g stroke="#24423e" fill="none">'+[.25,.5,.75].map(q=>'<path d="M26 '+(65+q*158)+'h428"/>').join('')+
      range(15).map(i=>'<path d="M'+(29+i*30)+' 73v145" stroke-dasharray="2 7"/>').join('')+'</g>'+
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+wavePalette.map((s,i)=>'<path id="wave-'+i+'" stroke="'+s+'" stroke-width="'+(i===4?3.1:1.7)+'"/>').join('')+'</g>'+
      '<g stroke="#598978">'+range(55).map(i=>'<path d="M'+(29+i*7.8)+' 231v'+(i%6?3:8)+'"/>').join('')+'</g>'+
      text(29,279,'待机','fill="#d0ead6" font-size="20" id="signal-state" font-weight="700"')+
      text(30,297,'合成信号 / 无需麦克风','fill="#8ea99d" font-size="11"')+action(334,260,'触发脉冲','#d0e9ae','#12251d');
  }
  function paintWave(p,phase) {
    const energy=.35+.65*p;
    for(let i=0;i<wavePalette.length;i++) {
      let d='';
      for(let j=0;j<=120;j++) {
        const u=j/120,a=u*Math.PI*2,k=(i-4)/4;
        const envelope=Math.pow(Math.max(0,Math.sin(Math.PI*u)),1.12);
        const harmonic=Math.sin(2*a+phase+k*1.52)*.62+Math.sin(3.5*a-phase*.76+k*.83)*.25+Math.cos(a+phase*.7-k)*.16;
        const y=151+envelope*(energy*harmonic*72+k*13);
        d+=(j?'L':'M')+(23+434*u).toFixed(1)+' '+y.toFixed(1);
      }
      byId('wave-'+i).setAttribute('d',d);
    }
    byId('signal-state').textContent=p>.15?'接收脉冲':'待机';
  }
  function inkScene() {
    return '<defs><pattern id="paper-lines" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".48" fill="#d4c6a9"/></pattern></defs><path fill="url(#paper-lines)" d="M0 0h480v320H0z"/>'+
      '<path d="M28 54H452M28 247H452" stroke="#8d8274"/><g fill="#422c2f">'+text(29,40,'间页书房','font-size="15" font-weight="650"')+text(451,39,'READING NOTES','text-anchor="end" class="mono small"')+'</g>'+
      '<g fill="none" stroke="#efbf42" stroke-width="31" stroke-linecap="butt">'+
      '<path id="ink-one" pathLength="1" stroke-dasharray="1 1" d="M49 116 Q125 113 187 117 T244 113"/>'+
      '<path id="ink-two" pathLength="1" stroke-dasharray="1 1" d="M82 194 Q154 188 248 192 T328 188"/></g>'+
      '<g fill="#302e39" class="serif" font-size="54" font-weight="700" letter-spacing="-2">'+text(48,130,'在路上，')+text(80,204,'留住微光。')+'</g>'+
      text(29,282,'《城市边角》阅读札记','class="serif" font-size="14" fill="#634e4d"')+action(334,260,'标记摘句','#563132','#f8edd1');
  }
  function paintInk(p) {
    byId('ink-one').setAttribute('stroke-dashoffset',1-ease(limit(p/.54)));
    byId('ink-two').setAttribute('stroke-dashoffset',1-ease(limit((p-.43)/.57)));
    byId('control-copy').textContent=p>.99?'清除标记':'标记摘句';
  }
  const slips=[
    {title:'纸张已入库',time:'09:12',ref:'PAPER',color:'#d2a9a2',shape:'M0-9 9-5v10l-9 5-9-5V-5Z M-9-5 0 0l9-5 M0 0v10'},
    {title:'校样已确认',time:'09:24',ref:'PROOF',color:'#ead6c0',shape:'M-10-7H9v15H-10Z M-5 0l3 3 6-6'},
    {title:'封面已送印',time:'09:38',ref:'PRESS',color:'#f7e9d0',shape:'M-9-3h18v9h-18z M-6-7v-3h12v7 M-6 3h12v7H-6z'}
  ];
  function fanScene() {
    return '<g fill="#f4deca">'+text(29,42,'版房来信','class="serif" font-weight="700" font-size="20"')+text(449,40,'PRINT DESK / INBOX','text-anchor="end" class="mono small"')+'</g>'+
      slips.map((s,i)=>'<g id="slip-'+i+'"><rect x="-159" y="-25" width="318" height="50" rx="5" fill="'+s.color+'" stroke="#4d2a34" stroke-width="1.25"/>'+
        '<circle cx="-133" cy="0" r="15" fill="none" stroke="#73494a"/><path transform="translate(-133 0)" fill="none" stroke="#6e3b41" stroke-width="1.4" d="'+s.shape+'"/>'+
        text(-107,4,s.title,'fill="#3b222a" font-size="17" font-weight="700"')+
        text(141,-3,s.time,'fill="#57373c" text-anchor="end" class="mono" font-size="12"')+
        text(141,13,s.ref,'fill="#775658" text-anchor="end" class="mono" font-size="9"')+'</g>').join('')+
      '<path d="M30 248h419" stroke="#996875"/>'+text(30,281,'3 条印务通知','fill="#f2d6c3" class="small"')+action(334,260,'展开通知','#f5dcc9','#4f2532');
  }
  function paintFan(p) {
    for(let i=0;i<3;i++) {
      const depth=2-i,u=ease(limit((p-(i===0?.08:0))/(i===0?.92:1)));
      const y=mix(192-depth*9,198-depth*59,u), scale=mix(1-depth*.052,1,u),tilt=mix(-depth*2.1,0,u);
      byId('slip-'+i).setAttribute('transform','translate(240 '+y+') rotate('+tilt+') scale('+scale+')');
    }
    byId('control-copy').textContent=p>.5?'收起通知':'展开通知';
  }
  const scenes={'digit-drift':digitScene,'glyph-forge':glyphScene,'signal-bloom':waveScene,'ink-trace':inkScene,'notice-fan':fanScene};
  const phoneData={
    'digit-drift':{title:'北岭步道',sub:'徒步记录',rows:[['路线','南麓步道 → 北岭山口'],['计量单位','公里 / km']],button:'切换里程',ink:'#20231d',soft:'#ffd39b'},
    'glyph-forge':{title:'矢量工作台',sub:'当前工具',rows:[['工具组','选择与路径'],['笔迹','单色 / 实心']],button:'换成钢笔',ink:'#302142',soft:'#e0e3a7'},
    'signal-bloom':{title:'单声道监听',sub:'波形监视器',rows:[['输入','合成信号'],['通道','Mono / 单声道']],button:'触发脉冲',ink:'#dcf2d6',soft:'#18382d'},
    'ink-trace':{title:'城市边角',sub:'阅读札记',rows:[['章节','第二章 · 城市里的光'],['摘录位置','第 18 页']],button:'标记摘句',ink:'#503741',soft:'#ead6ab'},
    'notice-fan':{title:'印务收件箱',sub:'今日更新',rows:[['印务组','纸张 / 校样 / 封面'],['最近更新','09:38']],button:'展开通知',ink:'#fae7d5',soft:'#764353'}
  };
  const mobile=()=>innerWidth/innerHeight<.8;
  function portraitArt() {
    const d=phoneData[id],height=480*innerHeight/innerWidth,ns='http://www.w3.org/2000/svg';
    const defs=document.createElementNS(ns,'defs'),source=document.createElementNS(ns,'g');source.id='original-plate';
    for(const n of [...art.children]){if(n.localName==='defs'){defs.append(...n.children);n.remove();}else source.append(n);}
    defs.append(source);art.append(defs);
    source.querySelector('#control-copy')?.parentElement?.setAttribute('display','none');
    art.setAttribute('viewBox','0 0 480 '+height);
    const windowAt=(y,h,from,span)=>'<svg x="0" y="'+y+'" width="480" height="'+h+'" viewBox="0 '+from+' 480 '+span+'" preserveAspectRatio="xMidYMid meet" overflow="hidden"><use href="#original-plate"/></svg>';
    const bodyY=height*.255,info=height*.67;
    const bodyHeight=id==='notice-fan'?218:id==='digit-drift'?166:188;
    art.insertAdjacentHTML('beforeend',windowAt(7,65,0,65)+
      '<g fill="'+d.ink+'">'+text(27,115,d.sub,'font-size="18"')+text(26,171,d.title,'font-size="49" font-weight="750" letter-spacing="-2"')+'</g>'+
      windowAt(bodyY,bodyHeight,61,bodyHeight)+
      '<g fill="'+d.ink+'">'+d.rows.map(([k,v],i)=>'<path d="M28 '+(info+i*49)+'h424" stroke="'+d.ink+'" opacity=".42"/>'+text(29,info+32+i*49,k,'font-size="17"')+text(449,info+32+i*49,v,'font-size="18" text-anchor="end"')).join('')+'</g>'+
      '<g><rect x="25" y="'+(height-100)+'" width="430" height="63" rx="30" fill="'+d.ink+'"/>'+text(52,height-61,'→','font-size="26" fill="'+d.soft+'"')+text(249,height-61,d.button,'id="phone-control" font-size="22" font-weight="700" text-anchor="middle" fill="'+d.soft+'"')+'</g>');
  }
  function draw(p,phase=0) {
    progress=limit(p);
    if(id==='digit-drift')paintDigits(progress);
    if(id==='glyph-forge')paintGlyph(progress);
    if(id==='signal-bloom'){signalPhase=phase;paintWave(progress,phase);}
    if(id==='ink-trace')paintInk(progress);
    if(id==='notice-fan')paintFan(progress);
    const action=byId('phone-control'),copy=byId('control-copy');
    if(action&&copy)action.textContent=copy.textContent;
  }
  function describe() {
    const detail={
      'digit-drift':target?'108.36 公里':'084.72 公里',
      'glyph-forge':target?'钢笔工具':'指针工具','signal-bloom':'合成信号脉冲结束',
      'ink-trace':target?'摘句已标记':'摘句未标记','notice-fan':target?'三条通知已展开':'三条通知已收起'
    }[id];
    result.textContent=detail;
    button.setAttribute('aria-label',studyTitles[id]+'。'+detail+'。按下'+(id==='signal-bloom'?'触发脉冲':'切换状态'));
    if(id==='notice-fan')button.setAttribute('aria-expanded',String(!!target));else button.removeAttribute('aria-expanded');
  }
  function stop() { clearTimeout(quietPulse);cancelAnimationFrame(raf); if(settle){const done=settle;settle=null;done();} }
  function animate(duration, render) {
    stop();
    return new Promise(resolve=>{
      const started=performance.now();
      settle=resolve;
      function frame(now) {
        const t=limit((now-started)/duration);render(t);
        if(t<1)raf=requestAnimationFrame(frame);
        else{settle=null;resolve();}
      }
      raf=requestAnimationFrame(frame);
    });
  }
  function activate() {
    if(id==='signal-bloom'){
      target=0;
      if(reduced.matches){stop();draw(0);byId('signal-state').textContent='已触发';result.textContent='合成信号已触发';quietPulse=setTimeout(()=>{draw(0);describe();},800);return;}
      const amplitude=progress,phase=signalPhase;
      return animate(1610,t=>{const pulse=Math.sin(Math.PI*t)**1.15;
        draw(amplitude*(1-t)+(1-amplitude)*pulse,phase+Math.PI*4*t);
      }).then(describe);
    }
    const start=progress;target=target?0:1;const end=target;
    if(reduced.matches){stop();draw(end);describe();return;}
    return animate(Math.max(105,(id==='ink-trace'?980:790)*Math.abs(end-start)),t=>draw(mix(start,end,t))).then(describe);
  }
  window.demoPlay=()=>{
    stop();target=0;draw(0);
    if(reduced.matches){target=id==='signal-bloom'?0:1;draw(target);describe();return Promise.resolve();}
    return animate(2450,t=>{
      if(id==='signal-bloom'){const k=limit((t-.1)/.8);draw(Math.sin(Math.PI*k)**1.15,Math.PI*4*k);return;}
      const amount=t<.1?0:t<.53?(t-.1)/.43:t<.69?1:1-limit((t-.69)/.29);
      draw(amount);
    }).then(()=>{describe();});
  };
  function init() {
    stop();id=Object.hasOwn(scenes,location.hash.slice(1))?location.hash.slice(1):'digit-drift';
    document.body.dataset.study=id;document.title=studyTitles[id];art.setAttribute('viewBox','0 0 480 320');art.innerHTML=scenes[id]();if(mobile())portraitArt();target=0;draw(0);describe();
  }
  let width=innerWidth,height=innerHeight;
  window.addEventListener('resize',()=>{if(width===innerWidth&&height===innerHeight)return;width=innerWidth;height=innerHeight;
    const current=target;init();target=current;draw(current);describe();});
  button.addEventListener('click',activate);
  reduced.addEventListener('change',()=>{stop();draw(target);describe();});
  window.addEventListener('hashchange',init);
  init();
})();
