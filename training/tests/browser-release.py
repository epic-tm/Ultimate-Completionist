from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright,expect
import os,json,sys,re,tempfile
module=Path(__file__).resolve().parents[1]
main=Path(os.environ.get('TRAINING_MAIN_ROOT',str(module.parent))).resolve()
qa=Path(os.environ.get('TRAINING_QA_DIR',tempfile.mkdtemp(prefix='uc-training-browser-'))).resolve();qa.mkdir(parents=True,exist_ok=True)
basepath='/Ultimate-Completionist/'
class Handler(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  path=unquote(urlparse(path).path)
  if not path.startswith(basepath):return str(qa/'nonexistent')
  name=Path(path[len(basepath):])
  if '..' in name.parts:return str(qa/'nonexistent')
  return str((module/Path(*name.parts[1:])) if name.parts and name.parts[0]=='training' else (main/name))
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'+basepath;entry=base+'training/index.html'
errors=[];external=[];bad=[];responses=[];passes=[]
def tap(x,m):
 x.tap() if m else x.click()
def shot(p,n):
 assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),n
 p.screenshot(path=str(qa/f'{n}.png'))
def configure(p,game,variant,m):
 p.goto(entry);expect(p.locator('#list .server-row')).to_have_count(4);tap(p.locator(f'[data-id="{game}"]'),m);expect(p.locator(f'[data-id="{game}"]')).to_have_attribute('aria-selected','true');tap(p.locator('#join'),m);expect(p).to_have_url(re.compile(r'/training/play\.html\?game='+game));expect(p.locator('#variant')).to_be_visible();p.locator('#variant').select_option(variant)
def run(browser,name,w,h,m):
 c=browser.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,device_scale_factor=1)
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else(external.append(r.request.url),r.abort()))
 p=c.new_page();p.set_default_timeout(12000);p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:responses.append((r.status,r.url)));p.on('requestfailed',lambda r:bad.append([r.url,r.failure]))
 p.goto(entry);expect(p.locator('#list .server-row')).to_have_count(4);expect(p.get_by_role('link',name='Back')).to_have_attribute('href','../index.html#minigames')
 # Verify exact retirement and no private access path in the public selection.
 assert p.locator('#list .server-row').evaluate_all('(rows)=>rows.map(r=>r.dataset.id)')==['world','memory','maths','ear']
 p.evaluate("""()=>{localStorage.setItem('uc.master.games.v1',JSON.stringify([{schema:1,id:'world',variant:'Capital recall',mode:'daily',level:'normal',metric:'score',value:8,date:'2026-12-27T12:00:00Z',eligible:true,contentVersion:'world-87-v1'}]));localStorage.setItem('uc.root.unrelated.sentinel','untouched')}""")
 shot(p,name+'-entry')
 if not m:
  p.locator('[data-id=world]').focus();p.keyboard.press('ArrowDown');expect(p.locator('[data-id=memory]')).to_have_attribute('aria-selected','true');p.keyboard.press('ArrowUp');expect(p.locator('[data-id=world]')).to_have_attribute('aria-selected','true')
 # World visual flag practice and reveal, guided self-rating.
 configure(p,'world','Flags',m);tap(p.locator('#join'),m);expect(p.locator('.flag-wrap img')).to_be_visible();tap(p.locator('#reveal-training'),m);expect(p.locator('#feedback')).to_contain_text('Reference answer:');shot(p,name+'-world');tap(p.get_by_role('button',name='Needs review',exact=True),m);expect(p.locator('#question')).to_be_visible()
 # Geography Daily typed independent challenge retains older record on save (complete ten).
 configure(p,'world','Capital recall',m);tap(p.locator('[data-mode=daily]'),m);tap(p.locator('#join'),m);expect(p.locator('#capital-answer')).to_be_visible()
 for i in range(10):
  tap(p.get_by_role('button',name='Skip & reveal'),m);expect(p.locator('#feedback')).to_contain_text('Expected answer:')
  if i<9:tap(p.get_by_role('button',name='Next question'),m)
  else:tap(p.get_by_role('button',name='View result'),m)
 expect(p.get_by_role('heading',name='Session complete')).to_be_visible()
 # Maths originally tested all variants; bridge verifies fresh worked multiplication and weak technique log.
 configure(p,'maths','Multiplication',m);tap(p.locator('#join'),m);tap(p.locator('#reveal-training'),m);expect(p.locator('#feedback')).to_contain_text('Split');shot(p,name+'-maths');tap(p.get_by_role('button',name='Needs review',exact=True),m)
 # Memory custom digits accuracy path, with an intentionally missing last position.
 configure(p,'memory','Digits',m);p.locator('#memory-length').fill('8');p.locator('#memory-time').fill('40');tap(p.locator('#join'),m);tap(p.get_by_role('button',name='Begin memorising'),m);digits=''.join(p.locator('.memory-digit').all_inner_texts());assert len(digits)==8;tap(p.get_by_role('button',name='Recall now'),m);p.locator('#digits').fill(digits[:-1]);tap(p.get_by_role('button',name='Check recall'),m);expect(p.get_by_text('7 / 8 positions or tiles correct',exact=True)).to_be_visible()
 tap(p.get_by_text('Review 1 incorrect or missing positions',exact=True),m);expect(p.get_by_text('Recalled: Not recalled',exact=False)).to_be_visible();shot(p,name+'-memory')
 # Actual original synthesized note/reference lifecycle. No melody or downloaded audio.
 configure(p,'ear','Note with reference',m);tap(p.locator('#join'),m);expect(p.locator('#listen')).to_be_visible()
 assert p.locator('#choices button').evaluate_all('(xs)=>xs.every(x=>x.disabled)')
 p.locator('#play-volume').focus();p.locator('#play-volume').press('Home');tap(p.locator('#listen'),m);expect(p.locator('#audio-status')).to_contain_text('Increase tone volume')
 p.locator('#play-volume').press('ArrowRight');p.locator('#play-volume').press('ArrowRight');tap(p.locator('#listen'),m);expect(p.locator('#audio-status')).to_contain_text('Sound played',timeout=8000);tap(p.locator('#choices button').first,m);expect(p.locator('#feedback')).to_be_visible();shot(p,name+'-ear')
 # Public routes do not permit retired games or arbitrary strategy/Arcade.
 for g in ['knowledge','strategy','reflex','typing','arcade']:
  p.goto(base+'training/play.html?game='+g);expect(p.locator('#lobby h2')).to_have_text('World Explorer');assert p.locator('#variant option').evaluate_all('(xs)=>xs.some(x=>x.value==="Flags")')
 p.goto(entry);tap(p.locator('#records'),m);expect(p.get_by_role('heading',name='Personal records',exact=True)).to_be_visible();expect(p.get_by_text('87-entry edition (historical)',exact=False)).to_be_visible();shot(p,name+'-records')
 rec=p.evaluate("JSON.parse(localStorage.getItem('uc.master.games.v1'))")
 assert rec[0]['contentVersion']=='world-87-v1' and rec[0]['value']==8
 assert any(r.get('contentVersion')=='world-195-capital-recall-v1' for r in rec)
 assert any(r.get('id')=='memory' and r.get('practiceLength')==8 for r in rec)
 assert p.evaluate("localStorage.getItem('uc.root.unrelated.sentinel')")=='untouched'
 p.goto(entry);tap(p.get_by_role('link',name='Sources',exact=True),m);expect(p.get_by_role('heading',name='Sources & limitations')).to_be_visible()
 passes.append(f'{name}: exact public subpath entry four rows, selected World/MATHS/Memory/Ear real workflows, typed daily, history preserved and unsupported routes refused, sources checked');c.close()
with sync_playwright() as pw:
 which=sys.argv[1] if len(sys.argv)>1 else 'both'
 if which in ('both','chromium'):
  b=pw.chromium.launch(executable_path=os.environ.get('TRAINING_CHROMIUM_PATH') or None,args=['--no-sandbox','--disable-dev-shm-usage'])
  run(b,'chromium-desktop',1440,900,False);run(b,'chromium-mobile',390,844,True);run(b,'chromium-narrow',320,568,True);b.close()
 if which in ('both','webkit'):
  b=pw.webkit.launch(executable_path=os.environ.get('TRAINING_WEBKIT_PATH') or None,headless=True)
  run(b,'webkit-mobile',390,844,True);b.close()
s.shutdown();assert not errors,errors;assert not external,external
assert not [(status,url) for status,url in responses if status>=400],[(status,url) for status,url in responses if status>=400]
assert not [r for r in bad if not(r[1] and any(x in r[1] for x in ('ERR_ABORTED','cancelled','Cancelled')))],bad
out={'passes':passes,'pageErrors':errors,'externalRequests':external,'failedResources':bad,'httpErrors':[], 'physical_iPhone':False}
(qa/(which+'-browser-report.json')).write_text(json.dumps(out,indent=2));print(json.dumps(out,indent=2));print('QA output:',qa)
