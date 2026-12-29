/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.146 */
'use strict'
let grade=0,junior=true,percent,back,forward,floating,tools,workspace,modeBook,points=[],pending=[],research=false
shapes.Круг=shapes.Окружность
Object.assign(icons,{'Точки':'M3 19L10 6 21 17M3 17a2 2 0 1 0 .1 0M10 4a2 2 0 1 0 .1 0M21 15a2 2 0 1 0 .1 0','Выделить':'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6','Формула':'M5 10h10M4 21q5 1 6-10t6-8M14 14l7 7m0-7-7 7'})
function validItems(v){
 const num=x=>Number.isFinite(x)&&Math.abs(x)<1e7
 const records=new Map(v.items.map(o=>[o.id,o]))
 return v.items.every(o=>{
  if(typeof o.c!=='string'||!num(o.x)||!num(o.y)||!/^#[0-9a-f]{6}$/i.test(o.c)||!num(o.s??1)||(o.s??1)<=0||(o.s??1)>6)return false
  if(['text','kind','expr','fn','d','point','net'].filter(k=>k in o).length!==1)return false
  if(o.angles&&(!Array.isArray(o.angles)||!o.angles.every(num)))return false
  if(o.parts&&(!Array.isArray(o.parts)||!o.parts.every(q=>{
    if(!num(q.dx??0)||!num(q.dy??0)||typeof q.text!=='string'||typeof q.type!=='string'||typeof q.id!=='string')return false
    if(!o.kind||!constructions(o,false).includes(q.type)||![q.a,q.b].every(k=>Number.isInteger(k)&&k>=0&&k<Math.max(2,verts(o).length)))return false
    const g=svg(null,'g');construct(g,o,q);return true
  })))return false
  if('kind' in o)return typeof o.kind==='string'&&Object.hasOwn(shapes,o.kind)
  if('d' in o)return typeof o.d==='string'&&/^M[MLl0-9 .-]+$/.test(o.d)
  if('fn' in o)return typeof o.fn==='string'&&num(o.mag??1)&&(o.mag??1)>0&&curve(o.fn,o.mag)
  if('net' in o)return pointModes.includes(o.net)&&Array.isArray(o.refs)&&o.refs.length>=2&&o.refs.length<=200&&o.refs.every(r=>{
   const a=records.get(r.id)
   return a&&(r.v==null?!!a.point:Number.isInteger(r.v)&&!!verts(a)[r.v])
  })
  const str=o.expr??o.text??o.point
  return typeof str==='string'&&str.length>0&&str.length<=300
 })
}
const stateOf=()=>JSON.stringify([data.items,data.marks])
function snapshot(){undo.push(stateOf());if(undo.length>40)undo.shift();redo=[]}
function historyStep(a,b){
 if(!a.length)return
 b.push(stateOf());[data.items,data.marks]=JSON.parse(a.pop());sel=-1;pending=[];commit()
}
function center(){return {x:(sc.scrollLeft+sc.clientWidth/2)/unit,y:(sc.scrollTop+sc.clientHeight/2)/unit}}
function notice(text){msg.textContent=text}
function commit(){paint();refresh();save()}
function add(o){
 snapshot();data.items.push({id:ident(),c:color,...o})
 sel=data.items.length-1;tool='Перемещение';commit()
}
function curve(str,mag=1){
 const f=compile(str,false,true)
 let path='',prev
 for(let j=-480;j<=480;j++){
  const y=f(j/(96*mag))*mag
  if(!Number.isFinite(y)||Math.abs(y)>4){prev=null;continue}
  path+=(prev==null||Math.abs(y-prev)>1?'M':'L')+(j/2)+' '+(-48*y).toFixed(2);prev=y
 }
 if(!path.includes('L'))throw Error('В этом окне график не виден')
 return path
}
function graph(o){
 menu('График функции')
 const f=mathInput(o?.fn||draftGraph,'y = 2x + 1')
 f.maxLength=60;f.oninput=()=>draftGraph=f.value
 const err=document.createElement('p');err.textContent='Аргумент x, углы в радианах.';D.append(err)
 const run=btn(D,'Построить',()=>{
  try{
   curve(f.value);D.close()
   if(o){snapshot();o.fn=f.value;o.mag=1;commit()}else add({fn:f.value,...center()})
   draftGraph=''
  }catch(e){err.textContent=e.message}
 },'blue')
 for(const v of ['x²','2x+1','1/x','abs(x)','√(x)','sin(x)','cos(x)','ln(x)'])btn(D,v,()=>f.value=v)
 f.onkeydown=e=>{if(e.key==='Enter')run.click()}
 f.focus()
}
function stroke(g,o){
 g.setAttribute('color',o.c);g.setAttribute('stroke',o.c);g.setAttribute('fill','none')
 g.setAttribute('stroke-width',2)
 if(o.fn)plot(g,o)
 else if(o.kind)drawShape(g,o)
 else if(o.expr)typeset(g,o.expr)
 else if(o.d){
  svg(g,'path',{d:o.d,stroke:'transparent','stroke-width':15})
  svg(g,'path',{d:o.d,'stroke-linecap':'round','stroke-linejoin':'round'})
 }else if(o.point){dot(g,[0,0],6);caption(g,[7,-7],o.point)}
 else caption(g,[0,0],o.text)
}
let pencil,handle
function paint(){
 if(!items||!sc.clientWidth)return
 items.replaceChildren()
 paper.querySelectorAll('.draft,.selection,.handle').forEach(n=>n.remove())
 size()
 data.items.forEach((o,j)=>{
  if(o.net)return
  const g=svg(items,'g',{'data-i':j})
  stroke(g,o)
  const shapeBox=o.kind&&corners(o).length?g.getBBox():null
  if(shapeBox&&o.showNames)drawNames(g,o)
  const b=g.getBBox()
  fit(o,b)
  g.setAttribute('transform','translate('+o.x+' '+o.y+') scale('+o.s+')')
  if(sel===j&&tool!=='Выделить'){
   const [x,y]=absolute(o,[b.x,b.y]),w=b.width*o.s,h=b.height*o.s
   svg(paper,'rect',{x:x-4,y:y-4,width:w+8,height:h+8,fill:'none',stroke:'#607ca3','stroke-dasharray':'4 4',class:'selection','pointer-events':'none'})
   if(!locked(o)){
    const pad=17/unit
    handle=svg(paper,'circle',{class:'handle',cx:clamp(x+w+5,pad,624-pad),cy:Math.max(pad,y+h+5),r:10/unit,fill:'var(--ink,#285bd4)',stroke:'white','data-resize':j})
    if(o.kind){
     const right=shapeBox?o.x+(shapeBox.x+shapeBox.width)*o.s:x+w
     const top=shapeBox?o.y+(shapeBox.y-36)*o.s:y
     const bottom=shapeBox?o.y+(shapeBox.y+shapeBox.height+36)*o.s:y+h
     const u=clamp(right,pad,624-pad),v=top>45/unit?top-24/unit:bottom+55/unit
     const a=svg(paper,'g',{class:'handle',transform:'translate('+u+' '+v+') scale('+1/unit+')','data-plus':j})
     const action=shapeBox?(o.showNames?'Скрыть буквы вершин':'Показать буквы вершин'):'Построения'
     a.setAttribute('role','button');a.setAttribute('aria-label',action);a.setAttribute('tabindex','0')
     if(shapeBox)a.setAttribute('aria-pressed',String(!!o.showNames))
     svg(a,'title',{},action)
     a.onkeydown=e=>{
      if(!['Enter',' '].includes(e.key))return
      e.preventDefault();e.stopPropagation();toggleNames(o)
      paper.querySelector('[data-plus]')?.focus({preventScroll:true})
     }
     svg(a,'circle',{r:16,fill:'var(--ink,#285bd4)'})
     svg(a,'path',{d:shapeBox&&o.showNames?'M-7 0H7':'M-7 0H7M0 -7V7',stroke:'white','stroke-width':2})
    }
   }
  }
 })
 data.items.forEach((o,j)=>{
  if(!o.net)return
  const g=svg(items,'g',{'data-i':j,stroke:o.c,fill:'none','stroke-width':2})
  items.prepend(g);connections(g,o)
 })
 const preview=svg(paper,'g',{class:'draft',stroke:color,color,fill:'none','pointer-events':'none'})
 pending.forEach((r,i)=>{
  const p=r.xy||pos(r)
  dot(preview,p,7)
  if(i)line(preview,p,pending[i-1].xy||pos(pending[i-1]),true)
 })
 back.disabled=!undo.length;forward.disabled=!redo.length
 tags()
}
function locked(o){return junior&&(o.expr||o.fn||o.net==='Соединить все'||o.kind&&!kinds.includes(o.kind))}
function editBar(){
 workspace.querySelector('.edit')?.remove()
 const bar=document.createElement('div')
 bar.className='edit';workspace.append(bar);return bar
}
function mode(n){
 sel=-1;pending=[];research=false;tool=n
 paper.querySelector('.crop')?.remove()
 paint();refresh()
}
function toggleNames(o){
 if(!o||locked(o))return
 if(!corners(o).length)return options(o)
 snapshot()
 o.showNames=!o.showNames
 commit()
}
function edit(o){
 if(locked(o))return
 if(o.text||o.point)ask(o.point?'Имя точки':'Текст',v=>{snapshot();o[o.point?'point':'text']=v;commit()},o.point||o.text)
 else if(o.kind)options(o)
 else if(o.fn)graph(o)
 else if(o.expr)editFormula(o.x,o.y,o)
}
function copyItem(o){
 snapshot()
 function clone(obj){
  const next=structuredClone(obj)
  next.id=ident();next.x+=24;next.y+=48
  for(const q of next.parts||[])q.id=ident()
  data.items.push(next);return next
 }
 const next=clone(o)
 if(o.net){
  const copies=new Map()
  for(const r of next.refs){
   if(!copies.has(r.id))copies.set(r.id,clone(byId(r.id)).id)
   r.id=copies.get(r.id)
  }
 }
 sel=data.items.indexOf(next);commit()
}
function colors(o){
 menu('Цвет')
 for(const c of ['#202f48','#285bd4','#d23948','#078666','#814dc6','#de721a']){
  const b=btn(D,'●',()=>{D.close();if(o){snapshot();o.c=c;commit()}else{color=c;mode('Перо')}})
  b.style.color=c;b.style.fontSize='28px'
 }
}
function refreshTools(){
 tools.replaceChildren();workspace.querySelector('.edit')?.remove()
 function icon(n,action){
  const b=btn(tools,n,action||(()=>mode(n)))
  if(!action)b.setAttribute('aria-pressed',String(n===tool))
 }
 for(const n of ['Прокрутка','Перо','Ластик','Текст','Перемещение'])icon(n)
 icon('Фигуры',()=>{
  menu('Фигуры')
  for(const kind of Object.keys(shapes)){
   if(junior&&!kinds.includes(kind))continue
   const b=btn(D,kind,()=>{D.close();const p=center();add({kind,x:p.x-(kind==='Оси'?0:92),y:p.y+60})},'shape')
   b.replaceChildren()
   const pic=svg(b,'svg',{viewBox:kind==='Оси'?'-160 -160 320 320':'-12 -190 240 210'})
   svg(pic,'path',{d:shapes[kind]});b.append(kind)
  }
 })
 icon('Точки',pointMenu)
 if(!junior){
  icon('График',()=>graph())
  icon('Формула')
 }
 icon('Выделить',crop)
 icon('Ещё',()=>{
  menu('Инструменты')
  btn(D,'Цвет',()=>colors())
  btn(D,'Точки',pointMenu)
  btn(D,'Выделить',()=>{D.close();crop()})
  btn(D,'Метки',marks)
  btn(D,'Резервная копия',backup)
  if(!junior){
   btn(D,'График',()=>graph());btn(D,'Формула',()=>{D.close();mode('Формула')})
   btn(D,'Калькулятор',calculator)
  }
  if(!grade)D.append('Выбери класс на главной странице.')
 })
 if(pointModes.includes(tool)){
  const bar=editBar();bar.append(tool+' · '+pending.length)
  if(pending.length>=2)btn(bar,tool==='Многоугольник'?'Замкнуть':'Завершить',finishPoints)
  btn(bar,'Отмена',()=>mode('Перемещение'));return
 }
 const o=data.items[sel]
 if(!o||locked(o))return
 const bar=editBar()
 if(!o.net){
  for(const sign of [-1,1])btn(bar,sign<0?'−':'+',()=>{snapshot();o.s*=1.2**sign;commit()})
 }
 if(!o.net&&!o.d)btn(bar,o.kind?'Построения':'Изменить',()=>edit(o))
 if(o.fn)btn(bar,research?'Завершить':'Исследовать',()=>{research=!research;refresh()})
 btn(bar,'Цвет',()=>colors(o))
 btn(bar,'Копия',()=>copyItem(o))
 btn(bar,'Удалить',()=>{snapshot();data.items=data.items.filter(x=>x!==o&&!x.refs?.some(r=>r.id===o.id));sel=-1;commit()})
}
function pointMenu(){
 menu('Точки')
 for(const n of pointModes)if(!junior||n!=='Соединить все')btn(D,n,()=>{D.close();mode(n)})
}
function place(p){
 let match
 for(const o of data.items){
  if(locked(o))continue
  const vs=o.point?[[0,0]]:verts(o)
  vs.forEach((v,i)=>{if(dist(absolute(o,v),p)<16/unit)match=o.point?{id:o.id}:{id:o.id,v:i}})
 }
 if(tool==='Многоугольник'&&pending.length>2&&dist(p,pending[0].xy||pos(pending[0]))<16/unit)return finishPoints()
 const q=match||{xy:p}
 if(pending.some(r=>dist(r.xy||pos(r),q.xy||pos(q))<1))return notice('Точка уже выбрана')
 if(pending.length>=200)return notice('Заверши построение')
 pending.push(q)
 if(tool==='Точка'||pending.length===2&&['Луч','Прямая','Отрезок'].includes(tool))finishPoints()
 else{paint();refresh()}
}
function finishPoints(){
 if(tool==='Многоугольник'&&pending.length<3)return notice('Нужны три вершины')
 snapshot()
 const refs=pending.map(r=>{
  if(!r.xy)return r
  let i=0
  while(data.items.some(o=>o.point===letters(i)))i++
  const id=ident();data.items.push({id,point:letters(i),x:r.xy[0],y:r.xy[1],c:color});return {id}
 })
 if(refs.length>1)data.items.push({id:ident(),net:tool,refs,x:0,y:0,c:color})
 pending=[];commit()
}
function tags(){
 workspace.querySelectorAll('.pin').forEach(e=>e.remove())
 let last=-100
 for(const m of [...data.marks].sort((a,b)=>a.y-b.y)){
  const y=m.y*unit-sc.scrollTop
  if(y<-24||y>sc.clientHeight-20)continue
  last=Math.max(last+30,y)
  if(last>sc.clientHeight-26)break
  const b=btn(workspace,'Метки',()=>{marks();D.querySelector('input').value=m.n;D.querySelector('input').oninput()},'pin')
  b.textContent=m.n;b.title=m.n;b.style.top=(sc.offsetTop+last)+'px'
 }
}
function point(e){
 const b=paper.getBoundingClientRect()
 return [clamp((e.clientX-b.left)/unit,0,624),Math.max(0,(e.clientY-b.top)/unit)]
}
function gestures(){
 const held=new Map()
 let drag=null,last={},pinch
 function measure(){
  const [a,b]=held.values()
  return {d:Math.max(1,dist(a,b)),p:mid(a,b)}
 }
 function rollback(){
  if(drag?.saved){[data.items,data.marks]=JSON.parse(undo.pop());drag.saved=false;paint()}
 }
 function end(e){
  if(!held.has(e.pointerId))return
  held.delete(e.pointerId)
  if(e.type==='pointercancel'||e.type==='lostpointercapture'){rollback();drag=null;pinch=null;return}
  if(pinch){pinch=null;drag=null;commit();return}
  if(!drag)return
  const {p,moved,index,saved}=drag;drag=null
  if(tool==='Выделить'){paper.querySelector('.draft-box')?.remove();cropBox(p,point(e));return}
  if(saved)return commit()
  if(moved)return
  if(pointModes.includes(tool))return place(p)
  if(tool==='Формула')return editFormula(...p)
  if(!['Текст','Перемещение'].includes(tool))return
  if(index>=0){
   if(last.i===index&&performance.now()-last.time<380)edit(data.items[index])
   last={i:index,time:performance.now()}
  }else if(sel>=0)mode(tool)
  else if(tool==='Текст')ask('Текст',text=>add({text,x:p[0],y:p[1]}))
 }
 paper.onpointerdown=e=>{
  if(e.button!==0||held.size>=2||paper.querySelector('.crop'))return
  if(e.target.closest('[data-plus]'))return toggleNames(data.items[sel])
  const p=point(e)
  held.set(e.pointerId,[e.clientX,e.clientY]);paper.setPointerCapture(e.pointerId)
  if(held.size===2){
   rollback()
   const o=data.items[sel],m=measure()
   const index=drag?.index
   const frame=drag?.resize
   const inside=o&&!o.net&&!locked(o)&&index===sel
   pinch={...m,inside,frame,index}
   if(inside){snapshot();pinch.o=o;pinch.original={...o}}
   drag=null;return
  }
  const index=Number(e.target.closest('[data-i]')?.dataset.i??e.target.dataset.resize??-1)
  const o=data.items[index]
  drag={p,index,resize:e.target.hasAttribute('data-resize'),label:e.target.dataset.label,last:[e.clientX,e.clientY]}
  if(tool==='Перо'){
   snapshot();drag.saved=true
   pencil={id:ident(),c:color,d:'M0 0l.1 .1',x:p[0],y:p[1]}
   data.items.push(pencil);paint()
  }else if(tool==='Ластик'&&o&&!locked(o)){
   snapshot();drag.saved=true;data.items=data.items.filter(a=>a!==o&&!a.refs?.some(r=>r.id===o.id));paint()
  }else if(['Текст','Перемещение'].includes(tool)&&o){
   if(sel!==index)research=false
   sel=index;drag.original={...o}
   const part=o.parts?.find(q=>q.id===drag.label)
   if(part)drag.offset=[part.dx??4,part.dy??-7]
   paint();refresh()
  }
 }
 paper.onpointermove=e=>{
  if(!held.has(e.pointerId))return
  const a=[e.clientX,e.clientY],old=held.get(e.pointerId)
  held.set(e.pointerId,a)
  if(pinch&&held.size===2){
   const m=measure(),factor=m.d/pinch.d,b=sc.getBoundingClientRect()
   if(pinch.inside){
    const {o,original:r}=pinch
    if(research&&o.fn&&!pinch.frame)graphZoom(o,(r.mag||1)*factor)
    else{
     const f=clamp(r.s*factor,.1,6)/r.s
     const x=(pinch.p[0]-b.left+sc.scrollLeft)/unit,y=(pinch.p[1]-b.top+sc.scrollTop)/unit
     o.s=r.s*f;o.x=x+(r.x-x)*f;o.y=y+(r.y-y)*f;paint()
    }
   }else{
    zoom(data.zoom*factor,pinch.p[0]-b.left,pinch.p[1]-b.top)
    sc.scrollBy(pinch.p[0]-m.p[0],pinch.p[1]-m.p[1]);pinch=m
   }
   return
  }
  if(!drag)return
  const {index,p,original:r}=drag,q=point(e),dx=q[0]-p[0],dy=q[1]-p[1]
  if(dist(a,drag.last)>4)drag.moved=true
  if(tool==='Прокрутка'){sc.scrollBy(old[0]-a[0],old[1]-a[1]);return}
  if(tool==='Перо'){
   pencil.d+='L'+dx.toFixed(2)+' '+dy.toFixed(2)
   for(const node of items.lastChild.children)node.setAttribute('d',pencil.d)
   return
  }
  if(!drag.moved)return
  if(tool==='Выделить'){
   paper.querySelector('.draft-box')?.remove()
   svg(paper,'rect',{class:'draft-box',x:Math.min(p[0],q[0]),y:Math.min(p[1],q[1]),width:Math.abs(dx),height:Math.abs(dy),fill:'#4268d329',stroke:'#4268d3'})
   return
  }
  const o=data.items[index]
  if(!r||!o||locked(o)||o.net)return
  if(!drag.saved){snapshot();drag.saved=true}
  if(drag.offset){
   const part=o.parts.find(x=>x.id===drag.label)
   part.dx=drag.offset[0]+dx/o.s;part.dy=drag.offset[1]+dy/o.s
  }else if(drag.resize)o.s=Math.max(.1,r.s+(dx+dy)/180)
  else{o.x=r.x+dx;o.y=r.y+dy}
  paint()
 }
 function graphZoom(o,m){
  m=clamp(m,.25,8)
  try{curve(o.fn,m);o.mag=m;paint()}catch{notice('График вне окна')}
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])paper.addEventListener(name,end)
 sc.addEventListener('wheel',e=>{
  if(!research||!data.items[sel]?.fn)return
  e.preventDefault();e.stopImmediatePropagation()
  const o=data.items[sel];snapshot();graphZoom(o,(o.mag||1)*Math.exp(-e.deltaY*.002));save()
 },{passive:false,capture:true})
}
function setup(el){
 workspace=el;tools=el.firstChild;refresh=refreshTools
 const nav=el.previousSibling
 back=btn(head,'Отмена',()=>historyStep(undo,redo))
 back.setAttribute('aria-label','Отменить')
 forward=btn(head,'Повтор',()=>historyStep(redo,undo))
 forward.setAttribute('aria-label','Повторить')
 btn(head,'−',()=>zoom(data.zoom/1.2)).setAttribute('aria-label','Уменьшить масштаб')
 percent=btn(head,'100%',()=>zoom(1));percent.setAttribute('aria-label','Вернуть масштаб 100%')
 btn(head,'+',()=>zoom(data.zoom*1.2)).setAttribute('aria-label','Увеличить масштаб')
 const mark=btn(nav,'Добавить метку',()=>{
  snapshot()
  let j=1;while(data.marks.some(m=>m.n==='Метка '+j))j++
  data.marks.push({n:'Метка '+j,y:sc.scrollTop/unit,left:sc.scrollLeft/unit,z:data.zoom})
  commit()
 },'push plus')
 mark.insertAdjacentHTML('beforeend','<span class="quick">Метка</span>')
 btn(nav,'Метки',marks,'mark-list')
 btn(nav,'Резервная копия',backup,'backup')
 floating=btn(el,'Калькулятор',()=>{floating.hidden=true;calculator()},'float-calc')
 floating.hidden=true
 data.zoom??=1;data.y??=0;data.left??=0
 function adapt(){
  const g=parent.paperGrade?.()||0
  if(grade===g&&tools.children.length)return
  grade=g;junior=SheetMath.junior(g)
  if(D.open)D.close()
  MathPad.close();floating.hidden=true
  document.body.classList.toggle('junior',junior)
  mode('Перо')
 }
 adapt()
 parent.addEventListener('paper-grade',adapt)
 window.addEventListener('focus',adapt)
 gestures()
 render()
 sc.onscroll=()=>{
  if(!sc.clientWidth)return
  data.y=sc.scrollTop/unit;data.left=sc.scrollLeft/unit;size();tags();later()
  for(const g of items.children){
   const o=data.items[g.dataset.i]
   if(['Луч','Прямая'].includes(o?.net)){g.replaceChildren();connections(g,o)}
  }
 }
 new ResizeObserver(()=>{if(sc.clientWidth)paint()}).observe(sc)
}
launchBook()
