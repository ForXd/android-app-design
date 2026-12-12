(() => {
  // Drape a thin strip of light across the mountain. Stable coordinates avoid a jump on replay.
  document.getElementById('stars').innerHTML=Array.from({length:220},(_,i)=>{
    const x=420*Math.abs(Math.sin(i*4.7)), y=300*Math.abs(Math.cos(i*1.9));
    return '<circle cx="'+x+'" cy="'+y+'" r="'+(.3+i%6*.12)+'" opacity="'+(.25+(i%4)*.2)+'"/>';
  }).join('');
  document.getElementById('lights').innerHTML=Array.from({length:760},(_,i)=>{
    const x=i*.7-50, y=185-40*Math.sin(x*.022+1.6)-x*.09+16*Math.sin(x*.037)+40*Math.sin(x*.009);
    const light=.52+.18*Math.sin(x*.044)+.16*Math.cos(x*2.09);
    return '<path stroke-width="1.2" opacity="'+light+'" d="M'+x+' '+y+'l-42 -'+(140+46*Math.cos(x*.036)+24*Math.sin(x*.69))+'"/>';
  }).join('');
  const letter = document.querySelector('#letter');
  const link = document.querySelector('#link');
  const modal = document.querySelector('#peek');
  const full = document.querySelector('#full');
  const replay = document.querySelector('#replay');
  const guide = document.querySelector('#document').content.firstElementChild.cloneNode(true);
  const promote = guide.querySelector('#promote'), dismiss = guide.querySelector('#dismiss'), back = guide.querySelector('#back');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let state = 'letter', session = 0, transition = 0, motion = null;
  const wait = ms => new Promise(r=>setTimeout(r,ms));

  function animate(el, frames, ms) {
    if(reduced.matches || !el.animate) return Promise.resolve();
    motion?.cancel();
    const run=el.animate(frames,{duration:ms,easing:'cubic-bezier(.18,.76,.24,1)'});
    motion=run;
    return run.finished.catch(()=>{}).finally(()=>{if(motion===run)motion=null;});
  }
  function focus(el,auto) {if(!auto)el.focus({preventScroll:true});}
  function reset(auto=true) {
    transition++;motion?.cancel();motion=null;
    if(modal.open)modal.close();
    full.hidden=true;letter.hidden=false;guide.classList.remove('full');
    replay.hidden=false;state='letter';focus(link,auto);
  }
  function label(fullPage) {
    guide.querySelector('#mode').textContent=fullPage?'极光预报':'预报速览';
    promote.hidden=fullPage;dismiss.hidden=fullPage;back.hidden=!fullPage;guide.classList.toggle('full',fullPage);
  }
  function peek(auto=false) {
    if(state!=='letter')return Promise.resolve();
    transition++;state='peek';label(false);modal.append(guide);modal.showModal();
    const from=link.getBoundingClientRect(),to=modal.getBoundingClientRect();
    const dx=(from.x+from.width/2)-(to.x+to.width/2),dy=(from.y+from.height/2)-(to.y+to.height/2);
    focus(promote,auto);
    return animate(modal,[{opacity:0,transform:'translate('+dx*.55+'px,'+dy*.55+'px) scale(.61)'},{opacity:1,transform:'none'}],360);
  }
  async function dismissPeek(auto=false) {
    if(state!=='peek')return;
    state='closing';const key=++transition;
    const from=link.getBoundingClientRect(),to=modal.getBoundingClientRect();
    const dx=from.x+from.width/2-to.x-to.width/2,dy=from.y+from.height/2-to.y-to.height/2;
    await animate(modal,[{opacity:1,transform:'none'},{opacity:0,transform:'translate('+dx*.45+'px,'+dy*.45+'px) scale(.76)'}],210);
    if(key===transition)reset(auto);
  }
  function promotePage(auto=false) {
    if(state!=='peek')return Promise.resolve();
    transition++;const start=guide.getBoundingClientRect();modal.close();
    letter.hidden=true;full.hidden=false;full.append(guide);label(true);state='full';
    if(!auto && history.state?.motionAtlasPeek!=='full'){
      try{history.pushState({motionAtlasPeek:'full'},'',location.href);}catch{}
    }
    const dest=guide.getBoundingClientRect();focus(back,auto);
    const sx=start.width/dest.width,sy=start.height/dest.height;
    return animate(guide,[{transformOrigin:'0 0',transform:'translate('+(start.left-dest.left)+'px,'+(start.top-dest.top)+'px) scale('+sx+','+sy+')',borderRadius:'26px'},
      {transformOrigin:'0 0',transform:'none',borderRadius:'0px'}],480);
  }
  function returnLetter(auto=false) {
    if(!auto && history.state?.motionAtlasPeek==='full'){history.back();return;}
    reset(auto);
    return animate(letter,[{opacity:.25,transform:'scale(.985)'},{opacity:1,transform:'none'}],220);
  }
  function manual(fn){session++;return fn(false);}
  link.onclick=()=>manual(peek);
  promote.onclick=()=>manual(promotePage);
  dismiss.onclick=()=>manual(dismissPeek);
  back.onclick=()=>manual(returnLetter);
  modal.addEventListener('cancel',e=>{e.preventDefault();manual(dismissPeek);});
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)manual(dismissPeek);
  });
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&state==='full'){e.preventDefault();manual(returnLetter);}
  });
  window.addEventListener('popstate',()=>{
    session++;
    if(history.state?.motionAtlasPeek==='full'){if(state==='letter'){peek(true);promotePage(true);}}
    else if(state!=='letter'){returnLetter(true);link.focus({preventScroll:true});}
  });
  window.demoPlay=async()=>{
    const token=++session;reset();
    if(history.state?.motionAtlasPeek==='full')history.replaceState(null,'',location.href);
    if(reduced.matches){peek(true);return;}
    await wait(200);if(token!==session)return;
    await peek(true);if(token!==session)return;
    await wait(650);if(token!==session)return;
    await promotePage(true);if(token!==session)return;
    await wait(840);if(token!==session)return;
    await returnLetter(true);
  };
  replay.onclick=()=>window.demoPlay();
  reduced.addEventListener('change',()=>{session++;motion?.finish();});
  if(history.state?.motionAtlasPeek==='full'){peek(true);promotePage(true);}
})();
