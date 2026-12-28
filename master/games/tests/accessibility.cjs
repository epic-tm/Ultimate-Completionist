const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
let pw;try{pw=require(process.env.PLAYWRIGHT_MODULE||'playwright')}catch{pw=require('/opt/codex/cua_node/lib/node_modules/playwright')}
let AXE=process.env.AXE_CORE; if(!AXE){try{AXE=require.resolve('axe-core/axe.min.js')}catch{AXE='/tmp/uc-recall-axe/package/axe.min.js'}};
const root=path.resolve(__dirname,'../../..'),output=process.env.SCREENSHOT_DIR||'/tmp/uc-games-final';
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain','.md':'text/plain'};
const srv=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}try{const bytes=fs.readFileSync(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}});
(async()=>{
 assert.ok(fs.existsSync(AXE),'Set AXE_CORE to a local axe.min.js from axe-core');
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+srv.address().port+'/master/games/index.html';
 const browser=await pw.chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/uc-browser-bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const results=[],kb=[];
 async function scan(p,name){
  await p.evaluate(()=>document.fonts.ready);
  await p.evaluate(fs.readFileSync(AXE,"utf8"));
  const data=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});return{violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,html:n.html.slice(0,200)}))})),incomplete:r.incomplete.map(v=>({id:v.id,count:v.nodes.length,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,html:n.html.slice(0,200)}))})),passes:r.passes.length}});
  results.push({name,...data});console.log(name+': '+data.violations.length+' violations, '+data.passes+' passing rules, '+data.incomplete.length+' needs manual review');
  for(const v of data.violations)console.log('  '+v.id+' ('+v.impact+') '+v.nodes.map(n=>n.target.join(' ')+': '+n.summary).join('\n  '));
 }
 const click=(p,t)=>p.getByRole('button',{name:t,exact:true}).click();
 async function setup(p,id,variant,mobile){
  await p.goto(base+'?game='+id);
  if(mobile&&await p.locator('[data-game="'+id+'"]').isVisible())await p.locator('[data-game="'+id+'"]').click();
  if(id==='knowledge'&&fs.existsSync(path.join(root,'master/knowledge/content.js')))await p.locator('#variant option[value="Article recall"]').waitFor({state:'attached'});
  await p.locator('#variant').selectOption(variant);
 }
 async function start(p){await p.locator('#join').click();await p.locator('#session-content').waitFor()}
 for(const [device,viewport,mobile] of [['desktop',{width:1440,height:900},false],['mobile',{width:390,height:844},true]]){
  const p=await browser.newPage({viewport,deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile});p.on('dialog',d=>d.accept());
  await p.goto(base);await scan(p,device+' server browser');
  if(mobile)await p.locator('[data-game=world]').click();
  await scan(p,device+' selected World lobby');
  const games=[['world','Flags'],['world','Map'],['world','Location markers'],['world','Capital recall'],['memory','Visual patterns'],['memory','Playing cards'],['maths','Arithmetic'],['maths','Calendar calculation'],['reflex','Reaction time'],['reflex','Accuracy'],['typing','Speed'],['knowledge','Mixed'],['knowledge','Periodic table'],['knowledge','Morse code']];
  if(fs.existsSync(path.join(root,'master/knowledge/content.js')))games.push(['knowledge','Article recall']);
  for(const [id,variant] of games){
   await setup(p,id,variant,mobile);await start(p);
   if(id==='memory'){await click(p,'Begin memorising');await click(p,'Recall now')}
   if(id==='reflex'&&variant==='Accuracy')await click(p,'Start challenge');
   await scan(p,device+' '+id+' / '+variant);
   if(variant==='Capital recall'){await click(p,'Skip & reveal');await scan(p,device+' Capital recall correction')}
   if(variant==='Article recall'){await click(p,'Reveal answer');await scan(p,device+' Article recall revealed')}
  }
  // Result states and record list, from a real memory recall.
  await setup(p,'memory','Digits',mobile);await start(p);await click(p,'Begin memorising');const digits=(await p.locator('.memory-digit').allTextContents()).join('');await click(p,'Recall now');await p.locator('#digits').fill(digits);await click(p,'Check recall');
  await scan(p,device+' result view');await click(p,'Personal records');await scan(p,device+' records');
  await p.goto(base.replace('index.html','sources.html'));await scan(p,device+' sources');
  await p.close();
 }
 // Keyboard through the key workflow; no mouse after initial focus.
 const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 p.on('dialog',d=>d.accept());await p.goto(base);
 await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.className),'skip-main');await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'main');kb.push('Skip link moves keyboard focus to the main game area');
 await p.locator('[data-game=maths]').focus();await p.keyboard.press('Enter');
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.game),'maths');
 kb.push('Server row Enter retains selected focus');
 await p.locator('[data-mode=daily]').focus();await p.keyboard.press('Space');assert.equal(await p.evaluate(()=>document.activeElement.dataset.mode),'daily');
 assert.equal(await p.locator('[data-mode=daily]').getAttribute('aria-pressed'),'true');kb.push('Mode Space toggles and retains focus');
 await p.locator('#variant').focus();await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
 assert.ok(await p.locator('#variant').inputValue());kb.push('Native variant select keyboard-operable');
 await setup(p,'maths','Algebra',false);await p.locator('#join').focus();await p.keyboard.press('Enter');
 assert.equal(await p.evaluate(()=>document.activeElement.id),'numeric-answer');await p.keyboard.type('0');await p.keyboard.press('Enter');
 assert.ok(await p.locator('#feedback').innerText());assert.match(await p.evaluate(()=>document.activeElement.textContent),/Next question|View result/);await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'numeric-answer');kb.push('Numeric quiz: input focused, Enter submits, next action focused, repeated question focus');
 await setup(p,'memory','Visual patterns',false);await start(p);await click(p,'Begin memorising');await click(p,'Recall now');
 const cell=p.locator('.memory-grid button').first();await cell.focus();await p.keyboard.press('Space');assert.equal(await cell.getAttribute('aria-pressed'),'true');await p.keyboard.press('Space');assert.equal(await cell.getAttribute('aria-pressed'),'false');kb.push('Pattern tile Space toggles pressed state');
 await setup(p,'reflex','Reaction time',false);await start(p);await p.locator('.reaction-target').focus();await p.keyboard.press('Space');assert.match(await p.locator('.reaction-target').innerText(),/Wait/);await p.keyboard.press('Space');assert.match(await p.locator('.reaction-target').innerText(),/Too early/);kb.push('Reaction target keyboard Space starts/records false start');
 await setup(p,'typing','Speed',false);await start(p);assert.equal(await p.evaluate(()=>document.activeElement.id),'typing-input');kb.push('Typing input receives focus');
 await p.keyboard.press('Escape');assert.equal(await p.locator('#browser-page').isVisible(),true);assert.equal(await p.evaluate(()=>document.activeElement.dataset.game),'typing');kb.push('Escape exits practice after confirmation and restores server row focus');
 await p.close();
 const compact=await browser.newPage({viewport:{width:320,height:700},deviceScaleFactor:1,hasTouch:true,isMobile:true});
 await setup(compact,'memory','Playing cards',true);await start(compact);await click(compact,'Begin memorising');await click(compact,'Recall now');
 assert.ok(await compact.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.ok((await compact.locator('.card-picker button').evaluateAll(bs=>bs.every(b=>b.getBoundingClientRect().width>=44&&b.getBoundingClientRect().height>=44))));
 await scan(compact,'320px compact mobile card picker');kb.push('320px mobile card picker retains minimum 44px touch targets and no overflow');
 await compact.screenshot({path:path.join(output,'compact-mobile-cards.png'),fullPage:true});
 await compact.close();await browser.close();srv.close();
 fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'axe-results.json'),JSON.stringify({results,kb},null,2));
 console.log(kb.map(x=>'PASS KEYBOARD '+x).join('\n'));
 const violations=results.reduce((n,r)=>n+r.violations.length,0);
 console.log('TOTAL '+results.length+' axe scans, '+violations+' violation instances, '+kb.length+' keyboard checks');
 if(violations)process.exitCode=2;
})().catch(err=>{console.error(err);srv.close();process.exit(1)});
