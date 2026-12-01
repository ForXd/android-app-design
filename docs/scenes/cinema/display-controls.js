(() => {
  'use strict';
  const player=document.getElementById('player'), screen=document.getElementById('screen');
  const video=document.getElementById('video'), feedback=document.getElementById('hud-feedback');
  const lock=player.querySelector('.display-lock'), seek=document.getElementById('seek');
  const emit=(name,value)=>player.dispatchEvent(new CustomEvent(name,{detail:value}));
  const reportGesture=()=>player.dispatchEvent(new Event('cinema-gesture',{bubbles:true}));
  const caption=document.createElement('div'), words=document.createElement('span');
  caption.className='display-caption';caption.hidden=true;caption.setAttribute('aria-hidden','true');
  caption.append(words);screen.append(caption);
  let locked=false, filled=false, gesture=null, lastTap=null;
  let idleTimer, singleTimer, feedbackTimer, keyFocus=false;
  let holdTimer, previousRate=null;
  const lockedParts=[player.querySelector('.hud-center'),player.querySelector('.transport'),player.querySelector('.display-toolbar'),document.getElementById('views')];

  function hideHUD() {
    if(!locked && !gesture && !video.paused && !video.ended && !player.hasAttribute('data-overlay') &&
       !keyFocus && !document.getElementById('sheet').open)player.setAttribute('data-hud-hidden','');
  }
  function wake(schedule=true) {
    clearTimeout(idleTimer);
    player.removeAttribute('data-hud-hidden');
    if(schedule && !video.paused)idleTimer=setTimeout(hideHUD,2900);
  }
  function dismissFeedback(){clearTimeout(feedbackTimer);feedback.hidden=true;}
  function showFeedback(text,side='center',hold=false) {
    clearTimeout(feedbackTimer);
    feedback.textContent=text;feedback.dataset.side=side;feedback.hidden=false;
    if(!hold)feedbackTimer=setTimeout(dismissFeedback,720);
  }
  function resetGesture() {
    clearTimeout(holdTimer);
    if(previousRate!==null){
      if(video.playbackRate===2) video.playbackRate=previousRate;
      previousRate=null;
      dismissFeedback();
    }
    clearTimeout(singleTimer);lastTap=null;
    if(gesture?.drag){emit('cinemacancel');dismissFeedback();}
    gesture=null;player.removeAttribute('data-dragging');
  }
  function setLocked(value) {
    locked=value;wake(!value);resetGesture();
    player.toggleAttribute('data-controls-locked',value);
    for(const node of lockedParts)node.inert=value;
    lock.setAttribute('aria-pressed',String(value));
    lock.querySelector('.lock-word').textContent=value?'解锁':'锁定';
    lock.setAttribute('aria-label',value?'解锁控件':'锁定控件');lock.title=lock.getAttribute('aria-label');
  }
  function updateCaption() {
    const track=Array.from(video.textTracks).find(t=>t.mode==='showing');
    const text=track ? Array.from(track.activeCues||[],cue=>cue.text||'').join(' ') : '';
    words.textContent=text;
    caption.hidden=!text || player.classList.contains('mini');
    screen.toggleAttribute('data-safe-cues',!caption.hidden);
  }
  const attached=new WeakSet();
  function attachTracks(){
    for(const track of Array.from(video.textTracks))if(!attached.has(track)){
      attached.add(track);track.addEventListener('cuechange',updateCaption);
    }
    updateCaption();
  }
  function setFit(value) {
    filled=value;player.toggleAttribute('data-display-fill',value);
    for(const b of player.querySelectorAll('[data-fit]'))b.setAttribute('aria-pressed',String((b.dataset.fit==='fill')===value));
  }
  function tap(x,width){
    const zone=x<width*.42?'left':x>width*.58?'right':'center';
    const now=performance.now();
    if(lastTap && lastTap.zone===zone && now-lastTap.at<310){
      clearTimeout(singleTimer);lastTap=null;
      if(zone==='center'){player.querySelector('[data-action=play]').click();wake();return;}
      if(!Number.isFinite(video.duration)||seek.disabled)return;
      const change=zone==='left'?-10:10;
      emit('cinemaseek',(video.currentTime||0)+change);
      showFeedback(change<0?'−10 秒':'+10 秒',zone);
      reportGesture();wake();return;
    }
    clearTimeout(singleTimer);lastTap={zone,at:now};
    singleTimer=setTimeout(()=>{
      lastTap=null;
      if(player.hasAttribute('data-hud-hidden'))wake();else if(!locked && !keyFocus)player.setAttribute('data-hud-hidden','');
    },305);
  }
  function isCanvas(e){
    return e.target===video || e.target===screen;
  }
  screen.addEventListener('pointerdown',e=>{
    keyFocus=false;
    if(locked||e.button!==0||!e.isPrimary||!isCanvas(e)||player.hasAttribute('data-overlay'))return;
    if(player.classList.contains('mini'))return;
    const rect=screen.getBoundingClientRect();
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,rect,start:video.currentTime||0,target:0,drag:false};
    if(!video.paused && !video.ended){
      holdTimer=setTimeout(()=>{
        if(!gesture || gesture.drag || video.paused)return;
        clearTimeout(singleTimer);lastTap=null;
        previousRate=video.playbackRate;video.playbackRate=2;
        showFeedback('2× · 松手恢复','center',true);reportGesture();
      },420);
    }
    screen.setPointerCapture(e.pointerId);
    clearTimeout(idleTimer);
  });
  screen.addEventListener('pointermove',e=>{
    if(!gesture || e.pointerId!==gesture.id) {
      if(e.pointerType==='mouse' && !locked)wake();
      return;
    }
    const g=gesture, dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(previousRate!==null)return;
    if(Math.abs(dx)>8 || Math.abs(dy)>8)clearTimeout(holdTimer);
    if(!g.drag && Math.abs(dy)>12 && Math.abs(dy)>Math.abs(dx)){resetGesture();wake();return;}
    if(!g.drag && Math.abs(dx)>9 && Math.abs(dx)>1.2*Math.abs(dy) && Number.isFinite(video.duration) && !seek.disabled){
      g.drag=true;clearTimeout(singleTimer);lastTap=null;wake(false);player.setAttribute('data-dragging','');
    }
    if(!g.drag)return;
    g.target=Math.max(0,Math.min(video.duration,g.start+dx/g.rect.width*video.duration));
    emit('cinemapreview',g.target);
  });
  screen.addEventListener('pointerup',e=>{
    const g=gesture;
    if(!g||g.id!==e.pointerId)return;
    clearTimeout(holdTimer);
    if(previousRate!==null){resetGesture();wake();return;}
    gesture=null;player.removeAttribute('data-dragging');
    if(screen.hasPointerCapture(e.pointerId))screen.releasePointerCapture(e.pointerId);
    if(g.drag){emit('cinemaseek',g.target);reportGesture();dismissFeedback();wake();return;}
    tap(e.clientX-g.rect.left,g.rect.width);
  });
  screen.addEventListener('pointercancel',()=>{resetGesture();wake();});
  screen.addEventListener('lostpointercapture',()=>{if(gesture){resetGesture();wake();}});
  screen.addEventListener('contextmenu',e=>{if(isCanvas(e))e.preventDefault();});
  window.addEventListener('blur',resetGesture);
  video.addEventListener('pause',()=>{if(previousRate!==null)resetGesture();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetGesture();});
  video.addEventListener('click',()=>{if(player.classList.contains('mini'))player.querySelector('[data-action=restore]').click();});
  player.addEventListener('cinemaepisode',()=>{resetGesture();dismissFeedback();setLocked(false);wake();});
  player.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))keyFocus=true;wake();});
  player.addEventListener('focusout',()=>{keyFocus=false;wake();});
  player.addEventListener('pointerdown',()=>{keyFocus=false;});
  player.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b===lock){setLocked(!locked);reportGesture();return;}
    if(b.dataset.fit&&!locked)setFit(b.dataset.fit==='fill');
    wake();
  });
  seek.addEventListener('pointerdown',()=>wake(false));
  seek.addEventListener('change',()=>wake());
  document.addEventListener('keydown',e=>{
    if(player.hidden||player.classList.contains('mini')||e.ctrlKey||e.metaKey||e.altKey)return;
    if(locked){
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();setLocked(false);lock.focus();return;}
      if(['ArrowLeft','ArrowRight',' '].includes(e.key) && !(e.key===' '&&e.target.closest('button'))){e.preventDefault();e.stopImmediatePropagation();return;}
    }
    if(e.key==='Tab')keyFocus=true;
    wake();
  },true);
  for(const event of ['play','playing','pause','ended','error','loadedmetadata'])video.addEventListener(event,()=>wake());
  const observer=new MutationObserver(()=>{
    if(player.hidden||player.classList.contains('mini')){if(locked)setLocked(false);if(filled)setFit(false);resetGesture();wake(false);}
  });
  observer.observe(player,{attributes:true,attributeFilter:['class','hidden']});
  document.addEventListener('fullscreenchange',()=>{if(locked && document.fullscreenElement!==player)setLocked(false);wake();});
  video.textTracks.addEventListener('addtrack',attachTracks);video.textTracks.addEventListener('change',updateCaption);
  video.addEventListener('loadedmetadata',attachTracks);video.addEventListener('timeupdate',updateCaption);
  attachTracks();
})();
