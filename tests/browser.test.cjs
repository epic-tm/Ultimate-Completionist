const assert=require('node:assert/strict'),{chromium}=require('playwright'),{spawn}=require('node:child_process');
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
(async()=>{let browser;try{
 await new Promise(r=>setTimeout(r,700));browser=await chromium.launch({headless:true});
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/tests/harness.html');const f=page.frameLocator('iframe');
  await f.locator('#tab-physical').click();await f.locator('.node[data-id="p-run1"]').waitFor({state:'attached'});
  assert.equal(await f.locator('.node[data-id]').count(),55);
  await f.locator('#expandedView').click();assert.equal(await f.locator('.node.expanded[data-id]').count(),55);
  await f.locator('#treeView').click();await f.locator('#findAchievement').fill('First Steps');
  await f.locator('.listItem').first().click();assert.equal(await f.locator('#milestoneTitle').innerText(),'First Steps');
  await f.locator('#action').click();assert.match(await f.locator('#status').innerText(),/earned/);
  const old=await page.evaluate(()=>JSON.parse(localStorage.getItem('uc-core-v1:physical'))['push-forward'].value);assert.equal(old,25);
  await f.locator('#close').click();await f.locator('#tab-convergence').click();
  assert.equal(await f.locator('.node[data-id]').count(),9);
  await f.locator('#listView').click();await f.locator('.listItem').last().click();assert.equal(await f.locator('#milestoneTitle').innerText(),'The One Who Remained Human');
  assert.equal(await f.locator('#action').isVisible(),false);await f.locator('#close').click();
  await f.locator('#tab-overview').click();assert.equal(await f.locator('.node.constellation').count(),8);
  assert.deepEqual(errors,[]);await page.screenshot({path:'test-'+viewport.width+'.png'});await page.close();
 }
 console.log('PASS: desktop and mobile Chromium catalogue navigation, progress, final title and legacy preservation');
 }finally{await browser?.close();server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
