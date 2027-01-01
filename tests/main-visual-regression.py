"""Actual Pages entrypoint, no remote access or production data.
Screenshots are rendered by the requested browser, not mockups."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from tempfile import TemporaryDirectory
import argparse, functools, json, os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
DOMAINS=['overview','physical','mental','intellectual','creative','technical','practical','communication']
VIEWPORTS=[('desktop',1440,900,1),('phone',390,844,3),('landscape',844,390,1),('narrow',320,640,2)]
CAT=json.loads((ROOT/'catalogue-v2.json').read_text())
counts={d['id']:d['count'] for d in CAT['domains']}
counts['overview']=len(CAT['achievements'])
parser=argparse.ArgumentParser()
parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
parser.add_argument('--screenshots',type=Path,required=True)
args=parser.parse_args()
out=args.screenshots.resolve();out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
with TemporaryDirectory() as temp:
 (Path(temp)/'Ultimate-Completionist').symlink_to(ROOT,target_is_directory=True)
 server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=temp))
 thread=Thread(target=server.serve_forever,daemon=True);thread.start()
 base=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 results=[]
 try:
  with sync_playwright() as pw:
   if args.engine=='chromium':
    launch={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']}
    if os.getenv('CHROMIUM_PATH'):launch['executable_path']=os.environ['CHROMIUM_PATH']
    browser=pw.chromium.launch(**launch)
   else:browser=pw.webkit.launch()
   for device,w,h,dpr in VIEWPORTS:
    c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,is_mobile=w<500,has_touch=w<1000,reduced_motion='reduce')
    external=[];errors=[];bad=[];nonget=[]
    def route(r):
     if r.request.url.startswith(base) or r.request.url.startswith(('data:','blob:')):
      if r.request.method!='GET':nonget.append(r.request.method+' '+r.request.url);r.abort()
      else:r.continue_()
     else:external.append(r.request.url.split('?')[0]);r.abort()
    c.route('**/*',route)
    p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    p.goto(base+'index.html',wait_until='domcontentloaded')
    # The portal preloads the achievement iframe; chart navigation intentionally
    # requires its load event, but unrelated root resource load is not readiness.
    p.wait_for_function("""()=>{const menu=document.getElementById('menuScene'),chart=document.getElementById('chart');return !!(menu&&!menu.inert&&getComputedStyle(menu).visibility==='visible'&&window.UC&&window.questStore&&window.gateway&&typeof window.openChart==='function'&&typeof window.returnToMenu==='function'&&chart?.contentDocument?.readyState==='complete'&&typeof chart.contentWindow.returnToMenu==='function'&&typeof chart.contentWindow.select==='function'&&typeof chart.contentWindow.refreshProgress==='function')}""",timeout=120000)
    p.evaluate('document.fonts.ready')
    p.locator('a[href="#dashboard"]').wait_for(state='visible')
    assert p.locator('a[href="#dashboard"]').inner_text().strip()=='Dashboard'
    assert p.evaluate("document.fonts.check('16px Epic')")
    p.screenshot(path=str(out/f'{device}-menu.png'))
    p.locator('a[href^="achievements-v2.html"]').click()
    p.locator('#chart[aria-hidden="false"]').wait_for()
    f=p.frame_locator('#chart');f.locator('#tab-physical').wait_for()
    assert f.locator('html').evaluate("e=>document.fonts.check('16px J')")
    sizes={}
    for domain in DOMAINS:
     f.locator('#tab-'+domain).click();f.locator('#stage').wait_for()
     p.mouse.move(1,1);p.wait_for_timeout(80)
     assert f.locator('.node[data-id]').count()==counts[domain],domain
     assert f.locator('html').evaluate("e=>e.scrollWidth<=e.clientWidth+1"),(device,domain,'body overflow')
     assert f.locator('#domainTitle').evaluate("e=>{const r=e.getBoundingClientRect(),h=document.querySelector('#domainHeader').getBoundingClientRect();return getComputedStyle(e).fontFamily.startsWith('J')&&e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1&&r.top>=h.top-1&&r.bottom<=h.bottom+1}"),(device,domain,'visible title font/clip')
     assert f.locator('#panel').evaluate("e=>getComputedStyle(e).borderImageSource.includes('/assets/java-advancements/window-visible.png')"),(device,domain,'native silver window')
     assert f.locator('#domains button[aria-selected=true]').evaluate("e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect(),panel=document.querySelector('#panel').getBoundingClientRect(),[w,h]=s.backgroundSize.split(' ').map(parseFloat);return s.backgroundImage.includes('_selected.png')&&Math.abs(r.bottom-panel.top-r.height/8)<1&&Math.abs(w/h-28/32)<.001&&h===r.height}"),(device,domain,'joined active native tab')
     assert f.locator('.atlasFooter').evaluate("e=>{const f=e.getBoundingClientRect(),s=document.querySelector('#stage').getBoundingClientRect(),b=document.querySelector('#return').getBoundingClientRect();return e.scrollWidth<=e.clientWidth+1&&f.top>=s.bottom-1&&Math.abs(b.x+b.width/2-f.x-f.width/2)<=3&&getComputedStyle(document.querySelector('#start')).borderImageSource.includes('/assets/java-advancements/button.png')}"),(device,domain,'footer overflow/native widgets')
     assert f.locator('#stage').evaluate("e=>getComputedStyle(e).backgroundImage.includes('epic-stone.jpg')"),'exact stone'
     assert f.locator('#domains button').evaluate_all("bs=>bs.every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)"),(device,domain,'undersized tab')
     sizes[domain]={'default_zoom':f.locator('#zoom').inner_text(),'nodes':counts[domain]}
     p.screenshot(path=str(out/f'{device}-{domain}-default.png'))
     f.locator('#fit').click();p.mouse.move(1,1);p.wait_for_timeout(110)
     sizes[domain]['fit_zoom']=f.locator('#zoom').inner_text()
     p.screenshot(path=str(out/f'{device}-{domain}-fit.png'))
    # Compact skill control works at every viewport, including the longest
    # title at narrow size. The title occupies the silver band, not the stone.
    f.locator('#tab-communication').click()
    f.locator('#skillJump').select_option('Explanatory Communication')
    assert f.locator('#domainTitle').inner_text()=='Explanatory Communication'
    assert f.locator('#domainTitle').evaluate("e=>{const r=e.getBoundingClientRect(),h=document.querySelector('#domainHeader').getBoundingClientRect();return r.top>=h.top-1&&r.bottom<=h.bottom+1}"),(device,'long skill title')
    p.screenshot(path=str(out/f'{device}-skill.png'))
    # Actual public search and detail, not a local fake achievement set.
    f.locator('#tab-physical').click()
    f.locator('#searchToggle').click()
    f.locator('#findAchievement').fill('First Steps')
    f.locator('.listItem').first.click()
    f.locator('#milestoneTitle').wait_for()
    assert f.locator('#milestoneTitle').inner_text()=='First Steps'
    assert not f.locator('#action').is_visible()
    assert 'Sign in' in f.locator('#trackingInfo').inner_text()
    assert f.locator('#detail').evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    p.screenshot(path=str(out/f'{device}-detail.png'))
    assert not p.evaluate("Object.keys(localStorage).some(k=>k.startsWith('uc-core-v1:'))")
    assert not external,(device,external);assert not errors,(device,errors);assert not bad,(device,bad);assert not nonget,(device,nonget)
    results.append({'device':device,'viewport':[w,h],'dpr':dpr,'domains':sizes,'errors':errors,'external':external,'http_errors':bad,'nonget':nonget})
    print(args.engine,device,'PASS',flush=True)
    c.close()
   browser.close()
 finally:server.shutdown();server.server_close()
 (out/'results.json').write_text(json.dumps(results,indent=2))
