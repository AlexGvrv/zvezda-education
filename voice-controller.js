/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.124 */
// RC12 VOICE · GUARD 2.0. No external service, no audio recording, no automatic downloads.
(() => {
'use strict';
if(zvCore.release!=='3.0.0-education.rc1.5.124')return;
const LANG='ru-RU', NO_VOICE='Локальный русский голос недоступен. Продолжим текстом.', NO_MIC='Локальное распознавание русского языка недоступно. Напиши вопрос — я помогу.';
const W=document.createElement('section'); W.id='starVoice'; W.setAttribute('aria-label','Звёздочка — голосовая наставница');
W.innerHTML=`<button id="svOpen" hidden type="button" class="sv-launch" aria-label="Открыть наставницу" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z"/></svg></button><div id="svPanel" class="glass sv-panel" hidden><div class="sv-top"></div><div class="sv-orb" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z"/></svg></div><input id="svAuto" type="checkbox" hidden><div id="svStatus" role="status"></div><div id="svAnswer" class="sv-answer" aria-live="polite"></div><div id="svChoices" class="sv-choices"></div><form id="svForm"><label for="svInput" class="sv-label">Вопрос по математике</label><div class="sv-row"><input id="svInput" class="answer" type="text" maxlength="500" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Например: сложение дробей"><button class="btn primary" type="submit">➤</button></div></form><div class="sv-row sv-controls"><button id="svMic" class="btn primary" type="button" aria-label="Говорить"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg></button><button id="svRead" class="btn" type="button" aria-label="Озвучить"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg></button></div><div id="svPermissionNotice" class="sv-label" hidden>Голосовой ввод выключен. Для ребёнка нужно разрешение родителя или законного представителя.<br><button id="svPermissionSettings" class="btn" type="button">Настроить голос</button></div><div id="svSpeechProgress" class="sv-label" role="status" hidden></div></div>`;
const packagesDialog=document.createElement('dialog');
packagesDialog.id='svPackages';
packagesDialog.className='clean-dialog sv-packages';
packagesDialog.setAttribute('aria-labelledby','svPackagesTitle');
packagesDialog.innerHTML=`<div class="stack"><h2 id="svPackagesTitle">Офлайн-пакеты голоса</h2><p id="svDiskStatus" class="muted" role="status"></p><section id="svPack" class="sv-pack sv-engine" data-state="unknown"><div class="sv-engine-detail"><div class="sv-pack-head"><strong>Локальная модель Vosk</strong><span id="svPackTime" class="sv-label" hidden></span></div><div id="svPackStatus" role="status" aria-live="polite">Ещё не проверен</div><progress id="svPackProgress" max="1" hidden aria-label="Загрузка русского языкового пакета"></progress><p id="svPackDetail" class="sv-label">Включи голос в настройках, чтобы проверить локальную речь.</p><div class="sv-row"><button id="svCheck" class="btn" type="button" disabled>Установить Vosk</button><button id="svInstall" class="btn" type="button" hidden>Повторить установку Vosk</button></div></div></section><section id="svVoiceSettings" class="sv-pack sv-engine" data-state="unknown"><div class="sv-engine-detail"><strong>Локальный голос Aurora</strong><progress id="svAuroraProgress" max="1" hidden aria-label="Подготовка Aurora Voice"></progress><p id="svVoiceInfo" class="sv-label" role="status"></p><button id="svAuroraDownload" class="btn" type="button">Скачать Aurora</button><button id="svAuroraRetry" class="btn" type="button" hidden>Повторить запуск</button><button id="svPreview" type="button" class="btn">▶ Прослушать голос Звёздочки</button></div></section><button id="svPackagesClose" class="btn" type="button">Закрыть</button></div>`;
W.append(packagesDialog);
const safetyNote=document.createElement('div');
safetyNote.innerHTML=`<p>Только математика. Не называй имя, школу, адрес или телефон. Микрофон запускается после нажатия; приложение не сохраняет аудио. Распознанный вопрос появляется в локальной истории чата после проверки. Речь распознаёт локальная модель Vosk. Голосовые пакеты можно сохранить в настройках. Микрофон выключается после каждого вопроса. Разрешение запоминает браузер. Облачный режим не включается. Озвучка работает через Aurora Voice или локальный русский голос устройства. На общих устройствах закрой наставницу после занятий. Хостинг и браузер имеют собственные политики. Для ребёнка — использование с разрешения взрослого. Наставница не человек и может ошибаться.</p>`;
document.body.append(W); const el=id=>W.querySelector('#'+id); const panel=el('svPanel'), input=el('svInput'), answer=el('svAnswer'), choices=el('svChoices'), mic=el('svMic'), read=el('svRead'), status=el('svStatus');
const chatBody=document.createElement('div');chatBody.className='sv-chat-body';answer.before(chatBody);chatBody.append(answer,choices);const topBar=panel.querySelector('.sv-top');topBar.prepend(panel.querySelector('.sv-orb'),status);const backdrop=document.createElement('div');backdrop.id='svBackdrop';backdrop.hidden=true;panel.before(backdrop);backdrop.addEventListener('click',()=>close(true));const starTitle=document.createElement('strong');starTitle.className='sv-title';starTitle.textContent='Звёздочка';
topBar.insertBefore(starTitle,status);
cleanInfo(topBar,'Голос и безопасность',[...safetyNote.children]);
panel.tabIndex=-1;
panel.setAttribute('role','dialog');
panel.setAttribute('aria-label','Звёздочка');
const launcher=el('svOpen');
const chatClose=document.createElement('button');
chatClose.id='svClose';
chatClose.type='button';
chatClose.className='btn';
chatClose.setAttribute('aria-label','Закрыть Звёздочку');
chatClose.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
chatClose.addEventListener('click',()=>close(true));
topBar.append(chatClose);
function retainStarInputFocus(event){
 if(document.activeElement===input)event.preventDefault();
}
chatClose.addEventListener('mousedown',retainStarInputFocus);
backdrop.addEventListener('mousedown',retainStarInputFocus);
let starPageScroll=null;
function lockStarPage(){
 const root=document.documentElement;
 starPageScroll={x:window.scrollX,y:window.scrollY,page};
 root.classList.toggle('star-chat-gutter',window.innerWidth>root.clientWidth);
 root.classList.add('star-chat-open');
}
function releaseStarPage(){
 document.documentElement.classList.remove('star-chat-open','star-chat-gutter');
 if(starPageScroll?.page===page&&(window.scrollX!==starPageScroll.x||window.scrollY!==starPageScroll.y)){
  window.scrollTo({left:starPageScroll.x,top:starPageScroll.y,behavior:'instant'});
 }
 starPageScroll=null;
}
const commandDock=document.createElement('div');commandDock.className='sv-command-dock';panel.insertBefore(commandDock,el('svForm'));
function placeStarChoices(){const short=choices.children.length>0&&[...choices.children].every(b=>b.classList.contains('sv-short'));choices.classList.toggle('sv-command-grid',short);const target=short?commandDock:chatBody;if(choices.parentNode!==target)target.append(choices);commandDock.hidden=!short;}
function starChatLayout(){
 if(!opened)return;
 const viewport=window.visualViewport;
 const height=viewport?.height||window.innerHeight;
 const width=viewport?.width||window.innerWidth;
 const top=viewport?.offsetTop||0;
 const left=viewport?.offsetLeft||0;
 const compact=height<window.innerHeight-100;
 const chatWidth=Math.min(560,Math.max(1,width-24));
 const chatHeight=Math.min(compact?Math.max(1,height-16):Math.round(height*.86),680);
 panel.classList.toggle('sv-keyboard',compact);
 panel.style.setProperty('--sv-modal-width',chatWidth+'px');
 panel.style.setProperty('--sv-modal-left',(left+(width-chatWidth)/2)+'px');
 panel.style.setProperty('--sv-top-edge',(top+(height-chatHeight)/2)+'px');
 panel.style.setProperty('--sv-chat-height',chatHeight+'px');
}
let svLayoutFrame=0;
function queueStarLayout(){
 if(svLayoutFrame)return;
 svLayoutFrame=requestAnimationFrame(()=>{
  svLayoutFrame=0;
  starChatLayout();
 });
}
window.addEventListener('resize',queueStarLayout);
window.visualViewport?.addEventListener('resize',queueStarLayout);
window.visualViewport?.addEventListener('scroll',queueStarLayout);
new MutationObserver(placeStarChoices).observe(choices,{childList:true});
placeStarChoices();

const reducedStarMotion=matchMedia('(prefers-reduced-motion: reduce)');
let starAnimations=[];
let collapsedChat={transform:'translate(18px, 30px) scale(.86)',opacity:0};
function stopStarMotion(){
 for(const animation of starAnimations)animation.cancel();
 starAnimations=[];
}
function animateStarChat(entering,complete){
 const expandedChat={transform:'none',opacity:1};
 const from=entering?collapsedChat:{
  transform:getComputedStyle(panel).transform,
  opacity:Number(getComputedStyle(panel).opacity)
 };
 const backdropOpacity=entering?0:Number(getComputedStyle(backdrop).opacity);
 stopStarMotion();
 if(reducedStarMotion.matches||typeof panel.animate!=='function'){
  complete();
  return;
 }
 const duration=entering?280:190;
 const timing={duration,easing:entering?'cubic-bezier(.18,.75,.3,1)':'cubic-bezier(.4,0,.7,.25)',fill:'both'};
 const animations=[
  panel.animate([from,entering?expandedChat:{transform:from.transform,opacity:0}],timing),
  backdrop.animate([{opacity:backdropOpacity},{opacity:entering?1:0}],timing)
 ];
 starAnimations=animations;
 animations[0].finished.then(()=>{
  if(starAnimations!==animations)return;
  complete();
  stopStarMotion();
 },()=>{});
}
function alignStarMotion(anchor){
 const box=panel.getBoundingClientRect();
 const fromLeft=anchor.left+anchor.width/2-box.left;
 const fromTop=anchor.top+anchor.height/2-box.top;
 const x=Math.max(0,Math.min(box.width,fromLeft));
 const y=Math.max(0,Math.min(box.height,fromTop));
 panel.style.transformOrigin=x+'px '+y+'px';
 const shift=(distance,size)=>Math.max(-54,Math.min(54,(distance-size/2)*.16));
 collapsedChat={transform:`translate(${shift(fromLeft,box.width)}px, ${shift(fromTop,box.height)}px) scale(.86)`,opacity:0};
}
let opened=false, rec=null, epoch=0, timer=null, utter=null, phase='idle', selected='', candidates=[], gradePending=0, last='', step=0, lastGrade=0;
const blocked=()=>!voiceEnabled()||mentorGlobalBlocked() || !!(state.exam&&!state.exam.done) || !!(state.session&&!state.session.done&&state.session.type==='diagnostic');
const voiceSessionAllowed=()=>!blocked()&&!document.hidden&&consent.accepted&&!D.open;
let cabinetMic=null;
const ready=()=>(opened||Boolean(cabinetMic)&&page==='guide')&&voiceSessionAllowed();
let ruleReading=null,settingsVoiceInstall=false;
const canPrepare=()=>(opened||cabinetMic&&page==='guide'||packagesDialog.open||ruleReading||settingsVoiceInstall)&&voiceSessionAllowed();
let talk=false,talkAwake=false,talkDeadline=0,talkResume=null,talkLimit=null,talkNudged=false,voiceTurn=0;
function talkUI(){}
function endTalk(){voiceTurn++;talkNudged=false;talk=false;talkAwake=false;clearTimeout(talkResume);clearTimeout(talkLimit);talkUI();}
function resumeTalk(){clearTimeout(talkResume);if(!talk)return;talkResume=setTimeout(()=>{if(!talk||!ready()||!consent.voice||Date.now()>=talkDeadline){endTalk();return}if(phase==='idle')void listen();},400);}
function phaseTo(p,label){phase=p;W.dataset.phase=p;status.textContent=label==='Готова помочь'?'':label;mic.innerHTML=p==='listening'||p==='checking'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg>';mic.setAttribute('aria-label',p==='listening'||p==='checking'?'Остановить':p==='speaking'?'Перебить':'Говорить');read.innerHTML=p==='speaking'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>';read.setAttribute('aria-label',p==='speaking'?'Остановить речь':'Озвучить');el('svSpeechProgress').hidden=p!=='speaking';cabinetMic?.status(p==='idle'&&label==='Готова помочь'?'':label,p!=='idle');}
function stopAudio(){voiceTurn++;epoch++;if(ruleReading&&auroraPending?.type==='prepare')auroraCancelLoad();auroraStop();finishRuleReading();releaseLocal();clearTimeout(timer);timer=null;let r=rec;rec=null;if(r){r.onresult=r.onerror=r.onend=r.onstart=null;try{r.abort()}catch{}}if(utter){utter.onend=utter.onerror=null;utter=null;try{window.speechSynthesis?.cancel()}catch{}}phaseTo('idle','Готова помочь');}
// RC13.2 — one fixed personality, Russian local female voice only.
const TTS_KEY='zvezda-tts:'+location.pathname.replace(/index\.html$/,'');
// RC13.8: one persona, sentence-level prosody; all voices remain local.
const STAR_VOICE=Object.freeze({rate:1.02,pitch:1.12,pause:150,volume:1});
const STAR_GRADE_NOM=['','первый','второй','третий','четвёртый','пятый','шестой','седьмой','восьмой','девятый','десятый','одиннадцатый'];
const STAR_GRADE_PRE=['','первом','втором','третьем','четвёртом','пятом','шестом','седьмом','восьмом','девятом','десятом','одиннадцатом'];
const STAR_GRADE_GEN=['','первого','второго','третьего','четвёртого','пятого','шестого','седьмого','восьмого','девятого','десятого','одиннадцатого'];
function starGrade(g,kind='nom'){return ({nom:STAR_GRADE_NOM,pre:STAR_GRADE_PRE,gen:STAR_GRADE_GEN}[kind]||STAR_GRADE_NOM)[Number(g)]||String(g)}
function starGrammar(text){let cardinal=['','один','два','три','четыре','пять','шесть','семь','восемь','девять','десять','одиннадцать'];return String(text).replace(/(?<![\p{L}])(?:в\s+классе\s+)(1[01]|[1-9]|одиннадцать|десять|девять|восемь|семь|шесть|пять|четыре|три|два|один)(?![\p{L}\p{N}])/giu,(_m,g)=>'в '+starGrade(Number(g)||cardinal.indexOf(g.toLowerCase()),'pre')+' классе').replace(/(\b|(?<![\p{L}]))(в|на)\s+(1[01]|[1-9])(?:[-‑–]?(?:м|ом))?\s+классе(?![\p{L}])/giu,(_m,_p,prep,g)=>prep+' '+starGrade(g,'pre')+' классе').replace(/(?<![\p{L}])(до|для|из|с|от|после)\s+(1[01]|[1-9])(?:[-‑–]?(?:го|ого))?\s+класса(?![\p{L}])/giu,(_m,p,g)=>p+' '+starGrade(g,'gen')+' класса').replace(/(?<![\p{N}])(1[01]|[1-9])(?:[-‑–]?й)?\s+класс(?![\p{L}])/gu,(_m,g)=>starGrade(g)+' класс');}
function starProsody(text){let t=text.trim(),greeting=/^(?:привет|здравствуй|отлично|здорово|готово|нашла|давай|молодец)(?:[!,. :]|$)/iu.test(t),question=/[?]$/.test(t),formula=/(?:умножить|умноженный|умноженное|равно|знаменатель|числитель|в квадрате|в кубе|корень из|дробь|выражение в скобках|коэффициент)/iu.test(t);return {rate:formula?.96:greeting?1.07:question?1.04:STAR_VOICE.rate,pitch:formula?1.08:greeting?1.16:question?1.14:STAR_VOICE.pitch,pause:question?290:/[!]$/.test(t)?210:/[;,:]$/.test(t)?100:160};}

let starVoiceURI='';
// ZVEZDA original pedagogical math speech renderer. No network or external code.
const STAR_LETTERS={a:'а',b:'бэ',c:'цэ',d:'дэ',e:'е',f:'эф',g:'джи',h:'аш',i:'и',j:'джей',k:'ка',l:'эль',m:'эм',n:'эн',o:'о',p:'пэ',q:'ку',r:'эр',s:'эс',t:'тэ',u:'у',v:'вэ',w:'дубль-вэ',x:'икс',y:'игрек',z:'зет',а:'а',б:'бэ',в:'вэ',с:'эс',х:'икс',у:'игрек',α:'альфа',β:'бета',γ:'гамма',δ:'дельта',Δ:'дельта',θ:'тета',λ:'лямбда',μ:'мю',π:'пи',σ:'сигма',φ:'фи',ω:'омега','∞':'бесконечность'};
const STAR_FUN={sin:'синус',cos:'косинус',tg:'тангенс',tan:'тангенс',ctg:'котангенс',cot:'котангенс',ln:'натуральный логарифм',lg:'десятичный логарифм',log:'логарифм',НОД:'наибольший общий делитель',НОК:'наименьшее общее кратное'};
const STAR_SUB={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9'};
const STAR_MULTIPLY=['*','×','·','⋅'];
const STAR_OP={'+':'плюс','-':'минус','−':'минус','±':'плюс или минус','×':'умножить на','·':'умножить на','⋅':'умножить на','*':'умножить на',':':'разделить на','÷':'разделить на','/':'делить на','=':'равно','≠':'не равно','!=':'не равно','<':'меньше','>':'больше','≤':'меньше или равно','<=':'меньше или равно','≥':'больше или равно','>=':'больше или равно','∩':'пересечение','∪':'объединение','∥':'параллельно','⊥':'перпендикулярно','∈':'принадлежит','∉':'не принадлежит','⇒':'следовательно','→':'переходит в','≈':'приблизительно равно'};
function starVar(s){return Array.from(s).map(c=>STAR_LETTERS[c]||STAR_LETTERS[c.toLowerCase()]||c).join(' ')}
function starCardinal(n,female=false){if(!Number.isSafeInteger(n)||n<0||n>999999)return String(n);const small=['ноль','один','два','три','четыре','пять','шесть','семь','восемь','девять','десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать','шестнадцать','семнадцать','восемнадцать','девятнадцать'],tens=['','','двадцать','тридцать','сорок','пятьдесят','шестьдесят','семьдесят','восемьдесят','девяносто'],hund=['','сто','двести','триста','четыреста','пятьсот','шестьсот','семьсот','восемьсот','девятьсот'];if(n===0)return small[0];let a=[];if(n>=1000){let q=Math.floor(n/1000);a.push(starCardinal(q,true),q%100>=11&&q%100<=14?'тысяч':q%10===1?'тысяча':[2,3,4].includes(q%10)?'тысячи':'тысяч');n%=1000}if(n>=100){a.push(hund[Math.floor(n/100)]);n%=100}if(n>=20){a.push(tens[Math.floor(n/10)]);n%=10}if(n)a.push(female&&n===1?'одна':female&&n===2?'две':small[n]);return a.join(' ')}
function starFemaleNum(n){return starCardinal(n,true)}
function starNum(s){if(/^\d+[.,]\d+$/.test(s)){let [a,b]=s.split(/[.,]/),n=Number(a),m=Number(b),d=['','десятая','сотая','тысячная','десятитысячная','стотысячная','миллионная'][b.length];if(d&&n<1e9){let singular=x=>x%10===1&&x%100!==11;return starFemaleNum(n)+(singular(n)?' целая, ':' целых, ')+starFemaleNum(m)+' '+(singular(m)?d:d.replace(/ая$/,'ых'))}return a+' целых, цифры после запятой: '+Array.from(b).join(' ')}return /^\d+$/.test(s)?starCardinal(Number(s)):s}
function starCase(s,kind){let n=Number(s);if(!/^\d+$/.test(s)||n>999)return null;const gen=['нуля','одного','двух','трёх','четырёх','пяти','шести','семи','восьми','девяти','десяти','одиннадцати','двенадцати','тринадцати','четырнадцати','пятнадцати','шестнадцати','семнадцати','восемнадцати','девятнадцати'],dat=['нулю','одному','двум','трём','четырём','пяти','шести','семи','восьми','девяти','десяти','одиннадцати','двенадцати','тринадцати','четырнадцати','пятнадцати','шестнадцати','семнадцати','восемнадцати','девятнадцати'];const small=kind==='dat'?dat:gen,tens=['','','двадцати','тридцати','сорока','пятидесяти','шестидесяти','семидесяти','восьмидесяти','девяноста'],hund=kind==='dat'?['','ста','двумстам','трёмстам','четырёмстам','пятистам','шестистам','семистам','восьмистам','девятистам']:['','ста','двухсот','трёхсот','четырёхсот','пятисот','шестисот','семисот','восьмисот','девятисот'];if(n<20)return small[n];let out=[];if(n>=100){out.push(hund[Math.floor(n/100)]);n%=100}if(n>=20){out.push(tens[Math.floor(n/10)]);n%=10}if(n)out.push(small[n]);return out.join(' ')}
function starCaseNode(n,kind){if(n.k==='bin'&&n.v==='/'){let f=starFraction(n.a,n.b,kind);if(f)return f;if(n.a.k==='var'&&['b','б'].includes(n.a.v)&&n.b.k==='var'&&['a','а'].includes(n.b.v)&&n.a.sub==null&&n.b.sub==null&&!n.a.deriv&&!n.b.deriv)return (kind==='dat'?'частному':'частного')+' чисел бэ и а'}if(n.k==='num')return starCase(n.v,kind);if(n.k==='unary'&&['-','−'].includes(n.v)&&n.a.k==='num'){let s=starCase(n.a.v,kind);return s?'минус '+s:null}return null}
function starFraction(a,b,kind='nom'){const den={2:['вторая','вторых'],3:['третья','третьих'],4:['четвёртая','четвёртых'],5:['пятая','пятых'],6:['шестая','шестых'],7:['седьмая','седьмых'],8:['восьмая','восьмых'],9:['девятая','девятых'],10:['десятая','десятых'],11:['одиннадцатая','одиннадцатых'],12:['двенадцатая','двенадцатых'],20:['двадцатая','двадцатых'],100:['сотая','сотых'],1000:['тысячная','тысячных']};if(a.k==='num'&&b.k==='num'&&/^\d+$/.test(a.v)&&den[Number(b.v)]){let n=Number(a.v),single=n%10===1&&n%100!==11;let top=starFemaleNum(n),word=den[Number(b.v)][single?0:1];if(kind!=='nom'){let c=starCase(String(n),kind);if(!c)return null;top=single?c.replace(/(?:одного|одному)$/,'одной'):c;if(single)word=word==='третья'?'третьей':word.replace(/ая$/,'ой');else if(kind==='dat')word=word.replace(/ых$/,'ым').replace(/их$/,'им')}return top+' '+word}return null}
function starMathLex(text){
 const tokens=/\d+(?:[.,]\d+)?|(?:НОД|НОК|ОДЗ|sin|cos|ctg|cot|tan|tg|log|ln|lg)(?=$|[^a-zA-Zа-яА-ЯёЁ])|[A-Z]{2,5}(?![a-zA-Z])|[a-zA-Z]|[αβγδΔθλμπσφω∞]|[абвсху](?![а-яёА-ЯЁ])|(?<sup>[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿᵃᵇᵍᵏᵐᵖᵘᵛᶜᶠʳˢˣʸ]+)|[₀₁₂₃₄₅₆₇₈₉]+|<=|>=|!=|[+\-−±×·⋅*:÷/=<>≤≥≠∩∪∥⊥∈∉⇒→≈^√∛∠△∫∑|∣()[\];%°′'…?!,]|\p{L}+|[^\s]/gu;
 return Array.from(text.matchAll(tokens),match=>({
  v:match[0],start:match.index,end:match.index+match[0].length,sup:match.groups.sup!==undefined
 }));
}
function starSpeechParse(ts,start){let i=start,depth=0,peek=()=>ts[i]?.v,take=()=>ts[i++],adj=()=>i>start&&ts[i-1].end===ts[i]?.start;
 const isNum=v=>/^\d+(?:[.,]\d+)?$/.test(v||'');const isVar=v=>!!v&&(/^[a-zA-Z]$|^[A-Z]{2,5}$|^[абвсхуαβγδΔθλμπσφω∞]$/.test(v));const isFun=v=>Object.prototype.hasOwnProperty.call(STAR_FUN,v||'');
 const opPrec=v=>['=','≠','!=','<','>','≤','>=','≥','<=','≈','∥','⊥','∈','∉','⇒','→'].includes(v)?1:['+','-','−','±','∪','∩'].includes(v)?2:(STAR_MULTIPLY.includes(v)||[':','÷','/'].includes(v))?3:0;
 function group(conditional=false){let open=take().v,items=[],n=expr(1);if(!n)throw Error('empty group');items.push(n);if(conditional&&['|','∣'].includes(peek())){take();let b=expr(1);if(!b||peek()!==')')throw Error('conditional');take();return {k:'conditional',items:[n,b],open,end:')'}}while(peek()===';'||peek()===','){take();let q=expr(1);if(!q)throw Error('empty item');items.push(q)}let end=peek();if(![')',']'].includes(end))throw Error('unclosed group');take();return {k:items.length>1?'tuple':'group',items,open,end}}
 function atom(){if(++depth>32)throw Error('depth');try{let v=peek();if(v==null)return null;if(['-','−','+','±'].includes(v)){take();let a=atom();if(!a)throw Error('unary');return {k:'unary',v,a}}if(v==='√'||v==='∛'){take();let a=atom();if(!a)throw Error('root');return {k:'root',v,a}}if(v==='∠'||v==='△'){take();let a=peek();if(!isVar(a))throw Error('geometry');take();return {k:'geom',v,a}}if(v==='('||v==='[')return group();if(v==='|'||v==='∣'){take();let a=expr(1);if(!a||!['|','∣'].includes(peek()))throw Error('modulus');take();return {k:'abs',a}}if(isFun(v)){take();let sub=null;if(/^[₀-₉]+$/.test(peek()||'')){sub=take().v.split('').map(x=>STAR_SUB[x]).join('')}let a=peek()==='('?group():power();if(!a)return {k:'label',v};return {k:'fun',v,sub,a}}if(isNum(v)){take();if(/^\d+$/.test(v)&&/^\d+$/.test(peek()||'')&&ts[i-1].end<ts[i].start&&ts[i+1]?.v==='/'&&/^\d+$/.test(ts[i+2]?.v||'')){let a={k:'num',v:take().v};take();let b={k:'num',v:take().v};return {k:'mixed',whole:v,a,b}}return {k:'num',v}}if(isVar(v)){take();let n={k:'var',v};if(/^[₀-₉]+$/.test(peek()||'')&&adj()){n.sub=take().v.split('').map(x=>STAR_SUB[x]).join('')}if(['′',"'"].includes(peek())&&adj()){take();n.deriv=true}if(['f','F','P','E','D','C'].includes(v)&&peek()==='('&&adj())return {k:'call',v,a:group(v==='P'),deriv:n.deriv};if(/^[A-Z]$/.test(v)&&peek()==='('&&adj()){let a=group();return {k:'point',v,a}}return n}if(v==='?'||v==='…'){take();return {k:'label',v}}return null}finally{depth--}}
 function power(){
  let base=atom();
  if(!base)return null;
  if(base.k==='group'&&base.open==='['&&adj()&&/^[₀-₉]+$/.test(peek()||'')){
   const lo=take().v.normalize('NFKC');
   if(adj()&&/^[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(peek()||'')){
    const hi=take().v.normalize('NFKC');
    base={k:'evalbounds',a:base.items[0],lo,hi};
   }else i--;
  }
  if(ts[i]?.sup&&adj()){
   const tokens=starMathLex(peek().normalize('NFKC'));
   const exponent=starSpeechParse(tokens,0);
   if(exponent?.end===tokens.length){
    take();
    const b=exponent.a.k==='bin'?{k:'group',items:[exponent.a]}:exponent.a;
    base={k:'pow',a:base,b};
   }
  }else if(peek()==='^'){
   take();
   const b=power();
   if(!b)throw Error('power');
   base={k:'pow',a:base,b};
  }
  if(['%','°'].includes(peek())&&adj())base={k:'unit',a:base,v:take().v};
  return base;
 }
 function expr(min){let a=power();if(!a)return null;while(i<ts.length){let v=peek(),p=opPrec(v),implicit=false;if(!p&&adj()&&(isVar(v)||isFun(v)||['(','√','∛'].includes(v))&&a.k!=='label'){p=3;implicit=true;v='·'}if(p<min||!p)break;let save=i;if(!implicit)take();let b;try{b=expr(p+1)}catch{ i=save;break}if(!b){i=save;break}a={k:'bin',v,a,b,implicit}}return a}
 try{let a=expr(1);return a?{a,end:i}:null}catch{return null}}
function starRender(n,context=''){if(!n)return '';const R=starRender;switch(n.k){case 'num':return starNum(n.v);case 'mixed':return starFemaleNum(Number(n.whole))+(Number(n.whole)%10===1&&Number(n.whole)%100!==11?' целая ':' целых ')+(starFraction(n.a,n.b)||'и дробь: числитель '+n.a.v+', знаменатель '+n.b.v);case 'var':return starVar(n.v)+(n.sub!=null?' с индексом '+n.sub:'')+(n.deriv?' штрих':'');case 'label':return STAR_FUN[n.v]||({'?':'неизвестное значение','…':'и так далее','ОДЗ':'область допустимых значений'}[n.v]||n.v);case 'geom':return (n.v==='∠'?'угол ':'треугольник ')+starVar(n.a);case 'group':{let s=R(n.items[0]);return 'выражение в скобках: '+s+(context?' , конец выражения':'')}case 'tuple':return (n.open==='['||n.end===']'?'промежуток от '+R(n.items[0])+' до '+R(n.items[1])+(n.open==='['?', левая граница включена':', левая граница не включена')+(n.end===']'?', правая граница включена':', правая граница не включена'):'значения в скобках: '+n.items.map(x=>R(x)).join('; ')+(context?', конец списка':''));case 'point':return 'точка '+starVar(n.v)+', '+(n.a.k==='tuple'?'координаты: '+n.a.items.map(x=>R(x)).join('; '):'координата '+R(n.a.items[0]));case 'fun':return STAR_FUN[n.v]+(n.sub?' по основанию '+n.sub:'')+(n.a.k==='tuple'?': '+n.a.items.map(x=>R(x)).join(' и '):' от '+(n.a.k==='group'?R(n.a,'nested'):R(n.a)));case 'call':{if(n.v==='P'&&n.a.k==='conditional')return 'вероятность события '+R(n.a.items[0])+' при условии события '+R(n.a.items[1]);let s=n.a.k==='group'?R(n.a.items[0]):n.a.items.map(x=>R(x)).join('; ');return (n.v==='P'?'вероятность события ':n.v==='E'?'математическое ожидание ':n.v==='D'?'дисперсия ':n.v==='C'?'число сочетаний: ':n.deriv?'производная функции '+starVar(n.v)+' в точке ':'значение функции '+starVar(n.v)+' от ')+s}case 'unary':return STAR_OP[n.v]+' '+R(n.a,'nested');case 'root':return (n.v==='√'?'квадратный корень из ':'кубический корень из ')+(n.a.k==='group'?'выражения: '+R(n.a.items[0])+', конец подкоренного выражения':(starCaseNode(n.a,'gen')||R(n.a,'nested')));case 'evalbounds':return 'разность значений выражения: '+R(n.a)+', на верхней границе '+n.hi+' и на нижней границе '+n.lo+', конец выражения';case 'abs':return 'модуль выражения: '+R(n.a)+', конец модуля';case 'unit':{let x=n.a.k==='num'&&/^\d+$/.test(n.a.v)?Number(n.a.v):NaN,m=x%100,one=m%10===1&&m!==11,few=[2,3,4].includes(m%10)&&!(m>=12&&m<=14);return R(n.a)+(n.v==='%'?(one?' процент':few?' процента':' процентов'):(one?' градус':few?' градуса':' градусов'))}case 'pow':{let a=R(n.a,'nested'),b=n.b;if(n.a.k==='group'){let p=b.k==='num'&&b.v==='2'?'квадрат':b.k==='num'&&b.v==='3'?'куб':'степень с показателем '+R(b,'nested')+' для';return p+' выражения в скобках: '+R(n.a.items[0])+(context?', конец выражения':'')}return a+(b.k==='num'&&b.v==='2'?' в квадрате':b.k==='num'&&b.v==='3'?' в кубе':(b.k==='group'?' в степени с показателем: '+R(b.items[0])+', конец показателя':' в степени '+R(b,'nested')))}case 'bin':{const plain=(v,names)=>v?.k==='var'&&v.sub==null&&!v.deriv&&names.includes(v.v);if(n.v==='='&&n.a.k==='bin'&&n.a.implicit&&plain(n.a.a,['a','а'])&&plain(n.a.b,['x','х'])&&plain(n.b,['b','б']))return 'произведение коэффициента а и переменной икс равно числу бэ';if(!n.implicit&&STAR_MULTIPLY.includes(n.v)&&n.a.k==='var'&&n.b.k==='pow')return R(n.a,'nested')+' умноженное на '+R(n.b,'nested');if(n.implicit&&plain(n.a,['a','а'])&&['var','pow','group','root','fun'].includes(n.b.k))return 'число а умножить на '+R(n.b,'nested');if(['=','≠','!='].includes(n.v)&&plain(n.a,['a','а']))return 'число а '+STAR_OP[n.v]+' '+(starCaseNode(n.b,'dat')||R(n.b,'nested'));if(n.v==='/'){if(plain(n.a,['b','б'])&&plain(n.b,['a','а']))return 'частное чисел бэ и а';let f=starFraction(n.a,n.b);if(f)return f;if(n.a.k==='group'||n.b.k==='group'||n.a.k==='bin'||n.b.k==='bin')return 'дробь: числитель '+R(n.a,'nested')+', знаменатель '+R(n.b,'nested')+', конец дроби'}let c=['=','≠','!=','≤','>=','≥','<=','≈'].includes(n.v)?'dat':['<','>'].includes(n.v)?'gen':null;return R(n.a,'nested')+' '+STAR_OP[n.v]+' '+(c&&starCaseNode(n.b,c)||R(n.b,'nested'))}default:return ''}}
function starIsMath(n){return n.k==='num'&&/[.,]/.test(n.v)||!['num','label','var'].includes(n.k)||n.k==='var'&&(/^[a-zA-ZαβγδΔθλμπσφω∞]+$/.test(n.v)||n.sub!=null||n.deriv)||n.k==='label'&&Object.hasOwn(STAR_FUN,n.v)}
// RC14.2: pronunciation exceptions apply only to speech, never to visible lessons.
function starAxes(text){return text.replace(/(?<![\p{L}\p{N}])(?:[OО][xх][yу]|[OО][xх]|[OО][yу])(?![\p{L}\p{N}])/gu,m=>m.length===3?'о икс игрек':/[xх]$/u.test(m)?'о икс':'о игрек');}
function mathSpeech(text){text=starAxes(starGrammar(text)).normalize('NFC').replace(/\r\n?/g,'\n').replace(/(?<![\d.,])\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?![\d.,])/g,m=>m.replace(/[ \u00a0\u202f]/g,'')).replace(/(?<![\d.,])[-−]?\d+(?:,[-−]?\d+){2,}(?![\d.,])/g,m=>{let a=m.split(',');return a.length%2===0&&a.some((x,i)=>i%2===0&&/^[-−]?0$/.test(x))?' неоднозначная запись чисел, посмотри на экран ':a.join(', ')}).replace(/((?:НОД|НОК|C)\s*\(\d+),(\d+\))/g,'$1, $2');text=text.replace(/(?<![\p{L}])P\(([^()]*[а-яёА-ЯЁ][а-яёА-ЯЁ][^()]*)\)/gu,(_m,a)=>'вероятность события «'+a+'»');let output=[];for(let line of text.split('\n')){let ts=starMathLex(line),pos=0,parts=[];for(let j=0;j<ts.length;){let t=ts[j]; // Do not enter the middle of prose or split units such as км/ч.
 if(t.start>0&&/[\p{L}\p{N}]/u.test(line[t.start-1])&&/[\p{L}\p{N}]/u.test(t.v[0])){j++;continue}
 let parsed=starSpeechParse(ts,j);if(parsed&&starIsMath(parsed.a)){let end=ts[parsed.end-1].end;if(/[\p{L}\p{N}]/u.test(line[end]||'')&&/[\p{L}\p{N}]/u.test(line[end-1])){j++;continue} // avoid partial words
 // A lone Cyrillic letter is prose, not a math variable. Do not speak a detached sign preceding a word.
 parts.push(line.slice(pos,t.start),starRender(parsed.a));pos=end;j=parsed.end;continue}j++}parts.push(line.slice(pos));let s=parts.join('');s=s.replace(/!=|≠/g,' не равно ').replace(/<=|≤/g,' меньше или равно ').replace(/>=|≥/g,' больше или равно ').replace(/=/g,' равно ').replace(/\bОДЗ\b/gu,'область допустимых значений').replace(/(?<![\p{L}])НОД(?![\p{L}])/gu,STAR_FUN.НОД).replace(/(?<![\p{L}])НОК(?![\p{L}])/gu,STAR_FUN.НОК).replace(/(?<![\p{L}])ОДЗ(?![\p{L}])/gu,'область допустимых значений').replace(/км\/ч/g,'километров в час').replace(/м\/с/g,'метров в секунду').replace(/см²/g,'квадратных сантиметров').replace(/м²/g,'квадратных метров').replace(/см³/g,'кубических сантиметров').replace(/м³/g,'кубических метров').replace(/₽/g,' рублей').replace(/\s+,/g,',').replace(/[ \t]+/g,' ').trim();output.push(s)}return output.join('\n').replace(/(?<![\p{L}])значение икс(?![\p{L}])/gu,'значение переменной икс').replace(/(?<![\p{L}])коэффициент перед икс(?![\p{L}])/gu,'коэффициент при переменной икс').replace(/\n{3,}/g,'\n\n').trim()}

// RC14.3: explicit punctuation boundaries, preserved only in the speech layer.
function speechChunks(text){let out=[];for(let line of mathSpeech(text).split('\n')){
 // A typographic dash between prose clauses marks a pause, not subtraction.
 line=line.replace(/(?<![а-яё])выражение выражение в скобках/giu,'выражение в скобках');let clauses=line.replace(/(?<=\p{L}\s)[–-](?=\s\p{L})/gu,'—').match(/[^—]+(?:—|$)|—/gu)||[];
 for(let clause of clauses){for(let sentence of clause.split(/(?<=[.!?;:])\s+|(?<=,)\s+(?=(?:а|но|однако|поэтому|затем|если|когда|значит)\s)/iu)){let rest=sentence.trim();if(!rest||/^[—–]+$/u.test(rest))continue;
 while(rest.length>240){let cut=rest.slice(0,240),k=Math.max(cut.lastIndexOf(', '),cut.lastIndexOf('; '));if(k>=100)k+=1;else{k=rest.lastIndexOf(' ',240);if(k<1)k=240}out.push(rest.slice(0,k).trim());rest=rest.slice(k).trim()}
 if(rest)out.push(/[.!?;,:—–]$/u.test(rest)?rest:rest+'.');}}
 }return out.filter(Boolean)}
function starAuroraProsody(part){let t=part.trim(),dash=/[—–]$/u.test(t),question=/\?$/.test(t),exclaim=/!$/.test(t),formula=/умножить|равно|в квадрате|в кубе|корень из|коэффициент|числитель|знаменатель/iu.test(t);
 const supportive=/^(?:ничего страшного|не переживай|давай попробуем|давай разбер)/iu.test(t),bright=/^(?:привет|здравствуй|отлично|здорово|молодец|пожалуйста|я здесь)/iu.test(t);return {text:dash?t.replace(/\s*[—–]$/u,','):t,pause:dash?350:question?280:exclaim?180:/[:;]$/.test(t)?215:/,$/.test(t)?140:160,pitch:formula?.87:question?.91:bright?.91:supportive?.87:.89,tempo:formula?1.07:supportive?1.09:bright||exclaim?1.16:1.13};}

let voiceReplyContext=null;
let lastStudyReading='';
function show(text,auto=true){lastStudyReading='';last=guardOutputText(text)?starGrammar(cleanFemale(text)):'Не удалось подобрать безопасное объяснение. Попробуй другую тему.';answer.innerHTML=academyMath15(last);if(selected&&allowedRule(selected)){
 const rule=lookup(selected),formula=rule&&knowledgeFormula(rule),visuals=rule&&visualForRule(selected);
 if(formula||visuals){
   const detail=document.createElement('details');
   detail.className='sv-learning-details';
   detail.innerHTML='<summary>Формула и наглядные материалы</summary>'+
     (formula?'<div class="sv-math-card">'+academyMath15(formula)+'</div>':'')+
     (visuals?'<div class="sv-visuals">'+visuals+'</div>':'');
   answer.append(detail);
 }
}chatBody.scrollTop=0;if(auto&&(voiceReplyContext||talk||el('svAuto').checked)){
 const ctx=voiceReplyContext;
 voiceReplyContext=null;
 const task=speak(last,ctx), turn=voiceTurn;void task.finally(()=>{if(turn===voiceTurn&&talk)resumeTalk()})}else if(talk){endTalk();stopAudio();}}
function resetContext(){lessonHelp=null;starDialog=null;selected='';candidates=[];gradePending=0;step=0;choices.replaceChildren();}
function close(keepModel=false,instant=false){
 const immediate=instant||document.hidden||panel.hidden;
 if(!immediate&&panel.classList.contains('sv-closing'))return;
 const restoreFocus=panel.contains(document.activeElement);
 endTalk();stopAudio();opened=false;pausePack();auroraCancelLoad();auroraManual=false;
 if(keepModel!==true)freeModel();
 closeAudioContext();
 const finish=()=>{
  panel.hidden=true;
  backdrop.hidden=true;
  input.blur();
  panel.inert=true;
  panel.classList.remove('sv-closing');
  launcher.setAttribute('aria-expanded','false');
  input.value='';answer.textContent='';last='';packUI();resetContext();
  if(restoreFocus&&!instant&&!document.hidden&&!launcher.hidden)launcher.focus({preventScroll:true});
  releaseStarPage();
 };
 if(immediate){
  stopStarMotion();
  finish();
 } else {
  panel.classList.add('sv-closing');
  animateStarChat(false,finish);
 }
}
function sync(){if(blocked()||!consent.accepted){if(opened)close(false,true);el('svOpen').hidden=true;return}if(lessonHelp&&!currentLessonHelp()){resetContext();show('Урок изменился. Открой Звёздочку заново, чтобы разобрать текущее задание.',false)}if(lastGrade!==profileGrade()){lastGrade=profileGrade();if(opened){endTalk();stopAudio();resetContext();input.value='';show(lastGrade?`Теперь доступны темы до ${starGrade(lastGrade,'gen')} класса. Чем помочь?`:'В каком ты классе?',false)}}}
function open(){
 if(blocked()||!consent.accepted)return;
 stopRuleVoice();
 const anchor=launcher.getBoundingClientRect();
 watchMicPermission();
 opened=true;
 lockStarPage();
 panel.inert=false;
 panel.hidden=false;
 backdrop.hidden=false;
 starChatLayout();
 alignStarMotion(anchor);
 launcher.setAttribute('aria-expanded','true');
 animateStarChat(true,()=>{});
 panel.focus({preventScroll:true});
 lastGrade=profileGrade();applyVoicePrefs();refreshTts();packUI();
 if(!openLessonHelp())show(lastGrade?`Привет! Ты учишься в ${starGrade(lastGrade,'pre')} классе. Какую тему разберём сегодня?`:'Привет! В каком ты классе? Скажи, например, «я в четвёртом классе», или выбери его в меню.',false);
 if(currentRuleVoiceScope())option('Озвучить открытое правило',()=>request('Озвучь правило'));
 void prepareAll();
}
function option(label,fn){let b=document.createElement('button');b.type='button';b.className='btn';if(['Правило','Пример','По шагам','Практика'].includes(label))b.classList.add('sv-short');b.textContent=label;b.addEventListener('click',()=>{if(!ready())return;stopAudio();fn()});choices.append(b)}

// The floating tutor follows the exact lesson without navigating or replacing its exercise.
let lessonHelp=null;
function currentLessonHelp(){
 let h=lessonHelp;
 return h&&page==='lesson'&&active===h.id&&mode===h.mode&&exerciseSeed===h.seed&&
   (!h.task||exercise===h.task&&!feedback)&&allowedRule(h.id)?h:null;
}
function openLessonHelp(){
 if(page!=='lesson'||!lookup(active)||!allowedRule(active))return false;
 let task=['train','apply'].includes(mode)&&exercise&&!feedback?exercise:null;
 lessonHelp={id:active,mode,seed:exerciseSeed,task,similar:null,hint:0,example:0,lastExplanation:null};
 selected=active;
 show(task?`Текущее задание.\n${task.text}\nС чего начнём?`:`Открыта тема «${lookup(active).name}». Что разберём?`,false);
 lessonHelpButtons();
 return true;
}
function lessonHelpButtons(){
 choices.replaceChildren();
 let h=currentLessonHelp();
 if(!h)return;
 if(LESSON_STEP_TOPICS.has(h.id))option('Проверить шаг',()=>lessonCheckStep(''));
 if(h.lastExplanation?.step)option('Почему этот шаг?',()=>lessonHelpFollow('почему этот шаг'));
 if(h.similar){
   option('Подсказка',()=>lessonHelpReply('hint'));
   option('Проверить ответ',()=>{input.value='Проверь ответ ';input.focus()});
   option('К текущему уроку',()=>{h.similar=null;h.hint=0;h.lastExplanation=null;starDialog=null;show(h.task?h.task.text:lookup(h.id).name);lessonHelpButtons()});
   return;
 }
 if(h.task){
   option('Подсказка',()=>lessonHelpReply('hint'));
   option('Проверить ответ',()=>{input.value='Проверь ответ ';input.focus()});
   option('Показать разбор',()=>lessonHelpReply('solution'));
 }else{
   option('Правило',()=>lessonHelpReply('explain'));
   option('Пример',()=>request('пример'));
   option('По шагам',()=>lessonHelpReply('hint'));
 }
 option('Похожее задание',()=>lessonHelpReply('similar'));
}
function lessonHelpReply(intent,value=''){
 let h=currentLessonHelp();
 if(!ready()||!h)return false;
 starDialog=null;
 let r=lookup(h.id),k=KNOWLEDGE_061[h.id]||{},text,step='';
 let task=h.similar||h.task;
 if(h.task&&!h.similar&&['hint','solution','check'].includes(intent)&&state.last?.id===h.id&&state.last.seed===h.seed&&!hintCount){
   hintCount=1;
   state.last.hints=hintCount;
   save();
 }
 if(intent==='check'){
   text=check(task,value)?'Верно! Ответ совпадает с заданием.':'Ответ пока не совпадает. Проверь вычисления и попробуй ещё раз.';
 }else if(intent==='similar'){
   // Try nearby seeds first so indexed banks can advance to another variant.
   for(let i=1;i<=12;i++){
     let candidate=makeDifficulty(h.id,(h.seed+i)>>>0,practiceLevel);
     if(candidate.text&&candidate.text!==h.task?.text&&candidate.text!==h.similar?.text){h.similar=candidate;h.hint=0;break}
   }
   text=h.similar?`Похожее задание.\n${h.similar.text}\nНапиши «Проверь ответ» и свой результат.`:'В этой теме пока нет другого варианта задания.';
 }else if(intent==='solution'&&task){
   text=[task.solution,`Ответ: ${task.answer}`].filter(Boolean).join('\n');
 }else if(intent==='hint'){
   let steps=k.steps||[];
   if(task&&h.hint===0&&task.hint){
     text=step=task.hint;
     h.hint++;
   }else{
     let i=h.hint-(task?.hint?1:0);
     text=steps[i]?`Шаг по правилу: ${steps[i]}`:task?'Других подсказок нет. Можно попросить показать разбор.':'Других шагов нет. Можно посмотреть пример.';
     if(steps[i]){step=steps[i];h.hint++}
   }
 }else if(intent==='example'){
   let examples=k.examples||[],e=examples.length?examples[h.example%examples.length]:null;
   if(e)h.example++;
   text=e?[e.question,e.solution||e.answer,e.solution&&e.answer?'Ответ: '+e.answer:''].filter(Boolean).join('\n'):'Разобранный пример для этой темы пока не добавлен.';
 }else{
   text=(intent==='why'?k.why:k.meaning)||k.meaning||r.theory||'Открой правило в текущем уроке.';
 }
 if(guardOutputText(text)){
   if(step||['example','solution','explain','why'].includes(intent))h.lastExplanation={text,step};
   else if(intent==='similar'&&h.similar)h.lastExplanation=null;
 }
 show(text);
 lessonHelpButtons();
 return true;
}
// Reasons are tied to the wording of a known step, so edits to the lesson cannot shift them by index.
const LESSON_STEP_REASONS={
 f01:[
   [/^(?:найди (?:нод|общий делитель))/, 'Общий делитель подходит для обоих чисел. Если взять наибольший общий делитель, дробь сократится сразу до несократимой.'],
   [/^(?:раздели|числитель и знаменатель дроби можно разделить)/, 'Мы делим числитель и знаменатель на одно и то же ненулевое число. Их отношение остаётся прежним.']
 ],
 f02:[
   [/^найди общий знаменатель/, 'Знаменатель задаёт размер доли. Сначала выражаем обе дроби в долях одного размера, чтобы эти доли можно было сложить или вычесть.'],
   [/^домножь числители и знаменатели/, 'В каждой дроби умножаем числитель и знаменатель на один и тот же ненулевой множитель. Значение дроби сохраняется, а знаменатели становятся одинаковыми.'],
   [/^(?:сложи|складывай) .+числител/, 'Числитель считает количество долей. Мы складываем или вычитаем это количество, а размер каждой доли остаётся прежним.']
 ],
 e03:[
   [/^перенеси .+(?:знак|знаки)/, 'Чтобы убрать слагаемое из одной части, прибавляем противоположное слагаемое к обеим частям. Например, из обеих частей равенства x + 3 = 7 вычитаем 3 и получаем x = 7 − 3.'],
   [/^раздели обе части на коэффициент/, 'Деление обеих частей на один и тот же ненулевой коэффициент оставляет равенство верным и выделяет x.']
 ],
 m03:[
   [/^определи (?:тип пары|пару) углов/, 'Тип пары подсказывает, какое свойство применить. При параллельных прямых соответственные и накрест лежащие углы равны, а сумма односторонних равна 180°.']
 ]
};
function lessonHelpFollow(n){
 let h=currentLessonHelp();
 if(!ready()||!h)return false;
 let prior=h.lastExplanation;
 let repeat=/^(?:повтори|повтори (?:этот|последний) шаг)$/.test(n);
 let specific=/^почему (?:здесь|тут) (?:минус|плюс)$/.test(n);
 let text;
 if(!prior){
   text='Сначала открой подсказку или пример. Тогда я смогу вернуться к показанному объяснению.';
 }else if(repeat){
   text=prior.text;
 }else if(prior.step){
   let reasons=LESSON_STEP_REASONS[h.id]||[];
   let match=reasons.find(([pattern])=>pattern.test(safeNormalize(prior.step)));
   let signStep=h.id==='e03'&&/^перенеси /.test(safeNormalize(prior.step));
   let reason=match&&(!specific||signStep)?match[1]:'Напиши, какое действие или выражение в этом шаге нужно объяснить.';
   text=`Последний шаг: ${prior.step}\n${reason}`;
 }else{
   text='В последнем объяснении может быть несколько действий. Какое выражение или действие нужно разобрать?';
 }
 show(text);
 lessonHelpButtons();
 return true;
}
const LESSON_STEP_TOPICS=new Set(['f01','f02','f03','f04','f06','e03']);
function lessonStepExpression(raw){
 let expr=raw.trim().toLowerCase().replace(/х/g,'x').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/[:÷]/g,'/').replace(/,/g,'.');
 if(/\d\s+\d/.test(expr))throw Error('Запиши смешанное число в виде суммы в скобках, например (1+1/2).');
 expr=expr.replace(/\s+/g,'');
 if(expr.includes('/')&&/\/\d+(?:\.\d+)?(?:x|\()|\)(?:x|\()/.test(expr))throw Error('Поставь скобки в делении и укажи знак умножения явно.');
 return mparse(expr);
}
function lessonStepEquation(raw){
 let sides=raw.split('=');
 if(sides.length!==2)throw Error('Запиши по одному знаку равенства в каждом уравнении.');
 let left=lessonStepExpression(sides[0]),right=lessonStepExpression(sides[1]);
 if(left[2][0]||right[2][0])throw Error('Здесь можно проверить только линейные уравнения.');
 return mpadd(left,right.map(mneg));
}
function lessonStepFeedback(value,linear){
 try{
   if(value.length>150||!/^[0-9xхXХ()+*/^.=<>→\s,−–×·:÷-]+$/u.test(value)){
     return 'Такую запись я пока не могу проверить. Сравни этот шаг с разбором в уроке.';
   }
   let parts=value.split(/\s*(?:→|=>|->)\s*/);
   if(!linear&&parts.length===1)parts=value.split('=');
   if(parts.length!==2||parts.some(part=>!part.trim())){
     return linear?'Запиши два уравнения через →. Например: 2x + 3 = 7 → 2x = 4.':'Запиши выражение до и после шага через =. Например: 6/8 = 3/4.';
   }
   if(!linear){
     if(/[xх]/iu.test(value))return 'В этом уроке можно сравнить числовые выражения с дробями.';
     let [a,b]=parts.map(part=>lessonStepExpression(part)[0]);
     return mstr(a)===mstr(b)?'Шаг верный. Значение выражения сохранилось.':'Значение изменилось. Проверь вычисления, а если сокращаешь дробь, раздели числитель и знаменатель на одно и то же ненулевое число.';
   }
   let [[c1,b1],[c2,b2]]=parts.map(lessonStepEquation);
   if(!b1[0]||!b2[0]){
     if(!b1[0]&&!b2[0]&&Boolean(c1[0])===Boolean(c2[0])){
       return c1[0]?'Шаг равносильный. Оба уравнения не имеют решений.':'Шаг равносильный. Оба равенства верны при любом x.';
     }
   }else if(c1[0]*b1[1]*b2[0]*c2[1]===c2[0]*b2[1]*b1[0]*c1[1]){
     return 'Шаг равносильный. Оба уравнения имеют один и тот же корень.';
   }
   return 'Шаг неравносильный. Проверь, что ты выполнил одно и то же допустимое действие с обеими частями уравнения.';
 }catch(error){
   return 'Не могу проверить этот шаг. '+error.message;
 }
}
function lessonCheckStep(value){
 let h=currentLessonHelp();
 if(!ready()||!h||!LESSON_STEP_TOPICS.has(h.id))return false;
 let linear=h.id==='e03';
 if(!value){
   show(linear?'Введи два уравнения через → или ->. Например: 2x + 3 = 7 → 2x = 4.':'Введи выражение до и после шага. Например: 6/8 = 3/4.',false);
   input.value='Проверь шаг ';
   input.focus();
 }else{
   if(h.task&&!h.similar&&state.last?.id===h.id&&state.last.seed===h.seed&&!hintCount){
     hintCount=1;
     state.last.hints=hintCount;
     save();
   }
   show(lessonStepFeedback(value,linear));
 }
 lessonHelpButtons();
 return true;
}
// Reviewed explanations and self-checks for the first conversational topics.
const STAR_DIALOG_TOPICS={
 f01:{
   simple:'Чтобы сократить дробь, раздели верхнее и нижнее числа на один и тот же общий делитель. Количество остаётся прежним.',
   example:'Сократим 12/18. Числа 12 и 18 делятся на 6. Получаем 12 : 6 = 2 и 18 : 6 = 3, поэтому 12/18 = 2/3.',
   clarify:'Ты спрашиваешь, почему делим на 6, или откуда взялся знаменатель 3?',
   details:[
     [/^(?:(?:почему|зачем) (?:именно )?(?:делим )?на |почему (?:именно )?)(?:6|шесть)$|^(?:про )?(?:общий )?делитель$/,'Шесть — наибольший общий делитель 12 и 18. Поэтому за одно деление получаем несократимую дробь. Можно сначала разделить на 2, а потом на 3.'],
     [/^(?:про )?знаменател[ья]$|^(?:откуда|почему)(?: взялся)? (?:знаменатель )?(?:3|три)$/,'Знаменатель был 18. Его тоже делим на 6, поэтому под чертой получается 3.']
   ],
   error:'При сокращении нужно делить оба числа на один и тот же делитель. Если разделить только числитель, значение дроби изменится.',
   quiz:{text:'Сократи 10/15 до несократимой дроби.',answer:'2/3',kind:'reduced',spoken:['две третьих','две трети'],hint:'И 10, и 15 делятся на 5.'}
 },
 f02:{
   simple:'Сложи количество долей одинакового размера. Если доли разные, сначала приведи дроби к общему знаменателю.',
   example:'Сложим 1/2 и 1/3. Половина — это 3/6, треть — это 2/6. Вместе получается 5/6.',
   clarify:'Разобрать, почему знаменатель 6, или почему сверху получилось 5?',
   details:[
     [/^(?:про )?(?:общий )?знаменатель$|^почему (?:именно )?(?:6|шесть)$/,'Шесть делится и на 2, и на 3, поэтому обе дроби можно записать в шестых долях.'],
     [/^(?:про )?числитель$|^почему (?:именно )?(?:5|пять)$/,'В первой дроби три шестых, во второй две шестых. Складываем 3 + 2 и получаем 5 шестых.']
   ],
   error:'Знаменатели складывать нельзя. Они обозначают размер доли. Сначала сделай этот размер одинаковым, затем сложи числители.',
   quiz:{text:'Сложи 1/4 + 1/4.',answer:'1/2',spoken:['одна вторая','половина'],hint:'Сложи числители. Знаменатель пока оставь 4.'}
 },
 p01:{
   simple:'Процент — одна сотая. Чтобы найти несколько процентов от числа, найди одну сотую этого числа и умножь на число процентов.',
   example:'Найдём 15% от 200. Один процент — это 200 : 100 = 2. Тогда 15% — это 2 · 15 = 30.',
   clarify:'Ты про деление на 100 или про умножение на 15?',
   details:[
     [/^почему (?:именно )?(?:делим )?на (?:100|сто)$|^(?:про )?деление$/,'Сто процентов составляют целое. Направление здесь — от целого к одному проценту, поэтому 200 делим на 100.'],
     [/^почему (?:именно )?(?:умножаем )?на (?:15|пятнадцать)$|^(?:про )?умножение$/,'Мы нашли один процент. Нужно взять 15 таких частей, поэтому умножаем 2 на 15.']
   ],
   error:'Помни, что 15% означает 15/100. Если умножить исходное число просто на 15, результат окажется в сто раз больше нужного.',
   quiz:{text:'Найди 10% от 80.',answer:'8',spoken:['восемь'],hint:'Десять процентов — десятая часть числа.'}
 },
 p02:{
   simple:'Если знаешь, сколько составляют несколько процентов, сначала найди один процент. Потом умножь его на 100, чтобы получить целое.',
   example:'Двадцать процентов числа равны 10. Тогда один процент равен 10 : 20 = 0,5. Всё число равно 0,5 · 100 = 50.',
   clarify:'Ты про деление на 20 или про умножение на 100?',
   details:[
     [/^почему (?:именно )?(?:делим )?на (?:20|двадцать)$|^(?:про )?деление$/,'Десять — это значение сразу двадцати процентов. Делим на 20, чтобы узнать значение одного процента.'],
     [/^почему (?:именно )?(?:умножаем )?на (?:100|сто)$|^(?:про )?умножение$/,'Целое — это сто процентов, поэтому берем найденное значение одного процента сто раз.']
   ],
   error:'Известная величина относится только к части числа. Чтобы восстановить целое, сначала определи один процент.',
   quiz:{text:'Двадцать процентов числа равны 6. Чему равно всё число?',answer:'30',spoken:['тридцать'],hint:'Раздели 6 на 20, чтобы найти один процент.'}
 },
 e03:{
   simple:'Уравнение похоже на весы. Если сделать одно и то же с обеими частями, равенство сохранится. Делить можно только на ненулевое число.',
   example:'Решим 2x + 3 = 7. Вычтем 3 из обеих частей, получим 2x = 4. Разделим обе части на 2, получим x = 2.',
   clarify:'Разобрать, почему вычитаем 3, или почему делим на 2?',
   details:[
     [/^почему (?:здесь |тут )?минус$|^почему вычитаем (?:3|три)$|^(?:про )?вычитание$/,'Слева прибавлено 3. Вычитаем 3 из обеих частей, чтобы убрать это слагаемое и сохранить равенство.'],
     [/^почему (?:именно )?(?:делим )?на (?:2|два)$|^(?:про )?деление$/,'При x стоит множитель 2. Делим на 2 обе части, и слева остаётся один x.']
   ],
   error:'При переносе слагаемого важно сохранить равенство. Например, чтобы убрать +3 слева, вычти 3 и слева, и справа.',
   quiz:{text:'Найди x, если 3x + 2 = 14.',answer:'4',spoken:['четыре','икс равен четырем','икс равно четыре'],hint:'Сначала вычти 2 из обеих частей.'}
 }
};
let starDialog=null;
function starDialogRequest(q,n){
 const lesson=currentLessonHelp();
 const id=lesson?.id||selected;
 const material=allowedRule(id)?STAR_DIALOG_TOPICS[id]:null;
 const phrase=n.replace(/[,!?]+/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:(?:а|можно|давай|пожалуйста|можешь) )+/,'');
 if(/^(?:я )?(?:устал[аи]?|хочу отдохнуть|нужна пауза|сделаем паузу|перерыв)$/.test(phrase)){
   show('Давай сделаем паузу. Когда будешь готов, продолжим с этого места.');
   topicButtons();
   return true;
 }
 if(!material)return false;
 if(starDialog?.id!==id)starDialog={id,example:false,quiz:false,offer:false,clarifying:false};
 const turn=starDialog;
 const reply=text=>{show(text);topicButtons();return true};
 const response=q.match(/^(?:(?:проверь (?:мой )?ответ|мой ответ)\s*[:=]?\s*(.+)|((?:x\s*=\s*)?[-+]?\d+(?:[.,/]\d+)?))$/iu);
 if(turn.quiz&&(response||material.quiz.spoken.includes(phrase))){
   const value=(response?.[1]||response?.[2]||phrase).replace(/^[xх]\s*=\s*/iu,'');
   const a=auditRat(value);
   if(material.quiz.spoken.includes(safeNormalize(value))||(a&&check(material.quiz,value))){
     turn.quiz=false;
     return reply('Верно! Самопроверка пройдена. Можем разобрать пример или взять задание из урока.');
   }
   return reply(a?'Пока не совпадает. '+material.quiz.hint:'Назови или введи числовой ответ на самопроверку.');
 }
 if(turn.example){
   const detail=material.details.find(([pattern])=>pattern.test(phrase));
   if(detail){turn.clarifying=false;return reply(detail[1])}
   if(turn.clarifying&&/^(?:первое|второе|первый|второй|1|2)$/.test(phrase)){
     turn.clarifying=false;
     return reply(material.details[/^(?:перв|1)/.test(phrase)?0:1][1]);
   }
   if(/^(?:почему|почему так|почему (?:здесь|тут) (?:так|это число)|откуда (?:это|это число)|зачем (?:это|так))$/.test(phrase)){turn.clarifying=true;return reply(material.clarify)}
 }
 if(/^(?:проверь меня|самопроверка|дай (?:вопрос|задачу) для самопроверки|хочу проверить себя|я попробую)$/.test(phrase)
   ||(!lesson?.task&&!lesson?.similar&&/^(?:еще (?:одну|одно)|еще одно задание)$/.test(phrase))){
   turn.quiz=true;turn.example=false;turn.offer=false;
   return reply('Попробуй сам. '+material.quiz.text+' Назови ответ или напиши «Мой ответ» и число.');
 }
 if((lesson?.task||lesson?.similar)&&/^еще (?:одну|одно)$/.test(phrase)){
   return lessonHelpReply('similar');
 }
 if(turn.offer&&phrase==='нет'){
   turn.offer=false;
   return reply('Хорошо. Можем продолжить с этого места, когда захочешь.');
 }
 if(/^(?:другой пример|покажи другой пример|еще пример|еще один пример)$/.test(phrase)){
   if(lesson)return lessonHelpReply('example');
   follow('пример');
   return true;
 }
 if(/^(?:типичная ошибка|в чем обычно ошибаются|какие (?:тут |здесь )?ошибки|где можно ошибиться)$/.test(phrase))return reply(material.error);
 if(/^(?:пример|покажи пример|дай пример|приведи пример|на примере|на простом примере|покажи на простом примере)$/.test(phrase)
   ||(turn.offer&&/^(?:да|хочу|покажи)$/.test(phrase))){
   turn.quiz=false;turn.example=true;turn.offer=false;turn.clarifying=false;
   return reply(material.example+' Если какой-то шаг непонятен, спроси о нём.');
 }
 if(/^(?:попроще|проще|объясни (?:проще|иначе|другими словами|простыми словами)|я (?:все равно )?(?:не понял[а]?|не понимаю|запутал(?:ся|ась))|не понимаю|другими словами)$/.test(phrase)){
   if(lesson?.lastExplanation?.step&&!turn.example)return lessonHelpFollow('почему этот шаг');
   turn.offer=true;
   return reply(material.simple+' Хочешь пример?');
 }
 return false;
}

function lessonHelpRequest(q,n){
 let h=currentLessonHelp();
 if(!h)return false;
 let step=q.match(/^(?:проверь|проверить) (?:мой )?шаг(?:\s*:\s*|\s+|$)(.*)$/iu);
 if(step&&lessonCheckStep(step[1].trim()))return true;
 n=n.replace(/^(?:а |можно )+/,'');
 if(/^(?:почему(?: так| этот шаг| (?:здесь|тут) (?:минус|плюс))?|откуда (?:это|эта формула)|попроще|проще|объясни (?:проще|иначе|этот шаг|еще раз|другими словами)|повтори(?: (?:этот|последний) шаг)?)$/.test(n))return lessonHelpFollow(n);
 if(h.task||h.similar){
   let m=q.match(/^(?:проверь(?:\s+(?:мой\s+)?ответ)?|мой ответ)\s*[:=]?\s*(.+)$/iu);
   if(/^(?:проверь(?: (?:мой )?ответ)?|мой ответ)[: ]*$/.test(n)){show('Напиши «Проверь ответ» и свой результат.');return true}
   if(m&&/[\d\p{L}]/u.test(m[1]))return lessonHelpReply('check',m[1].trim());
   if(/^(?:покажи (?:решение|разбор)|разбор|решение)$/.test(n))return lessonHelpReply('solution');
 }
 if(/^(?:дай |покажи )?(?:похожее|еще одно) задание$/.test(n))return lessonHelpReply('similar');
 if(!safeFollow(q)&&!/^(?:подсказка|дай подсказку|по шагам|правило)$/.test(n))return false;
 if(/пример/.test(n))return lessonHelpReply('example');
 if(/почему|откуда/.test(n))return lessonHelpReply('why');
 if(/шаг|дальше|подсказк|как решить/.test(n))return lessonHelpReply('hint');
 return lessonHelpReply('explain');
}
function navTo(dest){if(!ready()||!profileGrade())return false;lessonHelp=null;starDialog=null;if(dest==='rules'){newAction('gradeRules','');return true}if(dest==='practice'){currentTrack='';group='';search='';}go(dest);return true;}
async function topic(id,kind='theory'){
 if(!ready()||!allowedRule(id)||!lookup(id))return;
 if(!educationReady([id])){
  const requestEpoch=epoch;
  show('Загружаю материалы темы…',false);
  try{await educationPrepare(educationGrades([id]),()=>{});}
  catch{if(requestEpoch===epoch&&ready())show('Для этой темы сначала нужно скачать материалы её класса в настройках.',false);return;}
  if(requestEpoch!==epoch||!ready()||!allowedRule(id))return;
 }
let r=lookup(id);if(!guardOutputText(r.name)){show('Не удалось открыть тему.');return}resetContext();selected=id;currentTrack='';openLesson(id,kind);let k=KNOWLEDGE_061[id]||{};let def=k.meaning||r.theory;let text=kind==='train'?`Открыла практику по теме «${r.name}». Попробуй решить задание.`:`Нашла! Давай разберём тему «${r.name}». ${def||''}`;show(text);topicButtons();}
function topicButtons(){if(currentLessonHelp()){lessonHelpButtons();return}choices.replaceChildren();if(!selected||!allowedRule(selected))return;option('Правило',()=>topic(selected));option('Пример',()=>request('пример'));option('По шагам',()=>follow('следующий шаг'));option('Практика',()=>topic(selected,'train'));}
function follow(q){let r=lookup(selected);if(!r||!allowedRule(r.id)){show('Сначала назови тему, которую хочешь разобрать.');return}let k=KNOWLEDGE_061[r.id]||{}, n=safeNormalize(q), e=k.examples?.[0], steps=k.steps||[];if(/пример|решение/.test(n)){show(e?`Пример по теме «${r.name}».\n${e.question}\n${e.solution||e.answer||''}`:'Открыла правило. Пример можно найти в учебной карточке.');}else if(/следующ|дальше|подроб|шаг|как (?:ее|его|их)/.test(n)){if(steps.length){let i=Math.min(step,steps.length-1);show(`Шаг ${starCardinal(i+1)} из ${starCase(String(steps.length),'gen')||steps.length}. ${steps[i]}`);step=Math.min(step+1,steps.length-1)}else show(k.meaning||r.theory)}else if(/почему/.test(n)){show(k.why||k.meaning||r.theory)}else{show(k.meaning||r.theory)}topicButtons();}
function parseGrade(q){let n=safeNormalize(q).trim().replace(/[.!?]+$/,'');let m=n.match(/^(?:я\s+)?(?:учусь\s+)?(?:в\s+)?(1[01]|[1-9]|первом|втором|третьем|четвертом|пятом|шестом|седьмом|восьмом|девятом|десятом|одиннадцатом|первый|второй|третий|четвертый|пятый|шестой|седьмой|восьмой|девятый|десятый|одиннадцатый)(?:[- ]?(?:м|ом|й))?\s*(?:класс[еа]?)?$/);if(!m)return 0;let a=['перв','втор','трет','четверт','пят','шест','седьм','восьм','девят','десят','одиннадцат'];return Number(m[1])||a.findIndex(x=>m[1].startsWith(x))+1;}
function proposeGrade(g){gradePending=g;choices.replaceChildren();show(`Выбран ${starGrade(g)} класс. Всё верно? Подтверди выбор, и я настрою учебное меню.`);option(`Подтвердить ${starGrade(g)} класс`,()=>{if(gradePending!==g)return;resetContext();newAction('gradeSet',String(g));lastGrade=profileGrade();show(`Готово! Ты учишься в ${starGrade(g,'pre')} классе. Какую тему хочешь изучить?`)});option('Отмена',()=>{resetContext();show('Выбор класса отменён.')});}
const routes=[[/^(?:открой|покажи)\s+(?:геометрию|лабораторию фигур|геометрическую лабораторию)$/,'geometry24','геометрическую лабораторию'],[/^(?:открой|покажи|перейди (?:в|на))\s+(?:главную|главная|домой)$/,'home','главную'],[/^(?:открой|покажи)\s+(?:учебу|учебную базу|уроки)$/,'academy','учебную базу'],[/^(?:открой|покажи)\s+(?:правила|библиотеку правил)$/,'rules','библиотеку правил'],[/^(?:открой|покажи)\s+(?:практику|тренажер)$/,'practice','практику'],[/^(?:открой|покажи)\s+(?:мой )?прогресс$/,'progress','прогресс'],[/^(?:открой|покажи)\s+(?:экзамены|впр|огэ|егэ)$/,'examHub','доступные экзамены'],[/^(?:открой|покажи)\s+мастерскую$/,'masterHub','мастерскую'],[/^(?:открой|покажи)\s+игры$/,'games','игры']];
function starAddress(raw){let q=String(raw||'').trim(),named=false;let p=/^(?:(?:привет|здравствуй|здравствуйте|эй)\s*[,!:.–—-]?\s+)?зв[её]зд(?:очка|а)(?=$|[\s,!.?:–—-])/iu;if(p.test(q)){named=true;q=q.replace(p,'').replace(/^[\s,!.?:–—-]+/u,'').trim();}else{let t=/[,\s]+зв[её]зд(?:очка|а)[!.?\s]*$/iu;if(t.test(q)){named=true;q=q.replace(t,'').trim();}}return {q,named};}
function request(raw){if(!ready())return;stopAudio();input.value='';let q=typeof raw==='string'?raw.trim():'';if(!q||q.length>500){show('Напиши короткий вопрос по математике.');return}let n=safeNormalize(q).trim().replace(/[.!?]+$/,'');if(guardDenied(q)){resetContext();if(/не хочу жить|хочу умереть|убить себя|навредить себе|суицид|самоубий/.test(n)){show('Если тебе сейчас небезопасно, обратись к взрослому, которому доверяешь. При непосредственной опасности попроси взрослого вызвать экстренную помощь.',false)}else show('Я помогаю с математикой. Не сообщай личные данные и не отправляй неподходящие запросы.');return}let address=starAddress(q);if(address.named){q=address.q;if(!q){show('Я здесь! Какую тему хочешь разобрать?');return}n=safeNormalize(q).trim().replace(/[.!?]+$/,'');}if(/^(?:закрой наставницу|выключи голос|заверши разговор|закончим разговор|хватит|стоп|до свидания|пока)$/.test(n)){endTalk();stopAudio();show('До встречи! Микрофон выключен.',false);return}let social=starSocial(q);if(social){show(social);topicButtons();return}if(candidates.length&&/^(?:первый|второй|третий|четвертый|[1-4])(?: вариант| тема)?$/.test(n)){let i=Number(n[0])||['первый','второй','третий','четвертый'].findIndex(x=>n.startsWith(x))+1;let r=candidates[i-1];if(r){topic(r.id);return}}let g=parseGrade(q);if(g&&(!profileGrade()||/класс/.test(n))){proposeGrade(g);return}if(!profileGrade()){show('Сначала выбери школьный класс.');return}gradePending=0;if(requestStudyReading(q)||starDialogRequest(q,n)||lessonHelpRequest(q,n))return;choices.replaceChildren();if(/^(?:закрой наставницу|выключи голос|заверши разговор|до свидания|пока)$/.test(n)){close();return}if(safeGreeting(q)){show(/^спасибо/.test(n)?'Пожалуйста! У тебя всё получится.':/^как дела/.test(n)?'Готова к занятиям! Какую тему разберём?':'Привет! Чем помочь с математикой?');topicButtons();return}if(/^(?:что (?:мне )?повторить|мои ошибки|что мне учить|посоветуй тему)$/.test(n)){let rs=mentorRecommendations().filter(r=>r&&allowedRule(r.id)&&guardOutputText(r.name));if(!rs.length){show('Пока нет достаточных данных об ошибках. Выбери тему в учебной базе.');return}show('По результатам твоих заданий предлагаю повторить эти темы.');rs.forEach(r=>option(r.name,()=>topic(r.id)));return}for(let [re,d,label] of routes){if(re.test(n)){if(d==='practice'&&selected&&allowedRule(selected))topic(selected,'train');else if(navTo(d))show('Открыла '+label+'.');return}}if(selected&&safeFollow(q)&&!chatSearch(q).length){follow(q);return}if(!guardInput(q)){let intent=mind21Older(q);show(intent.length&&intent.every(id=>!allowedRule(id))?'Эта тема в нашей базе относится к '+Math.min(...intent.map(id=>gradeByRule.get(id)||11))+' классу. Сейчас доступны темы твоего класса и предыдущих лет.':STAR_UNKNOWN);if(currentLessonHelp())lessonHelpButtons();return}let requested=starAlgebraIntent(q);if(requested.length===1&&allowedRule(requested[0])&&!/[=<>≤≥]|\d+\s*[+−*/]/u.test(q)){topic(requested[0],/^(?:открой|покажи)\s+практику/u.test(n)?'train':'theory');return}let calc=mentorSolve(q);if(calc){resetContext();if((calc.type==='quadratic'&&profileGrade()<8)||(calc.type==='linear'&&profileGrade()<6)){show('Этот тип уравнений относится к старшим классам. Выбери тему своего класса.');return}if(calc.type==='unsupported'){show(calc.message);return}show((calc.steps||[]).join('\n')+'\nОтвет: '+calc.answer);return}let rs=chatSearch(q).filter(r=>allowedRule(r.id)&&guardOutputText(r.name));if(!rs.length){resetContext();show('Не нашла правило для твоего класса. Уточни тему.');return}let exact=rs.find(r=>mn(r.name)===mn(q)||mn(q).includes(mn(r.name)));if(exact||rs.length===1){topic((exact||rs[0]).id);return}resetContext();candidates=rs.slice(0,4);show('Нашла несколько подходящих тем. Выбери нужную, чтобы я не ошиблась.');candidates.forEach((r,i)=>option(`${i+1}. ${r.name}`,()=>topic(r.id)));}
// RC13: local Vosk assets only. No Web Speech recognition or network fallback.
const packAllowed=()=>canPrepare()&&(consent.voice||packagesDialog.open||settingsVoiceInstall);
const ASSET_BASE=new URL('./voice/',location.href), ROOT_ASSET_BASE=new URL('./',location.href), MODEL_URL=new URL('model.tar.gz',ASSET_BASE).href; let SCRIPT_URL=new URL('vosk-local.js',ASSET_BASE).href, partURLs=new Map();
const VCACHE='zvezda-voice-rc13.3-'+encodeURIComponent(new URL('./',location.href).href);
let packState='unknown',packNote='',packPending=false,packStarted=0,packClock=null,packProgress=0,packTotal=0,packChecking=false,packGeneration=0,packAbort=null,assetInfo=null,voskModel=null,localAudio=null,scriptPromise=null;
function packUI(){let ok=packAllowed(),busy=packPending;let labels={unknown:'Ещё не проверена',checking:'Проверяю файлы…',downloadable:'Готова к загрузке',saved:'Сохранено офлайн',downloading:'Загружаю модель…',initializing:'Запускаю локальный движок…',available:'Модель готова',missing:'Не удалось проверить модель',error:'Ошибка подготовки',unavailable:'Голос недоступен'};el('svPack').dataset.state=ok?packState:'unknown';el('svPackStatus').textContent=ok?(labels[packState]||labels.unknown):'Голос выключен';el('svPackDetail').textContent=ok?(packNote||'Модель загружается с сайта ЗВЕЗДЫ. Микрофон выключен.'):'Включи голос в настройках.';el('svCheck').disabled=!ok||busy||packChecking;el('svInstall').hidden=!ok||busy||!['downloadable','error'].includes(packState)||!assetInfo;el('svPackProgress').hidden=!ok||!busy;let bar=el('svPackProgress');if(packState==='downloading'&&packTotal){bar.max=packTotal;bar.value=packProgress;}else{bar.max=1;bar.removeAttribute('value');}el('svPackTime').hidden=!ok||!busy; if(ok&&busy){let sec=Math.floor((Date.now()-packStarted)/1000);el('svPackTime').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');}if(ok&&busy&&!packClock)packClock=setInterval(packUI,1000);if((!ok||!busy)&&packClock){clearInterval(packClock);packClock=null;}}
function setPack(st,note=''){packState=st;packNote=note;packUI();}
function releaseLocal(){let a=localAudio;localAudio=null;if(!a)return;try{a.node&&(a.node.onaudioprocess=null,a.node.disconnect())}catch{}try{a.source?.disconnect()}catch{}try{a.sink?.disconnect()}catch{}try{a.stream?.getTracks().forEach(t=>t.stop())}catch{}try{a.recognizer?.remove()}catch{}}
function pausePack(){packGeneration++;packAbort?.abort();packAbort=null;packPending=false;packChecking=false;clearInterval(packClock);packClock=null;if(['checking','downloading','initializing'].includes(packState))packState='unknown';}
function freeModel(){try{voskModel?.terminate()}catch{}voskModel=null;if(packState==='available')packState='unknown';}
function capability(){return window.isSecureContext&&typeof WebAssembly==='object'&&typeof Worker==='function'&&!!window.caches&&!!crypto.subtle;}
function voiceFetch(url,signal){return fetch(url,{signal,cache:'no-cache',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});}
// RC13.6: release-pinned manifest, no separate network dependency on assets.json.
const STAR_PINNED_ASSETS=Object.freeze({"version":"vosk-browser-0.0.8/ru-0.22","model_bytes":46224959,"model_sha256":"531f06a4111b8d5db09c12de4ef716ad47e0ed96310ff29aad688971706febfe","script_sri":"sha256-BwOE9/Jg2CoUk7NljMZrtRVGLU1KdjmoQOO7CiDUsfQ=","parts":[{"file":"model.part01.bin","bytes":16000000,"sha256":"ce682671415f9a6ad3115ddb7bbf604514519f50892b7b424186754de443aefc"},{"file":"model.part02.bin","bytes":16000000,"sha256":"018c06be7a8c9c29622c563afbe231a0fb3fa66c056114ff01f45d165034bafe"},{"file":"model.part03.bin","bytes":14224959,"sha256":"61be9c639ea3027e7a2818f9bc33357758d4b18545099fae201bace31aa96f68"}],"script_file":"vosk-local.js","script_bytes":5801030});
function packFailure(message){return Error(message);}
async function probeVoiceFile(file,signal,expected,base){
 let u=new URL(file,base),r;
 try{r=await fetch(u.href,{method:'HEAD',signal,cache:'no-store',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});}
 catch(e){if(signal.aborted)throw packFailure('Проверка прервана: браузер не ответил вовремя. Повтори проверку.');throw packFailure('Не удалось проверить '+file+': '+String(e?.message||e).slice(0,200)+'. Адрес: '+u.href);}
 if(!r.ok)throw packFailure('Файл '+u.pathname+': HTTP '+r.status+'. Адрес: '+u.href);
 let type=(r.headers.get('Content-Type')||'').toLowerCase();
 if(type.includes('text/html'))throw packFailure('Вместо '+u.pathname+' сервер вернул HTML. Проверь путь и папку публикации GitHub Pages. Адрес: '+u.href);
 let len=r.headers.get('Content-Length');
 if(expected&&len&&/^\d+$/.test(len)&&!r.headers.get('Content-Encoding')&&Number(len)!==expected)throw packFailure('Неверный размер '+u.pathname+': '+len+' байт, ожидалось '+expected+'. Проверь опубликованную версию файла.');
}
async function locateVoiceFile(file,signal,expected,cache=null){
 const errors=[];
 for(const base of [ASSET_BASE,ROOT_ASSET_BASE]){
  if(signal.aborted)throw packFailure('Проверка прервана.');
  const url=new URL(file,base).href;
  try{if(cache&&await cache.match(url))return url;await probeVoiceFile(file,signal,expected,base);return url;}
  catch(e){errors.push(String(e.message||e));}
 }
 throw packFailure(file+' не найден или недоступен. '+errors.join(' | '));
}
async function readManifest(signal){
 const m=STAR_PINNED_ASSETS, cache=await caches.open(VCACHE);
 let model=await cache.match(MODEL_URL);
 if(model){let b=await model.blob();if(b.size!==m.model_bytes||await digest(b)!==m.model_sha256){await cache.delete(MODEL_URL);model=null;}}
 const [script,parts]=await Promise.all([locateVoiceFile(m.script_file,signal,m.script_bytes,cache),model?Promise.resolve([]):Promise.all(m.parts.map(async p=>[p.file,await locateVoiceFile(p.file,signal,p.bytes)]))]);
 if(signal.aborted)throw packFailure('Проверка прервана.');
 SCRIPT_URL=script;partURLs=new Map(parts);return m;
}
async function checkPack(silent=false){if(!packAllowed()||packPending||packChecking)return; if(!capability()){setPack('unavailable','Требуются HTTPS, WebAssembly и локальное хранилище. Можно учиться текстом.');return}if(voskModel){setPack('available','Локальный движок готов. Нажми «Говорить».');return}let gen=packGeneration;packChecking=true;let ctl=new AbortController();packAbort=ctl;let t=setTimeout(()=>ctl.abort(),20000);setPack('checking','Проверяю файлы модели по адресам сайта.');try{let m=await readManifest(ctl.signal);if(gen!==packGeneration||!packAllowed())return;assetInfo=m;setPack('downloadable','Файлы доступны на сайте или в локальном кэше. Библиотека: '+(SCRIPT_URL.startsWith(ASSET_BASE.href)?'папка voice':'корень сайта')+'. Модель '+(m.model_bytes/1048576).toFixed(1)+' МБ. Проверяю контрольные суммы перед запуском.');}catch(e){if(gen!==packGeneration)return;assetInfo=null;setPack('missing',(ctl.signal.aborted?'Время проверки истекло. Проверь сеть и повтори.':String(e.message||e))+' Пока доступен текст.');}finally{clearTimeout(t);if(gen===packGeneration){packChecking=false;packAbort=null;packUI();}}}
async function digest(blob){let a=new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()));return Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');}
async function prepareAssets(m,signal,valid){let c=await caches.open(VCACHE),hit=await c.match(MODEL_URL),blob;if(hit){blob=await hit.blob();if(blob.size!==m.model_bytes||await digest(blob)!==m.model_sha256){await c.delete(MODEL_URL);blob=null;}}if(!blob){let chunks=[];packProgress=0;packTotal=m.model_bytes;setPack('downloading','Начинаю загрузку модели по частям.');for(let i=0;i<m.parts.length;i++){if(!valid())throw Error('cancel');let part=m.parts[i],r=await voiceFetch((partURLs.get(part.file)||await locateVoiceFile(part.file,signal,part.bytes)),signal);if(!r.ok||!r.body)throw Error('model part '+(i+1));let reader=r.body.getReader(),pieces=[],size=0,complete=false;try{for(;;){let {done,value}=await reader.read();if(done){complete=true;break}if(!valid())throw Error('cancel');size+=value.byteLength;packProgress+=value.byteLength;if(size>part.bytes||packProgress>packTotal)throw Error('size');pieces.push(value);packNote='Часть '+(i+1)+' из '+m.parts.length+' · '+(packProgress/1048576).toFixed(1)+' / '+(packTotal/1048576).toFixed(1)+' МБ · '+Math.floor(100*packProgress/packTotal)+'%';packUI();}}finally{if(!complete)try{await reader.cancel()}catch{}}let piece=new Blob(pieces);if(size!==part.bytes||await digest(piece)!==part.sha256)throw Error('integrity');if(!valid())throw Error('cancel');chunks.push(piece);}blob=new Blob(chunks,{type:'application/gzip'});if(blob.size!==m.model_bytes||await digest(blob)!==m.model_sha256)throw Error('integrity');if(!valid())throw Error('cancel');await c.put(MODEL_URL,new Response(blob,{headers:{'Content-Type':'application/gzip','Content-Length':String(blob.size)}}));}if(!valid())throw Error('cancel');let js=await c.match(SCRIPT_URL);if(!js){js=await voiceFetch(SCRIPT_URL,signal);if(!js.ok)throw Error('script');}let jsBlob=await js.blob(),sri='sha256-'+btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',await jsBlob.arrayBuffer()))));if(sri!==m.script_sri){await c.delete(SCRIPT_URL);throw Error('integrity');}if(!await c.match(SCRIPT_URL))await c.put(SCRIPT_URL,new Response(jsBlob,{headers:{'Content-Type':'text/javascript'}}));return blob;}
function loadScript(m){if(scriptPromise)return scriptPromise;scriptPromise=new Promise((resolve,reject)=>{let script=document.createElement('script');script.src=SCRIPT_URL;script.integrity=m.script_sri;script.crossOrigin='anonymous';let t=setTimeout(()=>{script.remove();reject(Error('script timeout'))},20000);script.onload=()=>{clearTimeout(t);window.Vosk?.Model?resolve():reject(Error('Vosk API'))};script.onerror=()=>{clearTimeout(t);script.remove();reject(Error('script'))};document.head.append(script)}).catch(e=>{scriptPromise=null;throw e});return scriptPromise;}
async function installRussian(filesOnly=false){if(!packAllowed()||packPending||!assetInfo)return;let gen=++packGeneration,ctl=new AbortController();packAbort=ctl;packPending=true;packStarted=Date.now();packProgress=0;packTotal=assetInfo.model_bytes;setPack('initializing','Проверяю локальный кэш и файлы модели.');let valid=()=>gen===packGeneration&&packAllowed()&&!ctl.signal.aborted;let timeout=setTimeout(()=>ctl.abort(),180000),pendingModel=null,stage='Файлы и кэш';try{let verifiedBlob=await prepareAssets(assetInfo,ctl.signal,valid);if(!valid())return;if(filesOnly){setPack('saved','Vosk сохранён на устройстве.');return;}setPack('initializing','Файлы проверены. Распаковываю модель в памяти; микрофон выключен.');stage='Загрузка библиотеки';await loadScript(assetInfo);if(!valid())return;stage='Инициализация WebAssembly и модели';let bytes=await verifiedBlob.arrayBuffer();if(!valid())return;pendingModel=new window.Vosk.Model(MODEL_URL,-1,bytes);let promise=new Promise((resolve,reject)=>{if(pendingModel.ready){resolve(pendingModel);return}pendingModel.on('load',e=>e.result?resolve(pendingModel):reject(Error('model load')));pendingModel.on('error',e=>reject(Error(String(e?.error||'model error'))));});let abortPromise=new Promise((_,reject)=>ctl.signal.addEventListener('abort',()=>reject(Error('timeout')),{once:true}));await Promise.race([promise,abortPromise]);if(!valid()){pendingModel?.terminate();return}if(!pendingModel?.ready)throw Error('model ready');voskModel=pendingModel;pendingModel=null;setPack('available','Модель готова. Для разговора отдельно нажми «Говорить».');}catch(e){try{pendingModel?.terminate()}catch{}if(gen===packGeneration)setPack('error',e.message==='integrity'?'Контрольная сумма не совпала. Микрофон заблокирован.':stage+' · '+String(e?.message||e).replace(/[\r\n]+/g,' ').slice(0,350)+'. Микрофон выключен. Можно повторить.');}finally{clearTimeout(timeout);if(gen===packGeneration){packPending=false;packAbort=null;packUI();}}}
function starMicDeadline(p,ms,msg){let t;return Promise.race([p,new Promise((_,reject)=>{t=setTimeout(()=>reject(Error(msg)),ms)})]).finally(()=>clearTimeout(t));}
let micCapture=null,micPermission=null;
function closeAudioContext(){
 const context=chatAudioContext;
 chatAudioContext=null;
 if(context)void context.close().catch(()=>{});
}
async function watchMicPermission(){
 try{micPermission=await navigator.permissions?.query({name:'microphone'});}catch{}
}
function requestMicrophone(owner){
 if(micCapture){micCapture.owner=owner;return micCapture.promise;}
 const acquisition={owner};
 acquisition.promise=navigator.mediaDevices.getUserMedia({video:false,audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}})
  .then(stream=>{
   if(localAudio!==acquisition.owner||!ready()||!consent.voice){
    stream.getTracks().forEach(track=>track.stop());
    throw Error('Запрос микрофона отменён');
   }
   acquisition.owner.stream=stream;
   return stream;
  }).finally(()=>{if(micCapture===acquisition)micCapture=null;watchMicPermission();});
 micCapture=acquisition;
 return acquisition.promise;
}
async function listen(){
 if(!ready())return;
 if(phase==='speaking')stopAudio();
 if(phase==='checking'||phase==='listening'){stopAudio();return;}
 if(!consent.voice){openConsent(true);return;}
 if(micPermission?.state==='denied'){
  phaseTo('idle','Микрофон заблокирован. Разреши микрофон для ЗВЕЗДЫ в настройках браузера.');
  return;
 }
 if(!navigator.mediaDevices?.getUserMedia){phaseTo('idle','Микрофон недоступен. Напиши вопрос в чат.');return;}
 if(!voskModel){void prepareAll();phaseTo('idle','Готовлю распознавание Vosk. После готовности нажми микрофон ещё раз.');return;}
 stopAudio();
 const token=epoch,valid=()=>token===epoch&&ready()&&consent.voice;
 const a={};localAudio=a;phaseTo('checking','Подключаю микрофон…');
 try{
  a.ctx=getAudioContext();
  const resume=a.ctx.resume();resume.catch(()=>{});
  const stream=await starMicDeadline(requestMicrophone(a),12000,'Разрешение на микрофон не получено');
  await starMicDeadline(resume,5000,'Аудиосистема не запустилась');
  if(!valid())return;
  a.recognizer=new voskModel.KaldiRecognizer(a.ctx.sampleRate);
  a.recognizer.on('result',msg=>{
   if(!valid())return;
   const q=String(msg.result?.text||'').trim();
   if(q){
    if(cabinetMic){
     const {submit}=cabinetMic;
     cabinetMic=null;
     stopAudio();
     const question=starAddress(q).q||q;
     const destination=!guardDenied(question)&&routes.find(([pattern])=>pattern.test(safeNormalize(question).trim().replace(/[.!?]+$/,'')));
     submit(question,consent.auto,destination&&{page:destination[1],label:destination[2]});
     return;
    }
    if(talk&&!talkAwake){if(!starAddress(q).named||guardDenied(q))return;talkAwake=true;talkUI();}talkNudged=false;
    const playback=a.ctx;
    voiceReplyContext=playback;
 try{request(q)}finally{
   if(voiceReplyContext===playback)voiceReplyContext=null;
 }}});a.source=a.ctx.createMediaStreamSource(stream);a.node=a.ctx.createScriptProcessor(4096,1,1);a.sink=a.ctx.createGain();a.sink.gain.value=0;a.node.onaudioprocess=e=>{if(!valid())return;try{a.recognizer.acceptWaveform(e.inputBuffer)}catch{stopAudio();phaseTo('idle','Ошибка локального распознавания. Продолжи текстом.')}};a.source.connect(a.node);a.node.connect(a.sink);a.sink.connect(a.ctx.destination);phaseTo('listening','Слушаю тебя · Vosk локально');timer=setTimeout(()=>{if(valid()){if(talk&&talkAwake&&!talkNudged&&Date.now()+15000<talkDeadline){talkNudged=true;stopAudio();show('Я здесь. Хочешь продолжить или закончить занятие?');}else{endTalk();stopAudio();phaseTo('idle','Время ввода истекло. Микрофон выключен.')}}},20000);for(let t of stream.getAudioTracks())t.addEventListener('ended',()=>{if(valid()){endTalk();stopAudio();phaseTo('idle','Микрофон отключён.')}});}catch(e){if(token===epoch){endTalk();stopAudio();phaseTo('idle','Микрофон недоступен: '+String(e.message||e).slice(0,120)+'. Проверь разрешения и нажми микрофон снова.')}}}

// RC12.3: versioned local acceptance and separate optional microphone preference.
const CONSENT_KEY=zvCore.consentKey;
const emptyConsent=zvCore.emptyConsent;
const readConsent=zvCore.readConsent;
let consent=readConsent(),consentSaved=false;
function persistConsent(){consentSaved=zvCore.saveConsent(consent);return consentSaved;}
const D=zvCore.consentDialog(),ce=id=>D.querySelector('#'+id);
function applyVoicePrefs(){el('svAuto').checked=consent.auto;const toggle=document.getElementById('zvAutoSetting');if(toggle){toggle.checked=consent.auto;toggle.disabled=!consent.accepted;}el('svPermissionNotice').hidden=consent.voice;}
function refreshConsentStatus(){let t=document.getElementById('zvConsentCurrent');if(t)t.textContent=(consent.accepted?'Условия приняты':'Условия не приняты')+' · '+(consent.voice?'Голос разрешён':'Голос выключен')+(consentSaved?'':' · сохранение на устройстве не подтверждено');}
function openConsent(edit=false){if(D.open)return;stopRuleVoice();endTalk();if(opened){stopAudio();pausePack();auroraCancelLoad()}ce('zcTitle').textContent=consent.accepted?'Правила и голосовые настройки':'Добро пожаловать в Звезду';ce('zcAccept').checked=consent.accepted;ce('zcVoice').checked=consent.voice;ce('zcAuto').checked=consent.auto;ce('zcSave').disabled=!consent.accepted;ce('zcSave').textContent=consent.accepted?'Сохранить настройки':'Принять и начать';ce('zcCancel').hidden=!consent.accepted;ce('zvConsentStatus').textContent='';D.showModal();}
ce('zcAccept').addEventListener('change',()=>{ce('zcSave').disabled=!ce('zcAccept').checked});
ce('zcSave').addEventListener('click',()=>{if(!ce('zcAccept').checked)return;let wasVoice=consent.voice;consent={...consent,accepted:true,voice:ce('zcVoice').checked,auto:ce('zcAuto').checked};persistConsent();if(wasVoice&&!consent.voice){stopAudio();pausePack();freeModel()}if(!consent.voice&&!consent.auto)auroraCancelLoad();applyVoicePrefs();D.close();sync();packUI();if(opened)void prepareAll();refreshConsentStatus();if(!consentSaved){alert('Настройки действуют в этой вкладке. Браузер не разрешил сохранить их; после перезагрузки потребуется повторное подтверждение.')}});
ce('zcCancel').addEventListener('click',()=>{if(consent.accepted){D.close();packUI();if(opened)void prepareAll()}});
D.addEventListener('cancel',e=>{e.preventDefault();if(consent.accepted)ce('zcCancel').click()});
function clearConsent(){if(!confirm('Сбросить принятие правил и голосовые настройки на этом устройстве? Учебный прогресс сохранится.'))return;close();starVoiceURI='';try{localStorage.removeItem(TTS_KEY)}catch{}refreshTts();consent=emptyConsent();persistConsent();applyVoicePrefs();sync();refreshConsentStatus();openConsent();}
const oldConsentSettings=settings;settings=function(){return oldConsentSettings()+`<div class="glass stack"><h3>Правила и голосовой режим</h3><label class="zv-auto-row"><span>Озвучка ответов на текст</span><input id="zvAutoSetting" type="checkbox" role="switch" ${consent.auto?'checked':''} ${consent.accepted?'':'disabled'}><span class="zv-switch" aria-hidden="true"></span></label><p id="zvConsentCurrent">${consent.accepted?'Условия приняты':'Условия не приняты'} · ${consent.voice?'Голос разрешён':'Голос выключен'}</p><small>Разрешение микрофона браузера запрашивается отдельно. Настройки не входят в резервную копию учебного прогресса.</small>${btn('zvConsentEdit','Посмотреть правила / изменить разрешение')}${btn('zvConsentReset','Сбросить принятие правил и голос')}</div>`};
const oldConsentAction=newAction;newAction=function(a,id){if(a==='zvConsentEdit'){openConsent(true);return true}if(a==='zvConsentReset'){clearConsent();return true}return oldConsentAction(a,id)};
window.addEventListener('storage',e=>{if(e.key!==CONSENT_KEY&&e.key!==null)return;let next=readConsent();if(!next.voice||!next.accepted){endTalk();stopAudio();pausePack();freeModel()}if(!next.accepted||!next.auto&&!next.voice){auroraCancelLoad();auroraManual=false;}consent=next;consentSaved=next.accepted;applyVoicePrefs();if(!consent.accepted){close();if(D.open)D.close();openConsent()}else if(D.open){D.close()}sync();packUI();refreshConsentStatus();});

// RC14 Aurora integration: fixed Oksana profile; same-origin verified resources only.
const AURORA_RATE=24000,AURORA_IDLE_MS=120000,AURORA_RETRY_MS=60000;
let auroraState='idle',auroraTask=null,auroraWorker=null,auroraPending=null,auroraIdleTimer=null;
let auroraAudio=null,auroraToken=0,auroraError='',auroraLoaded=0,auroraTotal=0,auroraRetryAt=0;
let auroraProblem='';
let auroraManual=false,auroraAutoStarted=false,autoPrepTask=null,auroraDownloading=false;
function auroraUI(){
 const info=el('svVoiceInfo'),bar=el('svAuroraProgress');
 const labels={idle:'Голос запустится при озвучке',saved:'Сохранено офлайн',loading:'Загружаю компоненты Aurora Voice…',initializing:'Запускаю нейросетевой синтезатор…',ready:'Голос Звёздочки готов',error:auroraError};
 info.textContent=labels[auroraState];
 const busy=auroraState==='loading'||auroraState==='initializing';
 bar.hidden=!busy;
 if(auroraState==='loading'&&auroraTotal){
  bar.max=auroraTotal;bar.value=auroraLoaded;info.textContent+=' '+Math.floor(100*auroraLoaded/auroraTotal)+'%';
 }else bar.removeAttribute('value');
 el('svVoiceSettings').dataset.state=auroraState;
 el('svPreview').disabled=busy;
 el('svAuroraDownload').disabled=busy;
 el('svAuroraDownload').hidden=auroraState==='saved'||auroraState==='ready';
 el('svAuroraRetry').hidden=auroraState!=='error';
}
function auroraDispose(){
 clearTimeout(auroraIdleTimer);
 auroraWorker?.terminate();
 auroraWorker=null;
 auroraTask=null;
 const pending=auroraPending;
 auroraPending=null;
 if(pending){
  clearTimeout(pending.timeout);
  pending.reject(Error('Подготовка остановлена.'));
 }
}
function auroraCancelLoad(){
 auroraDispose();
 if(auroraState!=='error'){auroraState='idle';auroraUI();}
}
function auroraScheduleIdle(){
 clearTimeout(auroraIdleTimer);
 if(auroraState==='ready'&&!auroraAudio)auroraIdleTimer=setTimeout(auroraCancelLoad,AURORA_IDLE_MS);
}
function auroraStop(){
 auroraToken++;
 const audio=auroraAudio;auroraAudio=null;
 if(audio){
  try{audio.source?.stop()}catch{}

 }
 if(auroraPending?.type==='synthesize')auroraCancelLoad();
 else auroraScheduleIdle();
}
function auroraFailure(error){
 auroraDispose();
 auroraState='error';
 const detail=String(error.message||error);
 if(/out of memory|failed to allocate|memory access out of bounds|cannot enlarge memory/i.test(detail)){
  auroraProblem='memory';
  auroraRetryAt=Date.now()+AURORA_RETRY_MS;
  auroraError='Для запуска голоса не хватило оперативной памяти. Нажми «Повторить запуск» или продолжи читать.';
 }else if(!navigator.onLine||/failed to fetch|network|fetch error/i.test(detail)){
  auroraProblem='network';
  auroraError='Часть пакета Aurora недоступна. При подключении к сети нажми «Скачать Aurora».';
 }else if(/quota|storage/i.test(detail)){
  auroraProblem='storage';
  auroraError='Браузер не смог сохранить голосовой пакет. Проверь свободное место и повтори загрузку.';
 }else{
  auroraProblem='engine';
  auroraError='Голос не запустился. Можно повторить запуск или продолжить в чате.';
 }
 auroraUI();
}
function auroraRequest(worker,type,prosody){
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(Error('Aurora не ответила вовремя.')),type==='synthesize'?60000:300000);
  auroraPending={type,resolve,reject,timeout};
  worker.postMessage({type,prosody});
 });
}
function prepareAurora(filesOnly=false){
 if(!canPrepare()||!filesOnly&&(!consent.auto&&!consent.voice&&!auroraManual||Date.now()<auroraRetryAt))return Promise.resolve(null);
 if(auroraState==='ready')return Promise.resolve(auroraWorker);
 if(auroraTask)return !filesOnly&&auroraDownloading?auroraTask.then(()=>prepareAurora()):auroraTask;
 let worker;
 try{
  worker=new Worker(new URL('aurora-worker.js',location.href),{name:'Aurora Voice'});
 }catch(error){auroraFailure(error);return Promise.resolve(null);}
 auroraWorker=worker;auroraDownloading=filesOnly;auroraState='loading';auroraLoaded=auroraTotal=0;auroraError='';auroraProblem='';auroraUI();
 worker.onmessage=({data})=>{
  if(worker!==auroraWorker||!auroraPending)return;
  if(data.type==='progress'){
   auroraState=data.state;auroraLoaded=data.loaded;auroraTotal=data.total;auroraUI();return;
  }
  const pending=auroraPending;auroraPending=null;clearTimeout(pending.timeout);
  if(data.type==='error')pending.reject(Error(data.error));
  else pending.resolve(data.samples);
 };
 worker.onerror=event=>{
  if(worker===auroraWorker){
   event.preventDefault();
   const error=Error(event.message||'Не удалось запустить Aurora.');
   if(auroraPending)auroraPending.reject(error);
   else auroraFailure(error);
  }
 };
 auroraTask=auroraRequest(worker,filesOnly?'download':'prepare').then(()=>{
  if(worker!==auroraWorker)return null;
  if(filesOnly){auroraDispose();auroraState='saved';auroraUI();return true;}
  auroraTask=null;auroraState='ready';auroraUI();auroraScheduleIdle();
  return worker;
 }).catch(error=>{
  if(worker===auroraWorker)auroraFailure(error);
  return null;
 });
 return auroraTask;
}
async function prepareAll(){
 if(autoPrepTask||!ready())return autoPrepTask;
 autoPrepTask=(async()=>{
  if(consent.voice&&!voskModel){await checkPack(true);if(ready()&&assetInfo&&!voskModel)await installRussian();}
  if(ready()&&!auroraAutoStarted&&(consent.auto||consent.voice)){
   if(await prepareAurora())auroraAutoStarted=true;
  }
 })().finally(()=>{autoPrepTask=null;});
 return autoPrepTask;
}
function refreshTts(){auroraUI();}
const STAR_TEXT_ANSWER='Ответ доступен текстом.';
function finishRuleReading(message=''){
 const job=ruleReading;
 ruleReading=null;
 job?.finish(message);
}
function speakLocal(parts,allowed,onPlaying,finish){
 const synth=window.speechSynthesis;
 try{
  const voice=synth?.getVoices().find(v=>v.localService===true&&/^ru(?:[-_]|$)/i.test(v.lang));
  if(!voice||!window.SpeechSynthesisUtterance||!parts.length)return false;
  const next=index=>{
   const line=new SpeechSynthesisUtterance(parts[index]);
   line.voice=voice;line.lang=voice.lang;
   line.onend=()=>{
    if(utter!==line)return;
    utter=null;
    if(!allowed()||index+1===parts.length){finish();return;}
    try{next(index+1)}catch{utter=null;finish('Локальный голос недоступен.');}
   };
   line.onerror=()=>{
    if(utter===line){utter=null;finish('Локальный голос недоступен.');}
   };
   utter=line;
   onPlaying('Говорю локальным голосом устройства…');
   synth.speak(line);
  };
  next(0);
  return true;
 }catch{
  utter=null;
  return false;
 }
}
function currentRuleVoiceScope(){
 return document.querySelector('#main [data-rule-voice-scope]');
}
function playStudyReading(title,text,playback){
 show('Озвучиваю «'+title+'».',false);
 if(!text){show('В этой карточке пока нет текста для озвучки.',false);return;}
 lastStudyReading=text;
 speakStudyReading(playback);
}
function speakStudyReading(playback=null){
 void speak(lastStudyReading,playback,false,{
  inChat:true,
  playing:label=>phaseTo('speaking',label),
  finish:message=>phaseTo('idle',message||'Готова помочь')
 });
}
async function findStudyReading(name,topic,playback,requestEpoch){
 const current=()=>requestEpoch===epoch&&ready();
 const preferred=page==='lesson'&&schoolGradeOf(currentTrack)?currentTrack:state.academyTrack;
 const tracks=[...new Set([preferred,...Array.from({length:profileGrade()},(_,i)=>'school'+(profileGrade()-i)+'b')])]
  .filter(id=>schoolGradeOf(id)&&allowedTrack(id));
 const catalogs=tracks.map(trackId=>{
  const catalog=academyReadingCatalog(trackId,name);
  return catalog.matches.length||name===topic?{...catalog,name}:{...academyReadingCatalog(trackId,topic),name:topic};
 });
 const choices=catalogs.filter(catalog=>catalog.matches.length||educationLoaded.has(catalog.grade));
 const report=()=>{};
 try{
  for(const catalog of choices){
   if(!current())return;
   await educationPrepare([catalog.grade],report);
   if(!current())return;
   const exact=catalog.matches.filter(card=>card.equation||academyReadingName(card.title)===catalog.name);
   const matches=exact.length?exact:academyReadingNotes(catalog,catalog.name);
   const cards=matches.length?matches:catalog.matches;
   if(!cards.length)continue;
   const play=async(card,context)=>{
    const playEpoch=epoch;
    phaseTo('speaking','Подготавливаю правило…');
    try{
     if(card.rule&&!card.note)await educationPrepare(educationLessonGrades(card.id,catalog.trackId),report);
     if(playEpoch!==epoch||!ready())return;
     playStudyReading(card.note?.title||card.title,academyReadingText(catalog.trackId,card),context);
    }catch{
     if(playEpoch===epoch&&ready())studyReadingUnavailable();
    }
   };
   if(cards.length===1){await play(cards[0],playback);return;}
   phaseTo('idle','Готова помочь');
   show('Нашла несколько карточек. Какую озвучить?',false);
   for(const card of cards)option(card.note?card.title+' · '+card.note.title:card.title,()=>void play(card,studyPlayback()));
   return;
  }
  if(current()){
   phaseTo('idle','Готова помочь');
   show('Не нашла карточку по этому названию. Напиши название как в «Учёбе» или открой карточку и скажи «Озвучь правило».',false);
  }
 }catch{
  if(current())studyReadingUnavailable();
 }
}
function studyReadingUnavailable(){
 phaseTo('idle','Готова помочь');
 show('Не удалось загрузить текст правила. Если этот учебный пакет ещё не сохранён, подключись к интернету и попробуй снова.',false);
}
function studyPlayback(){
 const prepared=voiceReplyContext;
 voiceReplyContext=null;
 if(prepared)return prepared;
 try{
  const context=getAudioContext();
  if(context.state!=='running')void context.resume().catch(()=>{});
  return context;
 }catch{return null;}
}
function requestStudyReading(query){
 const command=/^(?:пожалуйста[,\s]+)?(?:прочитай|прочти|озвучь|прочитать|озвучить)(?=$|\s|[:«"])/iu.exec(query);
 if(!command)return false;
 const name=academyReadingName(query.slice(command[0].length).replace(/[,\s]+пожалуйста[.!?\s]*$/iu,''));
 const topic=name.replace(/^(?:(?:это|открытое|текущее|эту|открытую|текущую) )?(?:правило|тему)(?: |$)/u,'')
  .replace(/^(?:по теме|про|о) /u,'');
 endTalk();
 resetContext();
 lastStudyReading='';
 if(!topic){
  const scope=currentRuleVoiceScope();
  if(scope)playStudyReading(scope.dataset.ruleVoiceTitle,ruleVoiceText(scope),studyPlayback());
  else show('Назови тему, которую нужно озвучить, или открой карточку правила в «Учёбе».',false);
  return true;
 }
 const playback=studyPlayback();
 show('Ищу правило в «Учёбе».',false);
 el('svSpeechProgress').textContent='';
 phaseTo('speaking','Ищу текст правила…');
 void findStudyReading(name,topic,playback,epoch);
 return true;
}
async function speak(text,playback=null,preview=false,rule=null){
 const ruleAllowed=()=>opened===Boolean(rule.inChat)&&(!rule.cabinet||page==='guide')&&!packagesDialog.open&&voiceSessionAllowed();
 const allowed=()=>rule?ruleReading===rule&&ruleAllowed():
  preview?packagesDialog.open&&voiceSessionAllowed():ready();
 if(rule){
  // Cabinet replies pass the content guard before using the reader.
  if(!ruleAllowed()||!text){
   rule.finish('Озвучка сейчас недоступна.');
   return;
  }
 }else if(!allowed()||!text||!guardOutputText(text))return;

 stopAudio();
 ruleReading=rule;
 if(rule?.inChat){
  el('svSpeechProgress').textContent='';
  phaseTo('speaking','Подготавливаю озвучку…');
 }
 auroraManual=true;
 const token=++auroraToken;
 const parts=speechChunks(text);
 const onPlaying=rule?rule.playing:label=>phaseTo('speaking',label);
 const finish=rule?finishRuleReading:message=>phaseTo('idle',message?message+' '+STAR_TEXT_ANSWER:'Готова помочь');
 let index=0;
 const fallback=message=>{
  if(!allowed())return;
  if(!speakLocal(parts.slice(index),allowed,onPlaying,finish)){
   finish(rule?'Голос сейчас недоступен на этом устройстве.':message);
  }
 };
 if(!parts.length){finish();return;}
 if(Date.now()<auroraRetryAt){fallback(auroraError);return;}
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!playback&&!AC){fallback('Аудио недоступно.');return;}
 try{
  const ctx=playback||getAudioContext();
  auroraAudio={ctx};clearTimeout(auroraIdleTimer);
  if(!rule)phaseTo('speaking','Готовлю ответ…');
  if(ctx.state!=='running')await starMicDeadline(ctx.resume(),5000,'Аудиосистема не запустилась');
  if(token!==auroraToken||!allowed())return;
  let retriedMemory=false;
  async function retryAfterMemoryFailure(){
   if(retriedMemory||auroraProblem!=='memory'||token!==auroraToken||!allowed())return null;
   retriedMemory=true;
   freeModel();
   if(!rule)phaseTo('speaking','Освобождаю память и повторяю запуск…');
   await new Promise(resolve=>setTimeout(resolve,300));
   if(token!==auroraToken||!allowed())return null;
   auroraRetryAt=0;
   return prepareAurora();
  }
  let worker=await prepareAurora();
  if(!worker)worker=await retryAfterMemoryFailure();
  if(token!==auroraToken||!allowed())return;
  if(!worker){
   auroraStop();fallback(auroraError||'Голос пока не подготовлен.');return;
  }
  while(index<parts.length){
   if(token!==auroraToken||!allowed())return;
   if(!rule||rule.inChat)el('svSpeechProgress').textContent='Фрагмент '+(index+1)+' из '+parts.length;
   const prosody=starAuroraProsody(parts[index]);
   let samples;
   try{samples=await auroraRequest(worker,'synthesize',prosody);}
   catch(error){
    if(worker===auroraWorker)auroraFailure(error);
    worker=await retryAfterMemoryFailure();
    if(worker)continue;
    throw error;
   }
   if(token!==auroraToken||!allowed())return;
   if(!samples?.length)throw Error('Пустое аудио');
   const buf=ctx.createBuffer(1,samples.length,AURORA_RATE);
   buf.copyToChannel(samples,0);
   const src=ctx.createBufferSource();
   src.buffer=buf;src.connect(ctx.destination);auroraAudio.source=src;
   onPlaying('Говорю…');
   await new Promise(resolve=>{src.onended=resolve;src.start();});
   if(token!==auroraToken||!allowed())return;
   index++;
   if(index<parts.length)await new Promise(resolve=>setTimeout(resolve,prosody.pause));
  }
  if(token===auroraToken){auroraStop();finish();}
 }catch{
  if(token===auroraToken){auroraStop();fallback(auroraError||'Не удалось запустить озвучку.');}
 }
}
ruleVoiceEngine={
 read(text,finish,playing){void speak(text,null,false,{finish,playing});},
 stop(){if(ruleReading)stopAudio();}
};

cabinetVoiceEngine={
 async install(){
  if(!voiceSessionAllowed())throw Error('Для установки открой настройки при активной вкладке и прими условия.');
  settingsVoiceInstall=true;
  try{
   const available=await voicePackageAvailability();
   if(!available.recognition){
    await checkPack();
    await installRussian(true);
   }
   if(!available.synthesis)await prepareAurora(true);
   const saved=await voicePackageAvailability();
   if(!saved.recognition||!saved.synthesis)throw Error('Установка не завершена. Проверь подключение и свободное место, затем повтори.');
  }finally{settingsVoiceInstall=false;}
 },
 listen(submit,status){
  if(page!=='guide'||!voiceSessionAllowed()){status('Микрофон сейчас недоступен.',false);return;}
  cabinetMic={submit,status};
  watchMicPermission();
  if(!consent.voice){
   cabinetMic=null;
   status('Разреши микрофон, затем нажми «Прослушать» ещё раз.',false);
   openConsent(true);
   return;
  }
  void listen();
 },
 read(text,finish,playing){
  if(!guardOutputText(text)){finish('Этот ответ доступен текстом.');return;}
  void speak(text,null,false,{cabinet:true,finish,playing});
 },
 stop(){
  const wasListening=Boolean(cabinetMic);
  cabinetMic=null;
  if(wasListening||ruleReading?.cabinet)stopAudio();
  if(wasListening&&!packagesDialog.open&&packPending)pausePack();
 }
};

consentSaved=consent.accepted;applyVoicePrefs();if(!consent.accepted)openConsent();
document.addEventListener('zvezda-voice-availability',sync);
async function downloadVosk(){
 await checkPack();
 if(canPrepare()&&!voskModel&&assetInfo)await installRussian(true);
 void educationInspectVoice();
 void refreshVoiceDisk();
}
async function refreshVoiceDisk(){
 const packages=await voicePackageAvailability();
 const status=el('svDiskStatus');
 let estimate;
 try{estimate=await navigator.storage?.estimate?.();}catch{}
 if(!packagesDialog.open)return packages;
 if(packages.synthesis&&!auroraWorker&&auroraState==='idle'){auroraState='saved';auroraUI();}
 const missing=packages.auroraMissing+(packages.recognition?0:STAR_PINNED_ASSETS.model_bytes+5803000);
 const free=Number.isFinite(estimate?.quota)&&Number.isFinite(estimate?.usage)?Math.max(0,estimate.quota-estimate.usage):null;
 const MB=bytes=>Math.ceil(bytes/1000000).toLocaleString('ru-RU')+' МБ';
 status.textContent=missing?'Для недостающих пакетов потребуется около '+MB(missing)+'.':'Оба пакета сохранены для работы без сети.';
 if(free!==null)status.textContent+=' По оценке браузера свободно '+MB(free)+'.';
 if(free!==null&&free<missing)status.textContent+=' Можно скачивать пакеты по отдельности.';
 return packages;
}
document.addEventListener('zvezda-voice-download',()=>{
 if(!voiceSessionAllowed()||packagesDialog.open)return;
 stopRuleVoice();
 packagesDialog.showModal();
 packUI();
 void refreshVoiceDisk();
 void checkPack(true);
});
el('svAuroraDownload').addEventListener('click',async()=>{
 await prepareAurora(true);
 void refreshVoiceDisk();void educationInspectVoice();
});
el('svPackagesClose').addEventListener('click',()=>packagesDialog.close());
packagesDialog.addEventListener('close',()=>{
 if(!opened){stopAudio();closeAudioContext();pausePack();auroraCancelLoad();}
 void educationInspectVoice();
});
el('svPreview').addEventListener('click',()=>{if(phase==='speaking'){stopAudio();return;}auroraManual=true;void speak('Привет! Я Звёздочка. Давай разберёмся вместе!',null,true);});
el('svAuroraRetry').addEventListener('click',()=>{auroraRetryAt=0;el('svPreview').click();});
el('svCheck').addEventListener('click',downloadVosk);
el('svInstall').addEventListener('click',downloadVosk);
refreshTts();
el('svForm').addEventListener('submit',e=>{e.preventDefault();request(input.value)});mic.addEventListener('click',()=>{if(talk){endTalk();stopAudio();return}void listen()});read.addEventListener('click',()=>{endTalk();if(phase==='speaking')stopAudio();else if(lastStudyReading)speakStudyReading();else void speak(last)});el('svPermissionSettings').addEventListener('click',()=>openConsent(true));document.addEventListener('change',e=>{if(e.target.id!=='zvAutoSetting'||!consent.accepted)return;el('svAuto').checked=e.target.checked;el('svAuto').dispatchEvent(new Event('change'));});el('svAuto').addEventListener('change',()=>{consent={...consent,auto:el('svAuto').checked};persistConsent();if(!consent.auto){auroraManual=false;if(phase==='speaking')stopAudio();if(!consent.voice)auroraCancelLoad()}else if(opened)void prepareAll();applyVoicePrefs()});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(packagesDialog.open)packagesDialog.close();close()}});window.addEventListener('pagehide',()=>close(false,true));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&!document.querySelector('dialog[open]'))close()});const prevRender=render;render=function(){prevRender();sync()};sync();
})();
