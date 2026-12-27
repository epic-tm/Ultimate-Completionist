const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),{spawn}=require('node:child_process');
const s=spawn('python3',['tools/serve-master-review.py','--port','8791'],{stdio:'ignore'}); const base='http://127.0.0.1:8791/Ultimate-Completionist/master/';
const axe=process.env.UC_AXE_JS?fs.readFileSync(process.env.UC_AXE_JS,'utf8'):null;
(async()=>{let b;try{const {articles}=await import('../master/knowledge/content.js');const focus=articles.find(a=>a.id==='knowledge.physics.forces');const ins=focus.prerequisites.filter(id=>articles.some(a=>a.id===id)),outs=articles.filter(a=>a.prerequisites.includes(focus.id));
 await new Promise(r=>setTimeout(r,500));b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
 for(const size of [{width:1440,height:900},{width:390,height:844}]){
  const p=await b.newPage({viewport:size,isMobile:size.width<500,hasTouch:size.width<500}),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));await p.goto(base+'knowledge/graph.html?entry='+focus.id);await p.locator('#focus-node .graph-node').waitFor();
  assert.equal(await p.locator('#graph-title').innerText(),focus.title);assert.equal(await p.locator('#pre-nodes .graph-node').count(),ins.length);assert.equal(await p.locator('#next-nodes .graph-node').count(),outs.length);
  if(ins.length+outs.length)await p.locator('#map-lines path').first().waitFor({state:'attached'});assert.equal(await p.locator('#map-lines path').count(),ins.length+outs.length);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await p.screenshot({path:'test-topic-graph-'+size.width+'.png',fullPage:true});
  if(axe){await p.evaluate(axe);const res=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});assert.deepEqual(res,[])}
  if(ins.length){await p.locator('#pre-nodes .graph-node').first().click();assert.equal(new URL(p.url()).searchParams.get('entry'),ins[0]);assert.equal(await p.evaluate(()=>document.activeElement.id),'open-article');await p.locator('#previous-topic').click();assert.equal(await p.locator('#graph-title').innerText(),focus.title)}
  await p.locator('#query').fill('zzzzzdoesnotexist');assert.equal(await p.locator('#topic-results button').count(),0);
  await p.locator('#query').fill('');await p.locator('#subject').selectOption('physics');assert.equal(await p.locator('#topic-results button').count(),articles.filter(a=>a.subject==='physics').length);if(size.width<500){await p.locator('#mobile-topic').selectOption('knowledge.physics.energy');assert.match(await p.locator('#graph-title').innerText(),/energy/i);await p.locator('#previous-topic').click();assert.equal(await p.locator('#graph-title').innerText(),focus.title)}
  await p.locator('#open-article').click();await p.locator('.cover-head h2').waitFor();assert.equal(await p.locator('.cover-head h2').innerText(),focus.title);
  await p.getByRole('link',{name:'Explore prerequisite map'}).click();await p.locator('#focus-node .graph-node').waitFor();assert.equal(await p.locator('#graph-title').innerText(),focus.title);assert.deepEqual(errors,[]);
  console.log('PASS topic graph',size.width,'real directed prerequisites,',ins.length+outs.length,'connectors, search, related article routes, keyboard, accessibility and overflow.');await p.close();
 }
}finally{await b?.close();s.kill()}})().catch(e=>{console.error(e);process.exit(1)});
