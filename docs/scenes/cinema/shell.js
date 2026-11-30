(() => {
  const container = document.querySelector('.shell-menu');
  const trigger = document.getElementById('shell-menu-trigger');
  const panel = document.getElementById('shell-menu-links');
  const native = typeof panel.showPopover === 'function';

  function reflect(open) {
    trigger.setAttribute('aria-expanded', String(open));
    panel.setAttribute('aria-hidden', String(!open));
    panel.inert = !open;
    container.classList.toggle('is-open', open);
  }
  function close() {
    if (native && panel.matches(':popover-open')) panel.hidePopover();
    else reflect(false);
  }
  if (native) {
    panel.setAttribute('popover','auto');
    trigger.setAttribute('popovertarget',panel.id);
    panel.addEventListener('beforetoggle', event => {
      if (event.newState==='open') {
        const bounds=trigger.getBoundingClientRect();
        panel.style.setProperty('--menu-y',bounds.bottom+7+'px');
        panel.style.setProperty('--menu-right',document.documentElement.clientWidth-bounds.right+'px');
      }
      reflect(event.newState==='open');
    });
  } else {
    trigger.addEventListener('click', () => reflect(panel.inert));
    document.addEventListener('pointerdown', e => { if (!container.contains(e.target)) close(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.inert) {
        e.preventDefault();close();trigger.focus({preventScroll:true});
      }
    },true);
  }
  document.addEventListener('focusin', e => { if (!container.contains(e.target) && !panel.inert) close(); });
  panel.addEventListener('click', e => { if (e.target.closest('button,a')) close(); });
  window.addEventListener('popstate', close);
  window.addEventListener('hashchange', close);
})();
