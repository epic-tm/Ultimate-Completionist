/* Simulate the original review's saved 327-card state in a disposable browser
   and verify additive provider expansion preserves real review schedule/history. */
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright'),{spawn}=require('node:child_process');
const server=spawn('python3',['tools/serve-master-review.py','--port','8791'],{stdio:'ignore'}); const base='http://127.0.0.1:8791/Ultimate-Completionist/';
const key='uc-master-recall-v1';
async function waitSaved(p,predicate){for(let i=0;i<100;i++){const value=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),key);if(value&&predicate(value))return;await new Promise(r=>setTimeout(r,100))}throw Error('Timed out waiting for actual saved Recall state')}
(async()=>{let b;try{
 const {starterCards}=await import('../master/recall/starter.mjs');
 const {articles,guides,getRecallCards}=await import('../master/knowledge/content.js');
 const m=require('../master/academics/manifest.json'),baselineGrowth=require('./master-recall-growth-baselines.json');
 const baselines=Object.entries(baselineGrowth).map(([name,ids])=>{const count=Number(name.replace('cards','')),set=new Set(ids);assert.equal(set.size,count);return {count,set}}).sort((a,b)=>a.count-b.count);
 const initial=baselines[0].set;assert.equal(initial.size,327);
 const total=starterCards.length+articles.reduce((n,a)=>n+getRecallCards(a.id).length,0)+guides.reduce((n,g)=>n+getRecallCards(g.id).length,0)+m.recallCards.length;
 await new Promise(r=>setTimeout(r,500));b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'master/recall/index.html?article=knowledge.physics.forces');await p.locator('.filter-note').waitFor();
 await p.getByRole('button',{name:'Start review'}).click();await p.getByRole('button',{name:'Show answer'}).click();await p.getByRole('button',{name:/Good/}).click();
 await waitSaved(p,s=>s.logs.length===1);
 const state=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.equal(state.cards.length,total);assert.ok(state.logs.every(l=>initial.has(l.cardId)));const reviewed=state.cards.find(c=>c.id===state.logs[0].cardId);
 let current=state;
 for(const {count,set} of baselines){
  const old={...current,cards:current.cards.filter(c=>set.has(c.id))};assert.equal(old.cards.length,count,'Earlier review seed count');
  await p.evaluate(({key,old})=>localStorage.setItem(key,JSON.stringify(old)),{key,old});await p.reload();await p.locator('.filter-note').waitFor();await waitSaved(p,s=>s.cards.length===total);
  current=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.equal(current.cards.length,total);assert.deepEqual(current.logs,old.logs);assert.deepEqual(current.cards.find(c=>c.id===reviewed.id),reviewed);for(const card of old.cards)assert.deepEqual(current.cards.find(c=>c.id===card.id),card);
 }
 assert.deepEqual(errors,[]);console.log('PASS additive provider growth:',baselines.map(x=>x.count).join(', '),'→',current.cards.length,'cards; original schedules, prompts and review logs unchanged.');
}finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exit(1)});
