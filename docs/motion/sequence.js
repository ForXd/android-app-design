// A stack of rounded frames moving along a wave. The range and pointer both
// control the same phase, so a paused pose can be inspected in either direction.
(() => {
  "use strict";
  const tau = 2 * Math.PI;
  const {sin, cos} = Math;
  const profile = [];
  for (let corner=0; corner<4; corner++) {
    const cx = corner===0 || corner===3 ? 1 : -1;
    const cy = corner<2 ? 1 : -1;
    for (let i=0; i<=10; i++) {
      const angle = (corner + i/10)*Math.PI/2;
      profile.push([cx*68 + 29*cos(angle), cy*78 + 29*sin(angle)]);
    }
  }
  function draw(ctx, phase) {
    const {width, height} = ctx.canvas;
    ctx.clearRect(0, 0, width, height);
    const scale = Math.min(width / 810, height / 450);
    ctx.setTransform(scale, 0, 0, scale, width/2, height/2 - 17*scale);
    for (let i=0; i<=64; i++) {
      const t = i/64;
      const orbit = tau*t + phase;
      const x = 565*(t-.5);
      const y = 49*sin(tau*(t+.18) + .37*sin(phase)) - 78*(t-.5);
      const yaw = 1.05 + .32*sin(orbit + .6);
      const roll = 3.7*t - .85 + .72*sin(phase) + .18*sin(orbit*2-phase);
      const tilt = .46*cos(orbit - .7) - .1;
      const a = cos(roll), b = sin(roll), c = cos(yaw), d = sin(yaw), e = cos(tilt), f = sin(tilt);
      const size = .92 + .08*cos(orbit);
      ctx.beginPath();
      for (const [u,v] of profile) {
        const rx = u*a-v*b, ry = u*b+v*a;
        const perspective = size*950/(950+rx*d-ry*c*f);
        ctx.lineTo(x+(rx*c+ry*d*f)*perspective, y+ry*e*perspective);
      }
      ctx.closePath();
      const hue = 73 + 75*t + 16*sin(orbit);
      const light = 48 + 12*cos(orbit-1);
      const paint = ctx.createLinearGradient(x-70,y-94,x+70,y+94);
      paint.addColorStop(0, `hsl(${hue-14} 100% 81%)`);
      paint.addColorStop(.32, `hsl(${hue} 95% ${light+12}%)`);
      paint.addColorStop(.65, `hsl(${hue+9} 86% ${light-15}%)`);
      paint.addColorStop(1, `hsl(${hue+18} 95% 69%)`);
      ctx.fillStyle = 'rgba(9, 17, 15, .23)';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = paint;
      ctx.stroke();
    }
    ctx.resetTransform();
  }

  window.mountSequence = (root, reduced, icon) => {
    const canvas = root.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const range = root.querySelector("input"), button = root.querySelector("button");
    let progress = .13, running = !reduced.matches, visible = false, last = 0, raf = 0, drag;
    function paint() {
      draw(ctx, tau*progress);
      range.value = Math.round(1000*progress);
      range.style.setProperty("--played", progress*100+"%");
      range.setAttribute("aria-valuetext",Math.round(progress*100)+"%");
    }
    function tick(now) {
      if (last) progress = (progress + Math.min(now-last, 80)/12000) % 1;
      last = now;
      paint();
      raf = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && !document.hidden && running) raf = requestAnimationFrame(tick);
    }
    function play(on) {
      running = on;
      button.innerHTML = icon(on?"pause":"play");
      button.title = (on?"暂停":"播放")+"封面动效";
      button.setAttribute("aria-label",button.title);
      refresh();
    }
    const resize = new ResizeObserver(([entry])=>{
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(entry.contentRect.width*ratio);
      canvas.height = Math.round(entry.contentRect.height*ratio);
      paint();
    });
    const observer = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      refresh();
    });
    resize.observe(canvas);
    observer.observe(canvas);
    play(running);
    button.onclick = () => play(!running);
    range.oninput = () => { if (running) play(false); progress = range.valueAsNumber/1000; paint(); };
    canvas.onpointerdown = event => {
      if (!event.isPrimary || event.button!==0) return;
      canvas.setPointerCapture(event.pointerId);
      drag = {x:event.clientX, start:progress, id:event.pointerId};
    };
    canvas.onpointermove = event => {
      if (drag?.id!==event.pointerId) return;
      if (running) play(false);
      progress = ((drag.start+(event.clientX-drag.x)/canvas.clientWidth)%1+1)%1;
      paint();
    };
    canvas.onlostpointercapture = () => { drag = null; };
    const preference = () => play(!reduced.matches);
    reduced.addEventListener("change", preference);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      reduced.removeEventListener("change", preference);
    };
  };
})();
