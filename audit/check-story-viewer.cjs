const assert = require('node:assert/strict');
const {chromium,webkit} = require('playwright');
const type = process.argv[2] === 'webkit' ? webkit : chromium;
const url = process.env.ZV_TEST_URL || 'http://127.0.0.1:3239/';
const pages = ['home','academy','examHub','masterHub','progress','guide','games','route','personal','lab','workshop',
 'geometryHelper','geometry24','geometry25','visuals','steps','mind','rules','settings','gradeProfile','track','reference','catalog','practice'];

(async()=>{
 const browser = await type.launch(type===chromium?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--ignore-certificate-errors']}:{});
 try {
  const context = await browser.newContext({hasTouch:true,isMobile:true});
  const p = await context.newPage();
  await p.addInitScript(()=>{
   localStorage.setItem('zvezda-consent:'+location.pathname,JSON.stringify({version:'2026-12-06.3',accepted:true,voice:false,auto:false}));
   Object.defineProperty(navigator,'connection',{value:{saveData:true}});
  });
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  await p.goto(url);
  await p.locator('#zvBoot [data-grade="11"]').click();
  await p.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('#zvBoot')?.hidden);
  const modal = p.locator('.section-story-dialog[open]');
  const open = async key => {
   await p.evaluate(page=>{ if(page==='track')currentTrack='oge'; go(page); },key)
    .catch(error=>{throw new Error('Не удалось открыть '+key,{cause:error});});
   await p.locator('[data-section-story="'+key+'"]').click();
   await modal.waitFor();
  };
  const close = async() => {
   await p.keyboard.press('Escape');
   await modal.waitFor({state:'detached'});
  };
  const allArt = new Set();
  for(const [width,height] of [[320,568],[667,375],[768,1024],[1280,800]]) {
   await p.setViewportSize({width,height});
   for(const theme of ['light','dark']) {
    await p.evaluate(theme=>{state.theme=theme;state.themeMode=theme;},theme);
    for(const key of width===768&&theme==='light'?pages:pages.slice(0,6)){
     await open(key);
     const slides = await modal.locator('article').count();
     assert.equal(slides,key==='games'||pages.indexOf(key)<6?3:2,key);
     assert.equal(await modal.locator('[data-story-back]').isVisible(),false);
     const metrics=()=>modal.evaluate(d=>{
      const r=d.getBoundingClientRect(),button=d.querySelector('[data-story-next]').getBoundingClientRect();
      const focus=d.querySelector('.section-story-close');
      const main=d.querySelector('.section-story-scroll');
      const panel=d.querySelector('article[aria-hidden=false]');
      const level=d.querySelector('[role=progressbar]').getAttribute('aria-valuenow');
      const ctx=document.createElement('canvas').getContext('2d');
      function channels(color){
       ctx.fillStyle=color;ctx.fillRect(0,0,1,1);
       return [...ctx.getImageData(0,0,1,1).data].slice(0,3).map(n=>{const v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
      }
      const btn=d.querySelector('[data-story-next]');
      const s=getComputedStyle(btn), weights=[.2126,.7152,.0722];
      const colors=[s.color,s.backgroundColor].map(c=>channels(c).reduce((a,v,i)=>a+v*weights[i],0));
      return {fits:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&button.bottom<=r.bottom&&focus.offsetWidth>=44&&focus.offsetHeight>=44,
       scroll:main.scrollWidth<=main.clientWidth+1&&d.scrollWidth<=d.clientWidth+1,level,
       ratio:(Math.max(...colors)+.05)/(Math.min(...colors)+.05),height:r.height,art:panel.querySelector('svg').innerHTML};
     });
     for(let i=0;i<slides;i++){
      if(i)await p.keyboard.press('ArrowRight');
      const m=await metrics();
      assert.equal(m.level,String(i+1),key);
      assert.ok(m.fits&&m.scroll&&m.ratio>=4.5,JSON.stringify({width,theme,key,...m,art:undefined}));
      if(width===768&&theme==='light')allArt.add(m.art);
     }
     await close();
     assert.equal(await p.evaluate(()=>document.activeElement.dataset.sectionStory),key);
    }
   }
  }
  assert.equal(allArt.size,55);
  await p.setViewportSize({width:390,height:780});
  await p.emulateMedia({reducedMotion:'reduce'});
  await open('home');
  const scroll=modal.locator('.section-story-scroll');
  await scroll.dispatchEvent('pointerdown',{pointerType:'touch',isPrimary:true,pointerId:7,clientX:220,clientY:150});
  await scroll.dispatchEvent('pointerup',{pointerType:'touch',isPrimary:true,pointerId:7,clientX:105,clientY:152});
  assert.equal(await modal.locator('[role=progressbar]').getAttribute('aria-valuenow'),'2');
  await p.keyboard.press('ArrowRight');
  await modal.getByRole('button',{name:'Готово'}).click();
  await modal.waitFor({state:'detached'});
  assert.equal(await p.locator('[data-section-story=home]').getAttribute('data-seen'),'true');
  // WebKit on Linux aborts the document reload when Playwright disables networking.
  if(type===chromium)await context.setOffline(true);
  await p.reload();
  await p.locator('[data-section-story=home][data-seen=true]').click();
  await modal.getByRole('heading',{name:'Начни с одного шага'}).waitFor();
  assert.equal(await modal.evaluate(d=>getComputedStyle(d).animationName),'none');
  await p.mouse.click(4,4);
  await modal.waitFor({state:'detached'});
  assert.deepEqual(errors,[]);
  console.log(type.name(),pages.length+' sections',allArt.size+' SVGs','themes, layout, navigation and reading state passed',type===chromium?'including offline reload':'');
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
