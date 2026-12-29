const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/necklace-orbit-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.querySelector("#graph .bead"));
  const beads=id=>p.locator("#"+id+" .bead").evaluateAll(els=>
   els.map(el=>["data-color","cx","cy"].map(k=>el.getAttribute(k))));
  const original=await beads("graph");
  assert.deepEqual(original,[["A","100","28"],["A","162","64"],["B","162","136"],
   ["A","100","172"],["B","38","136"],["C","38","64"]]);
  assert.equal(await read("applied-receipt"),"canonical AABABC · orbit 6 · stabilizer 1 · group 6");
  assert.equal(await p.locator("#rows tr").count(),6);
  await p.locator("#bead-0").selectOption("C");
  assert.equal(await read("draft-receipt"),"canonical ABABCC · orbit 6 · stabilizer 1 · group 6");
  assert.deepEqual(await beads("graph"),original);
  await click("apply");assert.equal(await read("history"),"1");
  assert.equal((await beads("canonical")).map(p=>p[0]).join(""),"ABABCC");
  assert.equal((await beads("graph")).map(p=>p[0]).join(""),"CABABC");
  await click("undo");assert.deepEqual(await beads("graph"),original);
  await p.locator("#mirror").focus();await p.keyboard.press("Space");
  assert.ok(await p.locator("#mirror").isChecked());
  assert.equal(await read("draft-receipt"),"canonical AABABC · orbit 12 · stabilizer 1 · group 12");
  await click("apply");assert.equal(await p.locator("#rows tr").count(),12);
  await click("preset-2");await click("apply");
  assert.equal(await read("applied-receipt"),"canonical ABABAB · orbit 2 · stabilizer 6 · group 12");
  assert.deepEqual(await p.locator("#rows tr").last().locator("td").nth(1).textContent(),"BABABA");
  await click("preset-3");await click("apply");
  assert.equal(await read("applied-receipt"),"canonical ABCABC · orbit 3 · stabilizer 2 · group 6");
  await click("preset-4");await click("apply");
  assert.equal(await read("applied-receipt"),"canonical AAAAAA · orbit 1 · stabilizer 12 · group 12");
  await click("preset-5");await click("apply");
  assert.equal(await p.locator("#rows tr").count(),12);
  await click("reset");assert.equal(await read("history"),"0");assert.deepEqual(await beads("graph"),original);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,
    table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width===320)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
