const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),temp=fs.mkdtempSync(path.join(os.tmpdir(),'uc-master-http-')),base='http://127.0.0.1:8788/Ultimate-Completionist/';
fs.symlinkSync(root,path.join(temp,'Ultimate-Completionist'),'dir');
const server=spawn('python3',['-m','http.server','8788','--bind','127.0.0.1','--directory',temp],{stdio:'ignore'});
(async()=>{let browser;try{
 await new Promise(r=>setTimeout(r,500));browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}: {})});
 for(const size of [{width:1440,height:900},{width:390,height:844}]){
   const page=await browser.newPage({viewport:size,isMobile:size.width<500,hasTouch:size.width<500,deviceScaleFactor:1});
   const errors=[],external=[];page.on('pageerror',err=>errors.push(String(err)));
   await page.route('**/*',route=>{if(route.request().url().startsWith(base)||route.request().url().startsWith('data:'))return route.continue();external.push(route.request().url());return route.abort()});
   await page.goto(base+'master/');await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.locator('.station').count(),8);assert.ok(await page.getByRole('link',{name:/Today: next learning/}).isVisible());assert.ok(await page.getByRole('link',{name:/Back up learning records/}).isVisible());assert.ok(await page.locator('.station').evaluateAll(el=>el.every(x=>x.offsetHeight>=44)));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   assert.deepEqual(await page.locator('.station img').evaluateAll(el=>el.map(x=>[x.naturalWidth,x.naturalHeight,getComputedStyle(x).imageRendering])),Array(8).fill([16,16,'pixelated']));
   assert.ok(await page.evaluate(()=>document.fonts.check('20px UC Text')&&document.fonts.check('20px UC Pixel')));
   await page.screenshot({path:'test-master-hub-'+size.width+'.png',fullPage:true});
   await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'Skip to learning stations');
   const sound=page.locator('#sound-preference');assert.equal(await sound.getAttribute('aria-pressed'),'false');await sound.click();assert.equal(await sound.getAttribute('aria-pressed'),'true');await sound.click();assert.equal(await sound.getAttribute('aria-pressed'),'false');
   await page.evaluate(()=>{localStorage.setItem('uc.master.resume.v1',JSON.stringify([{route:'https://evil.example/attack',visitedAt:'2026-12-27'},{route:'games/index.html?game=maths',visitedAt:'2026-12-27'},{route:'games/index.html?game=maths&secret=leak',visitedAt:'2026-12-27'}]));});await page.reload();
   assert.equal(await page.locator('#resume-list a').count(),1);assert.equal(await page.locator('#resume-list a').getAttribute('href'),base+'master/games/index.html?game=maths');
   if(size.width<500){assert.ok(await page.locator('#mobile-continue').isVisible());assert.ok((await page.locator('#mobile-continue').boundingBox()).y<600);await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'test-master-hub-resume-mobile.png'})}
   await page.locator('#clear-resume').click();assert.equal(await page.locator('#resume-list a').count(),0);
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await page.close();
 }
 console.log('Master hub: desktop/mobile, 8 original 16px sprites, licensed fonts, focus/overflow, sound preference, safe resume and no external network requests passed.');
}finally{await browser?.close();server.kill();fs.rmSync(temp,{recursive:true,force:true})}})().catch(err=>{console.error(err);process.exit(1)});
