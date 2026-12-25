/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.124 */
'use strict';
const EDUCATION_LOADER_RELEASE='3.0.0-education.rc1.5.124';

const educationLoaded=new Set();
const educationLegacy=Object.create(null),educationBook=Object.create(null),educationBooksByGrade=Object.create(null);
const educationStudy=Object.create(null);
function educationLegacyQuestion(id,random){
 const questions=educationLegacy[id];
 if(!questions?.length)throw Error('Пакет заданий ещё не открыт.');
 return {...questions[Math.floor(random()*questions.length)]};
}
function educationPackKey(key){return key==='exams'?key:Number(key);}
function educationPackLabel(key){return key==='exams'?'Экзамены':key+' класс';}

const educationJobs=new Map();
let educationIntent=0,educationRetry=null,educationStatus='',educationSaved=new Set(),educationCenterBusy=false;
const educationBase=new URL('./',location.href);
const educationCacheKey='zvezda-education-v2-'+encodeURIComponent(educationBase.href);

const educationJournal=(()=>{
 let task;
 function database(){
  if(!task)task=new Promise((resolve,reject)=>{
   const request=indexedDB.open('zvezda-downloads-'+educationBase.pathname,1);
   request.onupgradeneeded=()=>request.result.createObjectStore('practice',{keyPath:'grade'});
   request.onsuccess=()=>resolve(request.result);
   request.onerror=request.onblocked=()=>reject(Error('Журнал загрузок недоступен.'));
  }).catch(()=>null);
  return task;
 }
 async function write(grade,phase){
  const db=await database();
  if(!db)return;
  try{
   const transaction=db.transaction('practice','readwrite'), store=transaction.objectStore('practice');
   if(phase)store.put({grade,phase});else store.delete(grade);
  }catch{/* Cache Storage remains authoritative. */}
 }
 async function pending(){
  const db=await database();
  if(!db)return new Set();
  return new Promise(resolve=>{
   try{
    const request=db.transaction('practice').objectStore('practice').getAll();
    request.onsuccess=()=>resolve(new Set(request.result.map(row=>row.grade)));
    request.onerror=()=>resolve(new Set());
   }catch{resolve(new Set());}
  });
 }
 return {write,pending};
})();
let educationInterrupted=new Set();
function educationAllowed(url){
 return Object.values(EDUCATION_PACKS).some(pack=>new URL(pack.url,educationBase).href===url);
}
function educationCount(id,level){return EDUCATION_COUNTS[id]?.[level]??DIFFICULTY_070[id]?.[level-1]?.length??0;}
function educationGrades(ids,grade=0){
 return [...new Set(ids.map(id=>{
  const owner=EDUCATION_COUNTS[id]?.[0];
  if(grade)return ACADEMY_IMPORTED_RULES[grade]?.[id]?grade:owner;
  if(!owner||educationLoaded.has(owner))return owner;
  return [...educationLoaded].find(savedGrade=>ACADEMY_IMPORTED_RULES[savedGrade]?.[id])??owner;
 }).filter(Boolean))];
}
function educationReady(ids){return educationGrades(ids).every(grade=>educationLoaded.has(grade));}
function educationSize(bytes){return bytes>=1048576?(bytes/1048576).toFixed(1)+' МБ':Math.ceil(bytes/1024)+' КБ';}
async function educationCache(){try{return await window.caches?.open(educationCacheKey);}catch{return null;}}

async function educationDownload(url,entry,report){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),90000);
 try{
  const response=await fetch(url,{cache:'no-cache',redirect:'error',signal:controller.signal}).catch(()=>{
   throw Error('Соединение прервалось. Проверь интернет и повтори.');
  });
  if(!response.ok||!response.body)throw Error('Файл недоступен. Проверь подключение.');
  const bytes=new Uint8Array(entry.bytes);
  const reader=response.body.getReader();
  let offset=0;
  try{
   for(;;){
    const {done,value}=await reader.read().catch(()=>{throw Error('Загрузка прервалась. Можно повторить.');});
    if(done)break;
    if(offset+value.length>bytes.length)throw Error('Неверный размер файла.');
    bytes.set(value,offset);offset+=value.length;
    report(Math.floor(100*offset/bytes.length));
   }
  }finally{try{await reader.cancel();}catch{}}
  if(offset!==bytes.length)throw Error('Загрузка прервалась. Можно повторить.');
  return bytes;
 }finally{clearTimeout(timeout);}
}

async function educationVerify(bytes,entry,grade){
 if(bytes.byteLength!==entry.bytes)throw Error('Неверный размер пакета.');
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 if(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')!==entry.sha256)throw Error('Проверка целостности пакета не прошла.');
 const pack=JSON.parse(new TextDecoder().decode(bytes));
 if(pack.schema!==2||pack.grade!==grade)throw Error('Версия пакета несовместима.');
 return pack;
}
function educationBookAt(id,grade){
 return educationBooksByGrade[grade]?.[id]||educationBook[id];
}
function educationApply(pack){
 if(pack.grade==='exams'){
  EXAM_REFERENCE=pack.reference;SOURCE_INDEX=pack.sources;WRITTEN=pack.written;
  Object.assign(examPlans,pack.plans);Object.assign(RC_PLANS,pack.latestPlans);Object.assign(RC_VPR_PLANS,pack.vprPlans);
  return;
 }
 Object.assign(DIFFICULTY_070,pack.practice);
 Object.assign(KNOWLEDGE_061,pack.theory);
 Object.assign(educationLegacy,pack.legacy);
 Object.assign(academyEdit15,pack.edited);
 Object.assign(RC_BANK,pack.rc);
 educationBooksByGrade[pack.grade]=Object.fromEntries(pack.book.map(topic=>[topic.id,topic]));
 for(const topic of pack.book)educationBook[topic.id]=topic;
 if(pack.study)educationStudy[pack.grade]=pack.study;
}
function educationLoad(grade,{save=false,report=()=>{}}={}){
 if(!save&&educationLoaded.has(grade))return Promise.resolve(educationSaved.has(grade));
 if(educationJobs.has(grade))return educationJobs.get(grade);
 const entry=EDUCATION_PACKS[grade],url=new URL(entry.url,educationBase).href;
 const job=(async()=>{
  const cache=await educationCache();
  const cached=await cache?.match(url);
  let pack;
  if(cached){
   try{pack=await educationVerify(await cached.arrayBuffer(),entry,grade);}
   catch{await cache.delete(url);educationSaved.delete(grade);}
  }
  if(!pack){
   if(!navigator.onLine)throw Error('Для загрузки этого пакета нужен интернет.');
   const bytes=await educationDownload(url,entry,report);
   pack=await educationVerify(bytes,entry,grade);
   try{
    if(cache){await cache.put(url,new Response(bytes,{headers:{'Content-Type':'application/json'}}));educationSaved.add(grade);}
   }catch{/* An online lesson can still use the verified data in memory. */}
  }else educationSaved.add(grade);
  educationApply(pack);educationLoaded.add(grade);
  return educationSaved.has(grade);
 })().finally(()=>educationJobs.delete(grade));
 educationJobs.set(grade,job);
 return job;
}
async function educationPrepare(grades,report){
 for(const grade of grades)await educationLoad(grade,{report:percent=>report(grade,percent)});
}
function educationBanner(text,retry=null){
 educationRetry=retry;
 const node=document.getElementById('educationNotice');
 node.hidden=!text;
 node.replaceChildren();
 if(text){
  const label=document.createElement('span');
  label.textContent=text;node.append(label);
  if(retry){
   const button=document.createElement('button');
   button.type='button';button.className='btn';button.textContent='Повторить';
   button.addEventListener('click',()=>educationRetry?.());node.append(button);
  }
 }
}
function educationClearIntent(){educationIntent++;educationBanner('');}
function educationRun(ids,action){educationRunGrades(educationGrades(ids),action);}
function educationRunGrades(grades,action){
 if(grades.every(grade=>educationLoaded.has(grade))){educationClearIntent();action();return;}
 const intent=++educationIntent,start=()=>educationRunGrades(grades,action);
 educationBanner('Загружаю материалы…');
 const current=()=>educationIntent===intent;
 void educationPrepare(grades,(grade,percent)=>{
  if(current())educationBanner(educationPackLabel(grade)+' · '+percent+'%');
 }).then(()=>{
  if(current()){educationBanner('');action();}
 },error=>{if(current())educationBanner(error.message,start);});
}
function educationSection(title,ids){
 const grades=educationGrades(ids).filter(grade=>!educationLoaded.has(grade));
 return '<div class="soft stack"><strong>'+title+'</strong><p>Чтобы открыть сохранённые задания, загрузи пакеты классов '+grades.join(', ')+'.</p>'+btn('educationResume','Подготовить задания','primary','data-id="'+grades.join(',')+'"')+'</div>';
}

function educationExamPackages(){
 return ['exams',...new Set(allowedExams().flatMap(id=>EDUCATION_EXAM_GRADES[id]||[]))];
}
function educationLessonGrades(id,track){
 const selected=schoolGradeOf(track),limit=profileGrade();
 const chapters=ACADEMY_BOOK.filter(topic=>topic.rules.includes(id)&&(selected?topic.grade===selected:topic.grade<=limit));
 return [...new Set([...(EDUCATION_STUDY_GRADES.includes(selected)?[selected]:[]),...educationGrades([id],selected),...chapters.map(topic=>topic.grade)])];
}

function educationClassGrades(grade){
 const tracks=['school'+grade+'b','school'+grade+'a'];
 const ids=RULES.filter(rule=>rule.tracks.some(track=>tracks.includes(track))).map(rule=>rule.id);
 return [...new Set([grade,...educationGrades(ids,grade)])];
}
function educationCenter(){
 const rows=[...educationSaved].sort((a,b)=>Object.keys(EDUCATION_PACKS).indexOf(String(a))-Object.keys(EDUCATION_PACKS).indexOf(String(b)))
  .map(grade=>'<li>'+educationPackLabel(grade)+' · '+educationSize(EDUCATION_PACKS[grade].bytes)+'</li>').join('');
 const complete=educationSaved.size===Object.keys(EDUCATION_PACKS).length;
 return '<h3>Офлайн-загрузки</h3><p class="muted">Уроки, практика и экзамены без интернета.</p><div class="row">'+
  btn('educationAll',complete?'Все материалы скачаны':'Скачать все материалы','primary',educationCenterBusy||complete?'disabled':'')+
  btn('educationVoice','Установить Звёздочку','soft-action',educationVoiceInstalling?'disabled':'')+
  btn('stCheck','Проверить обновления','soft-action',stChecking?'disabled':'')+
  '</div><small id="educationVoiceStatus" role="status">'+esc(educationVoiceMessage)+'</small>'+
  '<details class="settings-disclosure" id="educationSavedList"><summary>Скачанные материалы · '+educationSaved.size+
  '</summary>'+(rows?'<ul>'+rows+'</ul>':'<p class="muted">Пока ничего не скачано.</p>')+'</details>';
}
function educationControls(){
 const slot=document.getElementById('educationControls');
 if(!slot)return;
 const list=slot.querySelector('#educationSavedList');
 const isOpen=list?.open;
 const focused=slot.contains(document.activeElement)?document.activeElement:null;
 slot.innerHTML=educationCenter();
 const nextList=slot.querySelector('#educationSavedList');
 nextList.open=Boolean(isOpen);
 if(focused?.matches('summary'))nextList.querySelector('summary').focus();
 else if(focused?.dataset.action)slot.querySelector('[data-action="'+focused.dataset.action+'"]')?.focus();
}
async function educationInspect(){
 const cache=await educationCache();
 const files=await cache?.keys().catch(()=>[])||[];
 const urls=new Set(files.map(request=>request.url));
 educationSaved=new Set(Object.entries(EDUCATION_PACKS).filter(([,pack])=>urls.has(new URL(pack.url,educationBase).href)).map(([grade])=>educationPackKey(grade)));
 educationInterrupted=await educationJournal.pending();
 educationControls();
 void educationInspectVoice();
 const estimate=await navigator.storage?.estimate?.().catch(()=>null);
 const status=document.getElementById('educationStorage');
 if(status)status.textContent='Версия '+auVersion.replace('3.0.0-education.','').toUpperCase()+' · '+educationSaved.size+' из 12 пакетов'+(estimate?' · сайт использует около '+educationSize(estimate.usage):'');
}
function educationUpdateStatus(text){
 educationStatus=text;
 const node=document.getElementById('educationStatus');
 if(node)node.textContent=text;
}
async function educationCenterAction(grades,remove=false){
 if(educationCenterBusy)return;
 educationCenterBusy=true;educationControls();
 try{
  let saved=true;
  for(const grade of grades){
   const entry=EDUCATION_PACKS[grade];
   if(remove){
    await (await educationCache())?.delete(new URL(entry.url,educationBase).href);
    educationSaved.delete(grade);void educationJournal.write(grade,null);
   }else{
    void educationJournal.write(grade,'loading');
    educationUpdateStatus(educationPackLabel(grade)+' · подготовка');
    const result=await educationLoad(grade,{save:true,report:percent=>educationUpdateStatus(educationPackLabel(grade)+' · '+percent+'%')});
    saved&&=result;
    if(result)void educationJournal.write(grade,null);
   }
  }
  educationUpdateStatus(remove?'Пакет удалён из хранилища.':saved?'Пакеты готовы к работе без интернета.':'Задания открылись, но браузер не смог сохранить их для работы без интернета.');
 }catch(error){educationUpdateStatus(error.message);}
 finally{educationCenterBusy=false;void educationInspect();}
}
function educationInstallCenter(){
 const previousSettings=settings;
 settings=function(){
  return previousSettings()+'<section class="glass stack"><div class="stack" id="educationControls">'+educationCenter()+'</div><small id="educationStorage"></small><small id="educationUpdate" role="status">'+esc(stUpdate)+'</small><p role="status" id="educationStatus">'+esc(educationStatus)+'</p></section>';
 };
 const priorAction=newAction;
 newAction=function(action,id){
  const grade=educationPackKey(id);
  if(action==='educationDownload'||action==='educationRemove'){
   if(Object.hasOwn(EDUCATION_PACKS,grade))void educationCenterAction(action==='educationRemove'?[grade]:grade==='exams'?educationExamPackages():educationClassGrades(grade),action==='educationRemove');
   return true;
  }
  if(action==='educationAll'){void educationCenterAction(Object.keys(EDUCATION_PACKS).map(educationPackKey).filter(key=>!educationSaved.has(key)));return true;}
  if(action==='educationResume'){
   const session=page==='session'?state.session:state.star20Drill;
   if(session)educationRun(session.items.map(it=>it.id),render);
   return true;
  }
  if(action==='educationVoice'){void educationInstallAssistant();return true;}
  return priorAction(action,id);
 };
 const previousRender=render;
 render=function(){
  previousRender();
  if(page==='settings')void educationInspect();
  else educationAutoWarm();
 };
}

let educationWarmTimer,educationPrefetched=false;
function educationAutoWarm(){
 clearTimeout(educationWarmTimer);
 const connection=navigator.connection;
 if(!profileGrade()||!navigator.onLine||connection?.saveData||connection?.effectiveType&&connection.effectiveType!=='4g')return;
 const grade=schoolGradeOf(state.academyTrack)||profileGrade();
 educationWarmTimer=setTimeout(async()=>{
  const ready=()=>!document.hidden&&!educationCenterBusy&&!educationJobs.size&&['home','academy'].includes(page)&&!document.querySelector('dialog[open]');
  if(!ready())return;
  try{
   const saved=await educationLoad(grade);
   if(saved&&ready()&&!educationPrefetched&&grade>1&&['wifi','ethernet'].includes(connection?.type)){
    const estimate=await navigator.storage?.estimate?.();
    if(estimate&&estimate.quota-estimate.usage>4*EDUCATION_PACKS[grade-1].bytes&&ready()){
     educationPrefetched=true;
     await educationLoad(grade-1);
    }
   }
  }catch{/* A foreground request or the download center can retry. */}
 },4000);
}

const voiceEnabledKey='zvezda-voice-enabled:'+educationBase.pathname;
let voiceSettingOverride;
function voiceEnabled(){
 if(voiceSettingOverride!==undefined)return voiceSettingOverride;
 try{return localStorage.getItem(voiceEnabledKey)!=='off';}catch{return true;}
}
function setVoiceEnabled(enabled){
 voiceSettingOverride=enabled;
 try{localStorage.setItem(voiceEnabledKey,enabled?'on':'off');}catch{}
 document.dispatchEvent(new Event('zvezda-voice-availability'));
}
window.addEventListener('storage',event=>{
 if(event.key===voiceEnabledKey||event.key===null){
  voiceSettingOverride=undefined;
  document.dispatchEvent(new Event('zvezda-voice-availability'));
  if(typeof render==='function')render();
 }
});
async function voicePackageAvailability(){
 let synthesis=false,recognition=false,auroraMissing=108235537;
 try{
  const suffix=encodeURIComponent(educationBase.href);
  const names=await caches.keys();
  if(names.includes('zvezda-voice-rc13.3-'+suffix)){
   const cache=await caches.open('zvezda-voice-rc13.3-'+suffix);
   const archive=await cache.match(new URL('voice/model.tar.gz',educationBase));
   const script=await cache.match(new URL('voice/vosk-local.js',educationBase))||await cache.match(new URL('vosk-local.js',educationBase));
   recognition=!!(archive&&script);
  }
  if(names.includes('zvezda-aurora-rc14.1-'+suffix)){
   const cache=await caches.open('zvezda-aurora-rc14.1-'+suffix);
   const response=await cache.match(new URL('aurora-assets-limited.json',educationBase));
   const manifest=response&&await response.json();
   if(manifest?.files){
    const paths=new Set((await cache.keys()).map(request=>request.url));
    auroraMissing=Object.values(manifest.files).flatMap(file=>file.parts)
     .filter(part=>!paths.has(new URL(part.file,educationBase).href)).reduce((sum,part)=>sum+part.bytes,0);
    synthesis=auroraMissing===0;
   }
  }
 }catch{}
 return {recognition,synthesis,auroraMissing};
}
let educationVoiceInstalling=false,educationVoiceMessage='';
async function educationInspectVoice(){
 const node=document.getElementById('educationVoiceStatus');
 if(!node||educationVoiceInstalling)return;
 const {recognition,synthesis}=await voicePackageAvailability();
 if(!node.isConnected||educationVoiceInstalling)return;
 const ready=recognition&&synthesis&&voiceEnabled();
 node.textContent=educationVoiceMessage||(ready?'Звёздочка установлена':'');
 const button=document.querySelector('#educationControls [data-action="educationVoice"]');
 if(button)button.disabled=ready;
}
async function educationInstallAssistant(){
 if(educationVoiceInstalling)return;
 educationVoiceInstalling=true;
 educationVoiceMessage='Устанавливаю Звёздочку…';
 educationControls();
 try{
  setVoiceEnabled(true);
  navigator.storage?.persist?.().catch(()=>{});
  await loadVoiceController();
  await cabinetVoiceEngine.install();
  educationVoiceMessage='Звёздочка установлена. Голос доступен без интернета.';
 }catch(error){
  educationVoiceMessage=error.message||'Не удалось установить Звёздочку. Попробуй ещё раз.';
 }finally{
  educationVoiceInstalling=false;
  educationControls();
  void educationInspectVoice();
 }
}

function ruleVoiceScope(key,title){
 return `data-rule-voice-scope="${esc(key)}" data-rule-voice-title="${esc(title)}"`;
}
function ruleVoiceBar(){
 return `<div class="rule-voice-bar">
  <button type="button" class="rule-voice-button" aria-pressed="false">
   <svg class="rule-voice-speaker" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>
   <svg class="rule-voice-stop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
   <span>Озвучить</span>
  </button>
  <div class="rule-voice-status" role="status"></div>
 </div>`;
}
function ruleMathOperand(text){
 return /^(?:\d+(?:[.,]\d+)?|[\p{L}])$/u.test(text)?text:`(${text})`;
}
function ruleMathText(node){
 if(node.nodeType===Node.TEXT_NODE)return node.data;
 if(node.nodeType!==Node.ELEMENT_NODE)return '';
 const name=node.localName;
 if(name==='span'){
  if(node.classList.contains('ac15-frac')&&node.children.length===2){
   return Array.from(node.children,child=>ruleMathOperand(ruleMathText(child).trim())).join('/');
  }
  return Array.from(node.childNodes,ruleMathText).join('');
 }
 if(name==='sup')return '^'+ruleMathOperand(node.textContent.trim());
 if(name==='annotation'||name==='annotation-xml')return '';
 if(!node.children.length){
  const literal=node.textContent.trim();
  if(name==='mtext')return ' '+literal+' ';
  return ({'∫':' интеграл ','∑':' сумма ','∏':' произведение ','⁡':'','⁢':'·','−':'−','′':"'"})[literal]??literal;
 }
 const parts=Array.from(node.children,ruleMathText);
 const [base,index,power]=parts;
 if(name==='mfrac')return parts.map(ruleMathOperand).join('/');
 if(name==='msqrt')return `√(${parts.join(' ')})`;
 if(name==='mroot')return `корень степени ${index} из выражения ${base}`;
 if(name==='msup')return index==='∘'?`${base}°`:`${ruleMathOperand(base)}^${ruleMathOperand(index)}`;
 if(name==='msub')return base==='log'?`логарифм по основанию ${index} от `:`${base} с индексом ${index} `;
 if(name==='msubsup')return /интеграл|сумма|произведение/.test(base)?`${base} от ${index} до ${power} `:`${base} с индексом ${index}, в степени ${power} `;
 if(name==='munder')return base==='lim'?`предел при ${index} `:`${base}, нижняя граница ${index} `;
 if(name==='munderover')return `${base} от ${index} до ${power} `;
 if(name==='mover'&&/^[→⃗¯]$/u.test(index)&&index!=='¯')return 'вектор '+base;
 if(name==='mover'&&index==='¯')return base+' с чертой';
 return parts.filter(Boolean).join(name==='mtable'?'. ':name==='mtr'?', ':'');
}
function ruleVoiceText(scope){
 if(scope.classList.contains('study-card'))return studyCardVoiceText(scope);
 const source=scope.querySelector(':scope > [data-rule-voice-text], :scope > .academy-book-body');
 return ruleVoiceContentText(source,scope.dataset.ruleVoiceTitle);
}
function ruleVoiceContentText(source,title=''){
 const chunks=[title,'\n'];
 let ended=false;
 function read(node){
  if(ended)return;
  if(node.nodeType===Node.TEXT_NODE){chunks.push(node.data.replace(/\s+/gu,' '));return;}
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  if(node.hasAttribute('data-rule-voice-end')){ended=true;return;}
  if(node.matches('[hidden],[aria-hidden="true"],[data-rule-voice-skip],[data-rule-voice-scope],[data-knowledge-source],.knowledge-tag,small.muted,svg,pre,button'))return;
  if(node.matches('[data-math-speech]')){chunks.push(' ',node.dataset.mathSpeech,' ');return;}
  if(node.matches('math,.ac15-frac')){chunks.push(' ',ruleMathText(node),' ');return;}
  if(node.localName==='sup'){chunks.push(ruleMathText(node));return;}
  if(node.localName==='sub'){chunks.push(' с индексом ',node.textContent,' ');return;}
  const block=node.matches('p,li,ol,ul,div,section,h2,h3,h4,h5,dt,dd,summary,caption,tr,br,figcaption');
  if(block)chunks.push('\n');
  for(const child of node.childNodes)read(child);
  if(block)chunks.push('\n');
  if(node.matches('th,td')&&node.nextElementSibling)chunks.push(/[,.;!?]$/.test(chunks.at(-1)?.trim())?' ':', ');
 }
 if(source)read(source);
 return chunks.join('').split('\n').map(line=>line.trim()).filter(Boolean).join('\n');
}

let ruleVoiceJob=null,ruleVoiceEngine=null,chatAudioContext=null;
function getAudioContext(){
 if(!chatAudioContext||chatAudioContext.state==='closed'){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)throw Error('Аудиосистема недоступна');
  chatAudioContext=new Audio();
 }
 return chatAudioContext;
}
function ruleVoiceAllowed(){
 return voiceEnabled()&&zvCore.readConsent().accepted&&!document.hidden&&!mentorGlobalBlocked()&&
  !(state.exam&&!state.exam.done)&&!(state.session&&!state.session.done&&state.session.type==='diagnostic');
}
function ruleVoiceUI(scope,playing,message=''){
 const bar=scope?.querySelector(':scope > .study-card-header > .rule-voice-bar');
 if(!bar)return;
 const button=bar.querySelector('button');
 button.setAttribute('aria-pressed',String(playing));
 button.querySelector('span').textContent=playing?'Остановить':'Озвучить';
 bar.querySelector('[role="status"]').textContent=message;
}
function stopRuleVoice(message=''){
 const job=ruleVoiceJob;
 if(!job)return;
 ruleVoiceJob=null;
 ruleVoiceUI(job.scope,false,message);
 ruleVoiceEngine?.stop();
}
function syncRuleVoice(){
 const job=ruleVoiceJob;
 if(!job)return;
 const scope=document.querySelector(`#main [data-rule-voice-scope="${CSS.escape(job.key)}"]`);
 if(!scope||scope.closest('details:not([open])')||!ruleVoiceAllowed()||
    (job.source&&(!scope.contains(job.source)||job.source.closest('details:not([open])')))){stopRuleVoice();return;}
 if(scope!==job.scope){
  job.scope=scope;
  ruleVoiceUI(scope,true,job.message);
 }
}
async function toggleRuleVoice(scope){
 const key=scope.dataset.ruleVoiceScope;
 if(ruleVoiceJob?.key===key){stopRuleVoice();return;}
 stopRuleVoice();
 if(!ruleVoiceAllowed()){
  ruleVoiceUI(scope,false,voiceEnabled()?'Озвучка сейчас недоступна.':'Звёздочку можно включить в настройках.');
  return;
 }
 const source=studyCardGraphVoice(scope);
 const job={key,scope,source,message:'Готовлю озвучку…'};
 ruleVoiceJob=job;
 ruleVoiceUI(scope,true,job.message);
 // Start unlocking audio while the click still grants browser playback permission.
 try{
  const context=getAudioContext();
  if(context.state!=='running')void context.resume().catch(()=>{});
 }catch{}
 try{
  await loadVoiceController();
  if(ruleVoiceJob!==job)return;
  ruleVoiceEngine.read(job.source?ruleVoiceContentText(job.source,job.source.dataset.studyVoiceProperties):ruleVoiceText(job.scope),message=>{
   if(ruleVoiceJob!==job)return;
   ruleVoiceJob=null;
   ruleVoiceUI(job.scope,false,message);
  },()=>{
   if(ruleVoiceJob!==job||!job.message)return;
   job.message='';
   ruleVoiceUI(job.scope,true);
  });
 }catch{
  if(ruleVoiceJob===job)stopRuleVoice('Не удалось запустить озвучку. Попробуй ещё раз.');
 }
}

let voiceControllerTask=null,voiceControllerReady=false,cabinetVoiceEngine=null;
let cabinetVoiceJob=null,cabinetVoiceMessage='';
function cabinetVoiceUI(){
 const status=document.getElementById('chatVoiceStatus');
 if(!status)return;
 status.textContent=cabinetVoiceMessage;
 for(const [action,mode,label] of [['chatListen','listen','Прослушать'],['chatRead','read','Озвучить']]){
  const button=document.querySelector('#main [data-action="'+action+'"]');
  const active=cabinetVoiceJob?.mode===mode&&cabinetVoiceJob.active;
  button?.setAttribute('aria-pressed',String(active));
  if(button)button.textContent=active?'Остановить':label;
 }
}
function stopCabinetVoice(){
 if(cabinetVoiceJob){
  cabinetVoiceJob=null;
  cabinetVoiceEngine?.stop();
 }
 cabinetVoiceMessage='';
 cabinetVoiceUI();
}
function syncCabinetVoice(){
 if(page!=='guide'||!ruleVoiceAllowed())stopCabinetVoice();
 else cabinetVoiceUI();
}
async function activateCabinetVoice(mode,text=''){
 if(page!=='guide')return;
 const wasActive=cabinetVoiceJob?.mode===mode&&cabinetVoiceJob.active;
 stopCabinetVoice();
 if(wasActive)return;
 if(!ruleVoiceAllowed()){
  cabinetVoiceMessage=voiceEnabled()?'Голос сейчас недоступен.':'Звёздочку можно включить в настройках.';
  cabinetVoiceUI();
  return;
 }
 stopRuleVoice();
 const job={mode,active:true};
 cabinetVoiceJob=job;
 const report=(message,active)=>{
  if(cabinetVoiceJob!==job)return;
  job.active=active;
  cabinetVoiceMessage=message;
  cabinetVoiceUI();
 };
 report(mode==='listen'?'Готовлю микрофон…':'Готовлю озвучку…',true);
 try{
  const context=getAudioContext();
  if(context.state!=='running')void context.resume().catch(()=>{});
 }catch{}
 try{
  await loadVoiceController();
  if(cabinetVoiceJob!==job||page!=='guide'||!ruleVoiceAllowed())return;
  if(mode==='listen'){
   cabinetVoiceEngine.listen((question,auto,destination)=>{
    if(cabinetVoiceJob!==job||page!=='guide'||!ruleVoiceAllowed())return;
    stopCabinetVoice();
    if(destination){
     chatPush('user',question);
     chatPush('assistant','Открыла '+destination.label+'.');
     if(destination.page==='rules')newAction('gradeRules');
     else go(destination.page);
     return;
    }
    chatAutoRead=auto;
    mentorRun(question);
   },report);
  }else{
   cabinetVoiceEngine.read(text,message=>report(message||'',false),message=>report(message,true));
  }
 }catch{
  report('Не удалось запустить голос. Можно продолжить текстом.',false);
 }
}
function loadVoiceController(){
 if(voiceControllerTask)return voiceControllerTask;
 voiceControllerTask=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='voice-controller.js';
  script.onload=()=>{
   if(!ruleVoiceEngine||!cabinetVoiceEngine){script.remove();reject(Error('Не удалось запустить Звёздочку.'));return;}
   voiceControllerReady=true;
   resolve();
  };
  script.onerror=()=>{script.remove();reject(Error('Не удалось загрузить Звёздочку.'));};
  document.head.append(script);
 }).catch(error=>{voiceControllerTask=null;throw error;});
 return voiceControllerTask;
}
function voiceModuleError(error,retry){educationBanner(error.message,retry);}
function installVoiceControls(){
 const main=document.getElementById('main');
 main.addEventListener('click',event=>{
  const button=event.target.closest('.rule-voice-button');
  if(button)void toggleRuleVoice(button.closest('[data-rule-voice-scope]'));
 });
 main.addEventListener('toggle',event=>{
  if(ruleVoiceJob&&event.target.matches('details:not([open])')&&
     event.target.contains(ruleVoiceJob.source||ruleVoiceJob.scope))stopRuleVoice();
 },true);
 document.addEventListener('zvezda-voice-availability',syncRuleVoice);
 document.addEventListener('visibilitychange',()=>{
  syncRuleVoice();syncCabinetVoice();
 });
 window.addEventListener('pagehide',()=>{stopRuleVoice();stopCabinetVoice();});
 const baseRender=render;
 render=function(){
  baseRender();
  syncRuleVoice();
  syncCabinetVoice();
 };
 const previousSettings=settings;
 settings=function(){
  if(voiceControllerReady)return previousSettings();
  return previousSettings()+'<section class="glass stack"><h3>Голос и разрешения</h3>'+btn('educationVoiceSettings','Открыть настройки голоса')+'</section>';
 };
 const priorAction=newAction;
 newAction=function(action,id){
  if(action==='educationVoiceSettings'){
   const load=()=>void loadVoiceController().then(()=>{
    if(page==='settings'){render();newAction('zvConsentEdit');}
   },error=>voiceModuleError(error,load));
   load();
   return true;
  }
  return priorAction(action,id);
 };
}
