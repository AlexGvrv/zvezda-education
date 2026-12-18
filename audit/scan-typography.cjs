// Run with Playwright, a local test server and an isolated browser context. See TESTING.md.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const url=process.env.ZV_TEST_URL||'http://127.0.0.1:3239/';
const release=fs.readFileSync(require.resolve('../index.html'),'utf8').match(/name="zvezda-release" content="([^"]+)/)[1];
const screens=[
 ['home','Главная'],['gradeProfile','Выбор класса'],['route','Мой маршрут'],['progress','Мой прогресс'],['personal','Карта знаний'],
 ['session','Маршрут дня'],['session','Результат тренировки','done'],
 ['academy','Учёба — 1 класс','school1b'],['academy','Учёба — 5 класс','school5b'],['academy','Учёба — 8 класс','school8b'],
 ['academy','Учёба — 11 класс, базовый','school11b'],['academy','Учёба — 11 класс, углублённый','school11a'],
 ['academy','Поиск внутри Учёбы','search'],['academyBook','Глава справочника','book'],['academyBook','Модуль уравнений','equation'],
 ['lesson','Карточка правила — теория','theory'],['lesson','Карточка правила — разбор','example'],
 ['lesson','Карточка правила — практика','train'],['lesson','Карточка правила — применение','apply'],
 ['rules','Общая библиотека правил'],['practice','Каталог практики'],['catalog','Каталог источников'],
 ['examHub','Экзамены и смешанная тренировка'],['examHub','Смешанная тренировка — задание','active'],
 ['track','Темы подготовки к ОГЭ'],['exams','ОГЭ — краткий ответ','short'],['exams','ОГЭ — развёрнутый ответ','written'],
 ['exams','Результат ОГЭ','result'],['reference','Структура КИМ и источники'],['written','Развёрнутые задания'],
 ['masterHub','Мастерская'],['geometryHelper','Помощник по геометрии — расчёт','calc'],['geometryHelper','Помощник по геометрии — доказательство','proof'],
 ['workshop','Геометрия — фигуры и правила','study'],['workshop','Геометрия — построения и 3D','build'],
 ['workshop','Геометрия — доказательства','proof'],['workshop','Геометрия — задачи по шагам','tasks'],
 ['geometry24','Плоские фигуры'],['geometry25','Лаборатория 3D и сечения'],['lab','Графики и модели'],
 ['lab','Дополнительные модели дробей','fractions'],['lab','Дополнительные модели вероятности','probability'],
 ['visuals','Наглядная математика'],['steps','Решение по шагам — темы'],['steps','Решение по шагам — задача','task'],
 ['games','Игры'],['numberSnake','Числовая змейка'],['numberBubbles','Числовые шарики'],['mind','Каталог головоломок'],
 ...[['magic','Магический квадрат'],['frog','Перестановка фишек'],['jug','Мерные сосуды'],['river','Переправа'],
 ['nim','Последняя звезда'],['hanoi','Башни'],['graph','Одним росчерком'],['quiz','Логический марафон'],['daily','Задача дня']].map(([key,title])=>['mindgame',title,key]),
 ['settings','Настройки'],['rcGuide','Как пользоваться ЗВЕЗДОЙ'],['rcDiag','Диагностика устройства'],
 ['guide','Звёздочка — учебный помощник'],['voicePanel','Звёздочка — плавающее окно'],
 ['modal','Диалог справки'],['release','Окно обновления']
];

function sample(root){
 const out={family:getComputedStyle(root.ownerDocument.body).fontFamily,title:[],body:[],buttons:[],inputs:[],examples:[],svgs:[],math:[]};
 const seen=new Set(),walker=root.ownerDocument.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  const el=node.parentElement,text=node.data.trim().replace(/\s+/gu,' ').slice(0,120);
  if(!text||!el||el.closest('script,style,[hidden],[inert],.sr-only,template')||seen.has(el))continue;
  const css=el.ownerDocument.defaultView.getComputedStyle(el);
  if(css.display==='none'||css.visibility==='hidden'||!el.getClientRects().length)continue;
  const range=el.ownerDocument.createRange();
  range.selectNode(node);
  const rect=range.getBoundingClientRect();
  if(rect.width<=1||rect.height<=1)continue;
  seen.add(el);
  const datum={text,tag:el.tagName.toLowerCase(),cls:el.classList[0]||el.id||'',size:+parseFloat(css.fontSize).toFixed(2),weight:css.fontWeight,height:css.lineHeight,family:css.fontFamily};
  if(el.closest('math')){out.math.push(datum);continue;}
  if(el.closest('svg')){
   const matrix=el.getScreenCTM?.()||el.closest('text')?.getScreenCTM();
   datum.effective=matrix?+(datum.size*Math.hypot(matrix.a,matrix.b)).toFixed(2):datum.size;
   out.svgs.push(datum);continue;
  }
  if(el.closest('h1,h2,h3,h4'))out.title.push(datum);
  if(el.closest('button,summary,[role=button]'))out.buttons.push(datum);
  if(el.matches('p,li,dt,dd')&&!el.closest('button,summary'))out.body.push(datum);
  out.examples.push(datum);
 }
 out.inputs=[...root.querySelectorAll('input,textarea,select')].filter(el=>el.getClientRects().length&&!el.closest('[hidden],[inert]')).map(el=>({
  text:el.getAttribute('aria-label')||el.placeholder||el.id||el.name,tag:el.tagName,size:+parseFloat(getComputedStyle(el).fontSize).toFixed(2),type:el.type
 }));
 out.scroll={actual:root.ownerDocument.documentElement.scrollWidth,window:root.ownerDocument.documentElement.clientWidth};
 out.overflow=[...root.querySelectorAll('button,dt,dd,h1,h2,h3,label,summary')].filter(el=>!el.closest('.academy-wheel')&&el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.tagName,el.className,el.textContent.trim().slice(0,40),el.clientWidth,el.scrollWidth]);
 out.unlabelled=[...root.querySelectorAll('input,select,textarea,button')].filter(el=>
  el.getClientRects().length&&!el.closest('[hidden],[inert]')&&!el.labels?.length&&!el.hasAttribute('aria-label')&&!el.hasAttribute('aria-labelledby')&&!el.title&&(el.tagName!=='BUTTON'||!el.textContent.trim())
 ).map(el=>el.id||el.name||el.placeholder||el.className||el.tagName);
 const summarize=list=>[...new Set(list.map(item=>item.size))].sort((a,b)=>a-b);
 out.metrics={};
 for(const key of ['title','body','buttons','inputs','examples','svgs','math'])out.metrics[key]=summarize(out[key]);
 out.metrics.drawn=summarize(out.svgs.map(entry=>({size:entry.effective})));
 out.metrics.weights=[...new Set(out.examples.map(entry=>entry.weight))].sort();
 out.metrics.lineHeights=[...new Set(out.examples.map(entry=>entry.height))].sort();
 const compact=list=>list.sort((a,b)=>a.size-b.size).filter((entry,i,all)=>all.findIndex(item=>item.text===entry.text&&item.size===entry.size)===i);
 // Capture representative smallest labels and ranges without exporting the whole teaching text.
 out.count=out.examples.length;
 out.families=[...new Set(out.examples.map(item=>item.family))];
 out.title=out.title.slice(0,7);
 out.body=compact(out.body).slice(0,7);
 out.buttons=compact(out.buttons).slice(0,5);
 out.examples=compact(out.examples).slice(0,6);
 out.svgs=compact(out.svgs).slice(0,4);
 out.math=compact(out.math).slice(0,3);
 return out;
}

async function setup(p,spec){
 const [dest,title,arg]=spec;
 await p.evaluate(([dest,title,arg])=>{
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
  if(document.querySelector('#svOpen[aria-expanded=true]'))document.querySelector('#svOpen').click();
  if(dest!=='exams')state.exam=null;
  if(dest!=='session')state.session=null;
  if(dest==='academy'){
   state.academyTrack=arg==='search'?'school5b':arg;
   academyQuery=arg==='search'?'Дроби':'';
  }
  if(dest==='academyBook'){
   state.academyTrack=arg==='equation'?'school8b':'school5b';
   academyQuery='';
   openAcademyBook(arg==='equation'?'eq-24':'miss-001');
   return;
  }
  if(dest==='lesson'){
   currentTrack='school8b';
   openLesson('s02',arg);
   return;
  }
  if(['track','written'].includes(dest))currentTrack='oge';
  if(['rules','practice'].includes(dest)){currentTrack='school8b';search='';group='';}
  if(dest==='session'){
   state.goal='school8b';
   if(!state.session||state.session.done){state.session=null;beginSession('daily');}
   if(arg==='done'&&state.session){state.session.done=true;render();}
   return;
  }
  if(dest==='examHub'&&arg==='active'){
   const drill=star20Build('oge',20);
   state.star20Drill=drill?{...drill,index:0,answers:Array(drill.items.length).fill(''),done:false}:null;
  }else if(dest==='examHub')state.star20Drill=null;
  if(dest==='exams'){
   if(!state.exam||state.exam.done){state.exam=null;ecStartPrepared('oge','practice');}
   if(arg==='written')state.exam.index=19;
   if(arg==='result')ecFinish(state.exam,'manual');
   render();return;
  }
  if(dest==='workshop'){go('workshop');GeometryWorkshop.setMode(arg);return;}
  if(dest==='lab')labExtra=arg||'';
  if(dest==='mindgame'){mindStart(arg);go('mindgame');return;}
  if(dest==='guide'){
   mentorOpen('s02');
   return;
  }
  if(dest==='voicePanel'){go('home');document.querySelector('#svOpen').click();return;}
  if(dest==='modal'){go('academy');document.querySelector('.academy-class-heading .clean-info').click();return;}
  if(dest==='release'){go('home');localStorage.removeItem(auSeen);auWelcome();return;}
  if(dest==='geometryHelper'){
   go(dest);
   document.querySelector('[data-geometry-mode="'+arg+'"]').click();
   return;
  }
  go(dest);
 },spec);
 if(dest==='voicePanel'){
  await p.locator('#svPanel').waitFor();
 }else if(['modal','release'].includes(dest)){
  await p.locator('dialog[open]').waitFor();
 }else if(['numberSnake','numberBubbles'].includes(dest)){
  await p.frameLocator('iframe.arcade-frame').locator('canvas').waitFor();
 }else if(dest==='steps'&&arg==='task'){
  await p.locator('[data-workshop-choice="8"]').evaluate(el=>el.click());
  await p.locator('[data-step-topic="e07"]').evaluate(el=>el.click());
  await p.locator('#stepTaskTitle').waitFor();
 }else {
  await p.waitForFunction(dest=>page===dest,dest);
 }
}

async function boot(browser,width,theme){
 const p=await browser.newPage({viewport:{width,height:width>=768?1000:844},isMobile:width<768,hasTouch:width<768,colorScheme:theme,serviceWorkers:'block'});
 p.setDefaultTimeout(11000);
 await p.addInitScript(release=>{
  const root=location.pathname;
  localStorage.setItem('zvezda-consent:'+root,JSON.stringify({version:'2026-12-06.3',accepted:true,voice:false,auto:false}));
  localStorage.setItem('zvezda-release-seen:'+root,release);
  Object.defineProperty(navigator,'connection',{value:{saveData:true,effectiveType:'4g'}});
 },release);
 await p.goto(url);
 assert.equal(await p.locator('meta[name=zvezda-release]').getAttribute('content'),release);
 await p.locator('#zvBoot [data-grade="11"]').waitFor();
 const bootStyle=await p.locator('#zvBoot').evaluate(sample);
 await p.locator('#zvBoot [data-grade="11"]').click();
 await p.waitForFunction(()=>document.querySelector('#zvBoot').hidden);
 await p.evaluate(async theme=>{
  await educationPrepare([...EDUCATION_STUDY_GRADES,'exams'],()=>{});
  state.theme=theme;state.themeMode=theme;state.academyTrack='school11b';
  state.stats.s02={...blankStat(),tries:9,right:8,independent:7,mastered:true,level:3};
  state.log=[{id:'s02',at:Date.now(),ok:true},{id:'s02',at:Date.now()-86400000,ok:false}];
  go('home');
 },theme);
 return {p,bootStyle};
}
function inspectPlots(){
 const flags=['roots','extrema','asymptotes','symmetry'];
 const rows=Object.keys(FunctionGraphs.options).map(id=>{
  const el=document.createElement('div');el.className='fg-coordinate-chart';
  document.querySelector('#main').append(el);
  el.style.width='260px';
  el.innerHTML=FunctionGraphs.graphic(FunctionGraphs.modelFor(id),{span:6,flags});
  const svg=el.querySelector('svg');
  const box=svg.getBoundingClientRect();
  const labels=[...svg.querySelectorAll('text')].filter(e=>e.getClientRects().length);
  const items=[];
  for(const [i,t] of labels.entries()){
   const tab=t.getBoundingClientRect();
   if(tab.left<box.left-1||tab.right>box.right+1||tab.top<box.top-2||tab.bottom>box.bottom+2)items.push('clipped '+t.textContent);
   for(const a of labels.slice(i+1)){
    const ab=a.getBoundingClientRect();
    if(Math.min(ab.right,tab.right)-Math.max(ab.left,tab.left)>1.5&&Math.min(ab.bottom,tab.bottom)-Math.max(ab.top,tab.top)>2) items.push(t.textContent+'~'+a.textContent);
   }
  }
  el.remove();return [id,items];
 });
 return rows.filter(x=>x[1].length);
}

async function run(browser,name,width,theme){
 const {p,bootStyle}=await boot(browser,width,theme);
 const result={name,width,theme,screens:[{screen:'Экран запуска и выбор класса',...bootStyle}],errors:[]};
 p.on('pageerror',err=>result.errors.push(err.message));
 try{
  const consent=await browser.newPage({viewport:{width,height:844},colorScheme:theme,serviceWorkers:'block'});
  await consent.goto(url);
  await consent.locator('#zvConsent[open]').waitFor({timeout:9000});
  result.screens.push({screen:'Согласие при первом входе',...await consent.locator('#zvConsent').evaluate(sample)});
  await consent.close();
  const after=(title,styles)=>result.screens.push({screen:title,...styles});
  for(const spec of screens){
   const [dest,title]=spec;
   try{
    await setup(p,spec);
    if(dest==='voicePanel')after(title,await p.locator('#svPanel').evaluate(sample));
    else if(['modal','release'].includes(dest))after(title,await p.locator('dialog[open]').evaluate(sample));
    else{
     after(title,await p.locator('#main').evaluate(sample));
     if(['numberSnake','numberBubbles'].includes(dest))after(title+' — игровая область',
      await p.frameLocator('iframe.arcade-frame').locator('body').evaluate(sample));
    }
   }catch(error){const issue=title+': '+error.message.split('\n')[0];result.errors.push(issue);console.error(issue);}
  }
  await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());go('home');});
  after('Шапка и навигация',await p.locator('.top').evaluate(sample));
  after('Подвал — автор',await p.locator('#zvezdaAuthor').evaluate(sample));
  after('Подвал — версия и сведения',await p.locator('footer.footer').evaluate(sample));
  if(name==='chromium'&&width===390&&theme==='light'){
   await p.evaluate(()=>go('home'));
   const client=await p.context().newCDPSession(p);
   await client.send('DOM.enable');await client.send('CSS.enable');
   const {root}=await client.send('DOM.getDocument');
   result.platform={};
   for(const selector of ['.grade-hero-title','.grade-hero button','.grade-hero small']){
    const {nodeId}=await client.send('DOM.querySelector',{nodeId:root.nodeId,selector});
    if(nodeId)result.platform[selector]=(await client.send('CSS.getPlatformFontsForNode',{nodeId})).fonts;
   }
   await client.detach();
  }
  result.plotIssues=await p.evaluate(inspectPlots);
  if(result.plotIssues.length)result.errors.push(JSON.stringify(result.plotIssues));
  result.release=release;
  for(const entry of result.screens){
   if(entry.unlabelled.length)result.errors.push(entry.screen+' — элементы без подписи '+entry.unlabelled.join(', '));
   if(entry.metrics.examples.some(size=>size<12))result.errors.push(entry.screen+' — текст мельче 12 px');
   if(entry.metrics.drawn.some(size=>size<11.95))result.errors.push(entry.screen+' — слишком мелкая подпись SVG');
   if(entry.scroll.actual>entry.scroll.window+1)result.errors.push(entry.screen+' — горизонтальная прокрутка');
  }
  fs.writeFileSync(process.argv[5]||'typography-'+name+'-'+width+'-'+theme+'.json',JSON.stringify(result,null,2));
  if(result.errors.length)process.exitCode=1;
  console.log(name,width,theme,result.screens.length,'contexts',result.errors);
 }finally{await p.close();}
}
module.exports={boot,url};
if(require.main===module)(async()=>{
 const type=process.argv[2]==='webkit'?webkit:chromium;
 const name=type.name(),width=+process.argv[3]||390,theme=process.argv[4]||'light';
 const browser=await type.launch(type===chromium?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});
 try{await run(browser,name,width,theme);}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
