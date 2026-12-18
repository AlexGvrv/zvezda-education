const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const url=process.env.ZV_TEST_URL||'http://127.0.0.1:3239/';
(async()=>{
 const type=process.argv[2]==='webkit'?webkit:chromium;
 const b=await type.launch(type===chromium?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});
 try{
 for(const [width,height] of [[320,740],[768,980],[1280,900]]){
  const p=await b.newPage({viewport:{width,height},colorScheme:width===768?'dark':'light'});
  const errors=[];p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  await p.addInitScript(()=>{localStorage.setItem('zvezda-consent:'+location.pathname,JSON.stringify({version:'2026-12-06.3',accepted:true,voice:false,auto:false}));Object.defineProperty(navigator,'connection',{value:{saveData:true}});});
  await p.goto(url);await p.locator('#zvBoot [data-grade="11"]').click();await p.waitForFunction(()=>document.querySelector('#zvBoot')?.hidden);
  const story=p.locator('[data-section-story="home"]');
  const headerStyle=async(title,key)=>{
   const row=p.locator('#main > .section-story-heading').filter({has:p.locator('[data-section-story="'+key+'"]')});
   const heading=row.getByRole('heading',{name:title,level:1,exact:true});
   const button=row.locator('[data-section-story="'+key+'"]');
   const [titleBox,storyBox]=await Promise.all([heading.boundingBox(),button.boundingBox()]);
   assert.ok(titleBox&&storyBox&&titleBox.x+titleBox.width<=storyBox.x,key+' story is to the right');
   return heading.evaluate(el=>{
    const css=getComputedStyle(el);
    return [css.fontSize,css.fontWeight,css.lineHeight,css.letterSpacing];
   });
  };
  const homeTitle=await headerStyle('Главное','home');
  await p.getByRole('heading',{name:'Что изучим сегодня?',level:2}).waitFor();
  await p.evaluate(()=>go('academy'));
  assert.deepEqual(await headerStyle('Учёба','academy'),homeTitle);
  await p.evaluate(()=>go('home'));
  const dialog=p.locator('.section-story-dialog');
  await story.click();await dialog.getByRole('button',{name:'Дальше'}).click();await p.keyboard.press('Escape');
  await dialog.waitFor({state:'detached'});
  assert.equal(await story.getAttribute('data-seen'),'false');
  await story.click();await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await dialog.getByRole('button',{name:'Готово'}).click();
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('.section-story-ring')).width==='32px');
  await p.reload();await story.waitFor();
  assert.equal(await story.getAttribute('data-seen'),'true');
  await p.evaluate(()=>{state.stats.s02={...blankStat(),mastered:true,level:3,tries:4,right:4};save();go('progress')});
  assert.match(await p.locator('.progress-score').textContent(),/1\s*из 309 навыков/);
  assert.match(await p.locator('.progress-library-count').textContent(),/438/);
  for(const name of ['academy','examHub','masterHub','games','route','personal','settings','guide','workshop','geometryHelper','lab','visuals','steps','mind','rules']){
   await p.evaluate(name=>go(name),name);
   await p.locator('[data-section-story="'+name+'"]').waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),name);
  }
  await p.evaluate(async()=>{await educationPrepare([7,8,9,10,11],()=>{});currentTrack='school8b';openLesson('s02','theory')});
  await p.getByRole('button',{name:'Отметить прочитанным'}).click();
  await p.getByRole('button',{name:'Прочитано ✓'}).waitFor();
  await p.evaluate(()=>go('progress'));
  assert.match(await p.locator('.progress-library-count').textContent(),/Прочитано: 1/);
  await p.evaluate(()=>{currentTrack='school8b';openLesson('s02','theory')});
  const zoom=p.locator('.visual-focus-dialog[open]');
  await p.getByRole('button',{name:'Развернуть график'}).first().click();
  await zoom.getByRole('button',{name:'Увеличить изображение'}).click();
  const plot=zoom.locator('[data-fg-plot]');
  await plot.focus();await plot.press('ArrowRight');
  await zoom.locator('.fg-selection[aria-live]').getByText(/\(/).waitFor();
  await zoom.getByRole('button',{name:'Закрыть'}).click();
  await zoom.waitFor({state:'detached'});
  assert.match(await p.locator('.fg-selection[aria-live]').first().textContent(),/\(/);
  await p.evaluate(()=>go('lab'));
  await p.getByRole('button',{name:'Развернуть график'}).first().click();
  await zoom.locator('[data-fg-plot]').press('ArrowRight');
  assert.match(await zoom.locator('#graphPoint').textContent(),/x = /);
  await p.keyboard.press('Escape');await zoom.waitFor({state:'detached'});
  assert.match(await p.locator('#graphPoint').textContent(),/x = /);
  await p.evaluate(()=>{currentTrack='school10a';openLesson('x025','theory')});
  await p.getByText('Проверка условий и решения',{exact:true}).first().waitFor();
  assert.equal(await p.locator('.zv-math-fallback').count(),0);
  await p.evaluate(()=>{go('geometryHelper')});
  await p.getByRole('button',{name:'Вставить пример'}).click();
  await p.getByRole('button',{name:'Развернуть чертёж'}).first().click();
  await zoom.locator('canvas').waitFor();
  await p.keyboard.press('Escape');await zoom.waitFor({state:'detached'});
  await p.evaluate(()=>go('settings'));
  await p.getByRole('button',{name:'Голосовые пакеты'}).click();
  await p.locator('#svDiskStatus').getByText(/пакет/).waitFor();
  await p.getByRole('button',{name:'Скачать Aurora'}).waitFor();
  assert.deepEqual(errors,[]);
  console.log(type.name(),width,'stories, progress, graph, geometry, reviewed lesson and voice controls passed');
  await p.close();
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
