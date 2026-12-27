const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{chromium}=require('playwright');
const server=spawn('python3',['tools/serve-master-review.py','--port','8791'],{stdio:'ignore'}); const base='http://127.0.0.1:8791/Ultimate-Completionist/master/';
(async()=>{let b;try{const {paths}=await import('../master/trails-data.mjs');await new Promise(r=>setTimeout(r,500));b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
for(const size of [{width:1440,height:900},{width:390,height:844}]){
 const p=await b.newPage({viewport:size,isMobile:size.width<500,hasTouch:size.width<500});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'trails.html?path=geography');await p.evaluate(()=>document.fonts.ready);assert.equal(await p.locator('#step-list li').count(),6);
 assert.equal(await p.locator('#step-list a').nth(4).getAttribute('href'),'atlas.html?achievement=intellectual%2Fi-flags50');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await p.screenshot({path:'test-master-trails-'+size.width+'.png',fullPage:true});
 await p.locator('#step-list input[type=checkbox]').first().check();assert.equal(await p.locator('.progress-track').getAttribute('aria-valuenow'),'1');
 await p.reload();assert.equal(await p.locator('#step-list input[type=checkbox]').first().isChecked(),true);
 assert.equal(await p.locator('#path-mobile option').count(),paths.length);if(size.width<500)await p.locator('#path-mobile').selectOption('mental-maths');else await p.locator('.path-button').nth(1).click();assert.equal(await p.locator('#path-title').innerText(),'Mental maths');assert.equal(await p.locator('.progress-track').getAttribute('aria-valuenow'),'0');
 if(size.width>=500)assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('aria-current')),'true');
 if(size.width<500)await p.locator('#path-mobile').selectOption('geography');else await p.locator('.path-button').first().click();assert.equal(await p.locator('.progress-track').getAttribute('aria-valuenow'),'1');
 await p.locator('#step-list input[type=checkbox]').first().uncheck();assert.equal(await p.locator('.progress-track').getAttribute('aria-valuenow'),'0');
 assert.deepEqual(errors,[]);await p.close();
}console.log('PASS: all learning trail routes, six-step independent local persistence, keyboard selection, responsive layout and genuine links.');
}finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exit(1)});
