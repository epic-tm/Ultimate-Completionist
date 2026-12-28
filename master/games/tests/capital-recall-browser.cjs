const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
let pw;try{pw=require(process.env.PLAYWRIGHT_MODULE||'playwright')}catch{pw=require('/opt/codex/cua_node/lib/node_modules/playwright')}
const root=path.resolve(__dirname,'../../..'),output=process.env.SCREENSHOT_DIR||'/tmp/uc-capital-recall-screens',engine=process.env.CAPITAL_ENGINE||'chromium';
const axe=process.env.AXE_CORE;fs.mkdirSync(output,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain','.md':'text/plain'};
const srv=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}try{const bytes=fs.readFileSync(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}});
(async()=>{
 const E=await import('../engine.js'),{WORLD}=await import('../world-data.js');
 const rows=new Map(WORLD.map(r=>[r.capitalQuestion||`What is the capital of ${r.name}?`,r]));
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+srv.address().port,base=origin+'/master/games/index.html?game=world&variant=capital-recall';
 const browser=engine==='webkit'?await pw.webkit.launch({headless:true}):await pw.chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const errors=[],network=[],captures=[],cases=[];
 let scans=0;
 const click=(p,t)=>p.getByRole('button',{name:t,exact:true}).click();
 const capture=async(p,name)=>{await p.evaluate(()=>{window.scrollTo(0,0);return document.fonts.ready});const file=path.join(output,engine+'-'+name+'.png');await p.screenshot({path:file,fullPage:name==='compact-correction'});captures.push(file)};
 const fit=async(p,label)=>{const r=await p.evaluate(()=>{const e=document.documentElement;return{scroll:e.scrollWidth,client:e.clientWidth,inner:innerWidth}});assert.ok(r.scroll<=r.client,label+' '+JSON.stringify(r))};
 const touch=async(p)=>{const sizes=await p.locator('#capital-form button,#capital-answer').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return{w:r.width,h:r.height}}));assert.ok(sizes.every(s=>s.w>=44&&s.h>=44),JSON.stringify(sizes))};
 const scan=async(p,label)=>{if(axe&&engine==='chromium'){await p.evaluate(fs.readFileSync(axe,'utf8'));const violations=await p.evaluate(async()=>{const {violations}=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});return violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});assert.deepEqual(violations,[],label);scans++}};
 function config(date,level='normal'){return{id:'world',variant:'Capital recall',level,mode:'daily',date}}
 function seedDateFor(code,level='normal'){
  for(let i=0;i<10000;i++){const date=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);const q=E.worldQuestion('Capital recall',E.makeRng(config(date,level)),level);if(q.id===code)return{date,q}}
  throw Error('Could not find sample '+code)
 }
 async function start(p,mode='practice',level='normal',date){
  if(date)await p.clock.setFixedTime(new Date(date+'T12:00:00Z'));
  await p.goto(base);await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('#variant').inputValue(),'Capital recall');assert.ok(await p.locator('#lobby').isVisible());
  if(mode!=='practice')await p.locator('[data-mode='+mode+']').click();
  if(level==='challenge')await p.locator('[data-level=challenge]').click();
  await p.locator('#join').click();await p.locator('#capital-answer').waitFor();
  assert.equal(await p.locator('button.answer').count(),0,'no choice buttons');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'capital-answer');
  assert.equal(await p.locator('#capital-answer').getAttribute('aria-describedby'),'question capital-hint');
 }
 async function current(p){const prompt=await p.locator('#question').innerText();const row=rows.get(prompt);assert.ok(row,'unknown prompt '+prompt);return row;}
 async function send(p,value,keyboard=false){await p.locator('#capital-answer').fill(value);if(keyboard)await p.locator('#capital-answer').press('Enter');else await click(p,'Submit answer')}
 const oldLegacy={schema:1,id:'world',variant:'Capitals',mode:'daily',level:'challenge',metric:'accuracy',value:100,eligible:true,date:'2026-12-27T01:00:00.000Z'};
 const oldMultiple={...oldLegacy,contentVersion:E.WORLD_DATASET_VERSION,date:'2026-12-28T01:00:00.000Z'};
 try{
  for(const [name,viewport,mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true],['compact',{width:320,height:664},true]]){
   const ctx=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
   await ctx.route('**/*',async r=>{if(r.request().url().startsWith(origin+'/')||r.request().url().startsWith('data:'))return r.continue();network.push(r.request().url());await r.abort()});
   const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept());
   await p.goto(origin+'/master/knowledge/index.html?mode=handbook&entry=skill.geography');const guideLink=p.getByRole('link',{name:'Capital recall · typed',exact:true});await guideLink.waitFor();assert.equal(await guideLink.getAttribute('href'),'../games/index.html?game=world&variant=capital-recall');await guideLink.click();await p.locator('#variant').waitFor();assert.equal(await p.locator('#variant').inputValue(),'Capital recall');
   const {date,q:first}=seedDateFor('LK','challenge');
   await p.clock.setFixedTime(new Date(date+'T12:00:00Z'));
   await p.goto(base);await p.evaluate(({key,saved})=>{localStorage.setItem(key,JSON.stringify(saved));localStorage.setItem('test-account-sentinel','unchanged')},{key:E.RECORD_KEY,saved:[oldLegacy,oldMultiple]});await p.reload();
   await p.locator('[data-mode=daily]').click();await p.locator('[data-level=challenge]').click();
   assert.match(await p.locator('.best-row').innerText(),/Unplayed/);assert.match(await p.locator('#lobby').innerText(),/Only reviewed spellings match/);
   if(name!=='compact'){await capture(p,name+'-lobby');assert.ok(await p.locator('#join').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+.5),name+' Join visible in first viewport')}
   await p.locator('#join').click();assert.equal(await p.locator('#question').innerText(),first.prompt);await fit(p,name+' prompt');await touch(p);await scan(p,name+' prompt');
   await capture(p,name+'-prompt');
   // Empty/whitespace input rejected and leaves the first question intact.
   await p.locator('#capital-answer').fill('   ');await click(p,'Submit answer');
   assert.equal(await p.locator('#feedback').innerText(),'');assert.match(await p.locator('#capital-answer').evaluate(e=>e.validationMessage),/Enter a city/);
   await send(p,'  SRI JAYEWARDENEPURA KOTTE  ',true);
   assert.match(await p.locator('#feedback').innerText(),/Correct! Reference answer: Sri Jayawardenepura Kotte/);
   assert.ok((await p.locator('#feedback').innerText()).includes(first.why));assert.ok((await p.locator('#feedback').innerText()).includes('Your answer: SRI JAYEWARDENEPURA KOTTE'));
   assert.equal(await p.locator('#capital-answer').isDisabled(),true);assert.equal(await p.locator('#capital-form').isHidden(),true);
   assert.ok(await p.locator('#capital-form button').evaluateAll(es=>es.every(e=>e.disabled)));
   assert.equal(await p.locator('.hud span:last-child').innerText(),'Correct: 1');assert.match(await p.evaluate(()=>document.activeElement.textContent),/Next question/);
   await fit(p,name+' alias correction');await scan(p,name+' correction');await capture(p,name+'-correction');
   if(name!=='compact')assert.ok(await p.getByRole('button',{name:'Next question',exact:true}).evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+.5),name+' correction Next visible in first viewport');
   await p.locator('.capital-references summary').click();assert.ok((await p.locator('#feedback').innerText()).includes('Sri Jayewardenepura Kotte'));
   assert.equal(await p.getByRole('link',{name:/Alternative spelling reference/}).count(),3);await fit(p,name+' expanded sources');await p.locator('.capital-references summary').click();
   if(name==='compact'){await ctx.close();cases.push(name+' alias, validation, exact fit, focus and minimum touch targets');continue}
   await click(p,'Next question');
   const rng=E.makeRng(config(date,'challenge')),seen=new Set();const firstQ=E.worldQuestion('Capital recall',rng,'challenge',seen);seen.add(firstQ.id);
   for(let i=1;i<12;i++){
    const q=E.worldQuestion('Capital recall',rng,'challenge',seen);seen.add(q.id);assert.equal(await p.locator('#question').innerText(),q.prompt);
    if(i===1){const wrong=q.answer+'xyz';await send(p,wrong);assert.match(await p.locator('#feedback').innerText(),/Not matched\. Expected answer:/);assert.ok((await p.locator('#feedback').innerText()).includes(q.answer));await capture(p,name+'-miss')}
    else if(i===2){await click(p,'Skip & reveal');assert.match(await p.locator('#feedback').innerText(),/Not recalled\. Expected answer:/)}
    else{await send(p,q.answer);assert.match(await p.locator('#feedback').innerText(),/Correct!/)}
    await fit(p,name+' task '+(i+1));await click(p,i===11?'View result':'Next question')
   }
   assert.equal(await p.locator('#result-score').innerText(),'83.3%');assert.match(await p.locator('.score-board').innerText(),/10 of 12 correct/);assert.match(await p.locator('#session-content').innerText(),/not a verified geography test or achievement/);
   await scan(p,name+' result');await capture(p,name+'-result');
   let saved=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),E.RECORD_KEY);
   assert.deepEqual(saved.slice(0,2),[oldLegacy,oldMultiple]);assert.equal(saved[2].contentVersion,E.WORLD_CAPITAL_RECALL_VERSION);assert.equal(saved[2].variant,'Capital recall');assert.equal(saved[2].value,83.3);assert.equal(saved[2].eligible,true);
   assert.deepEqual(Object.keys(saved[2]).sort(),['contentVersion','date','eligible','id','level','metric','mode','schema','value','variant'].sort());
   assert.equal(await p.evaluate(()=>localStorage.getItem('test-account-sentinel')),'unchanged');
   await click(p,'Personal records');assert.match(await p.locator('.records-table').innerText(),/195-entry capital recall · v1/);assert.match(await p.locator('.records-table').innerText(),/87-entry edition \(historical\)/);
   await p.goto(base);await p.locator('[data-mode=daily]').click();await p.locator('[data-level=challenge]').click();assert.match(await p.locator('.best-row').innerText(),/83.3%/);
   await p.locator('#variant').selectOption('Capitals');assert.match(await p.locator('.best-row').innerText(),/100%/);
   await p.locator('#variant').selectOption('Capital recall');assert.match(await p.locator('.best-row').innerText(),/83.3%/);
   await p.locator('#join').click();assert.equal(await p.locator('#question').innerText(),first.prompt);
   // Normal Practice and Unlimited use actual newly generated rows.
   await start(p,'practice');
   for(let i=0;i<10;i++){const row=await current(p);await send(p,row.capital);assert.match(await p.locator('#feedback').innerText(),/Correct!/);await click(p,i===9?'View result':'Next question')}
   assert.equal(await p.locator('#result-score').innerText(),'100%');
   await start(p,'unlimited');const row=await current(p);await send(p,row.capital);await click(p,'Finish session');assert.match(await p.locator('.score-board').innerText(),/NOT A RECORD/);
   await start(p,'unlimited');for(let i=0;i<10;i++){await send(p,(await current(p)).capital);await click(p,i===9?'Finish session':'Next question')}
   assert.match(await p.locator('.score-board').innerText(),/NEW LOCAL PERSONAL BEST/);assert.equal(await p.locator('#result-score').innerText(),'100%');
   await fit(p,name+' unlimited result');
   saved=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),E.RECORD_KEY);
   assert.deepEqual(saved.slice(0,2),[oldLegacy,oldMultiple]);assert.equal(saved.length,6);assert.deepEqual(saved.slice(2).map(r=>[r.mode,r.eligible]),[['daily',true],['practice',true],['unlimited',false],['unlimited',true]]);
   // Hard role/alias cases via real UI; correction must reproduce original role note.
   for(const [code,value,correct] of [['GQ','Malabo',false],['ID','Nusantara',false],['NR','Yaren',true],['PS','Jerusalem',false],['IL','Jerusalem',true],['ZA','Cape Town',false],['BO','La Paz',false],['NL','The Hague',false],['MM','Naypyidaw',true],['US','Washington DC',true]]){
    const sample=seedDateFor(code);await start(p,'daily','normal',sample.date);assert.equal(await p.locator('#question').innerText(),sample.q.prompt);await send(p,value);
    assert.ok((await p.locator('#feedback').innerText()).includes(correct?'Correct!':'Not matched.'),code);assert.ok((await p.locator('#feedback').innerText()).includes(sample.q.why),code);
    await fit(p,name+' '+code);
   }
   await ctx.close();cases.push(name+' 12-task Daily with miss/skip, 10-task Practice, Unlimited early/eligible finish, versioned records, repeatable seeds and 10 difficult role/alias cases');
  }
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
 }finally{await browser.close();srv.close()}
 console.log(engine+' PASS '+cases.join('\n'+engine+' PASS '));console.log(engine+' PASS '+captures.length+' actual screenshots, '+scans+' axe scans, no JS errors or external traffic');
})().catch(err=>{console.error(err);srv.close();process.exit(1)});
