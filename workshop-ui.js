/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.112 */
'use strict';

const WorkshopUI=(()=>{
 function wheel(items,selected,label,{named=false}={}){
  return `<div class="academy-wheel-frame workshop-wheel-frame ${named?'geometry-wheel-frame':''}">
   <div class="academy-wheel" data-workshop-wheel role="group" aria-label="${esc(label)}">
    ${items.map(({id,title,icon})=>`<button type="button" class="btn ${id===selected?'academy-wheel-current academy-wheel-near':''}"
     data-workshop-choice="${esc(id)}" aria-label="${esc(title)}" aria-pressed="${id===selected}" tabindex="${id===selected?0:-1}">
     ${icon?`<span aria-hidden="true">${esc(icon)}</span>`:''}${esc(named?title:id)}
    </button>`).join('')}
   </div></div>`;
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
