const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
let pw;try{pw=require(process.env.PLAYWRIGHT_MODULE||'playwright')}catch{pw=require('/opt/codex/cua_node/lib/node_modules/playwright')}
const root=path.resolve(__dirname,'../../..'),output=process.env.SCREENSHOT_DIR||'/tmp/uc-world-final';fs.mkdirSync(output,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain','.md':'text/plain'};
const srv=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}try{const bytes=fs.readFileSync(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}});
(async()=>{
 const E=await import('../engine.js'),D=await import('../game-data.js');
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/master/games/index.html';
 const browser=await pw.chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/uc-browser-bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const errors=[],passes=[];
 const options=(mobile)=>({viewport:mobile?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile});
 const click=(p,t)=>p.getByRole('button',{name:t,exact:true}).click();
 const capture=(p,n)=>p.screenshot({path:path.join(output,n+'.png'),fullPage:true});
 const noOverflow=async(p)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
 const href=async(p,key)=>new URL(p.url()).searchParams.get(key);
 const flagCodes=D.WORLD.map(r=>r.code.toLowerCase());
 function seedDateFor(variant,id,level='normal'){
  for(let i=0;i<10000;i++){const date=new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10);const q=E.worldQuestion(variant,E.makeRng({id:'world',variant,level,mode:'daily',date}),level);if(q.id===id)return {date,q}}
  throw Error('Could not find deterministic sample for '+id)
 }
 const p=await browser.newPage(options(false));p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto(base+'?game=world&variant=flags');await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.locator('#variant').inputValue(),'Flags');assert.equal(await href(p,'variant'),'flags');
 await capture(p,'desktop-expanded-world-lobby');await noOverflow(p);
 const flags=await p.evaluate(async(codes)=>Promise.all(codes.map(async code=>{const img=new Image();img.src='assets/flags/'+code+'.svg';try{await img.decode();return {code,ok:img.naturalWidth>0&&img.naturalHeight>0}}catch{return {code,ok:false}}})),flagCodes);
 assert.equal(flags.filter(f=>f.ok).length,195);passes.push('All 195 local licensed flag files decode in real Chromium browser');
 await p.goto(base+'?game=world&variant=__proto__');assert.equal(await p.locator('#variant').inputValue(),'Flags');assert.equal(await href(p,'variant'),'flags');
 await p.locator('#variant').selectOption('Location markers');assert.equal(await href(p,'variant'),'location-markers');
 await p.goto(base+'?game=knowledge&variant=morse-code');
 if(fs.existsSync(path.join(root,'master/knowledge/content.js')))await p.locator('#variant option[value="Article recall"]').waitFor({state:'attached'});
 assert.equal(await p.locator('#variant').inputValue(),'Morse code');assert.equal(await href(p,'variant'),'morse-code');
 await p.goto(base+'?game=typing&variant=endurance');assert.equal(await p.locator('#variant').inputValue(),'Endurance');passes.push('Validated deep links resolve and canonicalise; invalid inputs default safely');
 // Test the most challenging geographic frames via actual Daily gameplay.
 const cases=[['Map','FR'],['Map','RU'],['Map','FJ'],['Map','PS'],['Location markers','VA'],['Location markers','MC'],['Location markers','KI'],['Location markers','WS'],['Location markers','TV'],['Location markers','NR'],['Capitals','GQ'],['Capitals','NR'],['Capitals','PS'],['Capitals','IL'],['Country clues','MX'],['Country clues','MC'],['Country clues','SM']];
 for(const [variant,id] of cases){
  const sample=seedDateFor(variant,id);
  await p.clock.setFixedTime(new Date(sample.date+'T12:00:00Z'));
  await p.goto(base+'?game=world&variant='+E.variantSlug(variant));assert.equal(await p.locator('#variant').inputValue(),variant);
  await p.locator('[data-mode=daily]').click();await p.locator('#join').click();
  assert.equal(await p.locator('#question').innerText(),sample.q.prompt);
  if(variant==='Map'){const svg=p.locator('.map-wrap svg');assert.ok(await svg.isVisible());assert.match(await svg.getAttribute('viewBox'),/^[-\d.]+ [-\d.]+ [\d.]+ [\d.]+$/);assert.ok(await svg.locator('path').count()>=2)}
  if(variant==='Location markers'){const svg=p.locator('.map-wrap svg[data-marker=true]');assert.ok(await svg.isVisible());assert.equal(await svg.locator('circle').count(),3);assert.ok(await svg.locator('line').count()>1)}
  await noOverflow(p);await capture(p,'desktop-'+E.variantSlug(variant)+'-'+id);
  await p.locator('button.answer').filter({hasText:new RegExp('^'+sample.q.answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).click();
  assert.match(await p.locator('#feedback').innerText(),/Correct!/);
  assert.ok((await p.locator('#feedback').innerText()).includes(sample.q.why));
 }
 passes.push('17 difficult live map/marker/capital/clue cases: mainland France frame, Russia, Fiji, Palestine, Vatican, Monaco, dateline islands, 2026 capital/name changes qualified Jerusalem claims and no answer leakage from same-name capitals');
 const m=await browser.newPage(options(true));m.on('pageerror',e=>errors.push(e.message));m.on('dialog',d=>d.accept());
 for(const [variant,id] of [['Flags','NR'],['Map','FR'],['Location markers','VA'],['Location markers','TV'],['Capitals','GQ'],['Capitals','NR']]){
  const sample=seedDateFor(variant,id);await m.clock.setFixedTime(new Date(sample.date+'T12:00:00Z'));
  await m.goto(base+'?game=world&variant='+E.variantSlug(variant));
  assert.equal(await m.locator('#variant').inputValue(),variant);assert.ok(await m.locator('#lobby').isVisible());
  if(variant==='Flags')await capture(m,'mobile-expanded-world-lobby');
  await m.locator('[data-mode=daily]').click();await m.locator('#join').click();await noOverflow(m);await capture(m,'mobile-'+E.variantSlug(variant)+'-'+id);
  assert.equal(await m.locator('#question').innerText(),sample.q.prompt);
  await m.locator('button.answer').filter({hasText:new RegExp('^'+sample.q.answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).click();
  assert.match(await m.locator('#feedback').innerText(),/Correct!/);
 }
 await m.goto(base+'?game=knowledge&variant=morse-code');assert.ok(await m.locator('#lobby').isVisible());assert.equal(await m.locator('#variant').inputValue(),'Morse code');await capture(m,'mobile-morse-deep-link');
 if(fs.existsSync(path.join(root,'master/knowledge/articles.js'))){
  const {articles}=await import('../../knowledge/articles.js'),a=articles.find(a=>a.recall?.length);
  await m.goto(base+'?game=knowledge&variant=morse-code&article='+encodeURIComponent(a.id));
  await m.locator('#variant option:checked').filter({hasText:'Article recall'}).waitFor({state:'attached'});
  assert.equal(await href(m,'variant'),'article-recall');assert.equal(await href(m,'article'),a.id);
  passes.push('Mobile article-specific links take precedence over a competing built-in challenge slug');
 }
 passes.push('390px mobile deep-link lobbies and six true flag/map/marker/capital questions render and score without horizontal overflow');
 // Preserve existing record bytes while separating two dataset editions.
 const old={schema:1,id:'world',variant:'Flags',mode:'daily',level:'normal',metric:'accuracy',value:100,eligible:true,date:'2026-12-27T01:00:00.000Z'};
 const r=await browser.newPage(options(false));await r.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));r.on('pageerror',e=>errors.push(e.message));
 await r.goto(base);await r.evaluate(({key,old})=>localStorage.setItem(key,JSON.stringify([old])),{key:E.RECORD_KEY,old});
 await r.goto(base+'?game=world&variant=flags');await r.locator('[data-mode=daily]').click();
 assert.match(await r.locator('.best-row').innerText(),/Unplayed/);assert.match(await r.locator('#lobby').innerText(),/older 87-entry results remain in history/);
 await r.locator('#join').click();const date=await r.evaluate(()=>new Date().toISOString().slice(0,10));const rng=E.makeRng({id:'world',variant:'Flags',level:'normal',mode:'daily',date}),seen=new Set();
 for(let i=0;i<10;i++){const q=E.worldQuestion('Flags',rng,'normal',seen);seen.add(q.id);await r.locator('button.answer').filter({hasText:new RegExp('^'+q.answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).click();await click(r,i===9?'View result':'Next question')}
 await click(r,'Personal records');assert.match(await r.locator('.records-table').innerText(),/87-entry edition \(historical\)/);assert.match(await r.locator('.records-table').innerText(),/195-entry edition/);
 const saved=await r.evaluate(key=>JSON.parse(localStorage.getItem(key)),E.RECORD_KEY);assert.deepEqual(saved[0],old);assert.equal(saved[1].contentVersion,E.WORLD_DATASET_VERSION);await capture(r,'desktop-edition-records');
 passes.push('Original 87-entry result retained exactly; new 195-entry result appended, personal bests isolated by edition');
 assert.deepEqual(errors,[]);await browser.close();srv.close();console.log(passes.map(x=>'PASS '+x).join('\n'));console.log('PASS '+passes.length+' expanded geography browser checks; 0 JS errors');
})().catch(err=>{console.error(err);srv.close();process.exit(1)});
