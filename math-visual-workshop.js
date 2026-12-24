/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.117 */
'use strict';

const MathVisualWorkshop=(()=>{
 const families=[
  {id:'numbers',title:'Числа',icon:'123',types:['place','groups','round','signed','fraction','equivalent','addFractions']},
  {id:'percent',title:'Проценты',icon:'%',types:['percent','ratio','compound']},
  {id:'algebra',title:'Выражения',icon:'a²',types:['distribute','square','power','radical','logarithm','trigValues']},
  {id:'equations',title:'Уравнения',icon:'=',types:['balance','system','discriminant','interval']},
  {id:'sequences',title:'Прогрессии и анализ',icon:'Σ',types:['arithmetic','geometric','derivative','integral']},
  {id:'statistics',title:'Данные и шанс',icon:'⅓',types:['frequency','average','probability','combinations']}
 ];
 const models={};
 const control=(name,label,min,max,value)=>({name,label,min,max,value});
 const n=(label,min=1,max=10,value=3)=>control('n',label,min,max,value);
 const a=(label,min=1,max=10,value=3)=>control('a',label,min,max,value);
 const b=(label,min=1,max=10,value=4)=>control('b',label,min,max,value);
 const nice=value=>Number(value.toPrecision(8)).toLocaleString('ru-RU',{useGrouping:false});
 const texNumber=value=>String(Number(value.toPrecision(8))).replace('.','{,}');
 const frac=(a,b)=>'\\frac{'+a+'}{'+b+'}';
 const sum=(x,y)=>x+(y<0?' − ':' + ')+Math.abs(y);
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const model=(id,title,fields,ids,calculate)=>{models[id]={title,fields,ids,calculate};};
 const tape=(parts,count,label,style='main')=>({parts,count,label,style});
 const table=(headers,rows)=>({headers,rows});
 const line=(start,end,points,interval)=>({start,end,points,interval});
 const output=(formula,description,visual)=>({formula,description,...visual});

 model('place','Разряды и значение цифры',[a('Сотни',0,9,3),b('Десятки',0,9,4),n('Единицы',0,9,7)],['x001'],({a,b,n})=>
  output((a*100+b*10+n)+'='+a+'\\cdot100+'+b+'\\cdot10+'+n,'Место цифры определяет, сколько сотен, десятков или единиц она обозначает.',
   {table:table(['Сотни','Десятки','Единицы'],[[a,b,n],[a*100,b*10,n]])}));
 model('groups','Умножение как равные группы',[a('Количество групп',2,6,3),b('Предметов в группе',1,8,4)],['a02'],({a,b})=>
  output(a+'\\cdot'+b+'='+Array(a).fill(b).join('+')+'='+a*b,
   'В каждой группе одинаковое число предметов. Чтобы найти общее количество, умножь число групп на размер одной группы.',
   {tapes:Array.from({length:a},(_,i)=>tape(b,b,'Группа '+(i+1),i%2?'alt':'main'))}));
 model('round','Округление до десятков',[n('Число',0,95,47)],['z013'],({n})=>{
  const lo=10*Math.floor(n/10),hi=lo+10,rounded=n-lo<5?lo:hi;
  return output(n+'\\approx'+rounded,'Сравни расстояния до соседних десятков. При равных расстояниях округляй к большему десятку.',
   {line:line(lo,hi,[[lo,''],[hi,''],[n,'Число']],[Math.min(n,rounded),Math.max(n,rounded)])});
 });
 model('signed','Сложение на числовой прямой',[a('Исходное число',-8,8,2),b('Прибавляемое число',-8,8,-5)],['z025','a01','a08'],({a,b})=>
  output(a+'+('+b+')='+(a+b),'Положительное число ведёт вправо, отрицательное — влево. Длина перемещения равна модулю прибавляемого числа.',
   {line:line(Math.min(-2,a,a+b)-1,Math.max(2,a,a+b)+1,[[a,'Старт'],[a+b,'Ответ']],[a,a+b])}));
 model('fraction','Дробь как часть целого',[n('Числитель',0,8,3)],['f01','f02','f05','x004','x005','x006'],({n})=>
  output(frac(n,8)+'='+texNumber(n/8),'Знаменатель показывает, на сколько равных частей разделили целое. Числитель показывает, сколько частей взяли.',
   {tapes:[tape(8,n,n+' из 8 равных частей')]}));
 model('equivalent','Равные дроби',[n('Множитель',1,5,3)],['z015','f01','x004'],({n})=>
  output(frac(2,3)+'='+frac('2\\cdot'+n,'3\\cdot'+n)+'='+frac(2*n,3*n),
   'Обе полосы одинаковой длины. Умножение числителя и знаменателя на одно ненулевое число меняет размер частей, а выбранная доля остаётся прежней.',
   {tapes:[tape(3,2,'Две трети'),tape(3*n,2*n,2*n+' из '+3*n,'alt')]}));
 model('addFractions','Сложение дробей',[a('Первый знаменатель',2,5,3),b('Второй знаменатель',2,6,4)],['f02','x005','x006'],({a,b})=>{
  const den=a*b/gcd(a,b),first=den/a,second=den/b,count=first+second,d=gcd(count,den);
  return output(frac(1,a)+'+'+frac(1,b)+'='+frac(first,den)+'+'+frac(second,den)+'='+frac(count/d,den/d),
   'Разбей оба целых на одинаковые части с общим знаменателем. Затем сложи новые числители и сократи дробь, если можно.',
   {tapes:[tape(den,first,'Первое слагаемое'),tape(den,second,'Второе слагаемое','alt'),tape(den,count,'Сумма')]});
 });
 model('percent','Процент от числа',[a('Исходное число',10,200,80),n('Процент',0,100,25)],['p01','p02','p03'],({a,n})=>
  output(a+'\\cdot'+frac(n,100)+'='+texNumber(a*n/100),'Один процент — одна сотая целого. Умножь исходное число на долю n/100.',
   {tapes:[tape(100,n,n+'% от '+a)]}));
 model('ratio','Пропорция и цена за единицу',[a('Цена за единицу',1,20,7),n('Число единиц',1,12,4)],['y010','p02'],({a,n})=>
  output(n+'\\cdot'+a+'='+n*a,'С увеличением количества во столько же раз растёт стоимость. Отношение стоимости к количеству постоянно.',
   {table:table(['Количество',1,n,n+1],[['Стоимость',a,n*a,(n+1)*a]])}));
 model('compound','Повторное изменение на проценты',[a('Начальное число',20,200,100),b('Прирост за период, %',0,30,10),n('Число периодов',1,6,3)],['p01','p03','y034'],({a,b,n})=>{
  const factor=1+b/100;
  return output(a+'\\cdot'+texNumber(factor)+'^{'+n+'}\\approx'+texNumber(a*factor**n),
   'В каждом периоде процент считают от нового значения. Поэтому множитель роста применяется повторно.',
   {table:table(['Период','Значение'],Array.from({length:n+1},(_,i)=>[i,nice(a*factor**i)]))});
 });

 model('distribute','Раскрытие скобок',[a('Множитель',1,9,3),b('Первое слагаемое',1,12,4),n('Второе слагаемое',1,12,2)],['a01','a02','y013'],({a,b,n})=>
  output(a+'('+b+'+'+n+')='+a+'\\cdot'+b+'+'+a+'\\cdot'+n+'='+a*(b+n),
   'В каждой группе есть обе части. Умножь каждое слагаемое на число групп и сложи результаты.',
   {tapes:[tape(b+n,b,a+' групп по '+(b+n)+' элементов','split')],table:table(['Часть','Во всех группах'],[[b,a*b],[n,a*n]])}));
 model('square','Квадрат суммы',[a('Первое число',1,12,4),b('Второе число',1,12,3)],['y031','y013'],({a,b})=>
  output('('+a+'+'+b+')^2='+a+'^2+2\\cdot'+a+'\\cdot'+b+'+'+b+'^2='+(a+b)**2,
   'При умножении суммы на себя возникают четыре произведения. Два смешанных произведения равны.',
   {table:table(['×',a,b],[[a,a*a,a*b],[b,b*a,b*b]])}));
 model('power','Умножение степеней',[a('Основание',2,5,2),b('Первый показатель',1,5,3),n('Второй показатель',1,5,2)],['x007','z029','y032'],({a,b,n})=>
  output(a+'^{'+b+'}\\cdot'+a+'^{'+n+'}='+a+'^{'+(b+n)+'}='+a**(b+n),
   'При произведении степеней с одинаковым основанием показатели складываются. Посчитай, сколько одинаковых множителей получилось.',
   {tapes:[tape(b+n,b,b+' множителей в первой степени, '+n+' во второй','split')]}));
 model('radical','Квадратный корень',[n('Неотрицательное число',0,10,5)],['s02','z044'],({n})=>
  output('\\sqrt{'+n*n+'}='+n,'Квадратный корень — неотрицательное число, квадрат которого даёт подкоренное выражение.',
   {table:table(['Число','Квадрат','Арифметический корень'],[[-n,n*n,n],[n,n*n,n]])}));
 model('logarithm','Степень и логарифм',[a('Основание',2,5,2),n('Показатель',-4,5,3)],['z079','y032'],({a,n})=>
  output('\\log_{'+a+'}'+(n<0?frac(1,a**(-n)):a**n)+'='+n,
   'Логарифм отвечает, в какую степень возвести основание, чтобы получить положительный аргумент.',
   {table:table(['Показатель','Значение степени'],[n-1,n,n+1].map(k=>[k,nice(a**k)]))}));
 model('trigValues','Точные значения синуса и косинуса',[n('Позиция в таблице углов',0,4,2)],['h03','x018'],({n})=>{
  const degrees=[0,30,45,60,90];
  const known=['0',frac(1,2),frac('\\sqrt2',2),frac('\\sqrt3',2),'1'];
  return output('\\sin '+degrees[n]+'^\\circ='+known[n]+',\\quad\\cos '+degrees[n]+'^\\circ='+known[4-n],
   'Для дополнительных углов синус одного равен косинусу другого. Поэтому значения в двух строках идут в обратном порядке.',
   {table:table(['Угол','Синус ≈','Косинус ≈'],degrees.map(degree=>[degree+'°',nice(Math.sin(degree*Math.PI/180)<1e-14?0:Math.sin(degree*Math.PI/180)),
    nice(Math.cos(degree*Math.PI/180)<1e-14?0:Math.cos(degree*Math.PI/180))]))});
 });

 model('balance','Одинаковое действие в обеих частях',[a('Коэффициент x',1,9,3),b('Слагаемое',-9,9,4),n('Значение x в примере',-8,8,2)],['e03'],({a,b,n})=>
  output(a+'x'+(b<0?'-':'+')+Math.abs(b)+'='+(a*n+b)+'\\quad\\Longrightarrow\\quad x='+n,
   'Вычти одно и то же слагаемое из обеих частей, затем раздели обе части на ненулевой коэффициент при x.',
   {table:table(['Действие','Левая часть','Правая часть'],[['Дано',sum(a+'x',b),a*n+b],['Вычитаем '+b,a+'x',a*n],['Делим на '+a,'x',n]])}));
 model('system','Система уравнений методом сложения',[a('Значение x в примере',-7,7,3),b('Значение y в примере',-7,7,2)],['e04','z055'],({a,b})=>
  output('\\begin{cases}x+y='+(a+b)+'\\\\x-y='+(a-b)+'\\end{cases}\\quad (x;y)=('+a+';'+b+')',
   'При сложении уравнений слагаемые с y уничтожаются. После нахождения x подставь его в первое уравнение и проверь оба равенства.',
   {table:table(['Действие','Результат'],[['Складываем уравнения','2x = '+2*a],['Делим на 2','x = '+a],['Подставляем x','y = '+b]])}));
 model('discriminant','Дискриминант и число корней',[a('Коэффициент b',-8,8,-4),b('Свободный член c',-8,16,3)],['e05','e06','y031'],({a,b})=>{
  const d=a*a-4*b,number=d>0?'Два':d===0?'Один':'Ноль';
  return output('D='+a*a+'-4\\cdot1\\cdot('+b+')='+d,
   'Знак дискриминанта показывает, сколько действительных решений у квадратного уравнения.',
   {table:table(['Уравнение','Знак D','Число действительных корней'],[[sum('x²'+(a<0?' − ':' + ')+Math.abs(a)+'x',b)+' = 0',d>0?'Положительный':d<0?'Отрицательный':'Ноль',number]])});
 });
 model('interval','Интервал решений неравенства',[a('Левая граница',-8,0,-3),b('Правая граница',1,8,3),n('Включить правую границу',0,1,1)],['x011','z056','z057'],({a,b,n})=>
  output(a+'<x'+(n?'\\le ':'<')+b+'\\quad\\Longleftrightarrow\\quad x\\in('+a+';'+b+(n?']':')'),
   'Пустая точка исключается. Закрашенная точка входит в множество решений.',
   {line:line(a-1,b+1,[[a,'Левая',false],[b,'Правая',Boolean(n)]],[a,b])}));

 model('arithmetic','Арифметическая прогрессия',[a('Первый член',-8,8,2),b('Разность',-4,7,3),n('Число членов',2,8,5)],['z053'],({a,b,n})=>{
  const terms=Array.from({length:n},(_,i)=>a+i*b);
  return output('S_{'+n+'}='+frac(n+'('+a+'+('+terms.at(-1)+'))',2)+'='+terms.reduce((x,y)=>x+y,0),
   'Одинаковая разность соединяет соседние члены. Для суммы умножь среднее первого и последнего членов на их количество.',
   {table:table(['Номер',...terms.map((_,i)=>i+1)],[['Член',...terms]])});
 });
 model('geometric','Геометрическая прогрессия',[a('Первый член',1,6,2),b('Знаменатель',-3,4,2),n('Число членов',2,7,5)],['z054'],({a,b,n})=>{
  const terms=Array.from({length:n},(_,i)=>a*b**i),total=terms.reduce((x,y)=>x+y,0);
  return output('S_{'+n+'}='+terms.map(x=>x<0?'('+x+')':x).join('+')+'='+total,
   b===1?'При знаменателе 1 все члены равны первому. Сумма равна произведению первого члена на число членов.':
    'Чтобы получить следующий член, умножь предыдущий на один и тот же множитель. Сравни, что происходит при отрицательном знаменателе.',
   {table:table(['Номер',...terms.map((_,i)=>i+1)],[['Член',...terms]])});
 });
 model('derivative','Приращение и производная',[a('Точка x',-5,5,2),n('Порядок малости шага',0,5,2)],['h04','z086','y036'],({a,n})=>{
  const h=10**(-n);
  return output(frac('('+a+'+h)^2-('+a+')^2','h')+'='+2*a+'+h\\quad\\longrightarrow\\quad '+2*a,
   'Для функции f(x) = x² средняя скорость изменения на шаге h стремится к 2x при уменьшении h к нулю.',
   {table:table(['Шаг h','Разностное отношение'],[h,h/10,h/100].map(step=>[nice(step),nice(2*a+step)]))});
 });
 model('integral','Суммы и определённый интеграл',[n('Число частей отрезка',2,20,6)],['z090'],({n})=>
  output(frac(n-1,2*n)+'\\le\\int_0^1 x\\,dx\\le'+frac(n+1,2*n),
   'На каждом из равных участков возьми значение функции в левом или правом конце. Нижняя и верхняя суммы приближаются к 1/2.',
   {table:table(['Ширина участка','Левая сумма','Правая сумма'],[[nice(1/n),nice((n-1)/(2*n)),nice((n+1)/(2*n))]])}));

 model('frequency','Относительная частота',[n('Успехи из 20 опытов',0,20,8)],['g07','x020'],({n})=>
  output(frac(n,20)+'='+5*n+'\\%','Раздели число успехов на число проведённых опытов. Частота описывает уже полученные наблюдения.',
   {tapes:[tape(20,n,n+' успехов, '+(20-n)+' неудач')]}));
 model('average','Среднее и медиана',[n('Последнее наблюдение',6,20,12)],['z038','x020'],({n})=>
  output(frac('2+4+5+6+'+n,5)+'='+texNumber((17+n)/5),'Изменение большого значения влияет на среднее. Медиана остаётся равной третьему числу в упорядоченном ряду.',
   {table:table(['Ряд','Среднее','Медиана'],[['2, 4, 5, 6, '+n,nice((17+n)/5),5]])}));
 model('probability','Вероятность одного исхода',[a('Подходящие шары',1,10,3),b('Остальные шары',1,10,5)],['g07','z051','x023'],({a,b})=>
  output('P='+frac(a,a+b),'Все шары одинаково доступны. Вероятность равна отношению числа подходящих исходов к числу всех исходов.',
   {tapes:[tape(a+b,a,a+' подходящих из '+(a+b))]}));
 model('combinations','Правило умножения',[a('Варианты первого выбора',1,6,3),b('Варианты второго выбора',1,6,4)],['z069','x021'],({a,b})=>
  output(a+'\\cdot'+b+'='+a*b,'Для каждого варианта первого выбора доступны все варианты второго. Каждая ячейка таблицы — одна упорядоченная пара.',
   {table:table(['Выбор',...Array.from({length:b},(_,i)=>i+1)],Array.from({length:a},(_,i)=>[
    String.fromCharCode(65+i),...Array.from({length:b},(_,j)=>String.fromCharCode(65+i)+(j+1))
   ]))}));

 let family=families[0],selected=family.types[0];
 const values=new Map();
 function settings(id){
  if(!values.has(id))values.set(id,Object.fromEntries(models[id].fields.map(field=>[field.name,field.value])));
  return values.get(id);
 }
 function visual(report){
  let markup='';
  if(report.tapes)markup+=`<div class="visual-tapes">${report.tapes.map(({parts,count,label,style})=>
   `<div class="visual-tape-card"><div class="visual-tape visual-tape-${style}" style="--parts:${parts};--picked:${count/parts*100}%" aria-hidden="true"></div>
    <p>${esc(label)}</p></div>`).join('')}</div>`;
  if(report.table)markup+=primaryBookTable({caption:'Значения примера',...report.table});
  if(report.line){
   const {start,end,points,interval}=report.line;
   const at=x=>100*(x-start)/(end-start);
   const marks=points.map(([x,label,closed=true],i)=>`<span class="visual-line-pin ${closed?'filled':''}"
    style="--position:${at(x)}%;--stack:${i%2}" title="${esc(label||String(x))}"></span>`).join('');
   const highlight=interval?`<span class="visual-line-band" style="--from:${at(Math.min(...interval))}%;--to:${at(Math.max(...interval))}%"></span>`:'';
   markup+=`<div class="visual-line" aria-label="Числовая прямая" role="img">${highlight}${marks}
    <span class="visual-line-start">${start}</span><span class="visual-line-end">${end}</span></div>
    <ul class="visual-line-key">${points.filter(([,label])=>label).map(([x,label,closed=true])=>
     `<li><span class="${closed?'filled':''}" aria-hidden="true"></span>${esc(label)} · ${x}</li>`).join('')}</ul>`;
  }
  return markup;
 }
 function results(){
  const report=models[selected].calculate(settings(selected));
  return `${zvMath.block({tex:report.formula})}${visual(report)}<p>${esc(report.description)}</p>`;
 }
 function picker(){
  return `<label class="geometry-field workshop-select"><span>Модель</span><select id="visualWorkshopKind">
   ${family.types.map(id=>`<option value="${id}" ${id===selected?'selected':''}>${esc(models[id].title)}</option>`).join('')}</select></label>`;
 }
 function card(){
  const {title,fields,ids}=models[selected],p=settings(selected);
  return `<section class="glass workshop-example"><h2>${esc(title)}</h2>
   <div class="workshop-input-layout visual-example-layout">
   <div class="visual-inputs">${fields.map(field=>`<label class="geometry-field" for="visualRange-${field.name}">
    <span>${esc(field.label)} <output data-visual-reading="${field.name}">${p[field.name]}</output></span>
    <input id="visualRange-${field.name}" type="range" min="${field.min}" max="${field.max}" value="${p[field.name]}" data-math-model-param="${field.name}"></label>`).join('')}</div>
   <div class="workshop-note visual-result" data-visual-result>${results()}</div></div>
   ${WorkshopUI.rules(ids)}
  </section>`;
 }
 function view(){
  if(mentorGlobalBlocked())return head('Наглядная математика','Модели доступны после завершения экзамена или диагностики.');
  return head('Наглядная математика')+`<div id="visualWorkshop" class="stack">
   <section class="glass workshop-family-layout">
    ${WorkshopUI.wheel(families,family.id,'Раздел математики',{titleId:'visualFamilyTitle'})}<div data-visual-picker>${picker()}</div>
   </section><div data-visual-workspace>${card()}</div>
  </div>`;
 }
 function bind(){
  const root=document.querySelector('#visualWorkshop');
  if(!root)return;
  const panel=root.querySelector('[data-visual-workspace]');
  WorkshopUI.bind(root,id=>{
   family=families.find(item=>item.id===id);selected=family.types[0];
   root.querySelector('[data-visual-picker]').innerHTML=picker();
   panel.innerHTML=card();
  });
  root.addEventListener('change',event=>{
   if(event.target.id==='visualWorkshopKind'&&family.types.includes(event.target.value)){
    selected=event.target.value;panel.innerHTML=card();
   }
  });
  root.addEventListener('input',event=>{
   const field=event.target,key=field.dataset.mathModelParam;
   if(!key)return;
   settings(selected)[key]=Number(field.value);
   root.querySelector(`[data-visual-reading="${key}"]`).textContent=field.value;
   root.querySelector('[data-visual-result]').innerHTML=results();
  });
 }
 return Object.freeze({view,bind});
})();
