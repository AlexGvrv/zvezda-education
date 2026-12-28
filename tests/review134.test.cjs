const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = f => fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const packs = vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
const data = Object.fromEntries(Array.from({length:11},(_,n)=>[n+1,JSON.parse(read(packs[n+1].url))]));
const card = (g,id) => data[g].study.primaryCards?.[id] || data[g].study.curriculumCards?.[id] ||
 data[g].study.equations?.[id]?.card || data[g].book.find(b=>b.id===id)?.card;

test('Модуль сохраняет обе черты, условие, обоснование и ответ',()=>{
 for (const [id,x,answer] of [['z060',1,'x ≥ 1'],['z18',2,'a > 0']]){
  const t=card(9,id).practice[2];
  assert.ok(t.problem.includes('|x−'+x+'|'));
  assert.ok(t.answer.includes(answer));
  assert.ok(t.solution.length>=3);
 }
});

test('Банки без незаполненных параметров, численные ответы и подстановки согласованы',()=>{
 let total=0;
 for(const d of Object.values(data)){
  for(const tasks of Object.values(d.practice))for(const t of tasks.flat()){
   total++;
   for(const field of ['text','answer','solution'])assert.ok(String(t[field]??'').trim(),t.text);
   assert.doesNotMatch(JSON.stringify(t),/\bi\b|\$\{|undefined|NaN|\d+\/\d+π/);
  }
 }
 assert.equal(total,13168);
 for(let n=1;n<=10;n++){
  for(const [g,id,l,a] of [[6,'z021',2,-n+2*n-(n+4)],[6,'z026',1,n*n+2*n],[11,'z087',1,n*n-2*n*n]]){
   const t=data[g].practice[id][l][n-1];
   assert.equal(Number(t.answer),a);
   assert.ok(t.solution.includes(String(a).replace('-','−')));
   assert.match(t.solution,/Проверка/);
  }
 }
});

test('Новая самопроверка отделена от разбора ошибки, повторение развивается по классам',()=>{
 const seen=new Set();
 for(const [g,ids] of Object.entries(require('./review134.json'))){
  for(const id of ids.transfer){
   const c=card(g,id), t=c.practice[0];
   assert.ok(t.solution.length && t.answer && !seen.has(t.problem),id);
   seen.add(t.problem);
   for(const error of c.errors)assert.ok(!t.problem.includes(error.wrong),id);
   assert.ok(!c.examples.some(e=>e.problem===t.problem),id);
  }
  for(const id of ids.repeat){
   const c=card(g,id), prior=card(g-1,id);
   assert.notEqual(c.introduction,prior.introduction);
   assert.notEqual(c.examples[0].problem,prior.examples[0].problem);
   assert.ok(c.explanation.nextStudy);
  }
 }
 assert.equal(seen.size,202);
});
