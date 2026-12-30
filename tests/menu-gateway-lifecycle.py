"""Actual gateway preference toggle, resize and context restoration checks."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
import argparse,functools,json,os
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with TemporaryDirectory() as mount:
 (Path(mount)/'Ultimate-Completionist').symlink_to(a.root.resolve(),target_is_directory=True);server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=mount));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 result={}
 try:
  with sync_playwright() as pw:
   launch={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']}
   if os.getenv('CHROMIUM_PATH'):launch['executable_path']=os.environ['CHROMIUM_PATH']
   browser=pw.chromium.launch(**launch) if a.engine=='chromium' else pw.webkit.launch()
   ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion='no-preference');ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith((base,'data:','blob:')) else r.abort());ctx.add_init_script('''Math.random=()=>0.0;window.__ucMenuDrawFrames=0;const clear=WebGLRenderingContext.prototype.clear;WebGLRenderingContext.prototype.clear=function(...args){if(this.canvas.id==='portal')window.__ucMenuDrawFrames++;return clear.apply(this,args)};''');page=ctx.new_page();page.goto(base+'index.html');page.evaluate('document.fonts.ready');page.wait_for_timeout(500)
   still=page.locator('#portal+canvas[aria-hidden=true]');assert not still.is_visible();assert page.locator('#portal').is_visible();result['normal_live']=True
   def capture(name):
    page.screenshot(path=str(a.out/f'{name}.png'),scale='css');return Image.open(a.out/f'{name}.png').convert('RGB')
   def assert_static(name):
    still.wait_for();assert not page.locator('#portal').is_visible();first=capture(name);page.wait_for_timeout(500);last=capture(name+'-delayed');assert ImageChops.difference(first,last).getbbox() is None;assert first.crop((0,0,first.width,50)).convert('L').getextrema()[1]>10;result[name]=True
   page.emulate_media(reduced_motion='reduce');assert_static('reduced-toggle')
   page.set_viewport_size({'width':844,'height':390});page.wait_for_timeout(300);assert_static('reduced-resize')
   page.emulate_media(reduced_motion='no-preference');page.locator('#portal').wait_for();assert not still.is_visible();first=capture('motion-resumed');draws=page.evaluate('window.__ucMenuDrawFrames')
   page.wait_for_function('n=>window.__ucMenuDrawFrames>=n+7',arg=draws,timeout=10000);last=capture('motion-resumed-later');changed=ImageChops.difference(first.crop((0,0,844,50)),last.crop((0,0,844,50))).getbbox() is not None
   result['normal_resumed']={'draw_frames':page.evaluate('window.__ucMenuDrawFrames')-draws,'texture_changed':changed};assert changed,result
   page.emulate_media(reduced_motion='reduce');assert_static('reduced-again')
   supports=page.evaluate('''()=>{window.__ucLost=portal.getContext('webgl').getExtension('WEBGL_lose_context');if(!window.__ucLost)return false;window.__ucLost.loseContext();return true}''')
   if supports:
    page.locator('body.gateway-fallback').wait_for();assert not still.is_visible() and not page.locator('#portal').is_visible();capture('context-lost-fallback');result['context_loss_fallback']=True
    page.evaluate('window.__ucLost.restoreContext()');assert_static('context-restored');assert not page.locator('body.gateway-fallback').count()
   else:result['context_loss_fallback']='WEBGL_lose_context unavailable on this engine'
   browser.close()
 finally:server.shutdown();server.server_close()
(a.out/'results.json').write_text(json.dumps(result,indent=2));print(a.engine,result)
