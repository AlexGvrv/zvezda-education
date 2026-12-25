/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.125 */
(()=>{'use strict';
const $=id=>document.getElementById(id),KEY='zvezda.pereprava.records.v1',STEPS=5;
const modes={easy:{seconds:20,min:13,motion:.75},normal:{seconds:15,min:9,motion:1},hard:{seconds:12,min:7,motion:1.35}};
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rand(0,a.length-1)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let mode='normal',state='menu',savedState='playing',score=0,level=1,lives=3,completed=0,stepIndex=0,streak=0,seconds=15,maxSeconds=15,elapsed=0,phase=0,jumpTime=0,jumpFrom={x:50,y:92.85},jumpTo=null,selected=null,hero={x:50,y:92.85},seq=[],rule='',options=[],laneEls=[],raftEls=[],hintUsed=false,hintOpen=false,last=0,toastTimer=0,records={easy:0,normal:0,hard:0},badChoice=null;
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k of Object.keys(records))records[k]=Math.max(0,Math.floor(Number(saved[k])||0))}catch(e){}
function genSequence(k){let a=[],hint='',family=k==='easy'?pick(['add','sub']):k==='normal'?pick(['add','sub','alt','inc','double']):pick(['inc','fib','square','altMixed','multiplyAdd']);
if(family==='add'||family==='sub'){const d=rand(1,k==='easy'?5:10)*(family==='sub'?-1:1),first=d<0?rand(1,15)-8*d:rand(0,12);a=Array.from({length:9},(_,i)=>first+i*d);hint=(d>0?'Прибавляй ':'Вычитай ')+Math.abs(d)}
else if(family==='alt'){const p=rand(2,5),q=p+rand(1,4);a=[rand(0,9)];for(let i=1;i<9;i++)a.push(a[i-1]+(i%2?p:q));hint='Чередуй +'+p+' и +'+q}
else if(family==='inc'){const first=rand(1,10),d=rand(1,4),growth=rand(1,k==='hard'?3:2);a=[first];for(let i=1;i<9;i++)a.push(a[i-1]+d+(i-1)*growth);hint='Шаг растёт на '+growth+' каждый раз'}
else if(family==='double'){a=[rand(1,2)];for(let i=1;i<9;i++)a.push(a[i-1]*2);hint='Умножай каждое число на 2'}
else if(family==='fib'){a=[rand(1,4),rand(2,6)];for(let i=2;i<9;i++)a.push(a[i-1]+a[i-2]);hint='Сложи два предыдущих числа'}
else if(family==='square'){const n=rand(1,7);a=Array.from({length:9},(_,i)=>(n+i)**2);hint='Квадраты последовательных чисел'}
else if(family==='altMixed'){const p=rand(6,12),q=rand(1,5);a=[rand(6,20)];for(let i=1;i<9;i++)a.push(a[i-1]+(i%2?p:-q));hint='Чередуй +'+p+' и −'+q}
else{const d=rand(1,5);a=[rand(1,4)];for(let i=1;i<9;i++)a.push(i%2?a[i-1]*2:a[i-1]+d);hint='Чередуй ×2 и +'+d}
return {values:a,hint,family}}
function makeOptions(answer){const spread=Math.max(3,Math.min(14,Math.round(answer*.13))),out=new Set([answer]);while(out.size<3)out.add(Math.max(0,answer+rand(-spread,spread)));const a=[...out];for(let i=a.length-1;i>0;i--){const j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
function build(){for(let r=0;r<STEPS;r++){const lane=document.createElement('div');lane.className='lane';lane.style.gridRow=6-r;lane.setAttribute('aria-label','Платформы '+(r+1));$('river').appendChild(lane);laneEls[r]=lane;raftEls[r]=[];for(let c=0;c<3;c++){const b=document.createElement('button');b.className='raft';b.addEventListener('click',()=>choose(r,c));lane.appendChild(b);raftEls[r][c]=b}}for(let i=0;i<5;i++){const e=document.createElement('div');e.className='term';$('sequence').appendChild(e)}}
function updateRecords(){document.querySelectorAll('[data-record]').forEach(e=>{e.querySelector('b').textContent=records[e.dataset.record].toLocaleString('ru-RU');e.classList.toggle('chosen',e.dataset.record===mode)})}
function save(){const best=score>records[mode];if(best){records[mode]=score;try{localStorage.setItem(KEY,JSON.stringify(records))}catch(e){}updateRecords()}return best}
function select(k){if(state!=='menu')return;mode=k;document.querySelectorAll('[data-level]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.level===k)));updateRecords();newCross();render()}
function resetClock(){maxSeconds=Math.max(modes[mode].min,modes[mode].seconds-(level-1)*.65);seconds=maxSeconds}
function newCross(){let p=genSequence(mode);seq=p.values;rule=p.hint;options=Array.from({length:STEPS},(_,r)=>makeOptions(seq[r+4]));stepIndex=0;selected=null;badChoice=null;hero={x:50,y:92.85};jumpTo=null;hintUsed=false;hintOpen=false;resetClock()}
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1250)}
function render(){const active=state==='playing';$('score').textContent=score.toLocaleString('ru-RU');$('level').textContent=level;$('lives').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);$('step').textContent=Math.min(stepIndex+1,5)+'/5';
const latest=seq.slice(Math.min(stepIndex,4),Math.min(stepIndex,4)+5);Array.from($('sequence').children).forEach((el,i)=>el.textContent=i===4&&stepIndex<STEPS?'?':latest[i]);$('hint').disabled=!active||hintUsed;$('hintText').hidden=!hintOpen;$('hintText').textContent=rule;
for(let r=0;r<STEPS;r++){laneEls[r].className='lane'+(r===stepIndex&&stepIndex<STEPS?' active':r<stepIndex?' past':'');for(let c=0;c<3;c++){const b=raftEls[r][c],n=options[r][c];b.textContent=n;b.className='raft'+(r<stepIndex&&n===seq[4+r]?' solved':'')+(badChoice&&badChoice.r===r&&badChoice.c===c?' wrong':'');b.disabled=!active||r!==stepIndex;b.setAttribute('aria-label','Платформа '+(c+1)+': '+n)}}
$('pause').disabled=!['playing','jumping','arrival','error','paused'].includes(state);$('pause').textContent=state==='paused'?'▶ Продолжить':'Ⅱ Пауза';for(const id of ['left','middle','right'])$(id).disabled=!active;
$('overlay').hidden=!['menu','paused','over'].includes(state);$('menuDialog').hidden=state!=='menu';$('pauseDialog').hidden=state!=='paused'&&state!=='over';drawTimer();draw()}
function drawTimer(){$('time').textContent=Math.ceil(Math.max(0,seconds))+' с';$('progress').style.width=clamp(seconds/maxSeconds,0,1)*100+'%';$('progress').classList.toggle('low',seconds<maxSeconds*.25)}
function shift(r,c){const amp=3.0+Math.min(1.0,level*.18),pace=modes[mode].motion*(1+Math.min(.7,(level-1)*.05));return amp*Math.sin(phase*pace*(r%2?-.9:.9)+r*1.1+c*.8)}
function location(r,c){return {x:(c+.5)*100/3+shift(r,c),y:(5.5-r)*100/7-2.5}}
function draw(){const width=$('stage').clientWidth||360;for(let r=0;r<STEPS;r++)for(let c=0;c<3;c++)raftEls[r][c].style.setProperty('--shift',(shift(r,c)*width/100)+'px');
if(state==='jumping'&&jumpTo){const p=clamp(jumpTime/.38,0,1),dest=location(jumpTo.r,jumpTo.c);hero={x:jumpFrom.x+(dest.x-jumpFrom.x)*p,y:jumpFrom.y+(dest.y-jumpFrom.y)*p-Math.sin(p*Math.PI)*5}}
else if(state==='arrival'){const p=clamp(jumpTime/.65,0,1);hero={x:jumpFrom.x+(50-jumpFrom.x)*p,y:jumpFrom.y+(7.1-jumpFrom.y)*p-Math.sin(p*Math.PI)*4}}
else if(selected)hero=location(selected.r,selected.c);$('hero').style.left=hero.x+'%';$('hero').style.top=hero.y+'%'}
function start(){score=completed=streak=0;level=1;lives=3;phase=0;state='playing';newCross();last=performance.now();render()}
function finish(){state='over';const best=save();$('modalTitle').textContent=best?'Новый рекорд!':'Игра окончена';$('modalText').textContent=score.toLocaleString('ru-RU')+' очков · '+completed+' переправ';$('resume').textContent='Ещё раз';render()}
function menu(){save();state='menu';score=completed=streak=0;level=1;lives=3;newCross();render()}
function pause(){if(state==='paused'){state=savedState;last=performance.now();render()}else if(['playing','jumping','arrival','error'].includes(state)){savedState=state;state='paused';$('modalTitle').textContent='Пауза';$('modalText').textContent='Течение подождёт тебя.';$('resume').textContent='Продолжить';render()}}
function fail(r,c,time=false){lives--;streak=0;badChoice=time?null:{r,c};if(lives<=0){lives=0;finish();return}state='error';jumpTime=0;toast(time?'Время вышло · −1 жизнь':'Не подходит · −1 жизнь');render()}
function choose(r,c){if(state!=='playing'||r!==stepIndex||c<0||c>2)return;if(options[r][c]!==seq[4+r]){fail(r,c);return}const gain=40+Math.floor(seconds)*2;score+=gain;streak++;if(streak%5===0&&lives<3){lives++;toast('Серия 5 · +1 жизнь')}else toast('Верно! +'+gain);jumpFrom={...hero};jumpTo={r,c};jumpTime=0;state='jumping';render()}
function hint(){if(state!=='playing'||hintUsed)return;hintUsed=true;hintOpen=true;score=Math.max(0,score-15);render()}
function advance(dt){if(!['playing','jumping','arrival','error'].includes(state))return;phase+=dt;elapsed+=dt;if(state==='playing'){seconds-=dt;if(seconds<=0){seconds=0;fail(stepIndex,0,true)}drawTimer()}
else if(state==='jumping'){jumpTime+=dt;if(jumpTime>=.38){selected=jumpTo;hero=location(selected.r,selected.c);jumpTo=null;stepIndex++;if(stepIndex===STEPS){jumpFrom={...hero};jumpTime=0;state='arrival';score+=100;completed++;toast('Берег достигнут! +100')}else{state='playing';resetClock()}render()}}
else if(state==='arrival'){jumpTime+=dt;if(jumpTime>=.65){level++;state='playing';newCross();render();toast('Переправа '+level)}}
else if(state==='error'){jumpTime+=dt;if(jumpTime>=.65){badChoice=null;state='playing';resetClock();render()}}draw()}
function tick(t){const dt=Math.min(.05,Math.max(0,(t-last)/1000||0));last=t;advance(dt);requestAnimationFrame(tick)}
document.querySelectorAll('[data-level]').forEach(e=>e.onclick=()=>select(e.dataset.level));$('start').onclick=start;$('pause').onclick=pause;$('resume').onclick=()=>state==='over'?start():pause();$('quit').onclick=menu;$('hint').onclick=hint;
for(const [id,c] of [['left',0],['middle',1],['right',2]])$(id).onclick=()=>choose(stepIndex,c);
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.target instanceof HTMLButtonElement&&(k===' '||k==='enter'))return;if(['1','2','3','arrowleft','arrowup','arrowright','a','w','d','escape','p','h'].includes(k)){e.preventDefault();if(e.repeat)return;if(['1','arrowleft','a'].includes(k))choose(stepIndex,0);else if(['2','arrowup','w'].includes(k))choose(stepIndex,1);else if(['3','arrowright','d'].includes(k))choose(stepIndex,2);else if(k==='h')hint();else pause()}});
function suspend(){if(['playing','jumping','arrival','error'].includes(state))pause()}window.addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
build();select(mode);last=performance.now();requestAnimationFrame(tick);
// Commit the current record before the portal removes this browsing context.
document.querySelectorAll('#start, #resume, #action').forEach(button=>{
 button.addEventListener('click',()=>{if(state==='playing'||state==='ready')$('stage').focus({preventScroll:true})});
});
window.addEventListener('zvezda-arcade-exit', save);
window.addEventListener('pagehide', save);
})();
