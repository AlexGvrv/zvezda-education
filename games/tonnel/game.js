/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.121 */
(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('field'),ctx=canvas.getContext('2d'),KEY='zvezda.tonnel.records.v1',W=360,H=520,PY=397,R=11,STEP=70;
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const modes={easy:{speed:103,width:200,min:136,turn:40,gate:102,interval:390},normal:{speed:119,width:176,min:108,turn:49,gate:86,interval:325},hard:{speed:135,width:155,min:88,turn:58,gate:70,interval:275}};
let mode='normal',state='menu',score=0,dist=0,elapsed=0,stage=0,travelPts=0,lives=3,combo=0,bestCombo=0,gatesPassed=0,gemsCaught=0,player=180,invincible=0,flash=0,nodes=[],gates=[],gems=[],particles=[],nextGate=300,nextGem=155,turnDir=1,recorded=false,scale=1,ox=0,oy=0,last=0,keys={left:false,right:false},holdDirection=0,holdTime=0,touch=null,target=null,toastTimer=0,hudTime=0,records={easy:0,normal:0,hard:0};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in records)records[k]=Math.max(0,Math.floor(Number(saved[k])||0))}catch(e){}
const cfg=()=>modes[mode],level=()=>Math.min(18,Math.floor(elapsed/8)),tempo=()=>Math.min(2.5,1+level()*.085),meters=()=>Math.floor(dist/10);
function updateRecords(){document.querySelectorAll('[data-record]').forEach(e=>{e.querySelector('b').textContent=records[e.dataset.record].toLocaleString('ru-RU');e.classList.toggle('chosen',e.dataset.record===mode)})}
function record(){if(score<=records[mode])return false;records[mode]=score;try{localStorage.setItem(KEY,JSON.stringify(records))}catch(e){}updateRecords();return true}
function hud(){$('score').textContent=score.toLocaleString('ru-RU');$('distance').textContent=meters().toLocaleString('ru-RU')+' м';$('speed').textContent=tempo().toFixed(1).replace('.',',')+'×';$('lives').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);$('combo').textContent='Серия: '+combo}
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1250)}
function clearInput(){keys.left=keys.right=false;holdDirection=0;holdTime=0;touch=null;target=null;document.querySelectorAll('.control').forEach(e=>e.classList.remove('held'))}
function fitDialog(){const overlay=$('overlay');if(overlay.hidden)return;const d=state==='menu'?$('menuDialog'):$('statusDialog');if(d.hidden||!d.offsetWidth||!d.offsetHeight)return;const f=Math.min(1,Math.max(1,overlay.clientWidth-16)/d.offsetWidth,Math.max(1,overlay.clientHeight-16)/d.offsetHeight);d.style.setProperty('--dialog-scale',String(f))}
function ui(){document.querySelector('.app').dataset.state=state;let playing=state==='playing';$('overlay').hidden=playing;$('menuDialog').hidden=state!=='menu';$('statusDialog').hidden=state!=='paused'&&state!=='over';$('pause').disabled=!playing&&state!=='paused';$('pause').textContent=state==='paused'?'▶ Продолжить':'Ⅱ Пауза';document.querySelectorAll('.control').forEach(e=>e.disabled=!playing);if(!playing)clearInput();hud();draw();fitDialog()}
function status(title,message,button){$('modalTitle').textContent=title;$('modalText').textContent=message;$('resume').textContent=button;ui()}
function corridor(s){if(s<=nodes[0].s)return {c:nodes[0].c,w:nodes[0].w};for(let i=1;i<nodes.length;i++){const b=nodes[i];if(s<=b.s){const a=nodes[i-1],t=(s-a.s)/(b.s-a.s);return {c:a.c+(b.c-a.c)*t,w:a.w+(b.w-a.w)*t}}}const b=nodes[nodes.length-1];return {c:b.c,w:b.w}}
function extend(until){const c=cfg();while(nodes[nodes.length-1].s<until+STEP){let prev=nodes[nodes.length-1],s=prev.s+STEP;const pressure=Math.min(1,s/10500);let desired=rand(c.min,c.width)-pressure*10,w=clamp(desired,Math.max(c.min,prev.w-24),Math.min(c.width,prev.w+24));if(s<110){nodes.push({s,c:180,w:c.width});continue}
const min=9+w/2,max=W-9-w/2;if(prev.c<=min+16)turnDir=1;else if(prev.c>=max-16)turnDir=-1;else if(Math.random()<.25)turnDir*=-1;const shift=rand(c.turn*.38,c.turn)*turnDir;let center=clamp(prev.c+shift,min,max);if(Math.abs(center-prev.c)>c.turn+12)center=prev.c+Math.sign(center-prev.c)*(c.turn+12);center=clamp(center,min,max);nodes.push({s,c:center,w})}
 // Gates are built wholly inside the corridor. Generous spacing leaves time to change lanes.
 while(nextGate<until){const s=nextGate,at=corridor(s);let gap=Math.min(at.w-18,Math.max(56,c.gate-rand(0,8)-Math.min(8,s/1500))),offset=rand(-(at.w-gap)/2+9,(at.w-gap)/2-9);gates.push({s,c:at.c+offset,gap,done:false});nextGate+=rand(c.interval*.88,c.interval*1.24)}
 while(nextGem<until){const s=nextGem,at=corridor(s);gems.push({s,x:at.c+rand(-at.w*.23,at.w*.23),done:false});nextGem+=rand(115,170)}
}
function reset(){score=dist=elapsed=stage=travelPts=combo=bestCombo=gatesPassed=gemsCaught=hudTime=0;lives=3;player=180;invincible=flash=0;recorded=false;target=null;nodes=[{s:-210,c:180,w:cfg().width}];gates=[];gems=[];particles=[];nextGate=300;nextGem=155;turnDir=Math.random()<.5?-1:1;extend(PY+100)}
function start(){reset();state='playing';last=performance.now();ui()}
function menu(){record();reset();state='menu';ui()}
function pause(){if(state==='playing'){state='paused';status('Пауза','Продолжим, когда будешь готов.','Продолжить')}else if(state==='paused'){state='playing';last=performance.now();ui()}}
function finish(){state='over';if(record())recorded=true;status(recorded?'Новый рекорд!':'Заезд завершён',score.toLocaleString('ru-RU')+' очков · '+meters()+' м · '+gatesPassed+' ворот · серия '+bestCombo,'Ещё раз')}
function burst(x,y,color,n=10){for(let i=0;i<n;i++){let a=rand(0,Math.PI*2),v=rand(30,90);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.3,.55),color})}}
function damage(reason){if(invincible>0)return false;lives--;combo=0;invincible=1.1;flash=.25;burst(player,PY,'#ffb394',14);toast(reason+' · −1 жизнь');if(!lives)finish();else hud();return true}
function move(x){player=clamp(x,R+3,W-R-3)}
// A tap is one small correction. Holding begins after a short dead zone and accelerates smoothly.
const TAP_STEP=5,HOLD_DELAY=.13,HOLD_RAMP=.22;
function pressDirection(dir){if(state!=='playing'||keys[dir])return;keys[dir]=true;target=null;const d=Number(keys.right)-Number(keys.left);holdDirection=d;holdTime=0;if(d)move(player+d*TAP_STEP)}
function releaseDirection(dir){keys[dir]=false;holdDirection=0;holdTime=0}
function advanceControls(dt){const d=Number(keys.right)-Number(keys.left);if(d){target=null;if(d!==holdDirection){holdDirection=d;holdTime=0}const prev=holdTime;holdTime+=dt;const active=Math.max(0,holdTime-HOLD_DELAY)-Math.max(0,prev-HOLD_DELAY);if(active>0){const t=clamp((holdTime-HOLD_DELAY)/HOLD_RAMP,0,1),speed=80+(390-80)*t;move(player+d*speed*active)}}else{holdDirection=0;holdTime=0;if(target!==null){const dx=target-player;move(player+Math.sign(dx)*Math.min(Math.abs(dx),830*dt))}}}
function step(dt){particles=particles.filter(p=>p.life>0);for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}flash=Math.max(0,flash-dt);if(state!=='playing')return;elapsed+=dt;invincible=Math.max(0,invincible-dt);const v=level();if(v!==stage){stage=v;toast('Ускорение!')}
const old=dist;dist+=cfg().speed*tempo()*dt;extend(dist+PY+90);
advanceControls(dt)
const c=corridor(dist),left=c.c-c.w/2+R+2,right=c.c+c.w/2-R-2;if(player<left||player>right){damage('Стена!');if(state!=='playing')return;player=clamp(player,left+2,right-2);if(target!==null)target=player}
for(const g of gates){if(g.done)continue;const near=g.s-dist;if(Math.abs(near)<=R+5&&Math.abs(player-g.c)>g.gap/2-R){if(damage('Ворота!'))g.failed=true;else g.failed=true;if(state!=='playing')return}
 if(old<g.s&&dist>=g.s){g.done=true;if(!g.failed&&Math.abs(player-g.c)<=g.gap/2-R){gatesPassed++;combo++;bestCombo=Math.max(bestCombo,combo);const gain=35+Math.min(10,combo-1)*5;score+=gain;burst(player,PY,'#ffda90',8);if(combo%3===0)toast('Серия '+combo+'! +'+gain)}else combo=0}}
for(const gem of gems){if(gem.done)continue;if(Math.hypot(gem.x-player,gem.s-dist)<R+9){gem.done=true;gemsCaught++;score+=20;burst(gem.x,PY,'#a5e9d8',7)}else if(gem.s<dist-R-12)gem.done=true}
const pts=Math.floor(dist/8);if(pts>travelPts){score+=pts-travelPts;travelPts=pts}
while(nodes.length>4&&nodes[1].s<dist-(H-PY)-80)nodes.shift();gates=gates.filter(g=>g.s>dist-(H-PY)-30);gems=gems.filter(g=>g.s>dist-(H-PY)-30);
hudTime+=dt;if(hudTime>.12){hudTime=0;hud()}}
function resize(){fitDialog();const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));scale=Math.min(canvas.width/W,canvas.height/H);ox=(canvas.width-W*scale)/2;oy=(canvas.height-H*scale)/2;draw()}
function round(x,y,w,h,r,c){if(w<=0||h<=0)return;ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function polygon(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function draw(){if(!canvas.width||!canvas.height||!nodes.length)return;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#142332';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.setTransform(scale,0,0,scale,ox,oy);ctx.save();ctx.beginPath();ctx.roundRect(0,0,W,H,15);ctx.clip();ctx.fillStyle='#24384b';ctx.fillRect(0,0,W,H);const left=[],right=[],startS=dist+PY;
for(let y=0;y<=H;y+=5){const c=corridor(startS-y);left.push([c.c-c.w/2,y]);right.push([c.c+c.w/2,y])}
polygon([...left,...right.slice().reverse()],'#14283a');polygon([[0,0],...left,[0,H]],'#344c62');polygon([[W,0],...right,[W,H]],'#344c62');
for(let y=(dist%34)-34;y<H;y+=34){const at=corridor(startS-y);const l=at.c-at.w/2,r=at.c+at.w/2;round(3,y,Math.max(0,l-7),3,1,'#7898b124');round(r+4,y,Math.max(0,W-r-7),3,1,'#7898b124');round(at.c-1,y,2,10,1,'#88bdcf25')}
function strokeLine(points,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
strokeLine(left,'#0e1a2a',7);strokeLine(right,'#0e1a2a',7);strokeLine(left,'#97c6d6',2.4);strokeLine(right,'#97c6d6',2.4);
for(const g of gates){const y=PY-(g.s-dist);if(y<-15||y>H+15)continue;const at=corridor(g.s),l=at.c-at.w/2,r=at.c+at.w/2,gl=g.c-g.gap/2,gr=g.c+g.gap/2,color=g.done?'#86b6a1':'#d6a86f';round(l,y-6,gl-l,12,3,color);round(gr,y-6,r-gr,12,3,color);round(gl-3,y-9,6,18,3,'#ffda90');round(gr-3,y-9,6,18,3,'#ffda90');ctx.strokeStyle='#ffda9040';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(gl,y);ctx.lineTo(gr,y);ctx.stroke()}
for(const g of gems){if(g.done)continue;const y=PY-(g.s-dist);if(y<-12||y>H+12)continue;ctx.shadowColor='#9ae9d5';ctx.shadowBlur=8;polygon([[g.x,y-9],[g.x+8,y],[g.x,y+9],[g.x-8,y]],'#9ae9d5');ctx.shadowBlur=0;polygon([[g.x,y-9],[g.x+8,y],[g.x,y]],'#e5fff7')}
for(const p of particles){ctx.globalAlpha=Math.min(1,p.life/.35);circle(p.x,p.y,2,p.color)}ctx.globalAlpha=1;
ctx.save();ctx.translate(player,PY);if(invincible>0&&Math.floor(invincible*11)%2)ctx.globalAlpha=.5;ctx.shadowColor='#9ae9d5';ctx.shadowBlur=13;polygon([[0,-16],[13,12],[0,8],[-13,12]],'#9ae9d5');ctx.shadowBlur=0;polygon([[0,-10],[5,4],[0,8],[-5,4]],'#eafff8');polygon([[-5,12],[0,24+Math.sin(elapsed*38)*3],[5,12]],'#ffda90');ctx.restore();if(flash>0){ctx.fillStyle='rgba(236,120,112,'+(flash*.6)+')';ctx.fillRect(0,0,W,H)}ctx.restore()}
function tick(t){let dt=Math.min(.09,Math.max(0,(t-last)/1000||0));last=t;if(state==='playing'){while(dt>0){const s=Math.min(dt,1/120);step(s);dt-=s}}draw();requestAnimationFrame(tick)}
function pointerX(e){const r=canvas.getBoundingClientRect();return clamp(((e.clientX-r.left)*canvas.width/r.width-ox)/scale,R+3,W-R-3)}
canvas.addEventListener('pointerdown',e=>{if(state!=='playing')return;canvas.setPointerCapture(e.pointerId);touch=e.pointerId;target=pointerX(e)});canvas.addEventListener('pointermove',e=>{if(state==='playing'&&touch===e.pointerId)target=pointerX(e)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(touch===e.pointerId)touch=null});
document.querySelectorAll('.control').forEach(b=>{const dir=b.dataset.dir;b.addEventListener('pointerdown',e=>{if(state!=='playing')return;b.setPointerCapture(e.pointerId);pressDirection(dir);b.classList.add('held')});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{releaseDirection(dir);b.classList.remove('held')});b.onclick=e=>{if(e.detail===0&&state==='playing'){target=null;move(player+(dir==='left'?-TAP_STEP:TAP_STEP))}}});
const arrow={arrowleft:'left',a:'left',arrowright:'right',d:'right'};window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k in arrow){e.preventDefault();if(state==='playing')pressDirection(arrow[k])}else if(k==='escape'||k==='p'){e.preventDefault();if(!e.repeat)pause()}});window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k in arrow)releaseDirection(arrow[k])});
document.querySelectorAll('[data-level]').forEach(e=>e.onclick=()=>{if(state==='menu'){mode=e.dataset.level;document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(b===e)));updateRecords();reset();draw()}});$('start').onclick=start;$('pause').onclick=pause;$('resume').onclick=()=>state==='over'?start():pause();$('quit').onclick=menu;document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')pause()});window.addEventListener('blur',()=>{if(state==='playing')pause()});reset();updateRecords();ui();resize();new ResizeObserver(resize).observe(canvas);const dialogObserver=new ResizeObserver(fitDialog);for(const id of ['overlay','menuDialog','statusDialog'])dialogObserver.observe($(id));window.addEventListener('resize',fitDialog);if(window.visualViewport)window.visualViewport.addEventListener('resize',fitDialog);last=performance.now();requestAnimationFrame(tick);
// Keep the game reachable by keyboard after the start or pause menu closes.
for (const id of ['start', 'resume']) {
 $(id).addEventListener('click', () => {
  if (state === 'playing') $('field').focus({preventScroll: true});
 });
}
window.addEventListener('zvezda-arcade-exit', record);
window.addEventListener('pagehide', record);
})();
