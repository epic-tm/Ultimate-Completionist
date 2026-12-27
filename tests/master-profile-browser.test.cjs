const assert=require('node:assert/strict'),{chromium}=require('playwright'),{spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const www=fs.mkdtempSync(path.join(os.tmpdir(),'uc-profile-web-'));
fs.symlinkSync(path.resolve(__dirname,'..'),path.join(www,'Ultimate-Completionist'),'dir');
const port=8689,server=spawn('python3',['-m','http.server',String(port),'--directory',www,'--bind','127.0.0.1'],{stdio:'ignore'});
const url='http://127.0.0.1:'+port+'/Ultimate-Completionist/index.html#dashboard';
const screenshots=process.env.UC_PROFILE_SCREENSHOTS||path.join(os.tmpdir(),'uc-profile-screenshots');fs.mkdirSync(screenshots,{recursive:true});
(async()=>{let browser;try{
 await new Promise(r=>setTimeout(r,500));
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}:{})});
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const suffix=viewport.width<500?'mobile':'desktop';
  const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,reducedMotion:'reduce'});
  const errors=[],requests=[],alerts=[];page.on('dialog',async d=>{alerts.push(d.message());await d.dismiss()});page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(r.url().includes('supabase.co'))requests.push(r.url())});
  await page.addInitScript(()=>{
   localStorage.setItem('uc-audio','off');
   const today=new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
   const yesterday=new Date(Date.parse(today)-86400000).toISOString().slice(0,10);
   if(!localStorage.getItem('uc-quests-v1:guest'))localStorage.setItem('uc-quests-v1:guest',JSON.stringify({history:{[yesterday]:['old routine']},custom:{Schedule:['Old routine','Science practice'],Dailies:['Recall flags']},plans:{[yesterday]:{Schedule:['Old routine'],Dailies:[]}},records:{old:{metric:2,date:yesterday,value:1600}},questPrefs:{Schedule:{'science practice':{targetValue:10,targetUnit:'questions',practiceKind:'academics',practiceRef:'lc2028:physics:motion'}},Dailies:{'recall flags':{targetValue:20,targetUnit:'flags',practiceKind:'minigames',practiceRef:'world'}}}}));
  });
  await page.goto(url);await page.locator('#quests[aria-hidden="false"]').waitFor();await page.locator('#qList').getByText(/Science practice/).waitFor();
  await page.getByRole('button',{name:'Log progress for Science practice'}).click();
  const dialog=page.locator('#questPracticeDialog');await dialog.locator('input').fill('4');await dialog.getByRole('button',{name:'Save progress'}).click();
  assert.equal(await page.locator('#qList .quest-linked').getByRole('checkbox').getAttribute('aria-checked'),'false');assert.match(await page.locator('#qList').innerText(),/4 \/ 10 questions/);
  await page.screenshot({path:path.join(screenshots,'dailies-partial-'+suffix+'.png')});
  await page.getByRole('button',{name:'Log progress for Science practice'}).click();await dialog.locator('input').fill('10');await dialog.getByRole('button',{name:'Save progress'}).click();
  assert.equal(await page.locator('#qList .quest-linked').getByRole('checkbox').getAttribute('aria-checked'),'true');
  await page.locator('#qFocus').click();assert.equal(await page.locator('#qList').getByText(/Science practice/).count(),0);
  assert.match(await page.locator('#dComplete').innerText(),/1 \/ 3/);
  await page.locator('#qFocus').click();assert.equal(await page.locator('#qList .quest-linked').getByRole('checkbox').getAttribute('aria-checked'),'true');
  await page.locator('#qEdit').click();
  const row=page.locator('.quest-setting').filter({hasText:'Science practice'});await row.locator('summary').click();
  assert.equal(await row.getByLabel('Target amount (optional)').inputValue(),'10');
  await page.screenshot({path:path.join(screenshots,'quest-editor-'+suffix+'.png')});
  await row.getByLabel('Target amount (optional)').fill('12');
  await row.getByRole('button',{name:'Save',exact:true}).click();
  await page.getByRole('button',{name:'Done',exact:true}).click();
  assert.match(await page.locator('#qList').innerText(),/10 \/ 12 questions/);assert.equal(await page.locator('#qList .quest-linked').getByRole('checkbox').getAttribute('aria-checked'),'false');
  let snapshot=await page.evaluate(()=>questStore.snapshot());
  assert.equal(snapshot.records.old.value,1600);assert.ok(Object.values(snapshot.history).some(a=>a.includes('old routine')));
  await page.getByRole('button',{name:'Log progress for Science practice'}).click();await dialog.locator('input').fill('11');await dialog.getByRole('button',{name:'Save progress'}).click();
  await page.reload();await page.locator('#quests[aria-hidden="false"]').waitFor();
  assert.match(await page.locator('#qList').innerText(),/11 \/ 12 questions/);
  assert.ok(await page.locator('#dWorkspace').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  assert.ok(await page.getByRole('button',{name:'Log progress for Science practice'}).evaluate(e=>e.offsetHeight>= (innerWidth<=600?44:36)));
  await page.getByRole('button',{name:'Log progress for Science practice'}).click();await dialog.locator('input').fill('7');await dialog.getByRole('button',{name:'Save progress'}).click();
  const save=await page.evaluate(()=>questStore.snapshot());
  assert.ok(Object.values(save.questPractice).some(g=>g.Schedule?.['science practice']?.value===7));
  await page.evaluate(()=>{window.ucMasterOpen=(kind,id)=>{window.testPractice={kind,id};return true}});await page.getByRole('button',{name:'Open Academics for Science practice'}).click();
  assert.deepEqual(await page.evaluate(()=>window.testPractice),{kind:'academics',id:'lc2028:physics:motion'});
  // Verify an original local cosmetic namecard without signing in.
  await page.evaluate(()=>openProfile());await page.locator('#profile[aria-hidden="false"]').waitFor();
  await page.getByRole('button',{name:'Edit Profile',exact:true}).click();
  await page.locator('.wardrobe').getByLabel('Namecard').selectOption('obsidian');
  await page.locator('.wardrobe').getByRole('button',{name:'Save',exact:true}).click();
  assert.ok(await page.locator('#profile .founder-name').evaluate(e=>e.classList.contains('ucNamecard-obsidian')));await page.screenshot({path:path.join(screenshots,'namecard-'+suffix+'.png')});
  // Synthetic confirmed account RPC fixture; actual candidate service authorization is separately SQL tested.
  const owner='00000000-0000-0000-0000-000000000001',friend='00000000-0000-0000-0000-000000000002';
  await page.evaluate(async({owner,friend})=>{
    const privacy={profilePublic:true,ranking:true,shareDaily:false,shareRecords:false};
    const member={id:owner,player_id:1,name:'Fixture player',appearance:{region:'IE'},progress:{entries:{}},privacy,verified:[]};
    const partner={id:friend,name:'Fixture friend',player_id:2,state:'accepted'};
    let challenges=[];
    const fake={from:()=>({select:()=>({order:async()=>({data:[]})})}),rpc:async(_,args)=>{
     const {op,p}=args;
     if(op==='self')return {data:{role:'Member',communityVersion:1,profile:member,titles:[]}};
     if(op==='directory')return {data:[{id:owner,name:member.name,player_id:1,score:1,place:1,region:'IE'}, {...partner,score:0,place:null,region:'IE'}]};
     if(op==='masterCommunity')return {data:{friends:[partner],challenges}};
     if(op==='masterPrivacy'){Object.assign(privacy,p);return {data:privacy}}
     if(op==='masterChallengeCreate'){challenges.push({id:'c',activity:p.activity,goal:p.goal,state:'pending',incoming:false,peer_name:partner.name});return {data:true}}
     return {data:true};
    }};
    await UC.session(fake,{id:owner,email:'fixture@example.invalid'});
    // Account-local guest practice fixture remains untouched; don't call sync.js against synthetic account.
   },{owner,friend});
  await page.evaluate(()=>openProfile());await page.locator('#profile[aria-hidden="false"]').waitFor();
  await page.screenshot({path:path.join(screenshots,'profile-'+suffix+'.png')});
  await page.locator('#ucMembers').click();await page.getByRole('button',{name:'Friends & challenges',exact:true}).click();
  await page.getByRole('button',{name:'Privacy',exact:true}).click();
  await page.locator('#social').getByRole('checkbox',{name:/Public profile/}).uncheck();
  await page.getByRole('button',{name:'Save visibility'}).click();
  assert.equal(await page.locator('#social').getByRole('checkbox',{name:/Public profile/}).isChecked(),false);
  await page.screenshot({path:path.join(screenshots,'privacy-'+suffix+'.png')});
  await page.getByRole('button',{name:'Friends & challenges',exact:true}).click();
  await page.locator('#social').getByLabel('Activity').selectOption('world');
  await page.locator('#social').getByLabel('Goal (max 120 characters)').fill('Recall 30 flags without hints');await page.getByRole('button',{name:'Send private challenge'}).click();
  await page.getByText('Recall 30 flags without hints',{exact:true}).waitFor();
  await page.screenshot({path:path.join(screenshots,'community-'+suffix+'.png')});await page.getByText('Recall 30 flags without hints',{exact:true}).scrollIntoViewIfNeeded();await page.screenshot({path:path.join(screenshots,'challenge-result-'+suffix+'.png')});
  assert.ok(await page.locator('#socialContent').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  // Administrator-only, synthetic staging service: content proposals and health.
  await page.evaluate(async()=>{
    const admin='00000000-0000-0000-0000-000000000004',profile={id:admin,player_id:4,name:'Fixture admin',appearance:{region:'IE'},progress:{entries:{}},privacy:{profilePublic:true,ranking:true,shareDaily:false,shareRecords:false},verified:[]};
    let reviews=[];
    const fake={from:()=>({select:()=>({order:async()=>({data:[]})})}),rpc:async(_,args)=>{
     const {op,p}=args;
     if(op==='self')return {data:{role:'Admin',communityVersion:1,profile,titles:[]}};
     if(op==='directory')return {data:[{id:admin,name:profile.name,player_id:4,score:0,place:null,region:'IE'}]};
     if(op==='manage')return {data:{members:[{id:admin,name:profile.name,player_id:4,role:'Admin'}],audit:[]}};
     if(op==='masterContentQueue')return {data:reviews};
     if(op==='masterContentPropose'){reviews.push({id:'content-fixture',kind:p.kind,content_id:p.contentId,revision_ref:p.revision,change_summary:p.summary,state:'pending',mine:true});return {data:true}}
     if(op==='masterHealth')return {data:{catalogueRows:8,members:4,pendingEvidence:0,openChallenges:0,pendingContent:reviews.length,lastAudit:null,databaseTime:new Date().toISOString()}};
     return {data:true};
    }};await UC.session(fake,{id:admin,email:'fixture.admin@example.invalid'});
   });
  await page.evaluate(()=>openQuests());await page.locator('#quests[aria-hidden="false"]').waitFor();await page.locator('#qSync').click();
  // sync.js has no real signed-in account in this explicit mock; show its account section for the fixture.
  await page.evaluate(()=>{document.getElementById('account').hidden=false;document.getElementById('ucAdmin').click()});
  await page.locator('#social').getByRole('button',{name:'Content',exact:true}).click();
  await page.locator('#social').getByLabel('Content type').selectOption('encyclopedia');await page.locator('#social').getByLabel('Content ID').fill('knowledge.physics.motion');
  await page.locator('#social').getByLabel('Git commit SHA (40 or 64 hex digits)').fill('0000000000000000000000000000000000000001');
  await page.locator('#social').getByLabel('Change summary').fill('Correct the unit in the worked example.');
  await page.getByRole('button',{name:'Submit review proposal'}).click();
  await page.getByText('Another administrator must review this proposal.'.trim(),{exact:true}).waitFor();
  await page.getByText('Another administrator must review this proposal.',{exact:true}).scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(screenshots,'admin-content-'+suffix+'.png')});
  await page.locator('#social').getByRole('button',{name:'System',exact:true}).click();await page.getByRole('button',{name:'Check service'}).click();await page.getByText('Content awaiting review',{exact:true}).waitFor();assert.ok(await page.locator('.ucAdminTabs').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await page.screenshot({path:path.join(screenshots,'admin-health-'+suffix+'.png')});
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);assert.deepEqual(alerts,[]);
  await page.close();
 }
 console.log('PASS: desktop/mobile Chromium — target edits, partial/completed practice, focus filtering without changing metrics, reload, learning deep links, original namecard, privacy requests, friend challenges, content proposal and health tabs (explicit synthetic confirmed service), mobile targets/overflow; no production requests/errors.');
}finally{await browser?.close();server.kill();fs.rmSync(www,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
