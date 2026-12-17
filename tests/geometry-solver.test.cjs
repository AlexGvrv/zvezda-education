'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {shapes,solve,parse,number,prove,near,polygon,polygonExample}=require('../geometry-solver.js');

function solutions(shape,data){
 const result=solve(shape,data);
 assert.equal(result.error,undefined,`${shape} ${JSON.stringify(data)}: ${result.error}`);
 return result.solutions;
}
function has(shape,data,key,expected){
 const candidates=solutions(shape,data);
 assert.ok(candidates.some(({values})=>near(values[key],expected)),`${shape} ${JSON.stringify(data)}: ${key} = ${expected}`);
}
for(const [id,shape] of Object.entries(shapes)){
 if(id==='polygon')continue;
 test(`${shape.name} — пример даёт чертёж, все величины согласованы`,()=>{
  for(const {values,steps} of solutions(id,shape.example)){
   for(const key of shape.dimensions)assert.ok(Number.isFinite(values[key]),key);
   for(const [key,value] of Object.entries(shape.example))assert.ok(near(values[key],value));
   for(const step of Object.values(steps)){
    assert.ok(step.formula);
    for(const [k,value] of step.args)assert.ok(near(values[k],value));
   }
   const complete=Object.fromEntries(shape.fields.filter(key=>key in values).map(key=>[key,values[key]]));
   assert.ok(solutions(id,complete).some(candidate=>shape.dimensions.every(key=>near(values[key],candidate.values[key]))));
  }
 });
}
test('Две SSA-конфигурации действительно удовлетворяют одному условию',()=>{
 const found=solutions('triangle',{b:10,a:12,A:35});
 assert.equal(found.length,2);
 assert.ok(found[0].values.C<90&&found[1].values.C>90);
 assert.notEqual(found[0].values.c,found[1].values.c);
 assert.equal(solve('triangle',{b:4,a:15,A:70}).solutions.length,0);
 assert.equal(solutions('triangle',{b:6,a:12,A:30}).length,1);
});
test('Тригонометрия, высоты и обратные задачи',()=>{
 has('right',{a:8,tanA:.75},'b',6);
 has('right',{c:10,A:30},'b',5);
 has('triangle',{A:30,B:60,hb:2},'b',2/Math.sqrt(3));
 has('triangle',{A:30,B:60,C:90,S:6},'R',Math.sqrt(6/(Math.sqrt(3)/2)));
 has('equilateral',{S:16*Math.sqrt(3)},'a',8);
 has('isosceles',{A:45,S:8},'c',4*Math.SQRT2);
 const partial=solutions('triangle',{A:30,B:60})[0];
 assert.equal(partial.values.C,90);
 assert.ok(!('a' in partial.values));
 assert.ok(!('tanC' in partial.values));
});
test('Некорректные данные и вырожденные фигуры',()=>{
 for(const [id,data] of [
  ['triangle',{a:1,b:2,c:3}],['triangle',{A:100,B:90}],['triangle',{sinA:1.04}],['triangle',{A:90,tanA:2}],
  ['triangle',{cosA:-1}],['right',{B:89}],['rectangle',{a:3,b:4,d:6}],['rectangle',{P:12,S:11}],
  ['trapezoid',{a:5,b:5}],['trapezoid',{a:10,b:3,c:2,d:2}],['circle',{r:-3}],['regular',{n:2}],
  ['regular',{n:4.5}],['ellipse',{w:2,u:3}],['cylinder',{r:3,h:0}],['frustum',{R:4,r:8}],['sector',{T:360}],
  ['segment',{r:2,d:6}],['cone',{r:5,l:3}]
 ])assert.ok(solve(id,data).error,`${id} ${JSON.stringify(data)}`);
});
test('Площадь и диагональ, окружность, стереометрия',()=>{
 const rect=solutions('rectangle',{d:10,S:48});
 assert.equal(rect.length,2);
 for(const {values} of rect)assert.ok(near(values.P,28));
 has('circle',{S:25*Math.PI},'L',10*Math.PI);
 has('sector',{r:4,S:4*Math.PI},'T',90);
 has('segment',{r:5,d:8},'T',2*Math.asin(.8)*180/Math.PI);
 assert.equal(solutions('segment',{r:5,d:8}).length,2);
 has('cube',{St:54},'V',27);
 has('cone',{r:3,l:5},'V',12*Math.PI);
 has('pyramid',{a:6,h:4},'l',5);
 has('triPrism',{a:3,b:4,c:5,h:8},'V',48);
 has('frustum',{R:5,r:2,h:4},'V',52*Math.PI);
 has('sphere',{r:3},'St',36*Math.PI);
});
test('Условие и числа: запятая, градусы, единицы, π, корни и недопустимый ввод',()=>{
 assert.deepEqual(parse('Дано: sin α = 0,5;  угол бета = 60°\nвысота к c = 3 см','triangle').values,{sinA:.5,B:60,hc:3});
 assert.deepEqual(parse('тангенс альфа=3/4, высота=6,5 см','cylinder').values,{h:6.5});
 assert.equal(parse('тангенс альфа=3/4, высота=6,5 см','cylinder').errors.length,1);
 assert.equal(parse('a=3 см; b=4 м','rectangle').errors.length,1);
 assert.equal(parse('S=12 см','circle').errors.length,1);
 assert.equal(parse('a=3; a=4','triangle').errors.length,1);
 assert.equal(parse('a=3; широта=12','rectangle').errors.length,1);
 assert.equal(parse('a=<img onerror=alert(1)>','square').errors.length,1);
 assert.equal(number('2π + √(16)/2'),2*Math.PI+2);
 assert.equal(number('2^3^2'),512);
 assert.ok(near(number('sin(30)'),.5));
 assert.ok(Number.isNaN(number('1/0')));
});
test('Подобие — по двум углам, трём сторонам и углу между пропорциональными сторонами',()=>{
 const cases=[
  [{A:40,B:60},{B:40,C:60},'','По двум углам','EFD'],
  [{a:3,b:4,c:5},{a:6,b:8,c:10},'','По трём пропорциональным сторонам','DEF'],
  [{},{},'∠A = ∠D; AB/DE = AC/DF','По двум пропорциональным сторонам и углу между ними','DEF'],
  [{},{},'∠BAC = ∠EDF\n∠ABC = ∠DEF','По двум углам','DEF']
 ];
 for(const [a,b,text,criterion,order] of cases){
  const found=prove(a,b,text,'similar').result;
  assert.equal(found?.criterion,criterion);assert.equal(found.other,order);
 }
});
test('Равенство и проверка достаточности условий',()=>{
 const cases=[
  [{a:3,b:4,c:5},{a:3,b:4,c:5},'','По трём сторонам'],
  [{},{},'∠A=∠D; AB=DE; AC=DF','По двум сторонам и углу между ними'],
  [{A:40,B:70,a:6},{A:40,B:70,a:6},'','По стороне и двум прилежащим углам'],
  [{},{},'∠C=90°; ∠F=90°; AB=DE; BC=EF','По гипотенузе и катету']
 ];
 for(const [a,b,text,criterion] of cases)assert.equal(prove(a,b,text,'congruent').result?.criterion,criterion);
 assert.equal(prove({A:25},{A:25},'','similar').result,null);
 assert.equal(prove({b:5,a:7,A:30},{b:10,a:14,A:30},'','similar').result,null);
 assert.equal(prove({a:3,b:4,c:5},{a:6,b:8,c:10},'','congruent').result,null);
 assert.ok(prove({A:25},{A:30},'∠A=∠D','similar').errors);
 assert.ok(prove({},{},'∠C=90; ∠B=90','similar').errors);
});
test('Числовая проверка на 300 треугольниках с известными координатами',()=>{
 const {trianglePoints}=require('../geometry-solver.js');
 for(let i=1;i<=300;i++){
  const c=1+(i%17), x=((i*3)%29-8)/4, y=.4+((i*7)%23)/2;
  const b=Math.hypot(x-c,y),a=Math.hypot(x,y),expected=c*y/2;
  const A=Math.atan2(y,x)*180/Math.PI;
  has('triangle',{a,b,c},'S',expected);has('triangle',{a,b,c},'A',A);
  has('triangle',{a,c,A},'b',b);has('triangle',{b,c,A},'a',a);
  const [,[bx,by],right]=trianglePoints({a,b,c});
  const scale=Math.max(a,b,c);
  assert.ok(near(right[0]*scale,c)&&Math.abs(bx-x/scale)<1e-12&&near(by*scale,y));
 }
});

test('Многоугольник с вогнутым углом, обратный обход и самопересечение',()=>{
 const first=polygon(polygonExample), reversed=polygon(polygonExample.split('\n').reverse().join('\n'));
 assert.ok(near(first.S,18));assert.ok(near(first.S,reversed.S));assert.ok(near(first.P,reversed.P));
 assert.ok(first.corners[3]>180&&near(first.corners.reduce((a,b)=>a+b,0),540));
 assert.ok(polygon('A(0;0), B(3;3), C(0;3), D(3;0)').error);
 assert.ok(polygon('A(0;0)\nB(1;0)\nC(2;0)').error);
 assert.ok(polygon('A(0;0)\nB(3;0)\nB(0;3)').error);
});
test('Подобие при параллельном сечении опирается на принадлежность обеих точек',()=>{
 const {proveParallel}=require('../geometry-solver.js');
 assert.deepEqual(proveParallel('DE ∥ BC').missing,['D ∈ AB','E ∈ AC']);
 assert.match(proveParallel('D ∈ AB; E лежит на отрезке AC; CB || ED').result[2],/соответственные углы/);
 assert.ok(proveParallel('D ∈ AC; E ∈ AB; DE ∥ BC').errors);
 assert.equal(prove({a:3,b:4,c:5},{a:6,b:8.00000001,c:10},'','similar').result,null);
});
test('Медианы, биссектрисы и противоречивые отношения',()=>{
 has('triangle',{c:5,b:3,a:4},'mc',2.5);
 has('triangle',{mb:Math.sqrt(73)/2,a:4,c:5},'b',3);
 has('right',{b:3,a:4},'lc',12*Math.SQRT2/7);
 assert.ok(prove({a:3,b:4,c:5},{a:6,b:8,c:10},'BC/EF = AC/DE','similar').errors);
});
test('Обозначения сторон едины в условии, формулах и доказательствах',()=>{
 for(const [id,example,expected] of [
  ['triangle','AC=5; BC=3; AB=4',{a:4,b:3,c:5}],
  ['right','гипотенуза=5; CB=3; ВА=4',{a:4,b:3,c:5}],
  ['isosceles','AC=6; BC=5; AB=5',{a:5,b:5,c:6}],
  ['equilateral','BA=6; CB=6; CA=6',{a:6,b:6,c:6}],
  ['triPrism','AC=5; BC=3; AB=4; h=7',{a:4,b:3,c:5,h:7}]
 ]){
  const data=parse(example,id);
  assert.deepEqual(data.errors,[]);
  assert.deepEqual(data.values,expected);
  assert.ok(solutions(id,data.values).length);
 }
 assert.deepEqual(parse('высота к AB = 3; медиана к BC = 4','triangle').values,{ha:3,mb:4});
 assert.equal(parse('AB=5; a=4','triangle').errors.length,1);
 assert.equal(solutions('right',{b:3,a:4})[0].steps.c.formula,'c = √(a² + b²)');
 assert.equal(solutions('right',{b:3,a:4})[0].values.B,90);
 assert.equal(prove({},{},'∠B=90°; ∠E=90°; AC=DF; AB=DE','congruent').result.criterion,'По гипотенузе и катету');
 assert.equal(prove({a:4,b:3,c:5},{},'AB=DE; BC=EF; AC=DF','congruent').result.other,'DEF');
 assert.equal(prove({a:5e-12,b:3e-12,c:4e-12},{a:5.1e-12,b:3e-12,c:4e-12},'','congruent').result,null);
});
test('Дробь сохраняет корень, индекс, градусы и обозначение площади основания',()=>{
 const {fractionOperands}=require('../geometry-solver.js');
 assert.equal(fractionOperands('a = √(d² + e²)/2'),'a = (√(d² + e²))/2');
 assert.equal(fractionOperands('V/S осн.'),'V/(S осн.)');
 assert.equal(fractionOperands('hₐ/(sin β)'),'(hₐ)/(sin β)');
 assert.equal(fractionOperands('π·r·θ/180°'),'π·r·θ/(180°)');
 assert.equal(fractionOperands('S осн./hₐ'),'(S осн.)/(hₐ)');
});
