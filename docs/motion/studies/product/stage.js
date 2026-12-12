const $=s=>document.querySelector(s);
const paper=$(".paper"),list=$("#list"),plus=$("#plus"),gap=$("#gap"),hint=$("#hint");
const initial=["录下清晨的街声","去码头收一段风","整理今天的录音"];
const additions=["标记电车经过的位置","补录一段环境声","记下回声的位置"];
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const checks=new Set();
function countTasks(){$("#count").textContent=checks.size+" / "+items.length}
function waveform() {
 const curves=[];
 for(let i=0;i<26;i++){
   const t=i/25, d=[];
   for(let x=-4;x<366;x+=2){
     const y=66+Math.sin(x*.019-2.25*t)*15+Math.cos(.034*x+3*t)*14+Math.sin(.027*x+2.9*t)*Math.exp(-Math.pow((x-265)/71,2))*25;
     d.push((x===-4?'M':'L')+x+' '+y.toFixed(1));
   }
   curves.push('<path opacity="'+(.23+.7*t)+'" d="'+d.join('')+'"/>');
 }
 $('#spectrum g').innerHTML=curves.join('');
}
waveform();
let items=[],slot=null,drag=null,run=0,count=0;
function step(){return list.firstElementChild?.getBoundingClientRect().height||32}
function paint(){
 const h=step(), top=list.offsetTop;
 [...list.children].forEach((el,i)=>{el.style.transform="translateY("+(i*h+(slot!==null&&i>=slot?h:0))+"px)"});
 paper.classList.toggle("choosing",slot!==null);
 if(slot!==null){gap.style.left=list.offsetLeft+"px";gap.style.width=list.offsetWidth+"px";gap.style.transform="translateY("+(top+slot*h+4)+"px)"}
}
function draw(fresh=-1){
 list.replaceChildren(...items.map((name,i)=>{
   const el=document.createElement('div'), row=document.createElement('button');
   el.className='item'+(i===fresh?' fresh':'');
   el.setAttribute('role','listitem');
   row.type='button';row.className='row';row.setAttribute('aria-pressed',String(checks.has(name)));
   const bars=Array.from({length:12},(_,k)=>{
     const x=2+3*k,y=2+9*Math.abs(Math.sin(k*1.7+i*2)*Math.cos(k*.63+i));
     return '<path d="M'+x+' '+(13-y)+'v'+(2*y)+'"/>';
   });
   row.innerHTML='<span></span>'+name+'<svg viewBox="0 0 39 26" aria-hidden="true">'+bars.join('')+'</svg>';
   row.onclick=()=>{
     run++;
     if(slot!==null){slot=i;commit();plus.focus();return}
     stop();
     if(checks.has(name))checks.delete(name);else checks.add(name);
     row.setAttribute("aria-pressed",String(checks.has(name)));
     countTasks();
   };
   el.append(row);return el;
 }));
 countTasks();
 [...list.children].forEach(el=>el.style.transition="none");paint();list.getBoundingClientRect();
 [...list.children].forEach(el=>el.style.transition="");
}
function position(dx=0,dy=0){plus.style.transform="translate("+dx+"px,"+dy+"px)"}
function stop(){slot=null;drag=null;plus.classList.remove("drag");position();paint()}
function reset(undo=false){stop();if(!undo){checks.clear();count=0;}else checks.delete(items.find(name=>!initial.includes(name)));items=[...initial];draw();hint.textContent="拖动加号，选择插入位置";plus.classList.remove("undo");plus.setAttribute("aria-label","添加任务，拖动到两行之间或点按选择位置")}
function pick(n){slot=Math.max(0,Math.min(items.length,n));hint.textContent="插入第 "+(slot+1)+" 项"+(plus.classList.contains("drag")?"":" · 再点确认");paint()}
function commit(){
 if(slot===null)return;
 const index=slot;items.splice(index,0,additions[count++%additions.length]);stop();draw(index);hint.textContent="已插入第 "+(index+1)+" 项 · 可撤销";plus.classList.add("undo");plus.setAttribute("aria-label","撤销插入")
}
function choose(){run++;if(items.length>initial.length){reset(true);hint.textContent="已撤销插入";return}if(slot===null)pick(1);else commit()}
function hoverSlot(x,y){const b=list.getBoundingClientRect(),h=step();if(x<b.left-10||x>b.right+10||y<b.top-h*.7||y>b.top+(items.length+1)*h){slot=null;paint();return}pick(Math.round((y-b.top)/h))}
plus.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;run++;if(plus.classList.contains("drag"))stop();drag={x:e.clientX,y:e.clientY,moved:false};plus.setPointerCapture(e.pointerId)};
plus.onpointermove=e=>{if(!drag||!e.isPrimary)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5)drag.moved=true;if(drag.moved){if(items.length!==initial.length)return;plus.classList.add("drag");position(dx,dy);hoverSlot(e.clientX,e.clientY)}};
plus.onpointerup=e=>{if(!drag||!e.isPrimary)return;const moved=drag.moved;drag=null;if(moved){if(slot!==null)commit();else{stop();hint.textContent="已取消 · 拖动加号再试"}}};
plus.onclick=e=>{if(e.detail===0 || !skipClick)choose();skipClick=false};
let skipClick=false;plus.addEventListener("pointerup",()=>{skipClick=!!drag?.moved},true);
plus.onpointercancel=()=>{stop();hint.textContent="已取消"};
document.onkeydown=e=>{if(slot===null)return;if(e.key==="Escape"){run++;stop();hint.textContent="已取消";plus.focus()}else if(["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();pick(slot+(e.key==="ArrowDown"?1:-1))}};
new ResizeObserver(paint).observe(paper);
reset();
window.demoPlay=async function(){
 const token=++run;reset();
 const sleep=n=>new Promise(r=>setTimeout(r,n));await sleep(260);
 if(token!==run)return;
 if(reduced.matches){pick(1);commit();return}
 const p=plus.getBoundingClientRect(),b=list.getBoundingClientRect(),x=p.x+p.width/2,y=p.y+p.height/2;
 const targetX=b.x+b.width*.7, targetY=b.y+step()*1.25;
 plus.classList.add("drag");
 await new Promise(resolve=>{let start;function frame(now){if(token!==run){resolve();return}start??=now;const t=Math.min(1,(now-start)/950),ease=1-Math.pow(1-t,2);
 const cx=x+(targetX-x)*ease-Math.sin(t*Math.PI)*18,cy=y+(targetY-y)*ease;position(cx-x,cy-y);if(t>.15)hoverSlot(cx,cy);
 if(t<1)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)});
 if(token!==run)return;await sleep(350);if(token!==run)return;pick(1);commit();await sleep(650)
};
