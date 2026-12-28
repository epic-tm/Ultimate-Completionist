"""Render every content route and all proposed achievement deep links on desktop/mobile Chromium."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os, json, subprocess
from urllib.parse import quote
ROOT=Path(__file__).resolve().parents[2]
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {allEntries,specialistGuides} from './master/knowledge/content.js';import {candidateGuideUpgrades} from './master/knowledge/candidate-guide-upgrades.js';console.log(JSON.stringify({entries:allEntries.map(({id,title,kind})=>({id,title,kind})),candidates:candidateGuideUpgrades,focused:specialistGuides.flatMap(g=>g.achievementIds.map(id=>({id,domain:g.domain,title:g.title,guideId:g.id})))}))"],cwd=ROOT,text=True))
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)));Thread(target=http.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{http.server_port}/master/knowledge/index.html';total=0
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('UC_CHROMIUM','/tmp/uc-browser-bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=name=='mobile',has_touch=name=='mobile');errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  for item in data['entries']:
   page.goto(f'{base}?{"article" if item["kind"]=="article" else "guide"}={quote(item["id"])}',wait_until='domcontentloaded');page.wait_for_selector('.cover-head h2');assert page.locator('.cover-head h2').inner_text()==item['title'],(name,item);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(name,item);assert page.locator('.recall-item').count()>=2,(name,item);total+=1
  for item in data['focused']:
   page.goto(f'{base}?achievement={quote(item["domain"]+"/"+item["id"],safe="")}',wait_until='domcontentloaded');page.wait_for_selector('.cover-head h2');assert page.locator('.cover-head h2').inner_text()==item['title'],(name,item);assert 'Focused pathway' in page.locator('.cover-head p').inner_text();link=page.locator(f'.achievement-entry a[href="../atlas.html?achievement={quote(item["domain"]+"/"+item["id"],safe="")}"]');link.wait_for(state='attached');assert link.count()==1,(name,item);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');total+=1
  for ach,m in data['candidates'].items():
   page.goto(f'{base}?achievement={quote(m["domain"]+"/"+ach,safe="")}',wait_until='domcontentloaded');page.wait_for_selector('[data-candidate-coverage="direct-core"]');assert page.locator('.candidate-notice h3').inner_text()==m['title'],(name,ach);link=page.locator(f'.achievement-entry a[href="../atlas.html?achievement={quote(m["domain"]+"/"+ach,safe="")}"]');link.wait_for(state='attached');assert link.count()==1,(name,ach);assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(name,ach);total+=1
  assert not errors,errors;print(name, f'{len(data["entries"])} content routes + {len(data["candidates"])} candidate deep links + {len(data["focused"])} focused links passed');page.close()
 browser.close()
http.shutdown();print('Rendered route visits:',total)
