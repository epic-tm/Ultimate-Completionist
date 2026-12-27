/* Simulate the original review's saved 327-card state in a disposable browser
   and verify additive provider expansion preserves real review schedule/history. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright'),{spawn}=require('node:child_process');
const server=spawn('python3',['tools/serve-master-review.py','--port','8791'],{stdio:'ignore'}); const base='http://127.0.0.1:8791/Ultimate-Completionist/';
const key='uc-master-recall-v1';
async function waitSaved(p,predicate){for(let i=0;i<100;i++){const value=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),key);if(value&&predicate(value))return;await new Promise(r=>setTimeout(r,100))}throw Error('Timed out waiting for actual saved Recall state')}
(async()=>{let b;try{
 const {starterCards}=await import('../master/recall/starter.mjs');
 const {articles:originalArticles}=await import('../master/knowledge/articles.js'),{guides:originalGuides}=await import('../master/knowledge/guides.js'),{articles,guides,getRecallCards}=await import('../master/knowledge/content.js');
 const m=require('../master/academics/manifest.json'),baseline=require('../master/academics/tests/baseline-content-ids.json');
 const academicIds=baseline.cardIds||baseline.recallIds;assert.ok(Array.isArray(academicIds),'Original academic card IDs must be recorded');
 const initial=new Set([...starterCards.map(c=>c.id),...originalArticles.flatMap(a=>getRecallCards(a.id).map(c=>c.id)),...originalGuides.flatMap(g=>getRecallCards(g.id).map(c=>c.id)),...academicIds]);
 const baselineGrowth=require('./master-recall-growth-baselines.json');
 const prior=new Set(baselineGrowth.cards500),prior602=new Set(baselineGrowth.cards602);assert.equal(prior.size,500);assert.equal(prior602.size,602);
 const total=starterCards.length+articles.reduce((n,a)=>n+getRecallCards(a.id).length,0)+guides.reduce((n,g)=>n+getRecallCards(g.id).length,0)+m.recallCards.length;
 await new Promise(r=>setTimeout(r,500));b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'master/recall/index.html?article=knowledge.physics.forces');await p.locator('.filter-note').waitFor();
 await p.getByRole('button',{name:'Start review'}).click();await p.getByRole('button',{name:'Show answer'}).click();await p.getByRole('button',{name:/Good/}).click();
 await waitSaved(p,s=>s.logs.length===1);
 const state=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.equal(state.cards.length,total);assert.ok(state.logs.every(l=>initial.has(l.cardId)));const reviewed=state.cards.find(c=>c.id===state.logs[0].cardId);
 const old={...state,cards:state.cards.filter(c=>initial.has(c.id))};assert.equal(old.cards.length,327,'Original review seed count');
 await p.evaluate(({key,old})=>localStorage.setItem(key,JSON.stringify(old)),{key,old});await p.reload();await p.locator('.filter-note').waitFor();
 await waitSaved(p,s=>s.cards.length===total);
 const grown=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.equal(grown.cards.length,total);assert.deepEqual(grown.logs,old.logs);assert.deepEqual(grown.cards.find(c=>c.id===reviewed.id),reviewed);for(const card of old.cards)assert.deepEqual(grown.cards.find(c=>c.id===card.id),card);
 const second={...grown,cards:grown.cards.filter(c=>prior.has(c.id))};assert.equal(second.cards.length,500,'Prior expanded seed count');
 await p.evaluate(({key,second})=>localStorage.setItem(key,JSON.stringify(second)),{key,second});await p.reload();await p.locator('.filter-note').waitFor();await waitSaved(p,s=>s.cards.length===total);
 const latest=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.deepEqual(latest.logs,second.logs);for(const card of second.cards)assert.deepEqual(latest.cards.find(c=>c.id===card.id),card);
 const third={...latest,cards:latest.cards.filter(c=>prior602.has(c.id))};assert.equal(third.cards.length,602,'135-lesson seed count');
 await p.evaluate(({key,third})=>localStorage.setItem(key,JSON.stringify(third)),{key,third});await p.reload();await p.locator('.filter-note').waitFor();await waitSaved(p,s=>s.cards.length===total);
 const final=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.deepEqual(final.logs,third.logs);for(const card of third.cards)assert.deepEqual(final.cards.find(c=>c.id===card.id),card);
 assert.deepEqual(errors,[]);console.log('PASS additive provider growth:',old.cards.length,second.cards.length,'and',third.cards.length,'→',final.cards.length,'cards; original schedules, prompts and review logs unchanged.');
}finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exit(1)});
