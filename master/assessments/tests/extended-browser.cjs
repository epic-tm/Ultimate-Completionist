'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),{spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const repo=path.resolve(__dirname,'../../..'),port=process.env.UC_ASSESS_PORT||'8797',origin='http://127.0.0.1:'+port,base=origin+'/master/assessments/index.html';
const engineUrl=require('node:url').pathToFileURL(path.resolve(__dirname,'../engine.js')).href;
const out=process.env.UC_ASSESS_SCREENSHOTS||'/tmp/uc-assessment-expanded';fs.mkdirSync(out,{recursive:true});
const server=spawn('python3',['-m','http.server',port,'--bind','127.0.0.1'],{cwd:repo,stdio:'ignore'});
const shot=async(page,name)=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:path.join(out,name+'.png')})};
async function axeCheck(page,name){const axePath=process.env.UC_AXE_PATH;if(!axePath)return;await page.evaluate(fs.readFileSync(axePath,'utf8'));const r=await page.evaluate(async()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));console.log('AXE',name,JSON.stringify(r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))));assert.equal(r.violations.length,0,name)}
(async()=>{let b;try{
 const engine=await import(engineUrl);await new Promise(r=>setTimeout(r,700));
 b=process.env.UC_ASSESS_BROWSER==='webkit'?await webkit.launch({headless:true}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const w=viewport.width,page=await b.newPage({viewport,isMobile:w<500,hasTouch:w<500,deviceScaleFactor:1});
  const errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith('data:'))external.push(r.url())});
  const open=async(id,seed='test seed')=>{await page.goto(base+'?protocol='+encodeURIComponent(id)+'&seed='+encodeURIComponent(seed));await page.locator('#protocolTitle').filter({hasNotText:'Assessment Workbench'}).waitFor();assert.equal(await page.locator('#mobileProtocol option').count(),67);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'intro overflow '+id)};
  const begin=async()=>{await page.locator('#startPractice button[type=submit]:enabled').waitFor({state:'visible'});await page.getByRole('button',{name:'Start practice'}).click()};
  for(const id of ['t-program','t-data','t-database','t-test','t-spreadsheet','r-budget','r-admin','k-morse']){
   const seed='test '+id;await open(id,seed);if(w>1000&&id==='t-program'){await page.locator('#protocolFilter').fill('spreadsheet');assert.match(await page.locator('#protocolMatchCount').innerText(),/1 matching/);assert.equal(await page.locator('.nav-item').count(),2);await page.locator('#protocolFilter').fill('')}assert.match(await page.locator('.intro-lead').innerText(),/No verification/);
   if(['t-spreadsheet','r-budget','k-morse'].includes(id)){await shot(page,id+'-intro-'+w);await axeCheck(page,id+'-intro-'+w)}
   await begin();const c=engine.createChallenge(id,seed);
   if(id!=='k-morse'){assert.equal(await page.locator('details.case-context').count(),1);await page.locator('details.case-context summary').click();assert.equal(await page.locator('details.case-context').getAttribute('open'),null);await page.locator('details.case-context summary').click();}
   if(id==='k-morse'){await page.getByRole('button',{name:'Append dot'}).click();await page.getByRole('button',{name:'Append dash'}).click();assert.equal(await page.locator('#answerValue').inputValue(),'.-');await page.getByRole('button',{name:'Delete last mark'}).click();assert.equal(await page.locator('#answerValue').inputValue(),'.');await page.getByRole('button',{name:'Delete last mark'}).click();assert.equal(await page.locator('#answerValue').inputValue(),'')}
   if(['t-spreadsheet','r-budget','k-morse'].includes(id)){await shot(page,id+'-case-'+w);await axeCheck(page,id+'-case-'+w)}
   for(let i=0;i<c.questions.length;i++){
    const q=c.questions[i];assert.equal(await page.locator('.question-prompt').innerText(),q.prompt);
    // Browser automation fixture only, NOT a person's achievement.
    await page.locator('#answerValue').fill(q.type==='manual'?'Original independent reviewer notes required.':String(q.answer));await page.getByRole('button',{name:'Submit answer'}).click();
    if(q.type==='manual')assert(!await page.locator('#answerForm').count());
   }
   assert.match(await page.locator('.result-top').innerText(),/not independently verified/);assert.match(await page.locator('.result-top').innerText(),/no award/);assert.match(await page.locator('.scope').last().innerText(),/2026-12-28.2/);
   if(id==='k-morse'){assert.match(await page.locator('.result-metrics').innerText(),/72 \/ 72/);assert.match(await page.locator('.result-top').innerText(),/second independent pass/i);assert.match(await page.locator('.scope').last().innerText(),/morse-itu/)}
   else {assert.match(await page.locator('.result-top').innerText(),/Paper practice complete/);assert.match(await page.locator('.result-metrics').innerText(),/Pending review\s*1/)}
   if(['t-spreadsheet','r-budget','k-morse'].includes(id))await shot(page,id+'-result-'+w);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'result overflow '+id);
   if(id==='r-budget'){await page.locator('details.conditions > summary').click();await page.locator('.review-row summary').first().click();assert.match(await page.locator('.review-row').first().innerText(),/Expected:/)}
  }
  for(const id of ['t-accessible','r-firstaid','r-knots','r-waterstop','k-mediation','c-art','c-arrange','x-fieldguide','x-oralarchive','x-accessibility']){
   await open(id);assert.match(await page.locator('#availability').innerText(),/Observer protocol only/);assert.equal(await page.getByRole('button',{name:'Start practice'}).count(),0);
   await page.locator('.conditions summary').click();assert.match(await page.locator('.conditions').innerText(),/Evidence:/);assert.match(await page.locator('.conditions').innerText(),/2026-12-28.2/);assert(await page.locator('.reference-list a').count()>0);assert(await page.locator('.link-strip a[href^="../atlas.html?achievement="]').count());
   if(['r-firstaid','c-art','x-oralarchive'].includes(id)){await shot(page,id+'-observer-'+w);await axeCheck(page,id+'-observer-'+w)}
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.equal(await page.evaluate(()=>localStorage.length),0);assert.equal(await page.evaluate(()=>sessionStorage.length),0);assert.match(await page.locator('meta[http-equiv=Content-Security-Policy]').getAttribute('content'),/script-src 'self'/);
  await page.close();
 }
 console.log('PASS: '+(process.env.UC_ASSESS_BROWSER||'chromium')+' both viewports, all 8 public practices finished (automated fixtures only), 10 critical observer pages, strict CSP, no external traffic/storage or overflow.');
 }finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
