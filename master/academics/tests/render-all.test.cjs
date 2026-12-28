const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const C=require('../content.js'),P=require('../practice-sets.js');
const url=process.env.AC_URL||'http://127.0.0.1:8127/master/academics/index.html';
(async()=>{
 const options={headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']};
 if(process.env.CHROMIUM)options.executablePath=process.env.CHROMIUM;
 else if(require('node:fs').existsSync('/usr/bin/chromium'))options.executablePath='/usr/bin/chromium';
 const browser=process.env.AC_ENGINE==='webkit'?await webkit.launch({headless:true}):await chromium.launch(options);
 const views=process.env.AC_RENDER_COMPACT==='1'?[['compact',{width:320,height:664}]]:[['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]];
 try{for(const [name,viewport] of views){
  const ctx=await browser.newContext({viewport,isMobile:name!=='desktop',hasTouch:name!=='desktop'});
  const p=await ctx.newPage();let errors=[];p.on('pageerror',e=>errors.push(String(e)));
  for(const l of C.lessons){
   await p.goto(url+'?topic='+encodeURIComponent(l.id));
   await p.locator('#ac-body h2').waitFor();
   assert.equal(await p.locator('#ac-body h2').first().innerText(),l.title,l.id);
   assert.equal(await p.locator('.ac-alignment a').getAttribute('href'),l.curriculumAlignment.url,l.id);
   assert.equal(await p.getByRole('button',{name:'Start guided question ›'}).count(),1,l.id);
   assert.equal(await p.locator('.ac-pitfall').count(),l.pitfall?1:0,l.id);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),l.id+' overflow on '+name);
   assert.equal(await p.locator('.ac-prereq .ac-topic').count(),l.prerequisites.length,l.id);
  }
  for(const set of P.sets){
   await p.goto(url+'?practice='+encodeURIComponent(set.id));
   await p.locator('#ac-practice-entry').waitFor();
   assert.equal(new URL(p.url()).searchParams.get('practice'),set.id);
   assert.equal(new URL(p.url()).searchParams.has('topic'),false);
   assert.equal(await p.locator('#ac-mobile-sub').inputValue(),set.subject);
   assert.ok(set.topicIds.includes(await p.locator('#ac-mobile-topic').inputValue()));
   assert.equal(await p.locator('#ac-body h2').innerText(),set.title,set.id);
   assert.equal(await p.locator('.ac-prompt').innerText(),set.items[0].prompt,set.id);
   if(set===P.sets[0]){await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:(process.env.AC_SCREENSHOTS||'/tmp/uc-master-academics-screens')+'/'+name+'-practice-deeplink.png',fullPage:false});}
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),set.id+' overflow on '+name);
   await p.getByRole('button',{name:'Reveal model and assess'}).click();
   assert.equal(await p.locator('.ac-practice-criteria').count(),set.items[0].criteria.length,set.id);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),set.id+' feedback overflow on '+name);
   await p.reload();
   assert.equal(await p.locator('#ac-practice-entry').inputValue(),'');
   assert.equal(await p.locator('.ac-practice-criteria').count(),0);
   await p.getByRole('button',{name:'‹ Return to examination references'}).click();
   assert.equal(new URL(p.url()).searchParams.has('practice'),false);
   assert.ok(set.topicIds.includes(new URL(p.url()).searchParams.get('topic')));
  }
  assert.deepEqual(errors,[]);await ctx.close();console.log(name+' rendered '+C.lessons.length+' lesson routes and '+P.sets.length+' original set routes, sources, prerequisites and width without error');
 }}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
