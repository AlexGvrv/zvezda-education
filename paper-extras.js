/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.146 */
'use strict'
function typeset(node,src){
 const root=svg(node,'g',{stroke:'none',fill:'currentColor'})
 const group=(par,x=0,y=0,s=1)=>svg(par,'g',{transform:'translate('+x+' '+y+') scale('+s+')'})
 function row(g,str){
  let x=0
  function atom(i){
   if(str[i]!=='(')return [str[i]||'',i+1]
   let k=i+1,d=1
   while(k<str.length&&d){if(str[k]==='(')d++;if(str[k]===')')d--;k++}
   return d?['(',i+1]:[str.slice(i+1,k-1),k]
  }
  for(let i=0;i<str.length;){
   const c=str[i]
   let [a,j]=atom(i)
   if(str[j]==='/'&&str[j+1]){
    let [b,k]=atom(j+1)
    const top=group(g),bot=group(g),w=Math.max(row(top,a),row(bot,b))+12
    for(const n of [top,bot]){
     const r=n.getBBox()
     n.setAttribute('transform','translate('+(x+(w-r.width)/2-r.x)+' '+((n===top?-12-r.height:0)-r.y)+')')
    }
    line(g,[x,-6],[x+w,-6]).setAttribute('stroke','currentColor')
    x+=w+3;i=k
   }else if('√∛'.includes(c)&&str[i+1]){
    const [arg,end]=atom(i+1),sub=group(g,x+21)
    const w=row(sub,arg)
    caption(g,[x,0],c)
    line(g,[x+17,-20],[x+22+w,-20]).setAttribute('stroke','currentColor')
    x+=24+w;i=end
   }else if('^_'.includes(c)&&str[i+1]){
    const [arg,end]=atom(i+1)
    x+=row(group(g,x,c==='^'?-12:7,.7),arg)*.7;i=end
   }else{
    const t=caption(g,[x,0],c);t.setAttribute('font-family','serif')
    x+=Math.max(5,t.getComputedTextLength());i++
   }
  }
  return x
 }
 row(root,src)
}
let calc='',degrees=true,historyCalc=[],draftFormula='',draftGraph=''
function mathInput(value,placeholder){
 const f=document.createElement('input')
 f.dataset.mathPad='full';f.value=value;f.maxLength=280;f.placeholder=placeholder
 f.setAttribute('aria-label',placeholder);D.append(f)
 return f
}
function editFormula(x,y,o){
 menu('Формула')
 const f=mathInput(o?.expr||draftFormula,'Формула')
 const preview=svg(D,'svg',{class:'preview math',color:color})
 function update(){
  if(!o)draftFormula=f.value
  preview.replaceChildren();typeset(preview,f.value)
  const b=preview.getBBox()
  preview.setAttribute('viewBox',[b.x-8,b.y-8,b.width+16,b.height+16].join(' '))
 }
 f.oninput=update;update()
 btn(D,'Вставить',()=>{
  if(!f.value.trim()||f.value.includes('□'))return f.reportValidity()&&notice('Заполни окошки')
  D.close()
  if(o){snapshot();o.expr=f.value;commit()}else{draftFormula='';add({expr:f.value,x,y})}
 },'blue')
 f.focus()
}
function calculator(){
 menu('Калькулятор')
 MathPad.drag(D,D.firstChild)
 const f=mathInput(calc,'Выражение'),out=document.createElement('output')
 f.oninput=()=>{calc=f.value;out.textContent=''}
 D.append(out)
 function answer(){
  try{
   const value=compile(f.value,degrees)()
   out.textContent=String(value).replace('.',',')
   return out.textContent
  }catch(e){out.textContent=e.message}
 }
 const deg=btn(D,degrees?'DEG · градусы':'RAD · радианы',()=>{degrees=!degrees;deg.textContent=degrees?'DEG · градусы':'RAD · радианы';out.textContent=''})
 const run=btn(D,'=',()=>{const v=answer();if(v)historyCalc.unshift([f.value,v,degrees]);list()},'blue')
 f.onkeydown=e=>{if(e.key==='Enter')run.click()}
 btn(D,'Очистить',()=>{f.value=calc=out.textContent=''})
 btn(D,'Копировать',async()=>{try{await navigator.clipboard.writeText(out.textContent||f.value)}catch{f.select()}})
 for(const label of ['Выражение на лист','Результат на лист'])btn(D,label,()=>{
  const expr=label.startsWith('В')?f.value:answer()
  if(!expr)return
  D.close();add({expr,...center()})
 })
 btn(D,'Свернуть',()=>{D.close();floating.hidden=false})
 const log=document.createElement('div');D.append(log)
 function list(){
  log.replaceChildren()
  historyCalc.slice(0,20).forEach(([s,v,d])=>btn(log,s+' = '+v,()=>{f.value=calc=s;if(d!==degrees)deg.click();out.textContent=v}))
 }
 list();f.focus()
}
function crop(){
 mode('Выделить')
 notice('Обведи часть листа')
}
function cropBox(a,b){
 let x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),w=Math.abs(a[0]-b[0]),h=Math.abs(a[1]-b[1])
 if(w<4||h<4)return
 const layer=svg(paper,'g',{class:'crop'})
 const r=svg(layer,'rect',{fill:'#4666ee20',stroke:'#4268d3','stroke-dasharray':'6 4'})
 const corner=svg(layer,'circle',{fill:'#4268d3',r:12/unit})
 function layout(){
  for(const [k,v] of Object.entries({x,y,width:w,height:h}))r.setAttribute(k,v)
  corner.setAttribute('cx',x+w);corner.setAttribute('cy',y+h)
 }
 layout()
 layer.onpointerdown=e=>{
  e.stopPropagation()
  const p=point(e),original=[x,y]
  layer.setPointerCapture(e.pointerId)
  layer.onpointermove=ev=>{
   if(!layer.hasPointerCapture(ev.pointerId))return
   const q=point(ev)
   if(e.target===corner){w=clamp(q[0]-x,4,624-x);h=Math.max(4,q[1]-y)}
   else{x=clamp(original[0]+q[0]-p[0],0,624-w);y=Math.max(0,original[1]+q[1]-p[1])}
   layout()
  }
 }
 const bar=editBar()
 function finish(){layer.remove();mode('Перо')}
 async function png(){
  const k=Math.min(4,4096/Math.max(w,h))
  const copy=paper.cloneNode(true)
  copy.querySelectorAll('.crop,.handle,.selection,.draft').forEach(n=>n.remove())
  copy.removeAttribute('style')
  copy.setAttribute('viewBox',[x,y,w,h].join(' '))
  copy.setAttribute('width',Math.round(w*k));copy.setAttribute('height',Math.round(h*k))
  copy.querySelector('rect[fill="url(#grid)"]').setAttribute('height',y+h)
  copy.querySelector('rect[fill="url(#grid)"]').setAttribute("width",624)
  copy.querySelectorAll('[vector-effect]').forEach(n=>n.removeAttribute('vector-effect'))
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy))
  await img.decode()
  const canvas=document.createElement('canvas')
  canvas.width=img.width;canvas.height=img.height
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fcfdff';ctx.fillRect(0,0,img.width,img.height);ctx.drawImage(img,0,0)
  return new Promise(resolve=>canvas.toBlob(resolve))
 }
 for(const label of ['Сохранить изображение','Поделиться','Копировать изображение'])btn(bar,label,async()=>{
  try{
   const blob=await png()
   if(!blob)throw Error()
   const files=[new File([blob],'Звезда.png',{type:'image/png'})]
   if(label==='Поделиться'&&navigator.canShare?.({files})){await navigator.share({files});return}
   if(label==='Копировать изображение'&&window.ClipboardItem&&navigator.clipboard?.write){
    await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);notice('Скопировано');return
   }
   if(label!=='Сохранить изображение')notice('Недоступно. Скачиваем PNG')
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Звезда.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }catch(e){if(e.name!=='AbortError')notice('Нет доступа. Выбери «Сохранить изображение»')}
 })
 btn(bar,'Отменить',finish)
}
