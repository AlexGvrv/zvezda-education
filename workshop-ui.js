/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.113 */
'use strict';

const WorkshopUI=(()=>{
 function wheel(items,selected,label,{id='',choice='data-workshop-choice',titleId=''}={}){
  const showIcons=Boolean(titleId);
  const titleOf=item=>item.title??item.name;
  return `${showIcons?`<div class="workshop-family-wheel">
   <h2 id="${titleId}" data-workshop-family-title aria-live="polite" aria-atomic="true">${esc(titleOf(items.find(item=>item.id===selected)))}</h2>`:''}
   <div class="academy-wheel-frame workshop-wheel-frame${showIcons?' geometry-wheel-frame geometry-icon-wheel':''}">
   <div class="academy-wheel" ${id?`id="${id}"`:''} data-workshop-wheel role="group" aria-label="${esc(label)}">
    ${items.map(item=>`<button type="button" class="btn ${item.id===selected?'academy-wheel-current academy-wheel-near':''}"
     ${choice}="${esc(item.id)}" aria-label="${esc(titleOf(item))}" aria-pressed="${item.id===selected}" tabindex="${item.id===selected?0:-1}">
     ${showIcons?`<span aria-hidden="true">${esc(item.icon)}</span>`:esc(item.id)}
    </button>`).join('')}
   </div></div>${showIcons?'</div>':''}`;
 }
 function bind(root,onChange){
  const element=root?.querySelector('[data-workshop-wheel]');
  if(!element)return;
  const items=[...element.querySelectorAll('button')];
  const center=button=>{element.scrollLeft=button.offsetLeft+button.offsetWidth/2-element.clientWidth/2;};
  function choose(button){
   if(button.getAttribute('aria-pressed')==='true')return;
   for(const item of items){
    const selected=item===button;
    item.classList.toggle('academy-wheel-current',selected);
    item.classList.toggle('academy-wheel-near',selected);
    item.setAttribute('aria-pressed',String(selected));
    item.tabIndex=selected?0:-1;
   }
   const title=root.querySelector('[data-workshop-family-title]');
   if(title)title.textContent=button.getAttribute('aria-label');
   onChange(button.dataset.workshopChoice);
  }
  bindCenteredWheel(element,choose);
  element.addEventListener('click',event=>{
   const button=event.target.closest('button');
   if(button){center(button);choose(button);}
  });
  element.addEventListener('keydown',event=>{
   const button=event.target.closest('button');
   if(!button||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
   event.preventDefault();
   const index=items.indexOf(button),last=items.length-1;
   const next=event.key==='Home'?0:event.key==='End'?last:Math.max(0,Math.min(last,index+(event.key==='ArrowRight'?1:-1)));
   center(items[next]);choose(items[next]);items[next].focus({preventScroll:true});
  });
 }
 function rules(ids){
  const links=[...new Set(ids)].map(lookup).filter(rule=>rule&&allowedRule(rule.id));
  return links.length?`<details class="workshop-rules"><summary>Правила по теме</summary>
   <ul>${links.map(rule=>`<li>${btn('preRule',esc(rule.name),'',`data-id="${rule.id}"`)}</li>`).join('')}</ul></details>`:'';
 }
 return Object.freeze({wheel,bind,rules});
})();
