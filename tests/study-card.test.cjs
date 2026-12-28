const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { resolve } = require('node:path');
const vm = require('node:vm');

const text = path => readFileSync(resolve(__dirname,'..',path), 'utf8');
const packs = vm.runInNewContext(text('education-pack-index.js') + '\nEDUCATION_PACKS');
const pilots = {5:['f02'], 7:['g02'], 8:['e07','s02','m04']};

function loadPack(grade){
 const {url, bytes, sha256} = packs[grade];
 const body = text(url);
 assert.equal(Buffer.byteLength(body), bytes);
 assert.equal(createHash('sha256').update(body).digest('hex'), sha256);
 return JSON.parse(body);
}

test('контрольные карточки содержат полный набор урока', () => {
 for(const [grade, ids] of Object.entries(pilots)){
  const {study} = loadPack(grade);
  for(const id of ids){
   const card = study.cards[id];
   assert.equal(card.schema, 1, id);
   assert.ok(card.definition.trim(), id);
   for(const key of ['meaning','purpose','when','why','prerequisites']){
    assert.ok(card.explanation[key].trim(), id + ' ' + key);
   }
   for(const item of card.formulas){
    for(const field of ['title','expression','notation','conditions','explanation']){
     const value=field==='expression'&&typeof item[field]==='object'?item[field].tex:item[field];
     assert.ok(value.trim(), id + ' ' + field);
    }
   }
   for(const field of ['examples','practice']){
    assert.ok(card[field].length >= 5, id + ' ' + field);
    assert.deepEqual([...new Set(card[field].map(item=>item.level))].sort(), [1,2,3], id);
    for(const item of card[field]){
     assert.ok(item.problem.trim() && item.answer.trim());
     assert.ok((item.steps || item.solution).length > 0);
     if(field === 'examples')assert.ok(item.method.trim());
    }
   }
   for(const item of card.errors){
    for(const field of ['wrong','reason','right','explanation'])assert.ok(item[field].trim());
   }
   for(const field of ['algorithm','cases','errors','memo','related'])assert.ok(card[field].length > 0);
  }
 }
});

test('адаптация сохраняет содержимое предыдущих автономных пакетов', () => {
 const previous = {
  5:'education/class-5.4ced9aa87f1f.json',
  7:'education/class-7.2ff33de5b140.json',
  8:'education/class-8.10c1a6cc70c4.json'
 };
 for(const [grade,url] of Object.entries(previous)){
  const next = loadPack(grade);
  const original=require('./grade78-errata.cjs')(JSON.parse(text(url)));
  delete next.study.cards;
  delete next.study.graphs;
  delete next.study.supplements;
  delete next.study.curriculumCards;
  for(const topic of next.book){
   if(grade==='5')delete topic.card;
  }
  if(grade==='5'){
   for(const module of Object.values(next.study.equations||{}))delete module.card;
  }
  next.book=next.book.filter(book=>original.book.some(previous=>book.id===previous.id));
  next.study.sources=Object.fromEntries(Object.keys(original.study.sources).map(id=>[id,
   next.study.sources[id].filter(source=>!source.includes('Поурочная сверка RC1.5.88.'))]));
  assert.deepEqual(next,original);
  assert.ok(text('sw.js').includes(url));
 }
});

for(const [grade,oldHash,count] of [[5,'ffb2b37aa37e',59],[6,'ac4e80d06c47',71]]){
 test(`Класс ${grade}: авторские карточки совместимы с предыдущим офлайн-пакетом`,()=>{
  const url=`education/class-${grade}.${oldHash}.json`;
  const original=JSON.parse(text(url));
  const updated=loadPack(grade);
  const cards=[
   ...Object.values(updated.study.curriculumCards),
   ...updated.book.filter(topic=>!topic.equation).map(topic=>topic.card),
   ...Object.values(updated.study.equations).map(module=>module.card)
  ];
  assert.equal(cards.length,count);
  for(const card of cards){
   assert.equal(card.schema,1);
   assert.ok(card.introduction&&card.definition&&card.explanation.why&&card.explanation.nextStudy);
   assert.ok(card.tables[0].rows.length&&card.algorithm.length>=2);
   assert.equal(card.examples.length,2);
   assert.ok(card.examples.every(example=>example.steps.length&&example.check));
   assert.ok(card.errors.length&&card.practice.length===2);
  }
  delete updated.study.curriculumCards;
  for(const topic of updated.book)delete topic.card;
  for(const module of Object.values(updated.study.equations))delete module.card;
  assert.deepEqual(updated,require('./errata134.cjs')(original));
  assert.ok(text('sw.js').includes(url));
 });
}

for(const [grade,hash,total] of [[7,'e4ffe3bfad2f',93],[8,'107775d33d7c',89]]){
 test(`Класс ${grade}: авторские материалы, переход со старого пакета и исправления задач`,()=>{
  const url=`education/class-${grade}.${hash}.json`;
  const previous=require('./grade78-errata.cjs')(JSON.parse(text(url)));
  const pack=loadPack(grade);
  const cards=pack.study.curriculumCards;
  assert.equal(Object.keys(cards).length,total);
  for(const id of [...Object.keys(pack.theory),...pack.book.map(t=>t.id),...Object.keys(pack.study.equations)]){
   assert.ok(cards[id],id);
  }
  for(const [id,c] of Object.entries(cards)){
   assert.equal(c.schema,1);
   assert.ok(c.introduction&&c.definition&&c.explanation.professions&&c.explanation.nextStudy,id);
   assert.ok(c.tables[0].rows.length&&c.examples.some(e=>e.steps.length&&e.check),id);
   if(!pack.study.equations[id]&&!pack.book.find(t=>t.id===id)?.editorial){
    assert.ok(c.algorithm.length>=2&&c.practice.length&&c.errors.length,id);
   }
  }
  if(grade===8){
   const lines=previous.study.supplements.i01.theory;
   lines.splice(1,2,lines[1]+'\\r'+lines[2]);
   for(const {text} of pack.practice.z045.flat()){
    const sides=text.match(/AO=OC=(\d+), BO=OD=(\d+)\. AB=(\d+)/);
    if(!sides)continue;
    const [,a,b,c]=sides.map(Number);
    assert.ok(Math.abs(a-b)<c&&c<a+b,text);
   }
  }
  delete pack.study.curriculumCards;
  assert.deepEqual(pack,previous);
  assert.ok(text('sw.js').includes(url));
 });
}


test('Класс 9 · сохранность исходного пакета и покрытие карточек',()=>{
 const pack=loadPack(9);
 const cards=pack.study.curriculumCards;
 const url='education/class-9.057eee808047.json';
 assert.equal(Object.keys(cards).length,88);
 for(const id of [...Object.keys(pack.theory),...pack.book.map(t=>t.id),...Object.keys(pack.study.equations)])assert.ok(cards[id],id);
 for(const [id,c] of Object.entries(cards)){
  assert.equal(c.schema,1);
  assert.ok(c.introduction && c.explanation.professions && c.explanation.nextStudy,id);
  assert.ok(c.practice.some(t=>t.problem && t.answer),id);
  if(!pack.study.equations[id]&&!pack.book.find(t=>t.id===id)?.editorial)assert.ok(c.definition && c.examples.length,id);
 }
 delete pack.study.curriculumCards;
 assert.deepEqual(pack,require('./errata134.cjs')(JSON.parse(text(url))));
 assert.ok(text('sw.js').includes(url));
});

test('Класс 10 · сохранность исходного пакета и покрытие карточек',()=>{
 const pack=loadPack(10);
 const cards=pack.study.curriculumCards;
 const url='education/class-10.95ecc64fe131.json';
 assert.equal(Object.keys(cards).length,128);
 for(const id of [...Object.keys(pack.theory),...pack.book.map(t=>t.id),...Object.keys(pack.study.equations)])assert.ok(cards[id],id);
 for(const [id,c] of Object.entries(cards)){
  assert.equal(c.schema,1);
  assert.ok(c.introduction && c.explanation.professions && c.explanation.nextStudy,id);
  assert.ok(c.practice.some(t=>t.problem && t.answer),id);
  if(!pack.study.equations[id]&&!pack.book.find(t=>t.id===id)?.editorial)assert.ok(c.definition && c.examples.length,id);
 }
 delete pack.study.curriculumCards;
 assert.deepEqual(pack,require('./errata134.cjs')(JSON.parse(text(url))));
 assert.ok(text('sw.js').includes(url));
});

test('Класс 11 · сохранность исходного пакета и покрытие карточек',()=>{
 const pack=loadPack(11);
 const cards=pack.study.curriculumCards;
 const url='education/class-11.a7934db8854e.json';
 assert.equal(Object.keys(cards).length,97);
 for(const id of [...Object.keys(pack.theory),...pack.book.map(t=>t.id),...Object.keys(pack.study.equations)])assert.ok(cards[id],id);
 for(const [id,c] of Object.entries(cards)){
  assert.equal(c.schema,1);
  assert.ok(c.introduction && c.explanation.professions && c.explanation.nextStudy,id);
  assert.ok(c.practice.some(t=>t.problem && t.answer),id);
  if(!pack.study.equations[id]&&!pack.book.find(t=>t.id===id)?.editorial)assert.ok(c.definition && c.examples.length,id);
 }
 delete pack.study.curriculumCards;
 assert.deepEqual(pack,require('./errata134.cjs')(JSON.parse(text(url))));
 assert.ok(text('sw.js').includes(url));
});
