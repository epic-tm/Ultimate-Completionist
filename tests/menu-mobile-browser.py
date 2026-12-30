"""Main menu route, proportions and actual visual evidence, using a local Pages mount."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from tempfile import TemporaryDirectory
import argparse,functools,json,os
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('--engine',choices=['chromium','webkit'],required=True);parser.add_argument('--screenshots',type=Path,required=True);parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);parser.add_argument('--baseline',action='store_true');parser.add_argument('--visual-only',action='store_true');parser.add_argument('--expect-portal-still',action='store_true');args=parser.parse_args();out=args.screenshots.resolve();out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with TemporaryDirectory() as mount:
 (Path(mount)/'Ultimate-Completionist').symlink_to(args.root.resolve(),target_is_directory=True)
 server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=mount));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 results=[]
 try:
  with sync_playwright() as pw:
   launch={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']}
   if os.getenv('CHROMIUM_PATH'):launch['executable_path']=os.environ['CHROMIUM_PATH']
   browser=pw.chromium.launch(**launch) if args.engine=='chromium' else pw.webkit.launch()
   for name,w,h,dpr in [('desktop',1440,900,1),('phone',390,844,3),('narrow',320,640,2),('landscape',844,390,1)]:
    errors=[];blocked=[];bad=[];context=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,is_mobile=w<500,has_touch=w<1000,reduced_motion='reduce')
    def route(r):
     if r.request.url.startswith((base,'data:','blob:')):r.continue_()
     else:blocked.append(r.request.url.split('?')[0]);r.abort()
    context.route('**/*',route);context.add_init_script('Math.random=()=>0.0');page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    page.goto(base+'index.html');page.locator('nav a[href="#dashboard"]').wait_for();page.evaluate('document.fonts.ready');page.screenshot(path=str(out/f'{name}-menu-first.png'),scale='css');page.wait_for_timeout(1000);page.screenshot(path=str(out/f'{name}-menu.png'),scale='css')
    if args.expect_portal_still:
     assert page.locator('#portal+canvas[aria-hidden=true]').is_visible(),(name,'reduced snapshot missing')
     assert page.evaluate('!portal.hidden'),(name,'gateway unexpectedly unavailable')
     from PIL import Image,ImageChops
     first,last=[Image.open(out/f'{name}-menu{suffix}.png').convert('RGB') for suffix in ('-first','')]
     assert ImageChops.difference(first,last).getbbox() is None,(name,'reduced snapshot unstable')
     assert first.crop((0,0,w,min(50,h))).convert('L').getextrema()[1]>10,(name,'reduced snapshot black')
    metrics=page.evaluate('''()=>{const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};return {rows:[...document.querySelectorAll('#menuScene nav>*')].map(e=>{let range=document.createRange();range.selectNodeContents(e);return {label:e.textContent,box:rect(e),text:rect(range),font:getComputedStyle(e).fontFamily,crop:e.scrollWidth>e.clientWidth||e.scrollHeight>e.clientHeight}}),logo:rect(document.querySelector('#logo')),footer:rect(document.querySelector('footer')),portal:rect(document.querySelector('#portal')),scene:rect(document.querySelector('#menuScene')),font:document.fonts.check('16px Epic'),overflow:[document.querySelector('#menuScene').scrollWidth,document.querySelector('#menuScene').scrollHeight]}}''')
    print(name,metrics['rows'],flush=True)
    assert metrics['font'] and all(row['font'].startswith('Epic') for row in metrics['rows'])
    if not args.baseline and name!='desktop':
     for row in metrics['rows']:
      b,t=row['box'],row['text'];assert b['h']>=44,(name,row);assert abs(b['x']+b['w']/2-t['x']-t['w']/2)<1.5,(name,'label not centred',row);assert not row['crop'],(name,row)
      assert b['x']>=0 and b['x']+b['w']<=w+1 and b['y']>=0 and b['y']+b['h']<=metrics['footer']['y']+1,(name,'out of viewport or footer collision',row)
     assert len({round(row['box']['h'],1) for row in metrics['rows']})==1,(name,'inconsistent heights')
     assert len({round(metrics['rows'][i+1]['box']['y']-metrics['rows'][i]['box']['y']) for i in range(4)})==1,(name,'inconsistent gaps')
     assert metrics['rows'][5]['text']['h']<=30,(name,'profile wrapped')
     assert metrics['overflow'][0]<=w and metrics['overflow'][1]<=h,(name,'scene overflow',metrics['overflow'])
    routes=[('a[href="#dashboard"]','#quests'),('a[href="achievements-v2.html?v=guest-access1"]','#chart'),('a[href="#library"]','#library'),('a[href="#minigames"]','#minigames'),('#menuSettings','#cloud'),('a[href="#profile"]','#profile')]
    visited=[]
    for menu,target in ([] if args.visual_only else routes):
     entry=page.locator('#menuScene nav '+menu)
     if name=='desktop' and target=='#quests':
      entry.hover();page.screenshot(path=str(out/'desktop-hover.png'),scale='css');r=entry.bounding_box();page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);page.mouse.down();page.screenshot(path=str(out/'desktop-pressed.png'),scale='css');page.mouse.up()
     elif w<1000:entry.tap()
     else:entry.click()
     page.locator(target).wait_for(timeout=7000);visited.append(target)
     if target=='#chart':page.frame_locator('#chart').locator('#return').click()
     elif target=='#quests':
      back=page.locator('#dMobileBack:visible, #qBack:visible');back.first.click()
     else:page.locator({'#library':'#libraryBack','#minigames':'#gamesBack','#cloud':'#dismiss','#profile':'#pBack'}[target]).click()
     page.locator('#menuScene nav a[href="#dashboard"]').wait_for()
    assert not errors and not bad and not blocked,(name,errors,bad,blocked)
    results.append({'name':name,'viewport':[w,h],'dpr':dpr,'metrics':metrics,'visited':visited,'page_errors':errors,'http_errors':bad,'external_requests':blocked});context.close()
   browser.close()
 finally:server.shutdown();server.server_close()
(out/'results.json').write_text(json.dumps(results,indent=2))
