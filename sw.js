'use strict';
importScripts('./education-pack-index.js');
const VERSION='3.0.0-education.rc1.5.145',PREFIX='zvezda-app-'+encodeURIComponent(self.registration.scope)+'-',CACHE=PREFIX+VERSION;
if(EDUCATION_PACK_INDEX_RELEASE!==VERSION)throw Error('Education pack index mismatch');
const CORE=['index.html','duo.js','duo.css','duo.html','math-pad.css','math-pad.js','platform-guide.js','paper-core.js','paper-base.js','paper-geometry.js','paper-extras.js','notebook.js','notebook.css','manifest.json','icon-192.png','icon-512.png','aurora-worker.js','core-bootstrap.js','education-pack-index.js','offline-education.js','geometry-solver.js','geometry-proofs.js','geometry-helper.js','vendor/katex/katex.min.js','math-renderer.js','function-graph.js','graph-formula.js','graph-workshop.js','workshop-ui.js','geometry-workshop.js','math-visual-workshop.js','glossary-index.js','glossary.js','step-workshop.js','study-card.js','lesson-review.js','story-art.js','section-stories.js','visual-focus.js','education-runtime.js','voice-controller.js','liquid-glass.css'];
const IMPORTED_ARCADES=[
 ...['racers','number-blocks','bricks','river-crossing','math-tanks'].map(dir=>dir+'/index.html'),
 'labirint/ZVEZDA_Labirint.html','yashchiki/ZVEZDA_Yashchiki.html',
 'lovi-zvezdy/ZVEZDA_Lovi_Zvezdy.html','kosmos/ZVEZDA_Kosmos.html',
 'tonnel/ZVEZDA_Tonnel.html','mozaika/ZVEZDA_Mozaika.html',
 'saper/ZVEZDA_Saper.html','ldinki/ZVEZDA_Ldinki.html'
];
const IMPORTED_GAME_MODULES=IMPORTED_ARCADES.flatMap(entry=>{
 const dir=entry.split('/')[0];
 return ['game.css','game.js'].map(file=>'games/'+dir+'/'+file);
});
CORE.push('games/arcade.css','games/theme.css','games/embedded.css','games/wave-two.css','games/number-snake/index.html','games/number-snake/game.js',
 'games/number-bubbles/index.html','games/number-bubbles/game.js','reference/astu14.pdf',
 ...IMPORTED_ARCADES.map(entry=>'games/'+entry),...IMPORTED_GAME_MODULES);
const AUX=['curriculum_2025.json','exam_2026.json','source_index.json','knowledge_091.json','difficulty_091.json','dependencies_095.json'];
const url=p=>new URL(p,self.registration.scope).href;
const VOICE='zvezda-voice-rc13.3-'+encodeURIComponent(self.registration.scope),VOICE_FILES=new Set(['voice/assets.json','voice/model.tar.gz','voice/vosk.js','voice/vosk-local.js','voice/model.part01.bin','voice/model.part02.bin','voice/model.part03.bin','vosk.js','vosk-local.js','model.part01.bin','model.part02.bin','model.part03.bin'].map(url));
const educationScope=encodeURIComponent(self.registration.scope);
const EDUCATION_CACHE='zvezda-education-v2-'+educationScope;
const LEGACY_EDUCATION_CACHE='zvezda-education-v1-'+educationScope;
async function validEducationBytes(bytes,entry){
  if(bytes.byteLength!==entry.bytes)return false;
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')===entry.sha256;
}
async function preservePreviouslyAvailableEducation(){
  const names=await caches.keys();
  const priorReleases=names.filter(name=>name!==CACHE&&name.startsWith(PREFIX))
    .map(name=>/^3\.0\.0-education\.rc1\.5\.(\d+)$/.exec(name.slice(PREFIX.length)))
    .filter(Boolean).map(match=>Number(match[1]));
  if(priorReleases.some(release=>release>=51))return;
  const orphanedLegacy=names.includes(LEGACY_EDUCATION_CACHE)&&!names.includes(EDUCATION_CACHE);
  if(!priorReleases.length&&!orphanedLegacy)return;
  const old=names.includes(LEGACY_EDUCATION_CACHE)?await caches.open(LEGACY_EDUCATION_CACHE):null;
  // Verify every pack before writing this generation. A failed install must
  // leave no partially migrated packs for a later install to rely on.
  const verified=[];
  for(const entry of Object.values(EDUCATION_PACKS)){
    const resource=url(entry.url),cached=await old?.match(resource);
    let bytes=cached&&await cached.arrayBuffer();
    if(!bytes||!await validEducationBytes(bytes,entry)){
      const response=await fetch(resource,{cache:'no-cache',redirect:'error',credentials:'omit'});
      if(!response.ok)throw Error('Missing education package '+entry.url);
      bytes=await response.arrayBuffer();
      if(!await validEducationBytes(bytes,entry))throw Error('Invalid education package '+entry.url);
    }
    verified.push([resource,bytes]);
  }
  const cache=await caches.open(EDUCATION_CACHE);
  try{
    for(const [resource,bytes] of verified)await cache.put(resource,new Response(bytes,{headers:{'Content-Type':'application/json'}}));
  }catch(error){
    await caches.delete(EDUCATION_CACHE);
    throw error;
  }
}
// Upgrade changed packs only if the learner already has the previous one offline.
async function refreshSavedEducationPacks(){
  if(!await caches.has(EDUCATION_CACHE))return;
  const cache=await caches.open(EDUCATION_CACHE);
  const saved=new Set((await cache.keys()).map(request=>request.url));
  const previous={
    1:['education/class-1.701233aa33a6.json','education/class-1.2bbcf0be40bb.json','education/class-1.16b6d721d718.json','education/class-1.0e98028f1c84.json'],
    2:['education/class-2.44e47932b119.json','education/class-2.846216b4cf0d.json','education/class-2.1c06c81c4dd1.json','education/class-2.9f2b154d24e0.json','education/class-2.26cda813c91a.json','education/class-2.b8fb91b89ebf.json'],
    3:['education/class-3.d7b12855a506.json','education/class-3.8e47a87f547e.json','education/class-3.8976bbded544.json','education/class-3.c983e8406def.json','education/class-3.01ced553c927.json','education/class-3.a42fc24f7c5f.json','education/class-3.4b8876efc4c6.json','education/class-3.16c5971b6bb8.json'],
    4:['education/class-4.15de9507d205.json','education/class-4.3dfe6c0dfeb6.json','education/class-4.9ec310028ff0.json','education/class-4.a96bc5aaf751.json','education/class-4.4b883c9133da.json','education/class-4.3f2d59b55983.json'],
    5:['education/class-5.c5d654b96224.json','education/class-5.050022534f45.json','education/class-5.aff6237178ca.json','education/class-5.4b27d9845b37.json','education/class-5.0dc3f80bdabd.json','education/class-5.0a7793e28e9c.json','education/class-5.4ced9aa87f1f.json','education/class-5.0588f723ac2e.json','education/class-5.f04c2af5706a.json','education/class-5.c6fb7156c445.json','education/class-5.ffb2b37aa37e.json'],
    6:['education/class-6.5ca11f0299c2.json','education/class-6.8d723df11972.json','education/class-6.32df475d9f16.json','education/class-6.ce3a66035da3.json','education/class-6.3a131e74c826.json','education/class-6.4a7b38a7ceff.json','education/class-6.f3b4f4f7f068.json','education/class-6.27303758a81a.json','education/class-6.ac4e80d06c47.json'],
    7:['education/class-7.f2c2ea579f59.json','education/class-7.7b8699188a3f.json','education/class-7.e4ffe3bfad2f.json','education/class-7.c3620a8c9a11.json','education/class-7.afb48b5ad0dd.json','education/class-7.b0d6efce80c4.json','education/class-7.129b7681cade.json','education/class-7.fc8c49be38ed.json','education/class-7.2ff33de5b140.json','education/class-7.a544c43a640b.json','education/class-7.ceabab403a5a.json','education/class-7.7db47186d223.json'],
    8:['education/class-8.fa7825a691cf.json','education/class-8.107775d33d7c.json','education/class-8.3cf625fcda84.json','education/class-8.4da29ef924bd.json','education/class-8.97a1dba0fe2c.json','education/class-8.8aeeee3f13bd.json','education/class-8.242a6c9e1dc4.json','education/class-8.10c1a6cc70c4.json','education/class-8.a3d0ae2dbac1.json','education/class-8.31522848e721.json','education/class-8.ceca85d87677.json'],
    9:['education/class-9.969e9223ee20.json','education/class-9.82ba10875e76.json','education/class-9.057eee808047.json','education/class-9.7699ad9b43be.json','education/class-9.fec5a3638754.json','education/class-9.27b50aae88c0.json','education/class-9.bf901bf0876d.json','education/class-9.f3b21b76d46c.json','education/class-9.e0a640ff5453.json','education/class-9.1d317d088d4c.json'],
    10:['education/class-10.b7f1935373a8.json','education/class-10.a5154e14ce34.json','education/class-10.b3b7cbd21258.json','education/class-10.95ecc64fe131.json','education/class-10.d468c1ca368d.json','education/class-10.e303febe19e9.json','education/class-10.e5ea7a013fb7.json','education/class-10.150288b643bf.json','education/class-10.38db0b1ddaeb.json','education/class-10.fe6b1d491d0b.json','education/class-10.50e03b321d0a.json','education/class-10.fcdc7b214dd8.json','education/class-10.c49c9d30acdd.json'],
    11:['education/class-11.77d188e8a7fe.json','education/class-11.20a6de6b6de4.json','education/class-11.327da1938ed5.json','education/class-11.a7934db8854e.json','education/class-11.b7c60b41460b.json','education/class-11.d2341fdb2a48.json','education/class-11.4d5aefea1f8a.json','education/class-11.dc027d880ede.json','education/class-11.77b2a5e9fd37.json','education/class-11.e9c2edc967b8.json','education/class-11.1c08811208d9.json','education/class-11.a8b6e1ef58f4.json','education/class-11.df20792498eb.json']
  };
  const verified=[];
  for(const [grade,oldPaths] of Object.entries(previous)){
    if(!oldPaths.some(path=>saved.has(url(path))))continue;
    const entry=EDUCATION_PACKS[grade],resource=url(entry.url);
    const cached=await cache.match(resource);
    if(cached&&await validEducationBytes(await cached.arrayBuffer(),entry))continue;
    const response=await fetch(resource,{cache:'no-cache',redirect:'error',credentials:'omit'});
    if(!response.ok)throw Error('Missing education package '+entry.url);
    const bytes=await response.arrayBuffer();
    if(!await validEducationBytes(bytes,entry))throw Error('Invalid education package '+entry.url);
    verified.push([resource,bytes]);
  }
  for(const [resource,bytes] of verified){
    await cache.put(resource,new Response(bytes,{headers:{'Content-Type':'application/json'}}));
  }
}
const allowed=new Set([...CORE,...AUX,...AUX.map(p=>'data/'+p)].map(url));
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
    const responses=await Promise.all(CORE.map(async p=>{const r=await fetch(url(p),{cache:'reload'});if(!r.ok||r.redirected)throw Error('Missing '+p);if(p==='vendor/katex/katex.min.js'){
      const hash=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer());
      if(Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('')!=='fa140498b8cfc8302cbe5e7cb1bdbc1f952bc38b3fa258ede09e73edbf9a74bc')throw Error('KaTeX asset mismatch');
    }if(p==='index.html'&&!(await r.clone().text()).includes('<meta name="zvezda-release" content="'+VERSION+'">'))throw Error('Release mismatch');if(['aurora-worker.js','core-bootstrap.js','education-pack-index.js','offline-education.js','geometry-solver.js','geometry-proofs.js','geometry-helper.js','math-renderer.js','function-graph.js','graph-formula.js','graph-workshop.js','workshop-ui.js','geometry-workshop.js','math-visual-workshop.js','glossary-index.js','glossary.js','step-workshop.js','study-card.js','lesson-review.js','story-art.js','section-stories.js','visual-focus.js','education-runtime.js','voice-controller.js','liquid-glass.css','games/arcade.css','games/number-snake/game.js','games/number-bubbles/game.js','games/theme.css','games/embedded.css','games/wave-two.css',...IMPORTED_GAME_MODULES].includes(p)&&!(await r.clone().text()).startsWith('/* ZVEZDA_RELEASE '+VERSION+' */'))throw Error('Module release mismatch');return [url(p),r]}));
    await Promise.all(responses.map(([u,r])=>cache.put(u,r)));
    await preservePreviouslyAvailableEducation();
    await refreshSavedEducationPacks();
  }catch(err){await caches.delete(CACHE);throw err}
  // Do not activate over an open lesson. Browser activates when previous clients close.
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key!==CACHE&&key.startsWith(PREFIX)).map(key=>caches.delete(key)));
  await self.clients.claim();
  if(!keys.includes(LEGACY_EDUCATION_CACHE)||!keys.includes(EDUCATION_CACHE))return;
  try{
    const cache=await caches.open(EDUCATION_CACHE);
    const available=new Set((await cache.keys()).map(request=>request.url));
    if(Object.values(EDUCATION_PACKS).every(entry=>available.has(url(entry.url))))await caches.delete(LEGACY_EDUCATION_CACHE);
  }catch{/* Old data may stay in storage if cleanup is unavailable. */}
})()));
function appWindow(client){
  if(!client?.url||client.frameType==='nested')return false;
  const address=new URL(client.url),scope=new URL(self.registration.scope);
  return address.origin===scope.origin&&(address.pathname===scope.pathname||address.pathname===new URL('index.html',scope).pathname);
}
self.addEventListener('message',event=>{
  if(event.data?.type==='ZVEZDA_VERSION'){
    event.ports[0]?.postMessage({version:VERSION});
    return;
  }
  if(event.data?.type!=='ZVEZDA_ACTIVATE_SAFE'||!appWindow(event.source))return;
  event.waitUntil((async()=>{
    const others=(await self.clients.matchAll({type:'window',includeUncontrolled:true}))
      .filter(client=>appWindow(client)&&client.id!==event.source.id);
    if(!others.length)await self.skipWaiting();
    else event.source.postMessage({type:'ZVEZDA_UPDATE_OTHER_WINDOWS'});
  })());
});
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;let u=new URL(req.url);if(u.origin!==self.location.origin)return;
 // A PDF page fragment selects a page in the viewer, not a separate cached file.
 const referencePDF=u.pathname===new URL('reference/astu14.pdf',self.registration.scope).pathname;
 if(referencePDF)u.hash='';
 if(req.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL(url('index.html')).pathname)){
  e.respondWith((async()=>{let c=await caches.open(CACHE);let hit=await c.match(url('index.html'));if(hit)return hit;try{return await fetch(req)}catch{return new Response('ЗВЕЗДА: открой приложение при подключении к интернету.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})());return
 }
 if(VOICE_FILES.has(u.href)){e.respondWith((async()=>{const c=await caches.open(VOICE);const hit=await c.match(req);return hit||fetch(req,{redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});})());return;}
 const name=u.pathname.split('/').pop();if(!u.search&&!u.hash&&/^aurora-(?:assets-limited\.json|(?:numbers|text|stress|tts)\.js|ort\.wasm\.min\.js|ort-wasm-simd-threaded(?:-limited\.mjs|\.wasm)|(?:predictor|acoustic|vocoder|bert)\.onnx(?:\.[0-9]{2}\.bin)?|stress\.(?:json|bin)(?:\.[0-9]{2}\.bin)?|tts-meta\.json(?:\.[0-9]{2}\.bin)?)$/.test(name)&&u.href===url(name)){e.respondWith((async()=>{const c=await caches.open('zvezda-aurora-rc14.1-'+encodeURIComponent(self.registration.scope));const hit=await c.match(req);return hit||fetch(req,{redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});})());return;}
 if(!allowed.has(u.href))return;
 const cacheKey=referencePDF?u.href:req;
 e.respondWith((async()=>{let c=await caches.open(CACHE);let hit=await c.match(cacheKey);if(hit)return hit;try{const r=await fetch(req);if(r.ok&&!r.redirected){try{await c.put(cacheKey,r.clone())}catch{}}return r}catch{return new Response('',{status:503})}})());
});
