const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const http=require('node:http');
let playwright;try{playwright=require(process.env.PLAYWRIGHT_MODULE||'playwright')}catch{playwright=require('/opt/codex/cua_node/lib/node_modules/playwright')}
const {chromium}=playwright;
const root=path.resolve(__dirname,'../../..');
const output=process.env.SCREENSHOT_DIR||'/tmp/uc-games-final';
fs.mkdirSync(output,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain','.md':'text/plain'};
const server=http.createServer((req,res)=>{
 let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
 try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');const bytes=fs.readFileSync(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}
});
const listen=()=>new Promise(r=>server.listen(0,'127.0.0.1',r));
(async()=>{
 const E=await import('../engine.js'),D=await import('../game-data.js');
 await listen();const base='http://127.0.0.1:'+server.address().port+'/master/games/index.html';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/uc-browser-bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const errors=[],passes=[];
 const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const p=await context.newPage();await p.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 const click=(page,name)=>page.getByRole('button',{name,exact:true}).click();
 const expectText=async(locator,expected)=>assert.ok((await locator.innerText()).includes(expected),await locator.innerText());
 const screenshot=(page,name)=>page.screenshot({path:path.join(output,name+'.png'),fullPage:true});
 async function checkLayout(page,name){
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' has horizontal overflow');
  assert.ok(await page.locator('h1').isVisible(),name+' header');
 }
 async function setup(page,id,variant,{mode='daily',level='normal',mobile=false}={}){
  await page.goto(base+'?game='+id);await page.evaluate(()=>document.fonts.ready);
  if(mobile&&await page.locator('[data-game="'+id+'"]').isVisible())await page.locator('[data-game="'+id+'"]').click();
  if(id==='knowledge'&&fs.existsSync(path.join(root,'master/knowledge/content.js')))await page.locator('#variant option[value="Article recall"]').waitFor({state:'attached'});
  await page.locator('[data-mode="'+mode+'"]').click();
  await page.locator('#variant').selectOption(variant);
  if(level==='challenge')await page.locator('[data-level=challenge]').click();
  return {id,variant,mode,level,date:await page.evaluate(()=>new Date().toISOString().slice(0,10))};
 }
 async function play(page){await page.locator('#join').click();await page.locator('#session-content').waitFor({state:'visible'})}
 async function quiz(page,id,variant,{all=true,mode='daily',level='normal',mobile=false,capture}={}){
  const settings=await setup(page,id,variant,{mode,level,mobile});await play(page);
  if(capture)await screenshot(page,capture);
  await checkLayout(page,id+' '+variant);
  const rng=E.makeRng(settings),seen=new Set(),length=all?(level==='challenge'?12:10):1;
  for(let i=0;i<length;i++){
   const q=id==='world'?E.worldQuestion(variant,rng,level,seen):id==='maths'?E.mathsQuestion(variant,rng,level):E.knowledgeQuestion(variant,rng,level,seen);
   if(q.id)seen.add(q.id);
   await expectText(page.locator('#question'),q.prompt);
   if(q.visual?.type==='flag')assert.ok(await page.locator('.flag-wrap img').evaluate(async img=>{await img.decode();return img.complete&&img.naturalWidth>0}));
   if(q.visual?.type==='map-marker')assert.equal(await page.locator('.map-wrap svg[data-marker=true]').count(),1);
   if(q.textAnswer){
    await page.locator('#capital-answer').fill(q.answer);await click(page,'Submit answer');
   }else if(q.numeric){
    await page.locator('#numeric-answer').fill(q.answer);
    await click(page,'Submit');
   }else await page.locator('button.answer').filter({hasText:new RegExp('^'+q.answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).click();
   await expectText(page.locator('#feedback'),'Correct!');
   await click(page,i===length-1&&all?'View result':'Next question')
  }
  if(all)await expectText(page.locator('#result-score'),'100%');
 }
 await p.goto(base);await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.locator('.server-row').count(),D.GAMES.length);
 assert.equal(await p.locator('#join').isVisible(),true);await screenshot(p,'desktop-server-browser');await checkLayout(p,'desktop browser');
 assert.equal(await p.locator('#join').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),true,'Desktop action should be above fold');
 passes.push('desktop server browser: real game rows and visible join action');
 await p.locator('[data-game=memory]').focus();await p.keyboard.press('Enter');assert.equal(await p.locator('[data-game=memory]').getAttribute('aria-pressed'),'true');assert.equal(await p.evaluate(()=>document.activeElement.dataset.game),'memory');
 await p.locator('#sound-preference').click();assert.equal(await p.locator('#sound-preference').getAttribute('aria-pressed'),'true');await p.locator('#sound-preference').click();assert.equal(await p.locator('#sound-preference').getAttribute('aria-pressed'),'false');
 passes.push('Keyboard game selection retains focus; shared opt-in sound toggles');
 for(const [variant] of D.GAMES[0].variants){
  await quiz(p,'world',variant,{capture:variant==='Flags'?'desktop-world-flags':variant==='Map'?'desktop-world-map':variant==='Location markers'?'desktop-world-markers':undefined});
  passes.push('World '+variant+' 10-question perfect run')
 }
 for(const [variant] of D.GAMES[2].variants){
  await quiz(p,'maths',variant,{capture:variant==='Algebra'?'desktop-maths':variant==='Calendar calculation'?'desktop-calendar':variant==='Proportions'?'desktop-proportions':undefined,level:['Algebra','Calendar calculation','Proportions'].includes(variant)?'challenge':'normal'});
  passes.push('Maths '+variant+' completed with generated exact answers')
 }
 for(const [variant] of D.GAMES[5].variants){
  await quiz(p,'knowledge',variant,{capture:variant==='Mixed'?'desktop-knowledge':variant==='Periodic table'?'desktop-periodic':variant==='Morse code'?'desktop-morse':undefined,level:['Language & arts','Periodic table','Morse code'].includes(variant)?'challenge':'normal'});
  passes.push('Knowledge '+variant+' completed without repeated question')
 }
 // Incorrect and invalid input path, then Unlimited early finish is practice-only
 await setup(p,'maths','Arithmetic',{mode:'unlimited'});await play(p);
 await p.locator('#numeric-answer').fill('bad');await click(p,'Submit');assert.equal(await p.locator('#feedback').innerText(),'');
 await p.locator('#numeric-answer').fill('-99999');await click(p,'Submit');await expectText(p.locator('#feedback'),'Not quite.');
 await click(p,'Finish session');await expectText(p.locator('#result-score'),'0%');await expectText(p.locator('.score-board'),'NOT A RECORD');
 passes.push('invalid numerical input rejected; wrong-answer feedback and Unlimited early finish')
 // Memory five variants; compare actual deterministic challenge, not hardcoded UI result.
 for(const [variant] of D.GAMES[1].variants){
  const set=await setup(p,'memory',variant);const ch=E.memoryChallenge(variant,E.makeRng(set),'normal');await play(p);
  await click(p,'Begin memorising');if(variant==='Playing cards')await screenshot(p,'desktop-memory-cards');await click(p,'Recall now');
  if(variant==='Digits'){await p.locator('#digits').fill(ch.items.join(''));await click(p,'Check recall')}
  if(variant==='Visual patterns'){for(const i of ch.items)await p.locator('.memory-grid button').nth(i).click();await click(p,'Check pattern')}
  if(variant==='Playing cards'){for(const code of ch.items)await p.locator('.card-picker [data-card="'+code+'"]').click();await click(p,'Check sequence')}
  if(variant==='Sequence recall'){for(const arrow of ch.items)await p.getByRole('button',{name:'Arrow '+arrow,exact:true}).click();await click(p,'Check sequence')}
  if(variant==='Names & faces'){for(let i=0;i<ch.items.length;i++){const src=await p.locator('.face-single').getAttribute('src'),id=Number(src.match(/face-(\d+)/)[1]);await click(p,ch.items[ch.portraits.indexOf(id)])}}
  await expectText(p.locator('#result-score'),'100%');passes.push('Memory '+variant+' exact recall reproduced')
 }
 // Reaction trial timing and false starts.
 await setup(p,'reflex','Reaction time');await play(p);await screenshot(p,'desktop-reflex');
 await p.locator('.reaction-target').click();await p.locator('.reaction-target').click();await expectText(p.locator('.reaction-target'),'Too early');
 for(let i=0;i<5;i++){await p.locator('.reaction-target').click();await p.locator('.reaction-target.ready').waitFor({timeout:5000});await p.waitForTimeout(120);await p.locator('.reaction-target').click()}
 assert.match(await p.locator('#result-score').innerText(),/\d+ ms/);await expectText(p.locator('.score-board'),'NOT A RECORD');
 passes.push('Reaction: false start rejected as best, five measured valid trials and median')
 for(const variant of ['Accuracy','Visual tracking','Coordination']){
  await setup(p,'reflex',variant);await play(p);await click(p,'Start challenge');
  const n=variant==='Visual tracking'?15:12;for(let i=0;i<n;i++)await p.locator('.reflex-board button.target').click();
  await expectText(p.locator('#result-score'),'100%');passes.push('Reflex '+variant+' '+n+' targets completed')
 }
 // Typing speed / accuracy: time from one real keyboard input, then complete rest.
 for(const variant of ['Speed','Accuracy']){
  const set=await setup(p,'typing',variant),target=E.typingTarget(variant,E.makeRng(set));await play(p);
  if(variant==='Speed')await screenshot(p,'desktop-typing');
  await p.locator('#typing-input').pressSequentially(target.slice(0,1));
  if(variant==='Speed')await p.waitForTimeout(5100);
  await p.locator('#typing-input').fill(target);await expectText(p.locator('.score-sub'),'100% final accuracy');
  if(variant==='Speed')await expectText(p.locator('.score-board'),'PERSONAL BEST');
  passes.push('Type '+variant+' scored correct characters and accuracy')
 }
 // Endurance accelerated by Playwright browser clock, 60s expiry is tested.
 const endurance=await setup(p,'typing','Endurance');const t=E.typingTarget('Endurance',E.makeRng(endurance));await play(p);
 await p.clock.install();await p.locator('#typing-input').fill(t.slice(0,100));await p.clock.fastForward(61000);
 await expectText(p.locator('.score-sub'),'100% final accuracy');await expectText(p.locator('.score-sub'),'60.0s');
 passes.push('Type Endurance reaches automatic 60-second result using browser clock');
 // Custom data is not persisted; malicious HTML stays literal input text.
 await setup(p,'typing','Custom text');
 await p.locator('#custom-text').fill('Too short');await p.locator('#join').click();await expectText(p.locator('#lobby-error'),'20 characters');
 const custom='<img onerror=alert(1)> private words 123';await p.locator('#custom-text').fill(custom);await play(p);
 await expectText(p.locator('.typing-passage'),custom);assert.equal(await p.locator('.typing-passage img').count(),0);
 await p.locator('#typing-input').fill(custom);await expectText(p.locator('.score-board'),'NOT A RECORD');
 const raw=await p.evaluate(key=>localStorage.getItem(key),E.RECORD_KEY);assert.ok(raw&&!raw.includes(custom));assert.ok(JSON.parse(raw).length>=25);
 passes.push('Custom typing validates minimum, escapes markup and never stores private text');
 await click(p,'Personal records');await screenshot(p,'desktop-records');assert.ok(await p.locator('.records-table tbody tr').count()>=25);
 await p.reload();assert.ok(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).length>=25,E.RECORD_KEY));
 passes.push('Records persisted across reload and rendered in history');
 // Mobile visual pass on each actual game's start screen; mobile server list/lobby and navigation.
 const mobile=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const m=await mobile.newPage();await m.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));m.on('pageerror',e=>errors.push(e.message));m.on('dialog',d=>d.accept());
 await m.goto(base);await m.evaluate(()=>document.fonts.ready);await screenshot(m,'mobile-server-browser');await checkLayout(m,'Mobile browser');
 await m.locator('[data-game=world]').click();await screenshot(m,'mobile-lobby');await checkLayout(m,'Mobile lobby');
 await play(m);await screenshot(m,'mobile-world');await checkLayout(m,'Mobile world');
 const starts=[['memory','Playing cards'],['maths','Arithmetic'],['reflex','Reaction time'],['typing','Speed'],['knowledge','Mixed'],['maths','Calendar calculation'],['knowledge','Periodic table'],['knowledge','Morse code']];
 for(const [id,variant] of starts){
  await setup(m,id,variant,{mobile:true});await play(m);
  if(id==='memory')await click(m,'Begin memorising');
  await screenshot(m,'mobile-'+(variant==='Calendar calculation'?'calendar':variant==='Periodic table'?'periodic':variant==='Morse code'?'morse':id));await checkLayout(m,'Mobile '+id+' '+variant);
 }
 passes.push('390×844 mobile server browser, lobby, six game interfaces render without horizontal overflow');
 // Real mobile touch answer path and keyboard focus.
 await quiz(m,'world','Flags',{mobile:true,capture:'mobile-world-flags-final'});
 assert.equal(await m.locator('#result-score').innerText(),'100%');passes.push('Mobile World Explorer complete ten-question game');
 await quiz(m,'world','Location markers',{mobile:true,capture:'mobile-world-markers'});passes.push('Mobile World Explorer small-state marker ten-question game');
 await quiz(m,'maths','Proportions',{mobile:true,level:'challenge',capture:'mobile-proportions'});passes.push('Mobile Maths Rush proportional reasoning twelve-question challenge');
 await click(m,'Personal records');await checkLayout(m,'Mobile records');await screenshot(m,'mobile-records');await click(m,'‹ Server list');assert.equal(await m.locator('.server-row').count(),D.GAMES.length);
 passes.push('Mobile records history and return navigation');
 // Optional integration if the real Encyclopedia module is present.
 if(fs.existsSync(path.join(root,'master/knowledge/content.js'))||fs.existsSync(path.join(root,'master/knowledge/articles.js'))){
  await p.goto(base+'?game=knowledge');await p.locator('#variant option[value="Article recall"]').waitFor({state:'attached'});
  await p.locator('#variant').selectOption('Article recall');await play(p);
  await click(p,'Reveal answer');assert.ok((await p.locator('#feedback a').getAttribute('href')).includes('?article=knowledge.'));
  await click(p,'I recalled it');passes.push('Integrated Encyclopedia article recall reveals genuine article links');
  const real=await import('../../knowledge/articles.js');
  const sample=real.articles.find(a=>a.recall?.length);
  await p.goto(base+'?game=knowledge&article='+encodeURIComponent(sample.id));
  await p.locator('#variant option:checked').filter({hasText:'Article recall'}).waitFor({state:'attached'});
  await play(p);
  const question=await p.locator('#question').innerText();assert.ok(sample.recall.some(q=>q.question===question));
  await click(p,'Reveal answer');assert.equal(await p.locator('#feedback a').getAttribute('href'),'../knowledge/index.html?article='+encodeURIComponent(sample.id));
  await screenshot(p,'desktop-article-recall');passes.push('Article-specific deep link filters recall and reveals the exact source article');

 }else passes.push('Encyclopedia standalone fallback (module not yet present)');
 assert.deepEqual(errors,[]);
 console.log(passes.map(x=>'PASS '+x).join('\n'));console.log('PASS '+passes.length+' browser checks; 0 JS errors');
 await browser.close();server.close();
})().catch(err=>{console.error(err);server.close();process.exit(1)});
