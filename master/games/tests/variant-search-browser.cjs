const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),{spawn}=require('node:child_process');
const index=require('../../search-index.json'),port=8829,base='http://127.0.0.1:'+port+'/Ultimate-Completionist/master/';
const server=spawn('python3',['tools/serve-master-review.py','--port',String(port)],{stdio:'ignore'});
(async()=>{let b;try{
 const {GAMES}=await import('../game-data.js'),{variantSlug}=await import('../engine.js');
 const rows=index.filter(r=>r.type==='game'&&r.href.includes('&variant='));
 assert.equal(rows.length,GAMES.reduce((n,g)=>n+g.variants.length,0));
 await new Promise(r=>setTimeout(r,500));
 b=process.env.UC_VARIANT_BROWSER==='webkit'?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const p=await b.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500}),errors=[],external=[];
  p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))external.push(r.url())});
  for(const g of GAMES)for(const [name] of g.variants){
   const slug=variantSlug(name),entry=rows.find(x=>x.id==='game:'+g.id+':'+slug);assert.ok(entry);
   await p.goto(base+entry.href);await p.locator('#lobby').waitFor({state:'visible'});
   assert.equal(await p.locator('#variant').inputValue(),name);
   assert.equal(new URL(p.url()).searchParams.get('game'),g.id);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),entry.id+' horizontal overflow');
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('PASS',viewport.width,rows.length,'indexed actual minigame variant destinations; exact selected lobby, no page/traffic/width errors');await p.close();
 }
}finally{await b?.close();server.kill()}})().catch(e=>{console.error(e);process.exit(1)});
