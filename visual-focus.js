/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.118 */
'use strict';
const VisualFocus = (() => {
 const selector = '[data-fg-plot], .geometry-diagram canvas, .gw-svg, .primary-book-figure svg, .study-figure svg, #g24plot, #g25plot, #g13cut, #gu19plot, #gu19foldplot, #star20sectionplot, #tr14circle, #ml30vec';
 const enhanced = new WeakSet();
 function enhance(plot) {
  const host = plot.parentElement;
  if (!host || enhanced.has(host) || plot.closest('.visual-focus-dialog')) return;
  enhanced.add(host);
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'btn soft-action visual-focus-trigger';
  const graph = plot.matches('[data-fg-plot], #tr14circle, #ml30vec');
  trigger.textContent = graph ? 'Развернуть график' : 'Развернуть чертёж';
  trigger.setAttribute('aria-haspopup', 'dialog');
  plot.after(trigger);
  trigger.addEventListener('click', () => {
   const current = [...host.children].find(child => child.matches(selector));
   if (!current || document.querySelector('dialog[open]')) return;
   const dialog = document.createElement('dialog');
   dialog.className = 'visual-focus-dialog';
   dialog.setAttribute('aria-labelledby', 'visualFocusTitle');
   dialog.innerHTML = `<header class="visual-focus-header"><h2 id="visualFocusTitle"></h2>
    <div class="row"><button class="btn" type="button" data-zoom="down" aria-label="Уменьшить изображение">−</button>
     <button class="btn" type="button" data-zoom="up" aria-label="Увеличить изображение">+</button>
     <button class="btn" type="button" data-zoom="reset" aria-label="Вернуть исходный масштаб">100%</button>
     <button class="btn primary" type="button" data-visual-close>Закрыть</button></div></header>
    <div class="visual-focus-scroll" tabindex="0" aria-label="Область изображения"><div class="visual-focus-stage"></div></div>`;
   dialog.querySelector('h2').textContent = graph ? 'График крупным планом' : 'Чертёж крупным планом';
   const stage = dialog.querySelector('.visual-focus-stage');
   const scroller = stage.parentElement;
   const marker = document.createComment('visual');
   current.before(marker);
   const nearby = host.nextElementSibling;
   const readout = host.querySelector(':scope > #graphPoint') || (nearby?.matches('.fg-selection[aria-live]') ? nearby : null);
   const readoutMarker = readout && document.createComment('visual readout');
   if (readout) {
    readout.before(readoutMarker);
    scroller.before(readout);
   }
   const table = host.querySelector(':scope > [data-graph-table]')
    || host.closest('.fg-layout')?.querySelector('details.fg-output-section:has(.fg-table)');
   const tableMarker = table && document.createComment('visual table');
   if (table) {
    table.before(tableMarker);
    dialog.append(table);
   }
   stage.append(current);
   trigger.after(dialog);
   let scale = 100;
   dialog.addEventListener('click', event => {
    if (event.target.closest('[data-visual-close]') || event.target === dialog) { dialog.close(); return; }
    const change = event.target.closest('[data-zoom]')?.dataset.zoom;
    if (!change) return;
    const center = (scroller.scrollLeft + scroller.clientWidth / 2) / Math.max(1, stage.offsetWidth);
    scale = change === 'reset' ? 100 : Math.min(250,Math.max(100,scale + (change === 'up' ? 25 : -25)));
    stage.style.setProperty('--visual-focus-scale', scale + '%');
    dialog.querySelector('[data-zoom="reset"]').textContent = scale + '%';
    scroller.scrollLeft = center * stage.offsetWidth - scroller.clientWidth / 2;
   });
   dialog.addEventListener('close', () => {
    if (marker.isConnected && stage.firstElementChild) marker.replaceWith(stage.firstElementChild);
    if (tableMarker?.isConnected) tableMarker.replaceWith(table);
    if (readoutMarker?.isConnected) readoutMarker.replaceWith(readout);
    dialog.remove();
    if (trigger.isConnected) trigger.focus({preventScroll:true});
   });
   dialog.showModal();
   dialog.querySelector('[data-visual-close]').focus();
  });
 }
 function observe(main) {
  function scan(node) {
   if (node.nodeType !== 1) return;
   if (node.matches(selector)) enhance(node);
   node.querySelectorAll(selector).forEach(enhance);
  }
  scan(main);
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(scan)))
   .observe(main,{childList:true,subtree:true});
 }
 return Object.freeze({observe});
})();
