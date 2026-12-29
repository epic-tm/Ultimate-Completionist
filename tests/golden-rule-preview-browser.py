"""Actual opaque sandbox route, exact proposal data; every detail, all domains and real search/guide interactions."""
import argparse,functools,json,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]; P=json.loads((ROOT/'docs/review/golden-rule/proposal.json').read_text());nodes={n['id']:n for n in P['activeRecords']};M=json.loads((ROOT/'assets/achievement-icons/manifest.json').read_text());mapped={n['id']:n for n in M['entries']};roots={n['domain']:n for n in M['roots']}
args=argparse.ArgumentParser();args.add_argument('--engine',choices=['chromium','webkit'],default='chromium');args.add_argument('--screenshots',type=Path,required=True);a=args.parse_args();a.screenshots.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with TemporaryDirectory() as temp:
 (Path(temp)/'Ultimate-Completionist').symlink_to(ROOT,target_is_directory=True)
 server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=temp));Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 try:
  with sync_playwright() as pw:
   opts={'args':['--no-sandbox','--disable-dev-shm-usage']}
   if os.getenv('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
   browser=pw.chromium.launch(**opts) if a.engine=='chromium' else pw.webkit.launch();results=[]
   for device,w,h in [('desktop',1440,900),('mobile',390,844)]:
    ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500,reduced_motion='reduce')
    external=[];writes=[];bad=[];errors=[];console=[]
    def route(r):
     q=r.request
     if not q.url.startswith((url,'data:','blob:','about:')):external.append(q.url);r.abort();return
     if q.method!='GET':writes.append(q.url);r.abort();return
     r.continue_()
    ctx.add_init_script("if(self===top){localStorage.setItem('uc-audio','off');localStorage.setItem('uc-core-v1:physical','review-sentinel')}");ctx.route('**/*',route);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None);page.on('console',lambda m:console.append(m.text) if m.type=='error' else None)
    page.goto(url+'review/golden-rule-rework/',wait_until='domcontentloaded',timeout=120000);assert '470 COUNTED' in page.locator('header').inner_text();assert page.locator('iframe').get_attribute('sandbox')=='allow-scripts'
    frame=page.frame_locator('iframe');frame.locator('#tab-physical').wait_for(timeout=120000);f=page.frames[1]
    assert f.evaluate("""()=>{try{localStorage.getItem('uc-audio');return false}catch(e){return e.name==='SecurityError'}}""")
    assert f.evaluate("""()=>{try{parent.document.body;return false}catch(e){return e.name==='SecurityError'}}""")
    assert f.evaluate("achievementProgress.canTrack()===false && achievementProgress.set('physical',{},1)===false && typeof UC==='undefined' && totals().total===470")
    assert not frame.locator('#tab-overview .ucAchievementRootSprite').count();assert not frame.locator('.node[data-id="x-final"] .ucAchievementSprite').count()
    for id,r in mapped.items():
     img=frame.locator('.node[data-id="'+id+'"] .ucAchievementSprite');assert img.evaluate('async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight,getComputedStyle(e).imageRendering,e.getAttribute("src")]}')==[16,16,'pixelated','assets/achievement-icons/'+r['file']+'?v='+r['sha256'][:16]]
    for domain,r in roots.items():
     img=frame.locator('#tab-'+domain+' .ucAchievementRootSprite');assert img.evaluate('async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight,getComputedStyle(e).imageRendering,e.getAttribute("src")]}')==[16,16,'pixelated','assets/achievement-icons/'+r['file']+'?v='+r['sha256'][:16]]
    for domain in ['overview','physical','mental','intellectual','creative','technical','practical','communication']:
     # Actual renderer selection; sample real clicks below additionally verify navigation.
     f.evaluate('(d)=>select(d)',domain);count=len(nodes) if domain=='overview' else P['metrics']['domains'][domain];assert frame.locator('.node[data-id]').count()==count,(device,domain)
     assert frame.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1');assert 'definitions' in frame.locator('#domainCount').inner_text();assert frame.locator('#stage').evaluate("e=>getComputedStyle(e).backgroundImage.includes('epic-stone.jpg')")
     if domain in ('overview','mental','practical'):page.screenshot(path=str(a.screenshots/f'{device}-{domain}.png'))
    f.evaluate("select('overview')")
    result=f.evaluate("""()=>{const failures=[];let detailCount=0,hiddenCount=0,guideCount=0;for(const n of ucCatalogue.achievements){try{show(n.id);const hidden=n.hidden===true;if(hidden){hiddenCount++;if($('#milestoneTitle').textContent!=='Hidden achievement'||!$('#guideBtn').hidden)failures.push([n.id,'hidden']);}else{if($('#milestoneTitle').textContent!==n.title||$('#requirement').textContent!==n.requirement||$('#verification').textContent!==n.verification||!$('#action').hidden)failures.push([n.id,'definition mismatch']);if(n.tierCalibration){ucReviewOpenGuide(n);if(!$('#guideBody').textContent.includes(n.requirement)||!$('#guideBody').textContent.includes(n.verification)||!$('#guideBody').textContent.includes('Reference URLs'))failures.push([n.id,'guide mismatch']);guideCount++;}}detailCount++;}catch(e){failures.push([n.id,String(e)])}}if($('#detail').open)$('#detail').close();return {failures,detailCount,hiddenCount,guideCount}}""")
    assert not result['failures'] and result['detailCount']==471 and result['guideCount']>=100,result
    for id in ['m-multiblind-cubes','r-double-entry']:
     n=nodes[id];frame.locator('#tab-'+n['domain']).click();frame.locator('#searchToggle').click();frame.locator('#findAchievement').fill(n['title']);frame.locator('.listItem').first.click();assert frame.locator('#milestoneTitle').inner_text()==n['title'];assert frame.locator('#detail').evaluate('e=>e.scrollWidth<=e.clientWidth+1');page.screenshot(path=str(a.screenshots/f'{device}-{id}-detail.png'))
     frame.locator('#guideBtn').click();assert frame.locator('#guideBody').is_visible();frame.locator('.reviewAssessment:not(.reviewRationale) summary').click();assert n['requirement'] in frame.locator('#guideBody').inner_text() and n['verification'] in frame.locator('#guideBody').inner_text();page.screenshot(path=str(a.screenshots/f'{device}-{id}-guide.png'));frame.locator('.reviewGuideBack').click();frame.locator('#close').click()
     if frame.locator('#findAchievement').is_visible():frame.locator('#searchToggle').click()
    frame.locator('#tab-physical').click();frame.locator('#viewToggle').click();frame.locator('#expandedView').click();assert frame.locator('.node.expanded[data-id]').count()==P['metrics']['domains']['physical'];frame.locator('#viewToggle').click();frame.locator('#treeView').click();assert frame.locator('.node.compact[data-id]').count()==P['metrics']['domains']['physical'];frame.locator('#return').click();assert frame.locator('#tab-overview').get_attribute('aria-selected')=='true'
    f.evaluate("show('x-final')");assert '470 counted' in frame.locator('#status').inner_text() and not frame.locator('#action').is_visible();frame.locator('#close').click()
    assert not external and not writes and not bad and not errors and not console,(external,writes,bad,errors,console)
    assert page.evaluate("Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")=={'uc-audio':'off','uc-core-v1:physical':'review-sentinel'}
    results.append({'device':device,'allDomains':8,'actualDetails':result['detailCount'],'maskedHidden':result['hiddenCount'],'revisedOrNewVisibleGuides':result['guideCount'],'errors':errors,'external':external,'writes':writes,'sandbox':True});print(a.engine,device,'PASS',results[-1],flush=True);ctx.close()
   browser.close();(a.screenshots/'results.json').write_text(json.dumps(results,indent=2))
 finally:server.shutdown();server.server_close()
