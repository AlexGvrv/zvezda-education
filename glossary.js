/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.119 */
'use strict';

const MathGlossary=(()=>{
 const pdf='reference/astu14.pdf';
 const normal=text=>text.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const entries=GLOSSARY_INDEX.map(([title,page,excerpt])=>({title,page,excerpt,words:normal(title).split(' ')}));
 const letters=[...new Set(entries.map(({title})=>title[0]))].sort((a,b)=>a.localeCompare(b,'ru'));
 const chapters=[
  [5,'Словарь математических терминов'],
  [180,'Иллюстрации: системы координат'],
  [182,'Прямая и обратная функции'],
  [183,'Асимптоты'],
  [184,'Особые точки плоских кривых'],
  [186,'Непрерывные и разрывные функции'],
  [187,'Дополнительные данные по некоторым кривым'],
  [200,'Поверхности второго порядка'],
  [202,'Геометрия тригонометрических функций'],
  [204,'Значения тригонометрических функций некоторых углов'],
  [205,'Формулы приведения и основные тригонометрические соотношения'],
  [208,'Обратные тригонометрические функции'],
  [209,'Основные тригонометрические уравнения'],
  [210,'Алгебра двучленов'],
  [211,'Логарифмы'],
  [212,'Комплексные числа'],
  [214,'Векторы'],
  [216,'Правила и формулы дифференцирования'],
  [217,'Правила интегрирования и таблица простейших интегралов'],
  [219,'Математическая символика'],
  [222,'Латинский и греческий алфавиты']
 ];
 const pageSize=36;
 function pdfLink(page,label){
  return `<a href="${pdf}${page?'#page='+page:''}" target="_blank" rel="noopener">${esc(label)}</a>`;
 }
 function view(){
  return head('Глоссарий','Математические термины и справочные таблицы')+`<div id="mathGlossary" class="stack">
   <section class="glass glossary-search" aria-label="Поиск по глоссарию">
    <label class="geometry-field" for="glossaryQuery"><span>Найти термин</span>
     <input id="glossaryQuery" type="search" maxlength="160" placeholder="Например, биссектриса" autocomplete="off"></label>
    <div class="glossary-alphabet" role="group" aria-label="Первая буква термина">
     ${['',...letters].map(letter=>`<button type="button" class="btn" data-glossary-letter="${esc(letter)}" aria-pressed="${!letter}">${esc(letter||'Все')}</button>`).join('')}
    </div>
   </section>
   <section class="glass glossary-results" aria-label="Термины">
    <p class="muted" data-glossary-status role="status"></p>
    <ul class="glossary-terms" data-glossary-results></ul>
    <button type="button" class="btn soft-action" data-glossary-more hidden>Показать ещё</button>
   </section>
   <details class="glass glossary-chapters"><summary>Формулы, таблицы и разделы справочника</summary>
    <ul>${chapters.map(([page,title])=>`<li>${pdfLink(page,title)} <small>с. ${page}</small></li>`).join('')}</ul>
   </details>
   <footer class="glass glossary-source" aria-labelledby="glossarySource">
    <h2 id="glossarySource">Источник</h2>
    <p>А. М. Романов, А. С. Попова, Г. Н. Леонов, Р. В. Дегтерева. <cite>Математика от А до Я</cite>. 3-е издание с дополнениями. АлтГТУ им. И. И. Ползунова, Барнаул, 2003.</p>
    ${pdfLink(null,'Открыть оригинал PDF · 224 страницы')}
   </footer>
  </div>`;
 }
 function bind(root){
  const query=root.querySelector('#glossaryQuery');
  const results=root.querySelector('[data-glossary-results]');
  const status=root.querySelector('[data-glossary-status]');
  const more=root.querySelector('[data-glossary-more]');
  const alphabet=[...root.querySelectorAll('[data-glossary-letter]')];
  let selected='',shown=0,matches=[];
  function append(){
   const batch=matches.slice(shown,shown+pageSize);
   results.insertAdjacentHTML('beforeend',batch.map(({title,page,excerpt})=>`<li>
    ${pdfLink(page,title)} <small class="muted">с. ${page}</small>
    ${excerpt?`<p>${esc(excerpt)}</p>`:''}
   </li>`).join(''));
   shown+=batch.length;
   more.hidden=shown>=matches.length;
  }
  function search(){
   const words=normal(query.value).split(' ').filter(Boolean);
   matches=entries.filter(item=>(!selected||item.title[0]===selected)&&words.every(word=>item.words.some(part=>part.startsWith(word))));
   status.textContent=matches.length?`Найдено: ${matches.length}`:'Термины не найдены';
   shown=0;
   results.replaceChildren();
   append();
  }
  query.addEventListener('input',search);
  for(const button of alphabet)button.addEventListener('click',()=>{
   selected=button.dataset.glossaryLetter;
   for(const option of alphabet)option.setAttribute('aria-pressed',String(option===button));
   search();
  });
  more.addEventListener('click',()=>{
   const firstNew=shown;
   append();
   results.children[firstNew]?.querySelector('a')?.focus();
  });
  search();
 }
 return Object.freeze({view,bind});
})();
