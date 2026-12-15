'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {topics,theorems,coordinateTasks,exampleText,proveTheorem,proveCoordinates}=require('../geometry-proofs');

test('Разделы геометрии содержат сценарии, которые проверяют все предпосылки',()=>{
 const covered=new Set();
 for(const task of Object.values(theorems)){
  assert.ok(task.conclusion&&task.premises.length&&task.steps.length>=2,task.id);
  const selected=task.premises.map((_,i)=>i);
  assert.deepEqual(proveTheorem(task.id,selected).result,task.steps);
  for(const [index,premise] of task.premises.entries()){
   assert.deepEqual(proveTheorem(task.id,selected.filter(i=>i!==index)),{missing:[premise]},task.id);
  }
  covered.add(task.topic);
 }
 for(const task of Object.values(coordinateTasks))covered.add(task.topic);
 assert.deepEqual([...covered].sort(),Object.keys(topics).sort());
});

for(const [id,task] of Object.entries(coordinateTasks)){
 test(task.title+' — проверка примера и недостаточных данных',()=>{
  const text=exampleText(task);
  const result=proveCoordinates(id,text);
  assert.equal(result.confirmed,true,result.error||result.reason);
  assert.deepEqual(result.points,task.example);
  assert.ok(result.steps.length>1);
  assert.deepEqual(proveCoordinates(id,text.split('\n').slice(0,-1).join('\n')),{missing:[task.labels.at(-1)]});
 });
}

test('Некорректные записи, повторы, совпадение прямых, вырожденная плоскость',()=>{
 assert.ok(proveCoordinates('midpoint','произвольная строка').error);
 assert.ok(proveCoordinates('midpoint','A(0;0)\nA(3;2)').error);
 assert.ok(proveCoordinates('midpoint','A(0;0;0)').error);
 assert.ok(proveCoordinates('midpoint','A(0;12345678901)').error);
 assert.ok(proveCoordinates('parallel-lines','A(0;0)\nB(1;1)\nC(2;2)\nD(3;3)').reason.includes('совпадают'));
 assert.ok(proveCoordinates('parallel-lines','A(0;0)\nB(0;0)\nC(2;2)\nD(3;3)').error);
 assert.ok(proveCoordinates('coplanar','A(0;0;0)\nB(0;1;0)\nC(0;3;0)\nD(1;1;1)').error);
});

test('Отрицательные проверки, включая различие параллельности и принадлежности',()=>{
 for(const [id,source] of [
  ['coordinate-circle','A(0;0)\nB(4;0)\nC(4;2)\nD(0;3)'],
  ['coordinate-square','A(0;0)\nB(4;0)\nC(4;2)\nD(0;2)'],
  ['coordinate-rectangle','A(0;0)\nB(4;0)\nC(5;2)\nD(1;2)'],
  ['perpendicular-lines','A(0;0)\nB(4;0)\nC(0;2)\nD(3;2)'],
  ['midpoint','A(0;0)\nB(6;0)\nM(2;0)'],
  ['line-plane-direction','A(0;0;0)\nB(4;0;0)\nC(0;3;0)\nD(0;1;0)\nE(2;1;0)'],
  ['line-plane-normal','A(0;0;0)\nB(4;0;0)\nC(0;3;0)\nD(0;1;0)\nE(2;1;1)'],
  ['planes-parallel','A(0;0;0)\nB(4;0;0)\nC(0;3;0)\nD(0;0;0)\nE(4;0;0)\nF(0;4;0)'],
  ['planes-perpendicular','A(0;0;0)\nB(4;0;0)\nC(0;3;0)\nD(0;0;1)\nE(4;0;1)\nF(0;4;1)']
 ]){
  assert.equal(proveCoordinates(id,source).confirmed,false,id);
 }
});

test('Точность десятичных координат независимо от масштаба',()=>{
 assert.equal(proveCoordinates('collinear','A(0,1;0,2)\nB(0,3;0,4)\nC(0,5;0,6)').confirmed,true);
 assert.equal(proveCoordinates('collinear','A(0;0)\nB(1000000000;0,000001)\nC(2000000000;0,000003)').confirmed,false);
 assert.equal(proveCoordinates('coplanar','A(0;0;0)\nB(0,000001;0;0)\nC(0;0,000001;0)\nD(0;0;0,000001)').confirmed,false);
 assert.equal(proveCoordinates('coordinate-circle','A(9999999980;9999999980)\nB(9999999984;9999999980)\nC(9999999984;9999999982)\nD(9999999980;9999999982)').confirmed,true);
 const offset=proveCoordinates('midpoint','A(9999999980;0)\nB(9999999980,000002;0)\nM(9999999980,000001;0)');
 assert.equal(offset.confirmed,true);
 assert.deepEqual(offset.relativePoints,[[0,0],[.000002,0],[.000001,0]]);
});
