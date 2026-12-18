const assert = require('node:assert/strict');
const {test} = require('node:test');
const graph = require('../function-graph.js');
const {modelFor, rootsAndBranches, properties, graphic, authoredSteps} = graph;
const prop=(model,key)=>properties(model).find(([name])=>name.startsWith(key))[1];
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8, x+' expected '+y);

test('прямая, постоянная, парабола с тремя случаями дискриминанта',()=>{
 const level=modelFor('linear',{k:0,b:3});
 assert.equal(level.fn(-5),3);
 assert.equal(prop(level,'Нули'),'Нет');
 assert.equal(prop(level,'Область значений'),'{3}');
 assert.match(prop(level,'Период'),/наименьшего нет/);
 assert.equal(modelFor('linear',{k:0,b:0}).allZeros,true);
 const positive=modelFor('quadratic',{a:1,b:-4,c:3});
 assert.deepEqual(positive.roots,[1,3]);
 assert.equal(positive.h,2);
 assert.equal(positive.v,-1);
 assert.equal(prop(positive,'Положительна'),'(−∞; 1) ∪ (3; +∞)');
 const one=modelFor('quadratic',{a:2,b:4,c:2});
 assert.deepEqual(one.roots,[-1]);
 assert.equal(one.fn(-1),0);
 assert.equal(modelFor('quadratic',{a:1,b:2,c:5}).roots.length,0);
 const down=modelFor('quadratic',{a:-1,b:6,c:-5});
 assert.deepEqual(down.roots,[1,5]);
 assert.equal(prop(down,'Область значений'),'(−∞; 4]');
 assert.equal(authoredSteps(positive).length,10);
 assert.doesNotMatch(graphic(positive,{step:0}),/class="fg-curve"/);
 assert.match(graphic(positive,{step:8}),/class="fg-curve"/);
});

test('выколотые точки, фрагменты области определения и открытые концы',()=>{
 for(const k of [-4,6]){
  const m=modelFor('reciprocal',{k,h:1,v:3});
  assert.ok(Number.isNaN(m.fn(1)));
  assert.equal(rootsAndBranches(m,-8,8).breaks[0],1);
  assert.equal(prop(m,'Возрастает')==='Нет',k>0);
  assert.match(graphic(m,{span:8,flags:['asymptotes']}),/fg-asymptote/);
  const path=graphic(m,{span:8}).match(/class="fg-curve" d="([^"]+)"/)[1];
  assert.ok(path.split('M').length>=3);
 }
 const sqrt=modelFor('sqrt',{a:-2,h:1,v:4});
 assert.ok(Number.isNaN(sqrt.fn(0)));
 assert.equal(sqrt.fn(1),4);
 assert.deepEqual(sqrt.roots,[5]);
 assert.equal(prop(sqrt,'Область значений'),'(−∞; 4]');
 const piece=modelFor('piece');
 assert.equal(piece.fn(0),0);
 assert.equal(piece.fn(-1),0);
 assert.equal(prop(piece,'Область значений'),'ℝ');
 assert.match(graphic(piece),/Левый предел \(0; 1\).*fg-open/);
 const gap=modelFor('piece',{s:1,a:0,b:3});
 assert.equal(prop(gap,'Область значений'),'(−∞; 0) ∪ [3; +∞)');
 const hole=modelFor('rational',{a:2,b:-2,c:1,d:-1});
 assert.ok(Number.isNaN(hole.fn(1)));
 assert.ok(hole.markers[0].open);
 assert.equal(hole.fn(2),2);
 assert.equal(prop(hole,'Асимптоты'),'Нет');
});

test('степени, логарифм и экспонента при разных основаниях',()=>{
 assert.equal(modelFor('power',{n:3}).fn(-2),-8);
 assert.equal(modelFor('power',{n:-2}).fn(-2),.25);
 near(modelFor('radical',{p:2,q:3}).fn(-8),4);
 assert.ok(Number.isNaN(modelFor('radical',{p:-1,q:2}).fn(0)));
 for(const base of [2,.5]){
  const exp=modelFor('exponential',{base,A:1,h:0,v:0});
  const log=modelFor('logarithm',{base,A:1,h:0,v:0});
  near(log.fn(exp.fn(-3)),-3);
  assert.equal(prop(exp,'Нули'),'Нет');
  assert.match(prop(log,'Нули'),/^1$/);
  assert.equal(prop(exp,'Возрастает')==='ℝ',base>1);
  assert.equal(prop(log,'Убывает')!=='Нет',base<1);
 }
});

test('периоды, знаки ветвей, касательная и преобразования',()=>{
 const tan=modelFor('tan',{A:1,B:2,h:0,v:0});
 near(tan.periodic,Math.PI/2);
 assert.ok(Number.isNaN(tan.fn(Math.PI/4)));
 assert.ok(rootsAndBranches(tan,-3,3).breaks.length>=4);
 const cot=modelFor('cot');
 assert.ok(Number.isNaN(cot.fn(0)));
 assert.match(prop(cot,'Убывает'),/\(/);
 near(modelFor('sin',{A:2,B:2,h:0,v:1}).fn(Math.PI/4),3);
 const transformed=modelFor('transform',{mode:0,A:-2,B:1,h:-3,v:1});
 assert.equal(transformed.fn(-3),1);
 assert.equal(transformed.fn(-2),-1);
 const compare=modelFor('compare',{k:2,b:3});
 assert.deepEqual(compare.markers.map(x=>[x.x,x.y]),[[-1,1],[3,9]]);
 const d=modelFor('derivative',{k:0,t:0});
 assert.equal(d.extrema.length,0);
 assert.equal(prop(d,'Возрастает'),'ℝ');
 const r=modelFor('rationalDerivative');
 assert.deepEqual(r.extrema.map(x=>[x.x,x.y]),[[-1,-2],[1,2]]);
 assert.match(prop(r,'Асимптоты'),/y = x/);
 for(const id of Object.keys(graph.options)){
  const model=modelFor(id);
  assert.equal(properties(model).length>=15,true,id);
  assert.match(graphic(model),/^<svg/,id);
 }
});

test('все формулы движка рендерятся локальным KaTeX',()=>{
 global.katex=require('../vendor/katex/katex.min.js');
 const math=require('../math-renderer.js');
 const scenarios=Object.keys(graph.options).map(id=>[id,{}]);
 scenarios.push(...Array.from({length:5},(_,mode)=>['transform',{mode,A:-1,B:-2,h:1,v:2}]));
 for(const [id,p] of scenarios){
  const model=modelFor(id,p);
  assert.match(math.block({tex:model.formula}),/<math\b/,model.formula);
 }
 const cubic=modelFor('transform',{mode:4,A:-2,B:-2,h:1,v:2});
 near(cubic.fn(0.5),-2);
 assert.match(cubic.mapping,/\(0,5; −2\)/);
 assert.match(prop(modelFor('sqrt',{a:1,h:2,v:3}),'Положительна'),/^\[2; \+∞\)$/);
});

test('касание параболы и прямой — корректный разделитель TeX и нулевой наклон',()=>{
 const formulas=[];
 graph.exampleList('compare',false,tex=>{formulas.push(tex);return tex;});
 assert.equal(formulas.at(-1),String.raw`y=x^2,\quad y=b`);
});

test('узкий график сохраняет деления и отображает начало координат один раз',()=>{
 const plot=graphic(modelFor('sqrt',{a:1,h:0,v:0}),{span:6,flags:['extrema']});
 assert.match(plot,/class="fg-origin"[^>]*>0<\/text>/);
 assert.doesNotMatch(plot,/>\(0; 0\)<\/text>/);
 const trig=graphic(modelFor('sin'),{span:6});
 assert.match(trig,/class="fg-tick fg-minor"/);
 assert.ok(trig.includes('x в радианах'));
});
