/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.108 */
'use strict';

const GraphWorkshop=(()=>{
 const graphs=FunctionGraphs;
 const families=[
  {id:'algebra',title:'Прямые и параболы',icon:'x²',types:['linear','constant','quadratic','half','power']},
  {id:'fractions',title:'Дроби и корни',icon:'√',types:['reciprocal','rational','rationalDerivative','sqrt','radical']},
  {id:'piecewise',title:'Модуль и ветви',icon:'|x|',types:['absolute','piece','transform']},
  {id:'exponents',title:'Рост и логарифмы',icon:'eˣ',types:['exponential','logarithm']},
  {id:'trig',title:'Тригонометрия',icon:'∿',types:['sin','cos','tan','cot','arcsin','arccos','arctan','arccot']},
  {id:'analysis',title:'Исследование',icon:'⟂',types:['compare','derivative','coordinate']},
  {id:'custom',title:'Своя формула',icon:'ƒ',types:[]}
 ];
 const descriptions={
  linear:['Линейная функция','График y = kx + b — прямая. Коэффициент k задаёт наклон, а b — ординату пересечения с Oy. При k > 0 прямая поднимается слева направо, при k < 0 опускается. Для построения достаточно двух точек.'],
  constant:['Постоянная функция','Любому допустимому x соответствует одно и то же значение b. График — горизонтальная прямая. При b = 0 она совпадает с осью Ox.'],
  quadratic:['Квадратичная функция','Знак старшего коэффициента задаёт направление ветвей. Координату вершины по x находят по формуле x₀ = −b/(2a), затем подставляют её в функцию. Дискриминант определяет число пересечений с осью Ox.'],
  half:['Ограничение квадратичной функции','Оставь половину параболы по одну сторону от её оси симметрии. Точка (h; v) входит в обе половины. На выбранной ветви функция монотонна. Квадратный корень в семействе «Дроби и корни» даёт горизонтально направленную половину параболы.'],
  power:['Степенная функция','Чётная положительная целая степень даёт симметрию относительно Oy, нечётная — относительно начала координат. При отрицательной степени x = 0 исключается, поскольку степенное выражение оказывается в знаменателе.'],
  reciprocal:['Обратная пропорциональность','Гипербола y = k/(x − h) + v получается из y = k/x сдвигом на h и v. Ветви приближаются к x = h и y = v. Точка (h; v) — центр симметрии. Знак k определяет положение ветвей относительно центра.'],
  rational:['Дробно-линейная функция','Сначала исключи корень знаменателя. Преобразование дроби выделяет постоянную часть и гиперболу. Когда числитель кратен знаменателю, получается горизонтальная прямая с выколотой точкой.'],
  rationalDerivative:['Рациональная функция','У функции y = x + 1/x есть вертикальная и наклонная асимптоты. Производная равна 1 − 1/x². Её нули и разрыв в нуле делят ось Ox на промежутки исследования.'],
  sqrt:['Квадратный корень','График начинается в точке (h; v). Вещественные значения встречаются при x ≥ h. Удобно выбрать x − h равным 0, 1, 4 или 9, чтобы получить целые значения корня. Знак a отражает ветвь относительно горизонтали y = v.'],
  radical:['Корни и рациональные степени','Проанализируй степень после сокращения показателя p/q. У корня чётной степени подкоренное выражение неотрицательно, у нечётной степени допустимы отрицательные значения. Отрицательная степень дополнительно исключает ноль.'],
  absolute:['Модуль числа','Модуль измеряет расстояние до h. У графика вершина (h; v), а две ветви прямолинейны. Их наклоны противоположны. Для построения раскрой модуль на двух промежутках.'],
  piece:['Кусочная функция','Сначала отметь границу участков. Построй каждый участок по своей формуле и проверь, входит ли граничная точка. Закрашенная точка означает значение функции, пустая показывает предел, который в этом месте может отличаться.'],
  transform:['Преобразования','Множители меняют масштаб и при отрицательном знаке отражают график. Сдвиги h и v меняют его положение. Модуль функции поднимает отрицательную часть вверх, а модуль аргумента отражает правую половину на левую.'],
  exponential:['Показательная функция','Основание положительно и отлично от единицы. Аргумент может быть любым действительным числом. Базовая функция возрастает при основании больше единицы и убывает при основании между нулём и единицей. Вертикальный сдвиг меняет горизонтальную асимптоту.'],
  logarithm:['Логарифмическая функция','Логарифм отвечает на вопрос, в какую степень возвести основание. Аргумент должен быть положительным. Базовые опорные точки имеют аргументы 1, q и 1/q, где q — основание. Вертикальная асимптота отмечает границу области определения.'],
  sin:['Синусоида','Синус равен ординате точки единичной окружности. Множитель A задаёт амплитуду |A|, множитель B меняет период до 2π/|B|, а h и v сдвигают график.'],
  cos:['Косинусоида','Косинус равен абсциссе точки единичной окружности. Его базовый график чётный и начинается при x = 0 со значения 1. Амплитуда равна |A|, период равен 2π/|B|.'],
  tan:['Тангенсоида','Тангенс — отношение синуса к косинусу. Точки с нулевым косинусом исключаются. Между соседними асимптотами лежит одна ветвь; её направление задаёт знак произведения A и B. Период равен π/|B|.'],
  cot:['Котангенсоида','Котангенс — отношение косинуса к синусу. Точки с нулевым синусом исключены, базовая ветвь убывает. Сдвиг аргумента переносит асимптоты, период равен π/|B|.'],
  arcsin:['Обратная к синусу','Арксинус возвращает угол от −π/2 до π/2. Аргумент лежит в отрезке [−1; 1]. График получают отражением выбранной ветви синуса относительно прямой y = x.'],
  arccos:['Обратная к косинусу','Арккосинус возвращает угол от 0 до π при аргументе от −1 до 1. На этом отрезке он убывает. В частности, arccos(−1) = π, а arccos(1) = 0.'],
  arctan:['Обратная к тангенсу','Арктангенс определён на всей числовой прямой и принимает углы между −π/2 и π/2. График возрастает и приближается к двум горизонтальным асимптотам.'],
  arccot:['Обратная к котангенсу','Здесь используется школьная ветвь с углами от 0 до π без концов. Арккотангенс убывает при любых действительных x и равен π/2 при x = 0.'],
  compare:['Графический способ','Общая точка двух графиков имеет одну абсциссу и одну ординату. Равенство f(x) = g(x) выполняется в этих точках. Для неравенства сравни высоты графиков слева и справа от каждого пересечения.'],
  derivative:['Производная и касательная','Значение производной в точке равно наклону касательной. Найди критические точки и проверь знак производной на соседних промежутках. Перемена знака с плюса на минус даёт максимум, с минуса на плюс — минимум.'],
  coordinate:['Чтение координат','Абсцисса x читается по горизонтальной оси, ордината y — по вертикальной. По таблице отмечают пары (x; y). На участке, где график горизонтален, значение величины постоянно.']
 };
 const initialWindow={lo:-6,hi:6,ylo:-5,yhi:5};
 const templates=new Map();
 let family=families[0],source='a*x^3 - b*x',appliedSource=source,compiled=GraphFormula.compile(source),parameters={a:1,b:2},lastModel;
 const viewState={window:{...initialWindow},selected:null};
 const views=new Map();
 const format=v=>Number.isFinite(v)?String(Number(v.toPrecision(8))).replace('-','−').replace('.',','):'не определено';
 const status=()=>document.querySelector('#graphStatus');
 const current=()=>templates.get(family.id)||family.types[0];
 function preset(id){
  if(!views.has(id))views.set(id,graphs.defaults(id));
  return views.get(id);
 }
 function controlsFor(id){
  return graphs.controls(id,preset(id)).replace(/data-fg-/gu,'data-graph-');
 }
 function wheel(){
  return `<section class="glass graph-choice" aria-label="Семейство графиков">
   <h2>Семейство графиков</h2>
   <div class="academy-wheel-frame geometry-wheel-frame graph-wheel-frame"><div id="graphWheel" class="academy-wheel" role="group" aria-label="Семейство графиков">
    ${families.map(item=>`<button type="button" class="btn ${item===family?'academy-wheel-current academy-wheel-near':''}"
     data-graph-family="${item.id}" aria-pressed="${item===family}" tabindex="${item===family?0:-1}">
     <span aria-hidden="true">${item.icon}</span>${item.title}</button>`).join('')}
   </div></div><div id="graphSetup">${setup()}</div>
  </section>`;
 }
 function coefficientFields(){
  if(!compiled.parameters.length)return '';
  return `<fieldset class="fg-coefficients graph-custom-coefficients"><legend>Параметры формулы</legend>
   ${compiled.parameters.map(name=>`<label class="geometry-field"><span>${name}</span><input type="number" step="any"
    min="-1000000" max="1000000" value="${parameters[name]??1}" data-custom-parameter="${name}"></label>`).join('')}
  </fieldset>`;
 }
 function setup(){
  if(family.id==='custom')return `<form id="graphFormulaForm" class="graph-form">
   <label class="geometry-field"><span>Формула y = f(x)</span>
    <textarea id="graphFormula" rows="${compiled.piecewise?3:2}" maxlength="420" spellcheck="false" autocapitalize="off"
     aria-describedby="graphSyntax">${esc(source)}</textarea></label>
   <div id="graphFormulaCoefficients">${coefficientFields()}</div>
   <div class="row"><button class="btn primary" type="submit">Построить</button>
    <label class="geometry-field graph-examples"><span>Вставить пример</span>
     <select id="graphExample">
      <option value="">Выбрать формулу</option>
      <option value="polynomial">Многочлен</option><option value="rational">Дробная функция</option>
      <option value="root">Функция с корнем</option><option value="composite">Сумма функций</option>
      <option value="piece">Кусочная функция</option><option value="steps">Ступенчатая функция</option>
     </select></label>
   </div>
   <details class="graph-syntax" id="graphSyntax"><summary>Как записать формулу</summary>
    <p>Используй x, числа и параметры a, b, k, h. Можно писать 2x или 2*x. Степень записывай через ^, дробь через /, корень как sqrt(x) или root(3; x). Работают модуль, тригонометрия, логарифмы и композиции.</p>
    <p>Логарифм по основанию 2 записывай как log(x; 2). Для кусочной функции начни каждую строку с условия. Например, <code>x &lt; 0: -x</code> и <code>x &gt;= 0: x^2</code>. Условия проверяются сверху вниз.</p>
   </details>
  </form>`;
  const id=current();
  return `<div class="graph-form">
   <label class="geometry-field graph-type"><span>Вид графика</span><select id="graphKind">
    ${family.types.map(type=>`<option value="${type}" ${type===id?'selected':''}>${esc(graphs.labels[type])}</option>`).join('')}
   </select></label>
   ${graphs.options[id].length?`<fieldset class="fg-coefficients graph-coefficients" data-graph-model="${id}"><legend>Коэффициенты</legend>
    ${controlsFor(id)}</fieldset>`:''}
  </div>`;
 }
 function view(){
  if(mentorGlobalBlocked())return head('Графики и модели','Построение графиков доступно после завершения экзамена или диагностики.');
  return head('Графики и модели')+`<div id="graphWorkshop" class="fg-widget stack">
   ${wheel()}<p id="graphStatus" class="fg-status" role="status"></p>
   <section class="glass graph-result"><div id="graphResult"></div>
    <details class="graph-viewport"><summary>Пределы координатной сетки</summary>
     <form id="graphWindow" class="graph-form">
      <div class="graph-bounds">${[['lo','x от'],['hi','x до'],['ylo','y от'],['yhi','y до']].map(([key,title])=>
       `<label class="geometry-field"><span>${title}</span><input type="number" step="any" name="${key}" value="${viewState.window[key]}" required></label>`).join('')}</div>
      <div class="row"><button class="btn" type="submit">Применить</button><button type="button" class="btn" data-graph-reset>Сбросить вид</button></div>
     </form>
    </details>
   </section>
  </div>`;
 }
 const examples={polynomial:'a*x^3 - b*x',rational:'a/(x-h) + k',root:'a*sqrt(x-h)+k',composite:'sin(2*x) + x/3',
  piece:'x < 0: -x\nx >= 0: x^2',steps:'floor(x)'};
 function choose(id){
  const next=families.find(item=>item.id===id);
  if(!next||next===family)return;
  family=next;viewState.selected=null;
  const wheel=document.querySelector('#graphWheel');
  for(const button of wheel.querySelectorAll('button')){
   const selected=button.dataset.graphFamily===id;
   button.setAttribute('aria-pressed',String(selected));
   button.classList.toggle('academy-wheel-current',selected);
   button.classList.toggle('academy-wheel-near',selected);
   button.tabIndex=selected?0:-1;
  }
  refreshSetup();
 }
 function refreshSetup(){
  document.querySelector('#graphSetup').innerHTML=setup();
  status().textContent='';
  draw();
 }
 function details(rows){
  return `<dl class="fg-properties">${rows.map(([name,value,type])=>
   `<div><dt>${esc(name)}</dt><dd>${type==='tex'?zvMath.block({tex:value}):esc(value)}</dd></div>`).join('')}</dl>`;
 }
 function customModel(){
  const {lo,hi}=viewState.window;
  const recognized=compiled.recognize(parameters);
  if(recognized){
   const model=graphs.recognizeFormula(recognized,compiled.tex);
   const [title,description]=descriptions[model.id];
   return {model,title,description,rows:graphs.properties(model,(hi-lo)/2,viewState.window)};
  }
  const report=GraphFormula.inspect(compiled,parameters,lo,hi);
  const values=report.range;
  const spans=report.intervals.slice(0,6).map(([a,b,closedA,closedB])=>
   (closedA?'[':'(')+format(a)+'; '+format(b)+(closedB?']':')'));
  const rows=[
   ['Область определения',compiled.rules.join(' ')||(compiled.piecewise?'Определяется условиями ветвей.':'Вычисляй формулу при допустимых вещественных x.')],
   ['Участки в окне по вычислениям',spans.length?spans.join(' ∪ ')+(report.intervals.length>6?' и другие':''):
    report.defined?'Найдены отдельные точки':'Точки не найдены'],
   ['Нули в окне',report.allZeros?'Нулевая функция на построенном участке':report.roots.length?
    report.roots.slice(0,12).map(format).join('; ')+(report.roots.length>12?' и другие':''):'При вычислении не найдены'],
   ['Значение при x = 0',format(report.fn(0))],
   ['Выборка значений y',values.length?format(values[0])+' … '+format(values[1]):'В этом окне нет вычисленных точек']
  ];
  const sample=Array.from({length:7},(_,i)=>lo+i*(hi-lo)/6);
  return {model:{...report,id:'custom',label:'График по формуле',formula:compiled.tex,rootSeries:[],poleSeries:[],domain:[],range:[],
   extrema:[],increasing:[],decreasing:[],asymptotes:[],symmetry:[],samples:sample},
   title:'Исследование по формуле',
   description:'Проверь, при каких x выражение определено, затем найди f(0) и реши уравнение f(x) = 0. Вычисленные нули и значения ниже относятся к выбранному окну и служат ориентиром для аналитического решения.',
   rows};
 }
 function draw(){
  const node=document.querySelector('#graphResult');
  if(!node)return;
  const {lo,hi}=viewState.window;
  let data;
  if(family.id==='custom')data=customModel();
  else{
   const id=current(),model=graphs.modelFor(id,preset(id));
   const [title,description]=descriptions[id];
   data={model,title,description,rows:graphs.properties(model,(hi-lo)/2,viewState.window)};
  }
  const {model,title,description,rows}=data;
  lastModel=model;
  const flags=model.id==='custom'?['roots']:['roots','extrema','asymptotes','symmetry'];
  const tableOpen=node.querySelector('[data-graph-table]')?.open;
  const detailsOpen=node.querySelector('[data-graph-details]')?.open;
  node.innerHTML=`${zvMath.block({tex:model.formula})}<div class="graph-layout">
   <div class="graph-chart">
    ${graphs.graphic(model,{...viewState,span:(hi-lo)/2,flags})}
    <p class="fg-selection" id="graphPoint" aria-live="polite">${pointLabel()}</p>
    ${model.defined===false?'<p class="muted">У формулы нет вычисленных точек в выбранном окне. Проверь область определения или измени пределы сетки.</p>':''}
    <details data-graph-table ${tableOpen?'open':''}><summary>Таблица значений</summary>${graphs.tableHtml(model)}</details>
   </div>
   <div class="graph-explanation">
    <h2>${esc(title)}</h2><p>${esc(description)}</p>
    ${details(rows.slice(0,6))}
    ${rows.length>6?`<details data-graph-details ${detailsOpen?'open':''}><summary>Знаки, экстремумы и другие свойства</summary>${details(rows.slice(6))}</details>`:''}
   </div></div>`;
 }
 function pointLabel(){
  const x=viewState.selected;
  if(x===null||!lastModel)return 'Выбери точку на графике касанием или клавишами со стрелками.';
  const y=lastModel.fn(x);
  return Number.isFinite(y)?'x = '+format(x)+' · y = '+format(y):'x = '+format(x)+' · значение не определено';
 }
 function selectPoint(node,x,focus=false){
  if(x===null)return;
  viewState.selected=x;
  const target=document.querySelector('#graphResult .graph-chart');
  const {lo,hi}=viewState.window;
  node.outerHTML=graphs.graphic(lastModel,{...viewState,span:(hi-lo)/2,
   flags:lastModel.id==='custom'?['roots']:['roots','extrema','asymptotes','symmetry']});
  target.querySelector('#graphPoint').textContent=pointLabel();
  if(focus)target.querySelector('[data-fg-plot]').focus({preventScroll:true});
 }
 function updateParameter(field){
  const id=field.closest('[data-graph-model]')?.dataset.graphModel;
  const key=field.dataset.graphNumber||field.dataset.graphRange;
  const option=graphs.options[id]?.find(item=>item.name===key);
  if(!option||id!==current())return;
  const value=Number(field.value);
  const valid=field.value!==''&&Number.isFinite(value)&&value>=option.min&&value<=option.max&&(!option.valid||option.valid(value));
  field.setAttribute('aria-invalid',String(!valid));
  if(!valid){status().textContent='Проверь значение коэффициента в поле «'+option.label+'».';return;}
  preset(id)[key]=value;
  document.querySelectorAll(`[data-graph-number="${key}"],[data-graph-range="${key}"]`).forEach(control=>{
   control.value=value;control.removeAttribute('aria-invalid');
  });
  status().textContent='';draw();
 }
 function buildFormula(form){
  const field=form.querySelector('#graphFormula');
  try{
   compiled=GraphFormula.compile(field.value);source=field.value;appliedSource=source;
   document.querySelector('#graphFormulaCoefficients').innerHTML=coefficientFields();
   field.removeAttribute('aria-invalid');status().textContent='';viewState.selected=null;draw();
  }catch(error){
   field.setAttribute('aria-invalid','true');status().textContent=error.message;
  }
 }
 function updateWindow(form,reset=false){
  const window=reset?{...initialWindow}:Object.fromEntries(Object.entries(viewState.window).map(([key])=>[key,form.elements[key].valueAsNumber]));
  if(!Object.values(window).every(x=>Number.isFinite(x)&&Math.abs(x)<=1000000)||window.hi-window.lo<1e-4||window.yhi-window.ylo<1e-4){
   status().textContent='Задай возрастающие границы по каждой оси. Минимальный интервал — 0,0001.';return;
  }
  viewState.window=window;viewState.selected=null;
  if(reset)for(const [key,value] of Object.entries(window))form.elements[key].value=value;
  status().textContent='';draw();
 }
 function bind(){
  const element=document.querySelector('#graphWorkshop');
  if(!element)return;
  const wheel=element.querySelector('#graphWheel');
  const center=button=>{wheel.scrollLeft=button.offsetLeft+button.offsetWidth/2-wheel.clientWidth/2;};
  bindCenteredWheel(wheel,button=>choose(button.dataset.graphFamily));
  element.addEventListener('click',event=>{
   const button=event.target.closest('[data-graph-family]');
   if(button){center(button);choose(button.dataset.graphFamily);}
   const plot=event.target.closest('[data-fg-plot]');
   if(plot)selectPoint(plot,graphs.pointFromPlot(plot,event.clientX,viewState.window.lo,viewState.window.hi));
   if(event.target.closest('[data-graph-reset]'))updateWindow(element.querySelector('#graphWindow'),true);
  });
  element.addEventListener('keydown',event=>{
   const button=event.target.closest('[data-graph-family]');
   if(button&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
    event.preventDefault();
    const active=families.indexOf(family),next=event.key==='Home'?0:event.key==='End'?families.length-1:
     Math.max(0,Math.min(families.length-1,active+(event.key==='ArrowRight'?1:-1)));
    const target=wheel.querySelector(`[data-graph-family="${families[next].id}"]`);
    center(target);choose(families[next].id);target.focus({preventScroll:true});
   }
   const plot=event.target.closest('[data-fg-plot]');
   if(plot&&['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();
    const {lo,hi}=viewState.window,dx=(hi-lo)/24*(event.key==='ArrowRight'?1:-1);
    selectPoint(plot,Math.max(lo,Math.min(hi,(viewState.selected??(lo+hi)/2)+dx)),true);
   }
  });
  element.addEventListener('input',event=>{
   const field=event.target;
   if(field.matches('[data-graph-range]'))updateParameter(field);
   if(field.id==='graphFormula'){
    source=field.value;field.removeAttribute('aria-invalid');
    status().textContent=source===appliedSource?'':'Нажми «Построить», чтобы применить новую формулу.';
   }
  });
  element.addEventListener('change',event=>{
   const field=event.target;
   if(field.id==='graphKind'&&family.types.includes(field.value)){
    templates.set(family.id,field.value);
    status().textContent='';viewState.selected=null;
    const previous=element.querySelector('.graph-coefficients');
    if(previous)previous.remove();
    const options=graphs.options[field.value];
    if(options.length)field.closest('label').insertAdjacentHTML('afterend',
     `<fieldset class="fg-coefficients graph-coefficients" data-graph-model="${field.value}"><legend>Коэффициенты</legend>${controlsFor(field.value)}</fieldset>`);
    draw();
   }
   if(field.matches('[data-graph-number]'))updateParameter(field);
   if(field.matches('[data-custom-parameter]')){
    const name=field.dataset.customParameter,value=field.valueAsNumber;
    if(!Number.isFinite(value)||Math.abs(value)>1000000){status().textContent='Проверь значение параметра '+name+'.';field.setAttribute('aria-invalid','true');return;}
    parameters[name]=value;status().textContent='';field.removeAttribute('aria-invalid');draw();
   }
   if(field.id==='graphExample'&&Object.hasOwn(examples,field.value)){
    const form=element.querySelector('#graphFormulaForm');
    form.querySelector('#graphFormula').value=examples[field.value];buildFormula(form);field.value='';
   }
  });
  element.addEventListener('submit',event=>{
   event.preventDefault();
   if(event.target.id==='graphWindow')updateWindow(event.target);
   if(event.target.id==='graphFormulaForm'){
    buildFormula(event.target);
    if(!event.target.querySelector('[aria-invalid="true"]')){
     const plot=element.querySelector('[data-fg-plot]');
     if(plot?.getBoundingClientRect().top>window.innerHeight-180)plot.scrollIntoView({block:'start'});
    }
   }
  });
  draw();
 }
 return Object.freeze({view,bind});
})();
