'use strict';
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),{spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const repo=path.resolve(__dirname,'../../..'),port=process.env.UC_ASSESS_PORT||'8792',origin='http://127.0.0.1:'+port,base=origin+'/master/assessments/index.html';
const engineUrl=require('node:url').pathToFileURL(path.resolve(__dirname,'../engine.js')).href;
const out=process.env.UC_ASSESS_SCREENSHOTS||'/tmp/uc-assessment-screenshots';fs.mkdirSync(out,{recursive:true});
const server=spawn('python3',['-m','http.server',port,'--bind','127.0.0.1'],{cwd:repo,stdio:'ignore'});
const shot=async(page,name)=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:path.join(out,name+'.png')})};
const waitEnabled=async page=>{await page.locator('#startPractice button[type=submit]:enabled').waitFor({state:'visible'})};
const open=async(page,id,seed)=>{await page.goto(base+'?protocol='+encodeURIComponent(id)+'&seed='+encodeURIComponent(seed));await page.locator('#protocolTitle').filter({hasNotText:'Assessment Workbench'}).waitFor({state:'visible'})};
const begin=async page=>{await waitEnabled(page);await page.getByRole('button',{name:'Start practice'}).click()};
async function axeCheck(page,name){const axePath=process.env.UC_AXE_PATH;if(!axePath)return;await page.evaluate(fs.readFileSync(axePath,'utf8'));const r=await page.evaluate(async()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));console.log('AXE',name,JSON.stringify(r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))));assert.equal(r.violations.length,0,name+' WCAG axe violations')}
(async()=>{let b;try{
 const engine=await import(engineUrl);
 const {WORLD}=await import(require('node:url').pathToFileURL(path.join(repo,'master/games/world-data.js')).href);
 const {ELEMENTS}=await import(require('node:url').pathToFileURL(path.join(repo,'master/games/extra-data.js')).href);
 await new Promise(r=>setTimeout(r,500));
 b=process.env.UC_ASSESS_BROWSER==='webkit'?await webkit.launch({headless:true}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const w=viewport.width,page=await b.newPage({viewport,isMobile:w<500,hasTouch:w<500,deviceScaleFactor:1});
  const errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith('data:'))external.push(r.url())});
  page.on('dialog',d=>d.accept());
  await open(page,'m-arithmetic','browser arithmetic');
  assert.match(await page.locator('.criterion').innerText(),/20\/20/);assert.match(await page.locator('meta[http-equiv=Content-Security-Policy]').getAttribute('content'),/script-src 'self'/);
  await shot(page,'assessment-intro-'+w);await axeCheck(page,'intro-'+w);
  await begin(page);assert.match(await page.locator('.practice-head strong').innerText(),/Question 1 \/ 20/);
  await shot(page,'assessment-arithmetic-'+w);await axeCheck(page,'arithmetic-'+w);
  const a=engine.createChallenge('m-arithmetic','browser arithmetic');
  for(const q of a.questions){assert.equal(await page.locator('.question-prompt').innerText(),q.prompt);await page.locator('#answerValue').fill(String(q.answer));await page.getByRole('button',{name:'Submit answer'}).click()}
  assert.match(await page.locator('.result-top').innerText(),/Practice target met/);assert.match(await page.locator('.result-metrics').innerText(),/20 \/ 20/);assert.match(await page.locator('.result-top').innerText(),/no award/);await shot(page,'assessment-arithmetic-result-'+w);
  await open(page,'m-digits60','browser digits');await begin(page);assert.equal(await page.locator('.sequence-token').count(),60);
  await shot(page,'assessment-memory-'+w);const d=engine.createChallenge('m-digits60','browser digits');
  await page.getByRole('button',{name:'Hide sequence · begin recall'}).click();assert.equal(await page.locator('.sequence-token').count(),0);
  await page.locator('#recallValue').fill(d.sequence.join(''));await page.getByRole('button',{name:'Finish recall'}).click();assert.match(await page.locator('.result-metrics').innerText(),/60 \/ 60/);
  await open(page,'i-flags50','browser flags');await begin(page);assert.equal(await page.locator('.flag-wrap img').count(),1);await page.locator('.flag-wrap img').evaluate(img=>img.decode());await shot(page,'assessment-flags-'+w);await axeCheck(page,'flags-'+w);
  const flags=engine.createChallenge('i-flags50','browser flags',{world:WORLD});for(const q of flags.questions.slice(0,w>1000?50:3)){await page.locator('#answerValue').fill(q.answer);await page.getByRole('button',{name:'Submit answer'}).click()}
  if(w>1000){assert.match(await page.locator('.result-metrics').innerText(),/50 \/ 50/);assert.match(await page.locator('.result-top').innerText(),/artwork/)}
  if(w>1000){await open(page,'i-flags','browser all flags');await begin(page);const all=engine.createChallenge('i-flags','browser all flags',{world:WORLD});for(const q of all.questions){await page.locator('#answerValue').fill(q.answer);await page.getByRole('button',{name:'Submit answer'}).click()}assert.match(await page.locator('.result-metrics').innerText(),/195 \/ 195/);assert.match(await page.locator('.scope').last().innerText(),/flag-key-/);await shot(page,'assessment-full-flags-result-'+w)}

  await open(page,'i-periodic','browser elements');await begin(page);const elements=engine.createChallenge('i-periodic','browser elements',{elements:ELEMENTS});for(const q of elements.questions.slice(0,w>1000?118:2)){await page.locator('#elementName').fill(q.answer.split(' / ')[0]);await page.locator('#elementSymbol').fill(q.symbol);await page.getByRole('button',{name:'Submit answer'}).click()}
  if(w>1000){const failures=await page.locator('.review-row.incorrect').evaluateAll(rows=>rows.map(r=>r.textContent));if(failures.length)console.log('Periodic misses',failures);assert.match(await page.locator('.result-metrics').innerText(),/118 \/ 118/)}
  await open(page,'i-probability','browser probability');await begin(page);
  const probability=engine.createChallenge('i-probability','browser probability');await shot(page,'assessment-probability-'+w);
  for(const q of probability.questions){await page.locator('#answerValue').fill(q.type==='integer'?String(q.answer):q.answer.toFixed(q.precision));await page.getByRole('button',{name:'Submit answer'}).click()}
  assert.match(await page.locator('.result-metrics').innerText(),/10 \/ 10/);assert.match(await page.locator('.result-top').innerText(),/cannot establish independent reasoning/);
  await open(page,'i-optics','browser optics');await begin(page);
  const optics=engine.createChallenge('i-optics','browser optics');for(const q of optics.questions){
   if(q.diagram){await page.locator('svg.diagram').waitFor();await shot(page,'assessment-optics-diagram-'+w)}
   await page.locator('#answerValue').fill(q.type==='number'?q.answer.toFixed(q.precision):q.type==='text'?q.answer:'Review on paper');
   await page.getByRole('button',{name:'Submit answer'}).click()
  }
  assert.match(await page.locator('.result-metrics').innerText(),/8 \/ 8/);assert.match(await page.locator('.result-metrics').innerText(),/Pending review\s*2/);assert.match(await page.locator('.result-top').innerText(),/Manual diagram/);await shot(page,'assessment-optics-result-'+w);
  await open(page,'i-titration','browser titration');await begin(page);const titration=engine.createChallenge('i-titration','browser titration');for(const q of titration.questions){await page.locator('#answerValue').fill(q.answer.toFixed(q.precision));await page.getByRole('button',{name:'Submit answer'}).click()}
  assert.match(await page.locator('.result-top').innerText(),/cannot demonstrate supervised laboratory competence/);
  // Controlled browser clock verifies deadlines/presentation without manual wait.
  if(process.env.UC_ASSESS_BROWSER!=='webkit'){
   await page.clock.install();
   await open(page,'p-type','browser typing');await begin(page);const typed=engine.createChallenge('p-type','browser typing').text.slice(0,40);
   await page.locator('#typingValue').pressSequentially(typed);assert.equal(await page.locator('#typingValue').inputValue(),typed);await shot(page,'assessment-typing-'+w);await axeCheck(page,'typing-'+w);
   await page.clock.runFor(61000);assert.match(await page.locator('.result-top').innerText(),/Full 60-second run/);assert.match(await page.locator('.result-metrics').innerText(),/6.4|8/);await shot(page,'assessment-typing-result-'+w);
   await open(page,'m-signedsum','browser sums');await begin(page);
   const sums=engine.createChallenge('m-signedsum','browser sums');await shot(page,'assessment-paced-sum-'+w);
   for(let i=0;i<10;i++){await page.clock.runFor(24000);await page.locator('#sumAnswer').waitFor();await page.locator('#sumAnswer').fill(String(sums.groups[i].answer));await page.getByRole('button',{name:'Submit total'}).click()}
   assert.match(await page.locator('.result-metrics').innerText(),/10 \/ 10/);
   await open(page,'m-pattern','browser patterns');await begin(page);await shot(page,'assessment-pattern-'+w);
   await page.clock.runFor(120000);await page.getByRole('button',{name:'Submit pattern'}).waitFor();
   const patterns=engine.createChallenge('m-pattern','browser patterns');for(const pattern of patterns.patterns){
    for(let i=0;i<25;i++)if(pattern[i])await page.locator('.pattern-cell.recall').nth(i).click();
    await page.getByRole('button',{name:'Submit pattern'}).click()
   }
   assert.match(await page.locator('.result-metrics').innerText(),/12 \/ 12/);
  }
  await open(page,'p-reflex','observer');assert.equal(await page.getByRole('button',{name:'Start practice'}).count(),0);assert.match(await page.locator('#availability').innerText(),/Observer protocol only/);await shot(page,'assessment-observer-'+w);
  await open(page,'m-arithmetic','interruption');await begin(page);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
  assert.match(await page.locator('.invalid').innerText(),/Attempt interrupted/);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.equal(await page.evaluate(()=>localStorage.length),0);assert.equal(await page.evaluate(()=>sessionStorage.length),0);
  // No accidental horizontal page overflow on touch or desktop.
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.close()
 }
 console.log('PASS: '+(process.env.UC_ASSESS_BROWSER==='webkit'?'WebKit':'Chromium')+' desktop/mobile, mental products, memory, full flag and element free recall desktop, probability, optics manual review, paper titration, observer-only and interrupted attempts; no external requests or storage. '+(process.env.UC_ASSESS_BROWSER==='webkit'?'Controlled-clock modes omitted in WebKit.':'Controlled-clock typing, paced sums and 12-pattern recall passed.'));
 }finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
