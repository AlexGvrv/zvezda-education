/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.102 */
'use strict';

// Aurora's models and WASM heap live in this worker so the page can release them together.
const AURORA=Object.freeze({speaker:'ru_oksana',pitch:0.85});
const AURORA_CACHE='zvezda-aurora-rc14.1-'+encodeURIComponent(new URL('./',location.href).href);
const AURORA_MANIFEST_SHA='9d49e753c759275e920002869bd3c3555e416d68602696ecb8e26b263ed79290';
const AURORA_NAMES=['ort.wasm.min.js','numbers.js','text.js','stress.js','tts.js','ort-wasm-simd-threaded-limited.mjs','ort-wasm-simd-threaded.wasm','predictor.onnx','acoustic.onnx','vocoder.onnx','bert.onnx','stress.json','stress.bin','tts-meta.json'];
const SCRIPTS=AURORA_NAMES.slice(0,5);
let auroraLoaded=0,auroraTotal=0,engine=null;
function auroraUrl(name){return new URL(name,self.location.href).href;}
function progress(state){self.postMessage({type:'progress',state,loaded:auroraLoaded,total:auroraTotal});}
function retrieve(url){return fetch(url,{cache:'no-cache',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});}
async function digest(blob){
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()));
 return Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
}
function auroraValidManifest(m){if(m?.version!==1||m.speaker!==AURORA.speaker||m.pitch!==AURORA.pitch||!m.files||Object.keys(m.files).length!==AURORA_NAMES.length)return false;let sum=0,seen=new Set();for(let name of AURORA_NAMES){let f=m.files[name];if(!f||!Number.isSafeInteger(f.bytes)||f.bytes<=0||f.bytes>80*1048576||! /^[a-f0-9]{64}$/.test(f.sha256)||!Array.isArray(f.parts)||!f.parts.length||f.parts.length>8)return false;let n=0;for(let p of f.parts){if(!p||!/^aurora-[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/.test(p.file)||p.file.includes('..')||seen.has(p.file)||!Number.isSafeInteger(p.bytes)||p.bytes<=0||p.bytes>24*1048576||! /^[a-f0-9]{64}$/.test(p.sha256))return false;seen.add(p.file);n+=p.bytes;}if(n!==f.bytes||f.parts.some((p,i)=>p.file!==(f.parts.length===1?'aurora-'+name:'aurora-'+name+'.'+String(i+1).padStart(2,'0')+'.bin')))return false;if(/\.(?:js|mjs|wasm)$/.test(name)&&(f.parts.length!==1||f.parts[0].file!=='aurora-'+name))return false;sum+=n;}return sum<=220*1048576;}
async function auroraReadPart(part,cache){
 const url=auroraUrl(part.file),cached=await cache.match(url);
 if(cached){
  const blob=await cached.blob();
  if(blob.size===part.bytes&&await digest(blob)===part.sha256){
   auroraLoaded+=blob.size;progress('loading');
   return blob;
  }
  await cache.delete(url);
 }
 const response=await retrieve(url);
 if(!response.ok||!response.body)throw Error(part.file+' · HTTP '+response.status);
 const reader=response.body.getReader(),chunks=[];
 let bytes=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   bytes+=value.byteLength;
   if(bytes>part.bytes)throw Error('Размер '+part.file);
   chunks.push(value);
   auroraLoaded+=value.byteLength;progress('loading');
  }
 }finally{try{await reader.cancel()}catch{}}
 const blob=new Blob(chunks);
 if(bytes!==part.bytes||await digest(blob)!==part.sha256)throw Error('Контрольная сумма '+part.file);
 const contentType=part.file.endsWith('.wasm')?'application/wasm':/\.m?js$/.test(part.file)?'text/javascript':'application/octet-stream';
 await cache.put(url,new Response(blob,{headers:{'Content-Type':contentType}}));
 return blob;
}
const STAR_ORTHOEPY=Object.freeze(Object.fromEntries([
'моделировать:модэл+ировать','моделирование:модэл+ирование','моделирования:модэл+ирования','моделированию:модэл+ированию','моделированием:модэл+ированием','моделировании:модэл+ировании','моделирует:модэл+ирует','моделируем:модэл+ируем','моделируй:модэл+ируй','моделируют:модэл+ируют','модель:мод+эль','модели:мод+эли','моделью:мод+элью','моделей:мод+элей',
'алгебра:+алгебра','алгебры:+алгебры','алгебре:+алгебре','алгебру:+алгебру','геометрия:геом+етрия','геометрии:геом+етрии','геометрию:геом+етрию','арифметика:арифм+етика','арифметики:арифм+етики','арифметике:арифм+етике','арифметический:арифмет+ический','арифметическая:арифмет+ическая','арифметическое:арифмет+ическое',
'коэффициент:коэффици+энт','коэффициента:коэффици+энта','коэффициенты:коэффици+энты','коэффициентов:коэффици+энтов','коэффициенту:коэффици+энту','коэффициентом:коэффици+энтом','коэффициенте:коэффици+энте','коэффициентами:коэффици+энтами','коэффициентам:коэффици+энтам','коэффициентах:коэффици+энтах','равно:равн+о','абсцисса:абсц+исса','абсциссы:абсц+иссы','ордината:ордин+ата','ординаты:ордин+аты','ординат:ордин+ат','координата:координ+ата','координаты:координ+аты','координат:координ+ат','игрек:+игрек','игрека:+игрека','игреку:+игреку','икса:+икса',
'квадрат:квадр+ат','квадрата:квадр+ата','квадратный:квадр+атный','квадратного:квадр+атного','кубический:куб+ический','медиана:меди+ана','медианы:меди+аны','биссектриса:биссектр+иса','биссектрисы:биссектр+исы','гипотенуза:гипотен+уза','гипотенузы:гипотен+узы','катет:к+атет','катета:к+атета','катеты:к+атеты','катетов:к+атетов','параллелограмм:параллелогр+амм','параллелограмма:параллелогр+амма','трапеция:трап+еция','трапеции:трап+еции','ромба:р+омба','периметр:пер+иметр','периметра:пер+иметра','диаметр:ди+аметр','диаметра:ди+аметра','радиус:р+адиус','радиуса:р+адиуса',
'числитель:числ+итель','числителя:числ+ителя','знаменатель:знамен+атель','знаменателя:знамен+ателя','знаменатели:знамен+атели','процент:проц+ент','процента:проц+ента','процентов:проц+ентов','дискриминант:дискримин+ант','дискриминанта:дискримин+анта','логарифм:логар+ифм','логарифма:логар+ифма','логарифмы:логар+ифмы','синус:с+инус','синуса:с+инуса','косинус:к+осинус','косинуса:к+осинуса','тангенс:т+ангенс','тангенса:т+ангенса','котангенс:кот+ангенс','производная:произв+одная','производной:произв+одной','интеграл:интегр+ал','интеграла:интегр+ала','экстремум:экстр+емум','экстремума:экстр+емума','монотонность:монот+онность','асимптота:асимпт+ота','асимптоты:асимпт+оты','парабола:пар+абола','параболы:пар+аболы','гипербола:гип+ербола','гиперболы:гип+ерболы','функция:ф+ункция','функции:ф+ункции','аргумент:аргум+ент','аргумента:аргум+ента','уравнение:уравн+ение','уравнения:уравн+ения','неравенство:нер+авенство','неравенства:нер+авенства','тождество:т+ождество','тождества:т+ождества','теорема:теор+ема','теоремы:теор+емы','аксиома:акси+ома','аксиомы:акси+омы','симметрия:симм+етрия','симметрии:симм+етрии','симметричный:симметр+ичный','масштаб:масшт+аб','масштаба:масшт+аба','экспонента:экспон+ента','комбинаторика:комбинат+орика','вероятность:веро+ятность','вероятности:веро+ятности'
].map(v=>v.split(':'))));
function starOrthoepy(text){return text.replace(/(?<![\p{L}+])[а-яё]+(?![\p{L}+])/giu,w=>{let v=STAR_ORTHOEPY[w.toLowerCase()];if(!v)return w;return /^[А-ЯЁ]/u.test(w)?v.replace(/[а-яё]/u,c=>c.toUpperCase()):v;});}
let STAR_AURORA_TEMPO=1.08;
function starInstallTempo(TTS){const original=TTS.frameTokens;if(original.starTempo)return;function faster(logDur){const adjusted=Float64Array.from(logDur,x=>{const d=Math.max(Math.expm1(x),0);return Math.log1p(d>0?Math.max(1,d/STAR_AURORA_TEMPO):0);});return original.call(this,adjusted);}faster.starTempo=true;TTS.frameTokens=faster;}


async function prepare(filesOnly=false){
 const cache=await caches.open(AURORA_CACHE),manifestUrl=auroraUrl('aurora-assets-limited.json');
 let response=await cache.match(manifestUrl);
 let manifest=response?.ok?await response.blob():null;
 if(!manifest||await digest(manifest)!==AURORA_MANIFEST_SHA){
  if(manifest)await cache.delete(manifestUrl);
  response=await retrieve(manifestUrl);
  if(!response.ok)throw Error('Паспорт Aurora недоступен');
  manifest=await response.blob();
  if(await digest(manifest)!==AURORA_MANIFEST_SHA)throw Error('Контрольная сумма паспорта Aurora');
  await cache.put(manifestUrl,new Response(manifest,{headers:{'Content-Type':'application/json'}}));
 }
 const m=JSON.parse(await manifest.text());
 if(!auroraValidManifest(m))throw Error('Некорректный паспорт Aurora');
 const readFile=async name=>{
  const f=m.files[name],parts=[];
  for(const part of f.parts)parts.push(await auroraReadPart(part,cache));
  const blob=parts.length===1?parts[0]:new Blob(parts);
  if((parts.length!==1||f.parts[0].sha256!==f.sha256)&&await digest(blob)!==f.sha256)throw Error('Контрольная сумма '+name);
  return blob;
 };
 auroraTotal=AURORA_NAMES.reduce((n,k)=>n+m.files[k].bytes,0);
 if(filesOnly){for(const name of AURORA_NAMES)await readFile(name);return;}
 for(const name of SCRIPTS){
  const script=URL.createObjectURL(new Blob([await readFile(name)],{type:'text/javascript'}));
  try{importScripts(script);}finally{URL.revokeObjectURL(script);}
 }
 if(!self.ort||!self.SileroText||!self.SileroStressLib||!self.SileroTTSLib)throw Error('Несовместимая версия Silero JS');
 const loader=URL.createObjectURL(new Blob([await readFile('ort-wasm-simd-threaded-limited.mjs')],{type:'text/javascript'}));
 const sessions={};
 let wasm;
 try{
  ort.env.wasm.numThreads=1;
  ort.env.wasm.proxy=false;
  wasm=URL.createObjectURL(new Blob([await readFile('ort-wasm-simd-threaded.wasm')],{type:'application/wasm'}));
  ort.env.wasm.wasmPaths={mjs:loader,wasm};
  for(const name of ['predictor','acoustic','vocoder','bert']){
   const model=await (await readFile(name+'.onnx')).arrayBuffer();
   progress('initializing');
   sessions[name]=await ort.InferenceSession.create(model,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
   progress('loading');
  }
 }finally{
  URL.revokeObjectURL(loader);
  if(wasm)URL.revokeObjectURL(wasm);
 }
 const readJson=async name=>JSON.parse(await (await readFile(name)).text());
 const meta=await readJson('stress.json'),tm=await readJson('tts-meta.json');
 if(!Object.hasOwn(tm.speakers||{},AURORA.speaker))throw Error('Голос отсутствует в модели');
 const weights=SileroStressLib.readWeights(meta,await (await readFile('stress.bin')).arrayBuffer());
 starInstallTempo(SileroTTSLib.SileroTTS);
 engine={stresser:new SileroStressLib.SileroStress(meta,weights,sessions.bert),tts:new SileroTTSLib.SileroTTS(tm,sessions)};
}

self.onmessage=async({data})=>{
 try{
  if(data.type==='prepare'||data.type==='download'){
   await prepare(data.type==='download');
   self.postMessage({type:'result'});
  }else if(data.type==='synthesize'&&engine){
   const {text,tempo,pitch}=data.prosody;
   STAR_AURORA_TEMPO=tempo;
   const normalized=starOrthoepy(SileroText.normalizeForSilero(text));
   const stressed=SileroText.keepSourceStress(normalized,await engine.stresser.stress(normalized,{singleVowel:true,skipSingle:SileroStressLib.UNSTRESSED_WORDS}));
   const samples=await engine.tts.synthesize(stressed,AURORA.speaker,{pitch});
   self.postMessage({type:'result',samples},[samples.buffer]);
  }
 }catch(error){
  self.postMessage({type:'error',error:String(error.message||error)});
 }
};
