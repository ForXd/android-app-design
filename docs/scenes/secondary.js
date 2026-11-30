(function () {
  const helpers = {
    read(key, defaults) {
      try { const saved = JSON.parse(localStorage.getItem(key)); return saved && typeof saved === 'object' ? {...defaults,...saved} : defaults; }
      catch { return defaults; }
    },
    write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
    escape(value) { return String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); },
    hash() { return location.hash.slice(1); },
    route(hash, replace=false) {
      if (replace) history.replaceState(null,'','#'+hash);
      else if (location.hash !== '#'+hash) history.pushState(null,'','#'+hash);
    },
    modal(dialog, heading, content, close) {
      dialog.innerHTML='<div class="dialog-body"><div class="dialog-title"><h2 id="panel-heading">'+heading+'</h2><button aria-label="关闭面板" class="quiet close" data-action="close">×</button></div>'+content+'</div>';
      dialog.setAttribute('aria-labelledby','panel-heading');
      if (!dialog.open) dialog.showModal();
      dialog.oncancel = event => { event.preventDefault(); close(); };
      dialog.onclick = event => { if (event.target === dialog) {
        const r=dialog.getBoundingClientRect();
        if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) close();
      }};
    }
  };
  window.sceneTools=helpers;
})();
