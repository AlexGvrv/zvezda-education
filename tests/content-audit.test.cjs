const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');
const {createHash} = require('node:crypto');

const read = file=>readFileSync(resolve(__dirname,'..',file),'utf8');
const readJson = file=>JSON.parse(read(file));

test('реестр и записи аудита согласованы, оценка не подставляется автоматически',()=>{
 const inventory=readJson('audit/rules_inventory.json');
 const assessment=readJson('audit/content_audit.json');
 assert.equal(inventory.records.length,580);
 assert.equal(assessment.cards.length,inventory.records.length);
 assert.deepEqual(assessment.cards.map(card=>card.id),inventory.records.map(card=>card.id));
 assert.equal(assessment.cards.filter(card=>card.review===null).length,563);
 assert.equal(assessment.cards.filter(card=>card.coverage==='новая карточка').length,4);
 for(const placement of inventory.records.flatMap(record=>record.placements)){
  assert.ok(placement.voice.latexFree);
  assert.ok(placement.grade>=1&&placement.grade<=11);
 }
});

test('новые пакеты совместимы с банками заданий и прежними идентификаторами',()=>{
 const previous={
  1:'class-1.16b6d721d718.json',2:'class-2.26cda813c91a.json',3:'class-3.4b8876efc4c6.json',
  5:'class-5.f04c2af5706a.json',6:'class-6.f3b4f4f7f068.json',7:'class-7.ceabab403a5a.json',8:'class-8.31522848e721.json',
  9:'class-9.e0a640ff5453.json',10:'class-10.fcdc7b214dd8.json',11:'class-11.a8b6e1ef58f4.json'
 };
 const current=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 for(const [grade,file] of Object.entries(previous)){
  const prior=readJson('education/'+file);
  const bytes=read(current[grade].url);
  const next=JSON.parse(bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),current[grade].sha256);
  for(const field of ['practice','legacy','rc','theory'])assert.deepEqual(next[field],prior[field],grade+' '+field);
  assert.deepEqual(next.book.filter(book=>prior.book.some(original=>original.id===book.id)),prior.book);
  assert.ok(read('sw.js').includes(file));
 }
});
