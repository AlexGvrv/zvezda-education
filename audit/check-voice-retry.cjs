const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
 const p=await b.newPage();
 await p.addInitScript(()=>{
  localStorage.setItem('zvezda-consent:'+location.pathname,JSON.stringify({version:'2026-12-06.3',accepted:true,voice:false,auto:false}));
  let prep=0;
  window.auroraEvents=[];
  const base=window.Worker;
  window.Worker=class {
   constructor(url,options){
    if(!String(url).endsWith('aurora-worker.js'))return new base(url,options);
    window.auroraEvents.push('new');
   }
   terminate(){window.auroraEvents.push('terminate');}
   postMessage({type}){
    window.auroraEvents.push(type);
    const reject=type==='prepare'&&++prep<=2;
    const data=reject?{type:'error',error:'RangeError: out of memory'}:
     {type:'result',samples:type==='synthesize'?new Float32Array(2400):undefined};
    queueMicrotask(()=>this.onmessage({data}));
   }
  };
 });
 await p.goto(process.env.ZV_TEST_URL||'http://127.0.0.1:3239/');
 await p.locator('#zvBoot [data-grade="11"]').click();
 await p.waitForFunction(()=>document.querySelector('#zvBoot').hidden);
 await p.evaluate(()=>go('settings'));
 await p.getByRole('button',{name:'Голосовые пакеты'}).click();
 const preview=p.locator('#svPreview');
 await preview.click();
 await p.waitForFunction(()=>auroraEvents.filter(x=>x==='prepare').length===2 && document.getElementById('svAuroraRetry')?.hidden===false);
 assert.match(await p.locator('#svVoiceInfo').textContent(),/оперативной памяти/);
 await p.locator('#svAuroraRetry').click();
 await p.waitForFunction(()=>auroraEvents.includes('synthesize'));
 const events=await p.evaluate(()=>auroraEvents);
 assert.deepEqual(events.slice(0,8),['new','prepare','terminate','new','prepare','terminate','new','prepare']);
 assert.ok(!events.includes('download'));
 console.log('Memory failure terminates workers, retries once, and recovers via Preview without starting package download.');
 } finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
