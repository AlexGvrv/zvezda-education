/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.145 */
const STUDY_CARD_SCHEMA = 1;
const STUDY_CARD_LABELS = Object.freeze({
 definition:'Определение', explanation:'Объяснение простыми словами',
 formulas:'Формулы и обозначения', algorithm:'Как решать', examples:'Подробные примеры',
 cases:'Особые случаи', errors:'Типичные ошибки', practice:'Самостоятельная практика',
 memo:'Краткая памятка', related:'Связанные темы', visual:'Чертежи, графики и модели',
 notes:'Дополнительные разборы'
});
const STUDY_CARD_DIFFICULTY = ['Базовый', 'Средний', 'Повышенный'];
const STUDY_CARD_FOLDS = {
 practice: {kinds:['practice'], title:'Самостоятельная практика'},
 reference: {kinds:['memo','related','notes','sources'], title:'Памятка и материалы'}
};
const studySection = (kind,html,options={})=>({kind,html,...options});
const studyParagraphs = (text,math=academyBookMath)=>[].concat(text||[]).flatMap(line=>line.split('\n')).filter(line=>line.trim()).map(line=>`<p>${math(line)}</p>`).join('');
const studyList = (items,math=academyBookMath)=>items?.length?`<ol>${items.map(item=>`<li>${typeof item==='object'?zvMath.block(item):math(item)}</li>`).join('')}</ol>`:'';
const studyStepContent = item=>item!=null && (typeof item!=='string' || /[^\s.]/u.test(item));
function studySteps(items){
 const steps=(items||[]).filter(studyStepContent);
 return steps.length?`<ol class="study-math-steps" role="list">${steps.map(item=>`<li>${zvMath.step(item)}</li>`).join('')}</ol>`:'';
}
function studySolution(text){
 return String(text??'').split('\n').filter(studyStepContent).map(line=>`<div class="study-math-line">${zvMath.step(line)}</div>`).join('');
}

const studyLabel = (label,text,className='')=>text?`<p${className?` class="${className}"`:''}><strong>${label}.</strong> ${academyBookMath(text)}</p>`:'';
function studyExpression(text){
 return `<div class="study-expression formula" role="region" aria-label="Математическое выражение" tabindex="0">${zvMath.block(text)}</div>`;
}
function studyAnswers(html,label='Показать ответ и решение'){
 return html?`<details class="study-answers equation-answers" data-rule-voice-skip><summary>${label}</summary>${html}</details>`:'';
}
function studySectionKind(title){
 if(/самостоятель|практик|самопровер|ответы/i.test(title))return 'practice';
 if(/памятк/i.test(title))return 'memo';
 if(/определени/i.test(title))return 'definition';
 if(/алгоритм|как решать/i.test(title))return 'algorithm';
 if(/типичн.*ошиб/i.test(title))return 'errors';
 if(/особые случа/i.test(title))return 'cases';
 if(/формул/i.test(title))return 'formulas';
 if(/пример|разбор/i.test(title))return 'examples';
 return 'explanation';
}
function studyAuthoredSections(card){
 if(card?.schema!==STUDY_CARD_SCHEMA)return [];
 const {introduction,definition,explanation,formulas,algorithm,examples,cases,errors,practice,memo,tables}=card;
 const models=(tables||[]).map(primaryBookTable).join('');
 return [
  ...(introduction?[studySection('introduction',studyParagraphs(introduction),{title:'Знакомство с темой'})]:[]),
  studySection('definition',studyParagraphs(definition)),
  studySection('explanation',[
   ['Смысл',explanation?.meaning],['Зачем это нужно',explanation?.purpose],
   ['Когда применять',explanation?.when],['В работе',explanation?.professions],
   ['Почему это работает',introduction?'':explanation?.why],
   ['Что нужно знать',explanation?.prerequisites]
  ].map(([label,text])=>studyLabel(label,text)).join('')+
   (introduction&&explanation?.why?'<h3>Почему это работает</h3>'+studyParagraphs(explanation.why):'')+
   studyLabel(esc(explanation?.nextStudyHeading||'Пригодится в средней школе'),explanation?.nextStudy)),
  ...(introduction&&models?[studySection('visual',models,{title:'Наглядная модель'})]:[]),
  studySection('formulas',(formulas||[]).map(({title,expression,notation,conditions,explanation,example})=>`
   <section class="study-entry"><h3>${esc(title)}</h3>${studyExpression(expression)}
    ${studyLabel('Обозначения',notation)}${studyLabel('Условия',conditions)}
    ${studyParagraphs(explanation)}${studyLabel('Пример',example)}
   </section>`).join('')),
  studySection('algorithm',studyList(algorithm)),
  studySection('examples',(examples||[]).map(({level,problem,method,steps,answer,check},i)=>`
   <section class="study-entry" data-study-difficulty="${level}"><h3>Пример ${i+1} · ${STUDY_CARD_DIFFICULTY[level-1]}</h3>
    ${studyLabel('Условие',problem,'study-example-prompt')}${studyLabel('Выбор способа',method)}
    ${studySteps(steps)}<div class="study-math-answer">${studyLabel('Ответ',answer)}</div>${studyLabel('Проверка',check)}
   </section>`).join('')),
  studySection('cases',studyParagraphs(cases)),
  studySection('errors',(errors||[]).map(({wrong,reason,right,explanation})=>`
   <div class="study-entry">${studyLabel('Ошибка',wrong)}${studyLabel('Причина',reason)}
    ${studyLabel('Как правильно',right)}${studyParagraphs(explanation)}
   </div>`).join('')),
  studySection('practice',(practice||[]).map(({level,problem,answer,solution},i)=>`
   <section class="study-entry" data-study-difficulty="${level}"><h3>Задание ${i+1} · ${STUDY_CARD_DIFFICULTY[level-1]}</h3>
    ${studyParagraphs(problem)}${studyAnswers(studySteps(solution)+'<div class="study-math-answer">'+studyLabel('Ответ',answer)+'</div>')}
   </section>`).join('')),
  studySection('memo',studyList(memo)+(introduction?'':models))
 ];
}
function renderStudySection(section,level,showTitle=true){
 const {kind,html}=section;
 const title=section.title??STUDY_CARD_LABELS[kind];
 if(!title)return `<div data-study-section-kind="${kind}">${html}</div>`;
 const heading=showTitle?`<h${level} class="study-section-title" tabindex="-1">${esc(title)}</h${level}>`:'';
 const spoken=section.spoken??!['practice','memo','related','visual','notes','sources'].includes(kind);
 return `<section class="study-card-section" data-study-section-kind="${kind}">${heading}
  <div class="study-card-content" ${spoken?`data-study-spoken="${esc(title)}"`:''}>${html}</div>
 </section>`;
}
function studyCardHeader(card,{heading=true,voice=false}={}){
 const metadata=[card.grade&&`${card.grade} класс`,card.subject,card.category!==card.subject&&card.category,card.level].filter(Boolean);
 const description=metadata.length?`<p class="muted">${metadata.map(esc).join(' · ')}</p>`:'';
 const title=heading?`<h1 tabindex="-1">${esc(card.title)}</h1>`:'';
 return `<header class="study-card-header"><div>${title}${description}</div>${voice?ruleVoiceBar():''}</header>`;
}
function renderStudyCard(card,{heading=true,compact=false,voice=!compact,leadKind='',attributes=''}={}){
 const key=card.key||card.id;
 const sections=card.sections.filter(section=>section.html?.trim());
 const leading=leadKind?sections.filter(section=>section.kind===leadKind):[];
 const remaining=leadKind?sections.filter(section=>section.kind!==leadKind):sections;
 const foldOf=section=>section.title===false?'':section.fold||
  Object.keys(STUDY_CARD_FOLDS).find(key=>STUDY_CARD_FOLDS[key].kinds.includes(section.kind));
 const level=compact?5:2;
 const reading=remaining.filter(section=>!foldOf(section));
 const visuals=reading.filter(section=>section.kind==='visual');
 const inOrder=reading.filter(section=>section.kind!=='visual');
 const firstAfterVisual=inOrder.findIndex(section=>['algorithm','examples','cases','errors'].includes(section.kind));
 inOrder.splice(firstAfterVisual<0?inOrder.length:firstAfterVisual,0,...visuals);
 const folds=Object.entries(STUDY_CARD_FOLDS).map(([key,{title}])=>{
  const grouped=remaining.filter(section=>foldOf(section)===key);
  if(!grouped.length)return '';
  if(compact)return grouped.map(section=>renderStudySection(section,level)).join('');
  const label=key==='practice'&&grouped.some(section=>section.kind==='examples')?'Разборы и практика':title;
  const open=grouped.some(section=>section.open);
  return `<details class="study-card-fold" data-study-fold="${key}" ${open?'open':''}>
   <summary><span>${label}</span></summary>
   <div class="study-fold-content">${grouped.map(section=>renderStudySection(section,3,
    (section.title??STUDY_CARD_LABELS[section.kind])!==label)).join('')}</div>
  </details>`;
 }).join('');
 return `<article class="study-card academy-book-body ${compact?'study-card-embedded':'glass'}" data-study-card="${esc(card.id)}" ${attributes}
  ${ruleVoiceScope(key,card.title)}>${studyCardHeader(card,{heading,voice})}
  <div class="study-card-sections" data-study-sections>${[...leading,...inOrder].map(section=>renderStudySection(section,level)).join('')}${folds}</div>
 </article>`;
}
function studyCardVoiceText(scope){
 const content=scope.querySelector(':scope > [data-study-sections]');
 if(!content)return '';
 const parts=Array.from(content.querySelectorAll(':scope > .study-card-section > [data-study-spoken]'),section=>
  ruleVoiceContentText(section,section.dataset.studySpoken));
 return [scope.dataset.ruleVoiceTitle,...parts].filter(Boolean).join('\n');
}
function studyCardGraphVoice(scope){
 const targets=scope.querySelectorAll('[data-study-voice-step],[data-study-voice-properties]');
 const visible=Array.from(targets).filter(node=>!node.closest('details:not([open])'));
 return visible.find(node=>node.hasAttribute('data-study-voice-step'))||visible[0];
}
