"""Run from repo root: UC_CHROMIUM=/path/to/chromium python master/recall/tests/browser_test.py.
Requires Python playwright. Starts a loopback-only static server. Uses only synthetic review data.
"""
import functools, http.server, json, os, pathlib, tempfile, threading, wave
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[3]
OUTPUT=pathlib.Path(os.environ.get('UC_RECALL_SHOTS','/tmp/uc-recall-shots'));OUTPUT.mkdir(exist_ok=True,parents=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/master/recall/index.html'
KEY='uc-master-recall-v1'
def saved(page):return json.loads(page.evaluate(f'localStorage.getItem("{KEY}")'))
def screenshot(page,name):page.screenshot(path=str(OUTPUT/name))
def boot(page,url=base):page.goto(url);page.locator('.review-summary').wait_for();page.evaluate('document.fonts.ready')
AXE=pathlib.Path(os.environ['UC_AXE_JS']).read_text() if os.environ.get('UC_AXE_JS') else None
def audit(page,view):
 if not AXE:return
 if not page.evaluate('typeof axe!=="undefined"'):page.evaluate(AXE)
 violations=page.evaluate("async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));}")
 assert not violations,(view,violations)
def no_overflow(page,width):assert page.evaluate('document.documentElement.scrollWidth')<=width
with sync_playwright() as pw:
 launch={'args':['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']}
 if os.environ.get('UC_CHROMIUM'):launch['executable_path']=os.environ['UC_CHROMIUM']
 browser=pw.chromium.launch(**launch)
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=name=='mobile',is_mobile=name=='mobile',accept_downloads=True);page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));boot(page);no_overflow(page,w);audit(page,name+' decks');screenshot(page,f'{name}-decks.png');assert len(saved(page)['cards'])>=25
  # Manual retrieval and keyboard grading, persisted after reload.
  page.get_by_role('button',name='Start review').click();audit(page,name+' review prompt');page.get_by_role('button',name='Show answer').click();audit(page,name+' revealed');assert page.locator('.rating-grid button').count()==4;no_overflow(page,w);screenshot(page,f'{name}-review.png')
  if name=='desktop':page.keyboard.press('3')
  else:page.locator('[data-rating="3"]').click()
  page.wait_for_function(f'JSON.parse(localStorage.getItem("{KEY}")).logs.length === 1');log=saved(page)['logs'][0];assert log['rating']==3
  page.reload();page.locator('.review-summary').wait_for();assert len(saved(page)['logs'])==1
  # Search, personal deck, text card, media card, front occlusion and card editing.
  page.locator('#card-search').fill('acceleration');assert page.locator('.cards-list details').count()>=1
  page.get_by_role('button',name='Craft cards').click();page.locator('#deck-name').fill('Test personal deck');page.locator('#deck-desc').fill('Synthetic test');page.get_by_role('button',name='Create deck').click();audit(page,name+' craft');page.locator('#front').fill('Text prompt');page.locator('#back').fill('Text response');page.locator('#tags').fill('test, practice');page.locator('#card-form button[type=submit]').click();assert any(c['front']=='Text prompt' for c in saved(page)['cards'])
  page.locator('#front').fill('Hidden image label');page.locator('#back').fill('Slope');page.locator('#front-file').set_input_files(str(ROOT/'master/recall/art/velocity-graph.png'));page.locator('#mask-enabled').wait_for();page.locator('#mask-enabled').check();page.locator('.media-mask').wait_for();frame=page.locator('.editor-preview .media-frame.draw');frame.scroll_into_view_if_needed();rect=frame.bounding_box();page.mouse.move(rect['x']+rect['width']*.3,rect['y']+rect['height']*.08);page.mouse.down();page.mouse.move(rect['x']+rect['width']*.8,rect['y']+rect['height']*.24,steps=4);page.mouse.up();assert 28<=float(page.locator('#mask-x').input_value())<=31;page.locator('#mask-x').fill('30');page.locator('#mask-y').fill('8');page.locator('#mask-w').fill('50');no_overflow(page,w);screenshot(page,f'{name}-craft.png');page.locator('#card-form button[type=submit]').click();assert any(c['mask'] and c['front']=='Hidden image label' for c in saved(page)['cards'])
  # Audio upload, actual embedded audio. The fixture contains silence, not a protected song.
  with tempfile.NamedTemporaryFile(suffix='.wav') as f:
   with wave.open(f.name,'wb') as sound:sound.setnchannels(1);sound.setsampwidth(1);sound.setframerate(8000);sound.writeframes(bytes([128])*800)
   page.locator('#front').fill('Audio identification');page.locator('#back').fill('Silent test');page.locator('#front-file').set_input_files(f.name);page.locator('audio').wait_for();duration=page.locator('audio').evaluate("a=>new Promise((resolve,reject)=>{let t=setTimeout(()=>reject(Error('audio decode timeout')),3000);a.onloadedmetadata=()=>{clearTimeout(t);resolve(a.duration)};a.onerror=()=>{clearTimeout(t);reject(Error('audio decode error'))};a.load()})");assert .09<duration<.11;page.locator('#card-form button[type=submit]').click()
  assert any(c['mediaFront'] and c['mediaFront'].startswith('data:audio/') for c in saved(page)['cards'])
  page.locator('#private-search').fill('Text prompt');page.get_by_role('button',name='Text prompt Edit').click();page.locator('#front').fill('Edited prompt');page.locator('#card-form button[type=submit]').click();assert any(c['front']=='Edited prompt' for c in saved(page)['cards'])
  # Archive and restore a card and a deck without deleting their history or schedules.
  page.locator('#private-search').fill('Edited prompt');page.get_by_role('button',name='Edited prompt Edit').click();page.get_by_role('button',name='Archive card').click();assert any(c['front']=='Edited prompt' and c['archived'] for c in saved(page)['cards']);page.locator('#private-search').fill('Edited prompt');page.get_by_role('button',name='Edited prompt Archived · Edit').click();page.get_by_role('button',name='Restore card').click();assert any(c['front']=='Edited prompt' and not c['archived'] for c in saved(page)['cards']);page.get_by_role('button',name='Archive',exact=True).click();assert saved(page)['decks'][-1]['archived'];page.get_by_role('button',name='Restore',exact=True).click();assert not saved(page)['decks'][-1]['archived']
  # Switch to personal deck review, confirm masked image is hidden on front and revealed on back.
  page.get_by_role('button',name='Decks',exact=True).click();page.get_by_role('button',name='Test personal deck',exact=False).click();page.get_by_role('button',name='Start review').click();page.get_by_role('button',name='Show answer').click();page.locator('[data-rating="4"]').click();page.locator('.review-card .media-mask').wait_for();page.get_by_role('button',name='Show answer').click();assert page.locator('.review-card .media-mask').count()==0;screenshot(page,f'{name}-occlusion.png');page.locator('[data-rating="3"]').click()
  page.get_by_role('button',name='Records',exact=True).click();page.locator('#stats-deck').select_option('');no_overflow(page,w);audit(page,name+' records');screenshot(page,f'{name}-records.png');assert 'Revi' in page.locator('.records-panel').inner_text();
  with page.expect_download() as downloading:page.get_by_role('button',name='Export JSON backup').click()
  path=downloading.value.path();backup=json.loads(pathlib.Path(path).read_text());assert len(backup['logs'])==3
  # Reject corrupt backup without changing storage. Import normal backup is idempotent.
  bad=json.loads(json.dumps(backup));bad['cards'][0]['mediaFront']='data:image/svg+xml;base64,PHN2Zz4=';before=page.evaluate(f'localStorage.getItem("{KEY}")');page.locator('#import-backup').set_input_files({'name':'evil.json','mimeType':'application/json','buffer':json.dumps(bad).encode()});page.get_by_role('status').get_by_text('Import rejected',exact=False).wait_for();assert before==page.evaluate(f'localStorage.getItem("{KEY}")')
  page.locator('#import-backup').set_input_files({'name':'valid.json','mimeType':'application/json','buffer':json.dumps(backup).encode()});page.get_by_role('button',name='Confirm import').click();page.get_by_role('status').get_by_text('Import complete',exact=False).wait_for();assert len(saved(page)['logs'])==3
  page.locator('#tsv-file').set_input_files({'name':'literal.tsv','mimeType':'text/tab-separated-values','buffer':b'<img src=x onerror=alert(1)>\tLiteral string\n2+2\t4'});page.get_by_role('button',name='Confirm import').click();page.get_by_role('status').get_by_text('2 text cards imported',exact=False).wait_for();assert any(c['front']=='<img src=x onerror=alert(1)>' for c in saved(page)['cards']);assert not errors,errors
  page.get_by_role('button',name='Decks',exact=True).click();page.locator('#card-search').fill('<img');assert page.locator('.cards-list').get_by_text('<img src=x onerror=alert(1)>',exact=True).count()>0;assert page.locator('.cards-list img[src=x]').count()==0
  # Defaults work at smaller 320px width and persistent export/import storage has not touched any legacy keys.
  if name=='mobile':page.set_viewport_size({'width':320,'height':700});no_overflow(page,320)
  keys=page.evaluate('Object.keys(localStorage)');assert set(keys)<={KEY,'uc.master.resume.v1'},keys
  print(name,'passed; cards:',len(saved(page)['cards']),'logs:',len(saved(page)['logs']),'no page errors; screenshots:',OUTPUT)
  ctx.close()
 # Integrated academic cross-link (if manifest is present in checkout).
 academic=ROOT/'master/academics/manifest.json';knowledge=ROOT/'master/knowledge/content.js';page=browser.new_page(viewport={'width':1440,'height':900});
 if academic.exists():
  item=json.loads(academic.read_text())['recallCards'][0];boot(page,base+'?topic='+item['topicId']);assert any(c['links'].get('topic')==item['topicId'] for c in saved(page)['cards']);assert page.locator('.filter-note').count()==1;page.get_by_role('button',name='Start review').click();page.get_by_role('button',name='Show answer').click();assert page.locator('a[href*="academics/index.html?topic="]').count()==1;print('Academic deep link passed')
 if knowledge.exists():
  boot(page);expected=page.evaluate("async()=>{const m=await import('/master/knowledge/content.js');return {article:m.articles.reduce((n,x)=>n+m.getRecallCards(x.id).length,0),guide:m.guides.reduce((n,x)=>n+m.getRecallCards(x.id).length,0)}}")
  for key,mode in [('article','encyclopedia'),('guide','handbook')]:
   linked=[c for c in saved(page)['cards'] if c['links'].get(key)];assert len(linked)==expected[key]>0,(key,len(linked),expected[key]);first=linked[0];boot(page,base+'?'+key+'='+first['links'][key]);page.get_by_role('button',name='Start review').click();page.get_by_role('button',name='Show answer').click();assert page.locator('a[href*="knowledge/index.html?mode='+mode+'&entry="]').count()==1;print(f'Actual {mode} provider: {len(linked)} linked cards, deep link passed')
 # Corrupt or incompatible stored records must be downloadable unchanged; no overwrite.
 rescue=browser.new_page(viewport={'width':390,'height':844},accept_downloads=True);boot(rescue);rescue.evaluate(f'localStorage.setItem("{KEY}","CORRUPT ORIGINAL RECORDS")');rescue.reload();rescue.locator('.review-summary').wait_for();assert rescue.evaluate(f'localStorage.getItem("{KEY}")')=='CORRUPT ORIGINAL RECORDS';rescue.get_by_role('button',name='Records').click()
 with rescue.expect_download() as downloading:rescue.get_by_role('button',name='Download original unreadable records unchanged').click()
 assert pathlib.Path(downloading.value.path()).read_text()=='CORRUPT ORIGINAL RECORDS';print('Read-only raw storage recovery passed')
 browser.close()
server.shutdown()
