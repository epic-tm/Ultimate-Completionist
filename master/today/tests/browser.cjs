const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium,webkit}=require('playwright'),{spawn}=require('node:child_process');
const wait=ms=>new Promise(r=>setTimeout(r,ms)),engine=process.env.UC_TODAY_BROWSER==='webkit'?'webkit':'chromium',out=process.env.UC_TODAY_SCREENSHOTS||'/tmp/uc-today-screens';
const port=8698,base='http://127.0.0.1:'+port+'/Ultimate-Completionist/master/',url=base+'today/index.html';
const server=spawn('python3',['tools/serve-master-review.py','--port',String(port)],{stdio:'ignore'});
(async()=>{let browser;try{
 const {buildFixture,keyFor,keys,unrelated}=await import('./fixture.mjs');
 const f=buildFixture(new Date());
 const {getEntry}=await import('../../knowledge/content.js');const running=getEntry('skill.running');
 const knowledge=JSON.parse(f.values[keyFor('knowledge')]);knowledge.milestones[running.id]=[0,2];knowledge.last=running.id;f.values[keyFor('knowledge')]=JSON.stringify(knowledge);
 // Extra actual path recipe for Show all control; this is only synthetic browser fixture data.
 const trails=JSON.parse(f.values[keyFor('paths')]);trails.running=[0];f.values[keyFor('paths')]=JSON.stringify(trails);
 const axeSource=process.env.AXE_SOURCE?await fs.readFile(process.env.AXE_SOURCE,'utf8'):null;
 if(process.env.UC_TODAY_AUDIT_BYPASS_CSP==='1'&&!axeSource)throw Error('CSP bypass only for isolated accessibility/visual test');
 await fs.mkdir(out,{recursive:true});await wait(400);
 browser=engine==='webkit'?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
 const shot=async(p,name,suffix)=>{if(process.env.UC_TODAY_NO_SCREENSHOTS==='1')return;await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(out,engine+'-'+name+'-'+suffix+'.png')})};
 const audit=async(p,name,suffix)=>{if(!axeSource)return;await p.evaluate(axeSource);const r=await p.evaluate(async()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));console.log('AXE',engine,name,suffix,JSON.stringify(r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))));assert.equal(r.violations.length,0)};
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const suffix=viewport.width<500?'mobile':'desktop',page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,reducedMotion:'reduce',bypassCSP:process.env.UC_TODAY_AUDIT_BYPASS_CSP==='1'});
  const errors=[],network=[],consoleErrors=[],failedResponses=[];let queuePhase=true;
  page.on('pageerror',e=>{if(queuePhase)errors.push(String(e))});page.on('console',m=>{if(queuePhase&&m.type()==='error')consoleErrors.push({text:m.text(),location:m.location()})});
  page.on('response',r=>{if(queuePhase&&r.status()>=400)failedResponses.push({status:r.status(),url:r.url()})});
  page.on('request',r=>{if(queuePhase&&!r.url().startsWith(base)&&!r.url().startsWith('data:'))network.push(r.url())});
  await page.addInitScript(seed=>{
   if(!location.pathname.endsWith('/today/index.html'))return;
   const get=Storage.prototype.getItem,set=Storage.prototype.setItem,remove=Storage.prototype.removeItem,clear=Storage.prototype.clear;
   for(const [k,v] of Object.entries(seed))set.call(localStorage,k,v);
   window.__calls=[];window.__raw=k=>get.call(localStorage,k);window.__directSet=(k,v)=>set.call(localStorage,k,v);window.__directRemove=k=>remove.call(localStorage,k);
   Storage.prototype.getItem=function(k){if(this===localStorage)window.__calls.push(['get',k]);return get.call(this,k)};
   Storage.prototype.setItem=function(k,v){if(this===localStorage)window.__calls.push(['set',k]);return set.call(this,k,v)};
   Storage.prototype.removeItem=function(k){if(this===localStorage)window.__calls.push(['remove',k]);return remove.call(this,k)};
   Storage.prototype.clear=function(){if(this===localStorage)window.__calls.push(['clear','*']);return clear.call(this)};
  },f.values);
  await page.goto(url);await page.locator('#queue').waitFor({state:'visible'});
  assert.equal(await page.locator('#due-list .task').count(),2);assert.match(await page.locator('[data-id=recall-due]').innerText(),/1 card due now/);
  assert.match(await page.locator('[data-id="academic:'+f.ids[0]+'"]').innerText(),/select Retain/);
  assert.match(await page.locator('#upcoming-list').innerText(),/not ready yet/);
  assert.equal(await page.locator('#next-list .task').count(),4);await shot(page,'queue',suffix);await audit(page,'queue',suffix);
  await page.locator('#next-more').click();assert.equal(await page.locator('#next-list .task').count(),6);assert.match(await page.locator('[data-id=recall-new]').innerText(),/1 new card available/);
  await page.locator('#next-more').click();assert.equal(await page.locator('#next-list .task').count(),4);
  assert.deepEqual(new Set((await page.evaluate(()=>window.__calls)).map(c=>c[1])),new Set(keys));
  assert.ok(await page.locator('body').evaluate(e=>e.scrollWidth<=document.documentElement.clientWidth+1));
  assert.ok(await page.locator('.task-action').first().evaluate(e=>e.offsetHeight>=44));
  const recallHref=await page.locator('[data-id=recall-due] a').getAttribute('href'),academicHref=await page.locator('[data-id="academic:'+f.ids[0]+'"] a').getAttribute('href'),pathHref=await page.locator('[data-id="path:'+f.path.id+'"] a').getAttribute('href');
  const guideRow=page.locator('[data-id="guide:skill.running"]'),guideHref=await guideRow.locator('a').getAttribute('href');assert.ok((await guideRow.innerText()).includes(running.milestones[1]));assert.equal(guideHref,'../knowledge/index.html?mode=handbook&entry=skill.running#step-1');await guideRow.scrollIntoViewIfNeeded();await shot(page,'queue-handbook',suffix);
  assert.equal(recallHref,'../recall/index.html');assert.equal(academicHref,'../academics/index.html?topic='+encodeURIComponent(f.ids[0]));assert.equal(pathHref,'../trails.html?path='+f.path.id);
  // Simulate broken Recall data by fixture-only direct storage method, confirm read-only handling and other tasks survive.
  await page.evaluate(k=>window.__directSet(k,'bad JSON'),keyFor('recall'));await page.locator('#refresh').click();await page.getByText('Some records could not be read: Recall.',{exact:false}).waitFor();assert.equal(await page.locator('[data-id=recall-due]').count(),0);
  assert.equal(await page.locator('#due-list .task').count(),1);await page.locator('.data-box summary').click();await shot(page,'warning',suffix);await audit(page,'warning',suffix);
  assert.match(await page.locator('#source-states').innerText(),/Needs review/);assert.equal(await page.evaluate(k=>window.__raw(k),keyFor('recall')),'bad JSON');
  await page.evaluate(keys=>keys.forEach(k=>window.__directRemove(k)),keys);
  await page.locator('#refresh').click();assert.equal(await page.locator('#due-list .task').count(),0);assert.equal(await page.locator('[data-id=recall-start]').count(),1);await page.locator('.data-box summary').click();await shot(page,'empty',suffix);await audit(page,'empty',suffix);
  const calls=await page.evaluate(()=>window.__calls);assert.ok(calls.every(([op,k])=>op==='get'&&keys.includes(k)),JSON.stringify(calls));assert.equal(calls.length,12);
  for(const k of unrelated)assert.equal(await page.evaluate(k=>window.__raw(k),k),f.values[k]);
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);assert.deepEqual(failedResponses,[]);assert.deepEqual(consoleErrors,[]);
  // Normal user-followed destination opens only after explicit navigation. Use actual path route.
  queuePhase=false;await page.evaluate(values=>Object.entries(values).forEach(([k,v])=>window.__directSet(k,v)),f.values);await page.goto(new URL(pathHref,url).href);await page.locator('#path-title').waitFor({state:'visible'});assert.equal(await page.locator('#path-title').innerText(),f.path.name);assert.match(page.url(),/trails\.html\?path=/);
  await page.goto(new URL(guideHref,url).href);await page.locator('#step-1').waitFor({state:'visible'});assert.equal(await page.locator('#step-0').isChecked(),true);assert.equal(await page.locator('#step-1').isChecked(),false);assert.equal(await page.locator('#step-2').isChecked(),true);await page.waitForFunction(()=>document.activeElement?.id==='step-1');assert.equal(await page.evaluate(()=>location.hash),'#step-1');await shot(page,'resume-handbook',suffix);
  await page.goto(new URL(academicHref,url).href);await page.locator('[data-stage=retention]').first().waitFor({state:'visible'});await page.locator('[data-stage=retention]').first().click();await page.getByText('Delayed recall challenge',{exact:true}).first().waitFor();assert.match(page.url(),/academics\/index\.html\?topic=/);
  await page.goto(new URL(recallHref,url).href);await page.getByText('Deck inventory',{exact:true}).waitFor({timeout:15000});
  await page.close();
 }
 console.log('PASS',engine,'desktop/mobile: real due and new-card allowance, delayed academic eligibility, active path and Handbook next checkpoint, genuine destinations, empty and corrupt state, refresh and expansion, no nonallowlisted reads/writes or external requests.');
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
