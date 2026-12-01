(() => {
  'use strict';
  const demos = (window.componentDemos ??= {});
  const scriptUrl = document.currentScript?.src || document.baseURI;
  const photo = (name) => new URL('../scenes/cinema/media/' + name + '.jpg', scriptUrl).href;
  const pics = {
    mountain: photo('ridge'),
    delta: photo('episode-2'),
    coast: photo('film'),
    port: photo('episode-3'),
  };
  const glyphs = {
    arrow: 'M5 12h14m-6-6 6 6-6 6',
    down: 'm6 9 6 6 6-6',
    plus: 'M12 5v14M5 12h14',
    check: 'm5 12 4 4 10-10',
    pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 6 6 6',
    more: 'M4 12h1m6 0h1m6 0h1',
    close: 'm6 6 12 12M18 6 6 18',
    back: 'm14 6-6 6 6 6',
    book: 'M4 3h12a3 3 0 0 1 3 3v15H6a2 2 0 0 1-2-2zm0 14h15',
    mail: 'M3 5h18v14H3zm0 1 9 7 9-7',
    sun: 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    tune: 'M3 7h5m4 0h9M3 17h10m4 0h4M8 4v6m5 4v6',
    trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15',
    flag: 'M5 21V4c5-4 9 4 14 0v10c-5 4-9-4-14 0',
    note: 'm4 16 12-12 4 4L8 20l-5 1zm9-9 4 4',
  };
  const ico = (name) =>
    '<svg class="cc-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    glyphs[name] +
    '"/></svg>';
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  let serial = 0;
  function register(id, init) {
    demos[id] = (root) => {
      const stage = document.createElement('section');
      stage.className = 'cc-stage cc-' + id;
      const body = document.createElement('div');
      body.className = 'cc-body';
      const bar = document.createElement('header');
      bar.className = 'cc-appbar';
      bar.innerHTML = '<span>'+ico('book')+' 山野手帐</span><small>北岸旅行计划</small>';
      stage.append(bar, body);
      root.replaceChildren(stage);
      const ctl = new AbortController();
      const on = (el, type, fn) => el.addEventListener(type, fn, { signal: ctl.signal });
      init({ stage, body, on, uid: 'cc-' + ++serial, q: (s) => stage.querySelector(s) });
      return () => {
        ctl.abort();
        stage.remove();
      };
    };
  }
  function heading(label, title) {
    return '<div class="cc-label">' + label + '</div><h3 class="cc-title">' + title + '</h3>';
  }
  function action(key, label, cls = 'cc-key', attrs = '') {
    return (
      '<button type="button" class="' + cls + '" data-cc="' + key + '" ' + attrs + '>' + label + '</button>'
    );
  }
  function click(stage, on, fn) {
    on(stage, 'click', (e) => {
      const b = e.target.closest('button[data-cc]');
      if (b && stage.contains(b)) fn(b.dataset.cc, b);
    });
  }
  function menu(stage, on, trigger, pop, select) {
    function close(focus = true) {
      if (pop.hidden) return;
      pop.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      if (focus) trigger.focus();
    }
    function open(last = false) {
      pop.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      const bounds = stage.getBoundingClientRect();
      const anchor = trigger.getBoundingClientRect();
      const needsBelow = anchor.top - bounds.top < pop.getBoundingClientRect().height + 8 && bounds.bottom - anchor.bottom > anchor.top - bounds.top;
      pop.classList.toggle('cc-menu-below', needsBelow);
      (last ? pop.lastElementChild : pop.firstElementChild).focus({preventScroll:true});
    }
    on(trigger, 'click', () => (pop.hidden ? open() : close()));
    on(trigger, 'keydown', (e) => {
      if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        open(e.key === 'ArrowUp');
      }
    });
    on(pop, 'click', (e) => {
      const b = e.target.closest('[data-choice]');
      if (b) {
        close();
        select(b.dataset.choice);
      }
    });
    on(pop, 'keydown', (e) => {
      const items = [...pop.querySelectorAll('button')],
        index = items.indexOf(document.activeElement);
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }
      const dest = {
        ArrowDown: (index + 1) % items.length,
        ArrowUp: (index + items.length - 1) % items.length,
        Home: 0,
        End: items.length - 1,
      }[e.key];
      if (dest !== undefined) {
        e.preventDefault();
        items[dest].focus();
      }
    });
    on(document, 'pointerdown', (e) => {
      if (!pop.contains(e.target) && !trigger.contains(e.target)) close(false);
    });
    on(stage, 'focusout', (e) => {
      if (!pop.contains(e.relatedTarget) && e.relatedTarget !== trigger) close(false);
    });
    return close;
  }
  const options = (items) =>
    items
      .map(
        ([key, txt]) =>
          '<button type="button" role="menuitem" data-choice="' + key + '">' + txt + '</button>',
      )
      .join('');
  const poster = (url, klass = '') => '<img class="cc-photo ' + klass + '" src="' + url + '" alt="">';
  function photoCard(kicker, title, url) {
    return '<div class="cc-banner">' + poster(url) + '<div>' + heading(kicker, title) + '</div></div>';
  }
  register('route-split', ({ stage, body, on, q }) => {
    body.innerHTML =
      photoCard('港湾散步 · 候选地点', '海岬灯塔', pics.coast) +
      '<div class="cc-in"><div class="cc-route-line" aria-live="polite"></div><div class="cc-split"><div class="cc-split-pair">' +
      action('append', '加入行程 ' + ico('plus')) +
      action(
        'choices',
        ico('down'),
        'cc-key',
        'aria-label="选择插入位置" aria-haspopup="menu" aria-expanded="false"',
      ) +
      '</div><div class="cc-menu" role="menu" aria-label="插入位置" hidden>' +
      options([
        ['first', '设为第一站'],
        ['middle', '插为第二站'],
      ]) +
      '</div></div>' +
      action('undo', '撤销加入', 'cc-link', 'hidden') +
      '</div>';
    let pos = null;
    const names = ['北岸车站', '潮间书店'],
      b = q('[data-cc=append]'),
      c = q('[data-cc=choices]'),
      undo = q('[data-cc=undo]');
    function draw() {
      const route = [...names];
      if (pos !== null) route.splice(pos, 0, '海岬灯塔');
      q('.cc-route-line').innerHTML = route
        .map(
          (n, i) =>
            '<span class="' +
            (n === '海岬灯塔' ? 'cc-on' : '') +
            '"><small>' +
            String(i + 1).padStart(2, '0') +
            '</small>' +
            n +
            '</span>',
        )
        .join('');
      b.disabled = c.disabled = pos !== null;
      undo.hidden = pos === null;
    }
    function insert(i) {
      pos = i;
      draw();
      undo.focus();
    }
    menu(stage, on, c, q('.cc-menu'), (k) => insert(k === 'first' ? 0 : 1));
    click(stage, on, (k) => {
      if (k === 'append') insert(2);
      if (k === 'undo') {
        pos = null;
        draw();
        b.focus();
      }
    });
    draw();
  });
  register('field-fab', ({ stage, body, on, q, uid }) => {
    body.innerHTML =
      '<div class="cc-journal-art">' +
      poster(pics.mountain) +
      heading('山野手帐 / FIELD NOTES', '山线札记') +
      '</div><div class="cc-journal-list" aria-live="polite"></div><div class="cc-editor" hidden><label for="' +
      uid +
      '">新札记</label><textarea id="' +
      uid +
      '" rows="2" maxlength="60" placeholder="沿途想记住什么？"></textarea><div class="cc-inline">' +
      action('cancel', '取消', 'cc-link') +
      action('save', '保存') +
      '</div></div>' +
      action('new', ico('plus') + ' 写札记', 'cc-fab', 'aria-expanded="false"');
    const notes = ['北坡风大，沿松林背风行走。'],
      edit = q('.cc-editor'),
      fab = q('.cc-fab'),
      input = q('textarea');
    const render = () => {
      q('.cc-journal-list').innerHTML = notes
        .map((s, i) => '<p><span>' + String(i + 1).padStart(2, '0') + '</span>' + esc(s) + '</p>')
        .join('');
    };
    function expand(v) {
      edit.hidden = !v;
      fab.hidden = v;
      fab.setAttribute('aria-expanded', String(v));
      stage.toggleAttribute('data-writing', v);
      if (v) {
        input.value = '';
        q('[data-cc=save]').disabled = true;
        input.focus();
      } else fab.focus();
    }
    click(stage, on, (k) => {
      if (k === 'new') expand(true);
      if (k === 'cancel') expand(false);
      if (k === 'save' && input.value.trim()) {
        notes.unshift(input.value.trim());
        render();
        expand(false);
      }
    });
    on(input, 'input', () => {
      q('[data-cc=save]').disabled = !input.value.trim();
    });
    on(edit, 'keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        expand(false);
      }
    });
    render();
  });
  const routes = [
    {
      label: '步行',
      time: '42 分钟',
      distance: '3.1 km',
      d: 'M24 91L55 82 68 58 109 56 127 37 161 30 190 45 232 27',
    },
    {
      label: '骑行',
      time: '18 分钟',
      distance: '4.6 km',
      d: 'M24 91L42 63 73 39 119 34 158 20 207 22 232 27',
    },
    {
      label: '公交',
      time: '25 分钟',
      distance: '5.2 km',
      d: 'M24 91L51 101 91 85 139 84 178 72 212 53 232 27',
    },
  ];
  function mapSvg() {
    return '<svg class="cc-map" viewBox="0 0 260 125" preserveAspectRatio="none" aria-hidden="true"><rect width="260" height="125" fill="#c9d9c6"/><path d="M-8 30Q44 3 75 21T165 10 269 8M-12 73Q45 33 59 41T139 30 225 23 278 22M-12 124Q31 73 70 86T153 81 258 51" fill="none" stroke="#a6c09d" stroke-width="13"/><path d="M-6 106Q65 72 101 73T188 49 272 35" fill="none" stroke="#7da9ac" stroke-width="9"/><g fill="none" stroke="#f6f1d8" stroke-width="3"><path d="M0 75 50 66 90 29 151 38 194 22 264 20M5 114 45 91 105 91 176 77 249 41M56 0 59 28 78 67 111 124M155 0 149 45 184 125"/></g><path class="cc-track" fill="none" stroke="#155e52" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="91" r="5" fill="#fff" stroke="#155e52" stroke-width="3"/><circle cx="232" cy="27" r="6" fill="#e69d65" stroke="#173c35" stroke-width="3"/></svg>';
  }
  register('travel-mode', ({ body, on, q }) => {
    body.innerHTML =
      '<div class="cc-map-box">' +
      mapSvg() +
      '<b class="cc-map-north">N ↑</b></div><div class="cc-in">' +
      heading('北岸 · 路线规划', '车站到灯塔') +
      '<div class="cc-segment" role="group" aria-label="交通方式">' +
      routes.map((r, i) => action(String(i), r.label, 'cc-seg')).join('') +
      '</div><div class="cc-stat" aria-live="polite"></div></div>';
    const buttons = [...body.querySelectorAll('.cc-seg')];
    function set(i) {
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      const track = q('.cc-track');
      const previous = track.getAttribute('d');
      track.setAttribute('d', routes[i].d);
      if (previous && previous !== routes[i].d && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (const motion of track.getAnimations()) motion.cancel();
        const length = track.getTotalLength();
        track.animate(
          [{ strokeDasharray: String(length), strokeDashoffset: String(length) },
           { strokeDasharray: String(length), strokeDashoffset: '0' }],
          { duration: 310, easing: 'ease-out' }
        );
      }
      q('.cc-stat').innerHTML = '<b>' + routes[i].time + '</b><span>' + routes[i].distance + '</span>';
    }
    buttons.forEach((b, i) => {
      on(b, 'click', () => set(i));
      on(b, 'keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const j = (i + (e.key === 'ArrowRight' ? 1 : 2)) % 3;
        set(j);
        buttons[j].focus();
      });
    });
    set(0);
  });
  const trails = [
    ['西湾木栈道', ['湖景', '补给'], 'delta', '2.8 km'],
    ['松林环线', ['骑行', '补给'], 'mountain', '6.4 km'],
    ['滨水绿道', ['湖景', '骑行'], 'coast', '4.7 km'],
  ];
  register('amenity-chips', ({ stage, body, on, q }) => {
    const tags = ['湖景', '骑行', '补给'],
      chosen = new Set();
    body.innerHTML =
      '<div class="cc-in">' +
      heading('周末出发 / TRAILS', '挑一条步道') +
      '<div class="cc-chips" role="group" aria-label="路线条件">' +
      tags.map((t) => action(t, t, 'cc-chip', 'aria-pressed="false"')).join('') +
      '</div><div class="cc-trails" aria-live="polite"></div></div>';
    function render() {
      const matches = trails.filter((x) => [...chosen].every((t) => x[1].includes(t)));
      q('.cc-trails').innerHTML = matches.length
        ? matches
            .map(
              (t) =>
                '<div class="cc-trail">' +
                poster(pics[t[2]]) +
                '<span><b>' +
                t[0] +
                '</b><small>' +
                t[1].join(' · ') +
                '</small></span><em>' +
                t[3] +
                '</em></div>',
            )
            .join('')
        : '<div class="cc-noresult">没有同时符合这三项的步道。' +
          action('clear', '清除条件', 'cc-link') +
          '</div>';
      body
        .querySelectorAll('.cc-chip')
        .forEach((b) => b.setAttribute('aria-pressed', String(chosen.has(b.dataset.cc))));
    }
    click(stage, on, (k, b) => {
      if (k === 'clear') {
        chosen.clear();
        render();
        q('.cc-chip').focus();
      } else {
        if (chosen.has(k)) chosen.delete(k);
        else chosen.add(k);
        render();
        b.focus();
      }
    });
    render();
  });
  register('crew-email', ({ stage, body, on, q, uid }) => {
    body.innerHTML =
      '<div class="cc-pass"><div>' +
      heading('港湾行程 / TRAVEL PARTY', '同行名单') +
      '</div><div class="cc-postmark" aria-hidden="true">' +
      ico('mail') +
      '</div></div><form class="cc-in" novalidate><label for="' +
      uid +
      '">同行人邮箱</label><div class="cc-mailfield"><input id="' +
      uid +
      '" type="email" autocapitalize="off" autocomplete="off" placeholder="name@example.com" aria-describedby="' +
      uid +
      '-err"><button class="cc-key" type="submit">加入</button></div><small id="' +
      uid +
      '-err" class="cc-help" aria-live="polite"></small><div class="cc-contacts" aria-live="polite"></div></form>';
    const input = q('input'),
      text = q('.cc-help'),
      contacts = ['lin@example.com'];
    let touched = false;
    function validate() {
      const value = input.value.trim().toLowerCase();
      const err = !value
        ? '请输入邮箱地址'
        : !/^\S+@[^\s@]+\.[^\s@]+$/.test(value) || input.validity.typeMismatch
          ? '请写完整邮箱，例如 lin@example.com'
          : contacts.includes(value)
            ? '这位同行人已在名单中'
            : '';
      const shown = touched ? err : '';
      text.textContent = shown;
      input.setAttribute('aria-invalid', String(!!shown));
      return err;
    }
    function list() {
      q('.cc-contacts').innerHTML = contacts
        .map((c) => '<div><i>' + esc(c[0].toUpperCase()) + '</i><span>' + esc(c) + '</span></div>')
        .join('');
    }
    on(input, 'blur', () => {
      if (input.value) touched = true;
      validate();
    });
    on(input, 'input', () => {
      if (input.value.includes('@')) touched = true;
      validate();
    });
    on(q('form'), 'submit', (e) => {
      e.preventDefault();
      touched = true;
      if (validate()) {
        input.focus();
        return;
      }
      contacts.unshift(input.value.trim().toLowerCase());
      input.value = '';
      touched = false;
      list();
      validate();
      input.focus();
    });
    list();
  });
  const places = [
    ['白沙渡口', '轮渡 · 西湾', 'baisha dukou'],
    ['白塔书屋', '书店 · 北岸', 'baita shuwu'],
    ['松风湖', '湖泊 · 山麓', 'songfeng hu'],
    ['海岬灯塔', '观景 · 海岸', 'haijia dengta'],
  ];
  register('stop-combobox', ({ stage, body, on, q, uid }) => {
    body.innerHTML =
      '<div class="cc-in">' +
      heading('下一站 / WAYFINDER', '找一个停靠点') +
      '<label class="cc-searchfield">' +
      ico('search') +
      '<input role="combobox" aria-label="搜索地点" aria-autocomplete="list" aria-expanded="false" aria-controls="' +
      uid +
      '" placeholder="地点或拼音，如「白」" autocomplete="off"></label><div id="' +
      uid +
      '" role="listbox" aria-label="地点建议" class="cc-suggestions" hidden></div><div class="cc-picked" aria-live="polite"></div></div>';
    const input = q('input'),
      box = q('[role=listbox]'),
      picked = [],
      msg = q('.cc-picked');
    let visible = [],
      index = -1;
    function drawOpen(open = true) {
      visible = places.filter(
        (p) =>
          (p[0] + p[1] + p[2]).toLowerCase().includes(input.value.trim().toLowerCase()) &&
          !picked.includes(p[0]),
      );
      index = -1;
      input.removeAttribute('aria-activedescendant');
      box.hidden = !open;
      input.setAttribute('aria-expanded', String(open));
      box.innerHTML = visible.length
        ? visible
            .map(
              (p, i) =>
                '<div class="cc-opt" role="option" id="' +
                uid +
                '-' +
                i +
                '" data-index="' +
                i +
                '" aria-selected="false"><b>' +
                p[0] +
                '</b><small>' +
                p[1] +
                '</small></div>',
            )
            .join('')
        : '<div class="cc-empty">没有匹配地点</div>';
    }
    function move(i) {
      if (!visible.length) return;
      index = (i + visible.length) % visible.length;
      [...box.querySelectorAll('[role=option]')].forEach((o, j) =>
        o.setAttribute('aria-selected', String(j === index)),
      );
      const el = box.children[index];
      input.setAttribute('aria-activedescendant', el.id);
      el.scrollIntoView({ block: 'nearest' });
    }
    function list() {
      msg.innerHTML =
        '<small>已加入的停靠点</small>' +
        (picked.length
          ? picked.map((n) => '<span>' + ico('pin') + n + '</span>').join('')
          : '<p>还没有停靠点</p>');
    }
    function pick(i) {
      if (!visible[i]) return;
      picked.push(visible[i][0]);
      input.value = '';
      list();
      drawOpen(false);
    }
    on(input, 'focus', () => drawOpen());
    on(input, 'click', () => {
      if (box.hidden) drawOpen();
    });
    on(input, 'input', () => drawOpen());
    on(input, 'blur', () => drawOpen(false));
    on(input, 'keydown', (e) => {
      if (e.isComposing) return;
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (box.hidden) drawOpen();
        move(e.key === 'ArrowDown' ? index + 1 : index < 0 ? visible.length - 1 : index - 1);
      } else if (e.key === 'Enter' && !box.hidden) {
        e.preventDefault();
        if (index >= 0) pick(index);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        drawOpen(false);
      }
    });
    on(box, 'mousedown', (e) => e.preventDefault());
    on(box, 'click', (e) => {
      const el = e.target.closest('[data-index]');
      if (el) pick(Number(el.dataset.index));
    });
    list();
  });
  const stays = [
    ['松风小院', 250],
    ['白塔客房', 350],
    ['泊岸旅店', 450],
    ['风廊客栈', 550],
    ['临湖山舍', 650],
    ['栖湾小屋', 750],
  ];
  register('stay-budget', ({ body, on, q, uid }) => {
    body.innerHTML =
      '<div class="cc-in">' +
      heading('山麓住宿 / PER NIGHT', '每晚预算') +
      '<div class="cc-money" aria-live="off"></div><div class="cc-histogram" aria-hidden="true">' +
      stays
        .map(
          (s, i) =>
            '<i data-bin="' +
            i +
            '" title="' +
            s[0] +
            ' · ¥' +
            s[1] +
            '" style="--h:' +
            s[1] / 95 +
            '"></i>',
        )
        .join('') +
      '</div><div class="cc-sliders">' +
      ['最低', '最高']
        .map(
          (n, i) =>
            '<label for="' +
            uid +
            i +
            '"><span>' +
            n +
            '</span><input id="' +
            uid +
            i +
            '" type="range" min="200" max="800" step="50" value="' +
            (i ? 700 : 300) +
            '" aria-label="' +
            n +
            '每晚预算"></label>',
        )
        .join('') +
      '</div><p class="cc-budget-results" aria-live="polite"></p></div>';
    const [lo, hi] = body.querySelectorAll('input');
    function render(changed) {
      if (+lo.value > +hi.value) {
        if (changed === lo) lo.value = hi.value;
        else hi.value = lo.value;
      }
      const min = +lo.value,
        max = +hi.value;
      lo.setAttribute('aria-valuetext', min + ' 元');
      hi.setAttribute('aria-valuetext', max + ' 元');
      q('.cc-money').textContent = '¥' + min + ' — ' + max;
      const f = stays.filter((s) => s[1] >= min && s[1] <= max);
      body
        .querySelectorAll('[data-bin]')
        .forEach((b, i) => b.classList.toggle('cc-lit', f.includes(stays[i])));
      q('.cc-budget-results').textContent = f.length
        ? f.length + ' 处住宿 · ' + f.map((s) => s[0]).join('、')
        : '此预算内暂无住宿';
    }
    for (const el of [lo, hi]) on(el, 'input', () => render(el));
    render();
  });
  register('stop-overflow', ({ stage, body, on, q }) => {
    body.innerHTML =
      photoCard('西湾二日 / SAVED PLACE', '白沙渡口', pics.delta) +
      '<div class="cc-in"><div class="cc-placehead"><div><small>行程地点</small><h4>白沙渡口</h4></div>' +
      action(
        'more',
        ico('more'),
        'cc-round',
        'aria-haspopup="menu" aria-expanded="false" aria-label="白沙渡口操作"',
      ) +
      '<div role="menu" aria-label="地点操作" class="cc-menu" hidden></div></div><div class="cc-cardstatus" aria-live="polite"></div></div>';
    let pinned = false,
      day = 1;
    const pop = q('.cc-menu');
    function show() {
      pop.innerHTML = options([
        ['pin', pinned ? '取消置顶' : '置顶地点'],
        ['move', day === 1 ? '移到第二天' : '移回第一天'],
      ]);
      q('.cc-cardstatus').innerHTML =
        ico(pinned ? 'flag' : 'pin') +
        '<span>第' +
        (day === 1 ? '一' : '二') +
        '天 · ' +
        (pinned ? '已置顶' : '普通站点') +
        '</span>';
    }
    menu(stage, on, q('[data-cc=more]'), pop, (k) => {
      if (k === 'pin') pinned = !pinned;
      else day = 3 - day;
      show();
    });
    show();
  });
  // A local dialog keeps the independent gallery demos usable. Only its own content becomes inert.
  function overlay(ctx, opener, kind, name, draw, onDismiss) {
    const { stage, body } = ctx;
    const veil = document.createElement('div');
    veil.className = 'cc-veil';
    const dlg = document.createElement('div');
    dlg.className = 'cc-layer cc-' + kind;
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-label', name);
    dlg.tabIndex = -1;
    veil.append(dlg);
    stage.append(veil);
    body.inert = true;
    const controller = new AbortController();
    const listen = (el, key, fn) => el.addEventListener(key, fn, { signal: controller.signal });
    function close() {
      controller.abort();
      veil.remove();
      body.inert = false;
      if (opener.isConnected && !opener.hidden) opener.focus();
      onDismiss?.();
    }
    let back = close;
    const api = {
      dlg,
      close,
      listen,
      back: (fn) => {
        back = fn;
      },
      focus: (selector) => (dlg.querySelector(selector) || dlg).focus(),
    };
    listen(veil, 'click', (e) => {
      if (e.target === veil) close();
    });
    listen(dlg, 'keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        back();
      }
      if (e.key === 'Tab') {
        const bs = [...dlg.querySelectorAll('button:not(:disabled),input:not(:disabled)')];
        if (!bs.length) return;
        if (e.shiftKey && document.activeElement === bs[0]) {
          e.preventDefault();
          bs.at(-1).focus();
        } else if (!e.shiftKey && document.activeElement === bs.at(-1)) {
          e.preventDefault();
          bs[0].focus();
        }
      }
    });
    draw(api);
    return close;
  }
  register('stay-sheet', (ctx) => {
    const { stage, body, on, q } = ctx;
    body.innerHTML =
      photoCard('山间过夜 / STAY FINDER', '松风谷住处', pics.mountain) +
      '<div class="cc-in"><div class="cc-stay-result" aria-live="polite"></div>' +
      action('edit', ico('tune') + ' 筛选住处') +
      '</div>';
    let current = 0;
    const names = ['不限', '至少 2 张床', '至少 3 张床'],
      results = ['3 处 · 松风小院、临湖山舍、泊岸旅店', '2 处 · 临湖山舍、泊岸旅店', '1 处 · 泊岸旅店'];
    const render = () => {
      q('.cc-stay-result').innerHTML =
        '<small>' + names[current] + '</small><b>' + results[current] + '</b>';
    };
    click(stage, on, (k, opener) => {
      if (k !== 'edit') return;
      let draft = current,
        page = 0;
      overlay(ctx, opener, 'sheet', '筛选住处', ({ dlg, close, listen, focus, back }) => {
        function paint(target) {
          dlg.innerHTML =
            '<i class="cc-handle" aria-hidden="true"></i><div class="cc-layer-head"><h4>' +
            (page ? '床位要求' : '筛选住处') +
            '</h4>' +
            action('dismiss', ico('close'), 'cc-round', 'aria-label="取消全部修改"') +
            '</div>' +
            (page
              ? names
                  .map((n, i) =>
                    action(
                      'pick' + i,
                      n + (draft === i ? ' ✓' : ''),
                      'cc-option',
                      'aria-pressed="' + (draft === i) + '"',
                    ),
                  )
                  .join('') + action('prev', '返回筛选', 'cc-link')
              : action('beds', '床位要求 <span>' + names[draft] + ' ›</span>', 'cc-option') +
                '<p class="cc-draft">' +
                results[draft] +
                '</p><div class="cc-inline">' +
                action('cancel', '取消', 'cc-link') +
                action('apply', '应用筛选') +
                '</div>');
          back(() => {
            if (page) {
              page = 0;
              paint('[data-cc=beds]');
            } else close();
          });
          focus(target);
        }
        listen(dlg, 'click', (e) => {
          const b = e.target.closest('button');
          if (!b) return;
          const key = b.dataset.cc;
          if (key === 'beds') {
            page = 1;
            paint('[data-cc=pick' + draft + ']');
          } else if (key.startsWith('pick')) {
            draft = Number(key.slice(4));
            page = 0;
            paint('[data-cc=beds]');
          } else if (key === 'prev') {
            page = 0;
            paint('[data-cc=beds]');
          } else if (key === 'apply') {
            current = draft;
            render();
            close();
          } else close();
        });
        paint('[data-cc=beds]');
      });
    });
    render();
  });
  register('remove-stop', (ctx) => {
    const { stage, body, on, q } = ctx;
    body.innerHTML =
      '<div class="cc-in">' +
      heading('港湾散步 / SECOND DAY', '第二天行程') +
      '<div class="cc-tickets" aria-live="polite"></div><div class="cc-delete-actions">' +
      action('ask', ico('trash') + ' 移除渡口', 'cc-danger') +
      action('undo', '撤销移除', 'cc-key', 'hidden') +
      '</div></div>';
    const draw = (removed) => {
      q('.cc-tickets').innerHTML = (
        removed
          ? [['09:15', '潮间书店']]
          : [
              ['09:15', '潮间书店'],
              ['16:40', '黄昏渡口'],
            ]
      )
        .map((x) => '<div><time>' + x[0] + '</time><span>' + x[1] + '</span></div>')
        .join('');
      q('[data-cc=ask]').hidden = removed;
      q('[data-cc=undo]').hidden = !removed;
    };
    click(stage, on, (k, b) => {
      if (k === 'undo') {
        draw(false);
        q('[data-cc=ask]').focus();
      }
      if (k === 'ask')
        overlay(ctx, b, 'dialog', '移除黄昏渡口', ({ dlg, listen, close, focus }) => {
          dlg.innerHTML =
            '<span class="cc-warning">' +
            ico('trash') +
            '</span><h4>移除黄昏渡口？</h4><p>第二天 16:40 的停靠点会从这份行程中移除。</p><div class="cc-inline">' +
            action('cancel', '保留', 'cc-secondary') +
            action('confirm', '移除', 'cc-danger') +
            '</div>';
          listen(dlg, 'click', (e) => {
            const key = e.target.closest('button')?.dataset.cc;
            if (key === 'cancel') close();
            if (key === 'confirm') {
              close();
              draw(true);
              q('[data-cc=undo]').focus();
            }
          });
          focus('[data-cc=cancel]');
        });
    });
    draw(false);
  });
  register('trip-dates', ({ stage, body, on, q }) => {
    const units = 86400000,
      today = new Date(),
      utc = (year, month, day) => Date.UTC(year, month, day) / units;
    const asDate = (day) => new Date(day * units);
    function fmt(day, year = false) {
      const d = asDate(day);
      return (year ? d.getUTCFullYear() + '年' : '') + (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日';
    }
    function firstOf(day) {
      const d = asDate(day);
      return utc(d.getUTCFullYear(), d.getUTCMonth(), 1);
    }
    function monthBy(day, shift) {
      const d = asDate(day),
        y = d.getUTCFullYear(),
        m = d.getUTCMonth() + shift;
      return utc(y, m, Math.min(d.getUTCDate(), asDate(utc(y, m + 1, 0)).getUTCDate()));
    }
    const initial = utc(today.getFullYear(), today.getMonth(), today.getDate());
    let cursor = initial,
      page = firstOf(initial),
      start = null,
      end = null,
      saved = [null, null];
    body.innerHTML =
      '<div class="cc-calheader"><div>' +
      heading('周末路书 / DATES', '出行日期') +
      '</div><div class="cc-month-nav">' +
      action('prev', ico('back'), 'cc-round', 'aria-label="上个月"') +
      action('next', ico('back'), 'cc-round', 'aria-label="下个月"') +
      '</div></div><div class="cc-calmain"><h4 class="cc-monthname"></h4><div class="cc-week" aria-hidden="true">' +
      [...'一二三四五六日'].map((w) => '<span>' + w + '</span>').join('') +
      '</div><div class="cc-monthgrid" role="group" aria-label="挑选起止日期"></div><p class="cc-calvalue" aria-live="polite"></p><div class="cc-calendar-actions">' +
      action('clear', '清除', 'cc-link') +
      action('cancel', '取消修改', 'cc-link') +
      action('apply', '确认日期') +
      '</div></div>';
    function draw(focus = false) {
      const m = asDate(page);
      q('.cc-monthname').textContent = m.getUTCFullYear() + ' 年 ' + (m.getUTCMonth() + 1) + ' 月';
      const offset = (m.getUTCDay() + 6) % 7,
        count = monthBy(page, 1) - page;
      q('.cc-monthgrid').innerHTML =
        '<i aria-hidden="true"></i>'.repeat(offset) +
        Array.from({ length: count }, (_, i) => {
          const n = page + i,
            selected = n === start || n === end,
            inside = end !== null && n >= start && n <= end;
          return (
            '<button type="button" class="cc-day" data-day="' +
            n +
            '" aria-label="' +
            fmt(n, true) +
            (n === start ? '，开始' : '') +
            (n === end ? '，结束' : '') +
            '" aria-pressed="' +
            selected +
            '" tabindex="' +
            (n === cursor ? '0' : '-1') +
            '" data-in="' +
            inside +
            '">' +
            (i + 1) +
            '</button>'
          );
        }).join('');
      const dirty = start !== saved[0] || end !== saved[1];
      q('[data-cc=clear]').disabled = start === null;
      q('[data-cc=cancel]').disabled = !dirty;
      q('[data-cc=apply]').disabled = !dirty || (start !== null && end === null);
      q('.cc-calvalue').textContent =
        start === null
          ? dirty
            ? '清除后确认，即可取消出行日期'
            : '选择第一天'
          : end === null
            ? fmt(start) + ' 起 · 请选择结束日'
            : (dirty ? '待确认 · ' : '已保存 · ') +
              fmt(start) +
              ' — ' +
              fmt(end) +
              '（' +
              (end - start + 1) +
              '天）';
      if (focus) q('[data-day="' + cursor + '"]').focus();
    }
    const reveal = (day) => {
      cursor = day;
      page = firstOf(day);
      draw(true);
    };
    function cancel() {
      [start, end] = saved;
      cursor = start ?? initial;
      page = firstOf(cursor);
      draw(true);
    }
    on(q('.cc-monthgrid'), 'click', (e) => {
      const b = e.target.closest('[data-day]');
      if (!b) return;
      const n = Number(b.dataset.day);
      if (start === null || end !== null) {
        start = n;
        end = null;
      } else {
        end = Math.max(start, n);
        start = Math.min(start, n);
      }
      cursor = n;
      draw(true);
    });
    on(q('.cc-monthgrid'), 'keydown', (e) => {
      if (!e.target.dataset.day) return;
      const n = Number(e.target.dataset.day),
        dow = (asDate(n).getUTCDay() + 6) % 7;
      const target = {
        ArrowLeft: n - 1,
        ArrowRight: n + 1,
        ArrowUp: n - 7,
        ArrowDown: n + 7,
        Home: n - dow,
        End: n + 6 - dow,
        PageUp: monthBy(n, -1),
        PageDown: monthBy(n, 1),
      }[e.key];
      if (target !== undefined) {
        e.preventDefault();
        reveal(target);
      }
    });
    on(stage, 'keydown', (e) => {
      if (e.key === 'Escape' && (start !== saved[0] || end !== saved[1])) {
        e.preventDefault();
        cancel();
      }
    });
    click(stage, on, (k) => {
      if (k === 'prev' || k === 'next') {
        cursor = monthBy(cursor, k === 'next' ? 1 : -1);
        page = firstOf(cursor);
        draw();
      }
      if (k === 'clear') {
        start = null;
        end = null;
        draw(true);
      }
      if (k === 'cancel') cancel();
      if (k === 'apply') {
        saved = [start, end];
        draw(true);
      }
    });
    draw();
  });
  register('departure-reminder', ({ stage, body, on, q }) => {
    body.innerHTML =
      photoCard('北岸行程 / ALARM', '海岬日出', pics.coast) +
      '<div class="cc-in"><div class="cc-alarm-head"><div><b>出发提醒</b><small>06:40 · 海岬步道入口</small></div>' +
      action(
        'toggle',
        '<i aria-hidden="true"></i>',
        'cc-switch',
        'role="switch" aria-label="出发提醒" aria-checked="false"',
      ) +
      '</div><div class="cc-alarm-settings">' +
      action(
        'period',
        '提前 30 分钟 ' + ico('down'),
        'cc-secondary',
        'aria-haspopup="menu" aria-expanded="false"',
      ) +
      '<div class="cc-menu" role="menu" aria-label="提前时间" hidden>' +
      options([
        [10, '提前 10 分钟'],
        [30, '提前 30 分钟'],
        [60, '提前 1 小时'],
      ]) +
      '</div></div><p class="cc-alarm-status" aria-live="polite"></p></div>';
    let enabled = false,
      minutes = 30;
    const toggle = q('[data-cc=toggle]'),
      period = q('[data-cc=period]');
    const display = (m) => (m === 60 ? '1 小时' : m + ' 分钟');
    function draw() {
      toggle.setAttribute('aria-checked', String(enabled));
      q('.cc-alarm-settings').hidden = !enabled;
      period.innerHTML = '提前 ' + display(minutes) + ' ' + ico('down');
      const clock = 400 - minutes;
      q('.cc-alarm-status').textContent = enabled
        ? '本次提醒 · ' +
          String(Math.floor(clock / 60)).padStart(2, '0') +
          ':' +
          String(clock % 60).padStart(2, '0')
        : '已关闭 · 保留提前 ' + display(minutes) + ' 的设置';
    }
    const close = menu(stage, on, period, q('.cc-menu'), (v) => {
      minutes = Number(v);
      draw();
    });
    on(toggle, 'click', () => {
      enabled = !enabled;
      close(false);
      draw();
    });
    draw();
  });
  register('photo-proof',({stage,body,on,q})=>{
    const grades=[['silver','银盐'],['amber','暖印'],['cool','青调']];
    let saved='silver',draft=saved,pinned=false,held=false,pointer=null;
    body.innerHTML='<div class="cc-proof-head">'+heading('北岸底片 / 06','河口校色')+'</div>'+
      '<button class="cc-proof-image" type="button" aria-label="按住查看原片，松开恢复校色">'+poster(pics.delta)+'<span></span></button>'+
      '<div class="cc-proof-tools"><div class="cc-proof-presets" role="group" aria-label="校色预设">'+grades.map(([id,label])=>action(id,'<i aria-hidden="true"></i>'+label,'cc-grade')).join('')+'</div>'+
      '<p class="cc-proof-status" role="status"></p><div class="cc-proof-actions">'+action('compare','对照原片','cc-secondary','aria-pressed="false"')+action('save','保存校色')+'</div></div>';
    const image=q('.cc-proof-image'),status=q('.cc-proof-status'),compare=q('[data-cc=compare]'),save=q('[data-cc=save]');
    const name=id=>grades.find(g=>g[0]===id)[1];
    function draw(){
      const original=held||pinned;image.dataset.grade=original?'original':draft;
      image.querySelector('span').textContent=original?'未调色 · 原片':name(draft)+' · 校样';
      compare.setAttribute('aria-pressed',String(pinned));compare.textContent=pinned?'退出对照':'对照原片';
      for(const b of body.querySelectorAll('.cc-grade'))b.setAttribute('aria-pressed',String(b.dataset.cc===draft));
      save.disabled=draft===saved;
      status.textContent=draft===saved?'已保存 · '+name(saved):'待保存 · '+name(draft);
    }
    function release(){pointer=null;held=false;draw();}
    on(image,'pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;pointer=e.pointerId;image.setPointerCapture(pointer);held=true;draw();});
    on(image,'pointermove',e=>{if(e.pointerId!==pointer)return;const r=image.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)release();});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])on(image,event,e=>{if(e.pointerId===pointer)release();});
    on(image,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat){held=true;draw();}}});
    on(image,'keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release();}});
    on(image,'blur',release);
    on(stage,'keydown',e=>{if(e.key==='Escape'&&(held||pinned)){e.preventDefault();e.stopPropagation();pinned=false;release();}});
    click(stage,on,k=>{if(k==='compare')pinned=!pinned;else if(k==='save'){saved=draft;pinned=false;q('[data-cc="'+draft+'"]').focus();}else if(grades.some(g=>g[0]===k)){draft=k;pinned=false;}draw();});draw();
  });
  register('guest-stepper',({stage,body,on,q})=>{
    let adults=2,children=0,previous;
    const limit=6,people=[['adult','成人','13 岁及以上'],['child','儿童','2–12 岁']];
    body.innerHTML='<div class="cc-guest-ticket">'+heading('NORTH BAY FERRY / 乘船预约','北岸渡线')+
      '<div class="cc-ferry"><span>西湾</span>'+ico('arrow')+'<span>海岬</span></div><div class="cc-seat-strip" aria-hidden="true"></div></div>'+
      '<div class="cc-guest-in"><h4>乘客人数</h4>'+people.map(([id,label,desc])=>'<div class="cc-count-row"><div><b>'+label+'</b><small>'+desc+'</small></div><div class="cc-counter">'+action(id+'-minus','−','cc-count','aria-label="减少'+label+'"')+'<output aria-label="'+label+'数量"></output>'+action(id+'-plus','+','cc-count','aria-label="增加'+label+'"')+'</div></div>').join('')+'<p class="cc-count-status" role="status"></p>'+action('undo-count','撤销上次调整','cc-secondary')+'</div>';
    function draw(focusKey){
      const total=adults+children;
      q('.cc-seat-strip').innerHTML=Array.from({length:limit},(_,i)=>'<i class="'+(i<adults?'cc-adult':i<total?'cc-child':'')+'"></i>').join('');
      for(const [i,[id]] of people.entries()){
        const count=i?children:adults,minus=q('[data-cc='+id+'-minus]'),plus=q('[data-cc='+id+'-plus]');
        minus.disabled=count<=(i?0:1);plus.disabled=total>=limit;minus.nextElementSibling.textContent=String(count);
        if(focusKey===id+'-minus'&&minus.disabled)plus.focus();if(focusKey===id+'-plus'&&plus.disabled)minus.focus();
      }
      q('.cc-count-status').textContent=total+' 位乘客 · 余 '+(limit-total)+' 个名额';
      q('[data-cc=undo-count]').disabled=!previous;
    }
    click(stage,on,k=>{if(k==='undo-count'){if(!previous)return;[adults,children]=previous;previous=null;draw();q('[data-cc=adult-plus]:not(:disabled), [data-cc=adult-minus]:not(:disabled)').focus();return;}
      const [who,op]=k.split('-');if(!['adult','child'].includes(who))return;
      const grow=op==='plus',count=who==='adult'?adults:children;
      if(grow?adults+children>=limit:count<=(who==='adult'?1:0))return;
      previous=[adults,children];if(who==='adult')adults+=grow?1:-1;else children+=grow?1:-1;draw(k);
    });draw();
  });
})();
