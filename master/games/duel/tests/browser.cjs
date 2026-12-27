const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
let pw;try{pw=require(process.env.PLAYWRIGHT_MODULE||'playwright')}catch{pw=require('/opt/codex/cua_node/lib/node_modules/playwright')}
const root=path.resolve(__dirname,'../../../..'),out=process.env.SCREENSHOT_DIR||'/tmp/uc-duel-final';fs.mkdirSync(out,{recursive:true});
const child=spawn('python',['tools/serve-duel-review.py','--port','0'],{cwd:root,stdio:['ignore','pipe','inherit']});
(async()=>{
 const url=await new Promise((resolve,reject)=>{let buf='';child.stdout.on('data',d=>{buf+=d;const m=buf.match(/http:\/\/127\.0\.0\.1:\d+\/master\/games\/duel\//);if(m)resolve(m[0])});child.on('exit',()=>reject(Error('server exited')))});
 const browser=process.env.UC_DUEL_BROWSER==='webkit'?await pw.webkit.launch({headless:true}):await pw.chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/uc-browser-bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const axe=process.env.AXE_CORE||'/tmp/uc-recall-axe/package/axe.min.js',scans=[];
 const contextA=await browser.newContext({viewport:{width:1440,height:900}}),contextB=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const a=await contextA.newPage(),b=await contextB.newPage(),errors=[];
 for(const p of [a,b]){p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());}
 const click=(p,t)=>p.getByRole('button',{name:t,exact:true}).click();
 const capture=async(p,n)=>{await p.evaluate(()=>document.fonts.ready);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n+' overflow');await p.screenshot({path:path.join(out,n+'.png'),fullPage:true})};
 const inspect=async(p,name)=>{assert.ok(fs.existsSync(axe),'Set AXE_CORE to a local axe.min.js');await p.evaluate(fs.readFileSync(axe,"utf8"));const result=await p.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));scans.push({name,violations:result.violations,incomplete:result.incomplete});};
 const head=(p,t)=>p.getByRole('heading',{name:t,exact:true}).waitFor();
 async function lobby(a,b){
  await Promise.all([a.goto(url),b.goto(url)]);await head(a,'Join a private room');await head(b,'Join a private room');
  await click(a,'Create room');await head(a,'Private lobby');
  const code=await a.locator('#invitation').innerText();assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/);
  if(!fs.existsSync(path.join(out,'desktop-room-waiting.png')))await capture(a,'desktop-room-waiting');
  await b.locator('#room-code').fill(code);await click(b,'Join room');await head(b,'Private lobby');
  await a.getByText('2 / 2 connected players · Lobby',{exact:true}).waitFor();return code
 }
 await Promise.all([a.goto(url),b.goto(url)]);
 await capture(a,'desktop-create-join');await capture(b,'mobile-create-join');await inspect(a,'desktop home');await inspect(b,'mobile home');await a.keyboard.press('Tab');assert.equal(await a.evaluate(()=>document.activeElement.textContent),'Skip to duel');await a.keyboard.press('Enter');assert.equal(await a.evaluate(()=>document.activeElement.id),'main');
 const room=await lobby(a,b);await capture(a,'desktop-two-player-lobby');await capture(b,'mobile-two-player-lobby');await inspect(a,'desktop lobby');await inspect(b,'mobile lobby');
 const ids=await Promise.all([a,b].map(p=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('uc.master.private-duel.v1')))));
 assert.notEqual(ids[0].token,ids[1].token);assert.equal(ids[0].room,ids[1].room);
 await click(a,'Ready');await a.getByRole('button',{name:'Cancel ready'}).waitFor();assert.equal(await a.locator('#view-heading').innerText(),'Private lobby');
 await click(a,'Cancel ready');await Promise.all([click(a,'Ready'),click(b,'Ready')]);await Promise.all([head(a,'Arithmetic round'),head(b,'Arithmetic round')]);
 const qfrom=p=>p.locator('#question').innerText();
 function solve(q){const [x,op,y]=q.split(' '),m=Number(x),n=Number(y);return op==='+'?m+n:op==='−'?m-n:op==='×'?m*n:m/n}
 const answer=async(p,n)=>{await p.locator('#answer').fill(String(n));await click(p,'Submit')};
 const api=async(p,action,body,token)=>p.evaluate(async({action,body,token})=>{const r=await fetch('/api/duels/v1/'+action,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});return {status:r.status,data:await r.json()}},{action,body,token});
 const invalid=await api(a,'answer',{room,round:1,answer:999},'x'.repeat(43));assert.equal(invalid.status,401);
 const wrongRound=await api(a,'answer',{room,round:0,answer:5},ids[0].token);assert.equal(wrongRound.status,409);
 const injected=await api(a,'answer',{room,round:1,answer:5,score:999},ids[0].token);assert.equal(injected.status,400);
 await capture(a,'desktop-round');await capture(b,'mobile-round');await inspect(a,'desktop round');await inspect(b,'mobile round');
 for(let i=1;i<=10;i++){
  await Promise.all([a,b].map(p=>p.getByText('Round '+i+' / 10',{exact:true}).waitFor()));
  const [qa,qb]=await Promise.all([qfrom(a),qfrom(b)]);assert.equal(qa,qb);
  const n=solve(qa);
  if(i===2){await a.reload();await head(a,'Arithmetic round');assert.equal(await qfrom(a),qa);assert.equal(await a.evaluate(()=>JSON.parse(sessionStorage.getItem('uc.master.private-duel.v1')).token),ids[0].token);}
  await Promise.all([answer(a,n),answer(b,i===10?n+1:n)]);
  if(i<10){await Promise.all([head(a,'Round complete'),head(b,'Round complete')]);if(i===1){await capture(a,'desktop-round-feedback');await capture(b,'mobile-round-feedback');}
   const duplicate=await api(a,'answer',{room,round:i,answer:n},ids[0].token);assert.equal(duplicate.status,409);
   await Promise.all([head(a,'Arithmetic round'),head(b,'Arithmetic round')]);
  }
 }
 await Promise.all([head(a,'Duel results'),head(b,'Duel results')]);
 assert.equal(await a.locator('#result-score').innerText(),'10 : 9');assert.equal(await b.locator('#result-score').innerText(),'9 : 10');
 assert.equal(await a.locator('.history tbody tr').count(),10);assert.equal(await b.locator('.history tbody tr').count(),10);
 await capture(a,'desktop-results');await capture(b,'mobile-results');await inspect(a,'desktop results');await inspect(b,'mobile results');await b.reload();await head(b,'Duel results');assert.equal(await b.locator('#result-score').innerText(),'9 : 10');
 console.log('PASS Two genuine isolated browser contexts; identical live questions; concurrent ready/answers; server-scored 10:9; reload restored player identity and completed result; unauthorized/stale/score-injection rejected; responsive screenshots');
 await Promise.all([click(a,'Back to room menu'),click(b,'Back to room menu')]);await lobby(a,b);
 await Promise.all([click(a,'Ready'),click(b,'Ready')]);await Promise.all([head(a,'Arithmetic round'),head(b,'Arithmetic round')]);
 await answer(b,solve(await qfrom(b)));await contextB.close();
 await a.getByRole('heading',{name:'Round complete',exact:true}).waitFor({timeout:26000});assert.match(await a.locator('#screen').innerText(),/No answer submitted/);
 await a.getByRole('heading',{name:'Duel ended',exact:true}).waitFor({timeout:40000});
 assert.match(await a.locator('#screen').innerText(),/disconnected.*No winner declared/s);await capture(a,'desktop-disconnected');
 await inspect(a,'desktop disconnect');fs.writeFileSync(path.join(out,'axe-results.json'),JSON.stringify(scans,null,2));assert.equal(scans.flatMap(x=>x.violations).length,0,JSON.stringify(scans.map(x=>({name:x.name,violations:x.violations.map(v=>v.id)}))));console.log('PASS '+scans.length+' axe scans, zero violations; keyboard skip navigation');assert.deepEqual(errors,[]);await browser.close();child.kill();console.log('PASS Real 20-second unanswered round timeout, second-client disconnect abandons duel; zero JavaScript errors');
})().catch(err=>{console.error(err);child.kill();process.exit(1)});
