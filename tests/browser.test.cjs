const assert=require('node:assert/strict'),{chromium}=require('playwright'),{spawn}=require('node:child_process');
const fs=require('node:fs'),catalogue=require('../catalogue-v2.json');const fixture='tests/harness.html';
const nativeChrome=require('../assets/java-advancements/manifest.json');for(const asset of nativeChrome.files){const actual=require('node:crypto').createHash('sha256').update(fs.readFileSync('assets/java-advancements/'+asset.file)).digest('hex');assert.equal(actual,asset.sha256,'Native chrome asset '+asset.file)}
fs.writeFileSync(fixture,`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#020202}#portal{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}#portal[hidden]{display:none}.gateway-fallback{background-image:radial-gradient(circle,#444 1px,transparent 2px);background-size:61px 83px}iframe{position:relative;width:100vw;height:100vh;border:0}</style><canvas id="portal" aria-hidden="true"></canvas><script src="../gateway.js"></script><script>
const member=new URLSearchParams(location.search).has('member');window.UC={uid:member?'test-member':'test-founder',self:{role:member?'Member':'Founder',profile:{progress:{entries:{}}}}};window.returnToMenu=()=>{};window.updateProfile=()=>{};window.questStore={snapshot:()=>({records:{}}),today:()=> '2026-12-27'};
localStorage.setItem('uc-audio','off');localStorage.setItem('uc-core-v1:physical',JSON.stringify({'push-forward':{value:25,date:'2026-12-01'}}));</script><script src="../achievement-release-policy.js"></script><iframe src="../achievements-v2.html"></iframe>`);
const choose=async(f,id)=>{if(!await f.locator('#viewOptions').getAttribute('open')&&await f.locator('#viewOptions[open]').count()===0)await f.locator('#viewToggle').click();await f.locator('#'+id).click()};
const search=async(f,value)=>{if(!await f.locator('#findAchievement').isVisible())await f.locator('#searchToggle').click();await f.locator('#findAchievement').fill(value)};
const server=spawn('python3',['-c',`from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
class Handler(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  if path.startswith('/Ultimate-Completionist/'):path=path[len('/Ultimate-Completionist'):]
  return super().translate_path(path)
ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()`],{stdio:'ignore'});
(async()=>{let browser;try{
 await new Promise(r=>setTimeout(r,700));browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,reducedMotion:'reduce'});
  const guestPage=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,reducedMotion:'reduce'});
  const guestRequests=[],guestErrors=[];guestPage.on('request',req=>{if(req.url().includes('supabase.co'))guestRequests.push(req.url())});guestPage.on('pageerror',e=>guestErrors.push(String(e)));
  await guestPage.goto('http://127.0.0.1:8765/index.html');
  await guestPage.locator('a[href^="achievements-v2.html"]').waitFor({state:'attached'});
  const guestLink=guestPage.locator('a[href^="achievements-v2.html"]');assert.equal(await guestLink.getAttribute('aria-disabled'),null);
  await guestLink.click();await guestPage.locator('#chart[aria-hidden="false"]').waitFor({state:'visible'});
  const g=guestPage.frameLocator('#chart');await g.locator('#tab-physical').click();
  await choose(g,'listView');await search(g,'run');await g.locator('.listItem').first().click();
  assert.equal(await g.locator('#action').isVisible(),false);assert.match(await g.locator('#trackingInfo').textContent(),/Sign in/);
  assert.equal(await guestPage.evaluate(()=>document.querySelector('#chart').contentWindow.eval("achievementProgress.set('physical',trees.physical[0],1)")),false);
  assert.equal(await guestPage.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('uc-core-v1:'))),false);
  await g.locator('#close').click();await g.locator('#return').click();await guestPage.locator('#menuScene[aria-hidden="false"]').waitFor({state:'visible'});assert.deepEqual(guestRequests,[]);assert.deepEqual(guestErrors,[]);await guestPage.close();
  const errors=[];const productionRequests=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',req=>{if(req.url().includes('supabase.co'))productionRequests.push(req.url())});
  await page.goto('http://127.0.0.1:8765/tests/harness.html');const f=page.frameLocator('iframe');
  await f.locator('#tab-physical').click();await f.locator('.node[data-id="p-run1"]').waitFor({state:'attached'});assert.equal(await f.locator('#legacyArchive').isVisible(),false);
  assert.equal(await f.locator('footer.atlasFooter').count(),1);assert.equal(await f.locator('#return').innerText(),'Done');assert.equal(await f.locator('#stage #controls').count(),0);assert.equal(await f.locator('#atlasSidebar').count(),0);assert.equal(await f.locator('#domains').getAttribute('aria-orientation'),'horizontal');
  assert.equal(await f.locator('#searchPanel').isVisible(),false);
  assert.equal(await f.locator('#sound').isVisible(),false);
  assert.equal(await f.locator('#tab-physical').getAttribute('aria-label'),'Physical');
  assert.equal(await f.locator('#tab-physical').getAttribute('aria-selected'),'true');
  assert.ok(await f.locator('#domains button').evaluateAll(bs=>bs.every(b=>{const img=b.querySelector('img'),r=b.getBoundingClientRect(),q=img?.getBoundingClientRect();return b.offsetWidth>=44&&b.offsetHeight>=44&&img?.offsetWidth===r.height/2&&Math.abs(q.x+q.width/2-r.x-r.width/2)<=2})));
  const chrome=await f.locator('body').evaluate(()=>{const box=s=>document.querySelector(s).getBoundingClientRect(),panel=box('#panel'),stage=box('#stage'),tab=box('#domains button[aria-selected=true]'),controls=box('#controls'),footer=box('.atlasFooter'),returnButton=box('#return');return {window:getComputedStyle(document.querySelector('#panel')).borderImageSource,tab:getComputedStyle(document.querySelector('#domains button[aria-selected=true]')).backgroundImage,done:getComputedStyle(document.querySelector('#return')).borderImageSource,zoom:getComputedStyle(document.querySelector('#start')).borderImageSource,tabJoins:Math.abs(tab.bottom-panel.top-tab.height/8)<1,controlsOutside:controls.top>=stage.bottom-1,doneCentered:Math.abs(returnButton.x+returnButton.width/2-footer.x-footer.width/2)<=3,noOverflow:document.documentElement.scrollWidth===document.documentElement.clientWidth}});
  assert.ok(chrome.window.endsWith('/assets/java-advancements/window-visible.png\")'));assert.ok(chrome.tab.endsWith('/assets/java-advancements/tab_above_middle_selected.png\")'));assert.ok(chrome.done.endsWith('/assets/java-advancements/button.png\")'));assert.ok(chrome.zoom.endsWith('/assets/java-advancements/button.png\")'));assert.ok(chrome.tabJoins&&chrome.controlsOutside&&chrome.doneCentered&&chrome.noOverflow,JSON.stringify(chrome));
  assert.ok((await f.locator('#stage').evaluate(e=>getComputedStyle(e).backgroundImage)).endsWith('/assets/epic-stone.jpg")'));assert.equal(await f.locator('#stage').evaluate(e=>getComputedStyle(e).backgroundSize),'32px 32px');assert.equal(await f.locator('#stage').evaluate(e=>getComputedStyle(e).imageRendering),'pixelated');
  assert.equal(await f.locator('html').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
  assert.equal(await f.locator('html').evaluate(e=>getComputedStyle(e).colorScheme),'normal');
  assert.ok(await page.evaluate(()=>typeof gateway.active==='function'));
  await f.locator('#tab-physical').focus();await f.locator('#tab-physical').press('ArrowRight');assert.equal(await f.locator('#tab-mental').getAttribute('aria-selected'),'true');await f.locator('#tab-mental').press('ArrowLeft');assert.equal(await f.locator('#tab-physical').getAttribute('aria-selected'),'true');
  await f.locator('#viewToggle').click();assert.equal(await f.locator('#sound').isVisible(),true);assert.equal(await f.locator('#skillJump').isVisible(),true);await page.screenshot({path:'test-options-'+viewport.width+'.png'});await f.locator('#viewToggle').press('Escape');assert.equal(await f.locator('#sound').isVisible(),false);
  await f.locator('#searchToggle').click();assert.equal(await f.locator('#findAchievement').isVisible(),true);await f.locator('#searchClose').click();assert.equal(await f.locator('#findAchievement').isVisible(),false);
  assert.equal(await f.locator('#sidebarSkills').count(),0);assert.equal(await f.locator('#skillJump option').count(),catalogue.domains.find(d=>d.id==='physical').skills.length+1);
  assert.equal(await f.locator('#difficultyKey,.tierKey,.node[data-tier],.uc-edge.converge').count(),0);
  assert.equal(await f.locator('.uc-column').count(),0);
  await f.locator('#skillJump').selectOption('Endurance');
  assert.equal(await f.locator('#domainTitle').innerText(),'Endurance');
  assert.equal(await f.locator('#domainCount').innerText(),'0 / '+catalogue.achievements.filter(n=>n.domain==='physical'&&n.skill==='Endurance').length+' earned');
  assert.equal(await f.locator('.node[data-id]').count(),catalogue.achievements.filter(n=>n.domain==='physical'&&n.skill==='Endurance').length);
  await page.screenshot({path:'test-branch-'+viewport.width+'.png'});
  await f.locator('.node[data-id="p-run1"]').click();
  assert.equal(await f.locator('#detail').isVisible(),true);
  assert.equal(await f.locator('#milestoneTitle').innerText(),'First Steps');
  assert.ok(await f.locator('#milestoneTitle,.atlasHeader h1').evaluateAll(ns=>ns.every(n=>getComputedStyle(n).fontFamily.startsWith('J,'))));
  assert.ok(await f.locator('#detail .detailSection p,#detail small').evaluateAll(ns=>ns.length>0&&ns.every(n=>getComputedStyle(n).fontFamily.startsWith('"UC UI Body"'))));
  assert.ok(await f.locator('body').evaluate(async()=>{await document.fonts.ready;return [...document.fonts].some(f=>f.family.includes('UC UI Body')&&f.status==='loaded')}));
  const detail=await f.locator('#detail').boundingBox();
  const close=await f.locator('#close').boundingBox(),title=await f.locator('#milestoneTitle').boundingBox();assert.ok(close.width<=46&&title.x+title.width<=close.x+1);
  assert.ok(viewport.width>=1000?detail.x>viewport.width/2:detail.y+detail.height>=viewport.height-3);
  await page.screenshot({path:'test-branch-detail-'+viewport.width+'.png'});
  await f.locator('#close').click();
  await f.locator('#skillJump').selectOption('');


  assert.equal(await f.locator('.node[data-id]').count(),catalogue.domains.find(d=>d.id==='physical').count);await f.locator('.node.compact[data-id="p-run1"] img').evaluate(img=>img.decode());const compactStyle=await f.locator('.node.compact[data-id="p-run1"]').evaluate(e=>{const img=e.querySelector('img'),r=img.getBoundingClientRect();return {width:e.offsetWidth,height:e.offsetHeight,iconW:img.naturalWidth,iconH:img.naturalHeight,renderW:img.offsetWidth,renderH:img.offsetHeight,rendering:getComputedStyle(img).imageRendering}});assert.deepEqual(compactStyle,{width:52,height:52,iconW:16,iconH:16,renderW:32,renderH:32,rendering:'pixelated'});await page.screenshot({path:'test-compact-'+viewport.width+'.png'});
  assert.equal(await f.locator('.node[data-id="p-run1"] .ucFrame.task').count(),1);
  assert.equal(await f.locator('.node[data-id="p-marathon"] .ucFrame.goal').count(),1);
  assert.equal(await f.locator('.node[data-id="p-sub17"] .ucFrame.challenge').count(),1);
  for(const [id,file] of [['p-run1','standard.png'],['p-marathon','standard.png'],['p-sub17','challenge.png']]){const frame=f.locator('.node[data-id="'+id+'"] .ucFrame');assert.ok((await frame.evaluate(e=>getComputedStyle(e).backgroundImage)).endsWith('/ui-frames/'+file+'")'));await frame.evaluate(async e=>{const src=getComputedStyle(e).backgroundImage.slice(5,-2);const i=new Image();i.src=src;await i.decode();if(i.naturalWidth!==52||i.naturalHeight!==52)throw Error('Incorrect frame dimensions')})}
  if(viewport.width>=500){
   await f.locator('.node[data-id="p-run1"]').hover();
   await f.locator('#ucNodeTooltip').waitFor({state:'visible'});
   assert.equal(await f.locator('#ucNodeTooltip .nodeName').innerText(),'First Steps');assert.equal(await f.locator('#ucNodeTooltip .ucFrame').count(),0);
   await page.screenshot({path:'test-tooltip-'+viewport.width+'.png'});
   await f.locator('#viewToggle').hover();assert.equal(await f.locator('#ucNodeTooltip').isVisible(),false);
  }
  await choose(f,'expandedView');assert.equal(await f.locator('.node.expanded[data-id]').count(),catalogue.domains.find(d=>d.id==='physical').count);
  await f.locator('.node.expanded[data-id="p-run1"]').waitFor({state:'visible'});await page.waitForTimeout(100);
  const expanded=await f.locator('.node.expanded[data-id="p-run1"]').boundingBox();assert.ok(expanded.x>=-1&&expanded.x+expanded.width<=viewport.width+1&&expanded.y>=0&&expanded.y+expanded.height<=viewport.height,'Expanded entry point is in view');await f.locator('.node.expanded[data-id="p-run1"] img').evaluate(img=>img.decode());const expandedStyle=await f.locator('.node.expanded[data-id="p-run1"]').evaluate(e=>{const img=e.querySelector('img'),title=e.querySelector('.nodeName'),desc=e.querySelector('.nodeDescription'),a=getComputedStyle(e),b=getComputedStyle(desc);return {width:e.offsetWidth,height:e.offsetHeight,iconW:img.naturalWidth,iconH:img.naturalHeight,renderW:img.offsetWidth,renderH:img.offsetHeight,background:a.backgroundColor,descriptionColor:b.color,descriptionFont:b.fontFamily,titleFont:getComputedStyle(title).fontFamily,titleAlign:getComputedStyle(title).textAlign,tier:e.querySelector('.nodeTier')!==null}});assert.equal(expandedStyle.width,336);assert.ok(await f.locator('.node.expanded[data-id="p-run1"] .ucCardCopy').evaluate(e=>e.offsetWidth>=240),'Legacy text width is not inherited');assert.ok(expandedStyle.height>=80&&expandedStyle.height<=140);assert.equal(expandedStyle.iconW,16);assert.equal(expandedStyle.iconH,16);assert.equal(expandedStyle.renderW,48);assert.equal(expandedStyle.renderH,48);assert.equal(expandedStyle.background,'rgb(34, 34, 34)');assert.equal(expandedStyle.descriptionColor,'rgb(255, 255, 255)');assert.match(expandedStyle.descriptionFont,/^"UC UI Body"/);assert.match(expandedStyle.titleFont,/^J,/);assert.equal(expandedStyle.titleAlign,'left');assert.equal(expandedStyle.tier,false);await f.locator('.node.expanded[data-id="p-run1"]').screenshot({path:'test-single-card-'+viewport.width+'.png'});await page.screenshot({path:'test-expanded-'+viewport.width+'.png'});
  await choose(f,'treeView');await search(f,'First Steps');await page.screenshot({path:'test-search-'+viewport.width+'.png'});assert.equal(await f.locator('.listItem .ucCardCopy').count(),1);assert.equal(await f.locator('.listItem .ucItemSprite').evaluate(e=>e.offsetWidth),48);
  await f.locator('.listItem').first().click();assert.equal(await f.locator('#milestoneTitle').innerText(),'First Steps');await f.locator('#action').click();assert.match(await f.locator('#status').innerText(),/earned/);assert.equal(await f.locator('#save').innerText(),'Progress saved');await page.screenshot({path:'test-earned-'+viewport.width+'.png'});
  const old=await page.evaluate(()=>JSON.parse(localStorage.getItem('uc-core-v1:physical'))['push-forward'].value);assert.equal(old,25);
  await f.locator('#close').click();
  await choose(f,'treeView');
  assert.equal(await f.locator('.node[data-id="p-run1"] .ucFrame.earned').count(),1);
  // A focused fixture shows all three original frame variants and their earned states.
  await f.locator('body').evaluate(body=>{
   const gallery=document.createElement('section');gallery.id='testFrameGallery';
   gallery.style.cssText='position:fixed;inset:0;z-index:1000;background:#292d31;color:#f5f5f5;padding:20px;display:grid;align-content:center;justify-content:center;gap:12px;font:18px J,monospace';
   for(const [id,title] of [['p-run1','Task'],['p-marathon','Goal'],['p-sub17','Challenge']]){
    const source=body.querySelector('.node[data-id="'+id+'"] .ucFrame');
    const line=document.createElement('div');line.style.cssText='display:flex;align-items:center;gap:16px';
    const a=source.cloneNode(true),b=source.cloneNode(true);a.classList.remove('earned');b.classList.add('earned');
    const label=document.createElement('span');label.textContent=title;label.style.width='110px';line.append(label,a,b);gallery.append(line);
   }
   const legend=document.createElement('div');legend.style.cssText='font-size:10px;display:grid;grid-template-columns:110px 52px 52px;gap:16px;text-align:center';for(const text of ['', 'Unfinished','Earned']){const label=document.createElement('span');label.textContent=text;legend.append(label)}gallery.prepend(legend);body.append(gallery);
  });
  for(const [type,file] of [['task','standard-earned.png'],['goal','standard-earned.png'],['challenge','challenge-earned.png']]){
   const frame=f.locator('#testFrameGallery .ucFrame.'+type+'.earned');
   assert.ok((await frame.evaluate(e=>getComputedStyle(e).backgroundImage)).endsWith('/ui-frames/'+file+'")'));
   await frame.evaluate(async e=>{const i=new Image();i.src=getComputedStyle(e).backgroundImage.slice(5,-2);await i.decode();if(i.naturalWidth!==52||i.naturalHeight!==52)throw Error('Incorrect earned frame dimensions')});
   assert.equal(await frame.evaluate(e=>getComputedStyle(e,'::after').content),'none');
  }
  await page.screenshot({path:'test-frames-'+viewport.width+'.png'});
  await f.locator('#testFrameGallery').evaluate(e=>e.remove());
  for(const d of catalogue.domains.filter(d=>d.id!=='convergence')){await f.locator('#tab-'+d.id).click();assert.equal(await f.locator('.node[data-id]').count(),d.count+(d.id==='convergence'?1:0),d.id+' all nodes');await choose(f,'expandedView');assert.equal(await f.locator('.node.expanded[data-id]').count(),d.count+(d.id==='convergence'?1:0),d.id+' expanded');const allSprites=await f.locator('.node.expanded[data-id] img').evaluateAll(async imgs=>{await Promise.all(imgs.map(img=>img.decode()));return imgs.every(img=>img.naturalWidth===16&&img.naturalHeight===16&&img.offsetWidth===48&&img.offsetHeight===48)});assert.ok(allSprites,d.id+' native sprites');
   const fullCards=await f.locator('.node.expanded[data-id]').evaluateAll(nodes=>nodes.every(e=>{const title=e.querySelector('.nodeName'),desc=e.querySelector('.nodeDescription'),a=e.getBoundingClientRect(),b=desc.getBoundingClientRect();return e.querySelector('.ucCardIcon')&&!e.querySelector('.ucFrame')&&getComputedStyle(title).backgroundColor==='rgba(0, 0, 0, 0)'&&b.bottom<=a.bottom+1}));
   assert.ok(fullCards,d.id+' untruncated descriptions, unframed sprite, plain title');await choose(f,'treeView')}
  await f.locator('#tab-overview').click();await choose(f,'listView');await search(f,'Game Developer');await f.locator('.listItem').first().click();
  await f.getByRole('button',{name:'Open Technical · Hello World'}).click();assert.equal(await f.locator('#milestoneTitle').innerText(),'Hello World');assert.equal(await f.locator('#tab-overview').getAttribute('aria-selected'),'true');await f.locator('#close').click();
  await f.locator('#tab-overview').click();await choose(f,'listView');await search(f,'The One Who Remained Human');await f.locator('.listItem').first().click();assert.equal(await f.locator('#milestoneTitle').innerText(),'The One Who Remained Human');assert.equal(await f.locator('#action').isVisible(),false);await f.locator('#close').click();
  await f.locator('#tab-overview').click();assert.equal(await f.locator('.node[data-id]').count(),catalogue.achievements.length);assert.equal(await f.locator('.ucBranchRoot[data-branch^="@"]:not([data-branch*=":"])').count(),7);assert.equal(await f.locator('.uc-edge').count(),await f.locator('.node').count()-1);assert.equal(await f.locator('.uc-edge-outline').count(),await f.locator('.uc-edge').count());assert.equal(await f.locator('.uc-edge').first().evaluate(e=>getComputedStyle(e).stroke),'rgb(255, 255, 255)');assert.equal(await f.locator('.uc-edge-outline').first().evaluate(e=>getComputedStyle(e).stroke),'rgb(17, 17, 17)');assert.equal(await f.locator('#tab-convergence').count(),0);assert.equal(await f.locator('.uc-edge.converge,.node[data-tier]').count(),0);await choose(f,'treeView');await f.locator('#fit').click();await page.waitForTimeout(100);await page.screenshot({path:'test-overview-'+viewport.width+'.png'});const oldZoom=await f.locator('#zoom').innerText();await f.locator('#plus').click();await page.waitForTimeout(100);assert.notEqual(await f.locator('#zoom').innerText(),oldZoom);await f.locator('#fit').click();assert.deepEqual(errors,[]);assert.deepEqual(productionRequests,[]);await page.screenshot({path:'test-'+viewport.width+'.png'});await page.close();
  const memberPage=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,reducedMotion:'reduce'});
  const memberRequests=[];memberPage.on('request',req=>{if(req.url().includes('supabase.co'))memberRequests.push(req.url())});
  await memberPage.goto('http://127.0.0.1:8765/tests/harness.html?member=1');const m=memberPage.frameLocator('iframe');
  await m.locator('#tab-physical').click();assert.equal(await m.locator('#legacyArchive').isVisible(),false);await search(m,'First Crossing');await m.locator('.listItem').first().click();assert.equal(await m.locator('#milestoneTitle').innerText(),'First Crossing');await m.locator('#action').click();assert.match(await m.locator('#status').innerText(),/earned/);
  const local=await memberPage.evaluate(()=>({member:JSON.parse(localStorage.getItem('uc-core-v1:physical:test-member'))['p-swim100'].value,founder:JSON.parse(localStorage.getItem('uc-core-v1:physical'))['push-forward'].value,evidence:ucAchievementRelease.evidence(UC),publish:ucAchievementRelease.flags.cataloguePublish}));assert.deepEqual(local,{member:1,founder:25,evidence:false,publish:true});assert.deepEqual(memberRequests,[]);await memberPage.close();
 }
 console.log('PASS: desktop/mobile Chromium, all domain cards, search, progress, final title and untouched legacy save; no production requests.');
 }finally{await browser?.close();server.kill();fs.rmSync(fixture,{force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
