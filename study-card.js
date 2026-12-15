/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.89 */
const STUDY_CARD_SCHEMA = 1;
const STUDY_CARD_LABELS = Object.freeze({
 definition:'Определение', explanation:'Объяснение простыми словами',
 formulas:'Формулы и обозначения', algorithm:'Как решать', examples:'Подробные примеры',
 cases:'Особые случаи', errors:'Типичные ошибки', practice:'Самостоятельная практика',
 memo:'Краткая памятка', related:'Связанные темы', visual:'Чертежи, графики и модели',
 notes:'Дополнительные разборы'
});
const STUDY_CARD_DIFFICULTY = ['Базовый', 'Средний', 'Повышенный'];
const STUDY_CARD_SEQUENCE_END = new Set(['practice','memo','related','visual','notes','sources']);
const studySection = (kind,html,options={})=>({kind,html,...options});
const studyParagraphs = (text,math=academyBookMath)=>[].concat(text||[]).flatMap(line=>line.split('\n')).filter(line=>line.trim()).map(line=>`<p>${math(line)}</p>`).join('');
const studyList = (items,math=academyBookMath)=>items?.length?`<ol>${items.map(item=>`<li>${typeof item==='object'?zvMath.block(item):math(item)}</li>`).join('')}</ol>`:'';
const studySteps = items=>items?.length?`<ol class="study-math-steps">${items.map(item=>`<li>${zvMath.step(item)}</li>`).join('')}</ol>`:'';
function studySolution(text){
 return String(text??'').split('\n').filter(line=>line.trim()).map(line=>`<div class="study-math-line">${zvMath.step(line)}</div>`).join('');
}

const studyLabel = (label,text)=>text?`<p><strong>${label}.</strong> ${academyBookMath(text)}</p>`:'';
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
 const {definition,explanation,formulas,algorithm,examples,cases,errors,practice,memo,tables}=card;
 return [
  studySection('definition',studyParagraphs(definition)),
  studySection('explanation',[
   ['Смысл',explanation?.meaning],['Зачем это нужно',explanation?.purpose],
   ['Когда применять',explanation?.when],['Почему это работает',explanation?.why],
   ['Что нужно знать',explanation?.prerequisites]
  ].map(([label,text])=>studyLabel(label,text)).join('')),
  studySection('formulas',(formulas||[]).map(({title,expression,notation,conditions,explanation,example})=>`
   <section class="study-entry"><h3>${esc(title)}</h3>${studyExpression(expression)}
    ${studyLabel('Обозначения',notation)}${studyLabel('Условия',conditions)}
    ${studyParagraphs(explanation)}${studyLabel('Пример',example)}
   </section>`).join('')),
  studySection('algorithm',studyList(algorithm)),
  studySection('examples',(examples||[]).map(({level,problem,method,steps,answer,check},i)=>`
   <section class="study-entry" data-study-difficulty="${level}"><h3>Пример ${i+1} · ${STUDY_CARD_DIFFICULTY[level-1]}</h3>
    ${studyLabel('Условие',problem)}${studyLabel('Выбор способа',method)}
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
  studySection('memo',studyList(memo)+(tables||[]).map(primaryBookTable).join(''))
 ];
}
function renderStudyCard(card,{heading=true,compact=false,openKind='',attributes=''}={}){
 const key=card.key||card.id;
 const metadata=[card.grade&&`${card.grade} класс`,card.subject,card.category!==card.subject&&card.category,card.level].filter(Boolean);
 const description=metadata.length?`<p class="muted">${metadata.map(esc).join(' · ')}</p>`:'';
 const header=heading?`<header class="study-card-header"><h1 tabindex="-1">${esc(card.title)}</h1>${description}</header>`:description;
 const sections=card.sections.filter(section=>section.html?.trim());
 return `<article class="study-card academy-book-body ${compact?'study-card-embedded':'glass'}" data-study-card="${esc(card.id)}" ${attributes}
  ${ruleVoiceScope(key,card.title)}>${header}${ruleVoiceBar()}
  <div class="study-card-sections" data-study-sections>${sections.map((section,index)=>{
   const {kind,html}=section;
   const title=section.title??STUDY_CARD_LABELS[kind];
   const spoken=section.spoken??!['related','sources'].includes(kind);
   const sequence=spoken&&!STUDY_CARD_SEQUENCE_END.has(kind);
   if(!title)return `<div data-study-section-kind="${kind}">${html}</div>`;
   const open=section.open??(kind===(openKind||sections[0]?.kind));
   return `<details class="study-card-section" data-study-section-kind="${kind}" ${open?'open':''}
    ${spoken?ruleVoiceScope(`${key}:${index}`,title):''}>
    <summary><${compact?'h3':'h2'}>${esc(title)}</${compact?'h3':'h2'}></summary>
    ${spoken?ruleVoiceBar('',title):''}<div class="study-card-content" ${spoken?'data-rule-voice-text':''} ${sequence?'data-study-spoken':''}>${html}</div>
   </details>`;
  }).join('')}</div>
 </article>`;
}
function studyCardVoiceText(scope){
 const content=scope.querySelector(':scope > [data-study-sections]');
 if(!content)return '';
 const parts=Array.from(content.querySelectorAll(':scope > details > [data-study-spoken]'),section=>
  ruleVoiceContentText(section,section.closest('details').dataset.ruleVoiceTitle));
 return [scope.dataset.ruleVoiceTitle,...parts].filter(Boolean).join('\n');
}
