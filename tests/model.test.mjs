import assert from "node:assert/strict";
import test from "node:test";
import {initial,valid,inspect,edit,commit,undo,points} from "../site/model.mjs";
test("all 729 words and two modes, independent generator closure",()=>{
 for(const mirror of [false,true]){
  const classes=new Set();
  for(let i=0;i<729;i++){
   const word=i.toString(3).padStart(6,"0").replace(/[012]/g,c=>"ABC"[Number(c)]);
   const seen=new Set([word]),queue=[word];
   for(let j=0;j<queue.length;j++){
    const w=queue[j],next=[ [5,0,1,2,3,4].map(k=>w[k]).join("") ];
    if(mirror)next.push([0,5,4,3,2,1].map(k=>w[k]).join(""));
    for(const v of next)if(!seen.has(v)){seen.add(v);queue.push(v);}
   }
   const orbit=[...seen].sort(),r=inspect({word,mirror});
   assert.deepEqual(r.orbit,orbit);assert.equal(r.canonical,orbit[0]);
   assert.equal(r.size,seen.size);assert.equal(r.stabilizer*r.size,mirror?12:6);
   for(const w of orbit)assert.equal(inspect({word:w,mirror}).canonical,r.canonical);
   classes.add(r.canonical);
  }
  assert.equal(classes.size,mirror?92:130);
 }
});
test("exact words, geometry, invalid",()=>{
 assert.deepEqual(inspect(initial).orbit,["AABABC","ABABCA","ABCAAB","BABCAA","BCAABA","CAABAB"]);
 assert.equal(inspect({word:"AABABC",mirror:true}).size,12);
 assert.equal(inspect({word:"ABABAB",mirror:true}).stabilizer,6);
 assert.equal(inspect({word:"AAAAAA",mirror:true}).size,1);
 assert.equal(inspect({word:"CABABC",mirror:false}).canonical,"ABABCC");
 assert.deepEqual(points,[[100,28],[162,64],[162,136],[100,172],[38,136],[38,64]]);
 assert.deepEqual(edit(initial,0,"C"),{word:"CABABC",mirror:false});
 for(const s of [null,{}, {word:"",mirror:false},{word:"AAAAAD",mirror:false},
  {word:"AAAAAA",mirror:1},{word:["A"],mirror:false}]){
  assert.equal(valid(s),false);assert.equal(inspect(s),null);
 }
 assert.equal(edit(initial,6,"A"),null);assert.equal(edit(initial,0,"AA"),null);
});
test("snapshot transactions",()=>{
 let applied=initial,history=[];
 ({applied,history}=commit(applied,{word:"AAAAAA",mirror:true},history));
 assert.equal(history.length,1);
 ({applied,history}=commit(applied,{word:"AAAAAA",mirror:true},history));
 assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));assert.deepEqual(applied,initial);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,{word:"AAAAAA",mirror:!!(i%2)},history));
 assert.equal(history.length,32);
});
