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
  1:'class-1.701233aa33a6.json',2:'class-2.846216b4cf0d.json',3:'class-3.8976bbded544.json',4:'class-4.3dfe6c0dfeb6.json',
  5:'class-5.f04c2af5706a.json',6:'class-6.f3b4f4f7f068.json',7:'class-7.ceabab403a5a.json',8:'class-8.31522848e721.json',
  9:'class-9.e0a640ff5453.json',10:'class-10.e303febe19e9.json',11:'class-11.a8b6e1ef58f4.json'
 };
 const current=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 for(const [grade,file] of Object.entries(previous)){
  const prior=require('./errata134.cjs')(require('./grade78-errata.cjs')(readJson('education/'+file)));
  const bytes=read(current[grade].url);
  const next=JSON.parse(bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),current[grade].sha256);
  for(const field of ['practice','legacy','rc','theory'])assert.deepEqual(next[field],prior[field],grade+' '+field);
  for(const original of prior.book){
   const book=next.book.find(candidate=>candidate.id===original.id);
   assert.ok(book,grade+' '+original.id);
   const fields=Object.keys(original).filter(field=>{
    if(Number(grade)<=4&&book.card?.introduction&&
      ['card','source','pages','theory','problem','steps','definition','reasoning','moreExamples','practiceExample','tables'].includes(field))return false;
    if(Number(grade)<=4&&original.source==='marchenko'&&field==='pages')return false;
    if(original.source==='atanasyan'&&['theory','moreExamples'].includes(field))return false;
    return !(Number(grade)===10&&original.source==='nikolsky'&&['theory','moreExamples'].includes(field));
   });
   for(const field of fields)assert.deepEqual(book[field],original[field],grade+' '+original.id+' '+field);
  }
  assert.ok(read('sw.js').includes(file));
 }
});

test('внутренняя сверка по Марченко сохраняет покрытие печатных страниц 7–140',()=>{
 const index=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 const runtime=read('education-runtime.js');
 const archive={
  1:'education/class-1.0e98028f1c84.json',2:'education/class-2.b8fb91b89ebf.json',
  3:'education/class-3.16c5971b6bb8.json',4:'education/class-4.3f2d59b55983.json'
 };
 const pages=new Set(),ids=new Set();
 for(const grade of [1,2,3,4]){
  const pack=readJson(archive[grade]||index[grade].url);
  for(const topic of pack.book.filter(book=>book.source==='marchenko')){
   assert.equal(topic.grade,grade);
   assert.ok(!ids.has(topic.id),topic.id);
   ids.add(topic.id);
   assert.ok(runtime.includes('"id":"'+topic.id+'"'),topic.id+' отсутствует в каталоге');
   assert.ok(topic.definition?.length>55,topic.id+' без определения');
   assert.ok(topic.reasoning?.length>65,topic.id+' без пояснения');
   assert.ok(topic.problem&&topic.steps?.length>=2,topic.id+' без разбора');
   if(topic.id.startsWith('march-'))assert.ok(topic.practiceExample?.steps.length>=2,topic.id);
   for(const span of topic.pages.split(',')){
    const [start,end=start]=span.split('–').map(Number);
    assert.ok(start>=7&&end<=140,topic.id+' неверные страницы');
    for(let page=start;page<=end;page++)pages.add(page);
   }
  }
 }
 assert.equal(ids.size,67);
 for(let page=7;page<=140;page++)assert.ok(pages.has(page),String(page));
 assert.match(runtime,/books\.google\.com\/books\?vid=ISBN9785699463039/);
});

test('строка темы всегда использует заголовок карточки',()=>{
 const runtime=read('education-runtime.js');
 const row=runtime.slice(runtime.indexOf('function academyTopicRow('),runtime.indexOf('function setAcademyTopicExpanded('));
 const render=vm.runInNewContext(row+'\nacademyTopicRow',{
  esc:String,academyTopicOpen:new Map(),btn:()=>'',stat:()=>({}),skillStatus:()=>'Не изучено'
 });
 const card={id:'j01',title:'Сложение однозначных чисел',rule:{}};
 for(const title of [undefined,'','   ','Сложение без перехода']){
  assert.match(render('school1b','0-1',card,title),/<span class="academy-topic-title">Сложение однозначных чисел<\/span>/);
 }
 assert.doesNotMatch(runtime,/academyTopicRow\(trackId,key,visible\[0\],title\)/);
});

test('сверка Никольского сохраняет 90 пунктов, прежние разборы и новые примеры',()=>{
 const index=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 const prior=readJson('education/class-10.e303febe19e9.json');
 const grade10=readJson(index[10].url),grade11=readJson(index[11].url);
 const points=grade=>new Set(grade.book.filter(topic=>topic.source==='nikolsky'&&topic.sourceSection.startsWith('Пункты '))
  .flatMap(topic=>topic.sourceSection.slice(7).split(',')));
 const inTen=points(grade10);
 assert.equal(inTen.size,83);
 assert.deepEqual([...points(grade11)].filter(point=>!inTen.has(point)),['10.1','10.2','10.3','10.4','11.5','11.6','11.7']);
 let improved=0;
 for(const original of prior.book.filter(topic=>topic.source==='nikolsky')){
  const current=grade10.book.find(topic=>topic.id===original.id);
  assert.deepEqual(current.theory.slice(0,original.theory.length),original.theory,original.id);
  const oldExamples=(original.moreExamples||[]).filter(example=>example.problem!=='Вычисли sin 75° с помощью суммы углов.');
  assert.deepEqual((current.moreExamples||[]).slice(0,oldExamples.length),oldExamples,original.id);
  if(current.theory.length===original.theory.length)continue;
  const last=current.moreExamples.at(-1);
  assert.ok(last.problem&&last.steps.length>=2,original.id);
  assert.ok(!oldExamples.some(example=>example.problem===last.problem),original.id);
  improved++;
 }
 assert.equal(improved,29);
 const {curriculumCards,supplements,...previousSections}=grade10.study;
 assert.deepEqual(previousSections,prior.study);
 assert.equal(Object.keys(supplements).length,4);
 for(const [id,item] of Object.entries(supplements)){
  assert.ok(grade10.theory[id]&&item.theory[0].length>70&&item.example.steps.length>=2,id);
 }
});

test('сверка Никольского для 11 класса покрывает оглавление и сохраняет учебный пакет',()=>{
 const index=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 const {study,...pack}=readJson(index[11].url);
 const prior=require('./errata134.cjs')(readJson('education/class-11.d2341fdb2a48.json'));
 const {curriculumCards,supplements,...sections}=study;
 const {book:currentBook,...currentData}=pack;
 const {study:priorStudy,book:priorBook,...priorData}=prior;
 assert.deepEqual(currentData,priorData);
 assert.deepEqual(currentBook.filter(topic=>topic.source!=='atanasyan'),priorBook.filter(topic=>topic.source!=='atanasyan'));
 assert.deepEqual(sections,priorStudy);
 assert.ok(read('sw.js').includes('education/class-11.d2341fdb2a48.json'));
 assert.equal(Object.keys(supplements).length,17);
 assert.equal(Object.values(supplements).reduce((sum,item)=>sum+item.examples.length,0),25);
 const rows=[...read('audit/nikolsky-grade11.md').matchAll(/^\| (\d+\.\d+)\*? \|.+?\((`[^\x60]+`)\) \|$/gm)];
 assert.equal(new Set(rows.map(row=>row[1])).size,97);
 for(const [,point,id] of rows){
  const supplement=supplements[id.slice(1,-1)];
  assert.ok(supplement?.theory.length&&supplement.examples.every(example=>example.problem&&example.steps.length>=2),point);
 }
});

test('сверка Мерзляка и Полякова связывает 38 параграфов с прежними карточками 9 класса',()=>{
 const index=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 const previous='education/class-9.7699ad9b43be.json';
 const {study,...pack}=readJson(index[9].url);
 const {study:priorStudy,...prior}=readJson(previous);
 const {curriculumCards,supplements,...sections}=study;
 assert.deepEqual(pack,prior);
 assert.deepEqual(sections,priorStudy);
 assert.ok(read('sw.js').includes(previous));

 const rows=[...read('audit/merzlyak-grade9.md').matchAll(/^\| (\d+) \|.*?\((\x60[a-z0-9-]+\x60)\) \|$/gm)];
 assert.deepEqual(rows.map(row=>Number(row[1])),Array.from({length:38},(_,i)=>i+1));
 const pointsByCard=new Map();
 for(const [,point,formattedId] of rows){
  const id=formattedId.slice(1,-1);
  if(!pointsByCard.has(id))pointsByCard.set(id,[]);
  pointsByCard.get(id).push(Number(point));
 }
 assert.equal(pointsByCard.size,24);
 assert.deepEqual(new Set(Object.keys(supplements)),new Set(pointsByCard.keys()));
 let examples=0;
 for(const [id,points] of pointsByCard){
  const item=supplements[id];
  const cited=item.section.split(',').flatMap(range=>{
   const [first,last=first]=range.split('–').map(Number);
   return Array.from({length:last-first+1},(_,i)=>first+i);
  });
  assert.deepEqual(points,cited,id);
  assert.ok(item.theory.length&&item.examples.length&&item.examples.every(example=>example.problem&&example.steps.length>=2),id);
  examples+=item.examples.length;
 }
 assert.equal(examples,31);
});

test('сверки Никольского и Мордковича покрывают 7–8 классы без замены прежнего содержимого',()=>{
 const index=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 const cases=[
  {grade:7,old:'c3620a8c9a11',audit:'nikolsky-grade7',points:64,cards:21,examples:24},
  {grade:8,old:'3cf625fcda84',audit:'mordkovich-grade8',points:43,cards:27,examples:30},
 ];
 for(const {grade,old,audit,points,cards,examples} of cases){
  const previous='education/class-'+grade+'.'+old+'.json';
  const {study,...pack}=readJson(index[grade].url);
  const {study:priorStudy,...prior}=require('./grade78-errata.cjs')(readJson(previous));
  const {curriculumCards,supplements,...sections}=study;
  assert.deepEqual(pack,prior);
  assert.deepEqual(sections,priorStudy);
  assert.ok(read('sw.js').includes(previous));

  const rows=[...read('audit/'+audit+'.md').matchAll(/^\| (\d+(?:\.\d+)?)\*? \| .*? \| (\d+) \| (.*) \|$/gm)];
  const numbers=rows.map(([,number])=>number);
  assert.equal(new Set(numbers).size,points);
  assert.equal(rows.length,points);
  const addresses=new Map();
  for(const [,number,page,links] of rows){
   const ids=[...links.matchAll(/\(\x60([a-z0-9-]+)\x60\)/g)].map(([,id])=>id);
   assert.ok(ids.length,number);
   for(const id of ids){
    if(!addresses.has(id))addresses.set(id,new Map());
    addresses.get(id).set(number,page);
   }
  }
  assert.equal(addresses.size,cards);
  assert.deepEqual(new Set(Object.keys(supplements)),new Set(addresses.keys()));
  let count=0;
  for(const [id,pages] of addresses){
   const item=supplements[id];
   const covered=item.section.split(',').flatMap(range=>{
    const [first,last=first]=range.split('–');
    assert.ok(numbers.includes(first)&&numbers.includes(last),id);
    return numbers.slice(numbers.indexOf(first),numbers.indexOf(last)+1);
   });
   assert.deepEqual(covered,[...pages.keys()],id);
   assert.deepEqual(item.pages.split(', '),[...new Set(pages.values())],id);
   assert.ok(item.theory.length&&item.examples.length&&item.examples.every(example=>example.problem&&example.steps.length>=2),id);
   count+=item.examples.length;
  }
  assert.equal(count,examples);
 }
});

test('сверка Атанасяна покрывает 99 пунктов и сохраняет идентификаторы и примеры',()=>{
 const index=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 const report=read('audit/atanasyan-geometry.md');
 const rows=[...report.matchAll(/^\| (10|11) \| (\d+)\*? \| (.*?) \| (\d+) \| .*? \(`([a-z0-9-]+)`\) \|$/gm)];
 assert.deepEqual(rows.map(row=>Number(row[2])),Array.from({length:99},(_,i)=>i+1));
 const runtime=read('education-runtime.js');
 for(const [grade,old,count] of [[10,'d468c1ca368d',16],[11,'b7c60b41460b',21]]){
  const former='education/class-'+grade+'.'+old+'.json';
  const {book:previous,...priorData}=require('./errata134.cjs')(readJson(former));
  const {book:topics,...currentData}=readJson(index[grade].url);
  delete currentData.study.curriculumCards;
  assert.deepEqual(currentData,priorData);
  assert.deepEqual(topics.map(topic=>topic.id),previous.map(topic=>topic.id));
  assert.ok(read('sw.js').includes(former));
  const assignments=rows.filter(row=>Number(row[1])===grade);
  assert.equal(assignments.length,grade===10?37:62);
  for(const [, ,point,title,page,id] of assignments){
   const topic=topics.find(item=>item.id===id);
   assert.equal(topic?.source,'atanasyan',point);
   assert.ok(runtime.includes(JSON.stringify([title,[id]])),title);
   const cited=topic.sourcePages.split(',').some(range=>{
    const [start,end=start]=range.split('–').map(Number);
    return Number(page)>=start&&Number(page)<=end;
   });
   assert.ok(cited,point);
  }
  const geometry=topics.filter(topic=>topic.source==='atanasyan');
  assert.equal(geometry.length,count);
  for(const topic of geometry){
   const original=previous.find(item=>item.id===topic.id);
   assert.deepEqual(topic.rules,original.rules,topic.id);
   assert.equal(topic.problem,original.problem,topic.id);
   assert.deepEqual(topic.steps,original.steps,topic.id);
   assert.deepEqual(topic.moreExamples.slice(0,-1),original.moreExamples||[],topic.id);
   assert.ok(topic.definition.length>50&&topic.theory.length&&topic.moreExamples.at(-1).steps.length>=2,topic.id);
   assert.ok(topic.practiceExample.problem&&topic.practiceExample.steps.length>=2,topic.id);
   assert.notEqual(topic.practiceExample.problem,topic.moreExamples.at(-1).problem);
  }
  assert.deepEqual(topics.filter(topic=>topic.source!=='atanasyan'),previous.filter(topic=>topic.source!=='atanasyan'));
 }
});

test('заголовки справочных карточек совпадают в каталоге и автономных пакетах',()=>{
 const runtime=read('education-runtime.js');
 const table=runtime.match(/const ACADEMY_BOOK=(\[[\s\S]*?\n\]);/);
 assert.ok(table);
 const metadata=new Map(JSON.parse(table[1]).map(topic=>[topic.grade+':'+topic.id,topic.title]));
 const packs=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 for(let grade=1;grade<=11;grade++){
  const pack=readJson(packs[grade].url);
  for(const topic of pack.book){
   const title=topic.equation?pack.study.equations[topic.equation].title:topic.title;
   assert.equal(metadata.get(grade+':'+topic.id),title,topic.id);
  }
 }
});

test('оглавления меняют порядок сопоставленных тем и сохраняют исходные строки для поиска',()=>{
 const runtime=read('education-runtime.js');
 const start=runtime.indexOf('const ACADEMY_TEXTBOOK_ORDER=');
 const end=runtime.indexOf('function academyTopics(',start);
 const context={academyCardTitleKey:title=>title.toLowerCase().trim()};
 const {order,reorder}=vm.runInNewContext(runtime.slice(start,end)+'\n({order:ACADEMY_TEXTBOOK_ORDER,reorder:academyTextbookPlan})',context);
 assert.deepEqual(Object.keys(order),['5','6','7','8','9','10','11']);
 for(const [grade,subjects] of Object.entries(order)){
  const ids=Object.values(subjects).flatMap(chapters=>chapters.flatMap(([,topics])=>topics));
  assert.equal(new Set(ids).size,ids.length,grade);
 }
 const oldRows=[['Учебная формулировка',['a01']]];
 const maths=Object.keys(order[5])[0];
 const geometry=['Геометрия',[['Сечения',[['Сечения',['geo-03']]]]]];
 const plan=[[maths,[['Натуральные числа',oldRows]]],geometry];
 assert.equal(reorder(4,plan),plan);
 const [mathsEntry,geometryEntry]=reorder(5,plan);
 assert.equal(geometryEntry,geometry);
 assert.equal(mathsEntry[1][0][0],'Натуральные числа');
 assert.equal(mathsEntry[1][0][1][0][1][0],'miss-001');
 assert.equal(mathsEntry[1].at(-1)[1],oldRows);
});
