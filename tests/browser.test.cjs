const assert=require('node:assert/strict'),{chromium}=require('playwright'),{spawn}=require('node:child_process');
const fs=require('node:fs'),catalogue=require('../catalogue-v2.json');const fixture='tests/harness.html';
fs.writeFileSync(fixture,`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}iframe{width:100vw;height:100vh;border:0}</style><script>
window.UC={uid:'test-founder',self:{role:'Founder',profile:{progress:{entries:{}}}}};window.ucFounderAccess=()=>true;window.ucAchievementAccess=()=>true;window.ucLegacyArchiveVisible=()=>true;window.returnToMenu=()=>{};window.updateProfile=()=>{};window.questStore={snapshot:()=>({records:{}}),today:()=> '2026-12-27'};
localStorage.setItem('uc-audio','off');localStorage.setItem('uc-core-v1:physical',JSON.stringify({'push-forward':{value:25,date:'2026-12-01'}}));</script><iframe src="../achievements-v2.html"></iframe>`);
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
(async()=>{let browser;try{
 await new Promise(r=>setTimeout(r,700));browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{})});
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500});
  const guestPage=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500});
  const guestRequests=[],guestErrors=[];guestPage.on('request',req=>{if(req.url().includes('supabase.co'))guestRequests.push(req.url())});guestPage.on('pageerror',e=>guestErrors.push(String(e)));
  await guestPage.goto('http://127.0.0.1:8765/index.html');
  await guestPage.locator('a[href^="achievements-v2.html"]').waitFor({state:'attached'});
  assert.equal(await guestPage.locator('a[href^="achievements-v2.html"]').getAttribute('aria-disabled'),'true');
  assert.deepEqual(guestRequests,[]);assert.deepEqual(guestErrors,[]);await guestPage.close();
  const errors=[];const productionRequests=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',req=>{if(req.url().includes('supabase.co'))productionRequests.push(req.url())});
  await page.goto('http://127.0.0.1:8765/tests/harness.html');const f=page.frameLocator('iframe');
  await f.locator('#tab-physical').click();await f.locator('.node[data-id="p-run1"]').waitFor({state:'attached'});
  assert.equal(await f.locator('.node[data-id]').count(),catalogue.domains.find(d=>d.id==='physical').count);await page.screenshot({path:'test-compact-'+viewport.width+'.png'});
  await f.locator('#expandedView').click();assert.equal(await f.locator('.node.expanded[data-id]').count(),catalogue.domains.find(d=>d.id==='physical').count);
  await f.locator('.node.expanded[data-id="p-run1"]').waitFor({state:'visible'});await page.waitForTimeout(100);
  const expanded=await f.locator('.node.expanded[data-id="p-run1"]').boundingBox();assert.ok(expanded.x>=-1&&expanded.x+expanded.width<=viewport.width+1&&expanded.y>=0&&expanded.y+expanded.height<=viewport.height,'Expanded entry point is in view');await page.screenshot({path:'test-expanded-'+viewport.width+'.png'});
  await f.locator('#treeView').click();await f.locator('#findAchievement').fill('First Steps');
  await f.locator('.listItem').first().click();assert.equal(await f.locator('#milestoneTitle').innerText(),'First Steps');await f.locator('#action').click();assert.match(await f.locator('#status').innerText(),/earned/);
  const old=await page.evaluate(()=>JSON.parse(localStorage.getItem('uc-core-v1:physical'))['push-forward'].value);assert.equal(old,25);
  await f.locator('#close').click();
  for(const d of catalogue.domains){await f.locator('#tab-'+d.id).click();assert.equal(await f.locator('.node[data-id]').count(),d.count+(d.id==='convergence'?1:0),d.id+' all nodes');await f.locator('#expandedView').click();assert.equal(await f.locator('.node.expanded[data-id]').count(),d.count+(d.id==='convergence'?1:0),d.id+' expanded');await f.locator('#treeView').click()}
  await f.locator('#tab-convergence').click();await f.locator('#listView').click();await f.locator('#findAchievement').fill('Game Developer');await f.locator('.listItem').first().click();
  await f.getByRole('button',{name:'Open Technical · Hello World'}).click();assert.equal(await f.locator('#milestoneTitle').innerText(),'Hello World');assert.equal(await f.locator('#tab-technical').getAttribute('aria-selected'),'true');await f.locator('#close').click();
  await f.locator('#tab-convergence').click();await f.locator('#listView').click();await f.locator('#findAchievement').fill('The One Who Remained Human');await f.locator('.listItem').first().click();assert.equal(await f.locator('#milestoneTitle').innerText(),'The One Who Remained Human');assert.equal(await f.locator('#action').isVisible(),false);await f.locator('#close').click();
  await f.locator('#tab-overview').click();assert.equal(await f.locator('.node.constellation').count(),8);assert.deepEqual(errors,[]);assert.deepEqual(productionRequests,[]);await page.screenshot({path:'test-'+viewport.width+'.png'});await page.close();
 }
 console.log('PASS: desktop/mobile Chromium, all domain cards, search, progress, final title and untouched legacy save; no production requests.');
 }finally{await browser?.close();server.kill();fs.rmSync(fixture,{force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
