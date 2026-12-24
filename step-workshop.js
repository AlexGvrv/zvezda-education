/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.116 */
'use strict';

const StepWorkshop=(()=>{
 let grade=0,query='',entry=null,task=null,index=0,visible=0,correct=false,message='';
 const exerciseCounters=new Map();
 function catalog(value){
  const cards=new Map();
  for(const level of value>=7?['b','a']:['b']){
   const track='school'+value+level;
   const {listedRules,chapters,blocks}=academyInventory(track);
   for(const id of listedRules)if(!cards.has(id)){
    const rule=lookup(id),subject=blocks.find(block=>block.ruleIds.includes(id))?.course||rule.group;
    cards.set(id,{id,title:rule.name,subject,track,kind:'rule'});
   }
   for(const book of chapters)if(!cards.has(book.id))
    cards.set(book.id,{...book,subject:book.course||'Математика',track,kind:book.equation?'equation':'book'});
   for(const [id,title,,required] of academyEquationRows(track))if(!cards.has(id))
    cards.set(id,{id,title,equation:id,subject:value<7?'Математика':value<10?'Алгебра':'Алгебра и начала анализа',required,track,kind:'equation'});
  }
  return [...cards.values()];
 }
 function editorialPreview(html){
  const template=document.createElement('template');
  template.innerHTML=html||'';
  const paragraphs=[...template.content.querySelectorAll('p,li')];
  const excerpts=paragraphs
   .filter(node=>!node.querySelector('math'))
   .flatMap(node=>node.textContent.replace(/^Условие[.:]\s*/iu,'').split(/;\s*\d+[.)]\s*/u))
   .map(text=>text.trim())
   .filter(text=>text.length>=5&&text.length<=150);
  const text=excerpts.find(text=>/[=√²<>]/u.test(text))||excerpts[0];
  if(text)return zvMath.inline(text);
  const paragraph=paragraphs.find(node=>node.querySelector('math')&&node.textContent.trim().length<=150);
  if(paragraph)return zvMath.editorial(paragraph.innerHTML);
  const expressions=[...template.content.querySelectorAll('math')];
  const expression=expressions.find(node=>/[=≠≤≥]/u.test(node.textContent))||expressions[0];
  return expression?.outerHTML||'';
 }
 function preview(card){
  const book=educationBookAt(card.id,grade);
  const study=educationStudy[grade];
  let content;
  if(card.kind==='rule'){
   const rule=lookup(card.id);
   const formula=study?.theory?.[card.id]?.formula||knowledgeFormula(rule)||'';
   content=studyFormulaLines(formula).find(line=>line.trim()&&line.length<=150)||makeDifficulty(card.id,2027,2).text;
  }else if(card.kind==='equation'){
   const example=editorialPreview(study?.equations?.[card.equation]?.practice);
   if(example)return example;
  }
  if(!content&&book){
   content=book.card?.formulas?.[0]?.expression||book.card?.examples?.[0]?.problem||book.problem;
   if(!content&&book.editorial){
    const example=book.editorial.find(([title])=>/пример/u.test(title.toLowerCase()));
    const snippet=editorialPreview(example?.[1])||book.editorial.map(([,html])=>editorialPreview(html)).find(Boolean);
    if(snippet)return snippet;
   }
   if(!content)content=book.theory?.[0];
  }
  if(typeof content?.tex==='string')return zvMath.render(content.tex,{speech:content.speech});
  return content?zvMath.inline(studyMathSource(card.id,content)):'';
 }
 function loadPreviews(root){
  const requestedGrade=grade;
  if(educationLoaded.has(requestedGrade))return;
  void educationLoad(requestedGrade).then(()=>{
   if(!root.isConnected||grade!==requestedGrade)return;
   const cards=new Map(catalog(grade).map(card=>[card.id,card]));
   for(const tile of root.querySelectorAll('[data-step-topic]')){
    tile.querySelector('.step-preview').innerHTML=preview(cards.get(tile.dataset.stepTopic));
   }
  }).catch(()=>{});
 }
 function tiles(){
  const cards=catalog(grade),needle=academyReadingName(query),groups=new Map();
  const ruleTitles=new Set(cards.filter(card=>card.kind==='rule').map(card=>academyReadingName(card.title)));
  for(const card of cards){
   if(needle&&!academyReadingName(card.title+' '+card.subject+' '+card.id).includes(needle))continue;
   if(!groups.has(card.subject))groups.set(card.subject,[]);
   groups.get(card.subject).push(card);
  }
  const body=[...groups].map(([subject,items])=>`<section class="step-subject">
   <h2>${esc(subject)}</h2><div class="step-tiles">${items.map(card=>
    `<button type="button" class="glass tile step-tile" data-step-topic="${esc(card.id)}" aria-pressed="${entry?.id===card.id}">
     <strong>${esc(card.title)}</strong><span class="step-preview">${preview(card)}</span>
     ${card.track.endsWith('a')?'<small>Углублённый уровень</small>':''}
     ${card.kind==='book'&&ruleTitles.has(academyReadingName(card.title))?'<small>Разбор из справочника</small>':''}
    </button>`).join('')}</div></section>`).join('');
  return body||'<p class="muted">Темы по запросу не найдены.</p>';
 }
 function reviewLines(value){
  return String(value??'').split(/\n+|\s*→\s*|(?<=[.!?])\s+(?=[А-ЯЁA-Z])/u).map(line=>line.trim()).filter(Boolean);
 }
 const math=value=>zvMath.inline(studyMathSource(entry.id,value));
 function editorialExamples(parts){
  const source=parts.filter(([title])=>/пример/u.test(title.toLowerCase())).map(([,html])=>zvMath.editorial(html));
  const result=[];
  for(const html of source){
   const template=document.createElement('template');template.innerHTML=html;
   let current=null;
   for(const node of template.content.children){
    if(node.matches('h3,h4,h5')){
     current={prompt:'',steps:[]};
     result.push(current);continue;
    }
    if(!current){result.push({prompt:'',steps:[node.outerHTML]});continue;}
    const plain=node.textContent.trim();
    if(/^Условие[.:]/iu.test(plain)){
     current.prompt+=node.outerHTML;continue;
    }
    if(/^(?:Решение|Ход решения)[.:]?$/iu.test(plain))continue;
    if(node.matches('ol,ul'))current.steps.push(...[...node.children].map(item=>`<div>${item.innerHTML}</div>`));
    else if(!current.steps.length&&current.prompt&&!node.matches('p'))current.prompt+=node.outerHTML;
    else current.steps.push(node.outerHTML);
   }
  }
  return result.filter(example=>example.steps.length);
 }
 function fromChapter(card,number){
  const book=educationBookAt(card.id,grade);
  if(card.kind==='equation'){
   const eq=educationStudy[grade]?.equations?.[card.equation];
   if(!eq)return null;
   const variants=editorialExamples(eq.teaching);
   if(number%2===0&&variants.length){
    const sample=variants[Math.floor(number/2)%variants.length];
    const approach=eq.teaching.find(([title])=>/Как решать/u.test(title));
    return {prompt:sample.prompt,hint:approach?zvMath.editorial(approach[1]):'',blocks:sample.steps,remaining:true};
   }
   return {prompt:zvMath.editorial(eq.practice),blocks:[zvMath.editorial(eq.answers)],remaining:true};
  }
  if(!book)return null;
  if(book.card?.examples?.length){
   const example=book.card.examples[number%book.card.examples.length];
   return {prompt:`<p>${math(example.problem)}</p>`,hint:`<p>${math(example.method)}</p>`,
    blocks:[...example.steps.map(step=>zvMath.step(step)),`<p><strong>Ответ.</strong> ${math(example.answer)}</p>`,
     ...(example.check?[`<p><strong>Проверка.</strong> ${math(example.check)}</p>`]:[])],remaining:book.card.examples.length>1};
  }
  if(book.editorial){
   const variants=editorialExamples(book.editorial);
   if(variants.length){
    const sample=variants[number%variants.length];
    const approach=book.editorial.find(([title])=>/Как решать/u.test(title));
    return {prompt:sample.prompt,hint:approach?zvMath.editorial(approach[1]):'',blocks:sample.steps,remaining:variants.length>1};
   }
   const practice=book.editorial.find(([title])=>/Самостоятельная практика/u.test(title));
   const answers=book.editorial.find(([title])=>/Ответы/u.test(title));
   if(practice&&answers)return {prompt:zvMath.editorial(practice[1]),blocks:[zvMath.editorial(answers[1])]};
  }
  if(book.problem){
   const examples=[book,...(book.moreExamples||[])].filter(item=>item.problem&&item.steps?.length);
   const item=examples[number%examples.length];
   if(item)return {prompt:`<p>${math(item.problem)}</p>`,blocks:item.steps.map(step=>zvMath.step(step)),remaining:examples.length>1};
  }
  if(card.id==='graphs-piece'){
   return {prompt:'',blocks:[FunctionGraphs.exampleList('piece',true,tex=>zvMath.block({tex}))]};
  }
  const explanation=book.theory?.map(line=>`<p>${math(line)}</p>`)||[];
  return {prompt:`<p>Сформулируй основное правило темы «${esc(card.title)}» своими словами.</p>`,blocks:explanation};
 }
 function fromRule(card){
  const type=STEP_TYPES.find(([, ,id])=>id===card.id)?.[0];
  if(type){
   const example=buildSteps(type,rnd(seed()));
   return {prompt:`<p>${math(example.text)}</p>`,steps:example.steps,remaining:true};
  }
  const exercise=makeDifficulty(card.id,seed(),2);
  return {prompt:`<p>${math(exercise.text)}</p>${diagram(exercise)}${table(exercise)}`,exercise,
   hint:exercise.hint?`<p>${math(exercise.hint)}</p>`:'',
   blocks:reviewLines(exercise.solution||exercise.answer).map(line=>`<div>${zvMath.step(studyMathSource(card.id,line))}</div>`),
   remaining:true};
 }
 function build(card){
  const keys=card.kind==='rule'?educationLessonGrades(card.id,card.track):[grade];
  educationRunGrades(keys,()=>{
   if(page!=='steps'||mentorGlobalBlocked())return;
   const key=grade+':'+card.id;
   const number=exerciseCounters.get(key)||0;
   entry=card;index=visible=0;message='';correct=false;
   task=card.kind==='rule'?fromRule(card):fromChapter(card,number);
   exerciseCounters.set(key,number+1);
   const root=document.querySelector('#stepWorkshop');
   root.querySelector('[data-step-tiles]').innerHTML=tiles();updateTask(root);
   const heading=root.querySelector('#stepTaskTitle');
   heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start'});
  });
 }
 function answerInput(label){
  return `<form id="workshopStepAnswer" class="step-answer">
   <label class="geometry-field"><span>${label}</span>
    <input name="answer" class="answer" type="text" inputmode="text" autocomplete="off" maxlength="160" required></label>
   <button type="submit" class="btn primary">Проверить</button>
  </form>`;
 }
 function checkable(){
  if(task.steps){
   const step=task.steps[index];
   const complete=!step;
   return `<ol class="step-reveals">${task.steps.slice(0,index).map(previous=>
    `<li>${math(previous.prompt)} <strong>${math(previous.answer)}</strong></li>`).join('')}</ol>
    ${complete?'<h3>Решение завершено</h3>':
     `<p class="muted">Шаг ${index+1} из ${task.steps.length}</p>${math(step.prompt)}
     ${answerInput('Ответ на шаг')}${hintDisclosure(math(step.hint))}`}`;
  }
  const exercise=task.exercise;
  if(!exercise)return '';
  if(correct)return '<h3>Верный ответ</h3>';
  const label=exercise.kind==='set'||exercise.kind==='ordered'?'Значения через точку с запятой':
   exercise.kind==='fraction'||exercise.kind==='reduced'?'Ответ в виде дроби a/b':'Ответ';
  return answerInput(label);
 }
 function hintDisclosure(html){
  return html?`<details class="workshop-rules" data-step-hint><summary>Подсказка</summary><div>${html}</div></details>`:'';
 }
 function workout(){
  if(!entry)return '';
  if(!task)return `<section class="glass"><h2 id="stepTaskTitle" tabindex="-1">${esc(entry.title)}</h2><p>Разбор пока недоступен для этой темы.</p></section>`;
  const stepCount=task.blocks?.length||0;
  let nextLabel='Показать ход решения';
  if(stepCount===1&&!task.exercise)nextLabel=entry.kind==='equation'?'Показать разбор':'Показать объяснение';
  if(visible)nextLabel='Показать следующий шаг';
  return `<section class="glass stack step-workout">
   <h2 id="stepTaskTitle" tabindex="-1">${esc(entry.title)}</h2>
   ${task.prompt?`<div class="problem">${task.prompt}</div>`:''}
   ${checkable()}
   <p role="status" data-step-status class="workshop-feedback">${esc(message)}</p>
   ${task.steps?'':hintDisclosure(task.hint)}
   ${visible?`<ol class="step-reveals">${task.blocks.slice(0,visible).map(part=>`<li>${part}</li>`).join('')}</ol>`:''}
   ${!visible&&stepCount===1&&task.exercise?'<p class="muted">К примеру доступен разбор решения.</p>':''}
   ${visible<stepCount?`<button type="button" class="btn" data-step-reveal>${nextLabel}</button>`:''}
   <div class="row"><button type="button" class="btn" data-step-open-rule>Открыть правило</button>
    ${task.remaining?'<button type="button" class="btn" data-step-next>Следующий пример</button>':''}
    <button type="button" class="btn" data-step-return>К списку тем</button></div>
  </section>`;
 }
 function updateTask(root){root.querySelector('[data-step-workout]').innerHTML=workout();}
 function view(){
  if(mentorGlobalBlocked())return head('Решение по шагам','Тренажёр доступен после завершения экзамена или диагностики.');
  if(grade<1||grade>profileGrade()){
   grade=profileGrade();
   entry=task=null;
  }
  const levels=Array.from({length:profileGrade()},(_,i)=>({id:String(i+1),title:(i+1)+' класс'}));
  return head('Решение по шагам')+`<div id="stepWorkshop" class="stack">
   <section class="glass workshop-choice"><h2>Выбери класс</h2>
    ${WorkshopUI.wheel(levels,String(grade),'Класс для тренировки')}
    <label class="geometry-field workshop-select"><span>Тема</span>
     <input type="search" id="stepSearch" placeholder="Найти тему" value="${esc(query)}" maxlength="120">
    </label>
   </section>
   <div data-step-workout>${workout()}</div><div data-step-tiles>${tiles()}</div>
  </div>`;
 }
 function openRule(){
  if(!entry)return;
  if(entry.kind==='rule'){currentTrack=entry.track;openLesson(entry.id,'theory');return;}
  if(entry.kind==='equation'){
   const target=academyEquationRows(entry.track).find(([id])=>id===entry.id)?.[2];
   if(target&&lookup(target)){currentTrack=entry.track;academyQuery=entry.id;openLesson(target,'theory');return;}
   if(target&&ACADEMY_BOOK.some(book=>book.id===target&&academyBookAvailable(book,entry.track))){
    academyQuery=entry.id;state.academyTrack=entry.track;openAcademyBook(target);return;
   }
  }
  academyQuery='';state.academyTrack=entry.track;
  openAcademyBook(entry.id);
 }
 function bind(){
  const root=document.querySelector('#stepWorkshop');
  if(!root)return;
  const list=root.querySelector('[data-step-tiles]');
  loadPreviews(root);
  WorkshopUI.bind(root,value=>{
   educationClearIntent();grade=Number(value);entry=task=null;list.innerHTML=tiles();updateTask(root);
   loadPreviews(root);
  });
  root.addEventListener('input',event=>{
   if(event.target.id==='stepSearch'){query=event.target.value.slice(0,120);list.innerHTML=tiles();}
  });
  root.addEventListener('click',event=>{
   const button=event.target.closest('button');
   if(!button)return;
   if(button.dataset.stepTopic){
    const card=catalog(grade).find(item=>item.id===button.dataset.stepTopic);
    if(card)build(card);
   }
   if(button.hasAttribute('data-step-next')&&entry)build(entry);
   if(button.hasAttribute('data-step-reveal')&&visible<task.blocks.length){
    visible++;updateTask(root);
    (root.querySelector('[data-step-reveal]')||root.querySelector('[data-step-open-rule]'))?.focus({preventScroll:true});
   }
   if(button.hasAttribute('data-step-return')){
    const field=root.querySelector('#stepSearch');field.focus();
   }
   if(button.hasAttribute('data-step-open-rule'))openRule();
  });
  root.addEventListener('submit',event=>{
   if(event.target.id!=='workshopStepAnswer')return;
   event.preventDefault();
   const input=event.target.elements.answer;
   const ok=task.steps?equalNum(input.value,task.steps[index].answer):check(task.exercise,input.value);
   if(!ok){
    message='Пока неверно. Проверь вычисления или открой подсказку.';
    root.querySelector('[data-step-status]').textContent=message;
    input.setAttribute('aria-invalid','true');return;
   }
   message='';
   if(task.steps)index++;else correct=true;
   updateTask(root);
   const focus=root.querySelector('#workshopStepAnswer input')||root.querySelector('[data-step-reveal]')||root.querySelector('[data-step-next]');
   focus?.focus({preventScroll:true});
  });
 }
 return Object.freeze({view,bind,catalog});
})();
