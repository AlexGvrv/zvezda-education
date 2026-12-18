/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.102 */
'use strict';

const geometrySolver = (() => {
 const pi = Math.PI;
 const rad = x => x * pi / 180;
 const deg = x => x * 180 / pi;
 const near = (a,b) => Math.abs(a-b) <= 1e-8 * Math.max(Math.abs(a),Math.abs(b),1e-10);
 const numberFormat=new Intl.NumberFormat('ru-RU',{maximumSignificantDigits:9,useGrouping:false});
 const pretty=value=>numberFormat.format(value);
 function fractionOperands(formula) {
  // The shared renderer recognises parenthesised operands. Keep the radical,
  // degree sign and multi-character variable label on the same side of the bar.
  const special='(?:S (?:осн|бок|полн)\\.|[hml][ₐᵦ𝚌]|[0-9]+°)';
  let text=formula.replace(new RegExp(`(${special})\\s*(?=/)`,'gu'),'($1)')
   .replace(new RegExp(`/\\s*(${special})`,'gu'),'/($1)');
  for(let i=text.length-1;i>=0;i--){
   if(text[i]!=='/')continue;
   let end=i-1;
   while(end>=0&&/\s/u.test(text[end]))end--;
   if(text[end]!==')')continue;
   let opening=end-1,depth=1;
   for(;opening>=0;opening--){
    if(text[opening]===')')depth++;
    if(text[opening]==='('&&--depth===0)break;
   }
   if(!/[√∛]/u.test(text[opening-1]||''))continue;
   text=text.slice(0,opening-1)+'('+text.slice(opening-1,end+1)+')'+text.slice(end+1);
   i=opening;
  }
  return text;
 }
 const triangleSides = Object.freeze({AB:'a',BC:'b',AC:'c'});
 // The rules below pair each vertex A, B, C with its opposite side.
 const side = Object.freeze([triangleSides.BC,triangleSides.AC,triangleSides.AB]);
 const angle = ['A','B','C'];
 const greek = ['α','β','γ'];
 const cyclic = [[0,1,2],[1,2,0],[2,0,1]];
 const unique = values => values.filter((x,i) => Number.isFinite(x) && !values.slice(0,i).some(y => near(x,y)));
 const sqrt = x => Math.sqrt(Math.max(0,x));
 const length = new Set(['a','b','c','d','e','f','h','ha','hb','hc','ma','mb','mc','la','lb','lc','m','l','g','r','R','p','q','P','L','M','w','u','v','t']);
 const degrees = new Set(['A','B','C','T']);
 const area = new Set(['S','B0','Sl','St']);
 const names = {a:'Сторона a',b:'Сторона b',c:'Сторона c',d:'Диагональ d',e:'Диагональ e',f:'Диагональ f',
  A:'Угол α',B:'Угол β',C:'Угол γ',T:'Центральный угол',h:'Высота',ha:'Высота к a',hb:'Высота к b',hc:'Высота к c',
  ma:'Медиана к a',mb:'Медиана к b',mc:'Медиана к c',la:'Биссектриса α',lb:'Биссектриса β',lc:'Биссектриса γ',
  m:'Средняя линия',l:'Образующая или апофема',g:'Ребро',r:'Радиус r',R:'Радиус R',p:'Отступ p',q:'Отступ q',
  P:'Периметр',L:'Длина окружности или дуги',M:'Длина окружности',S:'Площадь',B0:'Площадь основания',
  Sl:'Боковая поверхность',St:'Полная поверхность',V:'Объём',n:'Число сторон',w:'Большая полуось',u:'Малая полуось',
  v:'Диагональ основания',t:'Высота сегмента',k:'Коэффициент',sinA:'Синус α',sinB:'Синус β',sinC:'Синус γ',
  cosA:'Косинус α',cosB:'Косинус β',cosC:'Косинус γ',tanA:'Тангенс α',tanB:'Тангенс β',tanC:'Тангенс γ'};
 const symbol = {A:'α',B:'β',C:'γ',T:'θ',B0:'S осн.',Sl:'S бок.',St:'S полн.',h:'h',ha:'hₐ',hb:'hᵦ',hc:'h𝚌',ma:'mₐ',mb:'mᵦ',mc:'m𝚌',la:'lₐ',lb:'lᵦ',lc:'l𝚌',
  sinA:'sin α',sinB:'sin β',sinC:'sin γ',cosA:'cos α',cosB:'cos β',cosC:'cos γ',tanA:'tg α',tanB:'tg β',tanC:'tg γ'};
 const rule = (out,inputs,formula,calc) => ({out,inputs:inputs.split(' '),formula,calc});
 const direct = (out,inputs,expression,calc) => rule(out,inputs,`${symbol[out]||out} = ${expression}`,calc);
 const equal = (a,b) => [direct(a,b,symbol[b]||b,x=>x),direct(b,a,symbol[a]||a,x=>x)];
 const ratio = (out,a,k,formula,inv) => [direct(out,a,formula,x=>k*x),direct(a,out,inv,x=>x/k)];
 const power = (out,a,k,n,formula,inv) => [direct(out,a,formula,x=>k*x**n),direct(a,out,inv,x=>(x/k)**(1/n))];
 const product = (out,a,b,k,formula,first,second) => [direct(out,`${a} ${b}`,formula,(x,y)=>k*x*y),
  direct(a,`${out} ${b}`,first,(z,y)=>z/(k*y)),direct(b,`${out} ${a}`,second,(z,x)=>z/(k*x))];
 const hyp = (d,a,b) => [direct(d,`${a} ${b}`,`√(${a}² + ${b}²)`,Math.hypot),
  direct(a,`${d} ${b}`,`√(${d}² − ${b}²)`,(x,y)=>Math.sqrt(x*x-y*y)),
  direct(b,`${d} ${a}`,`√(${d}² − ${a}²)`,(x,y)=>Math.sqrt(x*x-y*y))];
 const semiperimeter = [direct('P','a b','2·(a + b)',(a,b)=>2*(a+b)),direct('a','P b','P/2 − b',(p,b)=>p/2-b),direct('b','P a','P/2 − a',(p,a)=>p/2-a)];
 const circular = [...ratio('d','r',2,'2·r','d/2'),...power('S','r',pi,2,'π·r²','√(S/π)'),...ratio('L','r',2*pi,'2·π·r','L/(2·π)')];
 const rect = [...semiperimeter,...product('S','a','b',1,'a·b','S/b','S/a'),...hyp('d','a','b'),
  direct('a','P S','(P/2 ± √((P/2)² − 4·S))/2',(p,s)=>{const d=Math.sqrt((p/2)**2-4*s);return [(p/2+d)/2,(p/2-d)/2];}),
  direct('a','d S','(√(d² + 2·S) ± √(d² − 2·S))/2',(d,s)=>{const x=sqrt(d*d+2*s),y=Math.sqrt(d*d-2*s);return [(x+y)/2,(x-y)/2];}),
  direct('a','d P','(P/2 ± √(2·d² − (P/2)²))/2',(d,p)=>{const x=Math.sqrt(2*d*d-(p/2)**2);return [(p/2+x)/2,(p/2-x)/2];})];
 const volume = (k,expression,inv) => [
  ...product('V','B0','h',k,expression,inv[0],inv[1])
 ];
 const surface = (bases=2) => [
  direct('St','Sl B0',`S бок. + ${bases}·S осн.`,(s,b)=>s+bases*b),
  direct('Sl','St B0',`S полн. − ${bases}·S осн.`,(s,b)=>s-bases*b),
  direct('B0','St Sl',`(S полн. − S бок.)/${bases}`,(s,b)=>(s-b)/bases)
 ];
 const baseCircle = power('B0','r',pi,2,'π·r²','√(S осн./π)');
 const baseSquare = power('B0','a',1,2,'a²','√(S осн.)');
 const box = [...product('B0','a','b',1,'a·b','S осн./b','S осн./a'),...hyp('v','a','b'),...hyp('d','v','h'),
  ...product('V','B0','h',1,'S осн.·h','V/h','V/S осн.'),
  ...product('Sl','h','P',1,'P·h','S бок./P','S бок./h'),...semiperimeter,...surface()];
 const cone = [...baseCircle,...hyp('l','r','h'),...volume(1/3,'S осн.·h/3',['3·V/h','3·V/S осн.']),
  ...product('Sl','r','l',pi,'π·r·l','S бок./(π·l)','S бок./(π·r)'),...surface(1)];
 const triangleRules = [
  direct('P','a b c','a + b + c',(a,b,c)=>a+b+c),
  direct('S','a b c','√(s·(s−a)·(s−b)·(s−c)), где s = (a+b+c)/2',triangleArea),
  direct('r','S P','2·S/P',(s,p)=>2*s/p),
  direct('S','r P','r·P/2',(r,p)=>r*p/2),
  direct('P','S r','2·S/r',(s,r)=>2*s/r),
  direct('R','a b c S','a·b·c/(4·S)',(a,b,c,s)=>a*b*c/(4*s))
 ];
 function triangleArea(a,b,c) {
  const [x,y,z]=[a,b,c].sort((a,b)=>b-a);
  return Math.sqrt((x+(y+z))*(z-(x-y))*(z+(x-y))*(x+(y-z)))/4;
 }
 function trianglePoints(values) {
  const {a,b,c}=values;
  const scale=Math.max(a,b,c);
  const [base,right,left]=['AC','BC','AB'].map(segment=>values[triangleSides[segment]]/scale);
  const x=(base+(left-right)*(left+right)/base)/2;
  const y=2*triangleArea(base,right,left)/base;
  return [[0,0],[x,y],[base,0]];
 }
 for (const [i,j,k] of cyclic) {
  const [a,b,c]=[side[i],side[j],side[k]], [A,B,C]=[angle[i],angle[j],angle[k]];
  const [α,β,γ]=[greek[i],greek[j],greek[k]], h='h'+a;
  triangleRules.push(
   direct(A,`${B} ${C}`,`180° − ${β} − ${γ}`,(x,y)=>180-x-y),
   direct(a,`P ${b} ${c}`,`P − ${b} − ${c}`,(p,x,y)=>p-x-y),
   ...product('S',a,h,.5,`${a}·${symbol[h]}/2`,`2·S/${symbol[h]}`,`2·S/${a}`),
   direct(a,`${b} ${c} ${A}`,`√(${b}² + ${c}² − 2·${b}·${c}·cos ${α})`,(x,y,z)=>Math.hypot(x-y,2*Math.sqrt(x*y)*Math.sin(rad(z)/2))),
   direct(A,`${a} ${b} ${c}`,`arccos((${b}² + ${c}² − ${a}²)/(2·${b}·${c}))`,(x,y,z)=>
    deg(Math.atan2(4*triangleArea(x,y,z),y*y+z*z-x*x))),
   direct('S',`${b} ${c} ${A}`,`${b}·${c}·sin ${α}/2`,(x,y,z)=>x*y*Math.sin(rad(z))/2),
   direct(A,`S ${b} ${c}`,`sin ${α} = 2·S/(${b}·${c})`,(s,x,y)=>inverseSin(2*s/(x*y))),
   direct('R',`${a} ${A}`,`${a}/(2·sin ${α})`,(x,z)=>x/(2*Math.sin(rad(z)))),
   direct(a,`R ${A}`,`2·R·sin ${α}`,(r,z)=>2*r*Math.sin(rad(z))),
   direct(A,`${a} R`,`sin ${α} = ${a}/(2·R)`,(x,r)=>inverseSin(x/(2*r))),
   direct(`sin${A}`,A,`sin ${α}`,x=>Math.sin(rad(x))),
   direct(`cos${A}`,A,`cos ${α}`,x=>near(x,90)?0:Math.cos(rad(x))),
   direct(`tan${A}`,A,`tg ${α}`,x=>near(x,90)?undefined:Math.tan(rad(x))),
   direct(A,`sin${A}`,`arcsin(sin ${α}) или 180° − arcsin(sin ${α})`,inverseSin),
   direct(A,`cos${A}`,`arccos(cos ${α})`,x=>deg(Math.acos(x))),
   direct(A,`tan${A}`,`arctg(tg ${α}) с учётом четверти`,x=>deg(Math.atan(x))+(x<0?180:0))
  );
  for (const j2 of [j,k]) {
   const b=side[j2], B=angle[j2], β=greek[j2];
   triangleRules.push(direct(a,`${b} ${B} ${A}`,`${b}·sin ${α}/sin ${β}`,(x,y,z)=>x*Math.sin(rad(z))/Math.sin(rad(y))),
    direct(A,`${a} ${b} ${B}`,`sin ${α} = ${a}·sin ${β}/${b} (теорема синусов)`,(x,y,z)=>inverseSin(x*Math.sin(rad(z))/y)));
  }
  triangleRules.push(
   direct(b,`S ${c} ${A}`,`2·S/(${c}·sin ${α})`,(s,x,z)=>2*s/(x*Math.sin(rad(z)))),
   direct(c,`S ${b} ${A}`,`2·S/(${b}·sin ${α})`,(s,x,z)=>2*s/(x*Math.sin(rad(z)))),
   direct(B,`${h} ${c}`,`sin ${β} = ${symbol[h]}/${c}`,(y,x)=>inverseSin(y/x)),
   direct(C,`${h} ${b}`,`sin ${γ} = ${symbol[h]}/${b}`,(y,x)=>inverseSin(y/x)),
   direct(h,`${c} ${B}`,`${c}·sin ${β}`,(side,angle)=>side*Math.sin(rad(angle))),
   direct(h,`${b} ${C}`,`${b}·sin ${γ}`,(side,angle)=>side*Math.sin(rad(angle))),
   direct(c,`${h} ${B}`,`${symbol[h]}/(sin ${β})`,(height,angle)=>height/Math.sin(rad(angle))),
   direct(b,`${h} ${C}`,`${symbol[h]}/(sin ${γ})`,(height,angle)=>height/Math.sin(rad(angle))),
   direct('m'+a,`${a} ${b} ${c}`,`√(2·${b}² + 2·${c}² − ${a}²)/2`,(x,y,z)=>Math.sqrt(2*y*y+2*z*z-x*x)/2),
   direct(a,`m${a} ${b} ${c}`,`√(2·${b}² + 2·${c}² − 4·${symbol['m'+a]}²)`,(m,b,c)=>Math.sqrt(2*b*b+2*c*c-4*m*m)),
   direct('l'+a,`${b} ${c} ${A}`,`(2·${b}·${c}·cos(${α}/2))/(${b}+${c})`,(x,y,z)=>2*x*y*Math.cos(rad(z)/2)/(x+y))
  );
 }
 function inverseSin(x) {
  if (x<=0||x>1+1e-12) return [];
  const first=1-x<2e-14?90:deg(Math.asin(x));
  return [first,180-first];
 }
 const triKeys='a b c A B C sinA sinB sinC cosA cosB cosC tanA tanB tanC ha hb hc ma mb mc la lb lc P S r R';
 const shapes={};
 function define(id,name,kind,fields,rules,dimensions,example,labels={},check=()=>true,fixed={}) {
  shapes[id]={id,name,kind,fields:fields.split(' '),rules,dimensions:dimensions.split(' '),example,labels,check,fixed};
 }
 const triangleCheck=v => {
  const angles=angle.filter(k=>k in v).map(k=>v[k]);
  const sum=angles.reduce((a,b)=>a+b,0);
  if (angles.length===3 ? !near(sum,180) : sum>=180) return false;
  if (side.every(k=>k in v)) {
   const [a,b,c]=side.map(k=>v[k]).sort((a,b)=>a-b);
   if (a<=c-b) return false;
  }
  return !angle.some(k=>near(v[k],90)&&('tan'+k in v));
 };
 const triLabels={a:'a = AB',b:'b = BC',c:'c = AC',A:'α = ∠A',B:'β = ∠B',C:'γ = ∠C',
  la:'Биссектриса γ к AB',lb:'Биссектриса α к BC',lc:'Биссектриса β к AC',r:'Вписанный радиус',R:'Описанный радиус'};
 define('triangle','Произвольный треугольник','flat',triKeys,triangleRules,'a b c',{b:10,a:12,A:35},triLabels,triangleCheck);
 define('right','Прямоугольный треугольник','flat',triKeys,[...hyp('c','a','b'),...triangleRules],'a b c',{a:8,tanA:.75},
  {...triLabels,c:'c = AC · гипотенуза'},triangleCheck,{B:90});
 define('isosceles','Равнобедренный треугольник','flat',triKeys,[...equal('a','b'),...equal('A','C'),...triangleRules],'a b c',{b:7,c:6},
  {...triLabels,a:'a = AB · боковая',b:'b = BC · боковая',c:'c = AC · основание'},triangleCheck);
 define('equilateral','Равносторонний треугольник','flat',triKeys,[...equal('a','b'),...equal('b','c'),...triangleRules],'a b c',{S:16*Math.sqrt(3)},triLabels,triangleCheck,{A:60,B:60,C:60});
 define('square','Квадрат','flat','a d P S',[
  ...ratio('P','a',4,'4·a','P/4'),...power('S','a',1,2,'a²','√S'),...ratio('d','a',Math.SQRT2,'a·√2','d/√2')
 ],'a',{d:10});
 define('rectangle','Прямоугольник','flat','a b d P S',rect,'a b',{S:48,d:10});
 const para = [...semiperimeter,...product('S','a','h',1,'a·h','S/h','S/a'),
  direct('h','b A','b·sin α',(b,a)=>b*Math.sin(rad(a))),direct('A','h b','sin α = h/b',(h,b)=>inverseSin(h/b)),
  direct('b','h A','h/sin α',(h,a)=>h/Math.sin(rad(a))),
  direct('d','a b A','√(a² + b² + 2·a·b·cos α)',(a,b,x)=>Math.hypot(a+b*Math.cos(rad(x)),b*Math.sin(rad(x)))),
  direct('e','a b A','√(a² + b² − 2·a·b·cos α)',(a,b,x)=>Math.hypot(a-b*Math.cos(rad(x)),b*Math.sin(rad(x)))),
  direct('A','a b d','arccos((d² − a² − b²)/(2·a·b))',(a,b,d)=>deg(Math.acos((d*d-a*a-b*b)/(2*a*b)))),
  direct('A','a b e','arccos((a² + b² − e²)/(2·a·b))',(a,b,e)=>deg(Math.acos((a*a+b*b-e*e)/(2*a*b))))];
 define('parallelogram','Параллелограмм','flat','a b A h d e P S',para,'a b A',{a:8,b:5,A:115},{a:'Основание a',h:'Высота к a'});
 define('rhombus','Ромб','flat','a A h d e P S',[...equal('a','b'),...para,
  ...product('S','d','e',.5,'d·e/2','2·S/e','2·S/d'),
  direct('a','d e','√(d² + e²)/2',(d,e)=>Math.hypot(d,e)/2),
  direct('A','d e','2·arctg(e/d)',(d,e)=>2*deg(Math.atan(e/d)))
 ],'a b A',{d:12,e:8});
 const trap = [
  direct('m','a b','(a+b)/2',(a,b)=>(a+b)/2),direct('a','m b','2·m − b',(m,b)=>2*m-b),direct('b','m a','2·m − a',(m,a)=>2*m-a),
  ...product('S','m','h',1,'m·h','S/h','S/m'),
  direct('P','a b c d','a+b+c+d',(a,b,c,d)=>a+b+c+d),
  direct('p','a b q','a − b − q',(a,b,q)=>a-b-q), direct('q','a b p','a − b − p',(a,b,p)=>a-b-p),
  direct('p','a b c d','((a − b)² + c² − d²)/(2·(a − b))',(a,b,c,d)=>a===b?NaN:((a-b)**2+c*c-d*d)/(2*(a-b))),
  direct('c','h p','√(h² + p²)',Math.hypot),direct('d','h q','√(h² + q²)',Math.hypot),
  direct('h','p c','√(c² − p²)',(p,c)=>Math.sqrt(c*c-p*p)),direct('h','q d','√(d² − q²)',(q,d)=>Math.sqrt(d*d-q*q))
 ];
 const trapLabels={a:'Нижнее основание a',b:'Верхнее основание b',c:'Левая боковая c',d:'Правая боковая d',p:'Левая проекция p',q:'Правая проекция q'};
 define('trapezoid','Трапеция','flat','a b c d h m p q P S',trap,'a b h p',{a:13,b:5,c:5,d:Math.sqrt(41)},trapLabels,v=>!('a' in v&&'b' in v&&near(v.a,v.b)));
 define('isoTrapezoid','Равнобедренная трапеция','flat','a b c d h m p q P S',[...equal('c','d'),...equal('p','q'),
  direct('p','a b','(a − b)/2',(a,b)=>(a-b)/2),...trap
 ],'a b h p',{a:14,b:8,c:5},trapLabels,v=>!('a' in v&&'b' in v&&near(v.a,v.b)));
 define('kite','Дельтоид','flat','a b d e p q P S',[
  ...semiperimeter,...product('S','d','e',.5,'d·e/2','2·S/e','2·S/d'),
  direct('p','a e','√(a² − (e/2)²)',(a,e)=>Math.sqrt(a*a-e*e/4)),
  direct('q','b e','√(b² − (e/2)²)',(b,e)=>Math.sqrt(b*b-e*e/4)),
  direct('a','p e','√(p² + (e/2)²)',(p,e)=>Math.hypot(p,e/2)),direct('b','q e','√(q² + (e/2)²)',(q,e)=>Math.hypot(q,e/2)),
  direct('d','p q','p+q',(p,q)=>p+q),direct('p','d q','d−q',(d,q)=>d-q),direct('q','d p','d−p',(d,p)=>d-p)
 ],'e p q',{p:5,q:3,e:8},{d:'Осевая диагональ d',e:'Поперечная диагональ e',p:'От вершины до пересечения p',q:'От пересечения до вершины q'});
 define('regular','Правильный многоугольник','flat','n a A P S r R',[
  direct('A','n','180° − 360°/n',n=>180-360/n),direct('n','A','360°/(180° − α)',a=>360/(180-a)),
  ...product('P','n','a',1,'n·a','P/a','P/n'),
  ...product('S','P','r',.5,'P·r/2','2·S/r','2·S/P'),
  direct('r','a n','a/(2·tg(180°/n))',(a,n)=>a/(2*Math.tan(pi/n))),direct('a','r n','2·r·tg(180°/n)',(r,n)=>2*r*Math.tan(pi/n)),
  direct('R','a n','a/(2·sin(180°/n))',(a,n)=>a/(2*Math.sin(pi/n))),direct('a','R n','2·R·sin(180°/n)',(r,n)=>2*r*Math.sin(pi/n)),
  direct('a','S n','√(4·S·tg(180°/n)/n)',(s,n)=>Math.sqrt(4*s*Math.tan(pi/n)/n))
 ],'n a',{n:6,a:5},{A:'Внутренний угол',r:'Апофема',R:'Описанный радиус'});
 define('circle','Круг','flat','r d L S',circular,'r',{L:10*pi},{d:'Диаметр',L:'Длина окружности'});
 define('sector','Сектор круга','flat','r T L S P',[
  direct('L','r T','π·r·θ/180°',(r,t)=>r*rad(t)),direct('T','L r','180°·L/(π·r)',(l,r)=>deg(l/r)),
  direct('r','L T','180°·L/(π·θ)',(l,t)=>l/rad(t)),
  ...product('S','r','L',.5,'r·L/2','2·S/L','2·S/r'),
  direct('r','S T','√(360°·S/(π·θ))',(s,t)=>Math.sqrt(2*s/rad(t))),
  direct('P','r L','2·r + L',(r,l)=>2*r+l),
  direct('L','P r','P − 2·r',(p,r)=>p-2*r),direct('r','P L','(P − L)/2',(p,l)=>(p-l)/2)
 ],'r T',{r:5,T:130},{L:'Длина дуги'});
 define('segment','Сегмент круга','flat','r T L S d t',[
  direct('L','r T','r·θ (θ в радианах)',(r,t)=>r*rad(t)),direct('T','L r','180°·L/(π·r)',(l,r)=>deg(l/r)),
  direct('S','r T','r²·(θ − sin θ)/2 (θ в радианах)',(r,t)=>r*r*(rad(t)-Math.sin(rad(t)))/2),
  direct('r','S T','√(2·S/(θ − sin θ)) (θ в радианах)',(s,t)=>Math.sqrt(2*s/(rad(t)-Math.sin(rad(t))))),
  direct('t','r T','r·(1 − cos(θ/2))',(r,t)=>r*(1-Math.cos(rad(t)/2))),
  direct('T','r t','2·arccos(1 − t/r)',(r,h)=>2*deg(Math.acos(1-h/r))),
  direct('d','r T','2·r·sin(θ/2)',(r,t)=>2*r*Math.sin(rad(t)/2)),
  direct('T','r d','θ = 2·arcsin(d/(2·r)) или 360° − θ',(r,d)=>inverseSin(d/(2*r)).map(x=>2*x)),
  direct('r','t d','(4·t² + d²)/(8·t)',(h,d)=>(4*h*h+d*d)/(8*h)),
  direct('r','L T','L/θ (θ в радианах)',(l,t)=>l/rad(t))
 ],'r T',{r:8,T:105},{d:'Длина хорды',L:'Длина дуги'});
 define('ellipse','Эллипс','flat','w u S d',[
  ...product('S','w','u',pi,'π·w·u','S/(π·u)','S/(π·w)'),
  direct('d','w u','2·√(w² − u²)',(a,b)=>2*Math.sqrt(a*a-b*b)),
  direct('w','u d','√(u² + (d/2)²)',(b,d)=>Math.hypot(b,d/2)),
  direct('u','w d','√(w² − (d/2)²)', (a,d)=>Math.sqrt(a*a-d*d/4))
 ],'w u',{w:8,u:4},{d:'Расстояние между фокусами'},v=>!('w' in v&&'u' in v&&v.w<v.u));
 define('cube','Куб','solid','a B0 Sl St V d',[
  ...baseSquare,...power('Sl','a',4,2,'4·a²','√(S бок./4)'),...power('St','a',6,2,'6·a²','√(S полн./6)'),
  ...power('V','a',1,3,'a³','∛V'),...ratio('d','a',Math.sqrt(3),'a·√3','d/√3')
 ],'a',{V:125},{d:'Диагональ куба'});
 define('box','Прямоугольный параллелепипед','solid','a b h B0 Sl St P V d v',box,'a b h',{a:6,b:4,V:72},{P:'Периметр основания',v:'Диагональ основания'});
 define('triPrism','Прямая треугольная призма','solid','a b c h B0 Sl St P V',[
  ...triangleRules.filter(r=>r.out==='P'&&r.inputs.every(k=>['a','b','c','P'].includes(k))||side.includes(r.out)&&r.inputs.includes('P')),
  {...triangleRules.find(r=>r.out==='S'&&r.inputs.join(' ')==='a b c'),out:'B0',
   formula:'S осн. = √(s·(s−a)·(s−b)·(s−c)), где s = (a+b+c)/2'},
  ...volume(1,'S осн.·h',['V/h','V/S осн.']),...product('Sl','P','h',1,'P·h','S бок./h','S бок./P'),...surface()
 ],'a b c h',{a:5,b:5,c:6,h:8},{a:triLabels.a,b:triLabels.b,c:triLabels.c,P:'Периметр основания'},triangleCheck);
 define('pyramid','Правильная четырёхугольная пирамида','solid','a h l g B0 Sl St V',[
  ...baseSquare,...volume(1/3,'S осн.·h/3',['3·V/h','3·V/S осн.']),
  ...product('Sl','a','l',2,'2·a·l','S бок./(2·l)','S бок./(2·a)'),...surface(1),
  direct('l','a h','√(h² + (a/2)²)',(a,h)=>Math.hypot(a/2,h)),
  direct('h','a l','√(l² − (a/2)²)',(a,l)=>Math.sqrt(l*l-a*a/4)),
  direct('a','h l','2·√(l² − h²)',(h,l)=>2*Math.sqrt(l*l-h*h)),
  direct('g','a h','√(h² + a²/2)',(a,h)=>Math.hypot(a/Math.SQRT2,h)),
  direct('h','a g','√(g² − a²/2)',(a,g)=>Math.sqrt(g*g-a*a/2)),
  direct('a','h g','√(2·(g² − h²))',(h,g)=>Math.sqrt(2*(g*g-h*h)))
 ],'a h',{a:6,h:4},{l:'Апофема грани',g:'Боковое ребро'});
 define('tetrahedron','Правильный тетраэдр','solid','a h B0 St V',[
  ...ratio('h','a',Math.sqrt(2/3),'a·√(2/3)','h/√(2/3)'),
  ...power('B0','a',Math.sqrt(3)/4,2,'a²·√3/4','√(4·S осн./√3)'),
  ...ratio('St','B0',4,'4·S осн.','S полн./4'),
  ...power('V','a',Math.sqrt(2)/12,3,'a³·√2/12','∛(12·V/√2)')
 ],'a h',{a:6},{a:'Ребро a'});
 define('cylinder','Цилиндр','solid','r h B0 Sl St V L',[
  ...baseCircle,...ratio('L','r',2*pi,'2·π·r','L/(2·π)'),
  ...volume(1,'S осн.·h',['V/h','V/S осн.']),...product('Sl','L','h',1,'L·h','S бок./h','S бок./L'),...surface()
 ],'r h',{r:3,V:45*pi},{L:'Длина окружности основания'});
 define('cone','Конус','solid','r h l B0 Sl St V',cone,'r h',{r:3,l:5});
 define('frustum','Усечённый конус','solid','R r h l Sl St V',[
  direct('l','R r h','√(h² + (R−r)²)',(R,r,h)=>Math.hypot(h,R-r)),
  direct('h','R r l','√(l² − (R−r)²)',(R,r,l)=>Math.sqrt(l*l-(R-r)**2)),
  direct('Sl','R r l','π·(R+r)·l',(R,r,l)=>pi*(R+r)*l),
  direct('l','Sl R r','S бок./(π·(R+r))',(s,R,r)=>s/(pi*(R+r))),
  direct('St','Sl R r','S бок. + π·(R²+r²)',(s,R,r)=>s+pi*(R*R+r*r)),
  direct('V','R r h','π·h·(R²+R·r+r²)/3',(R,r,h)=>pi*h*(R*R+R*r+r*r)/3),
  direct('h','V R r','3·V/(π·(R²+R·r+r²))',(v,R,r)=>3*v/(pi*(R*R+R*r+r*r)))
 ],'R r h',{R:5,r:2,h:4},{R:'Радиус нижнего основания R',r:'Радиус верхнего основания r'},
 v=>!('r' in v&&'R' in v&&v.r>=v.R));
 define('sphere','Шар и сфера','solid','r d St V S',[
  ...ratio('d','r',2,'2·r','d/2'),...power('St','r',4*pi,2,'4·π·r²','√(S полн./(4·π))'),
  ...power('V','r',4*pi/3,3,'4·π·r³/3','∛(3·V/(4·π))'),
  ...power('S','r',pi,2,'π·r²','√(S/π)')
 ],'r',{V:36*pi},{S:'Площадь большого круга',d:'Диаметр',St:'Площадь сферы'});
 const scaleRules=[];
 define('polygon','Многоугольник по координатам','flat','P S n',[],'n',{},
  {n:'Число вершин'});
 const polygonExample='A(0; 0)\nB(6; 0)\nC(6; 4)\nD(3; 2)\nE(0; 4)';
 for (const [i,j,k] of cyclic) {
  const [A,B,C]=[angle[i],angle[j],angle[k]];
  const [α,β,γ]=[greek[i],greek[j],greek[k]];
  scaleRules.push(
   direct('R','P A B C','P/(2·(sin α + sin β + sin γ))',(p,a,b,c)=>p/(2*(Math.sin(rad(a))+Math.sin(rad(b))+Math.sin(rad(c))))),
   direct('R','S A B C','√(S/(2·sin α·sin β·sin γ))',(s,a,b,c)=>Math.sqrt(s/(2*Math.sin(rad(a))*Math.sin(rad(b))*Math.sin(rad(c))))),
   direct('R',`h${side[i]} ${B} ${C}`,`${symbol['h'+side[i]]}/(2·sin ${β}·sin ${γ})`,(h,b,c)=>h/(2*Math.sin(rad(b))*Math.sin(rad(c))))
  );
  if (i===0) scaleRules.push(direct('R','r A B C','r/(4·sin(α/2)·sin(β/2)·sin(γ/2))',
   (r,a,b,c)=>r/(4*Math.sin(rad(a/2))*Math.sin(rad(b/2))*Math.sin(rad(c/2)))));
 }
 for(const id of ['triangle','right','isosceles','equilateral'])shapes[id].rules=[...shapes[id].rules,...scaleRules];
 const relative = new Set(['p','q','cosA','cosB','cosC','tanA','tanB','tanC']);
 function validValue(key,value,shape) {
  if (!Number.isFinite(value)||Math.abs(value)>1e36) return false;
  if (key==='n') return near(value,Math.round(value))&&value>=3&&value<=60;
  if (key==='T') return value>0&&value<360;
  if (degrees.has(key)) return value>0&&value<180;
  if (key.startsWith('sin')) return value>0&&value<=1+1e-12;
  if (key.startsWith('cos')) return Math.abs(value)<1;
  if (key.startsWith('tan')) return value!==0;
  if (shape.id==='ellipse'&&key==='d') return value>=0;
  if (relative.has(key)&&shape.id!=='kite') return true;
  return value>0;
 }
 function solve(id,given) {
  const shape=shapes[id], start={...shape.fixed}, notes={};
  for (const [key,x] of Object.entries(given)) {
   if (!shape.fields.includes(key)||!validValue(key,x,shape)) return {error:`Проверь значение «${shape.labels[key]||names[key]||key}».`,solutions:[]};
   if (key in start&&!near(start[key],x)) return {error:`Для этой фигуры ${symbol[key]||key} = ${pretty(start[key])}°.`,solutions:[]};
   start[key]=key==='n'?Math.round(x):x;
  }
  for(const [key,value] of Object.entries(shape.fixed))if(!(key in given)){
   notes[key]={formula:`По определению фигуры ${symbol[key]||key} = ${pretty(value)}°`,args:[]};
  }
  const solutions=[], visited=new Set();
  function visit(values,steps) {
   if (!shape.check(values)) return;
   for (const {out,inputs,formula,calc} of shape.rules) {
    if (!inputs.every(k=>k in values)) continue;
    const args=inputs.map(k=>values[k]);
    const raw=calc(...args);
    if (raw===undefined) continue;
    const candidates=unique(Array.isArray(raw)?raw:[raw]).filter(x=>validValue(out,x,shape));
    if (out in values) {
     if (!candidates.some(x=>near(values[out],x))) return;
     continue;
    }
    for (const value of candidates) visit({...values,[out]:out==='n'?Math.round(value):value},
     {...steps,[out]:{formula,args:inputs.map((k,i)=>[k,args[i]])}});
    return;
   }
   const fingerprint=Object.keys(values).sort().map(k=>k+':'+values[k].toPrecision(8)).join('|');
   if (!visited.has(fingerprint)) {visited.add(fingerprint);solutions.push({values,steps});}
  }
  visit(start,notes);
  return solutions.length?{solutions}:{error:'Из этих данных такая фигура не получается. Проверь величины и обозначения.',solutions};
 }
 const aliases = {
  a:'a',b:'b',c:'c',d:'d',e:'e',f:'f',g:'g',m:'m',n:'n',p:'P',q:'q',s:'S',v:'V',l:'l',h:'h',r:'r',t:'t',u:'u',w:'w',
  'а':'a','б':'b','с':'c','д':'d','высота':'h','длина':'a','ширина':'b','площадь':'S','периметр':'P','объем':'V','объём':'V',
  'радиус':'r','радиус основания':'r','диаметр':'d','диагональ':'d','образующая':'l','апофема':'l',
  'длина окружности':'L','длина дуги':'L','дуга':'L','боковая поверхность':'Sl','полная поверхность':'St',
  'площадь боковой поверхности':'Sl','площадь полной поверхности':'St','площадь сферы':'St',
  'площадь основания':'B0','периметр основания':'P','средняя линия':'m','число сторон':'n','ребро':'a',
  'α':'A','альфа':'A','alpha':'A','β':'B','бета':'B','beta':'B','γ':'C','гамма':'C','gamma':'C',
  '∠a':'A','∠b':'B','∠c':'C','угол a':'A','угол b':'B','угол c':'C','θ':'T','тета':'T','theta':'T',
  'центральный угол':'T','внутренний угол':'A','нижнее основание':'a','верхнее основание':'b',
  'левая боковая':'c','правая боковая':'d','левая проекция':'p','правая проекция':'q','вписанный радиус':'r','описанный радиус':'R',
  'большая полуось':'w','малая полуось':'u','боковое ребро':'g','хорда':'d','высота сегмента':'t'
 };
 function keyFor(source,shape) {
  const raw=source.trim();
  if (shape.fields.includes(raw)) return raw;
  const name=raw.toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ')
   .replace(/^угл\.? /u,'угол ').replace(/^(высота к )[abcабс]$/u,word=>word.slice(0,-1)+({а:'a',б:'b',с:'c'}[word.at(-1)]||word.at(-1)));
  if(shape.fields.includes('sinA')||shape.id==='triPrism'){
   const segment=name.replace(/^(?:сторона|катет|высота к|медиана к) /u,'').toUpperCase().replace(/А/g,'A').replace(/В/g,'B').replace(/С/g,'C');
   const side=triangleSides[sortSide(segment)];
   if(side)return name.startsWith('высота к')?'h'+side:name.startsWith('медиана к')?'m'+side:side;
   if(shape.id==='right'){
    if(name==='гипотенуза')return triangleSides.AC;
    if(/^катет [ab]$/u.test(name))return name.at(-1);
   }
  }
  const trig=/^(sin|cos|tan|tg|синус|косинус|тангенс)\s*\(?\s*(.*?)\s*\)?$/u.exec(name);
  if (trig) {
   const a=aliases[trig[2].replace(/^угол\s+/u,'')];
   const fn={sin:'sin',синус:'sin',cos:'cos',косинус:'cos',tan:'tan',tg:'tan',тангенс:'tan'}[trig[1]];
   return fn+(a||trig[2].toUpperCase());
  }
  if (name==='угол'&&shape.fields.includes('T'))return 'T';
  const base=aliases[name]||aliases[name.replace(/^угол\s+/u,'')];
  if (base&&shape.fields.includes(base)) return base;
  return shape.fields.find(key=>shape.labels[key]?.toLowerCase()===name||names[key]?.toLowerCase()===name);
 }
 function number(source) {
  const normalized=source.trim().replace(/\s*(?:см|мм|дм|км|м|градусов|градуса|градус|°)(?:[²³23])?$/iu,'')
   .replace(/,/g,'.').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/π/gi,'pi')
   .replace(/²/g,'^2').replace(/³/g,'^3').replace(/[√]/g,'sqrt').replace(/\s+/g,'').toLowerCase();
  if (!normalized||normalized.length>100) return NaN;
  const tokens=normalized.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|sqrt|sin|cos|tan|tg|pi|[()+*/^-]/g)||[];
  if (tokens.join('')!==normalized||tokens.length>50) return NaN;
  let index=0, depth=0;
  function primary() {
   const token=tokens[index++];
   if (token==='pi') return pi;
   if (/^(?:\d|\.)/.test(token||'')) return Number(token);
   if (token==='('||['sqrt','sin','cos','tan','tg'].includes(token)) {
    if (++depth>12) return NaN;
    const grouped=token==='('||tokens[index]==='(';
    if (token!=='('&&grouped) index++;
    const value=grouped?expression():primary();
    if (grouped&&tokens[index++]!==')') return NaN;
    depth--;
    if (token==='(') return value;
    if (token==='sqrt') return Math.sqrt(value);
    return Math[token==='tg'?'tan':token](rad(value));
   }
   return NaN;
  }
  function factor() {
   if (tokens[index]==='+'||tokens[index]==='-') {
    const sign=tokens[index++]==='-'?-1:1;
    return sign*factor();
   }
   const value=primary();
   return tokens[index]==='^'?(index++,value**factor()):value;
  }
  function term() {
   let value=factor();
   while (['*','/','pi','sqrt','('].includes(tokens[index])) {
    const op=tokens[index];
    if (op==='*'||op==='/') index++;
    const next=factor();
    value=op==='/'?value/next:value*next;
   }
   return value;
  }
  function expression() {
   let value=term();
   while (tokens[index]==='+'||tokens[index]==='-') {
    const op=tokens[index++], next=term();
    value+=op==='+'?next:-next;
   }
   return value;
  }
  const value=expression();
  return index===tokens.length&&Number.isFinite(value)?value:NaN;
 }
 function parse(source,id) {
  const shape=shapes[id],values={},errors=[],unitNames=new Set();
  if (source.length>1500) return {values,errors:['Укороти условие до 1 500 символов.'],unitNames};
  const text=source.replace(/^\s*дано\s*:\s*/iu,'').trim();
  if (!text) return {values,errors,unitNames};
  for (const entry of text.split(/[;\n]+|,\s*(?=[\p{L}∠])/u)) {
   const match=/^\s*([^:=]+?)\s*[:=]\s*(.+?)\s*$/u.exec(entry);
   // Spaces in names remain part of the assignment. A standalone minus is a value.
   if (!match) {errors.push(`Запиши «${entry.trim().slice(0,42)}» в виде «величина = число».`);continue;}
   const key=keyFor(match[1],shape);
   if (!key||!shape.fields.includes(key)) {errors.push(`«${match[1].slice(0,42)}» — выбери обозначение из списка величин.`);continue;}
   const value=number(match[2]);
   if (!Number.isFinite(value)) {errors.push(`Не удалось прочитать значение «${match[2].slice(0,42)}».`);continue;}
   if (key in values&&!near(values[key],value)) {errors.push(`Для «${match[1]}» введены разные значения.`);continue;}
   const unit=/(см|мм|дм|км|м)([²³23])?\s*$/iu.exec(match[2]);
   if (unit) {
    const exponent={'²':2,'³':3,'2':2,'3':3}[unit[2]]||1;
    const implied=area.has(key)?2:key==='V'?3:length.has(key)?1:0;
    if (exponent!==implied) {errors.push(`Проверь единицу измерения для «${match[1]}».`);continue;}
    unitNames.add(unit[1].toLowerCase());
   }
   values[key]=value;
  }
  if (unitNames.size>1) errors.push('Приведи все длины, площади и объёмы к одной единице длины.');
  return {values,errors,unitNames};
 }
 const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 const first=['A','B','C'], second=['D','E','F'];
 const possibleAngles=[...first,...second];
 const getSide=(letters,index)=>letters.filter((_,i)=>i!==index).join('');
 const possibleSides=[...first.map((_,i)=>getSide(first,i)),...second.map((_,i)=>getSide(second,i))];
 const sortSide=name=>name.split('').sort().join('');
 const opposite=(letters,index)=>getSide(letters,index);
 const connect=(a,b)=>[a,b].sort().join('=');
 function proofRelations(source) {
  const angles=new Set(),sides=new Set(),ratios=new Set(),errors=[];
  if (source.length>1500) return {angles,sides,ratios,errors:['Укороти список связей.']};
  const rightAngles=new Set();
  const values=source.toUpperCase().replace(/∥/g,'||').replace(/\s*[;\n,]+\s*/g,';').replace(/\s+/g,' ');
  for (const part of values.split(';')) {
   const text=part.replace(/\s/g,'');
   if (!text) continue;
   const right=/^∠([A-F])=90°?$/u.exec(text);
   if (right) {rightAngles.add(right[1]);continue;}
   const pair=/^(∠?)([A-F]{1,3})=(∠?)([A-F]{1,3})$/u.exec(text);
   if (pair) {
    const vertex=(name,hasSign)=>{
     if(name.length===1)return name;
     if(hasSign&&name.length===3&&new Set(name).size===3&&[first,second].some(xs=>xs.every(x=>name.includes(x))))return name[1];
     return '';
    };
    const a=vertex(pair[2],pair[1]), b=vertex(pair[4],pair[3]);
    const x=sortSide(pair[2]), y=sortSide(pair[4]);
    if (possibleAngles.includes(a)&&possibleAngles.includes(b)) {angles.add(connect(a,b));continue;}
    if (!pair[1]&&!pair[3]&&possibleSides.includes(x)&&possibleSides.includes(y)) {sides.add(connect(x,y));continue;}
   }
   const ratio=/^([A-F]{2})\/([A-F]{2})=([A-F]{2})\/([A-F]{2})$/u.exec(text);
   if (ratio) {
    const [a,b,c,d]=ratio.slice(1).map(sortSide);
    if ([a,b,c,d].every(x=>possibleSides.includes(x))) {
     ratios.add(connect([a,d].sort().join('*'),[c,b].sort().join('*')));
     continue;
    }
   }
   errors.push(`Связь «${part.slice(0,45)}» не распознана. Примеры: ∠A = ∠D; AB = DE; AB/DE = AC/DF.`);
  }
  if ([first,second].some(letters=>letters.filter(x=>rightAngles.has(x)).length>1))errors.push('В одном треугольнике может быть только один прямой угол.');
  for (const a of first) for(const b of second) if(rightAngles.has(a)&&rightAngles.has(b)) angles.add(connect(a,b));
  return {angles,sides,ratios,rightAngles,errors};
 }
 function equivalent(graph,a,b) {
  const seen=new Set([a]);
  for (const x of seen) for (const relation of graph) {
   const [u,v]=relation.split('=');
   if(x===u)seen.add(v);
   if(x===v)seen.add(u);
  }
  return seen.has(b);
 }
 function prove(left,right,source,goal) {
  const relation=proofRelations(source);
  if (relation.errors.length)return {errors:relation.errors};
  const assignments=[left,right];
  const same=(a,b)=>Math.abs(a-b)<=8*Number.EPSILON*Math.max(Math.abs(a),Math.abs(b));
  for (let t=0;t<2;t++) {
   const labels=t?second:first;
   const known=Object.fromEntries([...side,...angle].flatMap(k=>k in assignments[t]?[[k,assignments[t][k]]]:[]));
   for (let i=0;i<3;i++) {
    if (relation.rightAngles.has(labels[i])) {
     if (angle[i] in known&&!same(known[angle[i]],90))return {errors:['Углы в полях противоречат списку связей.']};
     known[angle[i]]=90;
    }
   }
   if(solve('triangle',known).error)return {errors:[`Проверь данные треугольника ${labels.join('')}.`]};
  }
  // Proofs use the supplied lengths, stated relations and the angle sum.
  // An ambiguous or rounded reconstruction is never promoted to a new given.
  const sides=[{},{}], angles=[{},{}], derivedAngles=new Set();
  for (let t=0;t<2;t++) {
   const labels=t?second:first, given=assignments[t];
   for (let i=0;i<3;i++) {
    if(side[i] in given)sides[t][labels[i]]=given[side[i]];
    if(angle[i] in given)angles[t][labels[i]]=given[angle[i]];
    if(relation.rightAngles.has(labels[i]))angles[t][labels[i]]=90;
   }
   const missing=labels.filter(x=>!(x in angles[t]));
   if(missing.length===1){
    const vertex=missing[0];
    derivedAngles.add(vertex);
    angles[t][vertex]=180-Object.values(angles[t]).reduce((a,b)=>a+b,0);
   }
  }
  const have=(a,b)=>a!==undefined&&b!==undefined;
  const allAngles={...angles[0],...angles[1]};
  const allSides=Object.fromEntries(sides.flatMap((known,t)=>{
   const labels=t?second:first;
   return Object.entries(known).map(([vertex,n])=>[opposite(labels,labels.indexOf(vertex)),n]);
  }));
  function contradictsEqualities(values,relations) {
   const keys=Object.keys(values);
   return keys.some((x,i)=>keys.slice(i+1).some(y=>!same(values[x],values[y])&&equivalent(relations,x,y)));
  }
  function contradictsRatio(equation) {
   const [left,right]=equation.split('=').map(term=>term.split('*').map(key=>allSides[key]));
   return [...left,...right].every(Number.isFinite)&&!same(left[0]*left[1],right[0]*right[1]);
  }
  if(contradictsEqualities(allAngles,relation.angles)||contradictsEqualities(allSides,relation.sides)||
   [...relation.ratios].some(contradictsRatio))return {errors:['Числа противоречат указанным равенствам или отношениям.']};
  // Follow explicit equalities to check the givens in each triangle. Rounded
  // values from a drawing do not enter this check or the proof criteria.
  const knownValue=(values,relations,key)=>values[Object.keys(values).find(name=>equivalent(relations,name,key))];
  for(const labels of [first,second]){
   const triangleAngles=labels.map(vertex=>knownValue(allAngles,relation.angles,vertex));
   const segments=labels.map((_,i)=>opposite(labels,i));
   const triangleSides=segments.map(segment=>knownValue(allSides,relation.sides,segment));
   const known={};
   for(const [i,key] of angle.entries()){
    if(triangleAngles[i]!==undefined)known[key]=triangleAngles[i];
    if(triangleSides[i]!==undefined)known[side[i]]=triangleSides[i];
   }
   const inconsistent=cyclic.some(([i,j])=>{
    const equalSide=equivalent(relation.sides,segments[i],segments[j]);
    const equalAngle=equivalent(relation.angles,labels[i],labels[j]);
    const [a,b]=[triangleAngles[i],triangleAngles[j]], [x,y]=[triangleSides[i],triangleSides[j]];
    return (equalSide&&((have(a,b)&&!same(a,b))||a===90||b===90))||(equalAngle&&have(x,y)&&!same(x,y));
   });
   if(inconsistent||solve('triangle',known).error)return {errors:[`Связи из условия несовместимы в треугольнике ${labels.join('')}.`]};
  }
  const attempts=permutations.map(order=>{
   const anglesMatch=[], equalSides=[], info=[];
   for (let i=0;i<3;i++) {
    const j=order[i], a=first[i], b=second[j], x=opposite(first,i), y=opposite(second,j);
    const p=sides[0][a], q=sides[1][b], A=angles[0][a], B=angles[1][b];
    if (have(A,B)?same(A,B):equivalent(relation.angles,a,b)) anglesMatch.push(i);
    if (have(p,q)?same(p,q):equivalent(relation.sides,x,y)) equalSides.push(i);
    info.push({x,y,p,q,a,b,A,B});
   }
   const proofAngle=i=>{
    const {a,b,A,B}=info[i];
    const value=have(A,B)?' = '+pretty(A)+'°':'';
    const reason=[a,b].filter(x=>derivedAngles.has(x)).map(x=>'∠'+x);
    return `∠${a} = ∠${b}${value}${reason.length?' ('+reason.join(' и ')+' найдены по сумме углов)':''}.`;
   };
   const proofSide=i=>`${info[i].x} = ${info[i].y}.`;
   function matchRatio(i,j) {
    const {x:a,y:b,p,q}=info[i], {x:c,y:d,p:r,q:s}=info[j];
    if (have(p,q)&&have(r,s)) return same(p*s,r*q);
    return (equalSides.includes(i)&&equalSides.includes(j))||
     relation.ratios.has(connect([a,d].sort().join('*'),[c,b].sort().join('*')));
   }
   const proofRatio=(i,j)=>{
    const a=info[i],b=info[j];
    const value=have(a.p,a.q)&&have(b.p,b.q)?` (${pretty(a.p)}/${pretty(a.q)} = ${pretty(b.p)}/${pretty(b.q)})`:
     equalSides.includes(i)&&equalSides.includes(j)?' (обе дроби равны 1)':'';
    return `${a.x}/${a.y} = ${b.x}/${b.y}${value}.`;
   };
   const other=order.map(i=>second[i]).join('');
   const k=info.find(x=>have(x.p,x.q));
   const result=(criterion,steps)=>({criterion,steps,other,k:k?k.p/k.q:null,score:anglesMatch.length+equalSides.length});
   if (info.some(({A,B})=>have(A,B)&&!same(A,B)))return null;
   if (goal==='congruent') {
    if(info.some(({p,q})=>have(p,q)&&!same(p,q)))return null;
    if (equalSides.length===3) return result('По трём сторонам',equalSides.map(proofSide));
    for (const [i,j,m] of cyclic)if(anglesMatch.includes(i)&&equalSides.includes(j)&&equalSides.includes(m)){
     return result('По двум сторонам и углу между ними',[proofSide(j),proofSide(m),proofAngle(i)]);
    }
    if (anglesMatch.length>=2&&equalSides.length) {
     const i=equalSides[0], [a,b]=cyclic[i].slice(1);
     const used=anglesMatch.filter(x=>x!==i);
     return result('По стороне и двум прилежащим углам',[
      ...anglesMatch.slice(0,2).map(proofAngle),
      ...(used.length<2?[`Третьи углы равны, поскольку сумма углов каждого треугольника 180° (${proofAngle(a)} ${proofAngle(b)})`]:[]),
      proofSide(i)
     ]);
    }
    for (const i of anglesMatch)if(same(info[i].A,90)&&same(info[i].B,90)&&equalSides.includes(i)&&equalSides.some(j=>j!==i)){
     return result('По гипотенузе и катету',[proofAngle(i),proofSide(i),proofSide(equalSides.find(j=>j!==i))]);
    }
   } else {
    const measured=info.filter(({p,q})=>have(p,q));
    if (measured.some(x=>!same(x.p*measured[0].q,measured[0].p*x.q)))return null;
    if (anglesMatch.length>=2) return result('По двум углам',anglesMatch.slice(0,2).map(proofAngle));
    if ((matchRatio(0,1)&&matchRatio(0,2))||(matchRatio(0,1)&&matchRatio(1,2))||(matchRatio(0,2)&&matchRatio(1,2))){
     return result('По трём пропорциональным сторонам',[[0,1],[0,2],[1,2]].filter(([i,j])=>matchRatio(i,j)).slice(0,2).map(([i,j])=>proofRatio(i,j)));
    }
    for(const [i,j,m] of cyclic)if(anglesMatch.includes(i)&&matchRatio(j,m)){
     return result('По двум пропорциональным сторонам и углу между ними',[proofRatio(j,m),proofAngle(i)]);
    }
   }
   return null;
  }).filter(Boolean).sort((a,b)=>b.score-a.score);
  return {result:attempts[0]||null};
 }
 function proveParallel(source) {
  const given=new Set(),errors=[];
  if(source.length>1500)return {errors:['Укороти список связей.']};
  for(const entry of source.toUpperCase().split(/[;,\n]+/u)){
   const piece=entry.trim().replace(/\s+/gu,' ').replace(/^(?:ТОЧКА )/u,'')
    .replace(/ (?:ЛЕЖИТ НА|ПРИНАДЛЕЖИТ) (?:ОТРЕЗКУ |ОТРЕЗКЕ )?/u,'∈').replace(/\s+/gu,'');
   if(!piece)continue;
   if(/^(?:D∈AB|D∈BA|D∈\[AB\]|D∈\[BA\])$/u.test(piece)){
    given.add('D');continue;
   }
   if(/^(?:E∈AC|E∈CA|E∈\[AC\]|E∈\[CA\])$/u.test(piece)){given.add('E');continue;}
   if(/^(?:DE|ED)(?:∥|\|\|)(?:BC|CB)$|^(?:BC|CB)(?:∥|\|\|)(?:DE|ED)$/u.test(piece)){given.add('parallel');continue;}
   errors.push(`Проверь «${entry.trim().slice(0,40)}». Здесь нужны условия D ∈ AB, E ∈ AC и DE ∥ BC.`);
  }
  if(errors.length)return {errors};
  const missing=[['D','D ∈ AB'],['E','E ∈ AC'],['parallel','DE ∥ BC']].filter(([key])=>!given.has(key)).map(([,label])=>label);
  return missing.length?{missing}:{result:[
   'D лежит внутри стороны AB, а E — внутри стороны AC. Поэтому лучи AD и AB совпадают, как и лучи AE и AC.',
   '∠DAE = ∠BAC — это общий угол.',
   '∠ADE = ∠ABC — соответственные углы при параллельных DE и BC и секущей AB.',
   '△ADE ∼ △ABC по двум равным углам. Соответственно AD/AB = AE/AC = DE/BC.'
  ]};
 }
 function polygon(source) {
  if(!source.trim())return {empty:true};
  if(source.length>1500)return {error:'Укороти запись координат.'};
  const rows=source.trim().replace(/\)\s*,\s*(?=[A-Za-zА-Яа-я])/gu,')\n').split(/\n+/u);
  if(rows.length<3||rows.length>26)return {error:'Введи от 3 до 26 вершин в порядке обхода контура.'};
  const points=[],labels=[];
  for(const [index,row] of rows.entries()){
   const entry=/^\s*([A-Za-zА-Яа-я]\d{0,2})?\s*\(?\s*([^;()]+?)\s*;\s*([^;()]+?)\s*\)?\s*$/u.exec(row);
   if(!entry)return {error:`Строка ${index+1}: запиши вершину в виде A(0; 2), используя точку с запятой между координатами.`};
   const pair=[number(entry[2]),number(entry[3])];
   if(pair.some(x=>!Number.isFinite(x)||Math.abs(x)>1e12))return {error:`Проверь координаты в строке ${index+1}.`};
   points.push(pair);labels.push((entry[1]||String.fromCharCode(65+index)).toUpperCase());
  }
  if(new Set(labels).size!==labels.length)return {error:'Обозначения вершин должны различаться.'};
  const origin=points[0],offset=points.map(([x,y])=>[x-origin[0],y-origin[1]]);
  const scale=Math.max(...offset.flatMap(p=>p.map(Math.abs)));
  if(!scale)return {error:'Вершины совпадают.'};
  const norm=offset.map(p=>p.map(x=>x/scale));
  const n=points.length, edges=norm.map((a,i)=>[a,norm[(i+1)%n]]);
  const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
  if(norm.some((p,i)=>norm.slice(0,i).some(q=>distance(p,q)<1e-12)))return {error:'Вершины совпадают.'};
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const sign=value=>Math.abs(value)<1e-12?0:Math.sign(value);
  function within(a,b,p) {
   return a.every((x,j)=>p[j]>=Math.min(x,b[j])-1e-12&&p[j]<=Math.max(x,b[j])+1e-12);
  }
  function crosses([a,b],[c,d]) {
   const [u,v,w,x]=[cross(a,b,c),cross(a,b,d),cross(c,d,a),cross(c,d,b)].map(sign);
   return (u*v<0&&w*x<0)||(!u&&within(a,b,c))||(!v&&within(a,b,d))||(!w&&within(c,d,a))||(!x&&within(c,d,b));
  }
  for(let i=0;i<n;i++) {
   const a=norm[(i+n-1)%n],b=norm[i],c=norm[(i+1)%n];
   if(!sign(cross(a,b,c))&&(within(a,b,c)||within(b,c,a)))return {error:'Соседние стороны накладываются друг на друга.'};
   for(let j=i+2;j<n;j++)
    if(!(i===0&&j===n-1)&&crosses(edges[i],edges[j]))return {error:'Стороны пересекаются. Проверь порядок обхода вершин.'};
  }
  const twice=edges.reduce((sum,[[x,y],[a,b]])=>sum+x*b-a*y,0);
  if(!sign(twice))return {error:'Контур вырожден: площадь равна нулю.'};
  const lengths=edges.map(([a,b])=>distance(a,b)*scale);
  const corners=norm.map((b,i)=>{
   const a=norm[(i+n-1)%n],c=norm[(i+1)%n];
   const dot=(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]);
   const inner=deg(Math.atan2(Math.abs(cross(a,b,c)),dot));
   return cross(a,b,c)*twice<0?360-inner:inner;
  });
  return {points:offset,labels,lengths,corners,P:lengths.reduce((a,b)=>a+b,0),S:Math.abs(twice)*scale*scale/2};
 }
 return Object.freeze({shapes,names,symbol,solve,parse,number,prove,proveParallel,polygon,polygonExample,pretty,fractionOperands,near,length,area,degrees,triangleSides,oppositeSides:side,trianglePoints});
})();
if (typeof module!=='undefined') module.exports=geometrySolver;
