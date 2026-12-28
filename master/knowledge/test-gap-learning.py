"""Exercise all six learning-only pairs in desktop/mobile Chromium with Recall links and axe."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os,json,subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.environ.get('UC_GAP_SCREENSHOTS','/tmp/uc-gap-learning-shots'));OUT.mkdir(parents=True,exist_ok=True)
AXE=Path(os.environ.get('UC_AXE','/tmp/uc-browser-deps/node_modules/axe-core/axe.min.js')).read_text()
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {gapArticles,gapGuides} from './master/knowledge/content.js';console.log(JSON.stringify({articles:gapArticles,guides:gapGuides}));"],cwd=ROOT,text=True))
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)));Thread(target=http.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{http.server_port}/master/knowledge/index.html'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('UC_CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=name=='mobile',has_touch=name=='mobile');errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  for a,g in zip(data['articles'],data['guides']):
   page.goto(f'{base}?article={a["id"]}');page.wait_for_selector('.cover-head h2');page.wait_for_function('document.fonts.status === "loaded"');assert page.locator('.cover-head h2').inner_text()==a['title'];assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert page.locator('.recall-item').count()==4;assert not page.locator('.achievement-entry a').count();assert page.get_by_role('link',name='Study in Recall').get_attribute('href').endswith('article='+a['id']);assert page.get_by_role('link',name='Knowledge Arena').get_attribute('href').endswith('article='+a['id']);
   if a.get('diagram'):
    page.locator('.diagram').scroll_into_view_if_needed();assert page.locator('.diagram svg[role=img]').count()==1;page.screenshot(path=str(OUT/f'{name}-{a["diagram"]}.png'))
   page.evaluate(AXE);result=page.evaluate('async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","best-practice"]}})');assert not result['violations'],[(v['id'],[n['target'] for n in v['nodes']]) for v in result['violations']];
   page.locator('.recall-item').first.locator('summary').click();assert page.locator('.recall-item[open] p').first.is_visible()
   page.get_by_role('link',name=g['title']+' Handbook',exact=False).click();assert page.locator('.cover-head h2').inner_text()==g['title'];assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert page.locator('.recall-item').count()==4;assert not page.locator('.achievement-entry a').count();assert page.get_by_role('link',name='Study in Recall').get_attribute('href').endswith('guide='+g['id']);assert 'Learning pathway only.' in page.locator('#document').inner_text();assert page.locator('.check-item input').count()>=3;
   if g['id']=='skill.proportional-numeracy':
    assert page.get_by_role('link',name='Maths Rush').get_attribute('href').endswith('game=maths&variant=proportions')
   page.locator('.check-item input').first.check();page.reload();assert page.locator('.check-item input').first.is_checked();page.locator('.check-item input').first.uncheck();
   page.evaluate(AXE);result=page.evaluate('async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","best-practice"]}})');assert not result['violations'],[(v['id'],[n['target'] for n in v['nodes']]) for v in result['violations']];
   if g['id'] in ['skill.proportional-numeracy','skill.original-choreography','skill.isolated-network-lab','skill.instructor-led-cycling']:
    page.locator('.cover-head').scroll_into_view_if_needed();page.screenshot(path=str(OUT/f'{name}-{g["id"]}.png'));page.locator('.recipe-steps').scroll_into_view_if_needed();page.screenshot(path=str(OUT/f'{name}-{g["id"]}-exercises.png'))
  for item in data['articles']+data['guides']:
   page.goto(base.replace('knowledge/index.html','recall/index.html')+'?'+item['kind']+'='+item['id']);page.wait_for_selector('.review-summary');assert page.locator('.filter-note').count()==1
   stored=json.loads(page.evaluate("localStorage.getItem('uc-master-recall-v1')"));matching=[c for c in stored['cards'] if c['links'].get(item['kind'])==item['id']];assert len(matching)==4,(item['id'],matching)
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert len({c['id'] for c in stored['cards']})==len(stored['cards'])
  for item in data['articles']:
   game=base.replace('knowledge/index.html','games/index.html')+'?game=knowledge&article='+item['id']
   page.goto(game);page.locator('#variant option:checked').filter(has_text='Article recall').wait_for(state='attached');page.locator('#join').click();page.locator('#session-content').wait_for();content=page.locator('#session-content')
   shown=content.inner_text();questions=[q for q in item['recall'] if q['question'] in shown];assert len(questions)==1,(item['id'],shown)
   page.get_by_role('button',name='Reveal answer',exact=True).click();assert questions[0]['answer'] in content.inner_text();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
  assert not errors,errors;print(name,'6 article → guide links, 12 actual linked Recall decks, 6 playable Knowledge Arena links, local checklists, no achievement links, no overflow, 12 axe scans passed')
  page.close()
 browser.close()
http.shutdown()
