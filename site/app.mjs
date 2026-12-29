import {initial,presets,inspect,edit,equal,commit,undo,points} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...initial},draft={...initial},history=[];
const text=(id,s)=>{$(id).textContent=s};
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
}
function draw(id,word){
 const svg=$(id);svg.replaceChildren();
 svg.append(node("polygon",{points:points.map(p=>p.join(",")).join(" "),class:"ring"}));
 for(let i=0;i<6;i++){
  const [cx,cy]=points[i],c=word[i];
  svg.append(node("circle",{cx,cy,r:15,class:"bead tone-"+c,"data-bead":i,"data-color":c}));
  const t=node("text",{x:cx,y:cy+4,"text-anchor":"middle",class:"letter"});t.textContent=c;
  const n=node("text",{x:cx,y:cy-20,"text-anchor":"middle",class:"index"});n.textContent=i+1;
  svg.append(t,n);
 }
}
const receipt=r=>"canonical "+r.canonical+" · orbit "+r.size+
 " · stabilizer "+r.stabilizer+" · group "+r.group;
function table(r){
 $("rows").replaceChildren();
 r.orbit.forEach((w,i)=>{
  const tr=document.createElement("tr"),index=document.createElement("td");
  index.textContent=i+1;const word=document.createElement("td");word.textContent=w;
  const strip=document.createElement("td");
  for(const c of w){
   const span=document.createElement("span");span.className="chip tone-"+c;
   span.textContent=c;strip.append(span);
  }
  tr.append(index,word,strip);$("rows").append(tr);
 });
}
function sync(){
 for(let i=0;i<6;i++)$("bead-"+i).value=draft.word[i];
 $("mirror").checked=draft.mirror;
}
function refresh(message){
 const a=inspect(applied),d=inspect(draft);
 draw("graph",applied.word);draw("canonical",a.canonical);draw("draft-graph",draft.word);
 table(a);text("applied-receipt",receipt(a));text("draft-receipt",receipt(d));
 $("apply").disabled=equal(applied,draft);$("undo").disabled=!history.length;
 text("history",history.length);text("status",message);
}
for(let i=0;i<6;i++){
 const box=document.createElement("div"),label=document.createElement("label");
 const el=document.createElement("select");el.id="bead-"+i;label.htmlFor=el.id;
 label.textContent="Bead "+(i+1);
 for(const c of ["A","B","C"]){
  const o=document.createElement("option");o.value=c;o.textContent=c;el.append(o);
 }
 el.addEventListener("change",()=>{draft=edit(draft,i,el.value);refresh("Bead changed");});
 box.append(label,el);$("beads").append(box);
}
$("mirror").addEventListener("change",()=>{draft.mirror=$("mirror").checked;refresh("Mode changed");});
const labels=["Rotation study","Reflection study","Alternating","Repeating triple","Solid","Paired"];
presets.forEach((s,i)=>{
 const b=document.createElement("button");b.id="preset-"+i;b.textContent=labels[i];
 b.addEventListener("click",()=>{draft={...s};sync();refresh("Preset drafted");});
 $("presets").append(b);
});
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));refresh("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft={...applied};sync();refresh("Undone");
});
$("reset").addEventListener("click",()=>{
 applied={...initial};draft={...initial};history=[];sync();refresh("Reset");
});
sync();refresh("Ready");
