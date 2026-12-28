const assert=require('node:assert/strict'),{chromium}=require('playwright'),{spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const audit=require('../docs/master/achievement-candidate-audit.json'),expectedCount=audit.auditCount+audit.candidateCount;
const server=spawn('python3',['tools/serve-master-review.py','--port','8791'],{stdio:'ignore'}); const base='http://127.0.0.1:8791/Ultimate-Completionist/';
(async()=>{let b;try{await new Promise(r=>setTimeout(r,500));b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
for(const size of [{width:1440,height:900},{width:390,height:844}]){
 const p=await b.newPage({viewport:size,isMobile:size.width<500,hasTouch:size.width<500,deviceScaleFactor:1}),errors=[],external=[],bad=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))bad.push(r.url()+' '+r.status())});
 await p.route('**/*',r=>{if(r.request().url().startsWith(base)||r.request().url().startsWith('data:')||r.request().url().startsWith('blob:'))return r.continue();external.push(r.request().url());return r.abort()});
 await p.goto(base+'master/index.html');await p.locator('.station').first().waitFor();
 for(const h of await p.locator('.station').evaluateAll(a=>a.map(e=>e.href))){assert.ok(h.startsWith(base));const r=await p.request.get(h.split('#')[0]);assert.equal(r.status(),200,h)}
 // Academics actual lesson → topic recall (2 linked cards) → hub resume → direct Dailies route.
 await p.goto(base+'master/academics/index.html?topic=lc2028%3Aphysics%3Aacceleration');await p.locator('h2:has-text("Acceleration")').waitFor();
 await p.locator('.ac-links a[href*="recall/index.html?topic"]').click();await p.locator('.filter-note').waitFor();assert.equal(new URL(p.url()).searchParams.get('topic'),'lc2028:physics:acceleration');assert.match(await p.locator('.filter-note').innerText(),/Acceleration/i);assert.ok(parseInt(await p.locator('#list-count').innerText())>=2);
 await p.locator('.back').click();await p.locator('#resume-list a').first().waitFor();assert.ok((await p.locator('#resume-list a').first().innerText()).includes('Recall'));
 // A real geography trail contains six independently resolvable destinations.
 await p.goto(base+'master/trails.html?path=geography');
 assert.equal(await p.locator('#step-list li').count(),6);
 for(const href of await p.locator('#step-list a').evaluateAll(a=>a.map(e=>e.href))){const r=await p.request.get(href.split('#')[0]);assert.equal(r.status(),200,href)}
 await p.locator('#step-list a').nth(1).click();await p.waitForURL(/knowledge\/index\.html/);await p.locator('.cover-head h2').waitFor();assert.match(await p.locator('.cover-head h2').innerText(),/Latitude|longitude/i);assert.ok(p.url().includes('knowledge.geography.coordinates'));
 // Guide-linked universal Recall must actually contain cards, not an empty filter.
 await p.goto(base+'master/recall/index.html?guide=skill.geography');await p.locator('.filter-note').waitFor();assert.equal(new URL(p.url()).searchParams.get('guide'),'skill.geography');assert.match(await p.locator('.filter-note').innerText(),/geography/i);assert.ok(parseInt(await p.locator('#list-count').innerText())>=1);
 // Achievement deep link chooses the requested existing ID and sends its View Guide to Handbook.
 await p.goto(base+'master/atlas.html?achievement=intellectual%2Fi-flags50');const f=p.frameLocator('#achievement-atlas');
 await f.locator('#milestoneTitle').waitFor({state:'visible'});assert.match(await f.locator('#milestoneTitle').innerText(),/Standard Bearer/i);assert.ok((await f.locator('#count').innerText()).includes(String(expectedCount)));
 await f.locator('#benchmarkBtn').waitFor({state:'visible'});assert.match(await f.locator('#benchmarkBtn').innerText(),/unverified/i);await f.locator('#benchmarkBtn').click();await p.locator('#protocolTitle').filter({hasText:'Standard Bearer'}).waitFor();assert.match(await p.locator('#protocolTitle').innerText(),/Standard Bearer/i);
 await p.goto(base+'master/atlas.html?achievement=physical%2Fp-reflex');await f.locator('#benchmarkBtn').waitFor({state:'visible'});assert.match(await f.locator('#benchmarkBtn').innerText(),/Observer protocol/i);
 await p.goto(base+'master/atlas.html?achievement=intellectual%2Fi-flags50');await f.locator('#milestoneTitle').waitFor({state:'visible'});
 await f.locator('#guideBtn').click();await p.waitForURL(/knowledge\/index\.html/);assert.ok(p.url().includes('mode=handbook'));await p.locator('.cover-head h2').waitFor();assert.match(await p.locator('.cover-head h2').innerText(),/World geography/i);
 // A released technical achievement now opens its exact specialist guide and new honest benchmark.
 await p.goto(base+'master/atlas.html?achievement=technical%2Ft-database');await f.locator('#milestoneTitle').filter({hasText:'Relational Thinking'}).waitFor();await f.locator('#guideBtn').click();await p.locator('.cover-head h2').filter({hasText:'Relational database design and SQL'}).waitFor();assert.ok(p.url().includes('skill.relational-database')||p.url().includes('t-database'));
 await p.goto(base+'master/atlas.html?achievement=technical%2Ft-database');await f.locator('#benchmarkBtn').waitFor({state:'visible'});await f.locator('#benchmarkBtn').click();await p.locator('#protocolTitle').filter({hasText:'Relational Thinking'}).waitFor();assert.match(await p.locator('.intro-lead').innerText(),/No verification/);
 // Games entry opens true single-player lobby; Knowledge Arena can receive article.
 await p.goto(base+'master/games/index.html?game=world');await p.locator('#server-list').waitFor({state:'attached'});await p.locator('#lobby').waitFor({state:'visible'});assert.ok((await p.locator('#lobby').innerText()).includes('World Explorer'));
 await p.goto(base+'master/games/index.html?game=knowledge&article=knowledge.geography.coordinates');await p.locator('#variant option:checked').filter({hasText:'Article recall'}).waitFor({state:'attached'});
 // A newly linked real Strategy Arena game is discoverable via the chess guide and path.
 await p.goto(base+'master/knowledge/index.html?mode=handbook&entry=skill.chess');await p.locator('.cover-head h2').filter({hasText:'Chess'}).waitFor();await p.getByRole('link',{name:'Strategy Arena',exact:true}).click();await p.locator('#lobby h2').filter({hasText:'Strategy Arena'}).waitFor();await p.getByRole('button',{name:'Play Strategy Arena'}).click();await p.locator('#question').waitFor();assert.ok(p.url().includes('games/strategy/index.html'));
 await p.goto(base+'master/trails.html?path=chess');await p.getByRole('link',{name:'Open chess practice'}).click();await p.locator('#lobby h2').filter({hasText:'Strategy Arena'}).waitFor();assert.match(await p.locator('#variant option:checked').innerText(),/Mate in one/i);
 await p.goto(base+'master/index.html');await p.getByRole('link',{name:/Today: next learning/}).click();await p.locator('h1').filter({hasText:'Today'}).waitFor();await p.goto(base+'master/index.html');await p.getByRole('link',{name:/Back up learning records/}).click();await p.locator('h1').filter({hasText:'Learning Records'}).waitFor();
 // Verify dashboard launch routes preserve specific targets and never contact production.
 await p.goto(base+'index.html#dashboard');await p.waitForFunction(()=>typeof window.ucMasterOpen==='function');
 await p.evaluate(()=>window.ucMasterOpen('recall','lc2028:physics:acceleration'));await p.locator('.filter-note').waitFor();assert.ok(p.url().includes('topic=lc2028%3Aphysics%3Aacceleration'));
 assert.deepEqual(errors,[]);assert.ok(!external.some(r=>r.includes('supabase.co')),'Production network attempt: '+external.join(', '));
 // Optional provider lookups on a feature branch can 404; integrated root must have all assets.
 assert.deepEqual(bad.filter(x=>!x.includes('favicon.ico')),[]);console.log('PASS integrated',size.width,'Academics → Recall → resume; trail → Encyclopedia; guide cards; atlas details → Handbook; games; Dailies route; no production traffic.');
 await p.close();
}
}finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exit(1)});
