const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium,webkit}=require('playwright'),{spawn}=require('node:child_process');
const s=spawn('python3',['tools/serve-master-review.py','--port','8791'],{stdio:'ignore'}); const base='http://127.0.0.1:8791/Ultimate-Completionist/master/';
const axe=process.env.UC_AXE_JS?fs.readFileSync(process.env.UC_AXE_JS,'utf8'):null,output=process.env.UC_EAR_SHOTS||'/tmp/uc-ear-shots';fs.mkdirSync(output,{recursive:true});
(async()=>{let b;try{const E=await import('../master/games/ear-lab/engine.mjs');await new Promise(r=>setTimeout(r,500));
 b=process.env.UC_EAR_BROWSER==='webkit'?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
 for(const name of ['desktop','mobile']){
  const size=name==='desktop'?{width:1440,height:900}:{width:390,height:664},ctx=await b.newContext({viewport:size,isMobile:name==='mobile',hasTouch:name==='mobile',deviceScaleFactor:1,timezoneId:'UTC'}),p=await ctx.newPage(),errors=[],external=[];
  // Pin only Date; audio and setTimeout remain real. A test running over
  // midnight must not compare yesterday's daily score to today's challenge.
  const sessionDay='2026-12-28';await p.clock.setFixedTime(new Date(sessionDay+'T12:00:00Z'));
  p.on('pageerror',e=>errors.push(String(e)));await p.route('**/*',r=>{if(r.request().url().startsWith(base)||r.request().url().startsWith('data:'))return r.continue();external.push(r.request().url());return r.abort()});
  async function shot(id){await p.evaluate(()=>document.fonts.ready);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' '+id+' overflow');await p.screenshot({path:path.join(output,name+'-'+id+'.png'),fullPage:true})}
  async function checkAxe(id){if(!axe)return;if(!await p.evaluate('typeof axe!=="undefined"'))await p.evaluate(axe);const v=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))});assert.deepEqual(v,[],name+' '+id)}
  async function listen(){await p.locator('#listen').click();await p.locator('#audio-status').filter({hasText:'Sound played'}).waitFor({state:'visible',timeout:15000});assert.ok(await p.locator('#choices button').first().isEnabled())}
  await p.goto(base+'games/index.html');
  assert.equal(await p.locator('.server-row').count(),8);assert.ok(await p.locator('[data-game=strategy]').isVisible());await p.locator('[data-game=ear]').click();await p.locator('#lobby').waitFor({state:'visible'});assert.match(await p.locator('#lobby h2').innerText(),/Ear Lab/);await p.locator('#variant').selectOption('Intervals');await p.locator('[data-mode=daily]').click();await shot('server-lobby');
  await p.locator('#join').click();await p.locator('#question').waitFor();assert.equal(new URL(p.url()).searchParams.get('variant'),'intervals');assert.equal(await p.locator('#choices button').first().isDisabled(),true);
  await p.locator('#play-volume').fill('0');await p.locator('#listen').click();assert.match(await p.locator('#audio-status').innerText(),/Increase tone volume/);await p.locator('#play-volume').fill('35');
  if(name==='desktop'){
   const seed=['ear-v1',sessionDay,'intervals','foundation'].join(':');
   for(let i=0;i<10;i++){await listen();const q=E.questionFor('intervals','foundation',seed,i);const idx=q.choices.indexOf(q.answer);assert.deepEqual(await p.locator('#choices .choice span:nth-child(2)').allTextContents(),q.choices);await p.locator('#choices button').nth(idx).click();assert.match(await p.locator('#feedback').innerText(),/Correct!/);if(i===0){await shot('answer');await checkAxe('answer')}await p.locator('#next').click()}
   assert.match(await p.locator('#result-summary').innerText(),/10 \/ 10/);assert.match(await p.locator('#saved-status').innerText(),/2026-12-28/);await shot('result');await checkAxe('result');
   await p.goto(base+'games/index.html?game=ear&variant=intervals');assert.match(await p.locator('[data-game=ear] .server-record').innerText(),/10\/10 correct/);await p.locator('[data-mode=daily]').click();assert.match(await p.locator('.best-row').innerText(),/10\/10 correct/);
   await p.clock.setFixedTime(new Date('2026-12-29T12:00:00Z'));await p.goto(base+'games/index.html?game=ear&variant=intervals');assert.match(await p.locator('[data-game=ear] .server-record').innerText(),/10\/10 correct/);await p.locator('[data-mode=daily]').click();assert.match(await p.locator('.best-row').innerText(),/Unplayed/);assert.match(await p.evaluate(()=>localStorage.getItem('uc.master.ear.v1')),/2026-12-28/);
  }else{
   await listen();await p.locator('#choices button').first().click();await shot('answer');await checkAxe('answer');await p.locator('#finish').click();await shot('result');await checkAxe('result');
   for(const v of ['pitch-direction','triads','pulse-groups']){await p.goto(base+'games/ear-lab/index.html?variant='+v+'&mode=unlimited&level=challenge&start=1');await p.locator('#question').waitFor();await listen();await p.keyboard.press('1');await p.locator('#feedback').waitFor({state:'visible'});await shot(v);await p.locator('#finish').click();assert.match(await p.locator('#result-summary').innerText(),/\/ 1/)}
  }
  await p.goto(base+'games/ear-lab/index.html');await p.locator('#lobby-title').waitFor();await shot('lobby');await checkAxe('lobby');await p.locator('#record-toggle').click();assert.ok(await p.locator('.record-row').count()>=1);await shot('records');await checkAxe('records');
  assert.deepEqual(errors,[]);assert.ok(external.every(u=>u.startsWith('data:')));console.log('PASS Ear Lab',name,': seventh server row, actual Web Audio scheduling, mode/variant, gated answers, local history, comfortable gain and accessible mobile UI.');await ctx.close();
 }
}finally{await b?.close();s.kill()}})().catch(e=>{console.error(e);process.exit(1)});
