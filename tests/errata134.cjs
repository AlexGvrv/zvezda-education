// Historical comparisons allow only the reviewed leaf edits, including the original value.
const assert=require('node:assert/strict');
const changes=require('./errata134.json');
module.exports=function corrected(pack){
 for(const [path,before,after] of changes[pack.grade]||[]){
  const obj=path.slice(0,-1).reduce((p,k)=>p[k],pack);
  assert.equal(obj[path.at(-1)],before,path.join('.'));
  obj[path.at(-1)]=after;
 }
 return pack;
};
