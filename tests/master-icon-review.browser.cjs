'use strict';
// Pixel audit uses the actual local review harness. Hidden records are counted
// only as concealed placeholders; never extract their names or unrevealed art.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const out=process.env.UC_ICON_SCREENSHOT_DIR||'/tmp/uc-icon-review';
const port=process.env.UC_ICON_TEST_PORT||'8798';
const origin='http://127.0.0.1:'+port;
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=spawn('python3',['-m','http.server',port,'--bind','127.0.0.1'],{stdio:'ignore'});let browser;
 try {
  await new Promise(r=>setTimeout(r,700));
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
  let allCount=0,distinct=0;
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,deviceScaleFactor:1});
   const errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith('data:'))external.push(r.url())});
   await page.goto(origin+'/master/atlas.html');const f=page.frameLocator('iframe');await f.locator('.node').first().waitFor();
   assert.equal(await f.locator('.node[data-id]').count(),293);
   assert.equal(await f.locator('.node .secretIcon').count(),9);
   assert.equal(await f.locator('.node:has(.secretIcon) img').count(),0);
   const frame=page.frames()[1];
   const entries=await frame.evaluate(async()=>{
    const nodes=ucCatalogue.achievements.filter(n=>!n.hidden);
    return Promise.all(nodes.map(async n=>{
     const shape=ucIconVariants[n.id]||[n.icon,''];
     const src=sprite(shape[0],shape[1],true),im=new Image();im.src=src;await im.decode();
     const canvas=document.createElement('canvas');canvas.width=canvas.height=16;const c=canvas.getContext('2d');c.drawImage(im,0,0);
     const data=c.getImageData(0,0,16,16).data;
     let opaque=0,transparent=0,partial=0,colors=new Set();
     for(let i=0;i<data.length;i+=4){if(data[i+3]===0)transparent++;else if(data[i+3]===255){opaque++;colors.add([...data.slice(i,i+3)].join(','))}else partial++}
     return {id:n.id,title:n.title,domain:n.domain,shape,src,width:im.naturalWidth,height:im.naturalHeight,opaque,transparent,partial,colors:colors.size};
    }));
   });
   assert.equal(entries.length,284);
   for(const e of entries){assert.equal(e.width,16,e.id);assert.equal(e.height,16,e.id);assert.equal(e.partial,0,e.id);assert(e.opaque>=16,e.id);assert(e.colors>=2,e.id)}
   const by=new Map(entries.map(n=>[n.id,n]));
   const distinctPairs=[['p-splits','p-bridge'],['p-flag','i-flags50'],['p-reflex','p-sub17'],['p-everest','p-summit'],['p-triathlon','p-marathon'],['p-pull1','p-deadhang'],['p-gym','p-balance'],['p-planche','p-hspu'],['m-spatial','p-cube'],['i-periodic','t-spreadsheet'],['i-physics','i-optics'],['c-photo','c-film'],['c-piano','c-arrange'],['t-circuit','t-pcb'],['t-app','t-pc'],['t-api','t-web'],['t-model','t-embedded'],['r-carcare','r-drive'],['r-accountcare','t-security'],['k-negotiate','k-mediation'],['k-interpret','k-debate'],['x-science','x-citizenscience']];
   for(const [a,b] of distinctPairs)assert.notEqual(by.get(a).src,by.get(b).src,a+' vs '+b);
   for(const [a,b] of [['p-push10','p-push50'],['p-cube10','p-cube20'],['p-row2k','p-row10k'],['m-spoken30','m-spoken60'],['m-pi100','m-pi500']]){assert.equal(by.get(a).shape[0],by.get(b).shape[0]);assert.notEqual(by.get(a).src,by.get(b).src)}
   const image=f.locator('.node img.ucItemSprite').first();assert.equal(await image.evaluate(x=>x.naturalWidth),16);assert.equal(await image.evaluate(x=>getComputedStyle(x).imageRendering),'pixelated');
   allCount=entries.length;distinct=new Set(entries.map(n=>n.src)).size;assert(distinct>=225,'Unexpected loss of deliberate distinctions');
   await page.screenshot({path:path.join(out,'atlas-'+viewport.width+'.png')});
   // Actual family render from safe deep link rather than making hidden details visible.
   await page.goto(origin+'/master/atlas.html?achievement=physical%2Fp-row2k');await f.locator('#practiceForm').waitFor();
   await page.screenshot({path:path.join(out,'rowing-detail-'+viewport.width+'.png')});
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   if(viewport.width===1440){
    // Separate public-only contact sheets, for visual inspection; not a new
    // user-facing page and contains no concealed achievement IDs or artwork.
    for(const domain of [...new Set(entries.map(n=>n.domain))]){
     await page.setContent('<style>body{background:#242424;color:#eee;font:12px monospace}main{display:grid;grid-template-columns:repeat(10,1fr);gap:8px}article{background:#333;border:1px solid #444;text-align:center;padding:4px}img{width:64px;height:64px;image-rendering:pixelated}</style><main></main>');
     await page.locator('main').evaluate((main,items)=>{for(const n of items){const art=document.createElement('article'),img=new Image();img.src=n.src;art.append(img,document.createElement('br'),n.id,document.createElement('br'),n.title);main.append(art)}},entries.filter(n=>n.domain===domain));
     await page.screenshot({fullPage:true,path:path.join(out,'contact-'+domain+'.png')});
    }
   }
   await page.close();
  }
  console.log('PASS: 293 actual nodes, 9 still concealed, '+allCount+' public 16x16 opaque/transparent noninterpolated sprites, '+distinct+' distinct rasters, 22 semantic contrast checks, 5 intentional progression checks, desktop/mobile real render; no external requests.');
 } finally {if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exit(1)});
