(() => {
  const player = document.getElementById('player');
  const screen = document.getElementById('screen');
  const video = document.getElementById('video');
  const transport = player.querySelector('.transport');
  const details = document.getElementById('views');
  const toolbar = document.createElement('div');
  toolbar.className = 'display-toolbar';
  toolbar.setAttribute('role','group');
  toolbar.setAttribute('aria-label','画面控制');
  toolbar.innerHTML = '<div class="display-modes" role="group" aria-label="画面比例"><span>画面</span><button class="display-mode" type="button" data-fit="fit" aria-pressed="true" title="保留完整画面">适应</button><button class="display-mode" type="button" data-fit="fill" aria-pressed="false" title="铺满播放器，边缘可能裁切">填充</button></div><div class="display-exits"><button type="button" data-display-exit hidden>退出全屏</button><button type="button" class="display-lock" aria-pressed="false">锁定控件</button></div>';
  transport.after(toolbar);
  const caption = document.createElement('div');
  caption.className = 'display-caption';
  caption.hidden = true;
  caption.setAttribute('aria-hidden','true'); // The native track retains accessibility semantics.
  const words = document.createElement('span');
  caption.append(words);
  screen.append(caption);
  const lockButton = toolbar.querySelector('.display-lock');
  const exitButton = toolbar.querySelector('[data-display-exit]');
  let locked = false;
  let filled = false;
  const inerted = new Set();
  function setLocked(on) {
    locked = on;
    player.toggleAttribute('data-controls-locked', on);
    if (on) {
      for (const node of [screen, transport, details]) {
        if (!node.inert) { node.inert=true; inerted.add(node); }
      }
    } else {
      for (const node of inerted) node.inert=false;
      inerted.clear();
    }
    lockButton.textContent = on ? '解锁控件' : '锁定控件';
    lockButton.setAttribute('aria-pressed', String(on));
    exitButton.hidden = !on || !(document.fullscreenElement===player || player.classList.contains('theater'));
  }
  function updateCaption() {
    const active = filled && !player.hidden && !player.classList.contains('mini');
    const visibleTrack = active && Array.from(video.textTracks).find(track => track.mode==='showing' && ['captions','subtitles'].includes(track.kind));
    const text = visibleTrack ? Array.from(visibleTrack.activeCues || [],cue => cue.getCueAsHTML?.().textContent || cue.text || '').join(' ') : '';
    if (words.textContent !== text) words.textContent=text;
    caption.hidden=!text;
    screen.toggleAttribute('data-safe-cues',!!text);
  }
  function setFit(fill) {
    filled=fill;
    player.toggleAttribute('data-display-fill',fill);
    toolbar.querySelectorAll('[data-fit]').forEach(b => b.setAttribute('aria-pressed',String((b.dataset.fit==='fill')===fill)));
    updateCaption();
  }
  toolbar.addEventListener('click', e => {
    const b=e.target.closest('button');
    if (b===lockButton) { setLocked(!locked); lockButton.focus({preventScroll:true}); }
    if (b===exitButton) { setLocked(false); player.querySelector('[data-action="fullscreen"]').click(); }
    if (b?.dataset.fit && !locked) setFit(b.dataset.fit==='fill');
  });
  // External transport shortcuts must also obey the lock, including keyboard input focused on the page.
  document.addEventListener('keydown', e => {
    if (!locked || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key==='Escape') { setLocked(false); lockButton.focus({preventScroll:true}); return; }
    if (e.key==='ArrowLeft'||e.key==='ArrowRight'||(e.key===' '&&!e.target.closest('button,a'))) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
  },true);
  const trackListeners=new WeakSet();
  function attachTracks() {
    for(const track of Array.from(video.textTracks)) {
      if (!trackListeners.has(track)) { trackListeners.add(track); track.addEventListener('cuechange',updateCaption); }
    }
    updateCaption();
  }
  video.textTracks.addEventListener('addtrack',attachTracks);
  video.textTracks.addEventListener('change',updateCaption);
  video.addEventListener('loadedmetadata',attachTracks);
  video.addEventListener('timeupdate',updateCaption);
  attachTracks();
  // The host uses both pushState and hash navigation. Watch its persistent player rather than re-routing it.
  let wasTheater=player.classList.contains('theater');
  new MutationObserver(() => {
    const theater=player.classList.contains('theater');
    if (player.hidden || player.classList.contains('mini')) {
      if(locked) setLocked(false);
      if(filled) setFit(false);
    } else if (wasTheater && !theater && locked) setLocked(false);
    wasTheater=theater;
  }).observe(player,{attributes:true,attributeFilter:['hidden','class']});
  document.addEventListener('fullscreenchange',()=>{if(locked && document.fullscreenElement!==player)setLocked(false);});
  window.addEventListener('pagehide',()=>{setLocked(false);setFit(false);});
})();
