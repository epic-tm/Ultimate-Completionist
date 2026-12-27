const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path');
const url=process.env.AC_URL||'http://127.0.0.1:8127/master/academics/index.html';
const shots=process.env.AC_SCREENSHOTS||'/tmp/uc-master-academics-screens';
(async()=>{
 const options={headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']};
 if(process.env.CHROMIUM)options.executablePath=process.env.CHROMIUM;
 else if(require('node:fs').existsSync('/usr/bin/chromium'))options.executablePath='/usr/bin/chromium';
 const browser=await chromium.launch(options);
 try{
 for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
  const ctx=await browser.newContext({viewport,isMobile:name==='mobile',hasTouch:name==='mobile',deviceScaleFactor:1});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',err=>errors.push(err.message));
  await p.goto(url);await p.waitForSelector('h2:has-text("Acceleration")');
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('.ac-subject').count(),7);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await p.screenshot({path:path.join(shots,name+'-lesson.png'),fullPage:false});
  await p.getByRole('button',{name:'Exam refs',exact:true}).click();
  assert.equal(await p.locator('.ac-exam-card').count(),7);assert.match(await p.locator('#ac-body').innerText(),/not published marking schemes/);
  await p.locator('#ac-exam-filter').selectOption('lc2028:physics:acceleration');assert.equal(await p.locator('.ac-exam-card').count(),2);
  assert.match(await p.locator('.ac-exam-card a').first().getAttribute('href'),/#page=63/);
  await p.screenshot({path:path.join(shots,name+'-examrefs.png'),fullPage:false});
  await p.getByRole('button',{name:'Lesson',exact:true}).click();
  await p.getByRole('button',{name:'Test yourself first'}).click();await p.locator('#ac-entry').fill('m/s²');
  await p.getByRole('button',{name:'Reveal answer & self-assess'}).click();
  await p.locator('.ac-rubric-item').check();await p.getByRole('button',{name:'Record self-assessment'}).click();
  await p.getByRole('button',{name:'Continue ›'}).click();await p.getByRole('button',{name:'Start guided question ›'}).click();
  await p.getByRole('button',{name:'Show hint'}).click();assert.match(await p.locator('#ac-result').innerText(),/Change divided/);
  await p.locator('#ac-entry').fill('2wrong');await p.getByRole('button',{name:'Check answer'}).click();assert.match(await p.locator('#ac-result').innerText(),/valid number/);
  await p.locator('#ac-entry').fill('3');await p.getByRole('button',{name:'Check answer'}).click();assert.match(await p.locator('#ac-result').innerText(),/Matched/);
  await p.getByRole('button',{name:'Continue ›'}).click();await p.locator('#ac-entry').fill('-3');await p.getByRole('button',{name:'Check answer'}).click();await p.getByRole('button',{name:'Continue ›'}).click();await p.locator('#ac-entry').fill('2');await p.getByRole('button',{name:'Check answer'}).click();assert.match(await p.locator('.ac-label-chip').innerText(),/Practice checks passed/);
  await p.screenshot({path:path.join(shots,name+'-feedback.png'),fullPage:false});
  await p.getByRole('button',{name:'Continue ›'}).click();assert.match(await p.locator('#ac-body').innerText(),/unlocks on/);assert.equal(await p.locator('#ac-entry').count(),0);
  await p.getByRole('button',{name:'Open revision queue'}).click();assert.match(await p.locator('#ac-body').innerText(),/Acceleration/);
  await p.reload();assert.match(await p.locator('.ac-label-chip').innerText(),/Practice checks passed/);
  // Controlled fixture backdates both successful attempts to exercise the delayed retention entry point.
  await p.evaluate(()=>{let k='uc-master-academics-v1',s=JSON.parse(localStorage.getItem(k)),a=s.topics['lc2028:physics:acceleration'].attempts;a.forEach(x=>x.at-=86400000*2);localStorage.setItem(k,JSON.stringify(s));});
  await p.reload();await p.getByRole('button',{name:/Retain/}).first().click();await p.locator('#ac-entry').fill('3');await p.getByRole('button',{name:'Check answer'}).click();assert.match(await p.locator('.ac-label-chip').innerText(),/Retained in practice/);
  // Validate every course's entry, curriculum map and search/deep link.
  for(const s of ['Mathematics HL','Chemistry HL','Business HL','Music HL','English HL','Irish OL']){
    if(name==='mobile'){let map={'Mathematics HL':'maths','Chemistry HL':'chemistry','Business HL':'business','Music HL':'music','English HL':'english','Irish OL':'irish'};await p.locator('#ac-mobile-sub').selectOption(map[s]);}else await p.getByRole('button',{name:s,exact:true}).click();
    assert.match(await p.locator('#ac-body').innerText(),/Worked example/);
    await p.getByRole('button',{name:'Exam refs',exact:true}).click();
    const counts={'Mathematics HL':0,'Chemistry HL':9,'Business HL':8,'Music HL':0,'English HL':0,'Irish OL':0};
    assert.equal(await p.locator('.ac-exam-card').count(),counts[s]);
    if(!counts[s])assert.match(await p.locator('#ac-body').innerText(),/No verified question index yet/);
    await p.getByRole('button',{name:'Curriculum',exact:true}).click();
    assert.match(await p.locator('#ac-body').innerText(),/starter map/);
    assert.ok(await p.locator('.ac-strand').count()>=3);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await p.locator('#ac-search').fill('enterprise');assert.ok(await p.locator('.ac-search-result').count()>0);await p.locator('.ac-search-result').first().click();
  assert.ok(p.url().includes('lc2028%3Abusiness%3A'));
  await p.getByRole('button',{name:'Curriculum',exact:true}).click();
  await p.screenshot({path:path.join(shots,name+'-curriculum.png'),fullPage:false});
  await p.getByRole('button',{name:'Learning methods',exact:true}).click();await p.locator('#ac-path').selectOption('motor');assert.match(await p.locator('#ac-body').innerText(),/Physical & motor skills/);
  await p.screenshot({path:path.join(shots,name+'-methods.png'),fullPage:false});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);
  await ctx.close();console.log(name+' browser passed');
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
