/* Locate the relevant control when an example is opened from the handbook. */
(() => {
  const targets = {
    search: "#search", "empty-search": "#search", genre: "[data-action=category]",
    episodes: ".episodes", save: "[data-action=favorite]",
    "play-pause": "[data-action=play]", scrub: "#seek", "hold-speed": "#screen", nudge: "[data-action=forward]",
    intro: "[data-action=intro]", next: "[data-action=autoplay], [data-action=play]",
    speed: "[data-pref=rate]", subtitles: "[data-pref=captions]",
    audio: "[data-pref=muted]", quality: "[data-pref=quality]",
    "control-lock":".display-lock", "picture-fit":"[data-fit=fill]", fullscreen: "[data-action=fullscreen]", pip: "[data-action=mini]",
    watchlist: "#shelf", resume: "#shelf", "download-add": "[data-action=download]",
    "download-control": "#shelf", offline: "[data-action=offline]"
  };
  const tabs = { watchlist: "favorites", resume: "history", "download-control": "downloads" };
  let clearHint;
  function locate(id) {
    if (!Object.hasOwn(targets,id)) return;
    const tab = tabs[id] && document.querySelector('[data-tab="' + tabs[id] + '"]');
    if (tab && tab.getAttribute("aria-pressed") !== "true") tab.click();
    const target = document.querySelector(targets[id]);
    if (!target || !target.getClientRects().length) return;
    document.querySelector(".atlas-example-target")?.classList.remove("atlas-example-target");
    target.classList.add("atlas-example-target");
    clearTimeout(clearHint);
    clearHint = setTimeout(() => target.classList.remove("atlas-example-target"), 2400);
    const bounds = target.getBoundingClientRect();
    if (bounds.top < 12 || bounds.bottom > innerHeight - 12) {
      window.scrollTo(0, Math.max(0, scrollY + bounds.top - innerHeight * .45));
    }
  }
  function requestSelection() {
    if (parent !== window && location.origin !== "null") {
      parent.postMessage({type: "atlas-preview-ready"}, location.origin);
    } else {
      locate(new URLSearchParams(location.search).get("example"));
    }
  }
  addEventListener("message", e => {
    if (e.source === parent && e.origin === location.origin && e.data?.type === "atlas-locate" &&
        location.hash === "#" + e.data.entry) requestAnimationFrame(() => locate(e.data.id));
  });
  addEventListener("hashchange", requestSelection);
  requestSelection();
})();
