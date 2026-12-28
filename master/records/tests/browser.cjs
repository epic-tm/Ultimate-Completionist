const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium,webkit}=require('playwright'),{spawn}=require('node:child_process');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const output=process.env.UC_RECORDS_SCREENSHOTS||'/tmp/uc-records-backup-screens';
const engine=process.env.UC_RECORDS_BROWSER==='webkit'?'webkit':'chromium';
if(process.env.UC_RECORDS_AUDIT_BYPASS_CSP==='1'&&!process.env.AXE_SOURCE)throw Error('CSP bypass is for injected accessibility audits only.');
const server=spawn('python3',['tools/serve-master-review.py','--port','8697'],{stdio:'ignore'}),url='http://127.0.0.1:8697/Ultimate-Completionist/master/records/index.html';
(async()=>{
 let browser;try{
 const {MODULES,FORMAT,createRegistry,parseBackup}=await import('../core.mjs');
 const {default:FSRS}=await import('../../recall/vendor/ts-fsrs-6.0.1.js');
 const {default:Academic}=await import('../../academics/content.js');
 const {blank,seedDeck,newDeck,newCard,newOcclusionCards,rate,makeScheduler}=await import('../../recall/core.mjs');
 const {starterDeck,starterCards,graphImage}=await import('../../recall/starter.mjs');
 const {record:recordStrategy,readRecords:readStrategy}=await import('../../games/strategy/catalog.mjs');
 const scheduler=await makeScheduler(FSRS),registry=createRegistry({academicIds:Academic.lessons.map(l=>l.id),scheduler}),date=new Date('2026-12-27T10:00:00.000Z');
 const lesson=Academic.lessons.find(l=>l.id.startsWith('lc2028:physics:')).id;
 const initial={
  knowledge:{bookmarks:['knowledge.physics.motion'],milestones:{'skill.running':[0]},last:'knowledge.physics.motion'},
  paths:{geography:[0,1]},academics:{version:1,selected:lesson,topics:{[lesson]:{learnedAt:+date,attempts:[{kind:'diagnose',at:+date,score:.5,assisted:false,delayed:false,grading:'numeric'}]}}},
  games:[{schema:1,id:'world',variant:'Flags',mode:'practice',level:'normal',metric:'accuracy',value:90,eligible:true,date:date.toISOString()}],
  ear:[{variant:'intervals',level:'foundation',mode:'practice',date:'2026-12-27',count:10,correct:8}],strategy:[],recall:blank()
 };
 const previousWorld=initial.games[0];
 const currentWorld={...previousWorld,variant:'Capitals',contentVersion:'world-195-v2',date:'2026-12-28T00:00:00.000Z'};
 initial.games.push(currentWorld);
 const typedWorld={...currentWorld,variant:'Capital recall',contentVersion:'world-195-capital-recall-v1',value:83.3,date:'2026-12-28T01:00:00.000Z'};
 const gamesExtension=[...initial.games,typedWorld];
 seedDeck(initial.recall,scheduler,starterDeck,starterCards,date);
 const strategyMap=new Map(),strategyStore={getItem:k=>strategyMap.get(k)??null,setItem:(k,v)=>strategyMap.set(k,v)};
 recordStrategy(strategyStore,{variant:'coordinates',mode:'daily',level:'foundation',date:'2026-12-27'},[true,true,false,true,true,true,true,false,true,true]);initial.strategy=readStrategy(strategyStore);
 recordStrategy(strategyStore,{variant:'attack-map',mode:'daily',level:'challenge',date:'2026-12-28'},Array(10).fill(true));const strategyExtension=readStrategy(strategyStore);
 const key=id=>MODULES.find(m=>m.id===id).key;
 const unrelated=['uc-auth','uc-profile-v1:test','uc-quests-v1:guest','uc-core-v1:physical','uc.master.resume.v1','unknown-key'];
 const legacyRecall=JSON.parse(JSON.stringify(initial.recall));for(const c of legacyRecall.cards)delete c.occlusionGroup;
 const seed=Object.fromEntries(Object.entries(initial).map(([id,v])=>[key(id),JSON.stringify(id==='recall'?legacyRecall:v)]));for(const k of unrelated)seed[k]='SYNTHETIC credential/token sentinel; never include';
 const raw=entries=>JSON.stringify({format:FORMAT,version:1,kind:'backup',createdAt:date.toISOString(),modules:entries.map(([id,data])=>({id,schema:MODULES.find(m=>m.id===id).schema,present:true,data}))});
 const recall=JSON.parse(JSON.stringify(initial.recall)),deck=newDeck(recall,'Fixture personal'),card=newCard(recall,scheduler,{deckId:deck.id,front:'Image',back:'Answer',mediaFront:graphImage,mask:{x:1,y:2,w:3,h:4}},date);
 const siblings=newOcclusionCards(recall,scheduler,{deckId:deck.id,front:'Image regions',mediaFront:graphImage},[{rect:{x:1,y:2,w:3,h:4},answer:'First'},{rect:{x:10,y:15,w:10,h:12},answer:'Second'}],'all',date);
 rate(recall,scheduler,siblings[0].id,4,date);rate(recall,scheduler,siblings[1].id,1,date);
 const mixedRecall=JSON.parse(JSON.stringify(recall));for(const c of mixedRecall.cards)if(c.occlusionGroup===null)delete c.occlusionGroup;
 const first=raw([['knowledge',{bookmarks:['knowledge.geography.coordinates'],milestones:{'skill.running':[1]},last:'knowledge.geography.coordinates'}],['paths',{geography:[5]}],['recall',mixedRecall],['strategy',strategyExtension],['games',gamesExtension]]);
 const invalidGroup=JSON.parse(JSON.stringify(mixedRecall));invalidGroup.cards.find(c=>c.id===siblings[0].id).occlusionGroup.context[0].extra='unknown';
 const second=raw([['knowledge',{bookmarks:[],milestones:{},last:null}],['paths',{geography:[4]}]]);
 const screenshot=async(p,name,suffix)=>{if(process.env.UC_RECORDS_NO_SCREENSHOTS==='1')return;await p.evaluate(()=>document.fonts.ready);await p.screenshot({caret:'initial',path:path.join(output,engine+'-'+name+'-'+suffix+'.png')})};
 const file=async(p,text,name='fixture.json')=>{await p.locator('#file').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(text)});};
 const prepare=async(p,actions,suffix)=>{for(const [id,action] of Object.entries(actions))await p.locator('#restore-'+id).selectOption(action);await p.locator('#prepare').click();await p.locator('#plan').waitFor({state:'visible'});assert.equal(await p.locator('#apply').isDisabled(),true);};
 const download=async(p,id)=>{const [dl]=await Promise.all([p.waitForEvent('download'),p.locator(id).click()]);const dest=await dl.path();return fs.readFile(dest,'utf8')};
 const confirm=async p=>{const rb=await download(p,'#rollback-download');await p.locator('#rollback-confirm').check();await p.locator('#confirmation').fill('RESTORE');assert.equal(await p.locator('#apply').isEnabled(),true);return rb;};
 let axeSource=null;if(process.env.AXE_SOURCE)axeSource=await fs.readFile(process.env.AXE_SOURCE,'utf8');
 const audit=async(p,stage,suffix)=>{if(!axeSource)return;await p.evaluate(axeSource);const r=await p.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));console.log('AXE',engine,stage,suffix,JSON.stringify(r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))));assert.equal(r.violations.length,0,'accessibility violations: '+stage+' '+suffix)};
 await fs.mkdir(output,{recursive:true});await wait(400);
 browser=engine==='webkit'?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const suffix=viewport.width<500?'mobile':'desktop';
  const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,acceptDownloads:true,reducedMotion:'reduce',bypassCSP:process.env.UC_RECORDS_AUDIT_BYPASS_CSP==='1'});
  const errors=[],external=[],consoleErrors=[],failedResponses=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')consoleErrors.push({text:m.text(),location:m.location()})});
  page.on('response',r=>{if(r.status()>=400)failedResponses.push({status:r.status(),url:r.url()})});
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8697/')&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))external.push(r.url())});
  await page.addInitScript(seed=>{
   for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);
   const get=Storage.prototype.getItem,set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;
   window.__storageCalls=[];window.__failKey=null;
   Storage.prototype.getItem=function(k){if(this===localStorage)window.__storageCalls.push(['get',k]);return get.call(this,k)};
   Storage.prototype.setItem=function(k,v){if(this===localStorage){window.__storageCalls.push(['set',k]);if(window.__failKey===k)throw new DOMException('fixture quota','QuotaExceededError')}return set.call(this,k,v)};
   Storage.prototype.removeItem=function(k){if(this===localStorage)window.__storageCalls.push(['remove',k]);return remove.call(this,k)};
   window.__raw=(k)=>get.call(localStorage,k);window.__directSet=(k,v)=>set.call(localStorage,k,v);
  },seed);
  await page.goto(url);await page.locator('#export-list .module-row').last().waitFor();await page.locator('#download:enabled').waitFor();
  assert.equal(await page.locator('#export-list .badge.ready').count(),7);await screenshot(page,'export',suffix);await audit(page,'export',suffix);
  const out=parseBackup(registry,await download(page,'#download'));assert.equal(out.modules.length,7);assert.deepEqual(out.modules.find(m=>m.id==='strategy').data,initial.strategy);assert.deepEqual(out.modules.find(m=>m.id==='games').data,initial.games);assert.deepEqual(out.modules.find(m=>m.id==='recall').data,initial.recall);assert.equal(await page.evaluate(k=>window.__raw(k),key('recall')),JSON.stringify(legacyRecall));
  assert.ok(!JSON.stringify(out).includes('SYNTHETIC credential'));
  assert.ok(await page.locator('body').evaluate(e=>e.scrollWidth<=document.documentElement.clientWidth+1));
  assert.ok(await page.locator('#download').evaluate(e=>e.offsetHeight>=44));
  await page.getByRole('button',{name:'Inspect & restore'}).click();await file(page,first);await page.locator('#preview').waitFor({state:'visible'});
  assert.equal(await page.locator('#prepare').isDisabled(),true);
  assert.equal(await page.locator('#restore-recall').inputValue(),'keep');await screenshot(page,'preview',suffix);await audit(page,'preview',suffix);
  await prepare(page,{knowledge:'merge',paths:'replace',recall:'merge',strategy:'merge',games:'merge'},suffix);await screenshot(page,'plan',suffix);await audit(page,'plan',suffix);
  const rollback=parseBackup(registry,await confirm(page));assert.equal(rollback.kind,'rollback');assert.equal(rollback.modules.length,5);assert.deepEqual(rollback.modules.find(m=>m.id==='games').data,initial.games);assert.deepEqual(rollback.modules.find(m=>m.id==='strategy').data,initial.strategy);assert.deepEqual(rollback.modules.find(m=>m.id==='paths').data,initial.paths);await page.locator('#rollback-download').scrollIntoViewIfNeeded();await screenshot(page,'confirmation',suffix);
  await page.locator('#apply').click();await page.getByText('Restored 5 local learning modules.',{exact:false}).waitFor();await screenshot(page,'restored',suffix);
  let snapshot=await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,JSON.parse(window.__raw(k))])),[key('knowledge'),key('paths'),key('recall'),key('strategy'),key('games')]);
  assert.deepEqual(snapshot[key('knowledge')].bookmarks,['knowledge.physics.motion','knowledge.geography.coordinates']);assert.deepEqual(snapshot[key('paths')],{geography:[5]});assert.ok(snapshot[key('recall')].cards.some(c=>c.id===card.id&&c.mask&&c.mediaFront));assert.deepEqual(snapshot[key('recall')],recall);assert.deepEqual(snapshot[key('strategy')],strategyExtension);assert.deepEqual(snapshot[key('games')],gamesExtension);
  const recallBefore=await page.evaluate(k=>window.__raw(k),key('recall'));await file(page,raw([['recall',invalidGroup]]),'invalid-group.json');await page.getByText('Unexpected field in a module snapshot.',{exact:false}).waitFor();assert.equal(await page.evaluate(k=>window.__raw(k),key('recall')),recallBefore);
  const unknown=JSON.parse(first);unknown.modules[0].id='uc-auth';await file(page,JSON.stringify(unknown),'bad.json');await page.getByText('The file contains an unsupported module.',{exact:false}).waitFor();
  assert.deepEqual(JSON.parse(await page.evaluate(k=>window.__raw(k),key('paths'))),{geography:[5]});
  await file(page,second);await page.locator('#preview').waitFor({state:'visible'});await prepare(page,{knowledge:'replace',paths:'replace'},suffix);
  await confirm(page);const knownBefore=await page.evaluate(k=>window.__raw(k),key('knowledge')),pathsBefore=await page.evaluate(k=>window.__raw(k),key('paths'));
  await page.evaluate(k=>{window.__failKey=k},key('paths'));await page.locator('#apply').click();await page.getByText('Restore failed; all writes made by this attempt were rolled back.',{exact:false}).waitFor();
  await page.evaluate(()=>{window.__failKey=null});
  assert.equal(await page.evaluate(k=>window.__raw(k),key('knowledge')),knownBefore);assert.equal(await page.evaluate(k=>window.__raw(k),key('paths')),pathsBefore);
  await file(page,second);await page.locator('#preview').waitFor({state:'visible'});await prepare(page,{paths:'replace'},suffix);await confirm(page);
  await page.evaluate(k=>window.__directSet(k,JSON.stringify({geography:[1]})),key('paths'));await page.locator('#apply').click();await page.getByText('Restore aborted before any confirmed changes.',{exact:false}).waitFor();assert.deepEqual(JSON.parse(await page.evaluate(k=>window.__raw(k),key('paths'))),{geography:[1]});
  const calls=await page.evaluate(()=>window.__storageCalls);assert.ok(calls.every(([,k])=>MODULES.some(m=>m.key===k)),JSON.stringify(calls.filter(([,k])=>!MODULES.some(m=>m.key===k))));
  for(const k of unrelated)assert.equal(await page.evaluate(k=>window.__raw(k),k),seed[k]);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(failedResponses,[]);assert.deepEqual(consoleErrors,[]);await page.close();
 }
 console.log('PASS',engine,'desktop/mobile: seven-module local export, actual legacy and grouped Recall media/schedules merge, explicit preview/rollback/restore, malformed reject, quota rollback, stale preflight, allowlisted keys only; zero production/network/error traffic.');
 }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
