const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const read = file => readFileSync(resolve(__dirname,'..',file),'utf8');
const packs = vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
const baseline = {1:'0e98028f1c84',2:'b8fb91b89ebf',3:'16c5971b6bb8',4:'3f2d59b55983'};

for (const grade of [1,2,3,4]) {
 test(`Класс ${grade}: авторской редакцией покрыты учебные карточки и модули`, () => {
  const previous = `education/class-${grade}.${baseline[grade]}.json`;
  const prior = JSON.parse(read(previous));
  assert.ok(read('sw.js').includes(previous),previous);
  const entry = packs[grade];
  const body = read(entry.url);
  assert.equal(Buffer.byteLength(body),entry.bytes);
  assert.equal(createHash('sha256').update(body).digest('hex'),entry.sha256);
  const next = JSON.parse(body);
  const ruleIds = [...Object.keys(prior.theory), ...({2:['j15','j03','j04','z02'],3:['j08','j06','j07','z04'],4:['j14','j15','t04','j11','j12','g05','z06','z07','z08']}[grade]||[])];
  assert.deepEqual(Object.keys(next.study.primaryCards),ruleIds);
  const placement = ({id,title,grade,rules,primaryStandalone}) => ({id,title,grade,rules,primaryStandalone});
  assert.deepEqual(next.book.map(placement),prior.book.map(placement));
  const modules = pack => Object.entries(pack.study.equations || {}).map(([id,{title}]) => [id,title]);
  assert.deepEqual(modules(next),modules(prior));
  for (const field of ['practice','legacy','rc','edited']) assert.deepEqual(next[field],prior[field]);
  const cards = [
   ...Object.entries(next.study.primaryCards),
   ...next.book.map(({id,card}) => [id,card]),
   ...Object.entries(next.study.equations || {}).map(([id,{card}]) => [id,card])
  ];
  for (const [id,card] of cards) {
   assert.equal(card.schema,1,id);
   for (const value of [card.introduction,card.definition,...Object.values(card.explanation)]) {
    assert.ok(value.trim(),id);
   }
   assert.ok(card.explanation.purpose && card.explanation.professions && card.explanation.why,id);
   assert.ok(card.algorithm.length >= 3,id);
   assert.equal(card.examples.length,2,id);
   assert.equal(card.practice.length,2,id);
   for (const example of card.examples) {
    assert.ok(example.problem && example.method && example.steps.length && example.answer && example.check,id);
   }
   for (const {problem,answer,solution} of card.practice) {
    assert.ok(problem && answer && solution.length,id);
   }
   for (const {wrong,reason,right} of card.errors) {
    assert.ok(wrong && reason && right,id);
   }
   for (const {headers,rows} of card.tables) {
    assert.ok(rows.length,id);
    for (const row of rows) assert.equal(row.length,headers.length,id);
   }
   assert.doesNotMatch(JSON.stringify(card),/Марченко|ISBN|Google Книг|Печатные страницы/u,id);
  }
  assert.equal(cards.length,{1:19,2:27,3:43,4:63}[grade]);
  if(grade===4)assert.ok(cards.every(([,card])=>card.explanation.nextStudy));
 });
}
