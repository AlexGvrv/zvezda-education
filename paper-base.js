/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.145 */
const phonePaper=window.frameElement?.id==='phone-notebook'
if(phonePaper)document.documentElement.classList.add('phone')
const $=q=>document.querySelector(q),D=$('dialog'),msg=$('#status'),head=$('#controls')
const icons={
'Поменять местами':'M3 7h18l-4-4M21 17H3l4 4','Поровну':'M3 4h18v16H3zM12 4v16','Развернуть':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6','Свернуть':'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
'Черновик':'M5 3h15v18H5zM3 7h4M3 12h4M3 17h4M11 8h5m-5 4h5',
'Перо':'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4','Ластик':'M3 14l11-11 7 7-10 10H9zM8 9l7 7M10 20h11',
'Перемещение':'M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3m14-6 3 3-3 3M9 19l3 3 3-3',
'Прокрутка':'M6 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-11 3l-5-7q1-3 4 1',
'Текст':'M5 7V4h14v3M12 4v16M8 20h8','Фигуры':'M3 3h11v11H3zM21 15a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
'Метки':'M6 3h12v18l-6-4-6 4z','Отмена':'M8 4L3 9l5 5M3 9h12a6 6 0 0 1 0 12','Повтор':'M16 4l5 5-5 5M21 9H9a6 6 0 0 0 0 12','Ещё':'M5 12h.2M12 12h.2M19 12h.2','Закрыть':'M6 6l12 12M6 18L18 6'}
function btn(el,n,f,c=''){let b=document.createElement('button');b.title=n;b.setAttribute('aria-label',n);b.className=c;if(icons[n])b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>';else b.textContent=n;b.onclick=f;el.append(b);return b}
function menu(n){MathPad.close();D.className='';D.style.cssText='';D.innerHTML='<div class=row><h3></h3></div>';D.querySelector('h3').textContent=n;btn(D.firstChild,'Закрыть',()=>D.close(),'push');D.showModal()}
function ask(n,f,v=''){menu(n);let i=document.createElement('input');i.maxLength=80;i.value=v;D.append(i);if(n==='Текст')rootKey(i);let b=btn(D,'Готово',()=>{if(i.value.trim()){D.close();f(i.value.trim())}},'blue');i.onkeydown=e=>{if(e.key=='Enter')b.click()};i.focus()}
let data={ratio:.5,flip:false,pages:[0,3],pos:[{},{}],marks:[],items:[],answer:''},db,full=-1

function warning(){
 msg.className='bad'
 msg.textContent='Не удалось сохранить. Скачай копию.'
 btn(msg,'Скачать копию',backup)
}
function save(){
 if(!sc)return
 if(!db){warning();return}
 try{
 const t=db.transaction('state','readwrite')
 t.onabort=warning
 t.oncomplete=()=>{msg.className='';msg.textContent='Сохранено на устройстве'}
 t.objectStore('state').put(data,1)
 }catch{warning()}
}
let timer;function later(){clearTimeout(timer);timer=setTimeout(save,350)}
let tool='Перо',color='#285bd4',undo=[],redo=[],paper,sc,refresh=()=>{},unit=1,items,sel=-1
const shapes={'Треугольник':'M0 0L90 -130 180 0Z','Прямоугольный':'M0 0V-130L180 0ZM0 -16H16V0','Трапеция':'M0 0L48 -116H154L205 0Z','Прямоугольник':'M0 0H190V-120H0Z','Квадрат':'M0 0H140V-140H0Z','Окружность':'M0 -75a75 75 0 1 0 150 0a75 75 0 1 0-150 0','Отрезок':'M0 0H180','Оси':'M-140 0H140l-8 -5m8 5-8 5M0 140V-140l-5 8m5-8 5 8'+Array.from({length:11},(_,i)=>'M'+(i-5)*24+' -4v8M-4 '+(i-5)*24+'h8').join('')}
Object.assign(icons,{'Добавить метку':'M5 12h14M12 5v14','График':'M4 3v17h17M4 16Q11 16 13 9T21 4','Резервная копия':'M4 14v6h16v-6M12 3v12M7 8l5-5 5 5'})
Object.assign(shapes,{
'Равносторонний':'M0 0L168 0 84 -145.492Z','Равнобедренный':'M0 0L180 0 90 -120Z','Ромб':'M0 -72L108 -144 216 -72 108 0Z','Параллелограмм':'M0 0H168L216 -120H48Z','Равнобокая трапеция':'M0 0H216L168 -120H48Z','Прямоугольная трапеция':'M0 0H216L168 -120H0Z','Эллипс':'M0 -60a108 60 0 1 0 216 0a108 60 0 1 0-216 0','Дуга':'M0 0a96 96 0 0 1 192 0','Стрелка':'M0 0H192l-15 -9M192 0l-15 9','Угол':'M144 0H0L90 -120M36 0A36 36 0 0 0 21.6 -28.8','Прямой угол':'M0 -120V0H144M24 0V-24H0','Куб':'M0 0V-120H120V0ZM0 -120l48 -48h120v120l-48 48M120 -120l48 -48','Призма':'M0 0H168L84 -48ZM0 0v-120h168V0M0 -120l84 -48 84 48M84 -48V-168','Пирамида':'M0 0H144L192 -48 96 -180 0 0M96 -180L144 0','Конус':'M0 -24L84 -168 168 -24A84 24 0 1 1 0 -24A84 24 0 1 1 168 -24','Цилиндр':'M0 -24V-144a84 24 0 1 1 168 0V-24a84 24 0 0 1-168 0M0 -144a84 24 0 1 0 168 0','Сфера':'M0 -84a84 84 0 1 0 168 0a84 84 0 1 0-168 0M0 -84a84 24 0 0 0 168 0'})
for(let [n,k] of [[5,'Пятиугольник'],[6,'Шестиугольник'],[8,'Восьмиугольник']])shapes[k]='M'+Array.from({length:n},(_,i)=>[90+90*Math.sin(i*2*Math.PI/n),-90-90*Math.cos(i*2*Math.PI/n)]).join('L')+'Z'
function plot(g,o){
g.innerHTML='<rect x="-264" y="-240" width="528" height="456" fill="transparent"/><path stroke="#425777" stroke-width="2" fill="none" d="M-240 0H240l-10 -6m10 6-10 6M0 192V-192l-6 10m6-10 6 10"/><path fill="none" stroke="'+o.c+'" stroke-width="3" d="'+curve(o.fn,o.mag)+'"/>'
function label(x,y,s){let a=document.createElementNS(paper.namespaceURI,'text');a.setAttribute('x',x);a.setAttribute('y',y);a.setAttribute('font-size',17);a.setAttribute('fill','#233f69');a.textContent=s;g.append(a)}
for(let k=-4;k<=4;k++){label(k*48-6,19,+(k/(o.mag||1)).toFixed(2));if(k&&Math.abs(k)<4)label(6,-k*48+5,+(k/(o.mag||1)).toFixed(2))}
label(244,16,'x');label(9,-188,'y');label(-232,-211,o.fn.replace(/^y\s*=/i,'').replace(/^/,'y = '))}
function backup(){menu('Резервная копия')
btn(D,'Скачать копию',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({DUO:2,items:data.items,marks:data.marks,y:data.y||0,left:data.left||0,zoom:data.zoom||1})],{type:'application/json'}));a.download='DUO.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);D.close()})
let input=document.createElement('input');input.type='file';input.accept='.json';btn(D,'Открыть копию',()=>input.click())
input.onchange=async()=>{try{
let v=JSON.parse(await input.files[0].text()),num=x=>Number.isFinite(x)&&Math.abs(x)<1e8

if(![1,2].includes(v.DUO)||!num(v.y)||v.y<0||!num(v.zoom)||v.zoom<1||v.zoom>3||
 !num(v.left??0)||!Array.isArray(v.marks)||!Array.isArray(v.items)||
 v.marks.length>20000||v.items.length>30000||
 !v.marks.every(m=>typeof m.n==='string'&&num(m.y)&&m.y>=0&&num(m.left??0)&&num(m.z??1)&&(m.z??1)>=1&&(m.z??1)<=3)||
 !validItems(v))throw Error();v=SheetMath.migrate(v)
menu('Открыть копию?');D.append('Текущие записи и метки будут заменены. В копии объектов: '+v.items.length+'. ');btn(D,'Заменить',()=>{Object.assign(data,{items:v.items,marks:v.marks,y:v.y,zoom:v.zoom,left:v.left||0});undo=[];redo=[];sel=-1;D.close();render();save()});btn(D,'Отмена',()=>D.close())
}catch{menu('Не удалось прочитать копию');D.append('Выбери файл DUO.json. Текущие записи сохранены без изменений.')}}}
function zoom(z,x=sc.clientWidth/2,y=sc.clientHeight/2){
let a=(sc.scrollLeft+x)/unit,b=(sc.scrollTop+y)/unit
data.zoom=Math.max(1,Math.min(3,z));size();sc.scrollLeft=a*unit-x;sc.scrollTop=b*unit-y;data.left=sc.scrollLeft/unit;data.y=sc.scrollTop/unit;later()}
function attachScrollBar(view,canvas){
 const wrap=document.createElement('div')
 wrap.className='sheet-view'
 const bar=document.createElement('input')
 bar.className='paper-range'
 bar.type='range'
 bar.setAttribute('aria-label','Прокрутка черновика')
 bar.setAttribute('aria-orientation','vertical')
 view.before(wrap)
 wrap.append(view,bar)
 // Freeze the range until release as the notebook grows near the bottom.
 let dragging=false
 function sync(){
  if(dragging||!view.clientHeight)return
  bar.max=Math.max(0,view.scrollHeight-view.clientHeight)
  bar.value=view.scrollTop
 }
 bar.onpointerdown=e=>{
  dragging=true
  bar.setPointerCapture(e.pointerId)
 }
 bar.onlostpointercapture=()=>{dragging=false;sync()}
 bar.oninput=()=>{view.scrollTop=bar.valueAsNumber}
 bar.onkeydown=e=>{
  const step={ArrowDown:40,ArrowUp:-40,PageDown:view.clientHeight,PageUp:-view.clientHeight}[e.key]
  if(step){e.preventDefault();view.scrollTop+=step}
 }
 view.addEventListener('scroll',sync)
 const observer=new ResizeObserver(sync)
 observer.observe(view)
 observer.observe(canvas)
 sync()
}
function book(el){
el.innerHTML='<div class=tools></div><div class=scroll><svg class=paper xmlns="http://www.w3.org/2000/svg"><defs><pattern id=grid width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#cfdef2" stroke-width="1.25"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/><g></g></svg></div>'
sc=el.lastChild;paper=sc.firstChild;items=paper.lastChild
attachScrollBar(sc,paper); setup(el)}
function marks(){
menu('Метки')
const search=document.createElement('input')
search.placeholder='Найти метку';search.setAttribute('aria-label',search.placeholder)
D.append(search)
search.oninput=()=>D.querySelectorAll('.mark').forEach(b=>b.parentElement.hidden=!b.textContent.toLowerCase().includes(search.value.trim().toLowerCase()))
if(!data.marks.length)D.append('Нажми «+» в черновике, чтобы запомнить место.')
for(let j=data.marks.length-1;j>=0;j--){let m=data.marks[j],r=document.createElement('div');r.className='row';D.append(r)
let link=btn(r,'Метка',()=>{D.close();data.zoom=m.z||1;size();sc.scrollTop=m.y*unit;sc.scrollLeft=(m.left||0)*unit},'mark');link.textContent=m.n
btn(r,'Имя',()=>ask('Название метки',n=>{snapshot();m.n=n;commit();marks()},m.n))
btn(r,'×',()=>{snapshot();data.marks.splice(j,1);commit();marks()}).title='Удалить метку'}}
function render(){
 size();paint();refresh()
 sc.scrollTop=data.y*unit
 sc.scrollLeft=data.left*unit
}
function start(){data.DUO=2;
 book($("section>div"))
 sc.onwheel=e=>{if(e.ctrlKey){e.preventDefault();zoom((data.zoom||1)*Math.exp(-e.deltaY*.01),e.clientX-sc.getBoundingClientRect().left,e.clientY-sc.getBoundingClientRect().top)}}
 new ResizeObserver(()=>{
   if(!sc.clientWidth)return
   const {y=0,left=0}=data
   size();sc.scrollTop=y*unit;sc.scrollLeft=left*unit
 }).observe(sc)
 addEventListener('pagehide',save)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 if(!db)warning()
}
function launchBook(){
function fail(){db=null;start()}
try{
 const req=indexedDB.open('DUO',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('state')
 req.onerror=fail
 req.onsuccess=()=>{
  db=req.result
  const get=db.transaction('state').objectStore('state').get(1)
  get.onerror=fail
  get.onsuccess=()=>{
   const ready=()=>{msg.textContent='Локальный черновик';start()}
   if(!get.result)return ready()
   try{
    data=SheetMath.migrate(structuredClone(get.result))
    if(get.result.DUO===2)return ready()
    const t=db.transaction('state','readwrite')
    t.onabort=fail
    t.oncomplete=ready
    const store=t.objectStore('state')
    store.put(get.result,'before-v2')
    store.put(data,1)
   }catch{fail()}
  }
 }
}catch{fail()}
}
function size(){if(!sc||!sc.clientWidth)return;percent.textContent=Math.round((data.zoom||1)*100)+"%";paper.style.width=(data.zoom||1)*100+"%";unit=sc.clientWidth*(data.zoom||1)/624;let h=Math.ceil(Math.max((sc.scrollTop+sc.clientHeight*2)/unit,2400,...data.items.map(o=>o.y+1200),...data.marks.map(o=>o.y+2000))/1200)*1200;h=Math.max(h,+paper.dataset.h||0);paper.dataset.h=h;paper.setAttribute('viewBox','0 0 624 '+h);paper.style.height=h*unit+'px'}
function rootKey(input,graph=false){
 const row=document.createElement('div')
 row.className='row'
 input.replaceWith(row);row.append(input);input.style.minWidth='0'
 const key=btn(row,'√',()=>{
 const a=input.selectionStart,b=input.selectionEnd,part=input.value.slice(a,b)
 const insert=graph||part?'√('+part+')':'√'
 if(input.value.length+insert.length-part.length>input.maxLength)return
 input.setRangeText(insert,a,b,'end');input.focus()
 if(graph&&!part)input.setSelectionRange(a+2,a+2)
 })
 key.title='Квадратный корень';key.setAttribute('aria-label',key.title)
 key.style.cssText='font-size:25px;color:#2459cf;background:#e8efff'
 key.onmousedown=e=>e.preventDefault()
}
