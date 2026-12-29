/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.148 */
'use strict';
const SheetMath=(()=>{
 const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2), dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 function foot(p,a,b){
  const n=dist(a,b)**2
  if(!n)throw Error('Выбери разные точки')
  return mix(a,b,p.reduce((s,v,i)=>s+(v-a[i])*(b[i]-a[i]),0)/n)
 }
 function approach(type,p,a,b){
  if(type==='Медиана')return mid(a,b)
  if(type==='Высота')return foot(p,a,b)
  return mix(a,b,dist(p,a)/(dist(p,a)+dist(p,b)))
 }
 function pairs(ids,type){
  const lines=[]
  for(let i=1;i<ids.length;i++)for(let j=type==='Соединить все'?0:i-1;j<i;j++)lines.push([ids[j],ids[i]])
  if(type==='Многоугольник'&&ids.length>2)lines.push([ids.at(-1),ids[0]])
  return lines
 }
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 function fit(o,b){
  const s=o.s=clamp(o.s||1,0.01,Math.min(6,608/Math.max(1,b.width)))
  o.x=clamp(o.x,8-b.x*s,616-(b.x+b.width)*s)
  o.y=Math.max(o.y,8-b.y*s)
  return o
 }
 function compile(input,deg=false,graph=false){
  if(input.length>300)throw Error('Сократи выражение до 300 знаков')
  const s=input.toLowerCase().replace(/\s/g,'').replace(/^y=/,'').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/,/g,'.').replace(/²/g,'^2').replace(/³/g,'^3').replace(/√/g,'sqrt').replace(/∛/g,'cbrt').replace(/π/g,'pi').replace(/\[/g,'(').replace(/\]/g,')').replace(/\|([^|]+)\|/g,'abs($1)')
  const t=s.match(/\d+\.?\d*|\.\d+|sqrt|cbrt|root|sin|cos|tan|ctg|tg|log|ln|abs|pi|./g)||[]
  let i=0
  const factor=deg?Math.PI/180:1
  const bad=m=>{throw Error(m)}
  const fn={sin:v=>Math.sin(v*factor),cos:v=>Math.cos(v*factor),tg:v=>Math.abs(Math.cos(v*factor))<1e-14?bad('Тангенс не определён'):Math.tan(v*factor),ctg:v=>Math.abs(Math.sin(v*factor))<1e-14?bad('Котангенс не определён'):1/Math.tan(v*factor),sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,ln:Math.log,log:Math.log10}
  fn.tan=fn.tg
  function parse(min=0){
   const a=t[i++]
   let f
   if(a==='-'||a==='+'){const u=parse(3);f=x=>a==='-'?-u(x):u(x)}
   else if(a==='x'&&graph)f=x=>x
   else if(a==='pi'||a==='e')f=()=>a==='pi'?Math.PI:Math.E
   else if(Number.isFinite(+a))f=()=>+a
   else if(a==='('||Object.hasOwn(fn,a)||a==='root'){
    if(a!=='('&&t[i++]!=='(')bad('Нужна открывающая скобка')
    const u=parse()
    if(a==='root'){
     if(t[i++]!==';')bad('Корень записывается root(3;8)')
     const v=parse()
     f=x=>{const n=u(x),y=v(x);if(!Number.isInteger(n)||n<1)bad('Неверная степень корня');return y<0&&n%2?-((-y)**(1/n)):y**(1/n)}
    }else f=a==='('?u:x=>fn[a](u(x))
    if(t[i++]!==')')bad('Проверь скобки')
   }else bad(a?'Не поддерживается «'+a+'»':'Закончи выражение')
   while(i<t.length&&![')', ';'].includes(t[i])){
    const op=t[i],u=f
    if(['!','%','°'].includes(op)){
     i++
     f=x=>{const n=u(x);if(op==='%')return n/100;if(op==='°')return deg?n:n*Math.PI/180
      if(!Number.isInteger(n)||n<0||n>170)bad('Факториал доступен для целых от 0 до 170')
      let v=1;for(let j=2;j<=n;j++)v*=j;return v}
     continue
    }
    const p=op==='^'?4:['+','-'].includes(op)?1:2
    if(p<min)break
    if('+-*/^'.includes(op))i++
    else if(!['(','pi','e','x','root'].includes(op)&&!Object.hasOwn(fn,op))bad('Не поддерживается «'+op+'»')
    const v=parse(p+(op==='^'?0:1))
    f=x=>{const l=u(x),r=v(x);if(op==='/'&&r===0)bad('Делить на ноль нельзя')
     return op==='+'?l+r:op==='-'?l-r:op==='/'?l/r:op==='^'?l**r:l*r}
   }
   return f
  }
  const f=parse()
  if(i!==t.length)bad('Лишняя скобка или разделитель')
  return x=>{try{const n=f(x);if(!Number.isFinite(n))bad(Number.isNaN(n)?'Недопустимый аргумент':'Переполнение или недопустимый аргумент');return graph?n:Number(n.toPrecision(14))}catch(e){if(graph)return NaN;throw e}}
 }
 const junior=g=>!(Number(g)>=5)
 function migrate(v){
  if(!v||![1,2].includes(v.DUO??1)||!Array.isArray(v.items)||!Array.isArray(v.marks))throw Error('Формат')
  const ids=new Set()
  for(const o of v.items){
   if(v.DUO===2&&!o.id)throw Error('Нет ключа')
   o.id??=crypto.randomUUID()
   if(typeof o.id!=='string'||ids.has(o.id))throw Error('Ключ')
   ids.add(o.id)
  }
  return {...v,DUO:2}
 }
 return {dist,mid,mix,foot,approach,pairs,fit,compile,junior,migrate,clamp}
})()
if(typeof module!=='undefined')module.exports=SheetMath
