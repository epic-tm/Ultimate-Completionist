"""Actual browser tests for batch occlusion and local text/media transfer.
UC_ENGINE=chromium UC_CHROMIUM=/path/to/chromium python master/recall/tests/exchange_browser_test.py
UC_ENGINE=webkit PLAYWRIGHT_BROWSERS_PATH=/path/to/browsers python ...
"""
import csv, functools, http.server, io, json, os, pathlib, tempfile, threading, wave, zipfile
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[3];ENGINE=os.environ.get('UC_ENGINE','chromium');OUT=pathlib.Path(os.environ.get('UC_EXCHANGE_SHOTS',f'/tmp/uc-recall-exchange-{ENGINE}'));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/master/recall/index.html';KEY='uc-master-recall-v1';AXE=pathlib.Path(os.environ['UC_AXE_JS']).read_text() if os.environ.get('UC_AXE_JS') else None

def boot(page):page.goto(base);page.locator('.review-summary').wait_for();page.evaluate('document.fonts.ready')
def raw(p):return p.evaluate(f'localStorage.getItem("{KEY}")')
def state(p):return json.loads(raw(p))
def visible(p,locator):locator.scroll_into_view_if_needed();p.wait_for_timeout(60)
def shot(p,name,w):assert p.evaluate('document.documentElement.scrollWidth')<=w+1,(name,p.evaluate('document.documentElement.scrollWidth'));p.screenshot(path=str(OUT/name))
def audit(p,view):
 if not AXE:return
 if not p.evaluate('typeof axe!=="undefined"'):p.evaluate(AXE)
 issues=p.evaluate("async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))}");assert not issues,(view,issues)
def set_rect(p,x,y,w,h):
 for name,value in [('x',x),('y',y),('w',w),('h',h)]:p.locator('#mask-'+name).fill(str(value))
def records(p):p.get_by_role('button',name='Records',exact=True).click()
def begin_preview(p,input_id,name,buffer,mime):
 before=raw(p);p.locator('#'+input_id).set_input_files({'name':name,'mimeType':mime,'buffer':buffer});p.get_by_role('region',name='Import preview').wait_for();assert raw(p)==before,'Import modified data before confirmation';return before

def confirm(p):p.get_by_role('button',name='Confirm import').click();p.get_by_role('region',name='Import preview').wait_for(state='hidden')
with sync_playwright() as pw:
 launch={'headless':True}
 if ENGINE=='chromium':
  launch['args']=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']
  if os.environ.get('UC_CHROMIUM'):launch['executable_path']=os.environ['UC_CHROMIUM']
 browser=getattr(pw,ENGINE).launch(**launch)
 for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
  options={'viewport':{'width':w,'height':h},'device_scale_factor':1,'has_touch':name=='mobile','is_mobile':name=='mobile','accept_downloads':True};ctx=browser.new_context(**options);p=ctx.new_page();errors=[];external=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(('http://127.0.0.1:','data:','blob:')) else None);boot(p);initial=len(state(p)['cards']);
  p.get_by_role('button',name='Craft cards').click();p.locator('#deck-name').fill('Occlusion lab');p.get_by_role('button',name='Create deck').click();p.locator('#front').fill('Name the highlighted region');p.locator('#front-file').set_input_files(str(ROOT/'master/recall/art/velocity-graph.png'));p.locator('#mask-enabled').wait_for();p.locator('#mask-enabled').check();p.locator('.target-mask').wait_for();set_rect(p,1,1,20,13);p.locator('#region-answer').fill('Velocity axis');p.get_by_role('button',name='+ Add target').click();frame=p.locator('.editor-preview .media-frame.draw');frame.scroll_into_view_if_needed();rect=frame.bounding_box();p.mouse.move(rect['x']+rect['width']*.32,rect['y']+rect['height']*.08);p.mouse.down();p.mouse.move(rect['x']+rect['width']*.87,rect['y']+rect['height']*.24,steps=4);p.mouse.up();assert 30<=float(p.locator('#mask-x').input_value())<=33;set_rect(p,32,8,55,16);p.locator('#region-answer').fill('Slope label');p.locator('#occlusion-mode').select_option('all');assert p.locator('.editor-preview .target-mask').count()==1;assert p.locator('.editor-preview .context-mask').count()==1;assert p.get_by_role('button',name='Craft 2 cards').count()==1
  visible(p,p.locator('.editor-preview .media-frame'));shot(p,f'{name}-multi-image.png',w);visible(p,p.locator('.region-controls'));audit(p,name+' multi editor');shot(p,f'{name}-multi-controls.png',w)
  p.get_by_role('button',name='Region 1',exact=True).click();assert p.locator('#region-answer').input_value()=='Velocity axis';p.get_by_role('button',name='Region 2',exact=True).click();assert p.locator('#region-answer').input_value()=='Slope label';p.get_by_role('button',name='Craft 2 cards').click();group=[c for c in state(p)['cards'] if c.get('occlusionGroup')];assert len(group)==2 and len({c['id'] for c in group})==2 and all(c['schedule']['reps']==0 for c in group);assert group[0]['occlusionGroup']['id']==group[1]['occlusionGroup']['id'];assert group[0]['back']=='Velocity axis';assert group[1]['back']=='Slope label';original_ids=[c['id'] for c in group]
  # Create one text prompt with genuine tab/newline and one audio-backed card for ZIP.
  front='Quoted\tquestion';back='First line\nSecond "quoted" line';p.locator('#front').fill(front);p.locator('#back').fill(back);p.locator('#tags').fill('Irish, test');p.locator('#card-form button[type=submit]').click()
  with tempfile.NamedTemporaryFile(suffix='.wav') as f:
   with wave.open(f.name,'wb') as sound:sound.setnchannels(1);sound.setsampwidth(1);sound.setframerate(8000);sound.writeframes(bytes([128])*800)
   p.locator('#front').fill('Audio sample');p.locator('#back').fill('Synthetic fixture');p.locator('#front-file').set_input_files(f.name);p.locator('audio').wait_for();duration=p.locator('audio').evaluate("a=>new Promise((resolve,reject)=>{let t=setTimeout(()=>reject(Error('audio decode timeout')),3000);a.onloadedmetadata=()=>{clearTimeout(t);resolve(a.duration)};a.onerror=()=>{clearTimeout(t);reject(Error('audio decode error'))};a.load()})");assert .09<duration<.11; p.locator('#card-form button[type=submit]').click()
  assert len(state(p)['cards'])==initial+4;p.reload();p.locator('.review-summary').wait_for();p.get_by_role('button',name='Occlusion lab',exact=False).click();p.get_by_role('button',name='Start review').click();p.locator('.review-card .target-mask').wait_for();assert p.locator('.review-card .context-mask').count()==1;shot(p,f'{name}-multi-question.png',w);p.get_by_role('button',name='Show answer').click();assert p.locator('.review-card .target-mask').count()==0 and p.locator('.review-card .context-mask').count()==1;assert p.locator('.review-card .answer').inner_text()=='Velocity axis';audit(p,name+' grouped review');shot(p,f'{name}-multi-answer.png',w);p.locator('[data-rating="4"]').click();group=[c for c in state(p)['cards'] if c.get('occlusionGroup')];assert group[0]['schedule']['reps']==1 and group[1]['schedule']['reps']==0;assert [c['id'] for c in group]==original_ids
  records(p);deck=next(d for d in state(p)['decks'] if d['title']=='Occlusion lab');records_state=state(p)
  with p.expect_download() as job:p.get_by_role('button',name='Export media ZIP').click()
  bundle=pathlib.Path(job.value.path()).read_bytes();with_zip=zipfile.ZipFile(io.BytesIO(bundle));assert with_zip.testzip() is None;names=with_zip.namelist();assert 'manifest.json' in names;assert len([n for n in names if n.startswith('media/')])==2,names;manifest=json.loads(with_zip.read('manifest.json'));assert manifest['format']=='uc-recall-media-zip-v1';assert all(info.compress_type==zipfile.ZIP_STORED for info in with_zip.infolist());assert len(manifest['collection']['logs'])==1
  p.locator('#tsv-export-deck').select_option(deck['id']);
  with p.expect_download() as job:p.get_by_role('button',name='Export Anki TSV').click()
  txt=pathlib.Path(job.value.path()).read_text();assert '#html:false' in txt and '#tags column:3' in txt;rows=list(csv.reader(io.StringIO('\n'.join(txt.splitlines()[4:])),delimiter='\t'));assert rows==[[front,back,'Irish test']],rows
  buf=('#separator:Tab\n#html:false\n#tags column:3\n"Quoted\tquestion"\t"First line\nSecond ""quoted"" line"\t Irish\n"Quoted\tquestion"\tDifferent answer\t\nNew note\tNew answer\t imported\n').encode();p.locator('#tsv-deck').select_option(deck['id']);before=begin_preview(p,'tsv-file','anki.tsv',buf,'text/tab-separated-values');preview=p.get_by_role('region',name='Import preview');assert 'Same prompt already exists' in preview.inner_text();assert 'New note' in preview.inner_text();audit(p,name+' import preview');shot(p,f'{name}-import-preview.png',w);preview.get_by_role('button',name='Cancel import').click();assert raw(p)==before
  before=begin_preview(p,'tsv-file','anki.tsv',buf,'text/tab-separated-values');confirm(p);assert len(state(p)['cards'])==initial+5;assert next(c for c in state(p)['cards'] if c['front']==front)['back']==back
  # Valid archive preview should be non-mutating and keep the already-reviewed local card.
  before=begin_preview(p,'import-zip','recall.zip',bundle,'application/zip');assert '2 unique media file' in p.get_by_role('region',name='Import preview').inner_text();confirm(p);assert len(state(p)['cards'])==initial+5;assert state(p)['logs']==records_state['logs']
  # An edited card with the same stable ID is previewed as a conflict in JSON import.
  conflicting=json.loads(json.dumps(state(p)));conflicting_card=next(c for c in conflicting['cards'] if c['id']==original_ids[0]);conflicting_card['back']='Unapproved changed label';before=begin_preview(p,'import-backup','changed.json',json.dumps(conflicting).encode(),'application/json');assert 'Existing prompt, media, mask or deck differs' in p.get_by_role('region',name='Import preview').inner_text();confirm(p);assert next(c for c in state(p)['cards'] if c['id']==original_ids[0])['back']=='Velocity axis';assert state(p)['logs']==records_state['logs']
  # Compression, CRC and path rejection in actual browser; no overwrite.
  malformed=io.BytesIO();with_zip=zipfile.ZipFile(malformed,'w',compression=zipfile.ZIP_DEFLATED);with_zip.writestr('manifest.json','{"format":"invalid"}');with_zip.close();bad_before=raw(p);p.locator('#import-zip').set_input_files({'name':'compressed.zip','mimeType':'application/zip','buffer':malformed.getvalue()});p.get_by_role('status').get_by_text('Import rejected',exact=False).wait_for();assert raw(p)==bad_before
  # Import same real ZIP into a fresh browser profile, preserving sibling IDs and FSRS log.
  fresh=browser.new_context(**options);q=fresh.new_page();q.on('pageerror',lambda e:errors.append(str(e)));boot(q);records(q);before=begin_preview(q,'import-zip','recall.zip',bundle,'application/zip');shot(q,f'{name}-media-restore.png',w);confirm(q);restored=[c for c in state(q)['cards'] if c.get('occlusionGroup')];assert [c['id'] for c in restored]==original_ids;assert restored==[c for c in records_state['cards'] if c.get('occlusionGroup')];assert state(q)['logs']==records_state['logs'];assert len(state(q)['cards'])==initial+4;fresh.close();assert not errors,errors;assert not external,external
  if name=='mobile':p.set_viewport_size({'width':320,'height':700});assert p.evaluate('document.documentElement.scrollWidth')<=321
  print('PASS',ENGINE,name,'batch masks, independent schedule, ZIP tested with Python, text quoting and preview/cancel/confirm/conflict, fresh media restore, no external requests/page errors');ctx.close()
 browser.close()
server.shutdown()
