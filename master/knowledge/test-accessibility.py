"""Axe review of actual routes at desktop and mobile widths; requires local axe-core source."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os, json
ROOT=Path(__file__).resolve().parents[2]
AXE=Path(os.environ.get('UC_AXE','/tmp/uc-recall-axe/package/axe.min.js')).read_text()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)));Thread(target=http.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{http.server_port}/master/knowledge/index.html'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('UC_CHROMIUM','/tmp/uc-browser-bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 all_results=[]
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=name=='mobile',has_touch=name=='mobile')
  for route,query in [('browse',''),('article','?article=knowledge.physics.forces'),('guide','?guide=skill.running'),('advanced','?article=knowledge.chemistry.titration'),('depth-diagram','?article=knowledge.mathematics.distributions'),('focused-guide','?achievement=technical%2Ft-database'),('candidate','?achievement=technical%2Ft-gis')]:
   page.goto(base+query);page.wait_for_selector('.book-row',state='attached');page.wait_for_function('document.fonts.status === "loaded"');
   if route=='candidate':page.wait_for_selector('[data-candidate-coverage="direct-core"]')
   page.evaluate(AXE)
   res=page.evaluate('async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","best-practice"]}})')
   violations=[{'id':v['id'],'nodes':[n['target'] for n in v['nodes']]}for v in res['violations']]
   all_results.append({'route':name+' '+route,'violations':violations});print(name,route,'violations',json.dumps(violations))
  page.close()
 browser.close()
http.shutdown();assert not any(r['violations'] for r in all_results),all_results
