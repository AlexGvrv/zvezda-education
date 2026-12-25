/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.119 */
(()=>{'use strict';
const $=id=>document.getElementById(id), canvas=$('road'), ctx=canvas.getContext('2d'), W=360, ACCEL_INTERVAL=8, lanes=[82,180,278], colors=['#f1a361','#73aee9','#e36d84','#c7b5f9','#e4d479','#c1ccd4','#60c8a9'];
let H=540,PY=448, viewScale=1, viewX=0;
const config={easy:{label:'Лёгкая',gap:[2.15,2.85],pair:0},normal:{label:'Средняя',gap:[1.55,2.05],pair:.36},hard:{label:'Сложная',gap:[1.08,1.45],pair:.76}};
const key='zvezda.gonochki.records.v1';let records={easy:0,normal:0,hard:0}, selected='normal';try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const k of Object.keys(records))records[k]=Math.max(0,Number(saved[k])||0)}catch(e){}
const rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let state='menu', elapsed=0, step=0, velocity=80, points=0, passed=0, lives=3, lane=1, px=180, cars=[], spawn=0, offset=0, invincible=0, flash=0, frame=0, toastUntil=0, last=0, pointer=null;
function refreshRecords(){document.querySelectorAll('[data-record]').forEach(el=>{el.querySelector('b').textContent=records[el.dataset.record].toLocaleString('ru-RU');el.classList.toggle('active',el.dataset.record===selected)})}
function select(level){if(state!=='menu'&&state!=='over')return;selected=level;document.querySelectorAll('.diff').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.level===level)));refreshRecords()}
document.querySelectorAll('.diff').forEach(el=>el.addEventListener('click',()=>select(el.dataset.level)));
function resize(){const r=canvas.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2.5);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));const oldPY=PY;viewScale=Math.min(canvas.width/W,canvas.height/480);H=canvas.height/viewScale;PY=H-92;viewX=(canvas.width-W*viewScale)/2;if(state==='playing'||state==='paused')for(const c of cars)c.y+=PY-oldPY;draw()}
new ResizeObserver(resize).observe(canvas);
function show(title,description,button,menu=false){$('panel').hidden=state==='paused';$('modalTitle').textContent=title;$('modalText').textContent=description;$('action').textContent=button;$('menu').hidden=!menu;$('overlay').hidden=false}
function ui(){let playing=state==='playing';document.body.classList.toggle('running',playing||state==='paused');$('pause').disabled=state==='menu'||state==='over';$('pause').textContent=state==='paused'?'▶ Продолжить':'Ⅱ  Пауза';$('left').disabled=!playing;$('right').disabled=!playing;document.querySelectorAll('.diff').forEach(el=>el.disabled=playing||state==='paused');$('score').textContent=Math.floor(points).toLocaleString('ru-RU');$('speed').innerHTML=velocity+' <small>км/ч</small>';$('passes').textContent=passed;$('lives').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);$('lives').setAttribute('aria-label',lives+' из 3 жизней');$('timer').textContent=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(Math.floor(elapsed%60)).padStart(2,'0');$('next').textContent=velocity>=260?'Макс. скорость':'Разгон через '+Math.ceil(ACCEL_INTERVAL-elapsed%ACCEL_INTERVAL)+' с';$('progress').style.width=(velocity>=260?100:elapsed%ACCEL_INTERVAL/ACCEL_INTERVAL*100)+'%'}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');toastUntil=elapsed+1.6}
function reset(){elapsed=step=points=passed=offset=invincible=flash=0;velocity=80;lives=3;lane=1;px=180;cars=[];spawn=.9;toastUntil=0;$('toast').classList.remove('show');last=performance.now()}
function start(){reset();state='playing';$('overlay').hidden=true;ui();draw()}
function record(){const n=Math.floor(points);if(n>records[selected]){records[selected]=n;try{localStorage.setItem(key,JSON.stringify(records))}catch(e){}refreshRecords();return true}return false}
function end(){state='over';const best=record();show(best?'Новый рекорд!':'Заезд завершён',Math.floor(points).toLocaleString('ru-RU')+' очков · '+passed+' обгонов','Ещё раз',true);ui()}
function toMenu(){if(state==='paused')record();state='menu';reset();show('Готов к заезду?','Объезжай машины, набирай очки и побей свой рекорд.','Играть');ui();draw()}
function togglePause(){if(state==='playing'){state='paused';show('Пауза','Твой заезд ждёт тебя.','Продолжить',true);ui()}else if(state==='paused'){state='playing';last=performance.now();$('overlay').hidden=true;ui()}}
$('action').onclick=()=>state==='paused'?togglePause():start();$('menu').onclick=toMenu;$('pause').onclick=togglePause;
function move(dir){if(state==='playing')lane=clamp(lane+dir,0,2)}
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
window.addEventListener('keydown',e=>{if(e.target instanceof HTMLButtonElement&&(e.key===' '||e.key==='Enter'))return;let k=e.key.toLowerCase();if(['arrowleft','arrowright','a','d',' ','escape'].includes(k)){e.preventDefault();if(k==='arrowleft'||k==='a')move(-1);else if(k==='arrowright'||k==='d')move(1);else if(!e.repeat)togglePause()}});
canvas.addEventListener('pointerdown',e=>{if(state!=='playing')return;pointer={x:e.clientX,id:e.pointerId};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;let dx=e.clientX-pointer.x;let r=canvas.getBoundingClientRect(), fit=r.width*viewScale/canvas.width, left=(r.width-W*fit)/2;let x=(e.clientX-r.left-left)/fit;if(Math.abs(dx)>20)move(Math.sign(dx));else lane=clamp(Math.round((x-lanes[0])/98),0,2);pointer=null});
canvas.addEventListener('pointercancel',()=>pointer=null);document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')togglePause()});window.addEventListener('blur',()=>{if(state==='playing')togglePause()});
function wave(){const c=config[selected], open=Math.floor(rand(0,3)), available=[0,1,2].filter(l=>l!==open);let len=Math.random()<c.pair?2:1, chosen=len===2?available:[pick([0,1,2])];for(const l of chosen){const truck=Math.random()<.19;cars.push({lane:l,x:lanes[l],y:-70,h:truck?100:70,w:truck?53:46,c:pick(colors),truck,hit:false,credited:false})}spawn=rand(...c.gap)}
function update(dt){elapsed+=dt;const s=Math.floor(elapsed/ACCEL_INTERVAL);if(s!==step){step=s;const previous=velocity;velocity=Math.min(260,80+s*15);if(velocity!==previous)toast('Скорость +'+(velocity-previous)+' км/ч')}
const flow=126+(velocity-80)*.8;offset=(offset+flow*dt)%1200;points+=dt*velocity/12;px+=(lanes[lane]-px)*Math.min(1,dt*14);invincible=Math.max(0,invincible-dt);flash=Math.max(0,flash-dt);spawn-=dt;if(spawn<=0)wave();
for(const car of cars){car.y+=dt*flow;const collision=Math.abs(car.x-px)<(car.w+46)*.40&&Math.abs(car.y-PY)<(car.h+78)*.40;if(collision&&!car.hit){car.hit=true;if(invincible<=0){lives--;invincible=1.6;flash=.28;toast(lives?'Столкновение · −1 жизнь':'');if(lives===0){end();break}}}if(!car.credited&&car.y-car.h/2>PY+39){car.credited=true;if(!car.hit){passed++;points+=50}}}
cars=cars.filter(c=>c.y-c.h/2<H+15);if(elapsed>=toastUntil)$('toast').classList.remove('show');if(state==='over')$('toast').classList.remove('show');ui()}
function rect(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function car(x,y,w,h,c,truck=false,player=false){ctx.save();ctx.translate(x,y);let a=-w/2,b=-h/2;
rect(a-5,b+8,w+10,h-4,9,'#0c14194d');for(const side of [-1,1])for(const yy of [b+12,b+h-26])rect(side<0?a-4:a+w-4,yy,8,17,3,'#151c22');
rect(a,b,w,h,truck?5:12,c);rect(a+3,b+3,w-6,h-6,truck?4:9,'#ffffff14');
if(truck){rect(a+4,b+4,w-8,20,4,'#20313b');rect(a+4,b+29,w-8,h-35,3,'#f1f3ea30');for(let i=40;i<h-8;i+=9)rect(a+7,b+i,w-14,1,0,'#00000012')}
else{rect(a+6,b+15,w-12,19,6,'#233a48');rect(a+8,b+18,w-16,3,1,'#91bacb70');rect(a+8,b+36,w-16,h-53,4,'#ffffff27');rect(a+6,b+h-19,w-12,9,3,'#263944');if(player){rect(-2,b+4,4,9,1,'#24362c');rect(-2,b+35,4,15,1,'#d7ff9a')}}
rect(a+5,b+3,10,5,2,'#fff6d2');rect(a+w-15,b+3,10,5,2,'#fff6d2');rect(a+5,b+h-7,9,4,2,'#ff6165');rect(a+w-14,b+h-7,9,4,2,'#ff6165');if(player){ctx.strokeStyle='#e2ffa7';ctx.lineWidth=1.7;ctx.beginPath();ctx.roundRect(a-.5,b-.5,w+1,h+1,12);ctx.stroke()}ctx.restore()}
function tree(x,y,s){ctx.fillStyle='#192e2a';ctx.beginPath();ctx.ellipse(x+3,y+5,s,s*.86,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#405d49';ctx.beginPath();ctx.ellipse(x,y,s,s*.86,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#56735a';ctx.beginPath();ctx.ellipse(x-3,y-3,s*.56,s*.48,0,0,Math.PI*2);ctx.fill()}
function draw(){if(!canvas.width||!canvas.height)return;let scale=viewScale, ox=viewX,oy=0;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#223c34';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.setTransform(scale,0,0,scale,ox,oy);ctx.save();ctx.beginPath();ctx.rect(-ox/scale,0,canvas.width/scale,H);ctx.clip();
ctx.fillStyle='#344d3d';ctx.fillRect(-ox/scale,0,canvas.width/scale,H);const side=ox/scale;const cycle=Math.ceil((H+160)/80)*80;for(let i=0;i<cycle/80;i++){let y=(i*80+offset)%cycle-80;tree(15,y,15);tree(345,y+35,12);for(let col=1;col*65<side+60;col++){tree(15-col*65,y+(col%3)*22,18+(col%3)*4);tree(345+col*65,y+35-(col%3)*17,18+(col%2)*5)}}
ctx.fillStyle='#84907a';ctx.fillRect(26,0,308,H);ctx.fillStyle='#202e36';ctx.fillRect(34,0,292,H);let grad=ctx.createLinearGradient(34,0,326,0);grad.addColorStop(0,'#303a40');grad.addColorStop(.5,'#39434a');grad.addColorStop(1,'#303a40');ctx.fillStyle=grad;ctx.fillRect(37,0,286,H);
for(let y=-30;y<H;y+=24){const yy=y+offset%24;ctx.fillStyle=((Math.floor(y/24)+Math.floor(offset/24))%2===0)?'#e0e5df':'#8caa86';ctx.fillRect(29,yy,6,12);ctx.fillRect(325,yy,6,12)}
ctx.strokeStyle='#d5dad57d';ctx.lineWidth=2;ctx.setLineDash([25,22]);ctx.lineDashOffset=-offset%47;for(const x of [131,229]){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}ctx.setLineDash([]);
if(state==='menu'){car(82,90,46,70,colors[0]);car(278,198,53,100,colors[1],true);car(180,35,46,70,colors[2]);car(82,305,46,70,colors[5])}else for(const c of cars)car(c.x,c.y,c.w,c.h,c.c,c.truck);
if(invincible===0||Math.floor(invincible*10)%2===0)car(px,PY,46,78,'#b6f35d',false,true);if(flash>0){ctx.fillStyle='rgba(255,108,90,'+flash*.6+')';ctx.fillRect(0,0,W,H)}ctx.restore()}
function tick(t){const dt=Math.min(.05,Math.max(0,(t-last)/1000||0));last=t;if(state==='playing')update(dt);draw();frame=requestAnimationFrame(tick)}
select(selected);ui();resize();last=performance.now();frame=requestAnimationFrame(tick);
// Commit the current record before the portal removes this browsing context.
document.querySelectorAll('#start, #resume, #action').forEach(button=>{
 button.addEventListener('click',()=>{if(state==='playing'||state==='ready')$('road').focus({preventScroll:true})});
});
window.addEventListener('zvezda-arcade-exit', record);
window.addEventListener('pagehide', record);
})();
