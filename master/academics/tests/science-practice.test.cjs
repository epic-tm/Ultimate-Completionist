const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const P=require('../practice-sets.js'),fs=require('node:fs'),path=require('node:path');
const url=process.env.AC_URL||'http://127.0.0.1:8127/master/academics/index.html';
const shots=process.env.AC_SCREENSHOTS||'/tmp/uc-master-academics-screens';
const subjects=new Set(['physics','chemistry','business']);
const packs=P.sets.filter(p=>subjects.has(p.subject));
(async()=>{
 fs.mkdirSync(shots,{recursive:true});
 const browser=process.env.AC_ENGINE==='webkit'?await webkit.launch({headless:true}):await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  const ctx=await browser.newContext({viewport,isMobile:name==='mobile',hasTouch:name==='mobile',deviceScaleFactor:1});
  const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  let tasks=0,scans=0;
  for(const set of packs){
   await page.goto(url+'?practice='+encodeURIComponent(set.id));
   await page.locator('#ac-practice-entry').waitFor();
   const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k==='uc-master-academics-v1')));
   for(const [index,item] of set.items.entries()){
    assert.equal(await page.locator('.ac-prompt').innerText(),item.prompt);
    await page.locator('#ac-practice-entry').fill('Independent synthetic QA response');
    if(index===0&&['mechanics-data','quantitative-analysis','financial-resilience'].some(k=>set.id.endsWith(k))){await page.evaluate(()=>document.fonts.ready);await page.locator('#ac-practice-title').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(shots,name+'-scientific-prompt-'+set.subject+'.png')});}
    await page.getByRole('button',{name:'Reveal model and assess'}).click();
    assert.equal(await page.locator('#ac-practice-feedback p').first().innerText(),item.model);
    assert.equal(await page.locator('.ac-practice-criteria').count(),item.criteria.length);
    assert.equal(await page.locator('#ac-practice-entry').getAttribute('readonly'),'');
    for(const box of await page.locator('.ac-practice-criteria').all())await box.check();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),set.id+' overflows');
    if(index===0&&['mechanics-data','quantitative-analysis','financial-resilience'].some(k=>set.id.endsWith(k))){
     await page.screenshot({path:path.join(shots,name+'-scientific-feedback-'+set.subject+'.png')});
     if(process.env.AXE_SCRIPT){await page.evaluate(fs.readFileSync(process.env.AXE_SCRIPT,'utf8'));const results=await page.evaluate(()=>axe.run());assert.deepEqual(results.violations.map(v=>v.id),[],set.id+' a11y');scans++;}
    }
    await page.getByRole('button',{name:'Record criteria and continue ›'}).click();tasks++;
   }
   const total=set.items.reduce((n,i)=>n+i.criteria.length,0);
   assert.equal(await page.locator('.ac-practice-result').innerText(),total+' / '+total+' self-assessed criteria');
   assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>k==='uc-master-academics-v1'))),before);
   assert.ok(!(await page.locator('body').innerText()).includes('Independent synthetic QA response'));
   await page.getByRole('button',{name:'‹ Return to examination references'}).click();
   assert.equal(new URL(page.url()).searchParams.has('practice'),false);
  }
  assert.deepEqual(errors,[]);await ctx.close();console.log(name+': '+packs.length+' packs, '+tasks+' complete prompt/reveal/rubric actions; local mastery unchanged, '+scans+' axe scans');
 }}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
