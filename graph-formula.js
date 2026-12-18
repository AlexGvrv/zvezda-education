/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.103 */
'use strict';

const GraphFormula = (() => {
 const constants={pi:Math.PI,e:Math.E};
 const safeTan=x=>Math.abs(Math.cos(x))<1e-12?NaN:Math.tan(x);
 const safeCot=x=>Math.abs(Math.sin(x))<1e-12?NaN:1/Math.tan(x);
 const functions={
  sqrt:[1,Math.sqrt],cbrt:[1,Math.cbrt],root:[2,(n,x)=>!Number.isInteger(n)||n<2||n>99?NaN:
   x<0&&n%2?-Math.pow(-x,1/n):Math.pow(x,1/n)],
  abs:[1,Math.abs],sin:[1,Math.sin],cos:[1,Math.cos],tan:[1,safeTan],cot:[1,safeCot],
  asin:[1,Math.asin],acos:[1,Math.acos],atan:[1,Math.atan],acot:[1,x=>Math.atan2(1,x)],
  ln:[1,Math.log],log:[1,x=>Math.log10(x)],exp:[1,Math.exp],
  floor:[1,Math.floor],ceil:[1,Math.ceil],sign:[1,Math.sign],min:[2,Math.min],max:[2,Math.max],
  sinh:[1,Math.sinh],cosh:[1,Math.cosh],tanh:[1,Math.tanh]
 };
 const aliases={tg:'tan',ctg:'cot',arcsin:'asin',arccos:'acos',arctan:'atan',arctg:'atan',arccot:'acot',arcctg:'acot'};
 const comparisons=new Set(['<','>','<=','>=','=','==','!=']);
 const operations={'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>b===0?NaN:a/b};
 const compare=(symbol,a,b)=>symbol==='<'?a<b:symbol==='>'?a>b:symbol==='<='?a<=b:symbol==='>='?a>=b:
  symbol==='!='?a!==b:a===b;
 const fail=message=>{throw new Error(message);};
 function tokenize(source){
  const tokens=[];
  const pattern=/\s+|(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?|[a-z][a-z0-9]*|<=|>=|!=|==|[()+*/^;<>|=\-]/igy;
  let index=0;
  while(index<source.length){
   const match=pattern.exec(source);
   if(!match)fail('Проверь знак «'+source[index]+'» в формуле.');
   const token=match[0].toLowerCase();
   index=pattern.lastIndex;
   if(!token.trim())continue;
   if(/^[a-df-wyz]x$/u.test(token)||token==='pix')tokens.push(token.slice(0,-1),'x');
   else tokens.push(token);
  }
  return tokens;
 }
 function splitRows(source){
  const rows=[];
  let start=0,depth=0;
  for(let i=0;i<source.length;i++){
   const char=source[i];
   if(char==='(')depth++;
   if(char===')')depth--;
   if(depth<0)fail('Проверь парность скобок.');
   if((char===';'||char==='\n')&&!depth){
    if(source.slice(start,i).trim())rows.push(source.slice(start,i).trim());
    start=i+1;
   }
  }
  if(depth)fail('Проверь парность скобок.');
  if(source.slice(start).trim())rows.push(source.slice(start).trim());
  return rows;
 }
 function parse(source,condition,parameters){
  const tokens=tokenize(source);
  let index=0;
  const next=()=>tokens[index];
  const take=token=>next()===token&&(index++,true);
  const require=token=>{if(!take(token))fail('Ожидается «'+token+'».');};
  const binary=(op,left,right)=>({op,left,right});
  function atom(){
   const token=next();
   if(take('(')){
    const expr=add();
    require(')');
    return expr;
   }
   if(!token)fail('В формуле пропущено выражение.');
   if(/^[\d.,]/u.test(token)){
    index++;
    const value=Number(token.replace(',','.'));
    if(!Number.isFinite(value))fail('Слишком большое число в формуле.');
    return {value};
   }
   const name=aliases[token]||token;
   if(Object.hasOwn(functions,name)){
    index++;
    require('(');
    const args=[add()];
    if(take(';'))args.push(add());
    require(')');
    if(args.length!==functions[name][0]&&!(name==='log'&&args.length===2))fail('Проверь число аргументов у '+name+'.');
    return {name,args};
   }
   if(token==='x'||Object.hasOwn(constants,token)||/^[a-df-wyz]$/u.test(token)){
    index++;
    if(token!=='x'&&!Object.hasOwn(constants,token))parameters.add(token);
    return {name:token};
   }
   fail('«'+token+'» не распознано. Проверь имя функции или поставь знак умножения.');
  }
  function power(){
   const base=atom();
   return take('^')?binary('^',base,signed()):base;
  }
  function signed(){
   if(take('+'))return signed();
   if(take('-'))return {op:'neg',left:signed()};
   return power();
  }
  function product(){
   let node=signed();
   while(next()==='*'||next()==='/'||/^[\da-z(.]/u.test(next()||'')){
    const op=next()==='*'||next()==='/'?tokens[index++]:'*';
    node=binary(op,node,signed());
   }
   return node;
  }
  function add(){
   let node=product();
   while(next()==='+'||next()==='-')node=binary(tokens[index++],node,product());
   return node;
  }
  const first=add();
  const result=[];
  let left=first;
  if(condition)while(comparisons.has(next())){
   const op=tokens[index++],right=add();
   result.push({op,left,right});
   left=right;
  }
  if(index!==tokens.length)fail('Лишний символ «'+next()+'» в выражении.');
  if(condition&&!result.length)fail('В условии ветви должно быть сравнение, например x < 0.');
  return condition?result:first;
 }
 function show(node){
  if('value' in node){
   const [number,power]=String(node.value).split('e');
   return number.replace('.','{,}')+(power?'\\cdot10^{'+Number(power)+'}':'');
  }
  if(node.args){
   const [a,b]=node.args.map(show);
   if(node.name==='sqrt')return '\\sqrt{'+a+'}';
   if(node.name==='cbrt'||node.name==='root')return '\\sqrt['+(b?a:3)+']{'+(b||a)+'}';
   if(node.name==='abs')return '\\left|'+a+'\\right|';
   if(node.name==='log'&&b)return '\\log_{'+b+'}\\left('+a+'\\right)';
   return '\\operatorname{'+node.name+'}\\left('+a+(b?';'+b:'')+'\\right)';
  }
  if(node.name)return node.name==='pi'?'\\pi':node.name;
  const brackets=n=>n.op&&n.op!=='/'?'\\left('+show(n)+'\\right)':show(n);
  if(node.op==='neg')return '-'+brackets(node.left);
  if(node.op==='/')return '\\frac{'+show(node.left)+'}{'+show(node.right)+'}';
  if(node.op==='^')return '{'+brackets(node.left)+'}^{'+show(node.right)+'}';
  return brackets(node.left)+({'*':'\\cdot ','<=':'\\le ','>=':'\\ge ','!=':'\\ne ','==':'='}[node.op]||node.op)+brackets(node.right);
 }
 function evaluate(node,x,parameters){
  if('value' in node)return node.value;
  if(node.args){
   const args=node.args.map(arg=>evaluate(arg,x,parameters));
   if(!args.every(Number.isFinite))return NaN;
   if(node.name==='log'&&args.length===2)
    return args[0]>0&&args[1]>0&&args[1]!==1?Math.log(args[0])/Math.log(args[1]):NaN;
   return functions[node.name][1](...args);
  }
  if(node.name)return node.name==='x'?x:constants[node.name]??parameters[node.name];
  const a=evaluate(node.left,x,parameters);
  if(node.op==='neg')return -a;
  const b=evaluate(node.right,x,parameters);
  if(!Number.isFinite(a)||!Number.isFinite(b))return NaN;
  if(node.op!=='^')return operations[node.op](a,b);
  if(a===0&&b<=0)return NaN;
  if(a<0&&!Number.isInteger(b)&&node.right.op==='/'){
   let n=evaluate(node.right.left,x,parameters),d=evaluate(node.right.right,x,parameters);
   if(Number.isSafeInteger(n)&&Number.isSafeInteger(d)&&d!==0){
    while(d%2===0&&n%2===0){n/=2;d/=2;}
    if(d%2)return (n%2?-1:1)*Math.pow(-a,b);
   }
  }
  return Math.pow(a,b);
 }
 function polynomial(node,parameters){
  if(node.name==='x'&&!node.args)return [0,1,0];
  if(!node.op&&!node.args){
   const value=evaluate(node,0,parameters);
   return Number.isFinite(value)?[value,0,0]:null;
  }
  if(!node.op)return null;
  const a=polynomial(node.left,parameters);
  if(!a)return null;
  if(node.op==='neg')return a.map(value=>-value);
  const b=polynomial(node.right,parameters);
  if(!b)return null;
  if(node.op==='+')return a.map((value,i)=>value+b[i]);
  if(node.op==='-')return a.map((value,i)=>value-b[i]);
  if(node.op==='/')return b[0]!==0&&!b[1]&&!b[2]?a.map(value=>value/b[0]):null;
  const multiply=(x,y)=>(x[1]*y[2]+x[2]*y[1]||x[2]*y[2])?null:
   [x[0]*y[0],x[0]*y[1]+x[1]*y[0],x[0]*y[2]+x[1]*y[1]+x[2]*y[0]];
  if(node.op==='*')return multiply(a,b);
  return !b[1]&&!b[2]&&b[0]===2?multiply(a,a):!a[1]&&!a[2]&&!b[1]&&!b[2]&&
   Number.isFinite(evaluate(node,0,parameters))?[evaluate(node,0,parameters),0,0]:null;
 }
 function recognize(node,parameters){
  const coefficients=polynomial(node,parameters);
  if(coefficients?.every(Number.isFinite)){
   const [c,b,a]=coefficients;
   return a?{type:'quadratic',a,b,c}:{type:b?'linear':'constant',k:b,b:c};
  }
  let ratio=node,offset=0;
  if(node.op==='+'||node.op==='-'){
   const tail=polynomial(node.right,parameters);
   if(tail&&!tail[1]&&!tail[2]){
    ratio=node.left;offset=node.op==='-'?-tail[0]:tail[0];
   }else if(node.op==='+'){
    const head=polynomial(node.left,parameters);
    if(head&&!head[1]&&!head[2]){ratio=node.right;offset=head[0];}
   }
  }
  if(ratio.op!=='/')return null;
  const top=polynomial(ratio.left,parameters),bottom=polynomial(ratio.right,parameters);
  if(!top||!bottom||top[2]||bottom[2]||!bottom[1])return null;
  const [b,a]=top,[d,c]=bottom;
  if(![a,b,c,d,offset].every(Number.isFinite))return null;
  return {type:'rational',a,b,c,d,offset};
 }
 function collect(node,probes,rules,steps){
  if(node.left)collect(node.left,probes,rules,steps);
  if(node.right)collect(node.right,probes,rules,steps);
  node.args?.forEach(arg=>collect(arg,probes,rules,steps));
  if(node.name==='floor'||node.name==='ceil')steps.push(node);
  if(node.name==='sign')probes.push(node.args[0]);
  if(node.op==='/'){
   probes.push(node.right);
   rules.add('Знаменатели должны отличаться от нуля.');
  }
  if(node.op==='^'){
   probes.push(node.left);
   rules.add('Для степени проверяй знак основания и показатель, особенно у дробных и отрицательных степеней.');
  }
  if(['sqrt','root','ln','log','asin','acos'].includes(node.name)){
   const n=node.name,arg=node.args[n==='root'?1:0];
   probes.push(arg);
   if(n==='asin'||n==='acos'){
    probes.push({op:'-',left:arg,right:{value:1}},{op:'+',left:arg,right:{value:1}});
    rules.add('Аргументы арксинуса и арккосинуса должны лежать в отрезке [−1; 1].');
   }else if(n==='ln'||n==='log')rules.add('Аргумент логарифма положителен. Основание положительно и отлично от единицы.');
   else if(n==='sqrt')rules.add('Выражение под квадратным корнем неотрицательно.');
   else rules.add('Корень чётной степени определён при неотрицательном подкоренном выражении.');
  }
  if(node.name==='tan'||node.name==='cot'){
   probes.push({name:node.name==='tan'?'cos':'sin',args:node.args});
   rules.add(node.name==='tan'?'В точках, где косинус равен нулю, тангенс не определён.':'В точках, где синус равен нулю, котангенс не определён.');
  }
 }
 function compile(input){
  if(input.length>420)fail('Сократи формулу до 420 символов.');
  const source=input.trim().replace(/^(?:y|f\s*\(\s*x\s*\))\s*=\s*/iu,'')
   .replace(/[−–]/gu,'-').replace(/\*\*/gu,'^').replace(/[×·]/gu,'*').replace(/÷/gu,'/')
   .replace(/π/gu,'(pi)').replace(/√\s*\(/gu,'sqrt(').replace(/≤/gu,'<=').replace(/≥/gu,'>=').replace(/≠/gu,'!=')
   .replace(/²/gu,'^2').replace(/³/gu,'^3')
   .replace(/\|([^|]+)\|/gu,'abs($1)');
  const rows=splitRows(source);
  if(!rows.length||rows.length>8)fail('Введи формулу или до восьми строк для кусочной функции.');
  const parameters=new Set(),probes=[],rules=new Set(),steps=[],exact=[];
  const branches=rows.map((row,index)=>{
   const parts=row.split(':');
   if(parts.length>2||rows.length>1&&parts.length!==2)fail('Для каждой ветви укажи «условие: выражение».');
   const [conditionSource,expressionSource]=parts.length===2?parts:['',parts[0]];
   const otherwise=/^(?:иначе|else)$/iu.test(conditionSource.trim());
   if(otherwise&&index!==rows.length-1)fail('Ветвь «иначе» должна быть последней.');
   const condition=conditionSource&&!otherwise?parse(conditionSource,true,parameters):[];
   const expression=parse(expressionSource,false,parameters);
   collect(expression,probes,rules,steps);
   for(const {left,right} of condition){
    if(left.name==='x'&&!left.args)exact.push(right);
    if(right.name==='x'&&!right.args)exact.push(left);
    probes.push({op:'-',left,right});
   }
   return {expression,condition,otherwise};
  });
  if(parameters.size>8)fail('Используй не более восьми буквенных параметров.');
  const parenthesized=branches.length>1||branches[0].condition.length;
  const tex=parenthesized?'y=\\begin{cases}'+branches.map(branch=>show(branch.expression)+'&'+
   (branch.otherwise?'\\text{иначе}':branch.condition.map(show).join(',\\;'))).join('\\\\')+'\\end{cases}':'y='+show(branches[0].expression);
  const coefficients=values=>Object.fromEntries([...parameters].map(name=>[name,Number.isFinite(values[name])?values[name]:1]));
  function use(values={}){
   const p=coefficients(values);
   function branchAt(x){
    return branches.findIndex(branch=>branch.condition.every(({op,left,right})=>{
     const a=evaluate(left,x,p),b=evaluate(right,x,p);
     return Number.isFinite(a)&&Number.isFinite(b)&&compare(op,a,b);
    }));
   }
   return {branchAt,fn:x=>{
    const i=branchAt(x);
    if(i<0)return NaN;
    const value=evaluate(branches[i].expression,x,p);
    return Number.isFinite(value)?value:NaN;
   },probes:probes.map(probe=>x=>evaluate(probe,x,p)),steps:steps.map(step=>x=>evaluate(step,x,p)),
    exact:exact.map(node=>evaluate(node,NaN,p)).filter(Number.isFinite)};
  }
  return {tex,parameters:[...parameters].sort(),rules:[...rules],piecewise:Boolean(parenthesized),use,
   recognize:values=>parenthesized?null:recognize(branches[0].expression,coefficients(values))};
 }
 function findZeros(fn,lo,hi,count=320){
  const points=[];
  let previous=fn(lo),older=NaN;
  const add=x=>{if(!points.some(p=>Math.abs(p-x)<(hi-lo)*1e-7))points.push(x);};
  const dx=(hi-lo)/count;
  for(let i=1;i<=count;i++){
   const x=lo+i*dx,y=fn(x);
   if(Number.isFinite(previous)&&Number.isFinite(y)){
    if(previous===0&&y!==0)add(x-dx);
    if(y===0&&previous!==0)add(x);
    if(Math.sign(previous)*Math.sign(y)<0){
     let a=x-dx,b=x;
     for(let round=0;round<38;round++){
      const m=(a+b)/2,f=fn(m);
      if(!Number.isFinite(f))break;
      if(f===0){a=b=m;break;}
      if(Math.sign(f)===Math.sign(previous))a=m;else b=m;
     }
     const mid=(a+b)/2;
     if(Math.abs(fn(mid))<=1e-7*Math.max(1,Math.min(Math.abs(previous),Math.abs(y))))add(mid);
    }
    if(Number.isFinite(older)&&Math.abs(previous)<Math.min(Math.abs(older),Math.abs(y))&&Math.sign(older)===Math.sign(y)&&previous!==0){
     let a=x-2*dx,b=x;
     for(let round=0;round<36;round++){
      const p=a+(b-a)/3,q=b-(b-a)/3;
      if(Math.abs(fn(p))<Math.abs(fn(q)))b=q;else a=p;
     }
     const mid=(a+b)/2;
     if(Math.abs(fn(mid))<=1e-11*Math.min(Math.abs(older),Math.abs(y)))add(mid);
    }
   }
   older=previous;previous=y;
  }
  return points.sort((a,b)=>a-b);
 }
 function findSteps(fn,lo,hi){
  const changes=[];
  let a=lo,previous=fn(a);
  for(let i=1;i<=360;i++){
   const b=lo+(hi-lo)*i/360,next=fn(b);
   if(Number.isFinite(previous)&&Number.isFinite(next)&&previous!==next){
    let left=a,right=b;
    for(let n=0;n<40;n++){
     const middle=(left+right)/2;
     if(fn(middle)===previous)left=middle;else right=middle;
    }
    changes.push(right);
   }
   a=b;previous=next;
  }
  return changes;
 }
 function inspect(compiled,values,lo,hi){
  const {fn,branchAt,probes,steps,exact}=compiled.use(values);
  const boundaries=[...probes.flatMap(probe=>findZeros(probe,lo,hi)),...steps.flatMap(fn=>findSteps(fn,lo,hi))];
  const size=hi-lo,tolerance=size*1e-7;
  const merged=[...exact,...boundaries.filter(x=>!exact.some(point=>Math.abs(x-point)<tolerance))];
  const cuts=merged.sort((a,b)=>a-b).filter((x,i,all)=>x>=lo&&x<=hi&&(!i||x-all[i-1]>tolerance));
  const markers=[];
  const breaks=[];
  const near=1e-7*size;
  for(const x of cuts){
   const y=fn(x),left=fn(x-near),right=fn(x+near);
   const continuous=Number.isFinite(y)&&[left,right].every(v=>Number.isFinite(v)&&Math.abs(v-y)<=1e-4*Math.max(1,Math.abs(y)));
   if(continuous)continue;
   breaks.push(x);
   if(Number.isFinite(y)&&(!Number.isFinite(left)||!Number.isFinite(right)||branchAt(x-near)!==branchAt(x+near)||
      Math.abs(left-right)>1e-4*Math.max(1,Math.abs(y))))
    markers.push({x,y,label:'Значение на границе'});
   const approaches=[[left,fn(x-2*near)],[right,fn(x+2*near)]];
   for(const [one,two] of approaches)if(Number.isFinite(one)&&Number.isFinite(two)&&
     Math.abs(one-two)<1e-4*Math.max(1,Math.abs(one))&&(!Number.isFinite(y)||Math.abs(y-one)>1e-4*Math.max(1,Math.abs(one)))&&
     !markers.some(mark=>mark.x===x&&Math.abs(mark.y-one)<1e-5))
    markers.push({x,y:one,label:'Предел на границе',open:true});
  }
  const xs=Array.from({length:401},(_,i)=>lo+i*size/400);
  const finite=[...xs.map(fn),...markers.filter(mark=>!mark.open).map(mark=>mark.y)].filter(Number.isFinite);
  const boundariesInWindow=[lo,...breaks.filter(x=>x>lo&&x<hi),hi];
  const intervals=boundariesInWindow.slice(1).flatMap((b,i)=>{
   const a=boundariesInWindow[i];
   return Number.isFinite(fn((a+b)/2))?[[a,b,Number.isFinite(fn(a)),Number.isFinite(fn(b))]]:[];
  });
  const flat=finite.length>0&&finite.every(y=>y===finite[0])&&!breaks.length;
  const roots=flat?[]:findZeros(fn,lo,hi,560).filter(x=>!breaks.some(b=>Math.abs(x-b)<tolerance)||fn(x)===0);
  return {fn,breaks,markers,roots,intervals,range:finite.length?[Math.min(...finite),Math.max(...finite)]:[],flat,
   allZeros:flat&&finite[0]===0,defined:finite.length>0||markers.some(mark=>!mark.open)};
 }
 return Object.freeze({compile,inspect});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=GraphFormula;
