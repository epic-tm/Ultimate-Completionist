const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
let pw;try{pw=require(process.env.PLAYWRIGHT_MODULE||'playwright')}catch{pw=require('/opt/codex/cua_node/lib/node_modules/playwright')}
const root=path.resolve(__dirname,'../../..');
const baseFiles=path.join(root,'master/knowledge/articles.js');
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
const srv=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}try{const bytes=fs.readFileSync(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}});
(async()=>{
 assert.ok(fs.existsSync(baseFiles),'Requires the actual Encyclopedia article module in the integrated checkout');
 const {articles}=await import('../../knowledge/articles.js'),a=articles.find(x=>x.recall?.length);
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browser=await pw.chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/uc-browser-bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const output=process.env.SCREENSHOT_DIR||'/tmp/uc-games-final',errors=[];
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  const p=await browser.newPage({viewport,deviceScaleFactor:1});p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+srv.address().port+'/master/games/index.html?game=knowledge&article='+encodeURIComponent(a.id));
  await p.locator('#variant option:checked').filter({hasText:'Article recall'}).waitFor({state:'attached'});
  await p.locator('#join').click();const q=await p.locator('#question').innerText();assert.ok(a.recall.some(x=>x.question===q));
  await p.getByRole('button',{name:'Reveal answer',exact:true}).click();
  assert.equal(await p.locator('#feedback a').getAttribute('href'),'../knowledge/index.html?article='+encodeURIComponent(a.id));
  assert.ok((await p.locator('#feedback').innerText()).includes(a.recall.find(x=>x.question===q).answer));
  await p.screenshot({path:path.join(output,name+'-article-recall.png'),fullPage:true});
  await p.getByRole('button',{name:'I recalled it',exact:true}).click();
  await p.getByRole('button',{name:'Reveal answer',exact:true}).click();
  await p.getByRole('button',{name:'Needs review',exact:true}).click();
  assert.equal(await p.locator('#result-score').innerText(),'50%');
  assert.match(await p.locator('.score-board').innerText(),/NOT A RECORD/);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.ok(await p.locator('.related-links a[href^="../atlas.html?achievement="]').count()>0);
  await p.close();console.log('PASS '+name+' actual article-specific recall, source link, self-score and achievement deep links');
 }
 assert.deepEqual(errors,[]);await browser.close();srv.close();
})().catch(err=>{console.error(err);srv.close();process.exit(1)});
