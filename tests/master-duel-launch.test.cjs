const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{chromium}=require('playwright');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let server,b;const lines=[];try{
 server=spawn('python3',['tools/serve-master-review.py','--port','0','--duels'],{stdio:['ignore','pipe','ignore']});server.stdout.setEncoding('utf8');let partial='';server.stdout.on('data',chunk=>{partial+=chunk;let i;while((i=partial.indexOf('\n'))!==-1){lines.push(partial.slice(0,i));partial=partial.slice(i+1)}});
 for(let i=0;i<100&&!lines.some(x=>x.startsWith('http://127.0.0.1:'));i++)await wait(100);
 const base=lines.find(x=>x.startsWith('http://127.0.0.1:'));const duel=lines.find(x=>x.startsWith('Private local duel: '))?.slice('Private local duel: '.length);assert.ok(base&&duel,lines.join('\n'));
 const status=await fetch(base.replace('index.html','duel-status.json')).then(r=>r.json());assert.deepEqual(status,{available:true,url:duel});
 const health=new URL('/api/duels/v1/health',duel);assert.deepEqual(await fetch(health).then(r=>r.json()),{service:'uc-private-duel',version:1,scope:'loopback-review'});
 b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),page=await ctx.newPage();await page.goto(base.replace('index.html','games/index.html'));const link=page.getByRole('link',{name:'Open local private duel'});await link.waitFor();assert.equal(await link.getAttribute('href'),duel);assert.equal(await link.getAttribute('rel'),'noopener noreferrer');
 const [newTab]=await Promise.all([ctx.waitForEvent('page'),link.click()]);await newTab.waitForLoadState();assert.ok(newTab.url().startsWith(duel));await newTab.locator('h1').waitFor();
 await ctx.close();server.kill('SIGTERM');await new Promise(r=>server.once('exit',r));server=null;
 for(let i=0;i<20;i++){try{await fetch(health);await wait(100)}catch{console.log('PASS combined launcher: opted-in child verified, link opened actual local duel, parent stop removed service.');return}}
 throw Error('Child service still running after parent stop');
}finally{await b?.close();if(server)server.kill('SIGTERM')}})().catch(e=>{console.error(e);process.exit(1)});
