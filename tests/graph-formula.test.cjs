'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {compile,inspect}=require('../graph-formula');
const {graphic,modelFor,properties,recognizeFormula}=require('../function-graph');

test('приоритеты, неявное умножение, параметры и десятичные числа',()=>{
 const formula=compile('f(x) = -2x² + ax + 1,5 + 2^3^2');
 assert.deepEqual(formula.parameters,['a']);
 assert.equal(formula.use({a:3}).fn(2),511.5);
 assert.equal(compile('2^(-3)').use().fn(0),.125);
 assert.equal(compile('2e-2x').use().fn(3),.06);
 assert.equal(compile('|x-1| + cos(pi)*2').use().fn(-2),1);
});

test('вещественные корни, степени, логарифмы и недопустимые аргументы',()=>{
 const fn=compile('root(3; x) + x^(2/3) + log(8;2)').use().fn;
 assert.equal(fn(-8),5);
 assert.ok(Number.isNaN(compile('sqrt(x)').use().fn(-1)));
 assert.ok(Number.isNaN(compile('log(x;1)').use().fn(2)));
 assert.ok(Number.isNaN(compile('0*(1/x)').use().fn(0)));
 assert.ok(Number.isNaN(compile('tan(x)').use().fn(Math.PI/2)));
 assert.ok(Number.isNaN(compile('asin(x)').use().fn(2)));
 assert.equal(compile('ctg(pi/4)').use().fn(0).toPrecision(8),'1.0000000');
});

test('кусочная функция сохраняет условия, скачок и включённую точку',()=>{
 const formula=compile('x < 0: 1\n0 <= x < 2: x+3\nиначе: 7');
 const {fn}=formula.use();
 assert.equal(fn(-2),1);
 assert.equal(fn(0),3);
 assert.equal(fn(1),4);
 assert.equal(fn(2),7);
 const report=inspect(formula,{},-3,3);
 assert.deepEqual(report.breaks,[0,2]);
 assert.ok(report.markers.some(point=>point.x===0&&point.open&&point.y===1));
 assert.ok(report.markers.some(point=>point.x===2&&!point.open&&point.y===7));
 const point=inspect(compile('x=0,123: 2'),{},-1,1);
 assert.equal(point.defined,true);
 assert.equal(point.markers[0].x,.123);
});

test('поиск границ не соединяет ветви у полюсов и ступеней',()=>{
 const pole=inspect(compile('1/(x-0.123)^2'),{},-3,3);
 assert.equal(pole.breaks.length,1);
 assert.ok(Math.abs(pole.breaks[0]-.123)<1e-10);
 assert.deepEqual(pole.roots,[]);
 const step=inspect(compile('floor(x)'),{},-3.1,3.2);
 assert.equal(step.breaks.length,7);
 assert.ok(step.markers.some(point=>point.open));
});

test('узнаваемые формулы сохраняют аналитическое описание, ОДЗ и выколотые точки',()=>{
 const polynomial=compile('a*(x-2)^2-3');
 const parabola=recognizeFormula(polynomial.recognize({a:2}),polynomial.tex);
 assert.equal(parabola.h,2);
 assert.equal(parabola.v,-3);
 assert.equal(parabola.fn(0),5);
 const fraction=compile('2/(x-4) + 1');
 const hyperbola=recognizeFormula(fraction.recognize(),fraction.tex);
 assert.ok(Number.isNaN(hyperbola.fn(4)));
 assert.ok(Math.abs(hyperbola.fn(5)-3)<1e-12);
 assert.deepEqual(hyperbola.asymptotes,[{axis:'x',value:4},{axis:'y',value:1}]);
 const hole=compile('(x-2)/(x-2)');
 const removed=recognizeFormula(hole.recognize(),hole.tex);
 assert.ok(removed.markers[0].open);
 assert.ok(Number.isNaN(removed.fn(2)));
 assert.equal(compile('x/x + x^2').recognize(),null);
});

test('обе ветви полупараболы и изменённое окно координат',()=>{
 const left=modelFor('half',{a:-1,h:2,v:4,side:-1});
 const right=modelFor('half',{a:-1,h:2,v:4,side:1});
 assert.deepEqual(left.roots,[0]);
 assert.deepEqual(right.roots,[4]);
 assert.equal(left.fn(2),4);
 assert.ok(Number.isNaN(left.fn(4)));
 assert.ok(Number.isNaN(right.fn(0)));
 assert.equal(properties(left).find(([name])=>name==='Область определения D')[1],'(−∞; 2]');
 const view=graphic(right,{window:{lo:2,hi:4,ylo:0,yhi:5},flags:['roots']});
 assert.match(view,/class="fg-curve" d="M/);
 assert.doesNotMatch(view,/NaN|Infinity/);
});

test('разрешены только математические операции и известные имена',()=>{
 for(const source of ['','window.alert(1)','x.foo','x**','x; y','sqrt(x','x < 0: x\n2','log(x;2;3)','<img onerror=alert(1)>']){
  assert.throws(()=>compile(source),undefined,source);
 }
});
