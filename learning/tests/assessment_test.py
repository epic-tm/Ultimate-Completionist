"""Exact public-route host regression: generated academic practice gates + simulated due return."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from datetime import datetime,timedelta
import argparse,os,json,re
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)));Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/learning/'
parser=argparse.ArgumentParser();parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium');parser.add_argument('--screenshots',default='/tmp/uc-learning-assessment');args=parser.parse_args();out=Path(args.screenshots);out.mkdir(parents=True,exist_ok=True)
lessons=json.loads((ROOT/'learning/academic/lessons.json').read_text());K='uc.learning.public.v1.uc-master-recall-v1'
with sync_playwright() as pw:
 b=pw.webkit.launch(**({'executable_path':os.environ['WEBKIT']} if os.environ.get('WEBKIT') else {}),headless=True) if args.engine=='webkit' else pw.chromium.launch(**({'executable_path':os.environ['CHROMIUM']} if os.environ.get('CHROMIUM') else {}),args=['--no-sandbox','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[];blocked=[];bad=[]
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) and r.request.method=='GET' else (blocked.append(r.request.url),r.abort()))
 p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None)
 def touch(loc):
  loc.evaluate("(e)=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})");loc.tap()
 def press(action):touch(p.locator('[data-vp-action="'+action+'"]'))
 for lesson in lessons:
  id=lesson['id'];p.goto(base+'index.html?view=academy&topic='+id);expect(p.locator('[data-vp-action=guided]')).to_be_visible()
  def q(phase):return p.evaluate("([id,phase])=>{const M=window.UCValidatedPractice,c=JSON.parse(localStorage.getItem('uc.learning.public.v1.'+M.key));return M.banks[id][phase][c.topics[id].next[phase]-1]}",[id,phase])
  def fill(question):
   for i,f in enumerate(question['fields']):
    p.locator(f'#vp-value-{i}').fill(p.evaluate('(v)=>window.UCValidatedPractice.display(v)',f['value']))
    if f.get('unit'):p.locator(f'#vp-unit-{i}').select_option(f['unit'])
   p.locator(f"[name=vp-concept][value='{question['concept']['correct']}']").check()
   touch(p.locator('#ac-vp-answer button[type=submit]'));expect(p.locator('#vp-feedback h4').first).to_have_text('Correct')
  def status():return p.evaluate("(id)=>{const E=window.UCLearning,s=JSON.parse(localStorage.getItem('uc.learning.public.v1.'+E.key));return E.status(s?.topics?.[id])}",id)
  press('guided');first=q('guided');press('reveal');expect(p.locator('#vp-feedback')).to_contain_text('unscored');assert status()['attempts']==0
  press('retry');second=q('guided');assert second['id']!=first['id'];fill(second);press('next')
  fill(q('independent'));press('next');fill(q('assessA'));press('next');fill(q('assessB'));press('next');expect(p.locator('#ac-stage-title')).to_contain_text('Local practice check passed');assert status()['verified']
  press('retention');expect(p.locator('#ac-body')).to_contain_text('Available after');assert p.locator('[data-vp-action=retention-start]').count()==0
  # Simulate the passage of time by backdating this fresh fixture's attempt timestamps;
  # not actual elapsed retention, no user/account data. This works identically on both engines.
  p.evaluate("(id)=>{const M=window.UCValidatedPractice,E=window.UCLearning,ek='uc.learning.public.v1.'+E.key,mk='uc.learning.public.v1.'+M.key,t=Date.now()-25*3600000,e=JSON.parse(localStorage.getItem(ek)),v=JSON.parse(localStorage.getItem(mk));e.topics[id].attempts.forEach(a=>a.at=t);v.topics[id].verifiedAt=t;localStorage.setItem(ek,JSON.stringify(e));localStorage.setItem(mk,JSON.stringify(v))}",id)
  p.reload();press('retention');press('retention-start');fill(q('retention'));press('next');expect(p.locator('#ac-stage-title')).to_contain_text('Delayed practice check passed');assert status()['retained']
  assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1');p.locator('#ac-stage-title').scroll_into_view_if_needed();p.screenshot(path=str(out/f'{args.engine}-{lesson["subject"]}-delay.png'))
  assert p.evaluate("id=>{const M=window.UCValidatedPractice,E=window.UCLearning,v=JSON.parse(localStorage.getItem('uc.learning.public.v1.'+M.key)),e=JSON.parse(localStorage.getItem('uc.learning.public.v1.'+E.key));return !JSON.stringify(v).includes('answer')&&e.topics[id].attempts.every(a=>Object.keys(a).every(k=>['kind','score','at','assisted','delayed','grading'].includes(k)))}",id)
 # Real same-card due reappearance after simulated clock shift (Chromium clock API).
 if args.engine=='chromium':
  p.goto(base+'index.html?view=atlas');touch(p.get_by_role('link',name='Scheduled capital review'));expect(p.get_by_label('Choose Recall deck')).to_be_visible()
  touch(p.get_by_role('button',name=re.compile('Start review')));touch(p.get_by_role('button',name='Show answer'));touch(p.locator('[data-rating="1"]'))
  st=p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',K);log=st['logs'][-1];card=next(x for x in st['cards'] if x['id']==log['cardId']);due=card['schedule']['dueAt'];p.clock.set_fixed_time(datetime.fromisoformat(due.replace('Z','+00:00'))+timedelta(seconds=5));p.reload();expect(p.get_by_label('Choose Recall deck')).to_be_visible();touch(p.get_by_role('button',name=re.compile('Start review')));expect(p.locator('.recall-card h3')).to_have_text(card['front']);touch(p.get_by_role('button',name='Show answer'));touch(p.locator('[data-rating="3"]'));st=p.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',K);assert st['logs'][-1]['cardId']==log['cardId'] and st['logs'][-1]['rating']==3 and len(st['cards'])==231;p.screenshot(path=str(out/'chromium-due-return.png'))
 assert not errors and not blocked and not bad,(errors,blocked,bad)
 print('PASS',args.engine,'three actual guided/unscored, independent, two application checks, 24-hour gate and simulated delayed success; no raw answers in learning logs; real due-return checked when Chromium')
 c.close();b.close()
