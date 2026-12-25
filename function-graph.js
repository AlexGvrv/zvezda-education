/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.126 */
const FunctionGraphs = (() => {
 'use strict';
 const inf=Infinity, R=[[-inf,inf,false,false]], half=(a,b)=>[a,b,false,false];
 const closed=(a,b)=>[a,b,true,true], point=x=>closed(x,x);
 const left=(x,included=false)=>[-inf,x,false,included], right=(x,included=false)=>[x,inf,included,false];
 const around=(x,included=false)=>[left(x,included),right(x,included)];
 const endpoints=range=>range.flatMap(item=>item.slice(0,2)).filter(Number.isFinite);
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const close=(a,b)=>Math.abs(a-b)<1e-8;
 const trim=x=>Math.abs(x)<1e-10?0:Number(x.toPrecision(10));
 const format=x=>x===inf?'+∞':x===-inf?'−∞':String(trim(x)).replace('-', '−').replace('.', ',');
 const num=x=>String(trim(x)).replace('.', '{,}');
 const fmtCoord=(x,y)=>`(${format(x)}; ${format(y)})`;
 const tick=(n,d)=>{
  if(n===0)return '0';
  if(d===1)return (n<0?'−':'')+(Math.abs(n)===1?'':Math.abs(n))+'π';
  return (n<0?'−':'')+(Math.abs(n)===1?'':Math.abs(n))+'π/'+d;
 };
 function angle(x){
  if(close(x,0))return '0';
  for(let d=1;d<=12;d++){
   const n=Math.round(x/Math.PI*d);
   if(close(x,n*Math.PI/d))return tick(n,d);
  }
  return format(x);
 }
 const series=(offset,period)=>({offset,period});
 function inSeries(family,lo,hi){
  const first=Math.ceil((lo-family.offset)/family.period-1e-9);
  const last=Math.floor((hi-family.offset)/family.period+1e-9);
  return Array.from({length:Math.max(0,Math.min(last-first+1,500))},(_,i)=>family.offset+(first+i)*family.period);
 }
 function ordered(values){
  return values.filter(Number.isFinite).sort((a,b)=>a-b).filter((value,i,all)=>!i||!close(value,all[i-1]));
 }
 function rootsAndBranches(model,lo,hi){
  return {
   roots:ordered([...model.roots,...model.rootSeries.flatMap(s=>inSeries(s,lo,hi))]).filter(x=>x>=lo&&x<=hi),
   breaks:ordered([...model.breaks,...model.poleSeries.flatMap(s=>inSeries(s,lo,hi))]).filter(x=>x>=lo&&x<=hi)
  };
 }
 function rootInfo(values){return ordered(values);}
 const fullOrder=(s)=>({increasing:s>0?R:[],decreasing:s<0?R:[]});
 const branchOrder=(ranges,s)=>({increasing:s>0?ranges:[],decreasing:s<0?ranges:[]});
 const oneExt=(x,y,kind)=>[{x,y,kind}];
 const constant=y=>({fn:()=>y,range:[point(y)],flat:true,allZeros:y===0,parity:y===0?'Чётная и нечётная':'Чётная',
  periodic:'Любое T > 0, наименьшего нет',bounds:'Ограничена сверху и снизу',global:'Наибольшее и наименьшее значения: '+format(y)});
 const shift=(variable,h)=>h?variable+(h>0?'-':'+')+num(Math.abs(h)):variable;
 const terms=(leading,...rest)=>leading+rest.map(([value,letter])=>value?(value>0?'+':'-')+coef(Math.abs(value),letter):'').join('');
 const coef=(value,letter='')=>value===1&&letter?letter:value===-1&&letter?'-'+letter:num(value)+letter;
 const affine=(a,base,v)=>a===0?num(v):terms(coef(a,base),[v,'']);
 const baseFraction=(top,bottom)=>`\\frac{${top}}{${bottom}}`;
 const labels={linear:'Прямая и постоянная функция',constant:'Постоянная функция',quadratic:'Парабола',half:'Полупарабола',reciprocal:'Гипербола',sqrt:'Квадратный корень',
  power:'Целая степень',radical:'Корни и дробные степени',absolute:'Модуль',piece:'Кусочная функция',
  exponential:'Показательная функция',logarithm:'Логарифмическая функция',sin:'Синус',cos:'Косинус',
  tan:'Тангенс',cot:'Котангенс',transform:'Преобразования графиков',compare:'Сравнение двух графиков',
  derivative:'Производная и касательная',rationalDerivative:'Исследование дробной функции',arcsin:'Арксинус',arccos:'Арккосинус',arctan:'Арктангенс',arccot:'Арккотангенс',rational:'Дробно-линейная функция',coordinate:'Координаты и чтение графика'};
 const param=(name,label,min,max,step,value,valid)=>({name,label,min,max,step,value,valid});
 const nz=x=>x!==0;
 const integer=n=>Number.isInteger(n)&&n!==0;
 const coefficient=(name,label,value,nonzero=false)=>param(name,label,-12,12,.25,value,nonzero?nz:undefined);
 const shifts=(h=0,v=0)=>[coefficient('h','Сдвиг h',h),coefficient('v','Высота v',v)];
 const tri=()=>[coefficient('A','Множитель A',1,true),coefficient('B','Частота B',1,true),...shifts()];
 const base=()=>param('base','Основание',.25,8,.25,2,x=>x>0&&x!==1);
 const positiveIndex=(name,label,value)=>param(name,label,2,7,1,value,Number.isInteger);
 const options={
  linear:[coefficient('k','Наклон k',2),coefficient('b','Значение b',-4)],
  constant:[coefficient('b','Высота b',3)],
  quadratic:[coefficient('a','Коэффициент a',1,true),coefficient('b','Коэффициент b',-4),coefficient('c','Коэффициент c',3)],
  half:[coefficient('a','Коэффициент a',1,true),...shifts(),param('side','Ветвь',-1,1,2,1,n=>n===1||n===-1)],
  reciprocal:[coefficient('k','Коэффициент k',6,true),...shifts()],
  sqrt:[coefficient('a','Множитель a',1,true),...shifts()],
  power:[param('n','Показатель n',-7,7,1,3,integer)],
  radical:[param('p','Числитель p',-6,6,1,1,integer),positiveIndex('q','Знаменатель q',3)],
  absolute:[coefficient('a','Множитель a',1,true),...shifts(2,-3)],
  piece:[coefficient('s','Граница x',0),coefficient('a','Левый предел',1),coefficient('b','Значение справа',0)],
  exponential:[base(),coefficient('A','Множитель A',1,true),...shifts()],
  logarithm:[base(),coefficient('A','Множитель A',1,true),...shifts()],
  sin:tri(),cos:tri(),tan:tri(),cot:tri(),
  transform:[coefficient('A','Множитель A',-2,true),coefficient('B','Множитель B',1,true),...shifts(-3,1),
   param('mode','Вид',0,4,1,0,Number.isInteger)],
  compare:[coefficient('k','Наклон прямой k',2),coefficient('b','Высота прямой b',3)],
  derivative:[coefficient('k','Коэффициент k',3),coefficient('t','Точка касания x₀',0)],
  rationalDerivative:[],arcsin:[],arccos:[],arctan:[],arccot:[],
  rational:[coefficient('a','Коэффициент a',2),coefficient('b','Коэффициент b',1),coefficient('c','Коэффициент c',1,true),coefficient('d','Коэффициент d',-1)],
  coordinate:[coefficient('x','Абсцисса точки',-3),coefficient('y','Ордината точки',2)]
 };
 const defaults=id=>Object.fromEntries(options[id].map(p=>[p.name,p.value]));
 function normalize(id,values={}){
  return Object.fromEntries(options[id].map(p=>{
   const value=Number(values[p.name]);
   return [p.name, Number.isFinite(value)&&value>=p.min&&value<=p.max&&(!p.valid||p.valid(value))?value:p.value];
  }));
 }
 function quadratic(a,b,c){
  if(a===0)return linear(b,c);
  const h=-b/(2*a),v=(a*h+b)*h+c, d=b*b-4*a*c,fn=x=>(a*x+b)*x+c;
  const spread=d>=0?Math.sqrt(d)/(2*Math.abs(a)):0;
  return {fn,formula:'y='+terms(coef(a,'x^2'),[b,'x'],[c,'']),h,v,d,
   range:[a>0?right(v,true):left(v,true)],roots:d<0?[]:d===0?[h]:[h-spread,h+spread],
   increasing:[a>0?right(h,true):left(h,true)],decreasing:[a>0?left(h,true):right(h,true)],
   extrema:oneExt(h,v,a>0?'Минимум':'Максимум'),symmetry:[{axis:'x',value:h,label:'Ось симметрии'}],
   parity:b===0?'Чётная':'Ни чётная, ни нечётная',samples:[h-2,h-1,h,h+1,h+2]};
 }
 function linear(k,b){
  return {formula:'y='+affine(k,'x',b),...(k===0?constant(b):{
   fn:x=>k*x+b,roots:[-b/k],...fullOrder(k),parity:b===0?'Нечётная':'Ни чётная, ни нечётная'
  }),samples:[-2,-1,0,1,2]};
 }
 function reciprocal(k,h,v){
  return {fn:x=>x===h?NaN:k/(x-h)+v,formula:'y='+terms(baseFraction(num(k),shift('x',h)),[v,'']),
   domain:around(h),range:around(v),breaks:[h],roots:v===0?[]:[h-k/v],
   ...branchOrder(around(h),-k),asymptotes:[{axis:'x',value:h},{axis:'y',value:v}],
   symmetry:[{center:[h,v],label:'Центр симметрии'}],parity:h===0&&v===0?'Нечётная':'Ни чётная, ни нечётная',
   samples:[h-3,h-2,h-1,h+1,h+2,h+3]};
 }
 function fractionalLinear(a,b,c,d,offset=0){
  const determinant=a*d-b*c,center=-d/c,height=a/c+offset;
  const model=determinant===0?{...constant(height),domain:around(center),breaks:[center],continuous:false,
   markers:[{x:center,y:height,label:'Выколотая точка',open:true}],breakReason:'Устранимый разрыв',periodic:'Не периодична',
   parity:center!==0?'Ни чётная, ни нечётная':height===0?'Чётная и нечётная':'Чётная',
   fn:x=>x===center?NaN:height}:reciprocal(-determinant/(c*c),center,height);
  model.formula='y='+baseFraction(affine(a,'x',b),affine(c,'x',d));
  model.samples=[center-2,center-1,center,center+1,center+2];
  return model;
 }
 function describeModel(id,p,model){
  return {id,label:labels[id],p,domain:R,range:R,parity:'Ни чётная, ни нечётная',continuous:true,roots:[],rootSeries:[],
   poleSeries:[],breaks:[],asymptotes:[],symmetry:[],extrema:[],increasing:[],decreasing:[],markers:[],samples:[-2,-1,0,1,2],...model};
 }
 function recognizeFormula(parameters,formula){
  const {type,a,b,c,k,d,offset}=parameters;
  const model=type==='quadratic'?quadratic(a,b,c):type==='rational'?fractionalLinear(a,b,c,d,offset):linear(k,b);
  return describeModel(type,parameters,{...model,formula});
 }
 function radical(p,q){
  function gcd(a,b){while(b)[a,b]=[b,a%b];return a;}
  const gcdPQ=gcd(Math.abs(p),q);p/=gcdPQ;q/=gcdPQ;
  const evenQ=q%2===0, evenP=Math.abs(p)%2===0, positive=p>0;
  const domain=evenQ?[right(0,positive)]:positive?R:around(0);
  const range=evenQ||evenP?[right(0,positive)]:positive?R:around(0);
  const f=x=>x===0?(positive?0:NaN):x<0?(evenQ?NaN:(evenP?1:-1)*Math.pow(-x,p/q)):Math.pow(x,p/q);
  const leftBand=left(0,positive),rightBand=right(0,positive);
  return {fn:f,formula:q===1?'y=x^{'+p+'}':'y=x^{'+baseFraction(p,q)+'}',domain,range,
   parity:evenQ?'Ни чётная, ни нечётная':evenP?'Чётная':'Нечётная',
   roots:positive?[0]:[],breaks:positive?[]:[0],
   increasing:positive?(evenQ?[rightBand]:evenP?[rightBand]:R):evenQ||!evenP?[]:[leftBand],
   decreasing:positive?(evenP&&!evenQ?[leftBand]:[]):evenQ?[rightBand]:evenP?[rightBand]:around(0),
   extrema:positive&&(evenQ||evenP)?oneExt(0,0,'Минимум'):[],
   symmetry:evenQ?[]:evenP?[{axis:'x',value:0,label:'Ось симметрии'}]:[{center:[0,0],label:'Центр симметрии'}],
   asymptotes:positive?[]:[{axis:'x',value:0},{axis:'y',value:0}],samples:q<=3?[-Math.pow(2,q),-1,0,1,Math.pow(2,q)]:[-1,0,1,2,3]};
 }
 function modelFor(id,data={}){
  if(!Object.hasOwn(options,id))throw Error('Unknown graph type');
  const p=normalize(id,data),{a,b,c,k,h,v,A,B,s,n,t}=p;
  let m;
  switch(id){
   case 'linear': m=linear(k,b);break;
   case 'constant': m=linear(0,b);break;
   case 'quadratic': m=quadratic(a,b,c); break;
   case 'half':{
    const orientation=p.side,domain=[orientation===1?right(h,true):left(h,true)];
    const q=quadratic(a,-2*a*h,a*h*h+v);
    m={...q,fn:x=>orientation*(x-h)<0?NaN:a*(x-h)**2+v,
     formula:'y='+affine(a,'('+shift('x',h)+')^2',v)+',\\quad x'+(orientation===1?'\\ge ':'\\le ')+num(h),
     domain,roots:q.roots.filter(x=>orientation*(x-h)>=0),...branchOrder(domain,a*orientation),
     parity:'Ни чётная, ни нечётная',symmetry:[],markers:[{x:h,y:v,label:'Включённая вершина'}],
     samples:[h,h+orientation,h+2*orientation,h+3*orientation]};break;
   }
   case 'reciprocal':m=reciprocal(k,h,v);break;
   case 'sqrt':m={fn:x=>x<h?NaN:a*Math.sqrt(x-h)+v,formula:'y='+affine(a,'\\sqrt{'+shift('x',h)+'}',v),
    domain:[right(h,true)],range:[a>0?right(v,true):left(v,true)],roots:-v/a>=0?[h+(v/a)**2]:[],
    ...branchOrder([right(h,true)],a),extrema:oneExt(h,v,a>0?'Минимум':'Максимум'),samples:[h,h+1,h+4,h+9],markers:[{x:h,y:v,label:'Начало'}]};break;
   case 'power':m=radical(n,1);break;
   case 'radical':m=radical(p.p,p.q);break;
   case 'absolute':{
    const distance=-v/a;
    m={fn:x=>a*Math.abs(x-h)+v,formula:'y='+affine(a,'\\lvert '+shift('x',h)+'\\rvert ',v),range:[a>0?right(v,true):left(v,true)],
     roots:distance<0?[]:rootInfo([h-distance,h+distance]),increasing:[a>0?right(h,true):left(h,true)],
     decreasing:[a>0?left(h,true):right(h,true)],extrema:oneExt(h,v,a>0?'Минимум':'Максимум'),parity:h===0?'Чётная':'Ни чётная, ни нечётная',
     symmetry:[{axis:'x',value:h,label:'Ось симметрии'}],samples:[h-2,h-1,h,h+1,h+2]};break;
   }
   case 'piece':{
    const distance=-b;
    m={fn:x=>x<s?x-s+a:(x-s)**2+b,formula:'y=\\begin{cases}'+terms(shift('x',s),[a,''])+'&x<'+num(s)+'\\\\'+terms('('+shift('x',s)+')^2',[b,''])+'&x\\ge '+num(s)+'\\end{cases}',
     breakReason:a===b?'В точке склейки значения совпадают':'Разрыв скачком при x = '+format(s),
     breaks:[s],range:a>=b?R:[left(a),right(b,true)],roots:rootInfo([...(a>0?[s-a]:[]),...(distance>=0?[s+Math.sqrt(distance)]:[])]),
     increasing:a<=b?R:[left(s),right(s,true)],extrema:a>b?oneExt(s,b,'Локальный минимум'):[],
     markers:[{x:s,y:a,label:'Левый предел',open:a!==b},{x:s,y:b,label:'Включённое значение'}],
     samples:[s-2,s-1,s,s+1,s+2],continuous:a===b};break;
   }
   case 'exponential':{
    const q=p.base,w=-v/A;
    m={fn:x=>A*Math.pow(q,x-h)+v,formula:'y='+affine(A,num(q)+'^{'+shift('x',h)+'}',v),
     range:[A>0?right(v):left(v)],roots:w>0?[h+Math.log(w)/Math.log(q)]:[],...fullOrder(A*Math.log(q)),
     asymptotes:[{axis:'y',value:v}],samples:[h-2,h-1,h,h+1,h+2]};break;
   }
   case 'logarithm':{
    const q=p.base;
    m={fn:x=>x>h?A*Math.log(x-h)/Math.log(q)+v:NaN,formula:'y='+affine(A,'\\log_{'+num(q)+'}('+shift('x',h)+')',v),
     domain:[right(h)],breaks:[h],roots:[h+Math.pow(q,-v/A)],...branchOrder([right(h)],A*Math.log(q)),
     asymptotes:[{axis:'x',value:h}],samples:[-2,-1,0,1,2].map(e=>h+q**e)};break;
   }
   case 'sin':case 'cos':case 'tan':case 'cot':m=trigonometric(id,p);break;
   case 'transform':{
    const scale=A*B*B;
    m=quadratic(scale,-2*scale*h,scale*h*h+v);
    m.original=x=>x*x;
    m.formula='y='+affine(A,'('+coef(B,'('+shift('x',h)+')')+')^2',v);
    if(p.mode===1){
     const vertex=m;
     const rr=scale*v<0?vertex.roots:[];
     const boundaries=ordered([...rr,h]);
     m=Object.assign({},vertex,{formula:'y=\\lvert '+vertex.formula.slice(2)+'\\rvert',fn:x=>Math.abs(vertex.fn(x)),
      range:[right(rr.length?0:Math.abs(v),true)],roots:vertex.roots,
      extrema:[...rr.map(x=>({x,y:0,kind:'Минимум'})),{x:h,y:Math.abs(v),kind:rr.length?'Локальный максимум':'Минимум'}],
      increasing:[],decreasing:[],specialIntervals:boundaries,parity:h===0?'Чётная':'Ни чётная, ни нечётная'});
    }else if(p.mode===2){
     const vertex=m;
     m={...vertex,formula:'y='+affine(A,'('+coef(B,'(\\lvert x\\rvert '+(h>0?'-'+num(h):h<0?'+'+num(-h):'')+')')+')^2',v),
      fn:x=>vertex.fn(Math.abs(x)),range:h<0?[scale>0?right(vertex.fn(0),true):left(vertex.fn(0),true)]:vertex.range,
      roots:ordered(vertex.roots.filter(x=>x>=0).flatMap(x=>[-x,x])),increasing:[],decreasing:[],
      specialIntervals:h>0?[-h,0,h]:[0],extrema:h>0?[...oneExt(-h,v,scale>0?'Минимум':'Максимум'),
       ...oneExt(h,v,scale>0?'Минимум':'Максимум'),...oneExt(0,vertex.fn(0),scale>0?'Локальный максимум':'Локальный минимум')]:
       oneExt(0,vertex.fn(0),scale>0?'Минимум':'Максимум'),
      symmetry:[{axis:'x',value:0,label:'Ось симметрии'}],parity:'Чётная'};
    }else if(p.mode===3){
     m=reciprocal(A/B,h,v);m.original=x=>x===0?NaN:1/x;m.originalBreaks=[0];
    }
    if(p.mode===4){
     const u=x=>B*(x-h),base=x=>x*x*x+x,fn=x=>A*base(u(x))+v;
     const limit=Math.max(2,Math.abs(v/A)+1);
     let lo=-limit,hi=limit;
     for(let i=0;i<60;i++){
      const middle=(lo+hi)/2;
      if(base(middle)<-v/A)lo=middle;else hi=middle;
     }
     m={fn,formula:'y='+affine(A,'(('+coef(B,'('+shift('x',h)+')')+')^3+'+coef(B,'('+shift('x',h)+')')+')',v),
      original:base,roots:[h+(lo+hi)/(2*B)],...fullOrder(A*B),symmetry:[{center:[h,v],label:'Центр симметрии'}],
      parity:h===0&&v===0?'Нечётная':'Ни чётная, ни нечётная',samples:[h-2,h-1,h,h+1,h+2]};
    }
    m.original??=(x=>x*x);
    const x=p.mode===2?-1:h+1/B, y=m.fn(x);
    m.mapping=p.mode===2?'Точки с x = −1 и x = 1 имеют одинаковое значение '+format(y):
     'Точка исходного графика '+fmtCoord(1,p.mode===4?2:1)+' переходит в '+fmtCoord(x,y)+'.';
    m.markers=[...(m.markers||[]),{x,y,label:'Образ опорной точки'}];
    break;
   }
   case 'compare':{
    const intersection=quadratic(1,-k,-b);
    m={...quadratic(1,0,0),original:x=>k*x+b,
     formula:'f(x)=x^2,\\quad g(x)='+affine(k,'x',b),
     zerosOfDifference:intersection.roots,compare:true,
     markers:intersection.roots.map(x=>({x,y:x*x,label:'Пересечение'}))};break;
   }
   case 'derivative':{
    const f=x=>x*x*x-k*x,g=x=>3*x*x-k,critical=k>0?Math.sqrt(k/3):0;
    m={fn:f,formula:'y='+terms('x^3',[-k,'x']),derivative:g,original:x=>f(t)+g(t)*(x-t),
     roots:k>0?[-Math.sqrt(k),0,Math.sqrt(k)]:[0],increasing:k>0?[left(-critical,true),right(critical,true)]:R,
     decreasing:k>0?[closed(-critical,critical)]:[],
     extrema:k>0?[...oneExt(-critical,f(-critical),'Локальный максимум'),...oneExt(critical,f(critical),'Локальный минимум')]:[],
     markers:[{x:t,y:f(t),label:'Касание'},...(k===0?[{x:0,y:0,label:'Стационарная точка'}]:[])],
     parity:'Нечётная',symmetry:[{center:[0,0],label:'Центр симметрии'}],tangent:'y='+affine(g(t),'x',f(t)-g(t)*t),
     samples:[-2,-1,0,1,2]};break;
   }
   case 'rationalDerivative':
    m={fn:x=>x===0?NaN:x+1/x,formula:'y=x+\\frac{1}{x}',domain:around(0),range:[left(-2,true),right(2,true)],
     increasing:[left(-1,true),right(1,true)],decreasing:[[-1,0,true,false],[0,1,false,true]],breaks:[0],
     extrema:[{x:-1,y:-2,kind:'Локальный максимум'},{x:1,y:2,kind:'Локальный минимум'}],
     asymptotes:[{axis:'x',value:0},{axis:'diagonal',value:0}],parity:'Нечётная',symmetry:[{center:[0,0],label:'Центр симметрии'}],samples:[-3,-2,-1,1,2,3]};
    break;
   case 'arcsin':case 'arccos':case 'arctan':case 'arccot':{
    const bounded=id==='arcsin'||id==='arccos',inverse=id==='arcsin'||id==='arctan';
    const fn=id==='arcsin'?Math.asin:id==='arccos'?Math.acos:id==='arctan'?Math.atan:x=>Math.atan2(1,x);
    const domain=bounded?[closed(-1,1)]:R;
    const range=id==='arcsin'?[closed(-Math.PI/2,Math.PI/2)]:id==='arccos'?[closed(0,Math.PI)]:
     id==='arctan'?[half(-Math.PI/2,Math.PI/2)]:[half(0,Math.PI)];
    m={fn,formula:'y=\\'+(id==='arccot'?'operatorname{arccot}':id)+' x',domain,range,
     ...branchOrder(domain,inverse?1:-1),roots:inverse?[0]:bounded?[1]:[],
     extrema:bounded?[...oneExt(-1,fn(-1),inverse?'Минимум':'Максимум'),...oneExt(1,fn(1),inverse?'Максимум':'Минимум')]:[],
     asymptotes:bounded?[]:range[0].slice(0,2).map(value=>({axis:'y',value})),
     parity:inverse?'Нечётная':'Ни чётная, ни нечётная',samples:bounded?[-1,-.5,0,.5,1]:[-2,-1,0,1,2]};
    break;
   }
   case 'rational':m=fractionalLinear(a,b,c,p.d);break;
   case 'coordinate':{
    const points=[[0,2],[2,6],[4,6],[6,1]];
    m={fn:x=>x<0||x>6?NaN:x<=2?2+2*x:x<=4?6:6-2.5*(x-4),
     formula:'T(t)\,\\text{ по таблице измерений}',domain:[closed(0,6)],range:[closed(1,6)],
     increasing:[closed(0,2)],decreasing:[closed(4,6)],samples:points.map(row=>row[0]),
     markers:[{x:p.x,y:p.y,label:'Введённая точка',independent:true}],extrema:[{x:6,y:1,kind:'Минимум'}]};break;
   }
  }
  return describeModel(id,p,m);
 }
 function trigonometric(id,p){
  const {A,B,h,v}=p;
  const circular=id==='sin'||id==='cos',sin=id==='sin',tan=id==='tan';
  const base=t=>id==='cot'?1/Math.tan(t):Math[id](t);
  const period=(circular?2:1)*Math.PI/Math.abs(B);
  const argSeries=arg=>series(h+arg/B,period);
  const poleSeries=circular?[]:[argSeries(tan?Math.PI/2:0)];
  const target=-v/A;
  const cotAngle=Math.atan2(1,target);
  const rootAngles=circular?(Math.abs(target)<=1?(sin?[Math.asin(target),Math.PI-Math.asin(target)]:
   [Math.acos(target),-Math.acos(target)]):[]):[tan?Math.atan(target):cotAngle];
  const phase=-B*h,odd=!circular?close(Math.sin(2*phase),0)&&v===0:sin?close(Math.sin(phase),0)&&v===0:close(Math.cos(phase),0)&&v===0;
  const even=circular&&(sin?close(Math.cos(phase),0):close(Math.sin(phase),0));
  const output={fn:x=>{
   const t=B*(x-h);
   if(!circular&&Math.abs(tan?Math.cos(t):Math.sin(t))<1e-12)return NaN;
   return A*base(t)+v;
  },formula:'y='+affine(A,'\\'+id+'('+coef(B,'('+shift('x',h)+')')+')',v),
   periodic:period,range:circular?[closed(v-Math.abs(A),v+Math.abs(A))]:R,
   rootSeries:rootAngles.map(argSeries),poleSeries,parity:even?'Чётная':odd?'Нечётная':'Ни чётная, ни нечётная',
   derivative:x=>{const t=B*(x-h);return A*B*(sin?Math.cos(t):id==='cos'?-Math.sin(t):tan?1:-1);},
   samples:[-2,-1,0,1,2].map(k=>h+k*Math.PI/(4*B)),trig:true};
  if(circular){
   const maximum=argSeries(sin?(A>0?Math.PI/2:-Math.PI/2):A>0?0:Math.PI);
   const minimum=argSeries(sin?(A>0?-Math.PI/2:Math.PI/2):A>0?Math.PI:0);
   output.extremaSeries=[{series:maximum,y:v+Math.abs(A),kind:'Максимум'},{series:minimum,y:v-Math.abs(A),kind:'Минимум'}];
  }
  output.symmetry=[...(!circular?[{center:[h+(tan?0:Math.PI/2)/B,v],label:'Центр симметрии'}]:
   [{axis:'x',value:h+(sin?Math.PI/2:0)/B,label:'Ось симметрии'}])];
  return output;
 }
 function intervalsText(ranges,fmt=format){
  if(!ranges.length)return 'Нет';
  if(ranges.length===1&&ranges[0][0]===-inf&&ranges[0][1]===inf)return 'ℝ';
  return ranges.map(([a,b,ac,bc])=>a===b?'{'+fmt(a)+'}':
   (ac?'[':'(')+fmt(a)+'; '+fmt(b)+(bc?']':')')).join(' ∪ ');
 }
 function localBands(model,lo,hi,xs,fn){
  const borders=ordered([lo,hi,...xs.filter(x=>x>lo&&x<hi)]);
  return borders.slice(1).map((b,i)=>{
   const a=borders[i],x=(a+b)/2,y=fn(x);
   return {a,b,value:Number.isFinite(y)?Math.sign(y):NaN};
  });
 }
 function findInSet(x,range){return range.some(([lo,hi,l,r])=>(x>lo||l&&x===lo)&&(x<hi||r&&x===hi));}
 function derivativeOf(model,x){
  if(model.derivative)return model.derivative(x);
  if(model.specialIntervals?.length){
   const delta=0.00001;
   return (model.fn(x+delta)-model.fn(x-delta))/(2*delta);
  }
  return findInSet(x,model.increasing)?1:findInSet(x,model.decreasing)?-1:0;
 }
 function signedBands(model,lo,hi,useDifference=false){
  const {roots,breaks}=rootsAndBranches(model,lo,hi),borders=[...roots,...breaks,...endpoints(model.domain),...(model.zerosOfDifference||[])];
  return localBands(model,lo,hi,borders,x=>model.fn(x)-(useDifference?model.original(x):0));
 }
 function monotonicBands(model,lo,hi){
  const {breaks}=rootsAndBranches(model,lo,hi);
  const borders=[...breaks,...endpoints(model.domain),...endpoints(model.increasing),...endpoints(model.decreasing),...(model.specialIntervals||[])];
  for(const entry of model.extremaSeries||[])borders.push(...inSeries(entry.series,lo,hi));
  return localBands(model,lo,hi,borders,x=>Number.isFinite(model.fn(x))?derivativeOf(model,x):NaN);
 }
 function bandText(items,which,fmt){
  return intervalsText(items.filter(item=>item.value===which).map(item=>half(item.a,item.b)),fmt);
 }
 function signText(model,items,which,fmt){
  const at=x=>Number.isFinite(x)&&!model.allZeros&&Math.abs(model.fn(x))>1e-10&&Math.sign(model.fn(x))===which;
  const intervals=[];
  for(const item of items.filter(x=>x.value===which)){
   const a=at(item.a),b=at(item.b),last=intervals.at(-1);
   if(last&&close(last[1],item.a)&&(last[3]||a)){last[1]=item.b;last[3]=b;}
   else intervals.push([item.a,item.b,a,b]);
  }
  return intervalsText(intervals,fmt);
 }
 function recurrence(family,fmt){
  const start=(family.offset%family.period+family.period)%family.period;
  return fmt(close(start,family.period)?0:start)+' + '+fmt(family.period)+'·n';
 }
 function properties(model,span=6,window=plotGeometry(span)){
  const fm=model.trig?angle:format;
  const periodic=typeof model.periodic==='number';
  const displayDomain=model.poleSeries.length?'ℝ кроме '+model.poleSeries.map(p=>recurrence(p,fm)).join(', '):intervalsText(model.domain);
  const zeros=model.allZeros?'Вся область определения':model.rootSeries.length?
   [...new Set(model.rootSeries.map(r=>recurrence(r,fm)))].join(' или ')+'; n ∈ ℤ':
   model.roots.length?model.roots.map(format).join('; '):'Нет';
  const globalSigns=periodic?signedBands(model,window.lo,window.hi):unboundedSigns(model);
  const monotonic=monotonicBands(model,window.lo,window.hi);
  const special=model.trig||model.specialIntervals?.length;
  const endings=model.range.flatMap(interval=>interval.slice(0,2));
  const bounds=Math.min(...endings)>-inf?(Math.max(...endings)<inf?'Сверху и снизу':'Снизу'):
   Math.max(...endings)<inf?'Сверху':'Нет';
  const ys=model.fn(0);
  const sym=model.symmetry.map(item=>item.center?item.label+' '+fmtCoord(...item.center):item.label+' '+item.axis+' = '+(model.trig?fm(item.value):format(item.value)));
  const extrema=[...model.extrema.map(x=>x.kind+' '+fmtCoord(x.x,x.y)),...(model.extremaSeries||[]).map(x=>x.kind+' '+format(x.y)+' при x = '+recurrence(x.series,fm))];
  const extremaGlobal=model.global||[
   (model.range[0]?.[2]&&Number.isFinite(model.range[0][0]))?'Наименьшее '+format(model.range[0][0]):'Наименьшего нет',
   (model.range.at(-1)?.[3]&&Number.isFinite(model.range.at(-1)[1]))?'Наибольшее '+format(model.range.at(-1)[1]):'Наибольшего нет'
  ].join('; ');
  const asymptotes=[...model.asymptotes.map(x=>x.axis==='diagonal'?'y = x':x.axis+' = '+format(x.value)),...model.poleSeries.map(s=>'x = '+recurrence(s,fm))];
  return [
   ['Область определения D',displayDomain],['Область значений E',intervalsText(model.range)],
   ['Нули и пересечения с Ox',zeros],['Пересечение с Oy',Number.isFinite(ys)?fmtCoord(0,ys):'Нет'],
   ['Возрастает'+(special?' (в окне)':''),model.flat?'Постоянна':special?bandText(monotonic,1,fm):intervalsText(model.increasing)],
   ['Убывает'+(special?' (в окне)':''),model.flat?'Постоянна':special?bandText(monotonic,-1,fm):intervalsText(model.decreasing)],
   ['Положительна'+(periodic?' (в окне)':''),signText(model,globalSigns,1,fm)],
   ['Отрицательна'+(periodic?' (в окне)':''),signText(model,globalSigns,-1,fm)],
   ['Экстремумы',model.flat?'Все допустимые точки':extrema.length?extrema.join('; '):'Нет'],
   ['Глобальные значения',extremaGlobal],['Чётность',model.parity],['Симметрия',sym.join('; ')||'Нет выделенной оси или центра'],
   ['Период',periodic?fm(model.periodic):model.periodic||'Нет'],['Ограниченность',bounds],
   ['Непрерывность',model.breakReason||'Непрерывна на каждом промежутке D'+(model.poleSeries.length?' (между асимптотами)':'')],
   ['Асимптоты',asymptotes.length?asymptotes.join('; '):'Нет'],
   ...(model.compare?[['Пересечения с другим графиком',model.zerosOfDifference.map(x=>fmtCoord(x,x*x)).join('; ')||'Нет']]:[]),
   ...(model.tangent?[['Касательная',model.tangent,'tex']]:[])
  ];
 }
 function unboundedSigns(model){
  const cuts=[-inf,...ordered([...endpoints(model.domain),...model.roots,...model.breaks]),inf];
  const fn=model.fn;
  return cuts.slice(1).map((b,i)=>{
   const a=cuts[i];
   const x=!Number.isFinite(a)?!Number.isFinite(b)?0:b-Math.max(1,Math.abs(b)*.1):
    !Number.isFinite(b)?a+Math.max(1,Math.abs(a)*.1):(a+b)/2;
   const y=fn(x);
   return {a,b,value:!findInSet(x,model.domain)&&!model.trig?NaN:Math.sign(y)};
  });
 }
 function tableRows(model){
  const xs=ordered([...model.samples,...model.roots.filter(x=>Math.abs(x)<20),...model.extrema.map(e=>e.x)]).slice(0,12);
  return xs.map(x=>[x,model.fn(x)]);
 }
 const W=540,H=380,leftMargin=42,topMargin=26,rightMargin=512,bottom=342;
 function plotGeometry(span){return {lo:-span,hi:span,ylo:-span*.7,yhi:span*.7};}
 function gridInterval(width){
  const scale=10**Math.floor(Math.log10(width/7));
  return ([1,2,5,10].find(factor=>scale*factor>=width/9)||10)*scale;
 }
 function graphic(model,state={}){
  const span=Number(state.span)||6,step=state.step??-1,flags=new Set(step<0?state.flags||[]:[]),selected=state.selected;
  const G=state.window||plotGeometry(span),{lo,hi,ylo,yhi}=G;
  const xpos=x=>leftMargin+(x-lo)*(rightMargin-leftMargin)/(hi-lo);
  const ypos=y=>topMargin+(yhi-y)*(bottom-topMargin)/(yhi-ylo);
  const pos=(x,y)=>[xpos(x).toFixed(2),ypos(y).toFixed(2)];
  const line=(x,y,u,v,cls)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" class="${cls}"/>`;
  // Reserve space in viewBox units at the largest mobile label size. Graphs
  // are also rendered offline and in Node, so placement cannot require a DOM.
  const occupied=[];
  const abscissa=model.trig?angle:format,ordinate=model.id.startsWith('arc')?angle:format;
  function text(x,y,label,cls='fg-label',optional=false){
   const below=cls.startsWith('fg-tick')||cls==='fg-origin';
   const width=[...label].reduce((w,char)=>w+(' ;,.()'.includes(char)?11:char==='−'?25:20),0);
   const left=cls.startsWith('fg-tick')?x-width/2:cls==='fg-units'||cls==='fg-y-tick'?x-width:x;
   const baseline=y+(below?33:0);
   const rect={left,right:left+width,top:baseline-27,bottom:baseline+8};
   if(optional&&(rect.left<1||rect.right>W-1||rect.top<0||rect.bottom>H||
    occupied.some(r=>rect.left<r.right&&rect.right>r.left&&rect.top<r.bottom&&rect.bottom>r.top)))return '';
   occupied.push(rect);
   return `<text x="${x}" y="${y}" class="${cls}"${below?' dy="1.1em"':''}>${escape(label)}</text>`;
  }
  function annotation(x,y,label){
   for(const dy of [-10,34]){
    const placed=text(x+10,y+dy,label,'fg-label',true)||text(x-10,y+dy,label,'fg-units',true);
    if(placed)return placed;
   }
   return '';
  }
  const zeroX=lo<=0&&hi>=0,zeroY=ylo<=0&&yhi>=0;
  const ticks=state.window&&!model.trig?gridInterval(hi-lo):model.trig?Math.PI/(span<=8?2:1):span<4?1:span<9?2:span<14?3:5;
  const safeTicks=model.trig&&ticks<(hi-lo)/14?Math.PI*Math.ceil((hi-lo)/(14*Math.PI)):ticks;
  // The screen can be much narrower than the 540-unit viewBox. Thin only
  // crowded captions on small screens, keeping the grid and hit testing intact.
  let grid='';
  const tickY=zeroY?ypos(0):bottom;
  const labelX=zeroX?xpos(0):leftMargin;
  const crowded=(rightMargin-leftMargin)*safeTicks/(hi-lo)<(model.trig?120:65);
  for(let n=Math.ceil(lo/safeTicks);n<=Math.floor(hi/safeTicks);n++){
   const x=n*safeTicks,s=xpos(x);
   grid+=line(s,topMargin,s,bottom,'fg-grid');
   if(n||!zeroX||!zeroY){
    const value=model.trig?angle(x):format(x);
    const minor=crowded&&n%2?' fg-minor':'';
    grid+=text(s,tickY,value,'fg-tick'+minor);
   }
  }
  const yt=state.window?gridInterval(yhi-ylo):span<5?1:span<10?2:span<15?3:5;
  for(let n=Math.ceil(ylo/yt);n<=Math.floor(yhi/yt);n++){
   const y=n*yt,s=ypos(y);grid+=line(leftMargin,s,rightMargin,s,'fg-grid');
   if(n||!zeroX||!zeroY)grid+=text(labelX<92?labelX+7:labelX-7,s+4,format(y),labelX<92?'fg-label':'fg-y-tick');
  }
  if(zeroY)grid+=line(leftMargin,ypos(0),rightMargin,ypos(0),'fg-axis');
  if(zeroX)grid+=line(xpos(0),topMargin,xpos(0),bottom,'fg-axis');
  grid+=text(rightMargin+6,tickY+4,'x')+text(labelX+8,topMargin,'y');
  if(zeroX&&zeroY)grid+=text(labelX+8,tickY,'0','fg-origin');
  if(model.trig)grid+=text(rightMargin-4,tickY>bottom-40?topMargin:bottom+27,'x в радианах','fg-units');
  const {roots,breaks}=rootsAndBranches(model,lo,hi);
  function path(fn,a,b,extra=[]){
   if(b<=a)return '';
   const cuts=ordered([a,b,...[...breaks,...extra].filter(x=>x>a&&x<b)]);
   let path='';
   for(let j=1;j<cuts.length;j++){
    const u=cuts[j-1],v=cuts[j];let drawing=false;
    const steps=Math.max(25,Math.ceil(360*(v-u)/(hi-lo)));
    const limitedLeft=breaks.some(x=>close(x,u))||extra.some(x=>close(x,u));
    const limitedRight=breaks.some(x=>close(x,v))||extra.some(x=>close(x,v));
    for(let i=0;i<=steps;i++){
     if((i===0&&limitedLeft)||(i===steps&&limitedRight))continue;
     const x=u+(v-u)*i/steps,y=fn(x);
     if(!Number.isFinite(y)||y<ylo||y>yhi){drawing=false;continue;}
     path+=(drawing?'L':'M')+pos(x,y).join(' ');
     drawing=true;
    }
   }
   return path;
  }
  const showCurve=step<0||step>=(model.id==='quadratic'?8:4);
  const showOther=showCurve&&model.original;
  const curves=(showCurve?`<path class="fg-curve" d="${path(model.fn,lo,hi)}"/>`:'')+
   (showOther?`<path class="fg-original" d="${path(model.original,lo,hi,model.originalBreaks)}"/>`:'');
  let highlights='';
  const spans=[['positive','fg-positive',1],['negative','fg-negative',-1],['up','fg-up',1],['down','fg-down',-1]];
  if(showCurve)for(const [flag,cls,sign] of spans){
   if(!flags.has(flag))continue;
   const bands=flag==='up'||flag==='down'?monotonicBands(model,lo,hi):signedBands(model,lo,hi,Boolean(model.compare));
   for(const {a,b,value} of bands)if(value===sign)highlights+=`<path class="${cls}" d="${path(model.fn,a,b)}"/>`;
  }
  function mark(x,y,label,cls='',open=false,coordinate=false){
   if(!Number.isFinite(x)||!Number.isFinite(y)||x<lo||x>hi||y<ylo||y>yhi)return '';
   const [px,py]=pos(x,y);
   const id=escape(label+' '+fmtCoord(x,y));
   const shape=cls==='fg-extremum'?`<rect x="${Number(px)-3.5}" y="${Number(py)-3.5}" width="7" height="7" transform="rotate(45 ${px} ${py})"/>`:
    `<circle cx="${px}" cy="${py}" r="${cls==='fg-selected'?6:4}" class="${open?'fg-open':''}"/>`;
   const caption=coordinate&&(x!==0||y!==0)?annotation(+px,+py,'('+abscissa(x)+'; '+ordinate(y)+')'):'';
   return `<g class="fg-point ${cls}"><title>${id}</title>${shape}${caption}</g>`;
  }
  let overlay='';
  if(step<0||step>=(model.id==='quadratic'?7:3))for(const point of model.markers||[])overlay+=mark(point.x,point.y,point.label,point.independent?'fg-selected':'',point.open,point.independent);
  if(flags.has('roots')||step>=(model.id==='quadratic'?4:2)){
   for(const x of roots)overlay+=mark(x,0,'Нуль','fg-root');
   if(model.allZeros)overlay+=line(leftMargin,ypos(0),rightMargin,ypos(0),'fg-zero-axis');
  }
  if(flags.has('extrema')||model.id==='quadratic'&&step>=2){
   const extrema=[...model.extrema,...(model.extremaSeries||[]).flatMap(entry=>inSeries(entry.series,lo,hi).map(x=>({x,y:entry.y,kind:entry.kind})))];
   for(const item of extrema)overlay+=mark(item.x,item.y,item.kind,'fg-extremum',false,extrema.length<5);
  }
  if(flags.has('asymptotes')){
   for(const item of [...model.asymptotes,...model.poleSeries.flatMap(s=>inSeries(s,lo,hi).map(value=>({axis:'x',value})))]){
    if(item.axis==='diagonal'){
     overlay+=line(xpos(ylo),ypos(ylo),xpos(yhi),ypos(yhi),'fg-asymptote');
    }else if(item.axis==='x'&&item.value>=lo&&item.value<=hi){
     const x=xpos(item.value),label='x = '+abscissa(item.value);
     overlay+=`<g><title>${escape(label)}</title>${line(x,topMargin,x,bottom,'fg-asymptote')}${annotation(x,topMargin+15,label)}</g>`;
    }else if(item.axis==='y'&&item.value>=ylo&&item.value<=yhi){
     const y=ypos(item.value),label='y = '+ordinate(item.value);
     overlay+=`<g><title>${escape(label)}</title>${line(leftMargin,y,rightMargin,y,'fg-asymptote')}${annotation(rightMargin,y,label)}</g>`;
    }
   }
  }
  if(flags.has('symmetry')||model.id==='quadratic'&&step>=3){
   for(const item of model.symmetry)if(item.center)overlay+=mark(...item.center,item.label,'fg-selected');
   else if(item.value>=lo&&item.value<=hi)overlay+=line(xpos(item.value),topMargin,xpos(item.value),bottom,'fg-symmetry');
  }
  if(flags.has('domain')||flags.has('range')){
   const horizontal=flags.has('domain'), vertical=flags.has('range');
   if(horizontal)for(const [a,b,ac,bc] of model.domain){
    const u=Math.max(lo,a),v=Math.min(hi,b);
    if(u<=v)overlay+=line(xpos(u),bottom+10,xpos(v),bottom+10,'fg-domain');
    if(Number.isFinite(a)&&u===a)overlay+=`<circle class="fg-axis-end ${ac?'':'fg-open'}" cx="${xpos(a)}" cy="${bottom+10}" r="3"/>`;
    if(Number.isFinite(b)&&v===b)overlay+=`<circle class="fg-axis-end ${bc?'':'fg-open'}" cx="${xpos(b)}" cy="${bottom+10}" r="3"/>`;
   }
   if(horizontal)for(const x of breaks)if(model.poleSeries.length)overlay+=`<circle class="fg-axis-end fg-open" cx="${xpos(x)}" cy="${bottom+10}" r="4"/>`;
   if(vertical)for(const [a,b,ac,bc] of model.range){
    const u=Math.max(ylo,a),v=Math.min(yhi,b),x=leftMargin-13;
    if(u<=v)overlay+=line(x,ypos(u),x,ypos(v),'fg-range');
    if(Number.isFinite(a)&&u===a)overlay+=`<circle class="fg-axis-end ${ac?'':'fg-open'}" cx="${x}" cy="${ypos(a)}" r="3"/>`;
    if(Number.isFinite(b)&&v===b)overlay+=`<circle class="fg-axis-end ${bc?'':'fg-open'}" cx="${x}" cy="${ypos(b)}" r="3"/>`;
   }
  }
  if(step===(model.id==='quadratic'?5:2)||step===(model.id==='quadratic'?6:3)){
   const y=model.fn(0);overlay+=mark(0,y,'Пересечение Oy','fg-root',false,true);
  }
  if(step>=0&&step>=(model.id==='quadratic'?7:3))for(const [x,y] of tableRows(model))overlay+=mark(x,y,'Точка таблицы');
  if(Number.isFinite(selected)){
   const y=model.fn(selected);
   if(Number.isFinite(y))overlay+=mark(selected,y,'Выбранная точка','fg-selected',false,true);
  }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escape(model.label)}. Координатная сетка, график и ключевые точки." tabindex="0" data-fg-plot>${grid}${curves}${highlights}${overlay}</svg>`;
 }
 function pointFromPlot(plot,clientX,lo,hi){
  const box=plot.getBoundingClientRect(),at=(clientX-box.left)*W/box.width;
  return at>=leftMargin&&at<=rightMargin?lo+(at-leftMargin)*(hi-lo)/(rightMargin-leftMargin):null;
 }
 function authoredSteps(model){
  if(model.id==='quadratic'){
   const {p,h,v,d,roots}=model;
   return [
    ['Направление ветвей','Уточняем знак a: '+(p.a>0?'ветви направлены вверх.':'ветви направлены вниз.')],
    ['Абсцисса вершины','Делим −b на 2a. Получаем x = '+format(h)+'.'],
    ['Ордината вершины','Подставляем найденную абсциссу в формулу. Вершина '+fmtCoord(h,v)+'.'],
    ['Ось симметрии','Проводим вертикальную прямую через вершину: x = '+format(h)+'.'],
    ['Корни','Дискриминант равен '+format(d)+'. '+(roots.length?'Нули: '+roots.map(format).join('; ')+'.':'Действительных нулей нет.')],
    ['Пересечение с Oy','При x = 0 остаётся c. Точка '+fmtCoord(0,p.c)+'.'],
    ['Таблица','Берём пары равноудалённых от вершины абсцисс: значения в каждой паре равны.'],
    ['Нанесение точек','Отмечаем рассчитанные точки и сверяем их симметрию.'],
    ['Парабола','Через точки проходит плавная кривая, все её значения согласованы с формулой.'],
    ['Исследование','Читаем график слева направо. По вершине определяем изменение монотонности и экстремум.']
   ];
  }
  return [
   ['Формула и область определения','Проверь, при каких x выражение определено. '+properties(model)[0][1]+'.'],
   ['Ключевые ограничения',model.breaks.length||model.poleSeries.length?'Отметь границы ветвей. График нельзя соединять через исключённые точки.':
    'Определи особенности: направление изменения, симметрию и значения на границах.'],
   ['Пересечения','Нули функции лежат на Ox. На Oy подставь x = 0, если это разрешено.'],
   ['Таблица и точки','Подставь несколько допустимых значений в формулу. Отметь полученные точки.'],
   ['Построение','Проведи каждую ветвь через её точки, не нарушая область определения и границы.'],
   ['Проверка','Сверь график с таблицей, промежутками знака и изменениями функции.']
  ];
 }
 const highlights={up:'↗ Возрастание',down:'↘ Убывание',positive:'+ Положительные',negative:'− Отрицательные',
  domain:'D · область определения',range:'E · область значений',roots:'○ Нули',extrema:'◆ Экстремумы',
  asymptotes:'⋯ Асимптоты',symmetry:'┆ Симметрия'};
 const workedCache=new Map();
 const presets={
  linear:[{k:0,b:2},{k:-3,b:6},{k:.5,b:-1},{k:4,b:0},{k:-1,b:0}],
  quadratic:[{a:1,b:-4,c:3},{a:-1,b:6,c:-5},{a:2,b:4,c:2},{a:1,b:2,c:5},{a:-2,b:0,c:8}],
  reciprocal:[{k:6,h:0,v:0},{k:-4,h:0,v:0},{k:2,h:1,v:3},{k:-3,h:-2,v:1},{k:4,h:2,v:-2}],
  sqrt:[{a:1,h:0,v:0},{a:-2,h:1,v:4},{a:1,h:-3,v:-2},{a:2,h:2,v:1},{a:-1,h:0,v:-2}],
  power:[{n:3},{n:4},{n:-2},{n:-3},{n:5}],
  radical:[{p:1,q:2},{p:1,q:3},{p:2,q:3},{p:-1,q:2},{p:-2,q:3}],
  absolute:[{a:1,h:2,v:-3},{a:1,h:-1,v:-2},{a:-1,h:0,v:4},{a:2,h:3,v:1},{a:-2,h:-1,v:0}],
  piece:[{s:0,a:1,b:0},{s:1,a:0,b:3},{s:-1,a:3,b:3},{s:2,a:-2,b:-4},{s:0,a:0,b:-1}],
  exponential:[{base:2,A:1,h:0,v:0},{base:.5,A:1,h:0,v:0},{base:2,A:1,h:0,v:-4},{base:3,A:1,h:0,v:2},{base:2,A:-1,h:0,v:8}],
  logarithm:[{base:2,A:1,h:0,v:0},{base:.5,A:1,h:0,v:0},{base:2,A:1,h:3,v:1},{base:3,A:1,h:-2,v:-1},{base:2,A:-2,h:1,v:4}],
  sin:[{A:1,B:1,h:0,v:0},{A:2,B:2,h:0,v:1},{A:-1,B:1,h:0,v:0},{A:3,B:.5,h:1,v:-2},{A:1,B:2,h:-1,v:3}],
  cos:[{A:1,B:1,h:0,v:0},{A:3,B:.5,h:0,v:-2},{A:-2,B:2,h:0,v:1},{A:1,B:2,h:1,v:0},{A:2,B:1,h:0,v:3}],
  tan:[{A:1,B:1,h:0,v:0},{A:1,B:2,h:0,v:0},{A:-1,B:1,h:0,v:1},{A:2,B:.5,h:1,v:0},{A:1,B:-2,h:0,v:-1}],
  cot:[{A:1,B:1,h:0,v:0},{A:2,B:2,h:0,v:0},{A:-1,B:1,h:0,v:1},{A:1,B:.5,h:1,v:0},{A:1,B:-2,h:0,v:-1}],
  transform:[{mode:0,A:-2,B:1,h:-3,v:1},{mode:0,A:1,B:2,h:1,v:2},{mode:1,A:1,B:1,h:0,v:-4},
   {mode:2,A:1,B:1,h:2,v:-1},{mode:3,A:2,B:1,h:1,v:3}],
  compare:[{k:2,b:3},{k:1,b:2},{k:0,b:4},{k:2,b:-1},{k:0,b:-1}],
  derivative:[{k:3,t:0},{k:0,t:0},{k:12,t:2},{k:-3,t:1},{k:6,t:-2}],
  rational:[{a:2,b:1,c:1,d:-1},{a:2,b:-2,c:1,d:-1},{a:-1,b:3,c:1,d:2},{a:4,b:0,c:2,d:0},{a:1,b:4,c:-2,d:2}]
 };
 const goals=[
  {title:'Построй график и укажи пересечения с осями',keys:['Нули и пересечения с Ox','Пересечение с Oy'],method:'Выбери удобные абсциссы, подставь их в формулу. Для Ox реши y = 0, для Oy проверь допустимость x = 0.'},
  {title:'Определи область определения и область значений',keys:['Область определения D','Область значений E'],method:'Сначала исключи недопустимые аргументы. Затем проверь, какие значения высоты действительно принимаются, включая границы.'},
  {title:'Найди участки возрастания и убывания',keys:['Возрастает','Убывает','Асимптоты'],method:'Читай слева направо. Разделяй график на интервалы у экстремумов и запрещённых аргументов.'},
  {title:'Исследуй знак и экстремумы',keys:['Положительна','Отрицательна','Экстремумы'],method:'Нули и разрывы разделяют области знака. Для экстремума сравни значения по обе стороны либо на границе области.'},
  {title:'Сравни коэффициенты, симметрию и период',keys:['Чётность','Симметрия','Период','Асимптоты'],method:'Проследи, куда переходят опорные точки, и проверь отражение или повторение по формуле. Отдельно укажи, какие свойства отсутствуют.'}
 ];
 function windowFor(model){
  return Math.min(20,Math.max(model.trig?8:6,...model.extrema.map(x=>Math.abs(x.x)+2),...model.roots.filter(x=>Math.abs(x)<20).map(x=>Math.abs(x)+2)));
 }
 function exampleList(id,practice,math){
  const cases=presets[id];
  if(!cases)return '';
  const key=id+':'+Number(practice);
  if(workedCache.has(key))return workedCache.get(key);
  const compareGoals=[
   'Реши уравнение f(x) = g(x) по пересечениям',
   'Реши систему y = f(x), y = g(x) и запиши обе координаты',
   'Реши неравенство f(x) > g(x)',
   'Реши неравенство f(x) ≤ g(x) и включи точки равенства',
   'Подбери свободный член прямой, чтобы она касалась параболы'
  ];
  const html=cases.map((_,i)=>{
   const inverse=i===4&&(id==='linear'||id==='quadratic');
   const chosen=goals[i];
   const goal=id==='compare'?{...chosen,title:compareGoals[i],method:i===4?
    'Приравняй правые части. Для касания дискриминант уравнения x² − kx − b = 0 должен равняться нулю.':
    'Найди общие точки на одном рисунке. При неравенстве сравни высоты на каждом промежутке и отдельно проверь равенство на границах.'}:
    inverse?{...chosen,title:'Восстанови формулу по опорным точкам графика',method:id==='linear'?
     'Найди наклон как отношение приращений, затем прочитай ординату при x = 0.':
     'Возьми координаты вершины h и v. В формулах y = a(x − h)² + v подстановка ещё одной точки определяет a.'}:chosen;
   const offset=practice?(i+2)%cases.length:i;
   const source={...cases[offset]};
   if(practice){
    // Use different data while preserving the type of exercise (e.g. the constant case).
    if(id==='linear')source.b+=1;
    else if(id==='quadratic')source.c+=2;
    else if(['sqrt','absolute','transform','exponential','logarithm','sin','cos','tan','cot','reciprocal'].includes(id))source.v+=1;
    else if(id==='compare')source.b-=2;
    else if(id==='piece')source.s+=1;
    else if(id==='derivative')source.t+=1;
    else if(id==='power')source.n=source.n>0?source.n+2:source.n-2;
    else if(id==='radical')source.q+=2;
    else if(id==='rational')source.b+=2;
   }
   if(id==='compare'&&i===4)source.b=-source.k*source.k/4;
   if(inverse&&id==='linear'&&source.k===0)source.k=-1;
   const model=modelFor(id,source),span=windowFor(model),props=properties(model,span);
   let answer=props.filter(([name])=>goal.keys.some(key=>name.startsWith(key)));
   if(id==='compare'){
    const difference=quadratic(1,-model.p.k,-model.p.b),xs=model.zerosOfDifference;
    const signs=unboundedSigns({...model,...difference});
    const interval=i===2?signText(difference,signs,1,format):xs.length===2?intervalsText([closed(...xs)]):
     xs.length===1?'{'+format(xs[0])+'}':'Нет решений';
    const coordinates=xs.map(x=>fmtCoord(x,x*x)).join('; ')||'Нет решений';
    const value=i===0?xs.map(format).join('; ')||'Нет решений':i===1?coordinates:i<4?interval:
     'b = '+format(-(model.p.k**2)/4)+'; касание '+coordinates;
    answer=[['Ответ',value]];
   }
   const plot=`<figure class="fg-worked-graph">${graphic(model,{span,flags:['roots','extrema','asymptotes']})}
       <figcaption>${escape(model.label)} · график по формуле</figcaption></figure>`;
   const solution=`<p><strong>Как решать.</strong> ${escape(goal.method)}</p>
     ${inverse?'<p><strong>Ответ.</strong></p>'+math(model.formula):''}${id==='compare'&&i===4?math(model.formula):''}
     ${inverse?'':tableHtml(model)+plot}
     <dl class="fg-properties">${answer.map(([name,value])=>`<dt>${escape(name)}</dt><dd>${escape(value)}</dd>`).join('')}</dl>`;
   let question=math(model.formula);
   if(inverse)question=plot+tableHtml(model);
   if(id==='compare'&&i===4)question=math('y=x^2,\\quad y='+(model.p.k?coef(model.p.k,'x')+'+':'')+'b');
   return `<section class="study-entry fg-worked" data-graph-example="${practice?'practice':'worked'}">
     <h4>${practice?'Задание':'Разбор'} ${i+1} · ${escape(goal.title)}</h4>
     <div>${question}${practice?studyAnswers(solution,'Показать решение и ответ'):solution}</div></section>`;
  }).join('');
  workedCache.set(key,html);
  return html;
 }
 function tableHtml(model){
  return `<div class="fg-table" tabindex="0" role="region" aria-label="Таблица значений"><table><thead><tr><th scope="col">x</th><th scope="col">y</th></tr></thead>
  <tbody>${tableRows(model).map(([x,y])=>`<tr><th scope="row">${escape(model.trig?angle(x):format(x))}</th><td>${Number.isFinite(y)?escape(format(y)):'Не определено'}</td></tr>`).join('')}</tbody></table></div>`;
 }
 const instances=new WeakMap();
 function newState(id){return {id,p:defaults(id),span:6,step:-1,flags:['roots','extrema','asymptotes'],selected:null};}
 function controls(id,p){
  return options[id].map(o=>o.name==='mode'?
   `<label class="fg-pair">Вид преобразования<select data-fg-number="mode">${['Сдвиг, отражение и масштаб','Модуль значения |f(x)|','Модуль аргумента f(|x|)','Гипербола','Нечётный исходный график x³ + x'].map((name,i)=>`<option value="${i}" ${i===p.mode?'selected':''}>${name}</option>`).join('')}</select></label>`:
   o.name==='side'?`<label class="fg-pair">Ветвь<select data-fg-number="side">
    <option value="1" ${p.side===1?'selected':''}>Правая</option>
    <option value="-1" ${p.side===-1?'selected':''}>Левая</option></select></label>`:
   `<div class="fg-pair"><span>${escape(o.label)}</span>
    <input type="range" min="${o.min}" max="${o.max}" step="${o.step}" value="${p[o.name]}" data-fg-range="${o.name}" aria-label="${escape(o.label)}, ползунок">
    <input type="number" inputmode="decimal" min="${o.min}" max="${o.max}" step="${o.step}" value="${p[o.name]}" data-fg-number="${o.name}" aria-label="${escape(o.label)}, значение"></div>`).join('');
 }
 function results(state){
  const model=modelFor(state.id,state.p),steps=authoredSteps(model),i=state.step;
  const formula=zvMath.block({tex:model.formula});
  const detail=properties(model,state.span);
  const position=Number.isFinite(state.selected)?
   (Number.isFinite(model.fn(state.selected))?fmtCoord(state.selected,model.fn(state.selected)):'При выбранном x значение не определено.'):
   'Коснись графика или выбери точку стрелками.';
  const graph=graphic(model,state);
  const step=i>=0?`<div class="fg-step-card" data-study-voice-step>
    <strong>Шаг ${i+1} из ${steps.length}. ${escape(steps[i][0])}</strong>
    <p>${escape(steps[i][1])}</p></div>`:'';
  return `${formula}<div class="fg-layout"><div><div class="fg-coordinate-chart">${graph}</div><p class="fg-selection" aria-live="polite">${escape(position)}</p>${model.mapping?`<p class="fg-selection">${escape(model.mapping)}</p>`:''}
   <div class="fg-legend"><span>━━ График функции</span>${model.original?'<span>┄┄ Исходный, сравниваемый график или касательная</span>':''}
   ${state.flags.map(flag=>`<span>${escape(highlights[flag])}</span>`).join('')}</div>
   ${step}<div class="fg-actions">
   ${i<0?'<button type="button" class="btn primary" data-fg-action="guide">Построить график вместе</button>':
    `<button type="button" class="btn" data-fg-action="back" ${i===0?'disabled':''}>Назад</button>
     <button type="button" class="btn primary" data-fg-action="forward">${i===steps.length-1?'Завершить':'Дальше'}</button>
     <button type="button" class="btn" data-fg-action="restart">Сначала</button>`}</div></div>
   <div><details class="fg-output-section" ${i===6||i===7?'open':''}><summary>Таблица значений</summary>${tableHtml(model)}</details>
   <details class="fg-output-section"><summary>Свойства функции</summary>
   <div data-study-voice-properties="Свойства функции. ${escape(model.label)}">
   <dl class="fg-properties">${detail.map(([key,value,type])=>`<div><dt>${escape(key)}</dt><dd>${type==='tex'?zvMath.block({tex:value}):escape(value)}</dd></div>`).join('')}</dl>
   </div></details></div></div>`;
 }
 function markup(types,key){
  const id=types[0],state=newState(id);
  const typeControl=types.length>1?`<label>Вид графика <select data-fg-type>${types.map(name=>`<option value="${name}">${escape(labels[name])}</option>`).join('')}</select></label>`:'';
  return `<section class="fg-widget stack" data-fg-key="${escape(key)}" data-fg-id="${id}">
   <div class="fg-toolbar">${typeControl}<label>Масштаб <input type="range" min="2" max="20" step="1" value="6" data-fg-scale aria-label="Масштаб графика"></label>
   <button type="button" class="btn" data-fg-action="reset">Сбросить</button></div>
   <details class="fg-controls-panel"><summary>Коэффициенты и свойства</summary>
   <div class="fg-coefficients" data-fg-coefficients>${controls(id,state.p)}</div>
   <p role="status" class="fg-status" data-fg-status></p>
   <fieldset class="fg-flags"><legend>Показать на графике</legend>${Object.entries(highlights).map(([flag,label])=>
    `<label><input type="checkbox" data-fg-flag="${flag}" ${state.flags.includes(flag)?'checked':''}> ${escape(label)}</label>`).join('')}</fieldset>
   </details><div data-fg-results>${results(state)}</div>
   </section>`;
 }
 function selectCoordinate(widget, plot, state, focus=false){
  const model=modelFor(state.id,state.p);
  const y=model.fn(state.selected);
  const readout=widget.querySelector('.fg-selection[aria-live]');
  plot.outerHTML=graphic(model,state);
  if(readout)readout.textContent=Number.isFinite(y)?fmtCoord(state.selected,y):'При выбранном x значение не определено.';
  if(focus)widget.querySelector('[data-fg-plot]')?.focus({preventScroll:true});
 }
 function hydrate(){
  document.addEventListener('input',event=>{
   const field=event.target,widget=field.closest('[data-fg-key]');
   if(!widget)return;
   if(field.matches('[data-fg-scale]')){const state=get(widget);state.span=Number(field.value);update(widget,state);}
   if(field.matches('[data-fg-range]'))changeValue(widget,field,field.dataset.fgRange);
  });
  document.addEventListener('change',event=>{
   const field=event.target,widget=field.closest('[data-fg-key]');
   if(!widget)return;
   const state=get(widget);
   if(field.matches('[data-fg-number]'))changeValue(widget,field,field.dataset.fgNumber);
   if(field.matches('[data-fg-flag]')){
    const flag=field.dataset.fgFlag;
    state.flags=[...new Set(field.checked?[...state.flags,flag]:state.flags.filter(x=>x!==flag))];update(widget,state);
   }
   if(field.matches('[data-fg-type]')&&Object.hasOwn(options,field.value))reset(widget,field.value);
  });
  document.addEventListener('click',event=>{
   const node=event.target.closest('[data-fg-action],[data-fg-plot]'),widget=node?.closest('[data-fg-key]');
   if(!widget)return;
   const state=get(widget),action=node.dataset.fgAction;
   if(action==='reset'){reset(widget,state.id);return;}
   if(node.matches('[data-fg-plot]')){
    const rect=node.getBoundingClientRect(),xo=(event.clientX-rect.left)*W/rect.width;
    if(xo>=leftMargin&&xo<=rightMargin){state.selected=(2*(xo-leftMargin)/(rightMargin-leftMargin)-1)*state.span;selectCoordinate(widget,node,state);}
    return;
   }
   if(action==='guide'||action==='restart')state.step=0;
   if(action==='back')state.step=Math.max(0,state.step-1);
   if(action==='forward')state.step=state.step+1>=authoredSteps(modelFor(state.id,state.p)).length?-1:state.step+1;
   update(widget,state,action==='back'&&state.step>0?'[data-fg-action=back]':state.step>=0?'[data-fg-action=forward]':'[data-fg-action=guide]');
  });
  document.addEventListener('keydown',event=>{
   const plot=event.target.closest('[data-fg-plot]'),widget=plot?.closest('[data-fg-key]');
   if(!widget||!['ArrowLeft','ArrowRight'].includes(event.key))return;
   event.preventDefault();
   const state=get(widget),dx=state.span/12*(event.key==='ArrowRight'?1:-1);
   state.selected=Math.max(-state.span,Math.min(state.span,(state.selected??0)+dx));selectCoordinate(widget,plot,state,true);
  });
 }
 function get(widget){
  if(!instances.has(widget))instances.set(widget,newState(widget.dataset.fgId));
  return instances.get(widget);
 }
 function changeValue(widget,field,name){
  const state=get(widget),o=options[state.id].find(value=>value.name===name),value=Number(field.value);
  const hint=widget.querySelector('[data-fg-status]');
  if(!o||field.value===''||!Number.isFinite(value)||value<o.min||value>o.max||o.valid&&!o.valid(value)){
   hint.textContent='Значение вне допустимого диапазона для этого коэффициента. Предыдущий график сохранён.';
   field.setAttribute('aria-invalid','true');
   return;
  }
  hint.textContent='';
  state.p[name]=value;
  widget.querySelectorAll(`[data-fg-number="${name}"],[data-fg-range="${name}"]`).forEach(control=>{
   control.value=value;control.removeAttribute('aria-invalid');
  });
  update(widget,state);
 }
 function reset(widget,id){
  const state=newState(id);
  instances.set(widget,state);
  widget.querySelector('[data-fg-coefficients]').innerHTML=controls(id,state.p);
  widget.querySelector('[data-fg-scale]').value=state.span;
  widget.querySelector('[data-fg-status]').textContent='';
  widget.querySelectorAll('[data-fg-flag]').forEach(x=>{x.checked=state.flags.includes(x.dataset.fgFlag);});
  update(widget,state);
 }
 function update(widget,state,focus){
  const target=widget.querySelector('[data-fg-results]');
  if(target.contains(ruleVoiceJob?.source))stopRuleVoice();
  const open=[...target.querySelectorAll('.fg-output-section')].map(item=>item.open);
  target.innerHTML=results(state);
  [...target.querySelectorAll('.fg-output-section')].forEach((item,i)=>{if(open[i])item.open=true;});
  if(focus)target.querySelector(focus)?.focus({preventScroll:true});
 }
 return Object.freeze({labels,options,defaults,modelFor,recognizeFormula,rootsAndBranches,properties,tableRows,tableHtml,graphic,pointFromPlot,controls,markup,authoredSteps,exampleList,hydrate});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FunctionGraphs;
