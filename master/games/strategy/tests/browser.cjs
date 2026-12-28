const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
let pw;try{pw=require(process.env.PLAYWRIGHT_MODULE||'playwright')}catch{pw=require('/opt/codex/cua_node/lib/node_modules/playwright')}
const root=path.resolve(__dirname,'../../../..'),out=process.env.SCREENSHOT_DIR||'/tmp/uc-strategy-chromium';fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain','.md':'text/plain'};
const srv=http.createServer((req,res)=>{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');const bytes=fs.readFileSync(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}});
(async()=>{
 const E=await import('../engine.mjs');await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/master/games/',url=base+'strategy/index.html';
 const browser=process.env.UC_STRATEGY_BROWSER==='webkit'?await pw.webkit.launch({headless:true}):await pw.chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/uc-browser-bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const axe=process.env.AXE_CORE||'/tmp/uc-recall-axe/package/axe.min.js';assert.ok(fs.existsSync(axe));const scans=[],errors=[],passes=[];
 const options=mobile=>({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
 const desktop=await browser.newPage(options(false)),mobile=await browser.newPage(options(true));
 for(const p of [desktop,mobile]){await p.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept())}
 const click=(p,t)=>p.getByRole('button',{name:t,exact:true}).click();
 const square=(p,s)=>p.locator('[data-square="'+s+'"]');
 const shot=async(p,name)=>{await p.evaluate(()=>document.fonts.ready);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');await p.screenshot({path:path.join(out,name+'.png'),fullPage:true})};
 const inspect=async(p,name)=>{await p.evaluate(fs.readFileSync(axe,'utf8'));const result=await p.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));scans.push({name,violations:result.violations,incomplete:result.incomplete})};
 const settings=async(p,variant,level='foundation',mode='daily')=>{await p.goto(url+'?variant='+variant+'&level='+level+'&mode='+mode+'&start=1');await p.locator('#question').waitFor();return {variant,level,mode,date:await p.evaluate(()=>new Date().toISOString().slice(0,10))}};
 const typed=async(p,u)=>{await p.locator('#move-input').fill(u);await click(p,'Move')};
 const boardMove=async(p,u)=>{await square(p,u.slice(0,2)).click();await square(p,u.slice(2,4)).click();if(u.length===5)await click(p,E.PIECE_NAMES[u[4]])};
 async function run(p,variant,level,{length=10,mobileMode=false,wrongIndex=-1}={}){
  const set=await settings(p,variant,level),seed=E.newSeed(set,set.date);let correct=0;
  for(let i=0;i<length;i++){
   const q=E.questionFor(variant,level,seed,i);assert.equal(await p.locator('#question').innerText(),q.question);
   if(i===0){await shot(p,(mobileMode?'mobile':'desktop')+'-'+variant);await inspect(p,(mobileMode?'mobile':'desktop')+' '+variant)}
   if(variant==='coordinates'){
    assert.equal(await p.locator('.board .file').count(),0);assert.equal(await p.locator('.board .square').first().getAttribute('data-square'),q.orientation==='w'?'a8':'h1');
    if(i===0&&!mobileMode){const first=p.locator('.board .square').first();await first.focus();await p.keyboard.press('ArrowRight');assert.equal(await p.evaluate(()=>document.activeElement.dataset.square),q.orientation==='w'?'b8':'g1')}
    const target=i===wrongIndex?E.SQUARES.find(s=>s!==q.square):q.square;await square(p,target).click();
   }else if(variant==='square-colours'){
    await click(p,i===wrongIndex?q.choices.find(x=>x!==q.answer):q.answer)
   }else if(variant==='attack-map'){
    if(i%2===0){for(const s of q.answer)await square(p,s).click();}
    else{await p.locator('#square-list').fill(q.answer.join(','));await click(p,'Select');}
    if(i===0){await shot(p,(mobileMode?'mobile':'desktop')+'-attack-selection');}
    if(i===wrongIndex){await square(p,q.answer[0]).click()}
    await click(p,'Check attack map');
   }else{
    if(i===0){await typed(p,'zzzz');assert.match(await p.locator('#answer-error').innerText(),/legal move/)}
    const u=q.puzzle.solution.move;
    if(i===wrongIndex){const b=new E.Chess(q.fen),wrong=b.moves({verbose:true}).map(E.toUci).find(x=>x!==u);assert.ok(wrong);await typed(p,wrong)}
    else{
     if(i%2===0)await boardMove(p,u);else await typed(p,u);
     if(q.depth===2){const reply=E.chooseDefense(q.puzzle,seed,i);assert.ok(await p.evaluate(()=>document.activeElement.id==='move-input'||document.activeElement.hasAttribute('data-square')),'focus after defensive reply');assert.match(await p.locator('#move-line').innerText(),new RegExp(reply.san.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));if(i===0||(mobileMode&&i===1)){await shot(p,(mobileMode?'mobile':'desktop')+'-mate-in-two-defense');await inspect(p,(mobileMode?'mobile':'desktop')+' mate-in-two defense')}await typed(p,reply.mates[0].move)}
    }
   }
   if(i===wrongIndex){assert.match(await p.locator('.feedback').innerText(),/Not quite/);if(i===0)await shot(p,(mobileMode?'mobile':'desktop')+'-'+variant+'-correction')}
   else{assert.match(await p.locator('.feedback').innerText(),/Correct!/);correct++}
   if(i===0&&(q.depth||variant==='attack-map'||variant==='coordinates')){await shot(p,(mobileMode?'mobile':'desktop')+'-'+variant+'-feedback');await inspect(p,(mobileMode?'mobile':'desktop')+' '+variant+' feedback');}
   if(i<length-1||length===10)await p.locator('#next-question').click()
  }
  if(length===10){assert.equal(await p.locator('#result-score').innerText(),correct+' / 10');await shot(p,(mobileMode?'mobile':'desktop')+'-'+variant+'-result');}
 }
 await desktop.goto(base+'index.html?game=strategy&variant=mate-in-two');await desktop.locator('#variant').waitFor();assert.equal(await desktop.locator('.server-row').count(),8);assert.equal(await desktop.locator('#variant').inputValue(),'Mate in two');await shot(desktop,'desktop-integrated-server-browser');await inspect(desktop,'desktop integrated lobby');await desktop.locator('[data-mode=daily]').click();await desktop.locator('#join').click();await desktop.locator('#question').waitFor();assert.match(desktop.url(),/strategy\/index.html/);assert.match(await desktop.locator('#question').innerText(),/Mate in 2/);passes.push('eighth genuine Minigames row launches selected daily tactic');
 await desktop.goto(url);await shot(desktop,'desktop-strategy-lobby');await inspect(desktop,'desktop configuration');await mobile.goto(url);await shot(mobile,'mobile-strategy-lobby');await inspect(mobile,'mobile configuration');
 await desktop.evaluate(()=>localStorage.setItem('uc.master.games.v1','[{"existing":true}]'));
 for(const v of E.variants){await run(desktop,v.id,'foundation',{wrongIndex:v.id==='square-colours'?0:-1});passes.push('10 real desktop '+v.name+' questions played and scored')}
 assert.equal(await desktop.evaluate(()=>localStorage.getItem('uc.master.games.v1')),'[{"existing":true}]');
 await click(desktop,'View strategy records');assert.equal(await desktop.locator('.history tbody tr').count(),5);await shot(desktop,'desktop-strategy-records');await inspect(desktop,'desktop records');
 await desktop.goto(base+'index.html?game=strategy&variant=coordinates');await desktop.locator('#variant').waitFor();assert.match(await desktop.locator('[data-game=strategy]').innerText(),/10\/10 correct/);await desktop.locator('#show-records').click();assert.match(await desktop.locator('#record-page').innerText(),/Strategy Arena records/);passes.push('isolated strategy records preserved other game bytes; main lobby/history reflect real results');
 await settings(desktop,'coordinates','foundation','practice');for(let i=0;i<10;i++){const text=await desktop.locator('#question').innerText();const m=text.match(/Select ([a-h][1-8])/);assert.ok(m);await square(desktop,m[1]).click();await desktop.locator('#next-question').click()}assert.equal(await desktop.locator('#result-score').innerText(),'10 / 10');passes.push('fresh random Practice mode played 10 questions and recorded 10/10');
 await mobile.goto(base+'index.html?game=strategy&variant=coordinates');await mobile.locator('#variant').waitFor();await shot(mobile,'mobile-integrated-lobby');await inspect(mobile,'mobile integrated lobby');await mobile.locator('[data-level=challenge]').click();await mobile.locator('[data-mode=daily]').click();await mobile.locator('#join').click();await mobile.locator('#question').waitFor();assert.match(mobile.url(),/strategy\/index.html/);
 for(const v of E.variants){await run(mobile,v.id,'challenge',{mobileMode:true,wrongIndex:v.id==='mate-in-two'?0:-1});passes.push('10 real mobile Challenge '+v.name+' questions played and scored')}
 await mobile.goto(url+'?variant=coordinates&mode=daily&level=challenge&start=1');await mobile.locator('#question').waitFor();const bounds=await mobile.locator('.square').first().boundingBox();assert.ok(bounds.width>=44&&bounds.height>=44,JSON.stringify(bounds));
 await mobile.goto(url+'?variant=unknown&mode=garbage&level=bad');assert.equal(await mobile.locator('#variant').inputValue(),'coordinates');assert.equal(await mobile.locator('#mode').inputValue(),'practice');assert.equal(await mobile.locator('#level').inputValue(),'foundation');
 await mobile.goto(url+'?variant=square-colours&mode=unlimited&level=foundation&start=1');await mobile.locator('#question').waitFor();await click(mobile,'Dark');await click(mobile,'Finish practice');assert.match(await mobile.locator('#result-score').innerText(),/\/ 1/);await shot(mobile,'mobile-unlimited-result');await inspect(mobile,'mobile result');passes.push('390px board 44px cells; malformed route defaults; Unlimited real one-question result');
 const compact=await browser.newPage({viewport:{width:320,height:680},isMobile:true,hasTouch:true,deviceScaleFactor:1});compact.on('pageerror',e=>errors.push(e.message));await compact.goto(url+'?variant=mate-in-one&mode=daily&start=1');await compact.locator('#question').waitFor();await shot(compact,'compact-mobile-tactic');assert.ok((await compact.locator('#move-input').boundingBox()).height>=44);await compact.close();
 fs.writeFileSync(path.join(out,'axe-results.json'),JSON.stringify(scans,null,2));assert.equal(scans.flatMap(x=>x.violations).length,0,JSON.stringify(scans.map(x=>[x.name,x.violations.map(v=>v.id)])));assert.deepEqual(errors,[]);
 console.log(passes.map(t=>'PASS '+t).join('\n'));console.log('PASS '+scans.length+' axe scans, zero violations; '+passes.length+' grouped functional checks; zero JS errors');await browser.close();srv.close();
})().catch(err=>{console.error(err);srv.close();process.exit(1)});
