"""Actual runnable sandboxed review route, no intercepting/rewriting app data."""
import argparse,functools,json,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
P=json.loads((ROOT/'docs/review/catalogue-balance.json').read_text())
C=json.loads((ROOT/'catalogue-v2.json').read_text())
nodes={x['id']:x for x in C['achievements']+P['additions']}
M=json.loads((ROOT/'assets/achievement-icons/manifest.json').read_text())
mapped={n['id']:n for n in M['entries']};roots={n['domain']:n for n in M['roots']}
assert len(mapped)==10 and len(roots)==7 and 'overview' not in roots
def check_sprite(loc,record):
 loc.wait_for(state='attached');r=loc.evaluate('async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight,getComputedStyle(e).imageRendering,e.getAttribute("src")]}');assert r==[16,16,'pixelated','assets/achievement-icons/'+record['file']+'?v='+record['sha256'][:16]],r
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
   browser=pw.chromium.launch(**opts) if a.engine=='chromium' else pw.webkit.launch()
   results=[]
   for device,w,h in [('desktop',1440,900),('mobile',390,844)]:
    ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500,reduced_motion='reduce')
    external=[];writes=[];bad=[];errors=[];console=[]
    def route(r):
     request=r.request
     if not request.url.startswith((url,'data:','blob:','about:')):external.append(request.url);r.abort();return
     if request.method!='GET':writes.append(request.url);r.abort();return
     r.continue_()
    ctx.add_init_script("if(self===top){localStorage.setItem('uc-audio','off');localStorage.setItem('uc-core-v1:physical','review-sentinel')}");ctx.route('**/*',route);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None);page.on('console',lambda m:console.append(m.text) if m.type=='error' else None)
    page.goto(url+'review/catalogue-balance/');assert page.locator('header').is_visible()
    assert page.locator('iframe').get_attribute('sandbox')=='allow-scripts'
    frame=page.frame_locator('iframe');frame.locator('#tab-physical').wait_for(timeout=15000)
    f=page.frames[1]
    assert f.evaluate("""()=>{try{localStorage.getItem('uc-audio');return false}catch(e){return e.name==='SecurityError'}}""")
    assert f.evaluate("""()=>{try{parent.document.body;return false}catch(e){return e.name==='SecurityError'}}""")
    assert f.evaluate("new URL('assets/achievement-icons/items/p-run1.png',document.baseURI).pathname")== '/Ultimate-Completionist/assets/achievement-icons/items/p-run1.png'
    for domain,r in roots.items():
     check_sprite(frame.locator('#tab-'+domain+' .ucAchievementRootSprite'),r);check_sprite(frame.locator('.ucBranchRoot[data-branch="@'+domain+'"] .ucAchievementRootSprite'),r)
    assert not frame.locator('#tab-overview .ucAchievementRootSprite').count()
    assert not frame.locator('.node[data-id="x-final"] .ucAchievementSprite').count()
    assert f.evaluate("achievementProgress.canTrack()===false && achievementProgress.set('physical',{},1)===false && typeof UC==='undefined'")
    for domain in ['overview','physical','mental','intellectual','creative','technical','practical','communication']:
     frame.locator('#tab-'+domain).click();count=len(nodes) if domain=='overview' else P['metrics']['proposed'][domain]['count']
     assert frame.locator('.node[data-id]').count()==count,(device,domain)
     assert frame.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
     assert 'definitions' in frame.locator('#domainCount').inner_text()
     if domain in roots:check_sprite(frame.locator('.ucBranchRoot[data-branch="@'+domain+'"] .ucAchievementRootSprite'),roots[domain])
     for id,r in mapped.items():
      if domain=='overview' or nodes[id]['domain']==domain:check_sprite(frame.locator('.node[data-id="'+id+'"] .ucAchievementSprite'),r)
     page.screenshot(path=str(a.screenshots/f'{device}-{domain}.png'))
    for id in ['p-run1','p-row2k','m-blind-chess','i-molecules','c-stopmotion','t-version','r-def-move','k-email']:
     n=nodes[id];frame.locator('#tab-'+n['domain']).click();frame.locator('#searchToggle').click();frame.locator('#findAchievement').fill(n['title'])
     frame.locator('.listItem').first.click();assert frame.locator('#milestoneTitle').inner_text()==n['title']
     assert frame.locator('#requirement').inner_text()==n['requirement']
     assert frame.locator('#verification').inner_text()==n['verification']
     assert not frame.locator('#action').is_visible()
     assert frame.locator('.reviewArtwork').is_visible()
     assert frame.locator('.reviewArtwork').inner_text()==('Calibrated native artwork' if id in mapped else 'Provisional legacy artwork')
     if id in ['p-run1','p-row2k','c-stopmotion']:
      page.screenshot(path=str(a.screenshots/f'{device}-{id}-detail.png'))
      frame.locator('#guideBtn').click();assert frame.locator('#guideBody').is_visible()
      page.screenshot(path=str(a.screenshots/f'{device}-{id}-guide-top.png'))
      frame.locator('.reviewAssessment:not(.reviewRationale) summary').click();assert n['requirement'] in frame.locator('#guideBody').inner_text()
      assert n['verification'] in frame.locator('#guideBody').inner_text();frame.locator('.reviewAssessment:not(.reviewRationale) summary').click()
      assert 'Progressive exercises' in frame.locator('#guideBody').inner_text()
      assert 'Reference URLs' in frame.locator('#guideBody').inner_text()
      if id in ['p-row2k','c-stopmotion']:
       frame.locator('.reviewRationale summary').click();assert P['audit'][id]['reason'] in frame.locator('#guideBody').inner_text();frame.locator('.reviewRationale summary').click()
      if id=='c-stopmotion':assert n['guide']['title'] in frame.locator('#guideBody').inner_text() and 'Stop-motion animation' not in frame.locator('#guideBody').inner_text()
      page.screenshot(path=str(a.screenshots/f'{device}-{id}-guide.png'))
      frame.locator('.reviewGuideBack').click()
     frame.locator('#close').click()
    hidden=next(n for n in nodes.values() if n['hidden']);frame.locator('#tab-'+hidden['domain']).click();frame.locator('#searchToggle').click();frame.locator('#findAchievement').fill('Hidden achievement');frame.locator('.listItem').first.click();assert frame.locator('#milestoneTitle').inner_text()=='Hidden achievement';assert frame.locator('#guideBtn').is_hidden();frame.locator('#close').click()
    frame.locator('#tab-physical').click();frame.locator('#viewToggle').click();frame.locator('#expandedView').click();assert frame.locator('.node.expanded[data-id]').count()==90;frame.locator('#viewToggle').click();frame.locator('#treeView').click();assert frame.locator('.node.compact[data-id]').count()==90
    frame.locator('#return').click();assert frame.locator('#tab-overview').get_attribute('aria-selected')=='true'
    assert page.url==url+'review/catalogue-balance/'
    assert not external and not writes and not bad and not errors and not console,(external,writes,bad,errors,console)
    assert page.evaluate("Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")=={'uc-audio':'off','uc-core-v1:physical':'review-sentinel'}
    results.append({'device':device,'allDomains':8,'details':8,'guides':3,'errors':errors,'external':external,'writes':writes,'sandbox':True})
    print(a.engine,device,'PASS',flush=True);ctx.close()
   browser.close();(a.screenshots/'results.json').write_text(json.dumps(results,indent=2))
 finally:server.shutdown();server.server_close()
