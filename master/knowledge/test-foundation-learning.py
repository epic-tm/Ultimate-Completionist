"""Render, practise and verify all manual-dexterity routes without changing achievement data."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from urllib.parse import quote
from playwright.sync_api import sync_playwright
import os,json,subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.environ.get('UC_FOUNDATION_SHOTS','/tmp/uc-foundation-shots'));OUT.mkdir(parents=True,exist_ok=True)
ENGINE=os.environ.get('UC_FOUNDATION_ENGINE','chromium')
AXE=Path(os.environ.get('UC_AXE','/tmp/uc-browser-deps/node_modules/axe-core/axe.min.js')).read_text() if ENGINE=='chromium' else None
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {foundationArticles,foundationGuides} from './master/knowledge/content.js';console.log(JSON.stringify({articles:foundationArticles,guides:foundationGuides}));"],cwd=ROOT,text=True))
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)));Thread(target=http.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{http.server_port}/master/knowledge/index.html'

def overflow(page):
 return page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth+1')

def inspect(page,item,name,screenshot=True):
 page.wait_for_selector('.cover-head h2');assert page.locator('.cover-head h2').inner_text()==item['title'];assert overflow(page),(name,item['id'])
 assert page.locator('.recall-item').count()==4
 assert page.get_by_role('link',name='Study in Recall').get_attribute('href').endswith(item['kind']+'='+item['id'])
 page.wait_for_function('document.fonts.status === "loaded"')
 if screenshot:
  page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(OUT/f'{name}-{item["id"]}-top.png'))
 if item.get('diagram'):
  figure=page.locator('.diagram');figure.scroll_into_view_if_needed();assert figure.locator('svg[role=img]').count()==1
  assert figure.locator('svg').get_attribute('aria-label') and figure.locator('figcaption').inner_text()
  if screenshot:
   page.screenshot(path=str(OUT/f'{name}-{item["diagram"]}.png'))
   figure.screenshot(path=str(OUT/f'{name}-{item["diagram"]}-figure.png'))
 assert overflow(page)
 if AXE:
  page.evaluate(AXE)
  result=page.evaluate('async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","best-practice"]}})')
  assert not result['violations'],[(item['id'],v['id'],[n['target'] for n in v['nodes']]) for v in result['violations']]
 page.locator('.recall-item').first.locator('summary').click();assert page.locator('.recall-item[open] p').first.is_visible()

with sync_playwright() as p:
 browser=p.webkit.launch(headless=True) if ENGINE=='webkit' else p.chromium.launch(executable_path=os.environ.get('UC_CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=name=='mobile',has_touch=name=='mobile');errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(base+'?guide=skill.speedcubing');page.wait_for_selector('.check-item input');page.locator('.check-item input').first.check()
  before=json.loads(page.evaluate("localStorage.getItem('uc.master.knowledge.v1')"))
  assert before['milestones']['skill.speedcubing']==[0]
  for a in data['articles']:
   page.goto(f'{base}?article={a["id"]}')
   inspect(page,a,name)
   assert page.get_by_role('link',name='Knowledge Arena').get_attribute('href').endswith('game=knowledge&article='+a['id'])
   selected=next(g for g in data['guides'] if g['id'] in a['related'])
   page.get_by_role('link',name=selected['title']+' Handbook',exact=False).click()
   assert page.locator('.cover-head h2').inner_text()==selected['title']
  for g in data['guides']:
   for ach in g['achievementIds']:
    page.goto(f'{base}?achievement={quote("physical/"+ach,safe="")}')
    page.wait_for_selector('.cover-head h2')
    assert page.locator('.cover-head h2').inner_text()==g['title'],(name,ach)
    assert 'Focused pathway' in page.locator('.cover-head p').inner_text()
    link=page.locator(f'.achievement-entry a[href="../atlas.html?achievement={quote("physical/"+ach,safe="")}"]');link.wait_for(state='attached');assert link.count()==1
    assert overflow(page)
   page.goto(f'{base}?guide={g["id"]}')
   inspect(page,g,name)
   assert page.locator('.recipe-steps li').count()>=6
   assert 'Checking them never grants an achievement' in page.locator('#document').inner_text()
   page.locator('.check-item input').first.check();page.reload();assert page.locator('.check-item input').first.is_checked()
   persisted=json.loads(page.evaluate("localStorage.getItem('uc.master.knowledge.v1')"))
   assert persisted['milestones']['skill.speedcubing']==[0] and persisted['milestones'][g['id']]==[0]
   page.locator('.check-item input').first.uncheck()
   page.locator('.recipe-steps').scroll_into_view_if_needed()
   page.screenshot(path=str(OUT/f'{name}-{g["id"]}-practice.png'))
  # Each focused route's original broad path is still reachable and its prior local state persists.
  page.goto(base+'?guide=skill.speedcubing');assert page.locator('.cover-head h2').inner_text()=='Speedcubing and blindfold solving';assert page.locator('.check-item input').first.is_checked()
  for item in data['articles']+data['guides']:
   page.goto(base.replace('knowledge/index.html','recall/index.html')+'?'+item['kind']+'='+item['id']);page.wait_for_selector('.review-summary');assert page.locator('.filter-note').count()==1
   stored=json.loads(page.evaluate("localStorage.getItem('uc-master-recall-v1')"));matching=[c for c in stored['cards'] if c['links'].get(item['kind'])==item['id']]
   assert len(matching)==4,(item['id'],matching)
   assert overflow(page);assert len({c['id'] for c in stored['cards']})==len(stored['cards'])
  for item in data['articles']:
   page.goto(base.replace('knowledge/index.html','games/index.html')+'?game=knowledge&article='+item['id'])
   page.locator('#variant option:checked').filter(has_text='Article recall').wait_for(state='attached');page.locator('#join').click();page.locator('#session-content').wait_for();content=page.locator('#session-content')
   shown=content.inner_text();questions=[q for q in item['recall'] if q['question'] in shown];assert len(questions)==1,(item['id'],shown)
   page.get_by_role('button',name='Reveal answer',exact=True).click();assert questions[0]['answer'] in content.inner_text();assert overflow(page)
  assert not errors,errors;print(ENGINE,name,'7 content routes, 13 exact achievement links, seven linked Recall libraries, two playable Knowledge Arena links, prior checklist preserved'+(', seven axe scans passed' if AXE else ', accessibility scan not run in this engine'))
  page.close()
 # Extra narrow viewport: real mobile reflow for every new route, no horizontal overflow.
 page=browser.new_page(viewport={'width':320,'height':720},device_scale_factor=1,is_mobile=True,has_touch=True)
 for item in data['articles']+data['guides']:
  page.goto(f'{base}?{item["kind"]}={item["id"]}');page.wait_for_selector('.cover-head h2');assert overflow(page),item['id']
 page.close();browser.close()
http.shutdown()
