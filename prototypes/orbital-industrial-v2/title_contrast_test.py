from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import json
P=Path(__file__).parent.resolve();out=P/'evidence'/'title-contrast';out.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(P)));Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/'
with sync_playwright() as pw:
 b=pw.webkit.launch();results=[]
 for w,h in [(390,844),(320,700)]:
  c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True,is_mobile=True,reduced_motion='reduce')
  p=c.new_page();outside=[];errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  c.route('**/*',lambda r:r.continue_() if r.request.method=='GET' and r.request.url.startswith((base,'data:','blob:')) else (outside.append(r.request.url),r.abort()))
  p.goto(base,wait_until='domcontentloaded');p.wait_for_function("()=>UCOrbitalReview?.getState().phase==='title'",timeout=35000)
  q=p.get_by_role('button',name='START',exact=True);start=q.bounding_box();logo=p.locator('#title-logo').bounding_box();state=p.evaluate('UCOrbitalReview.getState()')
  assert start['width']>=44 and start['height']>=44 and start['x']>=0 and start['y']>=logo['y']+logo['height']*.68
  assert p.evaluate("()=>document.documentElement.scrollWidth===innerWidth")
  p.screenshot(path=str(out/f'{w}-title.png'));p.keyboard.press('Tab');assert p.evaluate('document.activeElement.id')=='start';p.screenshot(path=str(out/f'{w}-title-keyboard.png'));p.keyboard.press('Enter')
  p.wait_for_function("()=>UCOrbitalReview.getState().phase==='menu'&&UCOrbitalReview.getState().audio.musicFile==='2-01. File Select.mp3'",timeout=30000)
  final=p.evaluate('UCOrbitalReview.getState()');assert final['world']['instanceId']==state['world']['instanceId'] and final['world']['openingCount']==1 and final['audio']['musicStarts']==1 and final['objects']['textureReady'];assert not outside and not errors
  results.append({'size':[w,h],'start':start,'logo':logo,'title':state,'menu':final,'keyboard':True,'outside':outside,'errors':errors});print(w,'PASS',flush=True);c.close()
 b.close()
(out/'results.json').write_text(json.dumps(results,indent=2))
