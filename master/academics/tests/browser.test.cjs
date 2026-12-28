const {chromium}=require('playwright'),assert=require('node:assert/strict');
const C=require('../content.js'),X=require('../exam-references.js');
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
  assert.equal(await p.locator('.ac-exam-card').count(),X.records.filter(r=>r.subject==='physics').length);assert.match(await p.locator('#ac-body').innerText(),/not published marking schemes/);
  await p.locator('#ac-exam-filter').selectOption('lc2028:physics:acceleration');assert.equal(await p.locator('.ac-exam-card').count(),2);
  assert.equal(await p.locator('.ac-exam-card a[href$="#page=63"]').count(),1);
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
    const mapCourse={'Mathematics HL':'maths','Chemistry HL':'chemistry','Business HL':'business','Music HL':'music','English HL':'english','Irish OL':'irish'};const counts=Object.fromEntries(Object.entries(mapCourse).map(([k,v])=>[k,X.records.filter(r=>r.subject===v).length]));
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
  for(const sample of [
    {id:'lc2028:physics:circular-motion',title:'Uniform circular motion',number:'12',page:18,diagram:true},
    {id:'lc2028:chemistry:volumetric-analysis',title:'Titration stoichiometry',number:'0.2',page:31,diagram:true},
    {id:'lc2028:business:cash-flow',title:'Cash flow forecasting',number:'350',page:22,diagram:false},
    {id:'lc2028:irish:future-plans',title:'An aimsir fháistineach',page:14,diagram:false},
    {id:'lc2028:maths:binomial-model',title:'Binomial probability',number:'0.512',page:17,diagram:false},
    {id:'lc2028:maths:normal-distribution',title:'Normal distribution and z-scores',number:'2',page:17,diagram:true},
    {id:'lc2028:music:staff-key-signatures',title:'Staff reading and key signatures',number:'2',page:10,diagram:true},
    {id:'lc2028:english:comparative-genre',title:'Literary genre: comparative technique',page:3,diagram:true},
    {id:'lc2028:maths:trig-graphs',title:'Trigonometric graphs and parameters',number:'1.5708',page:25,diagram:true},
    {id:'lc2028:physics:lenses',title:'Converging lenses and image distance',number:'16',page:21,diagram:true},
    {id:'lc2028:physics:standing-waves',title:'Standing waves and harmonics',number:'60',page:21,diagram:true},
    {id:'lc2028:chemistry:equilibrium-ice',title:'Equilibrium constant and ICE tables',number:'3',page:27,diagram:true},
    {id:'lc2028:business:design-thinking',title:'Design thinking and feasibility',response:'Clarify',page:21,diagram:false},
    {id:'lc2028:music:rhythmic-notation',title:'Rests, dotted values and ties',number:'3',page:10,diagram:false},
    {id:'lc2028:english:functional-genres',title:'Functional writing: register and genre',response:'Dear Principal',page:12,diagram:false},
    {id:'lc2028:irish:question-words',title:'Ceistfhocail · Question words and answers',response:'Where?',page:14,diagram:false}
  ]){
    await p.goto(url+'?topic='+encodeURIComponent(sample.id));
    await p.waitForSelector('h2:has-text("'+sample.title+'")');
    assert.match(await p.locator('#ac-body').innerText(),/Common mistake/);
    assert.equal(await p.locator('.ac-alignment a[href$="#page='+sample.page+'"]').count(),1);
    assert.equal(await p.locator('.ac-diagram').count(),sample.diagram?1:0);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if(sample.diagram){await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(shots,name+'-extension-'+sample.id.split(':').at(-1)+'.png'),fullPage:false});
    if(name==='mobile'){await p.locator('.ac-diagram').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(shots,name+'-extension-diagram-'+sample.id.split(':').at(-1)+'.png'),fullPage:false})}
    if(await p.locator('.ac-prereq').count()){assert.equal(await p.locator('.ac-prereq').getAttribute('open'),null);await p.locator('.ac-prereq summary').click();assert.notEqual(await p.locator('.ac-prereq').getAttribute('open'),null);await p.locator('.ac-prereq summary').click();}
    }
    if(['design-thinking','rhythmic-notation','functional-genres','question-words'].includes(sample.id.split(':').at(-1)))await p.screenshot({path:path.join(shots,name+'-gap-'+sample.id.split(':').at(-1)+'.png'),fullPage:false});
    await p.getByRole('button',{name:'Start guided question ›'}).click();
    if(sample.number){await p.locator('#ac-entry').fill(sample.number);await p.getByRole('button',{name:'Check answer'}).click();assert.match(await p.locator('#ac-result').innerText(),/Matched/)}
    else {await p.locator('#ac-entry').fill(sample.response||"Déanfaidh mé m'obair bhaile amárach");await p.getByRole('button',{name:'Reveal answer & self-assess'}).click();for(const box of await p.locator('.ac-rubric-item').all())await box.check();await p.getByRole('button',{name:'Record self-assessment'}).click();assert.match(await p.locator('#ac-result').innerText(),/all criteria met/)}
    assert.ok(p.url().includes(encodeURIComponent(sample.id)));
  }
  await p.goto(url+'?topic='+encodeURIComponent('lc2028:music:aural-intervals'));
  await p.locator('#ac-tone-new').waitFor();
  assert.equal(await p.locator('[data-tone]:enabled').count(),0);
  await p.locator('#ac-tone-new').click();
  await p.locator('[data-tone]:enabled').first().waitFor({timeout:8000});
  await p.locator('[data-tone]:enabled').first().click();
  assert.match(await p.locator('#ac-tone-status').innerText(),/Session: [01]\/1/);
  assert.equal(await p.locator('[data-tone]:enabled').count(),0);
  await p.locator('#ac-tone-replay').scrollIntoViewIfNeeded();
  await p.screenshot({path:path.join(shots,name+'-interval-drill.png'),fullPage:false});
  // Original multi-part sets remain entirely separate from topic progress and official questions.
  const packs=[['maths','binomial-model','data-uncertainty'],['english','poetry','poetry-unseen'],['music','harmony','harmony-practice'],['irish','reading','reading-place'],['physics','forces','mechanics-data'],['chemistry','moles','quantitative-analysis'],['business','break-even','financial-resilience']];
  for(const [sub,topic,key] of packs){
   await p.goto(url+'?topic='+encodeURIComponent('lc2028:'+sub+':'+topic));
   await p.getByRole('button',{name:'Exam refs',exact:true}).click();
   await p.locator('.ac-pack-grid').waitFor();
   await p.locator('#ac-exam-filter').selectOption('lc2028:'+sub+':'+topic);
   assert.ok(await p.locator('.ac-pack').count()>=1);
   await p.locator('#ac-exam-filter').selectOption('all');
   assert.ok(await p.locator('.ac-guidance-list details').count()>=2);
   await p.getByRole('button',{name:'Official excerpts',exact:true}).click();assert.equal(await p.locator('#ac-exam-title').evaluate(el=>document.activeElement===el),true);
   await p.getByRole('button',{name:'Mixed practice',exact:true}).click();assert.equal(await p.locator('#ac-pack-title').evaluate(el=>document.activeElement===el),true);
   await p.getByRole('button',{name:'Curriculum guidance',exact:true}).click();assert.equal(await p.locator('#ac-guidance-title').evaluate(el=>document.activeElement===el),true);
   await p.getByRole('button',{name:'Mixed practice',exact:true}).click();
   await p.screenshot({path:path.join(shots,name+'-practice-library-'+sub+'.png'),fullPage:false});
   const before=await p.evaluate(()=>localStorage.getItem('uc-master-academics-v1'));
   await p.locator('[data-pack="'+sub+':'+key+'"]').click();
   assert.equal(new URL(p.url()).searchParams.get('practice'),sub+':'+key);
   assert.equal(new URL(p.url()).searchParams.has('topic'),false);
   assert.match(await p.locator('#ac-body').innerText(),/Original mixed practice/);
   assert.equal(await p.locator('#ac-practice-feedback .ac-practice-criteria').count(),0);
   for(let j=0;j<4;j++){
    assert.match(await p.locator('.ac-meta').first().innerText(),new RegExp('Task '+(j+1)+' of 4'));
    await p.locator('#ac-practice-entry').fill('An original test answer');
    await p.getByRole('button',{name:'Reveal model and assess'}).click();
    assert.equal(await p.locator('#ac-practice-entry').getAttribute('readonly'),'');
    const boxes=await p.locator('.ac-practice-criteria').all();
    await boxes[0].check();
    if(j===0)await p.screenshot({path:path.join(shots,name+'-practice-task-'+sub+'.png'),fullPage:false});
    await p.getByRole('button',{name:'Record criteria and continue ›'}).click();
   }
   assert.match(await p.locator('#ac-body').innerText(),/Practice set complete/);
   assert.match(await p.locator('.ac-practice-result').innerText(),/^4 \/ [0-9]+ self-assessed criteria$/);
   assert.equal(await p.evaluate(()=>localStorage.getItem('uc-master-academics-v1')),before);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await p.getByRole('button',{name:'‹ Return to examination references'}).click();
   await p.locator('.ac-pack-grid').waitFor();
  }
  await p.goto(url+'?topic='+encodeURIComponent('lc2028:maths:binomial-model')+'&practice='+encodeURIComponent('__proto__'));
  await p.waitForSelector('h2:has-text("Binomial probability")');
  assert.equal(new URL(p.url()).searchParams.has('practice'),false);
  await p.getByRole('button',{name:'Exam refs',exact:true}).click();
  const before=await p.evaluate(()=>localStorage.getItem('uc-master-academics-v1'));
  await p.locator('[data-pack="maths:data-uncertainty"]').click();
  await p.locator('#ac-practice-entry').fill('Never persisted raw response');
  await p.goBack();await p.locator('.ac-pack-grid').waitFor();
  assert.equal(new URL(p.url()).searchParams.get('topic'),'lc2028:maths:binomial-model');
  await p.goForward();await p.locator('#ac-practice-entry').waitFor();
  assert.equal(await p.locator('#ac-practice-entry').inputValue(),'');
  assert.equal(await p.evaluate(()=>localStorage.getItem('uc-master-academics-v1')),before);
  await p.getByRole('button',{name:'Lesson',exact:true}).click();
  assert.equal(new URL(p.url()).searchParams.has('practice'),false);
  assert.match(await p.locator('#ac-body').innerText(),/Worked example/);
  assert.deepEqual(errors,[]);
  await ctx.close();console.log(name+' browser passed');
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exit(1)});
