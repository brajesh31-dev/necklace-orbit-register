export const initial={word:"AABABC",mirror:false};
export const presets=[initial,{word:"AABABC",mirror:true},{word:"ABABAB",mirror:true},
 {word:"ABCABC",mirror:false},{word:"AAAAAA",mirror:true},{word:"AABBCC",mirror:true}];
export const valid=s=>!!s&&typeof s.word==="string"&&/^[ABC]{6}$/.test(s.word)&&
 typeof s.mirror==="boolean";
export function inspect(s){
 if(!valid(s))return null;
 const set=new Set();
 for(let i=0;i<6;i++)set.add(s.word.slice(i)+s.word.slice(0,i));
 if(s.mirror){
  const t=[...s.word].reverse().join("");
  for(let i=0;i<6;i++)set.add(t.slice(i)+t.slice(0,i));
 }
 const orbit=[...set].sort(),group=s.mirror?12:6;
 return {orbit,canonical:orbit[0],size:orbit.length,group,stabilizer:group/orbit.length};
}
export function edit(s,i,c){
 if(!valid(s)||!Number.isInteger(i)||i<0||i>5||!["A","B","C"].includes(c))return null;
 return {...s,word:s.word.slice(0,i)+c+s.word.slice(i+1)};
}
export const equal=(a,b)=>valid(a)&&valid(b)&&a.word===b.word&&a.mirror===b.mirror;
export function commit(applied,draft,history){
 if(!valid(draft)||equal(applied,draft))return {applied,history};
 return {applied:{...draft},history:[...history,{...applied}].slice(-32)};
}
export function undo(applied,history){
 if(!history.length)return {applied,history};
 return {applied:{...history.at(-1)},history:history.slice(0,-1)};
}
export const points=[[100,28],[162,64],[162,136],[100,172],[38,136],[38,64]];
