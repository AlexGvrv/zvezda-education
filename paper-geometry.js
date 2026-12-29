/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.148 */
'use strict'
const {mid,dist,mix,approach,fit,compile,clamp}=SheetMath
const ident=()=>crypto.randomUUID()
const byId=id=>data.items.find(o=>o.id===id)
const kinds=['Треугольник','Прямоугольник','Квадрат','Круг','Окружность','Отрезок']
const pointModes=['Точка','Отрезок','Прямая','Луч','Ломаная','Многоугольник','Соединить все']
function svg(parent,tag,attrs={},text){
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v)
 if(text!=null)n.textContent=text
 parent?.append(n)
 return n
}
function line(g,a,b,dash=false){
 return svg(g,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],'stroke-dasharray':dash?'4 5':'none'})
}
function dot(g,p,r=4){return svg(g,'circle',{cx:p[0],cy:p[1],r,fill:'currentColor'})}
function caption(g,p,t){return svg(g,'text',{x:p[0],y:p[1],fill:'currentColor',stroke:'none','font-size':21},t)}
const vertices={
 'Треугольник':[[0,0],[90,-130],[180,0]],'Прямоугольный':[[0,0],[0,-130],[180,0]],
 'Равносторонний':[[0,0],[168,0],[84,-145.492]],'Равнобедренный':[[0,0],[180,0],[90,-120]],
 'Трапеция':[[0,0],[48,-116],[154,-116],[205,0]],'Прямоугольник':[[0,0],[190,0],[190,-120],[0,-120]],
 'Квадрат':[[0,0],[140,0],[140,-140],[0,-140]],'Ромб':[[0,-72],[108,-144],[216,-72],[108,0]],
 'Параллелограмм':[[0,0],[168,0],[216,-120],[48,-120]],'Равнобокая трапеция':[[0,0],[216,0],[168,-120],[48,-120]],
 'Прямоугольная трапеция':[[0,0],[216,0],[168,-120],[0,-120]],'Отрезок':[[0,0],[180,0]]
}
const regular={}
for(const [n,k] of [[5,'Пятиугольник'],[6,'Шестиугольник'],[8,'Восьмиугольник']]){
 regular[k]=Array.from({length:n},(_,i)=>[90+90*Math.sin(i*2*Math.PI/n),-90-90*Math.cos(i*2*Math.PI/n)])
 shapes[k]='M'+regular[k].join('L')+'Z'
}
const round=o=>['Круг','Окружность'].includes(o.kind)
const polar=(t,r=75)=>[75+r*Math.cos(t),-75+r*Math.sin(t)]
const verts=o=>regular[o.kind]|| (round(o)?(o.angles||[0,90,180,270]).map(a=>polar(a*Math.PI/180)):vertices[o.kind]||[])
const absolute=(o,p)=>[o.x+p[0]*(o.s||1),o.y+p[1]*(o.s||1)]
const pos=ref=>{const o=byId(ref.id);return o&&absolute(o,ref.v==null?[0,0]:verts(o)[ref.v]||[0,0])}
const letters=i=>String.fromCharCode(65+i%26)+(i>=26?Math.floor(i/26):'')
function constructions(o,basic=junior){
 const n=verts(o).length
 const list=['Название']
 if(n)list.push('Имя вершины')
 if(!round(o)&&n>=2)list.push('Подпись стороны','Подпись длины')
 if(basic)return list
 if(round(o))return list.concat('Центр','Точка на окружности','Радиус','Диаметр','Хорда','Касательная','Дуга','Сектор')
 if(n>4)return list.concat('Высота')
 if(n>=3)list.push('Подпись угла','Величина угла','Высота','Средняя линия','Равные стороны','Прямой угол','Равные углы')
 if(n===3)list.push('Медиана','Биссектриса')
 if(n===4)list.push('Диагональ','Параллельные стороны')
 return list
}
function construct(g,o,q){
 const v=verts(o),n=v.length,{type:t,a=0,b=1}=q
 const p=v[a],r=v[b],next=i=>v[(i+1)%n],side=i=>mid(v[i],next(i))
 const c=[75,-75],unitVec=(a,b,h)=>mix(a,b,h/dist(a,b))
 const invalid=msg=>{throw Error(msg)}
 const label=(a,text)=>{const node=caption(g,[a[0]+(q.dx??4),a[1]+(q.dy??-7)],text);node.dataset.label=q.id}
 if(t==='Название')return label([0,35],q.text)
 if(t==='Имя вершины')return label(p,q.text)
 if(t.startsWith('Подпись')||t==='Величина угла')return label(t.includes('угла')?p:side(a),q.text)
 if(t==='Центр'){dot(g,c);return label(c,'O')}
 if(t==='Радиус'||t==='Диаметр')return line(g,t==='Радиус'?c:mix(p,c,2),p)
 if(t==='Касательная'){const w=[p[1]-c[1],c[0]-p[0]];return line(g,p.map((x,i)=>x-w[i]),p.map((x,i)=>x+w[i]))}
 if(t==='Медиана'||t==='Биссектриса'||t==='Высота'){
  const i=n===3?(a+1)%3:b,A=v[i],B=next(i)
  if([A,B].includes(p))invalid('Вершина лежит на основании')
  const h=approach(t,p,A,B)
  if(dist(h,A)>dist(A,B)||dist(h,B)>dist(A,B))line(g,dist(h,A)<dist(h,B)?A:B,h,true)
  if(t==='Высота'){
   const base=dist(h,A)>dist(h,B)?A:B
   const size=Math.min(13,dist(h,p)/4,dist(h,base)/3)
   const x=unitVec(h,base,size),y=unitVec(h,p,size)
   const corner=x.map((u,j)=>u+y[j]-h[j])
   svg(g,'path',{d:'M'+x+'L'+corner+'L'+y,'data-right-angle':a,fill:'none'})
   const at=unitVec(mid(p,h),mid(p,h).map((u,j)=>u+base[j]-h[j]),16)
   svg(g,'text',{x:at[0],y:at[1],fill:'currentColor',stroke:'none','text-anchor':'middle',
    'dominant-baseline':'central','font-size':21,'font-style':'italic','data-height':a},'h')
  }
  return line(g,p,h)
 }
 if(t==='Прямой угол'||t==='Равные углы'){
  const mark=i=>{
   const P=v[i],x=unitVec(P,next(i),16),y=unitVec(P,v[(i+n-1)%n],16)
   const z=x.map((u,j)=>u+y[j]-P[j])
   if(t==='Прямой угол'){
    if(Math.abs(dist(x,y)-Math.sqrt(512))>.01)invalid('Здесь угол не прямой')
    line(g,x,z);line(g,z,y)
   }else svg(g,'path',{d:'M'+x+'Q'+z+' '+y})
   return dist(x,y)
  }
  if(t==='Прямой угол')return mark(a)
  if(a===b||Math.abs(mark(a)-mark(b))>.02)invalid('Выбери два равных угла')
  return
 }
 if(!p||!r||dist(p,r)<.001)invalid('Выбери разные опоры')
 if(t==='Хорда')return line(g,p,r)
 if(t==='Сектор'||t==='Дуга'){
  const sweep=Number((p[0]-75)*(r[1]+75)-(p[1]+75)*(r[0]-75)>=0)
  svg(g,'path',{d:'M'+p+'A75 75 0 '+(+q.long)+' '+(q.long?1-sweep:sweep)+' '+r+(t==='Сектор'?'L75 -75Z':''),fill:t==='Сектор'?'currentColor':'none','fill-opacity':.14,'stroke-width':4})
 }else if(t==='Диагональ')line(g,p,v[(a+2)%4])
 else if(t==='Средняя линия'){
  if(n===4&&Math.abs(a-b)!==2)invalid('Выбери противоположные стороны')
  line(g,side(a),side(b))
 }else{
  const P=next(a),R=next(b)
  if(t==='Равные стороны'&&Math.abs(dist(p,P)-dist(r,R))>.005)invalid('Длины сторон различаются')
  if(t==='Параллельные стороны'&&Math.abs((P[0]-p[0])*(R[1]-r[1])-(P[1]-p[1])*(R[0]-r[0]))>.01)invalid('Стороны не параллельны')
  for(const i of [a,b]){
   const m=side(i),[u,w]=unitVec(m,next(i),7).map((x,j)=>x-m[j])
   for(const k of t==='Равные стороны'?[0]:[-.5,.5])line(g,[m[0]-w+k*u,m[1]+u+k*w],[m[0]+w+k*u,m[1]-u+k*w])
  }
 }
}
// Named corners of projections. Keep these out of the planar construction menu.
const projected={
 'Угол':[[144,0,1,0],[0,0,-1,1],[90,-120,1,-1]],
 'Прямой угол':[[0,-120,0,-1],[0,0,-1,1],[144,0,1,0]],
 'Куб':[[0,0,-1,1],[120,0,1,1],[168,-48,1,0],[0,-120,-1,0],[120,-120,-1,-1],[168,-168,1,-1],[48,-168,0,-1]],
 'Призма':[[0,0,-1,1],[168,0,1,1],[84,-48,0,1],[0,-120,-1,0],[168,-120,1,0],[84,-168,0,-1]],
 'Пирамида':[[0,0,-1,1],[144,0,0,1],[192,-48,1,0],[96,-180,0,-1]],
 'Конус':[[84,-168,0,-1]]
}
function corners(o){
 if(projected[o.kind])return projected[o.kind]
 if(round(o))return []
 const points=verts(o)
 if(points.length===2)return [[0,0,-1,0],[180,0,1,0]]
 // The sum of both outward unit edge vectors bisects the exterior space.
 return points.map(([x,y],i)=>{
  const away=j=>{
   const p=points[(i+j+points.length)%points.length],d=dist([x,y],p)
   return [(x-p[0])/d,(y-p[1])/d]
  }
  const a=away(-1),b=away(1)
  return [x,y,a[0]+b[0],a[1]+b[1]]
 })
}
function drawNames(g,o){
 corners(o).forEach(([x,y,u,v],i)=>{
  if(o.parts?.some(q=>q.type==='Имя вершины'&&q.a===i))return
  const gap=25/Math.hypot(u,v)
  svg(g,'text',{x:x+u*gap,y:y+v*gap,'text-anchor':'middle','dominant-baseline':'central',
   'font-size':21,'font-weight':600,fill:'currentColor',stroke:'none','data-corner':i},letters(i))
 })
}
function drawSides(g,o){
 const v=verts(o),n=v.length
 if(round(o)||n<2)return
 const center=v.reduce((c,p)=>c.map((x,j)=>x+p[j]/n),[0,0])
 for(let i=0;i<(n===2?1:n);i++){
  if(o.parts?.some(q=>['Подпись стороны','Подпись длины'].includes(q.type)&&q.a===i))continue
  const p=v[i],r=v[(i+1)%n],m=mid(p,r)
  const normal=[p[1]-r[1],r[0]-p[0]]
  const sign=normal[0]*(m[0]-center[0])+normal[1]*(m[1]-center[1])<0?-1:1
  const [x,y]=m.map((u,j)=>u+sign*21*normal[j]/dist(p,r))
  const name=letters(i).toLowerCase()
  svg(g,'text',{x,y,fill:'currentColor',stroke:'none','font-size':18,'font-style':'italic',
   'text-anchor':'middle','dominant-baseline':'central','data-side':i},name)
 }
}
function drawShape(g,o){
 svg(g,'path',{d:shapes[o.kind],stroke:'transparent','stroke-width':14,fill:'transparent'})
 svg(g,'path',{d:shapes[o.kind],fill:o.kind==='Круг'?'currentColor':'none','fill-opacity':.12})
 if(round(o))for(const p of verts(o))dot(g,p,3)
 if(o.showSides)drawSides(g,o)
 for(const q of o.parts||[])construct(g,o,q)
}
function connections(g,o){
 const pts=o.refs.map(pos)
 for(const [i,j] of SheetMath.pairs(pts.map((_,i)=>i),o.net)){
  let a=pts[i],b=pts[j]
  if(!a||!b||dist(a,b)<.01)continue
  if(['Луч','Прямая'].includes(o.net)){
   const d=b.map((x,k)=>x-a[k]),t=sc.scrollTop/unit
   const limits=[[0,624],[Math.max(0,t-24),t+sc.clientHeight/unit+24]]
   let l=o.net==='Луч'?0:-Infinity,h=Infinity
   d.forEach((v,k)=>{if(v){const f=limits[k].map(x=>(x-a[k])/v);l=Math.max(l,Math.min(...f));h=Math.min(h,Math.max(...f))}})
   if(l>h)continue
   ;[a,b]=[mix(a,b,l),mix(a,b,h)]
  }
  line(g,a,b).setAttribute('stroke','transparent');g.lastChild.setAttribute('stroke-width',14)
  line(g,a,b)
 }
}
function options(o,q){
 menu(q?.type||'Построения')
 if(!q){
  const actions=document.createElement('div')
  actions.className='shape-actions';D.append(actions)
  function toggle(key,name){
   btn(actions,(o[key]?'Убрать ':'Добавить ')+name,()=>{
    snapshot();o[key]=!o[key];D.close();commit()
   })
  }
  if(corners(o).length)toggle('showNames','названия углов')
  if(!round(o)&&verts(o).length>=2)toggle('showSides','названия сторон')
  const types=constructions(o)
  const start=type=>options(o,{type,id:ident(),a:0,b:1,long:false,text:''})
  if(types.includes('Высота'))btn(actions,'Добавить высоту',()=>start('Высота'))
  for(const part of o.parts||[]){
   if(!types.includes(part.type))continue
   const name=part.type==='Высота'?'высоту из '+letters(part.a)+(verts(o).length>3?' к '+letters(part.b)+letters((part.b+1)%verts(o).length):''):'· '+part.type
   btn(D,'Изменить '+name,()=>options(o,{...part}))
   btn(D,'Убрать '+name,()=>{snapshot();o.parts=o.parts.filter(x=>x!==part);D.close();commit()})
  }
  for(const type of types)if(type!=='Высота')btn(D,type,()=>start(type))
  return
 }
 const v=verts(o),n=v.length,t=q.type
 const preview=svg(D,'svg',{viewBox:'-54 -220 338 300',class:'preview',color:o.c,stroke:o.c,fill:'none'})
 const problem=document.createElement('p'),controls=document.createElement('div')
 D.append(controls,problem)
 const selectors=[]
 function choose(key,side){
  const select=document.createElement('select')
  const title=side?'Сторона':t==='Высота'?'Из вершины':'Вершина'
  select.setAttribute('aria-label',title)
  controls.append(' '+title+' ',select)
  v.forEach((_,i)=>select.add(new Option(letters(i)+(side?letters((i+1)%n):''),i)))
  select.value=q[key];select.onchange=()=>{q[key]=+select.value;update()}
  selectors.push(select)
 }
 const pair=['Средняя линия','Равные стороны','Параллельные стороны','Равные углы','Хорда','Дуга','Сектор'].includes(t)
 const side=/сторон|длины|Средняя/.test(t)
 if(!['Название','Центр','Точка на окружности'].includes(t))choose('a',side)
 if(pair||t==='Высота'&&n>=4)choose('b',side||t==='Высота')
 if(/Название|Имя|Подпись|Величина/.test(t)){
  const input=document.createElement('input')
  input.placeholder='Своя подпись';input.value=q.text;input.maxLength=36
  input.oninput=()=>{q.text=input.value;update()};controls.append(input)
 }
 if(t==='Точка на окружности'){
  const angle=document.createElement('input');angle.type='range';angle.min=0;angle.max=359;angle.value=45
  angle.oninput=update;controls.append(angle)
 }
 if(['Дуга','Сектор'].includes(t))btn(controls,'Другая дуга',()=>{q.long=!q.long;update()})
 const ok=btn(D,'Применить',()=>{
  snapshot()
  if(t==='Точка на окружности')o.angles=[...(o.angles||[0,90,180,270]),+controls.querySelector('input').value]
  else o.parts=[...(o.parts||[]).filter(x=>x.id!==q.id),q]
  D.close();commit()
 },'blue')
 btn(D,'Отмена',()=>D.close())
 let slot=0
 function update(){
  preview.replaceChildren();problem.textContent='';ok.disabled=false
  const g=svg(preview,'g')
  drawShape(g,{...o,parts:o.parts?.filter(x=>x.id!==q.id)})
  try{
   if(t==='Точка на окружности'){
    const p=polar(+controls.querySelector('input').value*Math.PI/180)
    if(v.some(a=>dist(a,p)<1))throw Error('Такая точка уже есть')
    dot(g,p,7)
   }else construct(svg(preview,'g',{color:'#d03664',stroke:'#d03664'}),o,q)
   if(controls.querySelector('input[type=text],input:not([type])')&&!q.text.trim())throw Error('Введи подпись')
  }catch(e){problem.textContent=e.message;ok.disabled=true}
  v.forEach((p,i)=>{
   const node=dot(preview,p,7)
   if(round(o))caption(preview,[p[0]-8,p[1]-12],letters(i))
   node.onclick=()=>{if(selectors.length){let s=selectors[slot++%selectors.length];s.value=i;s.onchange()}}
  })
  if(!round(o))drawNames(preview,o)
  if(t==='Высота'&&o.parts?.some(x=>x.id!==q.id&&x.type===t&&x.a===q.a&&(n===3||x.b===q.b))){
   problem.textContent='Эта высота уже проведена';ok.disabled=true
  }
  const b=preview.getBBox()
  if(b.width)preview.setAttribute('viewBox',[b.x-14,b.y-14,b.width+28,b.height+28].join(' '))
 }
 update()
}
