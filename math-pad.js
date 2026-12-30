/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.151 */
'use strict';
const MathPad=(()=>{
 const fields='[data-math-pad],#graphFormula,#geometryGiven,#geometryRelations,#gwAnswer,[data-geometry-field],#workshopStepAnswer input,#geometryWorkshop input[type=text],textarea[name=coordinates],#graphWorkshop input[type=number],#geometryWorkshop input[inputmode=decimal],#graphWorkshop input[inputmode=decimal]'
 let field,host,box,keys,copy=''
 function setup(e){
  if(e.type==='number'){e.dataset.number='true';e.type='text'}
  e.inputMode='none'
  if(e.dataset.mathPad==null){
   const label=e.closest('label')?.textContent+e.placeholder||''
   e.dataset.mathPad=e.dataset.number?'signed':e.matches('textarea,#gwAnswer,.answer')?'full':/°|угол|градус|α|β|γ/i.test(label)?'angle':/координат|коэффициент/i.test(label)?'signed':'length'
  }
 }
 function scan(root){
  if(root.nodeType!==1)return
  if(root.matches(fields))setup(root)
  root.querySelectorAll(fields).forEach(setup)
 }
 function drag(el,handle){
  handle.style.touchAction='none'
  handle.onpointerdown=e=>{
   if(e.target.closest('button'))return
   let r=el.getBoundingClientRect()
   const dx=e.clientX-r.left,dy=e.clientY-r.top
   handle.setPointerCapture(e.pointerId)
   handle.onpointermove=ev=>{
    if(!handle.hasPointerCapture(ev.pointerId)||innerWidth<530)return
    Object.assign(el.style,{margin:'0',bottom:'auto',right:'auto',left:Math.max(0,Math.min(innerWidth-r.width,ev.clientX-dx))+'px',top:Math.max(0,Math.min(innerHeight-r.height,ev.clientY-dy))+'px'})
   }
   handle.onlostpointercapture=()=>handle.onpointermove=null
  }
 }
 function close(){
  if(!box)return
  box.remove()
  host?.classList.remove('pad-up')
  document.documentElement.style.removeProperty('--pad-h')
  field=host=box=keys=null
 }
 function fit(){
  if(!box)return
  if(!field.isConnected||host?.open===false)return close()
  document.documentElement.style.setProperty('--pad-h',box.offsetHeight+'px')
  if(host){host.classList.add('pad-up');host.style.left=host.style.top=host.style.margin=''}
  // Keep the frame still. Scrolling after focus can displace the iOS caret.
  if(host?.classList.contains('editor')){
   const r=field.getBoundingClientRect(),h=host.getBoundingClientRect()
   if(r.bottom>h.bottom)host.scrollTop+=r.bottom-h.bottom+4
   else if(r.top<h.top)host.scrollTop+=r.top-h.top-4
  }else field.scrollIntoView({block:'center',behavior:'instant'})
 }
 function key(parent,text,action){
  let b=document.createElement('button')
  b.type='button';b.textContent=text;b.onmousedown=e=>e.preventDefault()
  if(text==='a/b'){
   b.setAttribute('aria-label','Обыкновенная дробь');b.title='Обыкновенная дробь'
   const top=document.createElement('span'),bottom=document.createElement('span')
   top.textContent='a';bottom.textContent='b';b.replaceChildren(top,bottom);b.className='fraction-key'
  }
  b.onclick=e=>{e.preventDefault();action()};parent.append(b)
 }
 async function enter(k){
  if(!field)return
  field.focus({preventScroll:true})
  let f=field,a=f.selectionStart,b=f.selectionEnd,s=f.value
  if(k==='Копия'){
   copy=s.slice(a,b)||s
   try{await navigator.clipboard.writeText(copy)}catch{}
   return
  }
  if(k==='Вставить'){try{k=await navigator.clipboard.readText()}catch{k=copy}if(!k||field!==f)return}
  if(k==='←'||k==='→'){let i=Math.max(0,k==='←'?a-1:b+1);f.setSelectionRange(i,i);return}
  if(k==='↹'){
   const i=s.indexOf('□',b),j=i<0?s.indexOf('□'):i
   f.setSelectionRange(j<0?s.length:j,j<0?s.length:j+1);return
  }
  if(k==='⌫'){if(a===b)a=Math.max(0,a-1);k=''}
  if(k==='Стереть'){a=0;b=s.length;k=''}
  const templates={'a/b':'(□)/(□)','xⁿ':'^(□)','xₙ':'_(□)','ⁿ√':'root(□;□)','|x|':'|□|'}
  k=Object.hasOwn(templates,k)?templates[k]:/^(sin|cos|tg|ctg|log|ln|√|∛)$/.test(k)?k+'(□)':k
  if(f.dataset.number)k=k.replace(',','.').replace('−','-')
  if(f.maxLength>0&&s.length-b+a+k.length>f.maxLength)return
  f.setRangeText(k,a,b,'end')
  if(k.includes('□')){const i=a+k.indexOf('□');f.setSelectionRange(i,i+1)}
  f.dispatchEvent(new Event('input',{bubbles:true}))
 }
 function open(f){
  if(field===f&&box){keys.hidden=false;fit();return}
  close();setup(f);field=f;host=f.closest('dialog')
  box=document.createElement('div');box.className='math-pad';box.setAttribute('role','group');box.setAttribute('aria-label','Математическая клавиатура')
  const h=document.createElement('div');h.textContent='⠿';box.append(h);drag(box,h)
  for(const k of ['←','→','↹','⌫'])key(h,k,()=>enter(k))
  key(h,'−',()=>{keys.hidden=!keys.hidden;fit()})
  key(h,'×',close)
  keys=document.createElement('div');box.append(keys)
  const type=f.dataset.mathPad
  const digits=document.createElement('div')
  digits.className='math-digits';keys.append(digits)
  for(const k of '789456123,0.')key(digits,k,()=>enter(k))
  let layout=''
  if(type==='angle')layout+=' °'
  if(['signed','full'].includes(type))layout+=' − + ; ( ) × ÷'
  if(type==='full')layout+=' a/b = x y z a b c ² ³ xⁿ xₙ √ ∛ ⁿ√ π e < > ≤ ≥ ≠ ≈ sin cos tg ctg log ln % ° ± |x| ! [ ]'
  if(f.id.startsWith('geometry')&&type==='full')layout+=' A B C D E F O H M N P ∠ ∥ ⊥ ∈'
  for(const k of layout.split(' ').filter(Boolean))key(keys,k,()=>enter(k))
  for(const k of ['Копия','Вставить','Стереть'])key(keys,k,()=>enter(k))
  // A non-modal editor can clip fixed descendants in WebKit. Modal
  // dialogs still need the pad in their own top layer.
  const container=host?.classList.contains('editor')?document.body:host||document.body
  container.append(box);fit()
 }
 document.addEventListener('pointerdown',e=>{
  if(e.target.matches(fields))setup(e.target)
  else if(!box?.contains(e.target)&&!host?.contains(e.target)&&!e.target.closest('#settings .swatch'))close()
 },true)
 document.addEventListener('focusin',e=>{if(e.target.matches(fields))open(e.target)})
 document.addEventListener('click',e=>{if(e.target.matches(fields))open(e.target)})
 document.addEventListener('keydown',e=>{if(box&&e.key==='Escape'){e.preventDefault();close()}},true)
 document.addEventListener('close',e=>{if(e.target===host&&!host.open)close()},true)
 new MutationObserver(list=>{
  if(field&&!field.isConnected)close()
  for(const m of list)for(const n of m.addedNodes)scan(n)
 }).observe(document.documentElement,{childList:true,subtree:true})
 addEventListener('resize',()=>{if(box){box.style.top=box.style.left=box.style.margin=box.style.bottom=box.style.right='';fit()}})
 return {close,drag,open}
})()
