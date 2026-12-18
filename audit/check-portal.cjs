// Dedicated browser context with synthetic school progress only.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {boot,url}=require('./scan-typography.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
 const context=await browser.newContext();const {p}=await boot(context,390,'light');
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 const data=await p.evaluate(()=>{
  let inspected=0, failed=[],examItems=0,trials=[],written=0;
  let tested={};
  function inspect(q,id,source) {
    inspected++; tested[source]=(tested[source]||0)+1;
    if(!q||!q.text||!check(q,q.answer)||check(q,''))failed.push({id,q,source});
  }
  for(const [name,bank] of [['practice',DIFFICULTY_070],['rc',RC_BANK]]){
    for(const [id,items] of Object.entries(bank))for(const q of items.flat(Infinity))inspect(q,id,name);
  }
  for(let id of RULES.map(rule=>rule.id))for(let i=1;i<=5;i++)inspect(make(id,i),id,'legacy');
  for(let t of EXAM_IDS){
    state.exam=null;ecStartPrepared(t,'timed');
    const e=state.exam;let c=cleanState(JSON.parse(JSON.stringify(state)));
    trials.push([t,e.items.length,c.exam?.items.length,mentorLocked()]);
    for(let i=0;i<e.items.length;i++){
     examItems++;
     const q=ecQuestion(e,i);
     if(ecIsWritten(e,i)){written++;if(!q.criteria?.length)failed.push({t,i,q});}
     else inspect(q,e.items[i].id,'exam');
    }
  }
  state.exam=null;go('settings');
  return {inspected,tested,rules:RULES.length,bank:Object.keys(DIFFICULTY_070).length,failed:failed.length,errors:failed.slice(0,4),examItems,written,trials};
 });
 console.log(JSON.stringify(data).slice(0,1800));
 for(const [track,total,restored,locked] of data.trials){
  assert.equal(restored,total,track);
  assert.equal(locked,true,track);
 }
 const download=p.waitForEvent('download');await p.locator('[data-action=export]').first().click();
 const saved=fs.readFileSync(await (await download).path());
 const parsed=JSON.parse(saved);
 assert.equal(parsed.stats.s02.tries,9);
 let notifications=[];
 p.on('dialog',async d=>{notifications.push(d.type());await d.accept()});
 await p.evaluate(()=>{record('s02',false);go('settings')});
 assert.equal(await p.evaluate(()=>stat('s02').tries),10);
 const load=async buffer=>{
  const handled=p.waitForEvent('dialog');
  await p.locator('#importFile').setInputFiles({name:'save.json',mimeType:'application/json',buffer});
  await handled;
 };
 await load(Buffer.from('{'));
 assert.equal(await p.evaluate(()=>stat('s02').tries),10);
 await load(saved);
 await p.waitForFunction(()=>stat('s02').tries===9);
 assert.deepEqual(notifications,['alert','confirm']);
 await p.reload();await p.waitForFunction(()=>document.querySelector('#zvBoot')?.hidden);
 assert.equal(await p.evaluate(()=>stat('s02').tries),9);
 const other=await p.context().newPage();
 await other.goto(url);await other.waitForFunction(()=>document.querySelector('#zvBoot')?.hidden);
 await p.evaluate(()=>{record('s02',true);});
 await other.waitForFunction(()=>!!stBlocked);
 assert.equal(await other.evaluate(()=>save()),false);
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(STORAGE)).stats.s02.tries),10);
 await other.close();
 console.log('export, malformed and valid import, reload, stale tab and storage OK',errors);
 assert.deepEqual(errors,[]);
 assert.equal(data.failed,0);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
