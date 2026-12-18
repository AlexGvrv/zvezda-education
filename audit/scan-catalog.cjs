const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium } = require('playwright');

const [url, destination] = process.argv.slice(2);
if (!url || !destination) throw Error('Usage: node audit/scan-catalog.cjs URL PATH');

(async () => {
 const executablePath = process.env.CHROMIUM_PATH;
 const browser = await chromium.launch({executablePath,args:['--no-sandbox','--ignore-certificate-errors']});
 try {
  const page = await browser.newPage({ignoreHTTPSErrors:true});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
   localStorage.setItem('zvezda-consent:'+location.pathname,JSON.stringify({version:'2026-12-06.3',accepted:true,voice:false,auto:false}));
  });
  await page.goto(url);
  await page.locator('#zvBoot [data-grade="11"]').click();
  await page.waitForFunction(() => document.querySelector('#zvBoot').hidden);
  await page.evaluate(() => educationPrepare(Array.from({length:11}, (_,i) => i+1), () => {}));
  const result = await page.evaluate(() => {
   const release=document.querySelector('[name=zvezda-release]').content;
   const displayedTotal=Number(document.querySelector('[data-academy-rule-count]').dataset.academyRuleCount);
   const archive=new Map(),catalog=new Set(),problems=[];
   const box=document.createElement('template');
   const own = (root, selector) => [...root.querySelectorAll(selector)].filter(node => node.closest('[data-study-card]')===root);
   const unique = values => [...new Set(values)];
   const byName = (a,b) => a.localeCompare(b,'ru');
   const asText = nodes => nodes.map(node=>node.textContent.trim()).filter(Boolean).join('\n');
   function inspect(item,placement,html,native) {
    box.innerHTML=html;
    const element=box.content.querySelector('[data-study-card]');
    if(!element) {
     problems.push({id:item.id,grade:placement.grade,track:placement.track,problem:'Компонент не найден'});
     return;
    }
    const card=archive.get(item.id)||{id:item.id,title:item.title,kind:item.kind,placements:[]};
    const sections=own(element,':scope > [data-study-sections] [data-study-section-kind]');
    const byKind=kind=>sections.filter(section=>section.dataset.studySectionKind===kind);
    const contents=kind=>byKind(kind).flatMap(section=>[...section.querySelectorAll(':scope > .study-card-content')]);
    const present=kind=>byKind(kind).length>0;
    const tests=contents('practice');
    const examples=contents('examples');
    const listCount=containers=>containers.reduce((sum,node)=>sum+node.querySelectorAll('ol > li').length,0);
    // Fallback counts are explicitly lower bounds, particularly for editorial prose with inline numbering.
    const rawExampleText=asText([...examples,...contents('explanation')]);
    const numberedEmbedded=[...rawExampleText.matchAll(/(?:^|\s)Пример\s*\d+[.:]/giu)].length;
    const exampleCount=native?.examples?.length??(
     examples.reduce((sum,node)=>sum+node.querySelectorAll('.study-entry, h3:not(.study-entry h3)').length,0)
      || numberedEmbedded || (examples.length?1:0));
    // Editorial exercises are numbered in paragraphs. Exclude the repeated
    // numbers in the answer key, even when both share one practice section.
    const editorialNumbers=new Set(tests.flatMap(section=>[...section.querySelectorAll('.editorial-module-content p')]
     .filter(p=>!p.closest('.study-answers'))
     .map(p=>p.textContent.trim().match(/^Задание\s+(\d+)/u)?.[1]).filter(Boolean)));
    const practiceCount=native?.practice?.length??Math.max(editorialNumbers.size,
     tests.reduce((sum,node)=>sum+node.querySelectorAll('.study-entry').length,0)
      || listCount(tests) || (tests.some(node=>node.querySelector('.problem'))?1:0));
    const readable=ruleVoiceText(element);
    const math=own(element,'math').length;
    const mathIssues=own(element,'[data-math-issue]').map(node=>node.textContent.trim());
    const raw=own(element,'.study-card-content p, .study-card-content li').flatMap(node=>[...node.childNodes]
     .filter(child=>child.nodeType===Node.TEXT_NODE).map(child=>child.data))
     .filter(text=>/\\(?:frac|sqrt|begin|end|left|right|mathrm|overrightarrow|sum|int|binom)\b|\[\[/i.test(text)).map(text=>text.trim());
    if(mathIssues.length||raw.length)problems.push({id:item.id,grade:placement.grade,track:placement.track,mathIssues,raw});
    card.placements.push({
     ...placement,definition:present('definition'),explanation:present('explanation'),formulaSection:present('formulas'),
     algorithm:present('algorithm'),examples:exampleCount,practice:practiceCount,
     countBasis:native?'структурированная авторская запись':'нижняя оценка по разметке',
     answers:tests.some(node=>Boolean(node.querySelector('.study-answers'))),cases:present('cases'),errors:present('errors'),
     related:present('related'),memo:present('memo'),visual:own(element,'figure, svg[role=img], [data-visual-model], canvas').length,
     training:tests.some(node=>Boolean(node.querySelector('[data-action=mode][data-id=train]'))),
     formulaCount:math,voice:{textAvailable:readable.trim().length>0,
      latexFree:!/\\(?:frac|sqrt|begin|end|left|right|mathrm|sum|int|binom)\b/.test(readable),
      audioReviewed:false},native:Boolean(native)
    });
    archive.set(item.id,card);
   }
   for(let grade=1;grade<=11;grade++) {
    for(const level of grade<7?['b']:['b','a']){
     const track='school'+grade+level;
     currentTrack=track;state.academyTrack=track;academyQuery='';
     const {listedRules,chapters}=academyInventory(track);
     box.innerHTML=academyTopics(track);
     const visible=new Set([...box.content.querySelectorAll('button[data-action=academyRule],button[data-action=academyBookTopic]')].map(button=>button.dataset.id));
     visible.forEach(id=>catalog.add(id));
     const initial={grade,track,level:level==='a'?'углублённый':'базовый'};
     for(const id of listedRules) {
      const rule=lookup(id),model=studyRuleModel(rule);
      const owner=EDUCATION_COUNTS[id]?.[0];
      const native=educationStudy[grade]?.cards?.[id]||educationStudy[owner]?.cards?.[id];
      inspect({id,title:rule.name,kind:'правило'},
       {...initial,subject:model.subject,category:model.category,surface:visible.has(id)?'каталог':'учебный план и тренажёр'},
       renderStudyCard(model),native);
     }
     for(const book of chapters) {
      if(book.equation)continue;
      const stored=typeof educationBookAt==='function'?educationBookAt(book.id,grade):educationBook[book.id];
      if(!stored)continue;
      const {category,subject}=studyMetadata(book.id,grade,track,book.rules?.map(lookup).find(Boolean)?.group);
      const surface=visible.has(book.id)?'каталог':'вложенный разбор';
      inspect({id:book.id,title:book.title,kind:'глава'},{...initial,subject:book.course||subject,category,surface},
       academyBookBody({...stored,...book},track,surface!=='каталог'),stored.card);
     }
     for(const [id,title,target,required] of academyEquationRows(track)){
      inspect({id,title,kind:'модуль уравнений'},
       {...initial,subject:grade<7?'Математика':grade<10?'Алгебра':'Алгебра и начала анализа',category:'Уравнения',
        surface:target===id?'каталог':'вложенный разбор',target},
       academyEquationBook({equation:id,level:required},track,target!==id));
     }
    }
   }
   return {release,displayedTotal,visibleIds:[...catalog].sort(byName),records:[...archive.values()].sort((a,b)=>byName(a.id,b.id)),problems};
  });
  assert.deepEqual(errors,[]);
  await fs.writeFile(destination,JSON.stringify(result,null,2)+'\n');
  console.log(result.release,result.displayedTotal, result.visibleIds.length,result.records.length,
   result.records.reduce((sum,card)=>sum+card.placements.length,0),result.problems.length);
 } finally {
  await browser.close();
 }
})().catch(error => {console.error(error);process.exitCode=1;});
