const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const vm=require('node:vm');
const {createHash}=require('node:crypto');

const bytes=file=>readFileSync(resolve(__dirname,'..',file));
const read=file=>bytes(file).toString('utf8');
const sha256=data=>createHash('sha256').update(data).digest('hex');

test('версии PWA и модулей согласованы, обязательные файлы доступны',()=>{
 const version=read('index.html').match(/name="zvezda-release" content="([^"]+)"/)[1];
 const worker=read('sw.js');
 const start=worker.slice(worker.indexOf('const VERSION='),worker.indexOf('const url='));
 const {VERSION,CORE,AUX}=vm.runInNewContext(start+';({VERSION,CORE,AUX})',{
  self:{registration:{scope:'https://example.org/'}},EDUCATION_PACK_INDEX_RELEASE:version
 });
 assert.equal(VERSION,version);
 for(const file of [...CORE,...AUX]){
  const content=bytes(file);
  assert.ok(content.length,file);
  if(/\.(css|js)$/.test(file)&&!file.startsWith('vendor/')){
   assert.ok(content.toString('utf8').startsWith('/* ZVEZDA_RELEASE '+version+' */'),file);
  }
 }
 for(const [file,prefix] of [['education-runtime.js','auVersion'],['core-bootstrap.js','release'],['offline-education.js','EDUCATION_LOADER_RELEASE']]){
  assert.ok(read(file).includes(prefix+"='"+version+"'"),file);
 }
});

test('полный комплект пакетов 1–11 классов и экзаменов совпадает с индексом',()=>{
 const {packs,version}=vm.runInNewContext(read('education-pack-index.js')+';({packs:EDUCATION_PACKS,version:EDUCATION_PACK_INDEX_RELEASE})');
 assert.ok(read('index.html').includes('name="zvezda-release" content="'+version+'"'));
 assert.deepEqual(Object.keys(packs),[...Array.from({length:11},(_,i)=>String(i+1)),'exams']);
 for(const [key,entry] of Object.entries(packs)){
  const content=bytes(entry.url);
  assert.equal(content.length,entry.bytes,key);
  assert.equal(sha256(content),entry.sha256,key);
  JSON.parse(content);
 }
});

test('размеры и SHA-256 автономных моделей и голосовых ресурсов совпадают с манифестами',()=>{
 const vosk=JSON.parse(read('assets.json'));
 const aurora=JSON.parse(read('aurora-assets-limited.json'));
 for(const resource of [{bytes:vosk.model_bytes,sha256:vosk.model_sha256,parts:vosk.parts},...Object.values(aurora.files)]){
  const digest=createHash('sha256');
  let length=0;
  for(const entry of resource.parts){
   const content=bytes(entry.file);
   assert.equal(content.length,entry.bytes,entry.file);
   assert.equal(sha256(content),entry.sha256,entry.file);
   length+=content.length;
   digest.update(content);
  }
  assert.equal(length,resource.bytes);
  assert.equal(digest.digest('hex'),resource.sha256);
 }
});

test('указатель глоссария ссылается на страницы полного справочника',()=>{
 const index=vm.runInNewContext(read('glossary-index.js')+';GLOSSARY_INDEX');
 assert.equal(index.length,1229);
 for(const [title,page] of index){
  assert.ok(title.trim());
  assert.ok(Number.isInteger(page)&&page>=5&&page<=178,title);
 }
 assert.ok(index.some(([title,page])=>title==='Якобиан или определитель Якоби'&&page===178));
 assert.ok(index.some(([title,page])=>title==='Биссектриса угла'&&page===16));
 const original=bytes('reference/astu14.pdf');
 assert.equal(original.subarray(0,5).toString(),'%PDF-');
 assert.ok(original.length>=1800000);
});

test('пять новых игр доступны из каталога и полностью входят в автономную оболочку',()=>{
 const worker=read('sw.js');
 const manifest=worker.slice(worker.indexOf('const VERSION='),worker.indexOf('const url='));
 const {CORE}=vm.runInNewContext(manifest+';({CORE})',{
  self:{registration:{scope:'https://example.org/'}},
  EDUCATION_PACK_INDEX_RELEASE:read('index.html').match(/name="zvezda-release" content="([^"]+)"/)[1]
 });
 const runtime=read('education-runtime.js');
 for(const [directory,key] of [
  ['racers','gonochki'],['number-blocks','chislovye-bloki'],['bricks','kirpichiki'],
  ['river-crossing','pereprava'],['math-tanks','tanchiki']
 ]){
  const prefix='games/'+directory+'/';
  assert.ok(runtime.includes("source:'"+prefix+"index.html'"),directory);
  for(const name of ['index.html','game.css','game.js'])assert.ok(CORE.includes(prefix+name),prefix+name);
  const html=read(prefix+'index.html');
  assert.match(html,/<script defer src="game\.js"><\/script>/);
  assert.match(html,/href="game\.css"/);
  assert.match(html,/href="\.\.\/embedded\.css"/);
  assert.match(html,/script-src 'self'/);
  assert.equal((html.match(/data-level="(?:easy|normal|hard)"/g)||[]).length,3);
  assert.ok(read(prefix+'game.js').includes('zvezda.'+key+'.records.v1'),directory);
 }
 assert.ok(CORE.includes('games/embedded.css'));
 assert.ok(CORE.includes('games/theme.css'));
 for(const directory of ['number-snake','number-bubbles','racers','number-blocks','bricks','river-crossing','math-tanks']){
  assert.match(read('games/'+directory+'/index.html'),/href="\.\.\/theme\.css"/,directory);
 }
});

test('вторая волна содержит восемь уникальных аркад с исходными рекордами и общей палитрой',()=>{
 const worker=read('sw.js');
 const manifest=worker.slice(worker.indexOf('const VERSION='),worker.indexOf('const url='));
 const {CORE}=vm.runInNewContext(manifest+';({CORE})',{
  self:{registration:{scope:'https://example.org/'}},
  EDUCATION_PACK_INDEX_RELEASE:read('index.html').match(/name="zvezda-release" content="([^"]+)"/)[1]
 });
 const waves=[
  ['labirint','Labirint'],['yashchiki','Yashchiki'],['lovi-zvezdy','Lovi_Zvezdy'],['kosmos','Kosmos'],
  ['tonnel','Tonnel'],['mozaika','Mozaika'],['saper','Saper'],['ldinki','Ldinki']
 ];
 const runtime=read('education-runtime.js');
 const catalog=runtime.slice(runtime.indexOf('const arcadeGames='),runtime.indexOf('function gamesView(){'));
 const routes=[...catalog.matchAll(/source:'([^']+)'/g)].map(([,entry])=>entry);
 assert.equal(routes.length,15);
 assert.equal(new Set(routes).size,15);
 assert.ok(CORE.includes('games/wave-two.css'));
 for(const [id,file] of waves){
  const prefix='games/'+id+'/';
  const page=prefix+'ZVEZDA_'+file+'.html';
  assert.ok(routes.includes(page),id);
  for(const entry of [page,prefix+'game.css',prefix+'game.js']){
   assert.ok(CORE.includes(entry),entry);
  }
  assert.match(read(page),/href="\.\.\/wave-two\.css"/,id);
  assert.match(read(page),/href="\.\.\/theme\.css"/,id);
  assert.match(read(page),/<script defer src="game\.js"><\/script>/,id);
  assert.ok(read(prefix+'game.js').includes("'zvezda."+id+".records.v1'"),id);
 }
});
