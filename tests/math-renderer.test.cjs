const assert = require('node:assert/strict');
const {test} = require('node:test');
global.katex = require('../vendor/katex/katex.min.js');
const math = require('../math-renderer.js');

test('совместимая запись сохраняет границы дробей, степеней и корней', () => {
 for(const [text,tex] of [
  ['[[a+b|[[c|d]]]]','\\frac{a+b}{\\frac{c}{d}}'],
  ['(a + b)/(x - 1)','\\frac{a + b}{x - 1}'],
  ['x₁^(2n + 1)','x_{1}^{2n + 1}'],
  ['³√(27x³)','\\sqrt[3]{27x^{3}}'],
  ['√(x²) = |x|','\\sqrt{x^{2}} = |x|'],
  ['log₂ x','\\operatorname{log}_{2} x']
 ]){
  assert.deepEqual(math.naturalNotation(text),{tex,issue:''});
  assert.match(math.block(text),/<math\b/);
 }
 assert.equal((math.inline('[[a|[[b|c]]]]').match(/<mfrac>/g)||[]).length,2);
 assert.match(math.inline('√(x²)'),/<msqrt>.*<msup>/);
 assert.doesNotMatch(math.inline('Расстояние 8 км/ч; дата 12/05/2026.'),/<math\b/);
 assert.equal(math.naturalNotation('2/3x').issue,'ambiguous-quotient');
 assert.equal(math.naturalNotation('a/b/c').issue,'ambiguous-quotient');
 assert.match(math.block('a/b/c'),/data-math-issue="ambiguous-quotient"/);
 assert.match(math.inline('Проверка a² + b² = c², затем ответ.'),/^Проверка <span class="zv-math".*<\/span>, затем ответ\.$/);
});

test('канонический TeX покрывает школьные конструкции и остаётся доступным как MathML', () => {
 const formulas=[
  [String.raw`\begin{cases}x+y=3\\ 2x-y=1\end{cases}`,'mtable'],
  [String.raw`\begin{cases}x>0\\ x\leq 3\end{cases}`,'mtable'],
  [String.raw`\left[\begin{aligned}x&=1\\x&=-1\end{aligned}\right.`,'mtable'],
  [String.raw`\int_0^1 x^2\,dx`,'msubsup'],
  [String.raw`f'(x)=\frac{d}{dx}f(x)`,'mfrac'],
  [String.raw`\overrightarrow{AB}\perp\vec{n}`,'mover'],
  [String.raw`\binom{n}{k}=\frac{n!}{k!(n-k)!}`,'mfrac'],
  [String.raw`x\in[-\pi;\infty)`,'mo'],
  [String.raw`\sin\alpha=\cos(\frac\pi2-\alpha)`,'mfrac']
 ];
 for(const [tex,tag] of formulas){
  const html=math.block({tex});
  assert.match(html,new RegExp('<'+tag+'[ >]'));
  assert.doesNotMatch(html,/annotation|data-math-issue/);
 }
 const chain=math.step('x + 2 = 4 ⇒ x = 2');
 assert.match(chain,/<mtable/);
 assert.equal((chain.match(/<mtr>/g)||[]).length,2);
 assert.match(math.block({tex:String.raw`\sqrt{x^2}=|x|`,speech:'Корень из квадрата числа икс равен модулю числа икс'}),/data-math-speech="Корень/);
});

test('входные строки, команды HTML и ошибки имеют безопасное отображение', () => {
 assert.doesNotMatch(math.inline('<img src=x onerror=alert(1)>'),/<img/);
 assert.match(math.block({tex:String.raw`\href{javascript:alert(1)}{x}`}),/data-math-issue="unsafe-command"/);
 const invalid=math.block({tex:String.raw`\badcommand{2}`});
 assert.match(invalid,/data-math-issue="render"/);
 assert.doesNotMatch(invalid,/\\badcommand|<math\b/);
});

test('восстановленные примеры не теряют знаменатели и пояснения', () => {
 const fs=require('node:fs');
 const path=require('node:path');
 const vm=require('node:vm');
 const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
 const packs=vm.runInNewContext(read('education-pack-index.js')+'\nEDUCATION_PACKS');
 for(const [grade,id,old] of [[3,'primary-27','education/class-3.a42fc24f7c5f.json'],[4,'primary-45','education/class-4.4b883c9133da.json']]){
  const current=JSON.parse(read(packs[grade].url)),original=JSON.parse(read(old));
  for (const key of ['practice','legacy','rc'])assert.deepEqual(current[key],original[key]);
  const examples=current.book.find(book=>book.id===id).card.examples;
  const sentences=examples.flatMap(({problem,steps,answer,check})=>[problem,...steps,answer,check]);
  const fractions=sentences.filter(sentence=>sentence.includes('[['));
  assert.ok(fractions.length);
  for(const sentence of fractions){
   assert.equal((sentence.match(/\[\[/g)||[]).length,(sentence.match(/\]\]/g)||[]).length);
   assert.doesNotMatch(math.inline(sentence),/data-math-issue|\[\[/);
  }
  assert.ok(fractions.some(sentence=>/<mfrac>/.test(math.inline(sentence))));
 }
 assert.match(math.inline('Доля = [[значение категории|общий итог]].'),/<mfrac>/);
 assert.doesNotMatch(math.inline('0,(a)=a/(10ᵏ−1)'),/data-math-issue/);
});

test('точка не остаётся отдельной строкой после вынесенной формулы', () => {
 for(const example of ['2 + 3 = 5.',String.raw`\(\frac{1}{2}+\frac{1}{2}=1\).`]){
  const display=math.block(example);
  assert.match(display,/class="zv-math zv-math-display"/);
  assert.match(display,/<\/div>$/);
 }
 assert.match(math.inline('Получаем 2 + 3 = 5.'),/<\/span>\.$/);
 assert.equal(math.block('5.25'),math.block('5.25.'));
});
