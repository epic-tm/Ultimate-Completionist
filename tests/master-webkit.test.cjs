/* Engine-specific smoke, not a physical iPhone test. Linux headless WPE WebKit
   with a Playwright iPhone viewport/touch/UA when mobile is selected. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{webkit,devices}=require('playwright');
const server=spawn('python3',['tools/serve-master-review.py','--port','8791'],{stdio:'ignore'}); const base='http://127.0.0.1:8791/Ultimate-Completionist/';
const output=process.env.UC_WEBKIT_SHOTS||'/tmp/uc-webkit-shots';fs.mkdirSync(output,{recursive:true});
(async()=>{let b;try{await new Promise(r=>setTimeout(r,500));b=await webkit.launch({headless:true});
for(const name of ['desktop','mobile']){
 const options=name==='mobile'?{...devices['iPhone 13'],deviceScaleFactor:1}:{viewport:{width:1440,height:900},deviceScaleFactor:1};
 const context=await b.newContext(options),p=await context.newPage(),errors=[],external=[],bad=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base)&&!r.url().includes('favicon.ico'))bad.push(r.url()+' '+r.status())});
 await p.route('**/*',r=>{if(r.request().url().startsWith(base)||r.request().url().startsWith('data:')||r.request().url().startsWith('blob:'))return r.continue();external.push(r.request().url());return r.abort()});
 async function shot(id){await p.evaluate(()=>document.fonts.ready);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' '+id+' horizontal overflow');await p.screenshot({path:path.join(output,name+'-'+id+'.png')})}
 await p.goto(base+'master/index.html');await p.locator('.station').first().waitFor();await shot('hub');
 await p.goto(base+'master/trails.html?path=morse');await p.locator('#step-list li').first().waitFor();assert.equal(await p.locator('#path-title').innerText(),'Morse code');await p.locator('#step-list input[type=checkbox]').first().check();assert.equal(await p.locator('.progress-track').getAttribute('aria-valuenow'),'1');await p.reload();assert.ok(await p.locator('#step-list input[type=checkbox]').first().isChecked());await shot('paths');
 await p.goto(base+'master/knowledge/index.html?article=knowledge.physics.forces');await p.locator('.cover-head h2').waitFor();assert.match(await p.locator('.cover-head h2').innerText(),/Newton/i);await shot('encyclopedia');
 await p.getByRole('link',{name:'Explore prerequisite map'}).click();await p.locator('#focus-node .graph-node').waitFor();await p.waitForFunction(()=>document.querySelectorAll('#map-lines path').length>0);await shot('topic-graph');await p.locator('#open-article').click();await p.locator('.cover-head h2').waitFor();
 await p.getByRole('link',{name:'Study in Recall'}).click();await p.locator('.filter-note').waitFor();assert.equal(new URL(p.url()).searchParams.get('article'),'knowledge.physics.forces');await p.getByRole('button',{name:'Start review'}).click();await p.getByRole('button',{name:'Show answer'}).click();await shot('recall');await p.getByRole('button',{name:/Good/}).click();await p.locator('#status').waitFor();
 await p.goto(base+'master/knowledge/index.html?guide=skill.running');await p.locator('.cover-head h2').waitFor();assert.match(await p.locator('.cover-head h2').innerText(),/Distance running/i);await shot('handbook');
 await p.goto(base+'master/academics/index.html?topic=lc2028%3Aphysics%3Aacceleration');await p.locator('#ac-body h2').waitFor();assert.match(await p.locator('#ac-body h2').innerText(),/Acceleration/i);await shot('academics');
 await p.goto(base+'master/games/index.html?game=world');await p.locator('#lobby').waitFor({state:'visible'});await shot('minigames');await p.locator('#join').click();await p.locator('#question').waitFor({state:'visible'});await shot('world-game');
 await p.goto(base+'master/atlas.html?achievement=physical%2Fp-run1');const f=p.frameLocator('#achievement-atlas');await f.locator('#milestoneTitle').waitFor({state:'visible'});assert.match(await f.locator('#milestoneTitle').innerText(),/First Steps/);await shot('atlas-detail');
 await f.locator('#guideBtn').click();await p.locator('.cover-head h2').waitFor();assert.match(await p.locator('.cover-head h2').innerText(),/Distance running/i);
 await p.goto(base+'index.html#dashboard');await p.waitForFunction(()=>typeof window.ucMasterOpen==='function');await p.locator('#quests:not([inert])[aria-hidden=false]').waitFor({state:'visible'});await p.getByText('Daily quests',{exact:true}).waitFor();await shot('dailies');
 await p.goto(base+'index.html#profile');await p.locator('#profile:not([inert])[aria-hidden=false]').waitFor({state:'visible'});await p.locator('#profile h1').waitFor();await shot('profile');
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);assert.ok(!external.some(r=>r.includes('supabase.co')),'Production network attempt');
 console.log('PASS WebKit',name,': hub, path persistence, Encyclopedia → Recall review, Handbook, Academy, playable World Explorer, atlas → Handbook, Dailies and Profile; no local 4xx/page errors/production requests.');await context.close();
}
}finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exit(1)});
