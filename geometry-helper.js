/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.112 */
'use strict';

const geometryHelper = (() => {
 const engine=geometrySolver;
 const {shapes,names,symbol,solve,parse,prove,pretty}=engine;
 const {topics,theorems,coordinateTasks,exampleText,proveTheorem,proveCoordinates}=geometryProofs;
 const proofTasks={
  similar:{title:'Подобие двух треугольников',topic:'triangles'},
  congruent:{title:'Равенство двух треугольников',topic:'triangles'},
  parallel:{title:'Подобие при параллельном сечении',topic:'triangles'},
  ...theorems,...coordinateTasks
 };
 const degree=Math.PI/180;
 const triangleSideKeys=['AB','BC','AC'].map(segment=>engine.triangleSides[segment]);
 const drafts=new Map();
 const families=[
  {id:'triangles',name:'Треугольники',icon:'△',figures:['triangle','right','isosceles','equilateral']},
  {id:'quadrilaterals',name:'Четырёхугольники',icon:'▱',figures:['square','rectangle','parallelogram','rhombus','trapezoid','isoTrapezoid','kite']},
  {id:'polygons',name:'Многоугольники',icon:'⬡',figures:['regular','polygon']},
  {id:'circles',name:'Круг и эллипс',icon:'◯',figures:['circle','sector','segment','ellipse']},
  {id:'polyhedra',name:'Многогранники',icon:'◇',figures:['cube','box','triPrism','pyramid','tetrahedron']},
  {id:'solids',name:'Тела вращения',icon:'◉',figures:['cylinder','cone','frustum','sphere']}
 ];
 let family=families[0],selected='triangle',proofMode=false,proofTopic='triangles',goal='similar';
 const lastShape=new Map();
 const lastProof=new Map();
 const proofDrafts=new Map();
 const proofDraft=()=>proofDrafts.get(goal)||{text:'',premises:[],reviewed:false};
 const makeDraft=()=>({fields:{},text:'',variant:0});
 const testing={first:makeDraft(),second:makeDraft(),relations:'',parallel:''};
 const draftFor=id=>{
  if(!drafts.has(id))drafts.set(id,makeDraft());
  return drafts.get(id);
 };
 const fmt=(key,value,unit='')=>{
  const suffix=engine.degrees.has(key)?'°':unit?(engine.area.has(key)?' '+unit+'²':key==='V'?' '+unit+'³':engine.length.has(key)?' '+unit:''):'';
  return pretty(value)+suffix;
 };
 const describe=(shape,key)=>shape.labels[key]||names[key]||key;
 const proofLabels=[
  {a:'AB (a)',b:'BC (b)',c:'AC (c)',A:'∠A',B:'∠B',C:'∠C'},
  {a:'DE (a)',b:'EF (b)',c:'DF (c)',A:'∠D',B:'∠E',C:'∠F'}
 ];
 const proofName=(key,t)=>proofLabels[t][key];
 const field=(key,label,value='')=>`<label class="geometry-field"><span>${esc(label)}</span><input type="text" inputmode="text"
  spellcheck="false" autocomplete="off" maxlength="100" data-geometry-field="${key}" value="${esc(value)}"
  placeholder="${engine.degrees.has(key)?'°':'—'}"></label>`;
 const complexKeys = new Set(['ha','hb','hc','ma','mb','mc','la','lb','lc','sinA','sinB','sinC','cosA','cosB','cosC','tanA','tanB','tanC','P','S','Sl','St','B0','r','R','V','L','m','q','p','d','e','l','g','v','t']);
 function calculatorFields(shape,draft) {
  const visible=shape.fields.filter(k=>!complexKeys.has(k)||shape.dimensions.includes(k));
  const other=shape.fields.filter(k=>!visible.includes(k));
  if(!visible.length)visible.push(other.shift());
  const inputs=keys=>keys.map(k=>field(k,describe(shape,k),draft.fields[k])).join('');
  return `<details class="geometry-more" ${Object.values(draft.fields).some(Boolean)?'open':''}>
   <summary>Ввести по полям</summary><div class="geometry-fields">${inputs(visible)}</div>
   ${other.length?`<details class="geometry-more" ${other.some(k=>draft.fields[k])?'open':''}><summary>Другие величины</summary>
   <div class="geometry-fields">${inputs(other)}</div></details>`:''}</details>`;
 }
 function normalForm() {
  const shape=shapes[selected],draft=draftFor(selected);
  if(shape.id==='polygon')return `<form id="geometryCalcForm" class="glass geometry-form">
   <h2>Координаты вершин</h2>
   <label class="geometry-field"><span>Вершины по порядку обхода</span>
    <textarea id="geometryGiven" maxlength="1500" rows="5" placeholder="A(0; 0)&#10;B(6; 0)&#10;C(6; 4)" aria-describedby="geometryGivenHint">${esc(draft.text)}</textarea>
   </label>
   <small id="geometryGivenHint" class="muted">Запиши каждую вершину с новой строки. Поддерживаются вогнутые многоугольники.</small>
   <div class="row"><button class="btn primary" type="submit">Рассчитать и построить</button>
    <button class="btn soft-action" type="button" data-geometry-example>Вставить пример</button><button class="btn soft-action" type="button" data-geometry-clear>Очистить</button></div>
  </form>`;
  const placeholder=Object.entries(shape.example).slice(0,3).map(([k,v])=>`${symbol[k]||k} = ${pretty(v)}`).join('; ');
  return `<form id="geometryCalcForm" class="glass geometry-form">
   <h2>Дано</h2>
   ${isTriangle(shape)?'<p class="geometry-notation">AB = a <span>·</span> BC = b <span>·</span> AC = c</p>':''}
   <label class="geometry-field"><span>Величины из условия</span>
    <textarea id="geometryGiven" maxlength="1500" rows="2" placeholder="${esc(placeholder)}" aria-describedby="geometryGivenHint">${esc(draft.text)}</textarea>
   </label>
   <small id="geometryGivenHint" class="muted">Например, «${esc(placeholder)}». Можно заполнить только известные величины.</small>
   ${calculatorFields(shape,draft)}
   <div class="row"><button class="btn primary" type="submit">Рассчитать и построить</button>
    <button class="btn soft-action" type="button" data-geometry-example>Вставить пример</button><button class="btn soft-action" type="button" data-geometry-clear>Очистить</button></div>
  </form>`;
 }
 function proofForm(){
  const candidates=Object.entries(proofTasks).filter(([,task])=>task.topic===proofTopic);
  const options=items=>items.map(([id,task])=>
   `<option value="${id}" ${goal===id?'selected':''}>${esc(task.title.replace(/ по координатам$/u,''))}</option>`).join('');
  const theoretical=candidates.filter(([id])=>!coordinateTasks[id]);
  const coordinate=candidates.filter(([id])=>coordinateTasks[id]);
  const choices=theoretical.length&&coordinate.length?
   `<optgroup label="По условию">${options(theoretical)}</optgroup><optgroup label="По координатам">${options(coordinate)}</optgroup>`:
   options(candidates);
  return `<form id="geometryProofForm" class="glass geometry-form">
    <h2>Что нужно доказать</h2>
    <div class="geometry-proof-selectors">
     <label class="geometry-field"><span>Раздел</span><select id="geometryProofTopic">
      ${Object.entries(topics).map(([id,title])=>`<option value="${id}" ${proofTopic===id?'selected':''}>${title}</option>`).join('')}
     </select></label>
     <label class="geometry-field"><span>Утверждение</span><select id="geometryProofGoal">
      ${choices}
     </select></label>
    </div>
    ${proofInputs()}
    <div class="row geometry-actions"><button class="btn primary" type="submit">Проверить доказательство</button>
    <button class="btn soft-action" type="button" data-geometry-example>${theorems[goal]?'Показать пример':'Вставить пример'}</button>
    <button class="btn soft-action" type="button" data-geometry-clear>Очистить</button></div>
   </form>`;
 }
 function proofInputs(){
  const draft=proofDraft();
  if(theorems[goal])return `<p class="geometry-notation">${zvMath.inline(theorems[goal].conclusion)}</p>
   <fieldset class="geometry-premises">
   <legend>Дано в задаче</legend>
   <p class="muted">Отметь только условия, которые известны из задачи.</p>
   ${theorems[goal].premises.map((premise,i)=>`<label><input type="checkbox" name="premise" value="${i}" ${draft.premises.includes(i)?'checked':''}>
    <span>${zvMath.inline(premise)}</span></label>`).join('')}
  </fieldset>`;
  const coordinate=coordinateTasks[goal];
  if(coordinate)return `<label class="geometry-field"><span>Координаты точек</span>
   <textarea id="geometryRelations" maxlength="1500" rows="${coordinate.labels.length}" placeholder="${esc(exampleText(coordinate))}"
    aria-describedby="geometryRelationsHint">${esc(draft.text)}</textarea></label>
   <small id="geometryRelationsHint" class="muted">Нужны точки ${[...coordinate.labels].join(', ')}. Записывай по одной точке на строку, например ${coordinate.dimensions===2?'A(1; 2)':'A(1; 2; 3)'}.</small>`;
  if(goal==='parallel')return `<label class="geometry-field"><span>Связи из условия для △ABC и △ADE</span>
   <textarea id="geometryRelations" maxlength="1500" rows="2" placeholder="D ∈ AB; E ∈ AC; DE ∥ BC" aria-describedby="geometryRelationsHint">${esc(testing.parallel)}</textarea>
  </label><small id="geometryRelationsHint" class="muted">D и E — внутренние точки сторон AB и AC.</small>`;
  return triangleProofFields();
 }
 function triangleProofFields(){
  return `<div class="geometry-proof-fields">${[testing.first,testing.second].map((draft,t)=>`<fieldset data-geometry-triangle="${t}">
      <legend>△${t?'DEF':'ABC'}</legend>
      <div class="geometry-fields">${['a','b','c','A','B','C'].map(k=>field(k,proofName(k,t),draft.fields[k])).join('')}</div>
    </fieldset>`).join('')}</div>
    <label class="geometry-field"><span>Связи из условия</span>
     <textarea id="geometryRelations" maxlength="1500" rows="2" placeholder="∠A = ∠D; AB/DE = AC/DF" aria-describedby="geometryRelationsHint">${esc(testing.relations)}</textarea>
    </label>
    <small id="geometryRelationsHint" class="muted">Укажи равные углы, стороны или отношения. Например, ∠A = ∠D; AB = DE; ∠B = 90°.</small>`;
 }
 function workspace(){
  return `${proofMode?proofForm():normalForm()}<section id="geometryOutput" aria-labelledby="geometryOutputTitle"></section>`;
 }
 const blocked=()=>mentorGlobalBlocked()||Boolean(state.session&&!state.session.done&&state.session.type==='diagnostic');
 function view(){
  if(blocked())return head('Помощник по геометрии','Помощник доступен после завершения экзамена или диагностики.');
  return head('Помощник по геометрии','Построй фигуру по условию или разберись, как доказать утверждение.')
   +`<div id="geometryHelper" class="geometry-helper stack">
   <div class="geometry-mode row" role="group" aria-label="Режим работы">
    <button type="button" class="btn" data-geometry-mode="calc" aria-pressed="${!proofMode}">Построение и расчёт</button>
    <button type="button" class="btn" data-geometry-mode="proof" aria-pressed="${proofMode}">Доказательство</button>
   </div>
   <section id="geometryFigure" class="geometry-choice glass" ${proofMode?'hidden':''} aria-label="Выбор фигуры">
    <h2 id="geometryFamilyTitle" aria-live="polite" aria-atomic="true">${esc(family.name)}</h2>
    <div class="academy-wheel-frame geometry-wheel-frame geometry-icon-wheel">
     <div id="geometryWheel" class="academy-wheel" role="group" aria-label="Выбор семейства фигур">
      ${families.map(item=>`<button type="button" class="btn${family===item?' academy-wheel-current academy-wheel-near':''}"
       data-geometry-family="${item.id}" aria-label="${esc(item.name)}" aria-pressed="${family===item}" tabindex="${family===item?0:-1}">
        <span aria-hidden="true">${item.icon}</span></button>`).join('')}
     </div>
    </div>
    ${figurePicker()}
   </section>
   <div id="geometryWorkspace" class="stack">${workspace()}</div>
  </div>`;
 }
 const ready=()=>typeof page!=='undefined'&&page==='geometryHelper'&&!blocked();
 const output=()=>document.getElementById('geometryOutput');
 function figurePicker(){
  return `<label class="geometry-field geometry-type"><span>Вид фигуры</span><select id="geometryType">
   ${family.figures.map(id=>`<option value="${id}" ${selected===id?'selected':''}>${esc(shapes[id].name)}</option>`).join('')}
  </select></label>`;
 }
 function selectFamily(id,recenter=false){
  if(!ready()||proofMode)return;
  const wheel=document.getElementById('geometryWheel');
  const next=wheel.querySelector(`[data-geometry-family="${id}"]`);
  if(!next)return;
  if(recenter)wheel.scrollLeft=next.offsetLeft+next.offsetWidth/2-wheel.clientWidth/2;
  if(family.id===id)return;
  family=families.find(item=>item.id===id);
  selected=lastShape.get(id)||family.figures[0];
  document.getElementById('geometryFamilyTitle').textContent=family.name;
  for(const button of wheel.querySelectorAll('button')){
   const current=button===next;
   button.classList.toggle('academy-wheel-current',current);
   button.setAttribute('aria-pressed',String(current));
   button.tabIndex=current?0:-1;
  }
  document.querySelector('.geometry-type').outerHTML=figurePicker();
  rebuild();
 }
 function bind(){
  observer?.disconnect();
  drawings=[];
  if(!ready())return;
  const wheel=document.getElementById('geometryWheel');
  bindCenteredWheel(wheel,button=>selectFamily(button.dataset.geometryFamily),()=>!proofMode);
  if(!proofMode)selectFamily(family.id,true);
  display();
 }
 function fieldsInto(form,draft) {
  draft.fields=Object.fromEntries([...form.querySelectorAll('[data-geometry-field]')].map(e=>[e.dataset.geometryField,e.value]));
 }
 function given(draft,shape) {
  const data=parse(draft.text,shape.id);
  for(const [key,text] of Object.entries(draft.fields)) {
   if(!text.trim())continue;
   const parsed=parse(`${key} = ${text.trim()}`,shape.id);
   data.errors.push(...parsed.errors);
   const value=parsed.values[key];
   if(value===undefined)continue;
   if(key in data.values&&!engine.near(data.values[key],value))data.errors.push(`Для «${describe(shape,key)}» введены разные значения в тексте и в поле.`);
   else data.values[key]=value;
   for(const unit of parsed.unitNames)data.unitNames.add(unit);
  }
  if(data.unitNames.size>1&&!data.errors.some(s=>s.includes('одной единице')))data.errors.push('Сначала приведи данные к одной единице длины.');
  return data;
 }
 function syncInput(reviewed=false){
  const form=document.querySelector('#geometryWorkspace form');
  if(!form)return;
  if(proofMode) {
   if(theorems[goal]||coordinateTasks[goal])proofDrafts.set(goal,{
    text:form.querySelector('textarea')?.value||'',
    premises:[...form.querySelectorAll('[name="premise"]:checked')].map(input=>Number(input.value)),
    reviewed
   });
   else if(goal==='parallel')testing.parallel=form.querySelector('textarea').value;
   else {
    [testing.first,testing.second].forEach((d,i)=>fieldsInto(form.querySelector(`[data-geometry-triangle="${i}"]`),d));
    testing.relations=form.querySelector('textarea').value;
   }
  } else {
   const draft=draftFor(selected);
   fieldsInto(form,draft);
   draft.text=form.querySelector('textarea').value;
   draft.variant=0;
  }
 }
 function fillExample(){
  if(proofMode){
   if(theorems[goal]){proofDrafts.set(goal,{premises:theorems[goal].premises.map((_,i)=>i),text:'',reviewed:true});return;}
   if(coordinateTasks[goal]){proofDrafts.set(goal,{text:exampleText(coordinateTasks[goal]),premises:[],reviewed:true});return;}
   if(goal==='parallel'){testing.parallel='D ∈ AB; E ∈ AC; DE ∥ BC';return;}
   testing.first.fields={a:'4',b:'3',c:'5'};
   testing.second.fields=goal==='similar'?{a:'8',b:'6',c:'10'}:{a:'4',b:'3',c:'5'};
   testing.relations='';
  } else {
   const draft=draftFor(selected);
   draft.fields={};
   draft.text=selected==='polygon'?engine.polygonExample:Object.entries(shapes[selected].example).map(([k,v])=>`${symbol[k]||k} = ${v}`).join('; ');
   draft.variant=0;
  }
 }
 const errorsHTML=errors=>`<div class="geometry-feedback glass" role="alert"><h2 id="geometryOutputTitle">Проверь условие</h2>
  <ul>${errors.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>`;
 const isTriangle=shape=>shape.fields.includes('sinA');
 function triangleModel(values,labels='ABC') {
  const points=engine.trianglePoints(values);
  const heights=engine.oppositeSides.map((side,i)=>{
   const key='h'+side;
   const p=points[i],a=points[(i+1)%3],b=points[(i+2)%3];
   const dx=b[0]-a[0],dy=b[1]-a[1],t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy);
   const foot=[a[0]+t*dx,a[1]+t*dy];
   return [[p,foot,key],...(t<-1e-8||t>1+1e-8?[[foot,t<0?a:b,'extended']]:[])];
  });
  const constructions=Object.fromEntries(engine.oppositeSides.flatMap((key,i)=>{
   const p=points[i],a=points[(i+1)%3],b=points[(i+2)%3];
   const q=Math.hypot(p[0]-a[0],p[1]-a[1]),r=Math.hypot(p[0]-b[0],p[1]-b[1]);
   const t=q/(q+r);
   return [
    ['m'+key,[[p,[(a[0]+b[0])/2,(a[1]+b[1])/2],'m'+key]]],
    ['l'+key,[[p,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],'l'+key]]]
   ];
  }));
  return {points,labels:[...labels],sides:triangleSideKeys,angles:['A','B','C'],heights,constructions,lines:[]};
 }
 const ring=(r,y=0,z=0)=>Array.from({length:96},(_,i)=>[r*Math.cos(i*Math.PI/48),y,z+r*Math.sin(i*Math.PI/48)]);
 function solidFaces(foot,top) {
  if(top.length===1)return [foot,...foot.map((p,i)=>[p,foot[(i+1)%foot.length],top[0]])];
  return [foot,...foot.map((p,i)=>[p,foot[(i+1)%foot.length],top[(i+1)%top.length],top[i]]),top];
 }
 function solidModel(shape,v) {
  let foot,top,h=v.h, enclose=[];
  if(shape.id==='sphere'){
   return {circle:[[0,0],v.r,v.r],lines:[],sphere:true};
  }
  if(['cylinder','cone','frustum'].includes(shape.id)){
   const r=v.R??v.r,rTop=shape.id==='cone'?0:v.r;
   const base=ring(r), high=rTop?ring(rTop,h):[[0,h,0]];
   const edge=(r,y)=>[r*Math.cos(.58),y,r*Math.sin(.58)];
   const right=edge(r,0),left=edge(-r,0);
   const highLeft=edge(-rTop,h),highRight=edge(rTop,h);
   enclose=[base,high,[left,right,highRight,highLeft]];
   return project(enclose,[[[0,0,0],[0,h,0],'h'],[[0,0,0],right,v.R?'R':'r'],
    ...(rTop?[[[0,h,0],highRight,'r']]:[]),...(shape.id==='cylinder'?[]:[[right,highRight,'l']])],true);
  }
  if(shape.id==='triPrism') {
   const scale=Math.max(v.a,v.b,v.c);
   const tri=engine.trianglePoints(v).map(([x,z])=>[x*scale,0,z*scale]);
   foot=tri;
  } else if(shape.id==='tetrahedron')foot=[[0,0,0],[v.a,0,0],[v.a/2,0,v.a*Math.sqrt(3)/2]];
  else {
   const a=v.a,b=v.b??v.a;
   foot=[[0,0,0],[a,0,0],[a,0,b],[0,0,b]];
   if(shape.id==='cube')h=v.a;
  }
  const center=foot.reduce(([x,z],p)=>[x+p[0]/foot.length,z+p[2]/foot.length],[0,0]);
  top=['pyramid','tetrahedron'].includes(shape.id)?[[center[0],h,center[1]]]:foot.map(([x,,z])=>[x,h,z]);
  const start=top.length===1?[center[0],0,center[1]]:foot[1];
  const baseSides=shape.id==='triPrism'?triangleSideKeys:['a','b'];
  return project(solidFaces(foot,top),[
   ...baseSides.map((key,i)=>[foot[i],foot[(i+1)%foot.length],key]),
   [start,top.length===1?top[0]:top[1],shape.id==='cube'?'a':'h'],
   ...(shape.id==='pyramid'?[[[v.a/2,0,0],top[0],'l'],[foot[1],top[0],'g']]:[]),
   ...(['cube','box'].includes(shape.id)?[[foot[0],top[2],'d']]:[])
  ]);
 }
 function project(faces,edges,turned=false){
  const pos=([x,y,z])=>[x*Math.cos(.58)+z*Math.sin(.58),y+(.32*z-.21*x)];
  return {faces:faces.map(face=>({points:face.map(pos),depth:face.reduce((s,p)=>s+p[0]*-.54+p[2]*.83+p[1]*.3,0)/face.length}))
   .sort((a,b)=>a.depth-b.depth),lines:edges.map(([a,b,k])=>[pos(a),pos(b),k]),turned};
 }
 function model(shape,v,labels) {
  if(shape.id==='polygon')return {points:v.points,labels:v.labels,lines:[]};
  if(isTriangle(shape))return triangleModel(v,labels);
  if(shape.kind==='solid')return solidModel(shape,v);
  let points=[],sides=[],marks=[],lines=[];
  switch(shape.id){
   case 'circle':
   case 'ellipse':{
    const x=v.r??v.w,y=v.r??v.u;
    return {circle:[[0,0],x,y],lines:[[[0,0],[x,0],v.r?'r':'w'],...(!v.r?[[[0,0],[0,y],'u']]:[])]};
   }
   case 'sector':
   case 'segment':{
    const end=v.T*degree,start=(Math.PI-end)/2;
    const count=Math.ceil(v.T/3);
    const arc=Array.from({length:count+1},(_,i)=>[v.r*Math.cos(start+i*end/count),v.r*Math.sin(start+i*end/count)]);
    const A=arc[0],B=arc.at(-1),center=[0,0];
    points=shape.id==='sector'?[center,...arc]:arc;
    lines=shape.id==='sector'?[[center,A,'r']]:[[A,B,'d'],[[(A[0]+B[0])/2,(A[1]+B[1])/2],[0,v.r],'t']];
    marks=shape.id==='sector'?[[center,'O'],[A,'A'],[B,'B']]:[[A,'A'],[B,'B']];
    break;
   }
   case 'regular':{
    const r=v.R;
    points=Array.from({length:v.n},(_,i)=>[r*Math.cos(Math.PI/2+2*Math.PI*i/v.n),r*Math.sin(Math.PI/2+2*Math.PI*i/v.n)]);
    lines=[[[0,0],points[0],'R'],[[0,0],[(points[0][0]+points[1][0])/2,(points[0][1]+points[1][1])/2],'r']];
    if(v.n<=8)marks=points.map((p,i)=>[p,String.fromCharCode(65+i)]);
    break;
   }
   case 'kite':points=[[0,v.p],[v.e/2,0],[0,-v.q],[-v.e/2,0]];sides=['a','b','b','a'];
    lines=[[points[0],points[2],'d'],[points[1],points[3],'e']];break;
   default:{
    const a=v.a,h=v.h??v.b??v.a;
    const p=v.p??(v.A?v.b*Math.cos(v.A*degree):0),b=['trapezoid','isoTrapezoid'].includes(shape.id)?v.b:a;
    points=[[0,0],[a,0],[p+b,h],[p,h]];
    sides=['a',p||b!==a?'d':shape.id==='square'?'a':'b',b!==a?'b':'a',b!==a?'c':shape.id==='square'?'a':'b'];
    if(['parallelogram','rhombus'].includes(shape.id))sides=['a','b','a','b'];
    lines=[...(v.h?[[[p,0],[p,h],'h']]:[]),
     ...(v.d&&b===a?[[points[0],points[2],'d']]:[]),...(v.e?[[points[1],points[3],'e']]:[])];
    break;
   }
  }
  return {points,sides,marks,lines,labels:points.length===4&&!marks.length?['A','B','C','D']:null};
 }
 function draw(canvas,chart,values,mark='',scheme=false) {
  const box=canvas.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const pixel=Math.min(3,devicePixelRatio||1);
  canvas.width=Math.round(pixel*box.width);
  canvas.height=Math.round(pixel*box.height);
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.scale(pixel,pixel);
  const width=box.width,height=box.height;
  const css=getComputedStyle(canvas);
  const ink=css.getPropertyValue('--text').trim()||'#25213e';
  const accent=css.getPropertyValue('--geometry-accent').trim()||'#6954c7';
  const fill=css.getPropertyValue('--geometry-fill').trim()||'#e5ddff';
  const line=css.getPropertyValue('--geometry-line').trim()||'#a696ce';
  const paper=css.getPropertyValue('--surface').trim()||'#fff';
  if(chart.heights){
   const selected=/^h[abc]$/.test(mark)?engine.oppositeSides.indexOf(mark[1]):-1;
   chart={...chart,lines:chart.constructions[mark]||chart.heights[selected<0?1:selected]};
   if(/^(?:sin|cos|tan)[ABC]$/.test(mark))mark=mark.at(-1);
  }
  const all=[...(chart.points||[]),...(chart.faces||[]).flatMap(f=>f.points),...(chart.lines||[]).flatMap(([a,b])=>[a,b])];
  if(chart.circle){
   const [[x,y],rx,ry]=chart.circle;
   all.push([x-rx,y-ry],[x+rx,y+ry]);
  }
  if(!all.length)return;
  const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]), minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const factor=Math.min(Math.max(24,width-88)/(maxX-minX||1),Math.max(24,height-76)/(maxY-minY||1));
  const map=([x,y])=>[width/2+(x-(minX+maxX)/2)*factor,height/2-(y-(minY+maxY)/2)*factor];
  const center=([x,y])=>[(minX+maxX)/2-x,(minY+maxY)/2-y];
  function path(points){
   ctx.beginPath();
   points.map(map).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  }
  function lineTo(a,b,key,guide=true){
   const highlighted=key===mark;
   ctx.strokeStyle=highlighted?accent:guide?line:ink;
   ctx.lineWidth=highlighted?3.5:guide?1.35:2;
   ctx.setLineDash(guide&&!highlighted?[5,5]:[]);
   path([a,b]);
   ctx.stroke();
   ctx.setLineDash([]);
  }
  const labelPoints=[];
  function text([x,y],label,highlighted=false){
   ctx.font=(highlighted?'700 ':'600 ')+'13px system-ui, sans-serif';
   const measure=ctx.measureText(label).width+8;
   x=Math.min(width-measure/2,Math.max(measure/2,x));
   y=Math.min(height-10,Math.max(10,y));
   for(const [prevX,prevY,prevW] of labelPoints) {
    if(Math.abs(x-prevX)<(measure+prevW)/2+4&&Math.abs(y-prevY)<17)
      y=y+19<height-10?y+19:y-19;
   }
   labelPoints.push([x,y,measure]);
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.strokeStyle=paper;ctx.lineWidth=4;ctx.lineJoin='round';
   ctx.strokeText(label,x,y);
   ctx.fillStyle=highlighted?accent:ink;ctx.fillText(label,x,y);
  }
  function dimension(a,b,key,gap=15){
   if(!key||key==='extended')return;
   const [ax,ay]=map(a),[bx,by]=map(b);
   if(Math.hypot(ax-bx,ay-by)<14&&key!==mark)return;
   const m=[(a[0]+b[0])/2,(a[1]+b[1])/2], [x,y]=map(m);
   const length=Math.hypot(ax-bx,ay-by)||1;
   let dx=-(by-ay)/length,dy=(bx-ax)/length;
   const [cx,cy]=center(m);
   if(dx*cx-dy*cy>0){dx*=-1;dy*=-1;}
   const name=key==='B0'?'S осн.':symbol[key]||key;
   const label=!scheme&&key in values&&(mark===key||[...String(values[key])].length<=5)?name+' = '+pretty(values[key]):name;
   text([x+gap*dx,y+gap*dy],label,key===mark);
  }
  if(chart.faces) {
   for(const [i,face] of chart.faces.entries()){
    if(face.points.length<3)continue;
    ctx.fillStyle=fill;ctx.strokeStyle=line;ctx.lineWidth=1.35;
    ctx.globalAlpha=chart.turned?(i===0?.34:.53):.5+(i/chart.faces.length)*.4;
    path(face.points);ctx.closePath();ctx.fill();
    if(!chart.turned||face.points.length>4)ctx.stroke();
   }
   ctx.globalAlpha=1;
   if(chart.turned) {
    const silhouette=chart.faces.find(f=>f.points.length===4)?.points;
    if(silhouette){
     lineTo(silhouette[0],silhouette[3],'',false);
     lineTo(silhouette[1],silhouette[2],'',false);
    }
   }
  } else if(chart.circle){
   const [c,rx,ry]=chart.circle,[x,y]=map(c);
   ctx.beginPath();ctx.ellipse(x,y,rx*factor,ry*factor,0,0,2*Math.PI);
   ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke();
   if(chart.sphere){
    ctx.beginPath();ctx.ellipse(x,y,rx*factor,ry*factor*.26,0,0,2*Math.PI);
    ctx.strokeStyle=line;ctx.lineWidth=1.45;ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([]);
    chart={...chart,lines:[...chart.lines,[c,[c[0]+rx,c[1]],'r']]};
   }
  } else {
   path(chart.points);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.stroke();
  }
  for(const [a,b,key] of chart.lines||[])lineTo(a,b,key);
  chart.sides?.forEach((key,i)=>{
   if(key===mark)lineTo(chart.points[i],chart.points[(i+1)%chart.points.length],key,false);
  });
  const pointMarks=chart.marks?.length?chart.marks:chart.labels?.map((s,i)=>[chart.points[i],s])||[];
  for(const [p,label] of pointMarks){
   const [x,y]=map(p),[dx,dy]=center(p);
   const base=Math.hypot(dx,dy)||1;
   ctx.beginPath();ctx.arc(x,y,3,0,2*Math.PI);ctx.fillStyle=ink;ctx.fill();
   text([x-15*dx/base,y+15*dy/base],label);
  }
  chart.sides?.forEach((key,i)=>dimension(chart.points[i],chart.points[(i+1)%chart.points.length],key));
  for (const [a,b,key] of chart.lines||[])dimension(a,b,key,10);
  if(chart.angles) {
   chart.angles.forEach((key,i)=>{
    const p=chart.points[i], [x,y]=map(p);
    const prev=map(chart.points[(i+2)%3]),next=map(chart.points[(i+1)%3]);
    const ar=Math.atan2(prev[1]-y,prev[0]-x),br=Math.atan2(next[1]-y,next[0]-x);
    const shift=Math.atan2(Math.sin(br-ar),Math.cos(br-ar));
    const r=Math.min(19,Math.hypot(prev[0]-x,prev[1]-y)/5,Math.hypot(next[0]-x,next[1]-y)/5);
    if(r<5)return;
    const c=ar+shift/2;
    ctx.beginPath();ctx.strokeStyle=key===mark?accent:line;ctx.lineWidth=key===mark?2.7:1.5;
    if(engine.near(values[key],90)){
     ctx.moveTo(x+r*Math.cos(ar),y+r*Math.sin(ar));
     ctx.lineTo(x+r*(Math.cos(ar)+Math.cos(br)),y+r*(Math.sin(ar)+Math.sin(br)));
     ctx.lineTo(x+r*Math.cos(br),y+r*Math.sin(br));
    }else ctx.arc(x,y,r,ar,ar+shift,shift<0);
    ctx.stroke();
    if(!scheme&&(key===mark||r>=12))text([x+(r+12)*Math.cos(c),y+(r+12)*Math.sin(c)],key===mark?symbol[key]+' = '+pretty(values[key])+'°':symbol[key],key===mark);
   });
  }
 }
 let observer, drawings=[];
 function drawAll(){
  for(const item of drawings)if(item.canvas.isConnected)draw(item.canvas,item.chart,item.values,item.mark,item.scheme);
 }
 function mountDrawings(data){
  observer?.disconnect();
  drawings=data.map(({shape,values,scheme=false,labels},i)=>({
   canvas:document.querySelector(`#geometryCanvas${i}`),chart:shape?model(shape,values,labels):values,mark:'',values,scheme
  }));
  drawAll();
  if(typeof ResizeObserver==='function'){
   observer=new ResizeObserver(drawAll);
   drawings.forEach(({canvas})=>observer.observe(canvas));
  }
 }
 function diagram(i,name,note){
  return `<figure class="geometry-diagram">
   <canvas id="geometryCanvas${i}" role="img" aria-label="${esc(name+' · '+note)}">${esc(name+' · '+note)}</canvas>
   <figcaption class="muted">${esc(note)}</figcaption>
  </figure>`;
 }
 function shapePreview(shape,values) {
  if(shape.dimensions.every(k=>k in values))
    return {shape,values,caption:shape.kind==='solid'?'Тело по данным · аксонометрическая проекция':'Чертёж по размерам · пропорции сохранены'};
  if(isTriangle(shape)&&['A','B','C'].every(k=>k in values)){
   const scaled=Object.fromEntries(['A','B','C'].map((k,i)=>[engine.oppositeSides[i],Math.sin(values[k]*degree)]));
   return {shape,values:{...values,...scaled},caption:'Форма определена углами · масштаб произвольный'};
  }
  const sample=solve(shape.id,shape.example).solutions[0].values;
  return {shape,values:sample,scheme:true,caption:'Схема обозначений · для точного чертежа нужны размеры'};
 }
 function renderResults(shape,items,values,steps,unit) {
  return `<div class="geometry-values">${items.map(key=>{
   const step=steps[key],result=fmt(key,values[key],unit),label=describe(shape,key);
   const equality=Math.abs(values[key]-Number(pretty(values[key]).replace(',','.')))>
    1e-12*Math.max(Math.abs(values[key]),1e-10)?' ≈ ':' = ';
   if(!step)return '';
   const args=step.args.map(([name,value])=>`${symbol[name]||name} = ${fmt(name,value,unit)}`).join(' · ');
   const [lhs,...rest]=step.formula.split(' = ');
   const formula=rest.length>1?step.formula.slice(lhs.length+3):step.formula;
   return `<details data-geometry-mark="${key}">
    <summary><span>${esc(label)}</span><strong>${esc((symbol[key]||key)+equality+result)}</strong></summary>
    <div><p>${academyMath15(engine.fractionOperands(formula))}</p>${args?`<p class="muted">Подставляем ${esc(args)}</p>`:''}
    <p><strong>Получаем ${esc((symbol[key]||key)+equality+result)}</strong></p></div>
   </details>`;
  }).join('')}</div>`;
 }
 function displayPolygon(shape,source){
  const result=engine.polygon(source);
  if(result.error){output().innerHTML=errorsHTML([result.error]);return;}
  const values=result.empty?engine.polygon(engine.polygonExample):result;
  const caption=result.empty?'Схема обозначений · введи координаты':'Чертёж по координатам · пропорции сохранены';
  output().innerHTML=`<div class="geometry-results">
   <section class="glass geometry-figure-result"><h2 id="geometryOutputTitle">Чертёж</h2>${diagram(0,shape.name,caption)}</section>
   <section class="glass geometry-result-panel"><h2>Что можно найти</h2>
   ${result.empty?'<p class="muted">Введи координаты или открой пример.</p>':`<div class="geometry-values">
     <details open><summary><span>Периметр</span><strong>P = ${pretty(result.P)}</strong></summary>
      <div><p>Длины сторон считаем по теореме Пифагора. Складываем все стороны.</p>
       <p>${result.lengths.map((x,i)=>esc(result.labels[i]+result.labels[(i+1)%result.labels.length]+' = '+pretty(x))).join(' · ')}</p></div></details>
     <details open><summary><span>Площадь</span><strong>S = ${pretty(result.S)}</strong></summary>
      <div><p>Формула площади по координатам (формула Гаусса). Для каждой пары соседних вершин находим произведение первой абсциссы на вторую ординату и вычитаем произведение второй абсциссы на первую ординату. Складываем разности и делим модуль суммы пополам.</p></div></details>
     <details><summary><span>Внутренние углы</span><strong>${result.corners.length}</strong></summary>
      <div><p>Вычисляем угол между векторами смежных сторон. У вогнутой вершины берём угол больше 180°.</p>
       <p>${result.corners.map((x,i)=>'∠'+esc(result.labels[i])+' = '+pretty(x)+'°').join(' · ')}</p></div></details>
    </div>`}</section></div>`;
  mountDrawings([{shape,values,scheme:result.empty}]);
 }
 function displayCalc(){
  const shape=shapes[selected],draft=draftFor(selected);
  if(shape.id==='polygon'){displayPolygon(shape,draft.text);return;}
  const data=given(draft,shape);
  if(data.errors.length){output().innerHTML=errorsHTML(data.errors);return;}
  const result=solve(shape.id,data.values);
  if(result.error){output().innerHTML=errorsHTML([result.error]);return;}
  draft.variant=Math.min(draft.variant,result.solutions.length-1);
  const {values,steps}=result.solutions[draft.variant], preview=shapePreview(shape,values);
  const unit=[...data.unitNames][0], have=Object.keys(data.values).length>0;
  const keys=shape.fields.filter(k=>k in steps);
  const primary=keys.filter(k=>!/^((sin|cos|tan)[ABC]|[hml][abc]|r|R)$/.test(k)||shape.dimensions.includes(k));
  const shown=primary.length?primary:keys;
  const more=keys.filter(k=>!shown.includes(k));
  const unresolved=shape.fields.filter(k=>!(k in values)&&!/^tan[A-C]$/.test(k));
  const distinguishing=['B','A','C','T',...shape.dimensions].find(key=>
   result.solutions.every(solution=>key in solution.values)&&
   result.solutions.some(solution=>!engine.near(solution.values[key],values[key])));
  output().innerHTML=`<div class="geometry-results">
   <section class="glass geometry-figure-result"><h2 id="geometryOutputTitle">Чертёж</h2>
   ${result.solutions.length>1?`<label class="geometry-field"><span>${result.solutions.length} варианта по этим данным</span>
      <select id="geometryVariant">${result.solutions.map((item,i)=>`<option value="${i}" ${draft.variant===i?'selected':''}>Вариант ${i+1}${distinguishing?
       ' · '+(symbol[distinguishing]||distinguishing)+' = '+fmt(distinguishing,item.values[distinguishing],unit):''}</option>`).join('')}</select>
     </label>`:''}
   ${diagram(0,shape.name,preview.caption)}</section>
   <section class="glass geometry-result-panel"><h2>Что можно найти</h2>
   ${shown.length?renderResults(shape,shown,values,steps,unit):`<p class="muted">${have?'Чтобы вычислить новые величины, добавь ещё данные.':'Введи условие или начни с примера.'}</p>`}
   ${more.length?`<details class="geometry-more"><summary>Ещё величины</summary>${renderResults(shape,more,values,steps,unit)}</details>`:''}
   ${have&&unresolved.length?`<details class="geometry-more"><summary>Каких данных пока недостаточно</summary>
      <p class="muted">${esc(unresolved.map(k=>describe(shape,k)).join(', '))}.</p></details>`:''}
   ${have&&isTriangle(shape)&&['A','B','C'].some(k=>engine.near(values[k],90))?'<p class="muted">Тангенс прямого угла не определён.</p>':''}
   </section>
  </div>`;
  mountDrawings([preview]);
 }
 function displayParallelProof(){
  const proof=engine.proveParallel(testing.parallel);
  if(proof.errors){output().innerHTML=errorsHTML(proof.errors);return;}
  const values={points:[[0,4],[-3,0],[4,0]],labels:['A','B','C'],marks:[[[0,4],'A'],[[-3,0],'B'],[[4,0],'C'],[[-1.8,1.6],'D'],[[2.4,1.6],'E']],
   lines:[[[-1.8,1.6],[2.4,1.6],'DE']]};
  output().innerHTML=`<div class="geometry-results">
   <section class="glass geometry-figure-result"><h2 id="geometryOutputTitle">Параллельное сечение</h2>
   ${diagram(0,'Сечение треугольника','Схема связей · масштаб произвольный')}</section>
   <section class="glass geometry-result-panel"><h2>Ход доказательства</h2>
   ${proof.result?`<p class="geometry-conclusion">△ADE ∼ △ABC</p>
   <ol>${proof.result.map(step=>`<li>${academyMath15(step)}</li>`).join('')}</ol>`:
    `<p class="muted">Для этого доказательства укажи ${esc(proof.missing.join(', '))}.</p>`}
   </section></div>`;
  mountDrawings([{values,scheme:true}]);
 }
 function displayProof(){
  if(goal==='parallel'){displayParallelProof();return;}
  if(theorems[goal]||coordinateTasks[goal]){displayTopicProof();return;}
  const shape=shapes.triangle, data=[testing.first,testing.second].map(d=>given(d,shape));
  const issues=[...new Set(data.flatMap(d=>d.errors))];
  const units=new Set(data.flatMap(d=>[...d.unitNames]));
  if(units.size>1)issues.push('Приведи данные обоих треугольников к одной единице длины.');
  if(issues.length){output().innerHTML=errorsHTML(issues);return;}
  const input=data.map(d=>d.values);
  const evidence=prove(...input,testing.relations,goal);
  if(evidence.errors){output().innerHTML=errorsHTML(evidence.errors);return;}
  const preview=input.map((values,i)=>{
   const solutions=solve('triangle',values).solutions;
   const p=shapePreview(shape,solutions[0].values);
   return {...p,labels:i?'DEF':'ABC',caption:solutions.length>1?'Один из возможных чертежей':p.caption};
  });
  const proof=evidence.result, filled=Boolean(testing.relations.trim())||input.some(v=>Object.keys(v).length);
  output().innerHTML=`<div class="geometry-results">
   <section class="glass geometry-figure-result"><h2 id="geometryOutputTitle">Треугольники</h2>
    <div class="geometry-proof-diagrams">${preview.map((p,i)=>diagram(i,'Треугольник '+p.labels,p.caption)).join('')}</div></section>
   <section class="glass geometry-result-panel"><h2>Ход доказательства</h2>
    ${proof?`<p class="geometry-conclusion">△ABC ${goal==='similar'?'∼':'≅'} △${proof.other}</p>
     <p><strong>${esc(proof.criterion)}</strong></p><ol>${proof.steps.map(step=>`<li>${academyMath15(step)}</li>`).join('')}</ol>
     ${goal==='similar'&&proof.k!==null?`<p>Отношение стороны ABC к соответствующей стороне ${proof.other}: <strong>${pretty(proof.k)}</strong>.</p>`:''}`
    :`<p class="muted">${filled?'Введённых данных недостаточно для подтверждения выбранного признака. Проверь соответствие сторон и углов.':'Введи числовые данные или равенства из условия.'}</p>
      <details class="geometry-more"><summary>Какие данные помогут</summary><p>${goal==='similar'?
       'Две пары равных углов. Или три пары пропорциональных сторон. Или две пары пропорциональных сторон и равные углы между ними.':
       'Три пары равных сторон. Или две пары равных сторон и углы между ними. Или равная сторона и два угла. Для прямоугольных треугольников достаточно гипотенузы и катета.'}</p></details>`}
   </section></div>`;
  mountDrawings(preview);
 }
 function displayTopicProof(){
  const draft=proofDraft();
  const task=theorems[goal]||coordinateTasks[goal];
  if(!draft.reviewed){
   output().innerHTML=`<section class="glass geometry-result-panel"><h2 id="geometryOutputTitle">Ход доказательства</h2>
    <p class="muted">${task.premises?'Отметь известные условия, чтобы проверить, применима ли теорема.':'Введи координаты точек, чтобы проверить утверждение.'}</p>
   </section>`;
   return;
  }
  const proof=task.premises?proveTheorem(goal,draft.premises):proveCoordinates(goal,draft.text);
  if(proof.error){output().innerHTML=errorsHTML([proof.error]);return;}
  const steps=proof.result||proof.steps;
  const conclusion=proof.result?task.conclusion:proof.reason;
  const result=`<section class="glass geometry-result-panel"><h2 id="geometryOutputTitle">Ход доказательства</h2>
   ${proof.missing?`<p class="muted">${task.premises?'Для этого вывода нужны условия':'Добавь координаты точек'}.</p>
     <ul>${proof.missing.map(item=>`<li>${zvMath.inline(item)}</li>`).join('')}</ul>`:
    `<p class="geometry-conclusion" data-proof-outcome="${proof.confirmed===false?'refuted':'proved'}">${zvMath.inline(conclusion)}</p>
     <ol>${steps.map(step=>`<li>${zvMath.inline(step)}</li>`).join('')}</ol>`}
   </section>`;
  if(!proof.points){output().innerHTML=result;return;}
  const pointList=proof.relativePoints;
  const points=task.dimensions===2?pointList:pointList.map(([x,y,z])=>
   [x*Math.cos(.58)+y*Math.sin(.58),z+.32*y-.21*x]);
  const [a,b,c,d,e,f]=points;
  const triangle=(x,y,z)=>({points:[x,y,z]});
  const labels=[...task.labels];
  const chart={points,labels,faces:[],lines:[]};
  if(task.dimensions===3){
   chart.faces=[triangle(a,b,c)];
   if(f)chart.faces.push(triangle(d,e,f));
   else if(e)chart.lines.push([d,e,'DE']);
   else chart.lines.push([a,d,'AD']);
  }else if(task.topic==='quadrilaterals'||task.topic==='circles'){
   chart.lines=[[a,b,''],[b,c,''],[c,d,''],[d,a,'']];
  }else{
   chart.lines=[[a,b,'AB']];
   if(d)chart.lines.push([c,d,'CD']);
  }
  output().innerHTML=`<div class="geometry-results">
   <section class="glass geometry-figure-result"><h2>Чертёж</h2>
    ${diagram(0,task.title,task.dimensions===3?'Аксонометрия по координатам':'Чертёж по введённым координатам')}
   </section>${result}</div>`;
  mountDrawings([{values:chart,scheme:true}]);
 }
 function display(){
  observer?.disconnect();
  drawings=[];
  if(!ready()||!output())return;
  if(proofMode)displayProof();else displayCalc();
 }
 function rebuild(){
  document.getElementById('geometryWorkspace').innerHTML=workspace();
  display();
 }
 document.addEventListener('input',event=>{
  if(ready()&&event.target.matches('#geometryWorkspace :is(input,textarea)')){
   syncInput();
   if(output().querySelector('[data-proof-outcome],.geometry-values,.geometry-conclusion,canvas')&&!output().querySelector('.geometry-stale')){
    output().insertAdjacentHTML('afterbegin','<p class="geometry-stale muted" role="status">Условие изменилось. Нажми кнопку проверки, чтобы обновить результат.</p>');
   }
  }
 });
 document.addEventListener('change',event=>{
  if(!ready())return;
  if(event.target.id==='geometryType'&&family.figures.includes(event.target.value)){
   selected=event.target.value;lastShape.set(family.id,selected);rebuild();
  }
  if(event.target.id==='geometryVariant'){
   draftFor(selected).variant=Number(event.target.value)||0;display();
   document.getElementById('geometryVariant')?.focus({preventScroll:true});
  }
  if(event.target.id==='geometryProofTopic'&&Object.hasOwn(topics,event.target.value)){
   proofTopic=event.target.value;
   goal=lastProof.get(proofTopic)||Object.keys(proofTasks).find(id=>proofTasks[id].topic===proofTopic);
   rebuild();document.getElementById('geometryProofTopic').focus({preventScroll:true});
  }
  if(event.target.id==='geometryProofGoal'&&Object.hasOwn(proofTasks,event.target.value)){
   goal=event.target.value;lastProof.set(proofTopic,goal);
   rebuild();document.getElementById('geometryProofGoal').focus({preventScroll:true});
  }
 });
 document.addEventListener('submit',event=>{
  if(!event.target.matches('#geometryCalcForm,#geometryProofForm'))return;
  event.preventDefault();
  if(ready()){
   syncInput(true);display();
   const title=document.getElementById('geometryOutputTitle');
   if(title){
    title.tabIndex=-1;
    title.focus({preventScroll:true});
    title.scrollIntoView({block:'nearest'});
   }
  }
 });
 document.addEventListener('click',event=>{
  if(!ready())return;
  const b=event.target.closest('#geometryHelper button');
  if(!b)return;
  if(b.hasAttribute('data-geometry-family'))selectFamily(b.dataset.geometryFamily,true);
  if(b.hasAttribute('data-geometry-mode')){
   const proof=b.dataset.geometryMode==='proof';
   if(proof===proofMode)return;
   proofMode=proof;
   for(const button of b.parentElement.querySelectorAll('button'))
    button.setAttribute('aria-pressed',String(button===b));
   document.getElementById('geometryFigure').hidden=proofMode;
   if(!proofMode)selectFamily(family.id,true);
   rebuild();
  }
  if(b.hasAttribute('data-geometry-example')){fillExample();rebuild();document.querySelector('[data-geometry-example]')?.focus({preventScroll:true});}
  if(b.hasAttribute('data-geometry-clear')){
   if(proofMode){
    if(theorems[goal]||coordinateTasks[goal])proofDrafts.delete(goal);
    else if(goal==='parallel')testing.parallel='';
    else Object.assign(testing,{first:makeDraft(),second:makeDraft(),relations:''});
   }
   else drafts.delete(selected);
   rebuild();
   document.querySelector('#geometryWorkspace :is(textarea,[name="premise"])')?.focus({preventScroll:true});
  }
 });
 document.addEventListener('keydown',event=>{
  const button=event.target.closest('#geometryWheel button');
  if(!button||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  const i=families.findIndex(item=>item.id===button.dataset.geometryFamily);
  const index={Home:0,End:families.length-1,ArrowRight:Math.min(i+1,families.length-1),ArrowLeft:Math.max(i-1,0)}[event.key];
  const next=families[index].id;
  selectFamily(next,true);
  document.querySelector(`[data-geometry-family="${next}"]`)?.focus({preventScroll:true});
 });
 document.addEventListener('toggle',event=>{
  const key=event.target.dataset?.geometryMark;
  if(!key||!drawings[0])return;
  if(event.target.open)drawings[0].mark=key;
  else if(drawings[0].mark===key)drawings[0].mark='';
  drawAll();
 },true);
 function chooseFigure(id){
  const group=families.find(item=>item.figures.includes(id));
  if(!group)return false;
  family=group;
  selected=id;
  lastShape.set(group.id,id);
  proofMode=false;
  return true;
 }
 return {view,bind,blocked,families,diagram,mountDrawings,chooseFigure};
})();
