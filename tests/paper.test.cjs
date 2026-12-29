const test=require('node:test')
const assert=require('node:assert/strict')
const m=require('../paper-core.js')
test('Три медианы и высота на продолжение',()=>{
 const A=[0,0],B=[6,0],C=[0,8]
 assert.deepEqual(m.approach('Медиана',A,B,C),[3,4])
 for(const [a,b,c] of [[A,B,C],[B,C,A],[C,A,B]]){
  assert.ok(m.dist(m.mix(a,m.mid(b,c),2/3),[2,8/3])<1e-10)
 }
 assert.deepEqual(m.foot([-1,4],A,B),[-1,0])
 assert.ok(m.dist(m.approach('Биссектриса',A,B,C),[24/7,24/7])<1e-9)
})
test('Каждая пара ровно один раз',()=>{
 const p=m.pairs([1,2,3,4],'Соединить все')
 assert.equal(new Set(p.map(String)).size,6)
 assert.equal(p.filter(pair=>pair.includes(2)).length,3)
})
test('Масштаб и границы',()=>{
 const o=m.fit({s:5,x:-25,y:-45},{x:0,y:-130,width:210})
 assert.ok(o.x>=7.99&&o.x+210*o.s<=616.01&&o.y>=130*o.s)
})
test('Калькулятор, разрыв, область корня и недопустимый ввод',()=>{
 for(const [s,v] of [['sin(π/2)',1],['5!',120],['sin(30°)',.5],['2^3^2',512],['√(9)',3],['root(3;-8)',-2],['25%',.25],['log(100)',2]])assert.equal(m.compile(s)(),v)
 assert.equal(m.compile('sin(30)',true)(),.5)
 for(const s of ['1/0','ln(-2)','x_1','1+','171!','alert(1)'])assert.throws(()=>m.compile(s)())
 assert.ok(Number.isNaN(m.compile('1/x',false,true)(0)))
 assert.ok(Number.isNaN(m.compile('√(x)',false,true)(-1)))
})
test('Переход между классами',()=>assert.deepEqual([0,4,5,4,5,11].map(m.junior),[true,true,false,true,false,false]))
test('Миграция и сериализация',()=>{
 const a=m.migrate({DUO:1,items:[{text:'Пример',x:10,y:15}],marks:[{n:'Здесь',y:12}]})
 assert.equal(a.DUO,2)
 assert.deepEqual(m.migrate(JSON.parse(JSON.stringify(a))),a)
 assert.throws(()=>m.migrate({...a,items:[a.items[0],a.items[0]]}))
})
