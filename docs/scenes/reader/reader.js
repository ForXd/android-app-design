(() => {
  const T=sceneTools, key='jianye.reader.v1';
  const chapters=['晨光沿河','午后的旧街','灯亮以后'];
  const pages=[
    ['石阶','天刚亮的时候，河边的石阶先从雾里露出来。昨夜的水在最下面一级留了一条深色的线，像一本书合上时忘了夹好的书签。','我在这里见过许多赶路的人，鞋底落得快，每一声都跟在前一声的影子里。只有卖豆浆的阿姨会停下来，把第一只纸杯放到栏杆上，等滚热的白汽替她看一眼河。'],
    ['等一班渡船','渡船没有立即离岸。船工把系绳挽了个松扣，让拎菜篮的老人有时间慢慢走过踏板。河面接住了第一阵引擎声，岸上的谈话便自然轻了一些。','我坐在靠窗的长椅上，看到对岸的一扇小窗猛地亮起来。那光只留了一会儿，恰好够我记住，城市的清晨有时起于一个人拨开窗帘。'],
    ['桥墩背面','行人看桥，多半只看到它通往哪里。河边的人却熟悉每一根桥墩背面的颜色。潮水涨过，水鸟来过，修桥的人也在砖缝里留下过一段白线。','我沿着岸边走，忽然想起刚才的渡船。它已经在下一个弯道里消失，但水面上那点细小的褶皱，还在独自往前走。'],
    ['街口的伞','一把褪成杏色的遮阳伞立在修鞋摊前。摊主坐得很低，一双手却十分明亮。细针扎进皮革，线被缓慢地拉直，街口终于有了一种可以数出来的节奏。','我看他在鞋跟上划下一道浅痕。他说，痕迹太深就收不回去了。这句平常的叮嘱，被我带进了后面的几条街。'],
    ['窗台花园','旧楼的窗台窄得只能放下一只盆，住户还是种了葱、薄荷和叫不出名字的小花。午后的风把叶子都吹向路口，像是从许多房间里探出来的耳朵。','一位老人从门后伸出水壶。水沿着盆边往下滴，在墙皮上画出很短的河流。楼下的孩子不肯走，非要等最后一滴落地。'],
    ['背阴处','午后的热意停在路中央，街的背阴处另有一套时钟。面馆老板放下半幅竹帘，猫横在台阶上，翻到阴影这边继续睡觉。','我在门口要了一碗清汤面。没有人催座，也没有人问我下一站去哪里。那一刻，我觉得此处之所以成了一条街，正是因为它容得下短暂的停留。'],
    ['晚班车窗','晚班车的隔板映着每个人的半张脸。车子拐弯时，橘色的灯从一扇窗滑到另一扇窗，仿佛司机正小心把灯光递给乘客。','下班的人把手机收进口袋，望着熟悉的站牌。有人在下车前整理衣领，有人松开眉头。街景没有发生什么，归途却把人悄悄换了个模样。'],
    ['楼下那盏灯','每栋旧楼都有一盏让人认得回家的灯。它可能照不亮整条楼道，只能让人在钥匙碰到锁孔之前，看清手边那截门把。','我经过时，看见两个人站在灯下分一袋橘子。他们数了两遍，最后把多出来的那个放在窗台上，说给明早第一个开门的人。'],
    ['路尽头','回头望去，街灯已经把走过的路分成许多段。白天挤在一起的招牌，此时各有各的边界。风从河面回来，带着水草和木头的味道。','我没有再记下新的路名。明天这条街仍会按自己的方式醒来，而今晚，记住那只窗台上的橘子，已经足够。']
  ];
  const s=T.read(key,{pos:0,prev:null,started:false,theme:'paper',size:19,marks:[]});
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Math.trunc(Number(n)||0)));
  s.pos=clamp(s.pos,0,pages.length-1);s.size=clamp(s.size,16,26);s.marks=Array.isArray(s.marks)?[...new Set(s.marks.filter(x=>Number.isInteger(x)&&pages[x]))]:[];
  if(!['paper','light','night'].includes(s.theme))s.theme='paper';
  const view=document.querySelector('#view'),panel=document.querySelector('#panel'),note=document.querySelector('#notice');
  const part=()=>Math.floor(s.pos/3);
  let screen='shelf',query='',highlight='',traceSearch=false;
  const save=()=>T.write(key,s);
  const ctl=(label,action,cls='pill',extr='')=>'<button class="'+cls+'" data-action="'+action+'" '+extr+'>'+label+'</button>';
  function cover(){return '<svg viewBox="0 0 115 157" class="book-cover" role="img" aria-label="城市边角原创书封"><rect width="115" height="157" fill="#a75135"/><g fill="none" stroke="#edb18a" stroke-width=".9">'+Array.from({length:16},(_,i)=>'<path d="M'+(-18+i*6)+' 125v-26l58-41 34 25v48"/>').join('')+'</g><rect y="137" width="115" height="20" fill="#edb18a"/><g font-family="Georgia,serif" fill="#fff0ce"><text x="8" y="23" font-size="14">城市边角</text><text x="9" y="35" font-size="6">At Street Level</text></g><text x="8" y="150" font-size="7" fill="#612d20">间页书房</text></svg>';}
  function shelf(){view.innerHTML='<div class="shelf">'+cover()+'<div><p class="kicker">我的书架</p><h1>城市边角</h1><p class="meta">城市观察随笔 / 三章九节</p><div class="rail" aria-hidden="true"><span style="width:'+(s.started?(s.pos+1)/9*100:0)+'%"></span></div><p class="subtle">'+(s.started?'读到「'+pages[s.pos][0]+'」':'从清晨的渡口，走到夜里的窗台。')+'</p>'+ctl(s.started?'继续阅读':'打开书页','read','primary')+'</div></div><div class="section-head"><h2>本书目录</h2>'+ctl('书签 '+s.marks.length,'marks','quiet')+'</div>'+chapterList();}
  function chapterList(){return '<ul class="list">'+chapters.map((c,i)=>'<li><button class="item-link" data-jump="'+(i*3)+'"><span class="section-num">0'+(i+1)+'</span><span><strong>'+c+'</strong><small>'+pages.slice(i*3,i*3+3).map(p=>p[0]).join('、')+'</small></span></button></li>').join('')+'</ul>';}
  const marked=t=>highlight?t.split(highlight).map(T.escape).join('<mark>'+T.escape(highlight)+'</mark>'):T.escape(t);
  function reading(){const p=pages[s.pos];view.innerHTML='<div class="toolbar reader-top">'+ctl('书架','shelf','quiet')+'<div class="pills">'+ctl('目录','contents')+ctl('查找','search')+ctl('排版','type')+'</div></div><article class="reading-area'+(traceSearch?' trace-search':'')+'"><p class="kicker">'+chapters[part()]+' / 第 '+(s.pos%3+1)+' 节</p><h1 class="reader-title">'+marked(p[0])+'</h1><div class="reader-text">'+p.slice(1).map(t=>'<p>'+marked(t)+'</p>').join('')+'</div></article><div class="reader-bottom"><div class="page-controls">'+ctl('上一节','prev','quiet',s.pos===0?'disabled':'')+ctl(s.marks.includes(s.pos)?'已夹书签':'夹书签','toggle-mark','pill','aria-pressed="'+s.marks.includes(s.pos)+'"')+ctl(s.pos===8?'回书架':'下一节','next','quiet')+'</div><div class="toolbar">'+ctl('书签列表','marks','quiet')+ctl((s.pos+1)+' / '+pages.length+' 节','progress','quiet')+(s.prev!==null?ctl('回跳转前','undo-jump','quiet'):'')+'</div></div>';}
  function showPage(n,fromJump=false){if(fromJump && n!==s.pos)s.prev=s.pos;s.pos=clamp(n,0,8);s.started=true;save();open('read');}
  function resultList(){const q=query.trim();if(!q)return '<p class="note">试试「河」「窗台」或「渡船」。</p>';const found=pages.map((p,i)=>({p,i})).filter(x=>x.p.join(' ').includes(q));return found.length?'<ul class="list">'+found.map(({p,i})=>{const hit=p.find(t=>t.includes(q));const at=hit.indexOf(q);const text=hit.slice(Math.max(at-9,0),at+q.length+16);return '<li><button class="item-link" data-result="'+i+'"><span><strong>'+p[0]+'</strong><small>'+T.escape(text)+'</small></span></button></li>';}).join('')+'</ul>':'<p class="note">全书没有这个词，可以换个短词。</p>';}
  function dialogUI(name){let title,body;
    if(name==='contents'){title='本书目录';body=chapterList();}
    if(name==='type'){title='排版';body='<div class="setting"><strong>正文字号</strong><div class="pills">'+ctl('缩小','smaller','pill',s.size<=16?'disabled':'')+'<output>'+s.size+' px</output>'+ctl('放大','larger','pill',s.size>=26?'disabled':'')+'</div></div><div class="setting"><strong>阅读底色</strong><div class="pills">'+[['paper','纸本'],['light','亮白'],['night','夜色']].map(([k,l])=>ctl(l,'theme-'+k,'pill','aria-pressed="'+(k===s.theme)+'"')).join('')+'</div></div><div class="reader-text" style="font-size:var(--reading-size)">河面接住了第一阵引擎声。</div>';}
    if(name==='marks'||name==='bookmark'){title='我的书签';body=ctl(s.marks.includes(s.pos)?'移除当前书签':'为当前节夹书签','toggle-mark','button')+(s.marks.length?'<ul class="list">'+s.marks.slice().sort((a,b)=>a-b).map(i=>'<li><button class="item-link" data-jump="'+i+'"><span><strong>'+pages[i][0]+'</strong><small>'+chapters[Math.floor(i/3)]+'</small></span></button>'+ctl('移除','remove-'+i,'quiet','aria-label="移除「'+pages[i][0]+'」书签"')+'</li>').join('')+'</ul>':'<p class="note">夹一枚书签，之后可以从这里回到那一节。</p>');}
    if(name==='search'){title='全文查找';body='<label for="search-input" class="sr">输入词语</label><input class="reader-input" type="search" id="search-input" placeholder="输入词语，如「河」" autocomplete="off" value="'+T.escape(query)+'"><div id="results" aria-live="polite">'+resultList()+'</div>';}
    if(name==='progress'){title='阅读位置';body='<p>第 <output id="loc">'+(s.pos+1)+'</output> 节，共九节</p><label class="sr" for="seek">选择小节</label><input id="seek" type="range" min="0" max="8" value="'+s.pos+'"><p id="pick">'+pages[s.pos][0]+'</p>'+ctl('跳到这一节','jump-range','primary');}
    T.modal(panel,title,body,()=>open('read',true));
  }
  function render(){document.documentElement.dataset.theme=s.theme;document.documentElement.style.setProperty('--reading-size',s.size+'px');if(screen==='shelf'){shelf();}else{reading();}if(['shelf','read'].includes(screen)){if(panel.open)panel.close();}else dialogUI(screen);}
  function open(name,replace=false){screen=['shelf','read','contents','type','marks','bookmark','search','progress'].includes(name)?name:'shelf';if(screen==='read'&&!s.started){s.started=true;save();}T.route(screen,replace);render();}
  function handle(e){const el=e.target.closest('button');if(!el)return;const a=el.dataset.action;
    if(el.dataset.jump!==undefined){highlight='';showPage(Number(el.dataset.jump),true);return;}
    if(el.dataset.result!==undefined){highlight=query.trim();traceSearch=true;showPage(Number(el.dataset.result),true);traceSearch=false;return;}
    if(a==='close'){open('read',true);return;}
    if(a==='read'){showPage(s.pos);return;}
    if(a==='prev'||a==='next'){highlight='';if(a==='next'&&s.pos===8){open('shelf');return;}showPage(s.pos+(a==='next'?1:-1));return;}
    if(a==='undo-jump'){const p=s.prev;s.prev=null;highlight='';showPage(p);return;}
    if(a==='jump-range'){highlight='';showPage(+document.querySelector('#seek').value,true);return;}
    if(['shelf','contents','type','marks','bookmark','search','progress'].includes(a)){open(a);return;}
    if(a==='toggle-mark'||a.startsWith('remove-')){const n=a==='toggle-mark'?s.pos:Number(a.slice(7));s.marks=s.marks.includes(n)?s.marks.filter(x=>x!==n):[...s.marks,n];note.textContent=s.marks.includes(n)?'已夹入书签':'已移除书签';}
    else if(a==='smaller'||a==='larger'){s.size=clamp(s.size+(a==='larger'?1:-1),16,26);}
    else if(a.startsWith('theme-'))s.theme=a.slice(6);else return;
    save();render();document.querySelector('[data-action="'+a+'"]:not(:disabled)')?.focus();
  }
  document.addEventListener('click',handle);
  document.addEventListener('input',e=>{if(e.target.id==='search-input'){query=e.target.value;document.querySelector('#results').innerHTML=resultList();}if(e.target.id==='seek'){document.querySelector('#loc').value=Number(e.target.value)+1;document.querySelector('#pick').textContent=pages[+e.target.value][0];}});
  window.addEventListener('hashchange',()=>open(T.hash()||'shelf',true));
  open(T.hash()||'shelf',true);
})();
