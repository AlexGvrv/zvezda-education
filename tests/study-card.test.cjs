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
  const original=JSON.parse(text(url));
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
  assert.deepEqual(updated,original);
  assert.ok(text('sw.js').includes(url));
 });
}
