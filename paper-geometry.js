/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.150 */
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
// Display order is independent of stored vertex indices and point references.
function sequence(o){
 const v=verts(o),n=v.length
 const order=v.map((_,i)=>i)
 if(n<3||round(o))return order
 const area=v.reduce((s,[x,y],i)=>s+x*v[(i+1)%n][1]-y*v[(i+1)%n][0],0)
 if(area<0)order.reverse()
 const score=i=>v[i][1]-v[i][0]
 const start=order.reduce((a,i)=>score(i)>score(a)+1e-6||
  Math.abs(score(i)-score(a))<1e-6&&v[i][1]>v[a][1]?i:a)
 const j=order.indexOf(start)
 return order.slice(j).concat(order.slice(0,j))
}
function sideIndex(order,i){
 const j=order.indexOf(i),n=order.length
 return order[(j+1)%n]===(i+1)%n?j:(j+n-1)%n
}
function subscript(o){
 return o.serial?String(o.serial).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]):''
}
const segments=['Высота','Биссектриса','Медиана','Средняя линия']
function extras(g,o){
 const v=verts(o),n=v.length
 const used=new Set(v.map((_,i)=>letters(i)))
 for(const q of o.parts||[])if(q.type==='Имя вершины')used.add(q.text)
 const points=v.slice()
 function mark(p){
  if(!o.showNames||points.some(x=>dist(x,p)<.01))return
  points.push(p)
  let i=0
  while(used.has(letters(i)))i++
  used.add(letters(i))
  dot(g,p,2.7)
  caption(g,[p[0]+6,p[1]-9],letters(i)).dataset.extra='point'
 }
 for(const q of o.parts||[]){
  if(!segments.includes(q.type))continue
  let a=v[q.a],b
  if(q.type==='Средняя линия'){
   a=mid(a,v[(q.a+1)%n]);mark(a)
   b=mid(v[q.b],v[(q.b+1)%n])
  }else{
   const i=n===3?(q.a+1)%3:q.b
   b=approach(q.type,a,v[i],v[(i+1)%n])
  }
  mark(b)
  if(o.showSides&&q.segment){
   const m=mid(a,b)
   caption(g,[m[0]+7,m[1]-4],q.segment).dataset.extra='segment'
  }
 }
}
function angleMark(g,v,i,value){
 const p=v[i],n=v.length
 const a=mix(p,v[(i+n-1)%n],19/dist(p,v[(i+n-1)%n]))
 const b=mix(p,v[(i+1)%n],19/dist(p,v[(i+1)%n]))
 const k=a.map((x,j)=>x+b[j]-p[j]),right=Math.abs(dist(a,b)-Math.sqrt(2)*19)<.05
 const sweep=(a[0]-p[0])*(b[1]-p[1])>(a[1]-p[1])*(b[0]-p[0])?1:0
 const d=right?'M'+a+'L'+k+'L'+b:'M'+a+'A19 19 0 0 '+sweep+' '+b
 svg(g,'path',{d,fill:'none','data-angle':right?'square':'arc'})
 const t=mix(p,k,43/dist(p,k))
 return caption(g,[t[0]-10,t[1]+4],value.trim().replace(/(\d)\s*°?$/, '$1°'))
}
// Test the actual text boxes against the drawn segments and previously placed labels.
function arrange(g,o){
 const nodes=[...g.querySelectorAll('text')]
 if(!nodes.length)return
 const bounds=[],edges=[]
 for(const path of g.querySelectorAll('path,line,circle')){
  if(path.getAttribute('stroke')==='transparent')continue
  const length=path.getTotalLength(),count=Math.max(1,Math.ceil(length/5))
  for(let i=0;i<=count;i++)edges.push(path.getPointAtLength(length*i/count))
 }
 const index=subscript(o)
 for(const node of nodes){
  node.setAttribute('font-size','17')
  node.setAttribute('font-family','system-ui,sans-serif')
  node.setAttribute('font-weight','500')
  node.removeAttribute('font-style')
  node.setAttribute('stroke','none');node.setAttribute('fill','currentColor')
  if(index)node.textContent=node.textContent.replace(/[a-zA-Z][₀-₉]*/g,t=>t[0]+index)
 }
 for(const node of nodes){
  const b=node.getBBox()
  const x=b.x-3,y=b.y-3,w=b.width+6,h=b.height+6
  function place(dx,dy){
   const l=x+dx,t=y+dy,r=l+w,f=t+h
   if(bounds.some(a=>a.l<r&&a.r>l&&a.t<f&&a.f>t))return false
   if(edges.some(p=>l<p.x&&p.x<r&&t<p.y&&p.y<f))return false
   bounds.push({l,t,r,f})
   node.setAttribute('x',+node.getAttribute('x')+dx)
   node.setAttribute('y',+node.getAttribute('y')+dy)
   return true
  }
  if(place(0,0))continue
  search:for(let radius=5;radius<=600;radius+=5){
   for(let j=0;j<20;j++){
    const a=j*Math.PI/10
    if(place(radius*Math.cos(a),radius*Math.sin(a)))break search
   }
  }
 }
}
function constructions(o,basic=junior){
 const n=verts(o).length
 const list=['Название']
 if(n)list.push('Имя вершины')
 if(!round(o)&&n>=2)list.push('Подпись стороны','Подпись длины')
 if(basic)return list
 if(round(o))return list.concat('Центр','Точка на окружности','Радиус','Диаметр','Хорда','Касательная','Дуга','Сектор')
 if(n>4)return list.concat('Подпись угла','Величина угла','Высота','Прямой угол')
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
 if(t==='Подпись угла'||t==='Величина угла'){
  const node=angleMark(g,v,a,q.text)
  node.dataset.label=q.id
  node.setAttribute('x',+node.getAttribute('x')+(q.dx||0))
  node.setAttribute('y',+node.getAttribute('y')+(q.dy||0))
  return
 }
 if((t==='Радиус'||t==='Диаметр')&&q.text)label(mid(c,p),q.text)
 if(t.startsWith('Подпись'))return label(t.includes('угла')?p:side(a),q.text)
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
   const firstHeight=o.parts?.find(k=>k.type==='Высота'&&(!o.showSides||!k.segment))
   const defaultH=(!firstHeight||firstHeight===q)&&(!o.showSides||!o.parts?.some(k=>k.segment==='h'))
   if(defaultH&&(!o.showSides||!q.segment))svg(g,'text',{x:at[0],y:at[1],fill:'currentColor',stroke:'none','text-anchor':'middle',
    'dominant-baseline':'central','font-size':21,'font-style':'italic','data-height':a},'h')
  }
  return line(g,p,h)
 }
 if(t==='Прямой угол'||t==='Равные углы'){
  const mark=i=>{
   const P=v[i],x=unitVec(P,next(i),16),y=unitVec(P,v[(i+n-1)%n],16)
   const z=x.map((u,j)=>u+y[j]-P[j])
   if(t==='Прямой угол'||Math.abs(dist(x,y)-Math.sqrt(512))<=.01){
    if(Math.abs(dist(x,y)-Math.sqrt(512))>.01)invalid('Здесь угол не прямой')
    line(g,x,z);line(g,z,y)
   }else angleMark(g,v,i,'').remove()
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
 const order=sequence(o)
 corners(o).forEach(([x,y,u,v],i)=>{
  if(o.parts?.some(q=>q.type==='Имя вершины'&&q.a===i))return
  const gap=25/Math.hypot(u,v)
  svg(g,'text',{x:x+u*gap,y:y+v*gap,'text-anchor':'middle','dominant-baseline':'central',
   'font-size':21,'font-weight':600,fill:'currentColor',stroke:'none','data-corner':i},letters(order.length?order.indexOf(i):i))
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
  const name=letters(sideIndex(sequence(o),i)).toLowerCase()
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
 D.classList.add('construction')
 const order=sequence(o),suffix=subscript(o)
 const letter=i=>letters(order.indexOf(i))+suffix
 function sideName(i){
  const k=sideIndex(order,i)
  return letter(order[k])+letter(order[(k+1)%order.length])
 }
 if(!q){
  D.classList.add('construction-menu')
  const actions=document.createElement('div')
  actions.className='shape-actions';D.append(actions)
  function toggle(key,name){
   const b=btn(actions,name,()=>{
    snapshot();o[key]=!o[key];commit()
    b.setAttribute('aria-checked',String(o[key]))
   })
   b.setAttribute('role','switch')
   b.setAttribute('aria-checked',String(!!o[key]))
  }
  if(corners(o).length)toggle('showNames','Названия углов')
  if(!round(o)&&verts(o).length>=2)toggle('showSides','Названия сторон')
  const types=constructions(o)
  const start=type=>{
   const a=order[0]??0,b=type==='Высота'&&order.length>3?(a+1)%order.length:order[1]??1
   options(o,{type,id:ident(),a,b,long:false,text:''})
  }
  if(types.includes('Высота'))btn(actions,'Добавить высоту',()=>start('Высота'),'next-action')
  function group(title){
   const section=document.createElement('details'),label=document.createElement('summary')
   label.textContent=title;section.append(label);D.append(section)
   section.addEventListener('toggle',()=>{
    if(!section.open)return
    for(const other of D.querySelectorAll('details'))if(other!==section)other.open=false
   })
   return section
  }
  const names=['Название','Имя вершины','Подпись стороны','Подпись длины','Подпись угла','Величина угла']
  const marks=['Равные стороны','Прямой угол','Равные углы','Параллельные стороны']
  const remaining=types.filter(t=>t!=='Высота'&&!names.includes(t)&&!marks.includes(t))
  for(const [title,entries] of [['Подписи',names],[round(o)?'Окружность':'Линии и отрезки',remaining],['Углы и стороны',marks]]){
   const available=entries.filter(t=>types.includes(t))
   if(!available.length)continue
   const list=available.length===1?actions:group(title)
   for(const type of available)btn(list,type,()=>start(type),'next-action')
  }
  const existing=(o.parts||[]).filter(part=>types.includes(part.type))
  if(existing.length){
   const list=group('На фигуре · '+existing.length)
   for(const part of existing){
    const row=document.createElement('div')
    row.className='part-row'
    const suffix=part.type==='Высота'?' из '+letter(part.a)+(order.length>3?' к '+sideName(part.b):''):part.text?' · '+part.text:''
    const name=part.type+suffix
    btn(row,name,()=>options(o,{...part})).setAttribute('aria-label','Изменить · '+name)
    const remove=btn(row,'×',()=>{
     snapshot();o.parts=o.parts.filter(x=>x.id!==part.id);D.close();commit()
    })
    remove.title='Убрать · '+name;remove.setAttribute('aria-label',remove.title)
    list.append(row)
   }
  }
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
  const positions=side?order.map((_,i)=>i).sort((a,b)=>sideIndex(order,a)-sideIndex(order,b)):order
  positions.forEach(i=>select.add(new Option(side?sideName(i):letter(i),i)))
  select.value=q[key];select.onchange=()=>{q[key]=+select.value;update()}
  selectors.push(select)
 }
 const pair=['Средняя линия','Равные стороны','Параллельные стороны','Равные углы','Хорда','Дуга','Сектор'].includes(t)
 const side=/сторон|длины|Средняя/.test(t)
 if(!['Название','Центр','Точка на окружности'].includes(t))choose('a',side)
 if(pair||t==='Высота'&&n>=4)choose('b',side||t==='Высота')
 let segment
 if(segments.includes(t)&&o.showSides){
  segment=document.createElement('input')
  segment.placeholder='Имя отрезка (a–z)';segment.maxLength=1;segment.value=q.segment||''
  segment.setAttribute('aria-label','Имя отрезка')
  segment.oninput=()=>{q.segment=segment.value.toLowerCase();segment.value=q.segment;update()}
  controls.append(segment)
 }
 if(/Название|Имя|Подпись|Величина|Радиус|Диаметр/.test(t)){
  const input=document.createElement('input')
  input.placeholder=t==='Величина угла'?'Градусы':t==='Радиус'||t==='Диаметр'?'Значение (по желанию)':'Своя подпись';input.value=q.text;input.maxLength=36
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
  const current={...o,parts:(o.parts||[]).filter(x=>x.id!==q.id)}
  drawShape(g,current)
  try{
   if(t==='Точка на окружности'){
    const p=polar(+controls.querySelector('input').value*Math.PI/180)
    if(v.some(a=>dist(a,p)<1))throw Error('Такая точка уже есть')
    dot(g,p,7)
   }else construct(svg(preview,'g',{color:'#d03664',stroke:'#d03664'}),o,q)
   if(/Название|Имя|Подпись|Величина/.test(t)&&!q.text.trim())throw Error('Введи подпись')
   if(t==='Имя вершины'&&(/^[A-Z]$/.test(q.text))&&
      (current.parts.some(x=>x.type===t&&x.text===q.text)||order.some((i,k)=>i!==q.a&&letters(k)===q.text)))throw Error('Эта буква уже занята')
   if(segment&&q.segment){
    if(!/^[a-z]$/.test(q.segment))throw Error('Введи одну латинскую букву')
    if(order.some((_,i)=>letters(i).toLowerCase()===q.segment)||current.parts.some(x=>x.segment===q.segment||x.text===q.segment||(x.type==='Высота'&&!x.segment&&q.segment==='h')))throw Error('Эта буква уже занята')
   }
   if(segments.includes(t))extras(g,{...current,parts:[...current.parts,q]})
   else extras(g,current)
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
  arrange(preview,o)
  const b=preview.getBBox()
  if(b.width)preview.setAttribute('viewBox',[b.x-14,b.y-14,b.width+28,b.height+28].join(' '))
 }
 update()
}
