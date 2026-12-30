const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const source=fs.readFileSync(require.resolve('../paper-extras.js'),'utf8')
// Only the SVG hierarchy matters here. Coordinates are measured in browser tests.
function svg(parent,tagName,attrs,textContent=''){
 const node={tagName,textContent,children:[],style:{},setAttribute(){},
  getComputedTextLength:()=>10,getBBox:()=>({x:0,y:0,width:10,height:20})}
 parent.children.push(node)
 return node
}
const context={svg,caption:(g,pos,c)=>svg(g,'text',{},c),document:{body:{children:[]}}}
vm.runInNewContext(source,context)
const cases=[
 ['1/2+1','[1|2]+1'],
 ['1+1/2','1+[1|2]'],
 ['(1)/(2)+1','[1|2]+1'],
 ['12/34+56/78','[12|34]+[56|78]'],
 ['(x+2)/(x-1)','[x+2|x-1]'],
 ['(1/2+1/3)/(5/6)','[[1|2]+[1|3]|[5|6]]'],
 ['y=12/34-5','y=[12|34]-5'],
 ['3,5/1,2+1','[3,5|1,2]+1'],
 ['1/2×3','[1|2]×3'],
 ['x²/12+1','[x²|12]+1']
]
function readRow(node){
 const parts=[]
 for(const child of node.children){
  if(child.tagName==='line'){
   const denominator=parts.pop(),numerator=parts.pop()
   parts.push('['+numerator+'|'+denominator+']')
  }else parts.push(child.tagName==='g'?readRow(child):child.textContent)
 }
 return parts.join('')
}
for(const [expression,expected] of cases){
 test('DUO · '+expression,()=>{
  const output={append(g){this.group=g}}
  context.typeset(output,expression)
  assert.equal(readRow(output.group),expected)
 })
}
