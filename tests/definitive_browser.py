"""Actual desktop, portrait, landscape and touch browser review. Synthetic records only."""
import os, json, time, threading, functools, pathlib, sys
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=pathlib.Path(os.environ.get('UC_SCREENSHOTS',str(ROOT/'docs/definitive/screenshots')))
OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
BASE='http://127.0.0.1:'+str(server.server_port)
D=['physical','mental','intellectual','creative','technical','practical','communication']
COUNTS=json.loads((ROOT/'docs/definitive/counts.json').read_text())['domainCounts']
CAT=json.loads((ROOT/'catalogue-v2.json').read_text())['achievements']
MASTER=json.loads((ROOT/'docs/definitive/master-candidate-baseline.json').read_text())['additions']
NEW=[a for d in D for a in json.loads((ROOT/'docs/definitive'/f'{d}.json').read_text())['additions']]
ALL=CAT+MASTER+NEW
ENGINE=os.environ.get('UC_ENGINE','chromium')
AXE=os.environ.get('AXE_PATH')
tag=os.environ.get('UC_TEST_TAG','final')+'-'+ENGINE
def shot(page,name):
 # Ensure the actual decoded artwork is visible; parent networkidle may precede
 # iframe completion on a cold cache. Fail on missing visible sprite assets.
 fr=next((x for x in page.frames if 'achievements-definitive.html' in x.url),None)
 target=fr or page
 target.evaluate("""async()=>{const imgs=[...document.querySelectorAll('img')].filter(i=>i.src);await Promise.all(imgs.map(i=>i.decode()));await document.fonts.ready;}""")
 page.screenshot(path=str(OUT/(tag+'-'+name+'.png')))

def frame(page):return page.frame_locator('#achievement-atlas')
def content(page):return page.locator('#achievement-atlas').element_handle().content_frame()
def click_tab(f,d):f.locator('#tab-'+d).click();f.locator('#tab-'+d+'[aria-selected="true"]').wait_for()
def search(f,text):f.locator('#searchToggle').click();f.locator('#findAchievement').fill(text)
def choose(f,id):
 if not f.locator('#viewOptions').get_attribute('open')=='' and f.locator('#viewOptions[open]').count()==0: f.locator('#viewToggle').click()
 f.locator('#'+id).click()
def settle(page):page.wait_for_timeout(160)
def violations(fr,label):
 if not AXE:return []
 fr.add_script_tag(path=AXE)
 v=fr.evaluate("async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.slice(0,8).map(n=>n.target)}))}")
 print('AXE',label,v,flush=True)
 return v
with sync_playwright() as p:
 browser_type=getattr(p,ENGINE)
 opts={}
 if ENGINE=='chromium' and os.environ.get('CHROMIUM_PATH'):opts={'executable_path':os.environ['CHROMIUM_PATH'],'args':['--no-sandbox']}
 b=browser_type.launch(headless=True,**opts)
 errs=[];bad_requests=[];axe=[];nshots=0;detail_count=0;route_count=0
 for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390),('narrow',320,640)]:
  context=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=label!='desktop',is_mobile=(ENGINE=='chromium' and label!='desktop'))
  page=context.new_page();page.on('pageerror',lambda e:errs.append(str(e)));page.on('request',lambda r:bad_requests.append(r.url) if not r.url.startswith(BASE) and not r.url.startswith('data:') else None)
  t=time.perf_counter();page.goto(BASE+'/definitive/index.html',wait_until='networkidle');f=frame(page);f.locator('#tab-physical').wait_for();fr=content(page);
  assert f.locator('.node[data-id]').count()==537
  assert f.locator('#zoom').inner_text()=='100%'
  assert fr.evaluate("getComputedStyle(document.querySelector('#viewport')).backgroundImage").endswith('epic-stone.jpg")')
  assert fr.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
  print('READY',label,round((time.perf_counter()-t)*1000),'ms',flush=True)
  shot(page,'overview-'+label);nshots+=1;f.locator('#fit').click();settle(page);shot(page,'overview-fit-'+label);nshots+=1
  if label in ['desktop','portrait']:
   axe+=violations(fr,'overview '+label)
   results=fr.evaluate("""(ids)=>ids.map(id=>{const n=byId(id);show(id);const title=document.querySelector('#milestoneTitle').textContent,link=document.querySelector('#guideBtn');let ok=n.hidden?title==='Hidden achievement'&&link.hidden:title===n.name&&!link.hidden;dlg.close();return [id,ok]})""",[a['id'] for a in ALL if a['domain']=='convergence'])
   assert all(x[1] for x in results),results
   detail_count+=len(results)

  f.locator('#startView').click();settle(page);assert f.locator('#zoom').inner_text()=='100%'
  for d in D:
   click_tab(f,d);settle(page);assert f.locator('.node[data-id]').count()==COUNTS[d]
   assert f.locator('#zoom').inner_text()=='100%'
   assert fr.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
   if label!='narrow':
    shot(page,d+'-'+label);nshots+=1;f.locator('#fit').click();settle(page);shot(page,d+'-fit-'+label);nshots+=1;f.locator('#startView').click();settle(page)
   if label in ['desktop','portrait']:
    # Skill selection focuses rather than replacing the unified connected tree.
    skill=fr.evaluate("skillNames()[0]")
    if label=='desktop':f.locator('#skillButtons button').filter(has_text=skill).first.click()
    else:f.locator('#skillJump').select_option(skill)
    assert f.locator('.node[data-id]').count()==COUNTS[d]
    if d in ['physical','communication']:axe+=violations(fr,d+' '+label)
    # All actual detail views run the real renderer and validate names/hidden state.
    ids=[a['id'] for a in ALL if a['domain']==d]
    results=fr.evaluate("""(ids)=>ids.map(id=>{const n=byId(id);show(id);const title=document.querySelector('#milestoneTitle').textContent,req=document.querySelector('#requirement').textContent,link=document.querySelector('#guideBtn');let ok=n.hidden?title==='Hidden achievement'&&link.hidden:title===n.name&&!link.hidden&&link.href.includes('id='+id)&&req.length>0;dlg.close();return [id,ok]})""",ids)
    assert all(x[1] for x in results),[x for x in results if not x[1]]
    detail_count+=len(results)
  # Cross-domain global search from an unrelated selected domain, real click.
  search(f,'Shuttle Service');f.locator('.listItem').first.click();settle(page);assert f.locator('#milestoneTitle').inner_text()=='Shuttle Service'
  assert not f.locator('#action').is_visible();assert not f.locator('#defMastery').is_visible()
  assert f.locator('#guideBtn').is_visible();shot(page,'candidate-detail-'+label);nshots+=1
  if label in ['desktop','portrait']:axe+=violations(fr,'candidate detail '+label)
  f.locator('#close').click()
  assert not page.evaluate("Object.keys(localStorage).some(k=>k.startsWith('uc-core-v1:')||k.startsWith('uc-learning-notes-v1:'))")
  if f.locator('#searchPanel').is_visible():f.locator('#searchClose').click()
  click_tab(f,'physical');settle(page);f.locator('#startView').click();settle(page)
  # Touch drag via real CDP input and two-contact pinch on Chromium; WebKit
  # receives actual tap, plus multi-pointer DOM simulation (not physical pinch).
  vp=f.locator('#viewport').bounding_box();cx=vp['x']+vp['width']*.45;cy=vp['y']+vp['height']*.43
  if label!='desktop' and ENGINE=='chromium':
   cdp=context.new_cdp_session(page)
   before=fr.evaluate("view.y")
   def touch(typ,pts):cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':pts})
   touch('touchStart',[{'x':cx,'y':cy,'id':0}]);touch('touchMove',[{'x':cx,'y':cy-65,'id':0}]);touch('touchEnd',[]);settle(page)
   assert abs(fr.evaluate('view.y')-before)>20
   before=fr.evaluate('view.scale')
   touch('touchStart',[{'x':cx-22,'y':cy,'id':0},{'x':cx+22,'y':cy,'id':1}]);touch('touchMove',[{'x':cx-50,'y':cy,'id':0},{'x':cx+50,'y':cy,'id':1}]);touch('touchEnd',[]);settle(page)
   assert fr.evaluate('view.scale')>before*1.1
   print('REAL TOUCH PAN/PINCH',label,flush=True)
  elif label!='desktop':
   page.touchscreen.tap(cx,cy);settle(page)
   before=fr.evaluate('view.scale')
   fr.evaluate("""()=>{const el=document.querySelector('#viewport'),r=el.getBoundingClientRect();const send=(type,id,x)=>el.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:r.left+x,clientY:r.top+50,bubbles:true,button:0}));send('pointerdown',1,50);send('pointerdown',2,90);send('pointermove',1,25);send('pointermove',2,125);send('pointerup',1,25);send('pointerup',2,125)}""");settle(page);assert fr.evaluate('view.scale')>before*1.1
   print('WEBKIT TOUCH TAP / SYNTHETIC TWO POINTER',label,flush=True)
  else:
   before=fr.evaluate('view.scale');page.mouse.move(cx,cy);page.mouse.wheel(0,-150);settle(page);assert fr.evaluate('view.scale')>before
  # Search & activate an exact detail in expanded mode.
  choose(f,'expandedView');settle(page);assert f.locator('.node.expanded[data-id]').count()==COUNTS['physical']
  fr.evaluate("focusPoint(graph.positions.get('p-run1'))");settle(page);shot(page,'expanded-'+label);nshots+=1
  f.locator('#startView').click();settle(page);choose(f,'treeView')
  context.close()
 # 2-member fixture local storage: never contacts production.
 ctx=b.new_context(viewport={'width':1440,'height':900})
 page=ctx.new_page();page.on('pageerror',lambda e:errs.append(str(e)));page.on('request',lambda r:bad_requests.append(r.url) if not r.url.startswith(BASE) and not r.url.startswith('data:') else None)
 page.goto(BASE+'/definitive/index.html?member=1&domain=physical',wait_until='networkidle');f=frame(page);fr=content(page);search(f,'First Steps');f.locator('.listItem').first.click();assert f.locator('#action').is_visible()
 f.locator('#pinToggle').click();assert f.locator('#pinToggle').get_attribute('aria-pressed')=='true';f.locator('#practiceValue').fill('42');f.locator('#practiceForm button').click();assert '42%' in f.locator('#progressLabel').inner_text()
 f.locator('#action').click();assert 'earned' in f.locator('#status').inner_text().lower();assert 'Achievement earned' in f.locator('#save').inner_text();shot(page,'earned-detail');nshots+=1
 f.locator('#close').click();page.reload(wait_until='networkidle');f=frame(page);fr=content(page);search(f,'First Steps');f.locator('.listItem').first.click();assert 'earned' in f.locator('#status').inner_text().lower()
 assert f.locator('#pinToggle').get_attribute('aria-pressed')=='true';f.locator('#action').click();assert 'earned' not in f.locator('#status').inner_text().lower();f.locator('#close').click()
 # Seed only synthetic review keys; verify the final title derives from ALL
 # counted rows, never from a manually written final record.
 fr.evaluate("""()=>{for(const [d,rows] of Object.entries(trees))localStorage.setItem(achievementProgress.key(d),JSON.stringify(Object.fromEntries(rows.filter(x=>x.kind!=='final').map(x=>[x.id,{value:1,date:'2026-12-28'}]))));}""")
 click_tab(f,'overview');settle(page);assert fr.evaluate("progress('convergence',byId('x-final')).complete")
 fr.evaluate("show('x-final')");assert not f.locator('#action').is_visible();shot(page,'derived-title');nshots+=1;f.locator('#close').click()
 fr.evaluate("achievementProgress.set('physical',byId('p-run1'),0)");assert not fr.evaluate("progress('convergence',byId('x-final')).complete")
 assert fr.evaluate("achievementProgress.set('convergence',byId('x-final'),1)") is False
 ctx.close()
 # On real guide routes sample new, master candidate and baseline in every domain.
 for d in D:
  for row in [next(a for a in NEW if a['domain']==d),next(a for a in MASTER if a['domain']==d),next(a for a in CAT if a['domain']==d and not a['hidden'])]:
   page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errs.append(str(e)))
   page.goto(BASE+'/definitive/guide.html?id='+row['id'],wait_until='networkidle');assert page.locator('h1').inner_text() not in ['Guide could not load','Guide not found'];assert page.get_by_role('heading',name='Performance test',exact=True).is_visible(),row['id']
   if row is next(a for a in NEW if a['domain']==d):shot(page,'guide-'+d);nshots+=1
   page.close();route_count+=1
 # High resolution actual full map, not a mockup. Optional in CI to control artefact size.
 if os.environ.get('UC_HIRES')=='1':
  page=b.new_page(viewport={'width':4300,'height':4600});page.goto(BASE+'/definitive/index.html?fit=1',wait_until='networkidle');settle(page);shot(page,'overview-large');page.close();nshots+=1
  for d in D:
   page=b.new_page(viewport={'width':1400,'height':3100});page.goto(BASE+'/definitive/index.html?domain='+d+'&fit=1',wait_until='networkidle');settle(page);shot(page,'full-'+d);page.close();nshots+=1
 assert not errs,errs;assert not bad_requests,bad_requests;assert not axe,axe
 print('PASS',ENGINE,'actual',detail_count,'detail routes,',route_count,'guide routes,',nshots,'screenshots, no JS errors/external requests, axe violations',len(axe),flush=True)
 b.close()
server.shutdown()
