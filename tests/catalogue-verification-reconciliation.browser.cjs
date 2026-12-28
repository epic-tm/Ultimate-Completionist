'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),{spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const baseline=require('../catalogue-v2.json'),rows=require('../docs/master/CATALOGUE-VERIFICATION-RECONCILIATION.json').records;
const port=process.env.UC_RECONCILE_PORT||'8787',origin='http://127.0.0.1:'+port,base=origin+'/Ultimate-Completionist/';
const server=spawn('python3',['tools/serve-master-review.py','--port',port],{stdio:'ignore'});const out=process.env.UC_RECONCILE_SCREENSHOTS||'/tmp/uc-reconciliation-shots';fs.mkdirSync(out,{recursive:true});
(async()=>{let b;try{await new Promise(r=>setTimeout(r,700));b=process.env.UC_RECONCILE_BROWSER==='webkit'?await webkit.launch({headless:true}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let passed=0;
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await b.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,deviceScaleFactor:1});
  const errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))external.push(r.url())});
  const f=page.frameLocator('#achievement-atlas');
  for(const row of rows){
   const n=baseline.achievements.find(n=>n.id===row.id);
   await page.goto(base+'master/atlas.html?achievement='+encodeURIComponent(row.domain+'/'+row.id),{waitUntil:'domcontentloaded'});
   await f.locator('#milestoneTitle').filter({hasText:n.title}).waitFor();await f.locator('#detail[open]').waitFor();
   assert.equal(await f.locator('#milestoneTitle').innerText(),n.title);assert.equal(await f.locator('#verification').textContent(),row.reconciledVerification);assert.match(await f.locator('#difficulty').innerText(),new RegExp(n.tier==='L'?'Legendary':'Tier '+n.tier+'(?: |$)'));
   assert.match(await f.locator('#reviewSources').innerText(),/Preserves|Clarifies/);
   if(['m-digits','m-calendar','p-reflex','c-art','k-public50'].includes(n.id)){await f.locator('#verification').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,row.id+'-'+viewport.width+'.png')})}
   if(['m-digits','m-calendar','p-reflex','c-art','t-program','r-firstaid'].includes(n.id)){
    await f.locator('#benchmarkBtn:visible').waitFor();assert.match(await f.locator('#benchmarkBtn').getAttribute('href'),/protocol=/);
    if(['m-digits','p-reflex','c-art'].includes(n.id)){
     await f.locator('#benchmarkBtn').click();await page.locator('#protocolTitle').filter({hasText:n.title}).waitFor();
     assert.equal(await page.locator('#protocolTitle').innerText(),n.title);
     const summary=await page.locator('#workspaceBody').innerText();
     if(n.id==='m-digits')assert.match(summary,/300 seconds encoding, at most 300 seconds recall/);
     if(n.id==='p-reflex')assert.match(summary,/at least 30 valid simple visual reaction trials/);
     if(n.id==='c-art')assert.match(summary,/5\/8 and no zero/);
    }
   }
   passed++;
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await page.close();
 }
 assert.equal(passed,36);console.log('PASS: '+(process.env.UC_RECONCILE_BROWSER||'chromium')+' 18 affected details at desktop and mobile; six valid benchmark links and three actual benchmark navigation parity checks per viewport; no page errors or external requests.');
 }finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exit(1)});
