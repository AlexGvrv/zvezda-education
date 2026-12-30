/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.150 */
(() => {
  'use strict';
  const root = document.documentElement;
  if (self !== top) {
    if (window.frameElement?.id === 'duo-app') root.classList.add('duo-child');
    return;
  }
  const header = document.querySelector('.top');
  const phone =  /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 600);
  function installPhonePaper() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pill phone-paper';
    button.title = 'Черновик';
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-haspopup','dialog');
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M9 15l1-4 9-9 3 3-9 9-4 1Zm8-11 3 3"/></svg>';
    header.querySelector('.header-search').before(button);
    const sheet = document.createElement('dialog');
    sheet.id = 'phone-paper';
    sheet.setAttribute('aria-label','Черновик');
    sheet.innerHTML = '<button type="button" aria-label="Вернуться к разделу" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>';
    document.body.append(sheet);
    const frame = document.createElement('iframe');
    frame.id = 'phone-notebook';
    frame.title = 'Черновик';
    const viewport = window.visualViewport;
    function fit() {
      if (!sheet.open) return;
      if (viewport) {
        if(viewport.height>0) sheet.style.height = Math.round(viewport.height)+'px';
        sheet.style.top = viewport.offsetTop+'px';
      }
      const ink = getComputedStyle(header).getPropertyValue('--header-hue').trim() || 258;
      const color = 'hsl('+ink+' 65% 34%)';
      sheet.style.setProperty('--ink',color);
      frame.contentDocument?.documentElement.style.setProperty('--ink',color);
    }
    function close() {
      frame.contentWindow?.save?.();
      sheet.close();
      root.classList.remove('paper-open');
      button.focus({preventScroll:true});
    }
    frame.onload = fit;
    sheet.firstElementChild.onclick = close;
    sheet.oncancel = e=>{
      e.preventDefault();
      const editor=frame.contentDocument?.querySelector('dialog[open]');
      if(editor) return;
      close();
    };
    button.onclick = () => {
      if (!frame.isConnected) {
        frame.src='duo.html';
        sheet.append(frame);
      }
      sheet.showModal();
      root.classList.add('paper-open');
      fit();
    };
    viewport?.addEventListener('resize',fit);
    viewport?.addEventListener('scroll',fit);
    window.addEventListener('resize',fit);
  }
  if (phone) {
    installPhonePaper();
    return;
  }
  const launch = document.createElement('button');
  launch.className = 'pill duo-launch';
  launch.textContent = 'DUO';
  launch.setAttribute('aria-expanded', 'false');
  header.querySelector('.header-search').before(launch);
  const dock = document.createElement('section');
  dock.id = 'duo';
  dock.hidden = true;
  dock.setAttribute('aria-label','DUO');
  dock.innerHTML = `
    <div class="duo-controls">
      <button id="duo-switch" aria-label="Переключить панель"></button>
      <select aria-label="Правый раздел" id="duo-select">
        <option value="">Раздел справа</option>
        <option value="home">Главное</option><option value="academy">Учёба</option>
        <option value="gradeRules">Поиск правил</option><option value="examHub">Экзамены</option>
        <option value="masterHub">Мастерская</option><option value="games">Игры</option>
        <option value="progress">Прогресс</option><option value="mentorGlobal">Звёздочка</option>
        <option value="settings">Настройки</option>
      </select>
      <button id="duo-draft" aria-label="Черновик" title="Черновик">
        <svg viewBox="0 0 24 24"><path d="M5 3h15v18H5zM3 7h4M3 12h4M3 17h4M11 8h5m-5 4h5"/></svg><span>Черновик</span>
      </button>
      <button id="duo-half" aria-label="Поровну" title="Поровну"><svg viewBox="0 0 24 24"><path d="M3 4h18v16H3zM12 4v16"/></svg></button>
      <button id="duo-close" aria-label="Закрыть DUO" title="Закрыть DUO"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M6 18L18 6"/></svg></button>
    </div>
    <div id="duo-seam" role="separator" aria-label="Размер панелей" aria-orientation="vertical" tabindex="0"></div>
    <div id="duo-pane"></div>`;
  document.body.append(dock);
  const by = id => dock.querySelector('#duo-' + id);
  const seam = by('seam'), pane = by('pane'), select = by('select');
  const key = 'zvezda-duo:' + location.pathname.replace(/index\.html$/, '');
  let ratio = .5, draft = true, right = false, opened = false, pending = '';
  try { ratio = Number(localStorage.getItem(key)) || .5; } catch {}
  function layout() {
    launch.hidden = phone;
    if (launch.hidden && opened) return toggle(false);
    if (!opened) return;
    const width = document.documentElement.clientWidth;
    const single = width < 738;
    const left = single ? width : Math.max(360, Math.min(width-378, Math.round((width-18)*ratio)));
    root.style.setProperty('--duo-left',left+'px');
    root.style.setProperty('--duo-head',header.offsetHeight+'px');
    root.classList.toggle('duo-single', single);
    root.classList.toggle('duo-right',single && right);
    by('switch').textContent = right ? 'Слева' : 'Справа';
    for (const el of document.querySelectorAll('.shell,#mobile')) el.inert = single && right;
    pane.inert = single && !right;
    seam.setAttribute('aria-valuenow',Math.round(left*100/(width-18)));
    const note = by('paper');
    if (note?.contentDocument) {
      const doc = note.contentDocument.documentElement;
      doc.style.setProperty('--ink','hsl('+ (getComputedStyle(document.body).getPropertyValue('--section-hue').trim() || 258)+' 65% 35%)');
      const vv = window.visualViewport;
      if (vv) doc.style.setProperty('--usable',Math.max(120, vv.height+vv.offsetTop-pane.getBoundingClientRect().top)+'px');
    }
  }
  function frame(id,title,src) {
    let f = by(id);
    if (!f) {
      f = document.createElement('iframe');
      f.id = 'duo-'+id;
      f.title = title;
      f.src = src;
      f.onload = layout;
      pane.append(f);
    }
    return f;
  }
  function route() {
    const api = by('app')?.contentWindow?.duoNavigate;
    if (api && pending) { const choice = pending; pending = ''; api(choice); }
  }
  window.addEventListener('duo-ready',route);
  function show(useDraft) {
    draft = useDraft;
    right = true;
    frame(draft?'paper':'app',draft?'Черновик':'Второй раздел',
      draft?'duo.html':location.pathname+'?duo=1');
    for (const f of pane.children) f.hidden = (f.id==='duo-paper') !== draft;
    by('draft').setAttribute('aria-pressed',String(draft));
    by('draft').title = draft ? 'Вернуться к разделу' : 'Черновик';
    layout();
    route();
  }
  let originScroll;
  function reading(){ if(opened) originScroll=null; }
  for(const event of ["wheel","touchmove","keydown"]) window.addEventListener(event,reading,{passive:true});
  function toggle(on) {
    if (on) originScroll = {node:document.querySelector("#main")?.firstElementChild, y:scrollY};
    opened = on;
    root.classList.toggle('duo-open',on);
    dock.hidden = !on;
    launch.setAttribute('aria-expanded',String(on));
    if (on) show(draft);
    else {
      by('paper')?.contentWindow?.save?.();
      root.classList.remove('duo-single','duo-right');
      for (const el of document.querySelectorAll('.shell,#mobile')) el.inert=false;
      launch.focus({preventScroll:true});
      if (originScroll?.node?.isConnected) window.scrollTo({top:originScroll.y,behavior:"instant"});
    }
    window.dispatchEvent(new Event('resize'));
  }
  function setRatio(value) {
    const w=document.documentElement.clientWidth-18;
    ratio=Math.max(360/w,Math.min(1-360/w,value));
    layout();
    try { localStorage.setItem(key,String(ratio)); } catch {}
  }
  function slide(e) { setRatio((e.clientX-9)/(document.documentElement.clientWidth-18)); }
  seam.onpointerdown=e=>{seam.setPointerCapture(e.pointerId);slide(e)};
  seam.onpointermove=e=>{if(seam.hasPointerCapture(e.pointerId))slide(e)};
  seam.onkeydown=e=>{
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    setRatio(e.key==='Home'?0:e.key==='End'?1:(seam.offsetLeft+(e.key==='ArrowRight'?18:-18))/(document.documentElement.clientWidth-18));
  };
  by('half').onclick=seam.ondblclick=()=>setRatio(.5);
  by('switch').onclick=()=>{right=!right;layout()};
  by('draft').onclick=()=>show(!draft);
  select.onchange=()=>{if(select.value){pending=select.value;select.value='';show(false)}};
  by('close').onclick=()=>toggle(false);
  launch.onclick=()=>toggle(!opened);
  window.addEventListener('resize',layout);
  window.visualViewport?.addEventListener('resize',layout);
  new ResizeObserver(layout).observe(header);
  new MutationObserver(layout).observe(document.body,{attributes:true});
  layout();
})();
