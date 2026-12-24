/* ZVEZDA_RELEASE 3.0.0-education.rc1.5.118 */
const zvMath = (() => {
 'use strict';
 const escape = value => String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
 const greek = Object.fromEntries([...('αβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΞΠΣΥΦΨΩ')].map((letter,i)=>[letter,
  'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi o pi rho sigma tau upsilon varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega'.split(' ')[i]
 ]));
 const upper = Object.fromEntries([...('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱᵃᵇᶜᵈᵉᶠᵍʰʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷˣʸᶻ')].map((char,i)=>[char,[...('0123456789+-=()niabcdefghjklmoprstuvwxyz')][i]]));
 const lower = Object.fromEntries([...('₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜ')].map((char,i)=>[char,[...('0123456789+-=()aeoxhklmnpst')][i]]));
 const symbols = {'−':'-','×':'\\times ','·':'\\cdot ','⋅':'\\cdot ','∙':'\\cdot ','*':'\\cdot ','÷':'\\div ','±':'\\pm ','∓':'\\mp ','≈':'\\approx ',
  '≠':'\\ne ','≤':'\\le ','≥':'\\ge ','∞':'\\infty ','∈':'\\in ','∉':'\\notin ','∪':'\\cup ','∩':'\\cap ',
  '⇒':'\\Rightarrow ','⇔':'\\Leftrightarrow ','→':'\\to ','∥':'\\parallel ','⊥':'\\perp ','∠':'\\angle ',
  '△':'\\triangle ','∑':'\\sum ','∏':'\\prod ','∫':'\\int ','ℝ':'\\mathbb{R}','ℤ':'\\mathbb{Z}',
  'ℕ':'\\mathbb{N}','ℚ':'\\mathbb{Q}','∅':'\\varnothing ','≡':'\\equiv ','∼':'\\sim ','⊂':'\\subset ','⊆':'\\subseteq ','∣':'|','∝':'\\propto ','⟂':'\\perp ','°':'^{\\circ}', '%':'\\%',
  '′':"'",'″':"''",'…':'\\ldots ','–':'\\text{–}'};
 const operators = /^(arcsin|arccos|arctan|arcctg|arctg|log|ln|lg|sin|cos|tan|cot|ctg|tg|lim|max|min|arccot)(?![a-z])/i;
 const balanced = {'(':')','[':']','{':'}'};
 const cache = new Map();
 const entity = char => symbols[char]||((greek[char]&&char!=='ο')?'\\'+greek[char]+' ':char);
 const script = (text,map) => Array.from(text,char=>map[char]).join('');
 function naturalNotation(source){
  const tokens=[];
  for(let i=0;i<source.length;){
   const rest=source.slice(i),char=source[i];
   const push=(kind,value,consumed)=>{tokens.push({kind,value,start:i,end:i+consumed});i+=consumed;};
   const command=rest.match(/^\\[a-zA-Z]+/);
   if(command){push('command',command[0],command[0].length);continue;}
   const term=rest.match(/^(?:НОД|НОК|ОДЗ|abs|gcd|lcm)(?=$|[^a-zA-Zа-яА-ЯёЁ])/)?.[0];
   if(term){push('word','\\operatorname{'+term+'}',term.length);continue;}
   const words=rest.match(/^[а-яёА-ЯЁ]+(?: +[а-яёА-ЯЁ]+)*/)?.[0];
   if(words){push('word','\\text{'+words+'}',words.length);continue;}
   const name=rest.match(operators)?.[0];
   if(name){push('word','\\operatorname{'+name+'}',name.length);continue;}
   const power=rest.match(/^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱᵃᵇᶜᵈᵉᶠᵍʰʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷˣʸᶻ]+/u)?.[0];
   if(power){push('upper',script(power,upper),power.length);continue;}
   const index=rest.match(/^[₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜ]+/u)?.[0];
   if(index){push('lower',script(index,lower),index.length);continue;}
   const atom=rest.match(/^(?:\d+(?:[.,]\d+)?|[A-Za-zα-ωΑ-Ωℝℤℕℚ∞])/u)?.[0];
   if(atom){push('atom',atom.replace(/[α-ωΑ-Ωℝℤℕℚ∞]/gu,entity).replace(/(?<=\d),(?=\d)/g,'{,}'),atom.length);continue;}
   const space=rest.match(/^\s+/)?.[0];
   if(space){push('space',' ',space.length);continue;}
   if(rest.startsWith('[[')){push('fractionOpen','',2);continue;}
   if(rest.startsWith(']]')){push('fractionClose','',2);continue;}
   if(char==='√'||char==='∛'||char==='∜'){push('root',char==='∛'?'3':char==='∜'?'4':'',1);continue;}
   if(char==='⃗'){push('vector','',1);continue;}
   if(char==='/'||char==='^'||char==='_'||char==='|'||char==='∣'){push(char==='∣'?'|':char,char,1);continue;}
   if(balanced[char]||')]}'.includes(char)){push(char,char,1);continue;}
   push('symbol',entity(char),1);
  }
  let position=0;
  let issue='';
  let nesting=0;
  const token=()=>tokens[position];
  const skip=()=>{while(token()?.kind==='space')position++;};
  function scanClose(open,start){
   let nesting=0;
   for(let i=start;i<tokens.length;i++){
    if(tokens[i].kind===open)nesting++;
    if(tokens[i].kind===balanced[open]){
     if(!nesting)return i;
     nesting--;
    }
   }
   return -1;
  }
  function grouped(end){
   const open=tokens[position++].kind,close=scanClose(open,position);
   if(close<0||close>=end)return {tex:open,unmatched:true};
   if(nesting>=24){issue='nesting';position=close+1;return {tex:''};}
   nesting++;
   const inner=sequence(close);
   nesting--;
   position++;
   return {tex:open+inner+balanced[open],inner};
  }
  function operand(end,scriptArgument=false,allowAbsolute=false){
   const part=token();
   if(!part||position>=end)return null;
   let result;
   if(part.kind==='fractionOpen'){
    position++;
    const top=sequence(end,new Set(['|','fractionClose']));
    if(token()?.kind!=='|'){issue='invalid-explicit-fraction';return {tex:top};}
    position++;
    const bottom=sequence(end,new Set(['fractionClose']));
    if(token()?.kind!=='fractionClose'||!top.trim()||!bottom.trim()){issue='invalid-explicit-fraction';return {tex:top+bottom};}
    position++;
    result={tex:'\\frac{'+top+'}{'+bottom+'}'};
   }else if(part.kind==='root'||part.kind==='upper'&&tokens[position+1]?.kind==='root'){
    const degree=part.value;
    position+=part.kind==='upper'?2:1;
    skip();
    const radicand=operand(end,true);
    if(!radicand||radicand.unmatched){issue='missing-radicand';return {tex:'\\sqrt{}'};}
    result={tex:'\\sqrt'+(degree?'['+degree+']':'')+'{'+(radicand.inner??radicand.tex)+'}'};
   }else if(part.kind==='|'&&allowAbsolute){
    const close=tokens.findIndex((entry,index)=>index>position&&index<end&&entry.kind==='|');
    if(close<0)return null;
    position++;
    const inner=sequence(close);
    position++;
    result={tex:'\\left|'+inner+'\\right|'};
   }else if(balanced[part.kind]){
    result=grouped(end);
   }else if(['atom','word'].includes(part.kind)){
    position++;
    result={tex:part.value};
   }else return null;
   if(scriptArgument)return result;
   let sub='',sup='';
   while(position<end){
    const affix=token();
    if(['upper','lower'].includes(affix.kind)&&!(affix.kind==='upper'&&tokens[position+1]?.kind==='root')){
     position++;
     if(affix.kind==='upper')sup+=affix.value;else sub+=affix.value;
    }else if(affix.kind==='^'||affix.kind==='_'){
     position++;
     skip();
     const sign=['+','-'].includes(token()?.value)?tokens[position++].value:'';
     const value=operand(end,true);
     if(!value||value.unmatched){issue='missing-script';break;}
     const scriptValue=sign+(value.inner??value.tex);
     if(affix.kind==='^')sup+=scriptValue;else sub+=scriptValue;
    }else if(affix.kind==='vector'){
     position++;
     result={tex:'\\vec{'+result.tex+'}'};
    }else break;
   }
   if(sup||sub)result={tex:result.tex+(sub?'_{'+sub+'}':'')+(sup?'^{'+sup+'}':'')};
   return result;
  }
  function compact(end,allowAbsolute=false){
   const first=operand(end,false,allowAbsolute);
   if(!first||first.unmatched)return first;
   const parts=[first.tex];
   while(position<end && ['atom','fractionOpen','root'].includes(token()?.kind)&&tokens[position-1].end===token().start){
    const next=operand(end);
    parts.push(next.tex);
   }
   if(position<end&&token()?.value==='!'){parts.push('!');position++;}
   return parts.length===1?first:{tex:parts.join('')};
  }
  function sequence(end,stops=new Set()){
   const out=[];
   while(position<end&&!stops.has(token().kind)){
    const left=compact(end);
    if(!left){
     const part=tokens[position++];
     out.push(part.value||(part.kind==='root'?'√':part.kind));
     continue;
    }
    const saved=position;
    skip();
    if(token()?.kind!=='/'||left.unmatched||position>=end){position=saved;out.push(left.tex);continue;}
    position++;skip();
    const denominatorStart=position;
    if(position>=end){issue='incomplete-quotient';break;}
    const right=compact(end,true);
    const after=position;
    skip();
    const denominator=source.slice(tokens[denominatorStart]?.start,tokens[after-1]?.end);
    if(!right||right.unmatched||token()?.kind==='/'||/^\d+(?:[.,]\d+)?[A-Za-zα-ω]/u.test(denominator)){issue='ambiguous-quotient';break;}
    position=after;
    out.push('\\frac{'+(left.inner??left.tex)+'}{'+(right.inner??right.tex)+'}');
   }
   return out.join('');
  }
  const tex=sequence(tokens.length);
  return {tex,issue};
 }
 function speechSafe(tex){
  return tex.replace(/\\(?:begin|end)\s*\{[^}]*\}/g,'').replace(/\\(?:left|right)\b/g,'')
   .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,'($1) / ($2)')
   .replace(/\\sqrt\s*\{([^{}]*)\}/g,'√($1)')
   .replace(/\\[a-z]+/gi,' ').replace(/[{}$\\&]+/g,' ').replace(/\s+/g,' ').trim();
 }
 function fallback(source,reason,delimited){
  const readable=delimited?speechSafe(source):source;
  return '<span class="zv-math-fallback" data-math-issue="'+escape(reason)+'" title="Обычная запись формулы">'+escape(readable)+'</span>';
 }
 function render(tex,{display=false,speech='',original=tex,explicit=true}={}){
  if(!tex||tex.length>2400)return fallback(original,'length',explicit);
  if(/\\(?:html[A-Za-z]*|href|url|includegraphics|class|style|cssId|def|gdef|edef|xdef|let|global|newcommand|renewcommand|providecommand)\b/.test(tex))return fallback(original,'unsafe-command',true);
  const key=JSON.stringify([tex,display,speech,original,explicit]);
  if(cache.has(key))return cache.get(key);
  let html;
  try{
   const output=katex.renderToString(tex,{output:'mathml',displayMode:display,trust:false,strict:'ignore',throwOnError:true,maxExpand:150,maxSize:10});
   const math=output.match(/<math\b[\s\S]*?<\/math>/)?.[0];
   if(!math)throw Error('Missing MathML');
   html=math.replace(/<annotation\b[^>]*>[\s\S]*?<\/annotation>/g,'');
   const name=display?'div':'span';
   html='<'+name+' class="zv-math'+(display?' zv-math-display':'')+'"'+(display?' tabindex="0" role="region" aria-label="Математическое выражение"':'')+(speech?' data-math-speech="'+escape(speech)+'"':'')+'>'+html+'</'+name+'>';
  }catch{html=fallback(original,'render',explicit);}
  if(cache.size>=2048)cache.delete(cache.keys().next().value);
  cache.set(key,html);
  return html;
 }
 // Delimiters in authored text identify trusted mathematical expressions, not HTML.
 const delimiters=/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([^\n]+?)\\\)|(?<!\\)\$([^$\n]+?)\$/g;
 const runs=/[a-zA-Zα-ωΑ-Ωℝℤℕℚ\d\s.,;:!?+−–\-*×·⋅∙÷/\\_^=≠<>≤≥±∓≈∞()|∣≡∛∜\uE000\uE001\[\]{}%°'′″∈∉∪∩∼⊂⊆⇒⇔→∥⊥⟂∠△∑∫∏∅∝…⃗⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱᵃᵇᶜᵈᵉᶠᵍʰʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷˣʸᶻ₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₒₓₕₖₗₘₙₚₛₜ√]+/gu;
 const mathSignal=/[=≡≠<>≤≥±∓≈∞×·⋅∙÷∛∜∈∉∪∩∼⊂⊆⇒⇔→∥⊥⟂∠△∑∫∏∅∝√⃗⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏᵐˣ₀₁₂₃₄₅₆₇₈₉^_]|[\dA-Za-zα-ω)\]]\s*\/\s*[\dA-Za-zα-ω(\[]|(?:\d|[A-Za-z])\s*[+−-]\s*(?:\d|[A-Za-z])|(?<!\w)(?:sin|cos|tan|tg|ctg|ln|log|lg)\b|[A-Za-z][\u0027′]|[\dA-Za-z]\s*[*:]\s*[\dA-Za-z]/i;
 function renderRun(raw,display=false,notations=[]){
  raw=raw.replace(/\uE000(\d+)\uE001/g,(_,index)=>notations[Number(index)]);
  // Sparse prose punctuation is kept outside the formula, especially task numbering.
  const leading=raw.match(/^\s*(?:[.,;:!?]+\s*|\d{1,2}\)\s+)*/)?.[0]||'';
  const rest=raw.slice(leading.length);
  const trailing=rest.match(/[\s.,;:!?]+$/)?.[0]||'';
  const value=rest.slice(0,rest.length-trailing.length);
  const foreign=Array.from(value.matchAll(/[a-zA-Z]{4,}/g),m=>m[0]).some(word=>!operators.test(word)&&!['arctan','arcsin','arccos'].some(name=>word.startsWith(name)));
  const date=/^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}$/;
  if(value.length>2400)return fallback(raw,'length',false);
  if(!value||(foreign&&!value.includes('\\')&&!value.includes('[['))||date.test(value)||!(display&&/[\dA-Za-zα-ω]/.test(value)||mathSignal.test(value)||value.includes('[[')||/^[|∣].+[|∣]$/.test(value)||/\\[a-z]+/.test(value)))return escape(raw);
  // A full stop after a display formula would render on its own line.
  const ending=display&&trailing.trim()==='.'?'':escape(trailing);
  if(value==='√')return escape(leading)+render('\\surd',{display})+ending;
  if(/\\(?:frac|dfrac|tfrac|sqrt|begin|vec|int|sum|lim|binom|left|right|log|sin|cos|tan|mathrm|overrightarrow|operatorname)\b/.test(value))
   return escape(leading)+render(value,{display})+ending;
  const parsed=naturalNotation(value);
  const mixed=value.match(/^(\d+)\s+\[\[(\d+)\|(\d+)\]\]$/);
  const speech=mixed?`${mixed[1]} ${mixed[2]}/${mixed[3]}`:'';
  return escape(leading)+(parsed.issue?fallback(value,parsed.issue,false):render(parsed.tex,{display,speech,original:value,explicit:false}))+ending;
 }
 function alignmentRow(tex,prefix){
  let depth=0;
  for(let i=0;i<tex.length;i++){
   if(tex[i]==='{')depth++;
   if(tex[i]==='}')depth--;
   if(!depth&&(tex[i]==='='||/^\\(?:le|ge|ne|approx) /.test(tex.slice(i))))return prefix+tex.slice(0,i)+'&'+tex.slice(i);
  }
  return prefix+'&'+tex;
 }
 function step(input){
  if(input&&typeof input==='object')return block(input);
  const source=String(input??'');
  if(/[\p{Script=Cyrillic}]/u.test(source))return inline(source);
  const rows=source.trim().split(/\s*([⇒→])\s*/);
  if(rows.length>=3&&rows.filter((_,i)=>!(i%2)).every(line=>/[=≤≥≈≠]/.test(line))){
   const parsed=rows.filter((_,i)=>!(i%2)).map(naturalNotation);
   if(parsed.every(item=>!item.issue)){
    const lines=parsed.map(({tex},i)=>alignmentRow(tex,i?entity(rows[i*2-1])+'\\quad ':''));
    return render('\\begin{aligned}'+lines.join('\\\\')+'\\end{aligned}',{display:true,original:source,explicit:false});
   }
  }
  return block(source);
 }
 const editorialCache=new Map();
 function editorial(html){
  if(!html)return '';
  if(editorialCache.has(html))return editorialCache.get(html);
  // Only lesson HTML from integrity-checked education packs is supplied here.
  const template=document.createElement('template');
  template.innerHTML=html;
  const walker=document.createTreeWalker(template.content,NodeFilter.SHOW_TEXT,{
   acceptNode(node){
    return node.parentElement?.closest('math,svg,style,script,textarea,pre,code,[data-math-speech]')
     ?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;
   }
  });
  const updates=[];
  while(walker.nextNode()){
   const node=walker.currentNode,markup=inline(node.data);
   if(markup!==escape(node.data))updates.push([node,markup]);
  }
  for(const [node,markup] of updates){
   const fragment=document.createElement('template');
   fragment.innerHTML=markup;
   node.replaceWith(fragment.content);
  }
  for(const block of template.content.querySelectorAll('.editorial-math-block')){
   block.setAttribute('tabindex','0');
   block.setAttribute('role','region');
   block.setAttribute('aria-label','Математическое выражение');
   const punctuation=block.nextSibling;
   if(punctuation?.nodeType===Node.TEXT_NODE&&punctuation.data.trim()==='.')punctuation.remove();
  }
  const normalized=template.innerHTML;
  if(editorialCache.size>=128)editorialCache.delete(editorialCache.keys().next().value);
  editorialCache.set(html,normalized);
  return normalized;
 }
 function legacy(text,display){
  const notations=[];
  // Protect explicitly authored fractions and mathematical groups containing Russian labels.
  // They are restored before parsing so the letters remain attached to their own operands.
  let start=0,normalized='';
  for(let index=0;index<text.length;index++){
   if(!text.startsWith('[[',index))continue;
   let nesting=1,end=index+2;
   for(;end<text.length-1&&nesting;end++){
    if(text.startsWith('[[',end)){nesting++;end++;}
    else if(text.startsWith(']]',end)){nesting--;end++;}
   }
   if(nesting)continue;
   normalized+=text.slice(start,index)+'\uE000'+notations.push(text.slice(index,end))+'\uE001';
   start=end;index=end-1;
  }
  normalized+=text.slice(start);
  return normalized.replace(runs,match=>renderRun(match,display&&match.trim()===normalized.trim(),['',...notations]));
 }
 function inline(value){
  const source=String(value??'');
  let result='',last=0;
  for(const match of source.matchAll(delimiters)){
   result+=legacy(source.slice(last,match.index),false);
   result+=render((match[1]??match[2]??match[3]??match[4]).trim(),{display:false});
   last=match.index+match[0].length;
  }
  return result+legacy(source.slice(last),false);
 }
 function block(input){
  if(input&&typeof input==='object'&&typeof input.tex==='string')return render(input.tex,{display:true,speech:input.speech});
  const source=String(input??'').trim();
  const match=Array.from(source.matchAll(delimiters))[0];
  if(match?.index===0&&['','.'].includes(source.slice(match[0].length).trim()))return render((match[1]??match[2]??match[3]??match[4]).trim(),{display:true});
  if(!/[\p{Script=Cyrillic}]/u.test(source))return legacy(source,true);
  return inline(source);
 }
 return Object.freeze({inline,block,step,editorial,render,naturalNotation,speechSafe});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=zvMath;
