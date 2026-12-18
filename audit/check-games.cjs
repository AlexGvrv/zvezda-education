const {boot} = require('./scan-typography.cjs');
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const type=process.argv[2]==='webkit'?webkit:chromium;
 const browser=await type.launch(type===chromium?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});
 try{
  const {p}=await boot(browser,390,'light');
  for(const [w,h] of [[320,568],[568,320],[667,375],[740,360],[390,844],[768,1024],[1180,820]]){
   await p.setViewportSize({width:w,height:h});
   for(const game of ['numberSnake','numberBubbles']){
    await p.evaluate(game=>{go('home');go(game)},game);
    const frame=p.frameLocator('iframe.arcade-frame');
    const start=frame.locator('#start'),pause=frame.locator('#pause'),overlay=frame.locator('#overlay');
    await start.waitFor();
    await start.click({timeout:15000});await overlay.waitFor({state:'hidden',timeout:10000});
    await pause.click({timeout:15000});await start.waitFor({timeout:10000});
    await start.click({timeout:15000});await overlay.waitFor({state:'hidden',timeout:10000});
    await frame.locator('#restart').click({timeout:15000});
    const result=await frame.locator('body').evaluate(b=>{
     const dim=b.querySelector('canvas').getBoundingClientRect();
     const bad=[...b.querySelectorAll('dt,dd,select,button')].filter(e=>e.getClientRects().length&&e.scrollWidth>e.clientWidth+2).map(e=>e.textContent.slice(0,12));
     const outside=[...b.querySelectorAll('button,dt,dd,select')].filter(e=>e.getClientRects().length).filter(e=>{let r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1}).map(e=>e.textContent.slice(0,10));
     return [Math.floor(dim.width),Math.floor(dim.height),bad,outside];
    });
    console.log(w,h,game,JSON.stringify(result));assert.deepEqual(result.slice(2),[[],[]]);
   }
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
