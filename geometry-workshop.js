/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.111 */
'use strict';

const GeometryWorkshop=(()=>{
 const engine=geometrySolver;
 const families=geometryHelper.families;
 const topics={
  triangle:['У любого треугольника три стороны и три угла. Сумма внутренних углов равна 180°. Любая сторона короче суммы двух других.',
   'P = a + b + c; S = a·hₐ/2, где hₐ — высота к стороне a.',[/сумма углов треугольника/i,/площадь треугольника/i,/теорема синусов/i]],
  right:['Катеты образуют прямой угол. Напротив него лежит гипотенуза — самая длинная сторона. В этой схеме прямой угол при B, гипотенуза AC = c.',
   'c² = a² + b²; S = a·b/2.',[/теорема пифагора/i,/прямоугольн.*треугольник/i]],
  isosceles:['Две боковые стороны равны. Углы при основании равны. Биссектриса угла между боковыми сторонами одновременно является медианой и высотой.',
   'AB = BC и ∠A = ∠C при основании AC.',[/равнобедренн.*треугольник/i,/медиан.*биссектрис/i]],
  equilateral:['Все стороны равны, поэтому каждый угол равен 60°. Любая высота одновременно является медианой и биссектрисой.',
   'P = 3a; S = (a²·√3)/4.',[/равносторонн.*треугольник/i,/площадь треугольника/i]],
  square:['У квадрата четыре равные стороны и четыре прямых угла. Диагонали равны, перпендикулярны и делятся пополам.',
   'P = 4a; S = a²; d = a·√2.',[/квадрат/i,/диагонал.*прямоугольник/i]],
  rectangle:['Противоположные стороны равны и параллельны. Диагонали равны и делят друг друга пополам. Диагональ с двумя соседними сторонами образует прямоугольный треугольник.',
   'P = 2(a + b); S = a·b; d² = a² + b².',[/прямоугольник/i,/теорема пифагора/i]],
  parallelogram:['Противоположные стороны параллельны и равны. Чтобы найти площадь, умножь основание на высоту, опущенную к нему.',
   'S = a·h; P = 2(a + b).',[/параллелограмм/i]],
  rhombus:['У ромба четыре равные стороны. Диагонали пересекаются под прямым углом, делятся пополам и делят углы ромба пополам.',
   'P = 4a; S = d·e/2, где d и e — диагонали.',[/ромб/i,/площадь параллелограмма/i]],
  trapezoid:['У трапеции одна пара параллельных сторон. Средняя линия соединяет середины боковых сторон и параллельна основаниям.',
   'm = (a + b)/2; S = m·h.',[/трапеци/i,/средняя линия/i]],
  isoTrapezoid:['У равнобедренной трапеции равны боковые стороны, углы при каждом основании и диагонали.',
   'S = ((a + b)·h)/2.',[/равнобедренн.*трапеци/i,/трапеци/i]],
  kite:['У дельтоида две пары равных соседних сторон. Диагональ, соединяющая вершины между равными сторонами, служит осью симметрии и перпендикулярна второй диагонали.',
   'P = 2(a + b); S = d·e/2.',[/дельтоид/i,/площадь.*четырёхугольник/i]],
  regular:['У правильного многоугольника равны стороны и углы. Соедини центр со всеми вершинами, чтобы получить равные треугольники.',
   'P = n·a; S = P·r/2, где r — расстояние от центра до стороны.',[/правильн.*многоугольник/i,/многоугольник/i]],
  polygon:['Вершины перечисляют по порядку обхода контура. Периметр можно найти по длинам сторон, площадь — по сумме ориентированных произведений координат.',
   'Сумма внутренних углов простого n-угольника равна (n − 2)·180°.',[/многоугольник/i,/координат.*плоскост/i]],
  circle:['Окружность состоит из точек на расстоянии r от центра. Круг включает окружность и область внутри неё.',
   'd = 2r; L = 2πr; S = πr².',[/длина окружности/i,/площадь круга/i,/окружность.*круг/i]],
  sector:['Сектор ограничен двумя радиусами и дугой. Его площадь составляет такую же долю площади круга, какую центральный угол составляет от полного угла.',
   'L = (π·r·θ)/(180°); S = (r·L)/2. Угол θ указан в градусах.',[/сектор/i,/длина дуги/i,/площадь круга/i]],
  segment:['Сегмент — часть круга между хордой и дугой. Для малого сегмента от площади сектора вычитают площадь треугольника между двумя радиусами и хордой.',
   'S = (r²·(θ − sin θ))/2, где θ — угол дуги в радианах.',[/сегмент/i,/длина дуги/i,/площадь круга/i]],
  ellipse:['Для любой точки эллипса сумма расстояний до двух фокусов постоянна. Если полуоси равны, эллипс становится окружностью.',
   'S = π·w·u, где w и u — полуоси.',[/эллипс/i,/площадь круга/i]],
  cube:['У куба шесть равных квадратных граней. Все рёбра одинаковой длины. Пространственная диагональ соединяет противоположные вершины.',
   'V = a³; S = 6a²; d = a·√3.',[/куб/i,/параллелепипед/i]],
  box:['Грани прямоугольного параллелепипеда — прямоугольники. Его размеры задают длина, ширина и высота.',
   'V = a·b·h; d² = a² + b² + h².',[/параллелепипед/i,/теорема пифагора/i]],
  triPrism:['У прямой треугольной призмы основания — два равных треугольника, боковые грани — прямоугольники. Высота равна длине бокового ребра.',
   'V = S осн.·h; S бок. = P осн.·h.',[/призм/i,/площадь треугольника/i]],
  pyramid:['У правильной четырёхугольной пирамиды квадрат в основании. Высота проходит через его центр. Апофема — высота боковой грани.',
   'V = (S осн.·h)/3; S бок. = (P осн.·l)/2.',[/пирамид/i]],
  tetrahedron:['У правильного тетраэдра четыре грани в форме равносторонних треугольников. Все шесть рёбер равны.',
   'S = a²·√3; V = (a³·√2)/12.',[/тетраэдр/i,/правильн.*многогранник/i]],
  cylinder:['У прямого цилиндра два равных круглых основания. Развёртка боковой поверхности — прямоугольник со сторонами h и 2πr.',
   'V = πr²h; S бок. = 2πrh.',[/цилиндр/i]],
  cone:['У прямого кругового конуса высота проходит через центр основания. Радиус, высота и образующая образуют прямоугольный треугольник.',
   'l² = r² + h²; V = (πr²h)/3.',[/конус/i]],
  frustum:['Усечённый конус получается при сечении конуса плоскостью, параллельной основанию. У него два круглых основания с радиусами R и r.',
   'V = (π·h·(R² + Rr + r²))/3.',[/усечённ.*конус/i,/конус/i]],
  sphere:['Сфера — поверхность шара. Сечение шара плоскостью образует круг. Наибольшее сечение проходит через центр.',
   'S сферы = 4πr²; V шара = (4πr³)/3.',[/шар|сфера/i]]
 };
 const modes=[['study','Фигуры и правила'],['proof','Доказательства'],['build','Построения и 3D'],['tasks','Задачи по шагам']];
 const drafts=new Map();
 const lastFigures=new Map();
 let mode='study',family=families[0],selected=family.figures[0];
 function solution(shape,draft){
  if(shape.id==='polygon'){
   const report=engine.polygon(draft?.text??engine.polygonExample);
   return report.error||report.empty?{error:report.error||'Введи координаты вершин.'}:{values:report};
  }
  const data=draft?.fields?Object.fromEntries(Object.entries(draft.fields).filter(([,n])=>n.trim()).map(([key,n])=>[key,engine.number(n)])):shape.example;
  const result=engine.solve(shape.id,data);
  if(result.error)return result;
  const complete=result.solutions.find(item=>shape.dimensions.every(key=>Number.isFinite(item.values[key])));
  return complete||{error:'Для чертежа нужны дополнительные размеры. Их можно указать в помощнике по геометрии.'};
 }
 function related(shape){
  const patterns=topics[shape.id][2];
  return [...new Set(patterns.flatMap(pattern=>RULES.filter(rule=>allowedRule(rule.id)&&pattern.test(rule.name)&&
   /геометри|планиметр|стереометр|тригонометр/i.test(rule.group)).map(rule=>rule.id)))].slice(0,8);
 }
 function figure(){
  const shape=engine.shapes[selected],draft=drafts.get(selected);
  const [description,formula]=topics[selected];
  const fields=Object.entries(shape.example).map(([key,value])=>`<label class="geometry-field">
    <span>${esc(shape.labels[key]||engine.names[key]||key)}</span>
    <input type="text" inputmode="decimal" name="${key}" value="${esc(draft?.fields?.[key]??String(Number(value.toPrecision(14))))}"></label>`).join('');
  return `<section class="glass workshop-study">
    <div><h2>${esc(shape.name)}</h2>${geometryHelper.diagram(0,shape.name,shape.kind==='solid'?'Аксонометрия':'Чертёж по размерам')}</div>
    <div class="workshop-note">
     <h3>Свойства и формулы</h3><p>${zvMath.inline(description)}</p>
     ${formula.split('; ').map(expression=>`<p class="formula">${zvMath.inline(expression)}</p>`).join('')}
     ${WorkshopUI.rules(related(shape))}
     ${btn('workshopMeasure','Решить задачу с этой фигурой','','data-id="'+shape.id+'"')}
    </div>
    <form class="workshop-measure">
     <h3>Изменить размеры примера</h3>
     ${shape.id==='polygon'?`<label class="geometry-field"><span>Вершины по порядку обхода</span>
      <textarea name="coordinates" rows="5" maxlength="1500">${esc(draft?.text??engine.polygonExample)}</textarea></label>`:
      `<div class="geometry-fields">${fields}</div>`}
     <button type="submit" class="btn primary">Обновить чертёж</button><p class="workshop-feedback" role="status"></p>
    </form>
   </section>`;
 }
 const constructions=()=>GW_TABS.filter(([id])=>id!=='proof'&&id!=='tasks');
 function content(){
  if(mode==='study')return `<section class="glass workshop-choice">
   <h2>Семейство фигур</h2>
   ${WorkshopUI.wheel(families.map(item=>({...item,title:item.name})),family.id,'Семейство фигур',{named:true})}
   <div data-geometry-study-kind>${species()}</div></section><div data-geometry-study-model>${figure()}</div>`;
  if(mode==='proof'||mode==='tasks'){
   const related=WorkshopUI.rules(gwRuleIds(mode));
   return (mode==='proof'?gwProofView():gwTaskView())+
    (related?`<section class="glass">${related}</section>`:'');
  }
  return `<section class="glass stack">
    <label class="geometry-field workshop-select"><span>Построение</span>
     <select id="workshopConstruction">${constructions().map(([id,label])=>
      `<option value="${id}" ${gwTab===id?'selected':''}>${esc(label)}</option>`).join('')}</select>
    </label>
    <div id="gwPlot"></div><div id="gwInfo"></div>${gwControls()}
    ${WorkshopUI.rules(gwRuleIds())}
    ${gwBtn('gwReset','Сбросить параметры','reset')}
   </section>`;
 }
 function species(){
  return `<label class="geometry-field workshop-select"><span>Вид фигуры</span><select id="workshopGeometryKind">
   ${family.figures.map(id=>`<option value="${id}" ${selected===id?'selected':''}>${esc(engine.shapes[id].name)}</option>`).join('')}
  </select></label>`;
 }
 function view(){
  if(geometryHelper.blocked())return head('Геометрия','Мастерская доступна после завершения экзамена или диагностики.');
  return head('Геометрия')+`<div id="geometryWorkshop" class="geometry-helper stack">
   <div class="workshop-modes" role="group" aria-label="Режим мастерской">
    ${modes.map(([id,label])=>btn('workshopGeometryMode',label,mode===id?'tab active':'tab',`data-id="${id}" aria-pressed="${mode===id}"`)).join('')}
   </div>${content()}</div>`;
 }
 function update(root){
  const shape=engine.shapes[selected],draft=drafts.get(selected);
  const result=solution(shape,draft);
  const target=root.querySelector('.workshop-feedback');
  target.textContent=result.error||'';
  if(result.error)return;
  geometryHelper.mountDrawings([{shape,values:result.values}]);
  if(draft)target.textContent='Чертёж обновлён.';
 }
 function bind(){
  const root=document.querySelector('#geometryWorkshop');
  if(!root)return;
  if(mode==='build'){
   root.querySelector('#workshopConstruction').addEventListener('change',event=>{
    const {value}=event.target;
    if(!constructions().some(([id])=>id===value))return;
    gwTab=value;
    render();
    document.querySelector('#workshopConstruction')?.focus({preventScroll:true});
   });
   return;
  }
  if(mode!=='study')return;
  const shapeBox=root.querySelector('[data-geometry-study-kind]');
  const figureBox=root.querySelector('[data-geometry-study-model]');
  const renderFigure=()=>{figureBox.innerHTML=figure();update(root);};
  WorkshopUI.bind(root,id=>{
   family=families.find(item=>item.id===id);
   selected=lastFigures.get(id)||family.figures[0];
   shapeBox.innerHTML=species();renderFigure();
  });
  root.addEventListener('change',event=>{
   if(event.target.id==='workshopGeometryKind'&&family.figures.includes(event.target.value)){
    selected=event.target.value;
    lastFigures.set(family.id,selected);
    renderFigure();
   }
  });
  root.addEventListener('submit',event=>{
   if(!event.target.matches('.workshop-measure'))return;
   event.preventDefault();
   const values=Object.fromEntries(new FormData(event.target));
   const draft=selected==='polygon'?{text:values.coordinates}:{fields:values};
   const result=solution(engine.shapes[selected],draft);
   if(result.error){root.querySelector('.workshop-feedback').textContent=result.error;return;}
   drafts.set(selected,draft);update(root);
  });
  update(root);
 }
 function setMode(id){
  if(!modes.some(([key])=>key===id)||geometryHelper.blocked())return;
  mode=id;
  if(mode==='build'&&['proof','tasks'].includes(gwTab))gwTab='triangle';
  render();document.querySelector(`[data-action="workshopGeometryMode"][data-id="${id}"]`)?.focus({preventScroll:true});
 }
 return Object.freeze({view,bind,setMode});
})();
