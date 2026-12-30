from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import os,json,re,argparse
ROOT=Path(__file__).resolve().parents[2]

class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)));Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/learning/'
parser=argparse.ArgumentParser();parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium');parser.add_argument('--only',choices=['desktop','mobile','narrow','landscape']);parser.add_argument('--screenshots',default=os.environ.get('UC_LEARNING_EVIDENCE','/tmp/uc-learning-evidence'));args=parser.parse_args();OUT=Path(args.screenshots);OUT.mkdir(parents=True,exist_ok=True)
KEY='uc.learning.public.v1.uc-master-recall-v1';known={r.split('|')[0]:r.split('|')[2] for r in (ROOT/'learning/games/country-source.tsv').read_text().splitlines() if r};lessons=json.loads((ROOT/'learning/academic/lessons.json').read_text())
results=[]
with sync_playwright() as pw:
 b=pw.webkit.launch(**({'executable_path':os.environ['WEBKIT']} if os.environ.get('WEBKIT') else {}),headless=True) if args.engine=='webkit' else pw.chromium.launch(**({'executable_path':os.environ['CHROMIUM']} if os.environ.get('CHROMIUM') else {}),args=['--no-sandbox','--disable-dev-shm-usage'])
 for name,w,h in [('desktop',1440,900),('mobile',390,844),('narrow',320,568),('landscape',844,390)]:
  if args.only and args.only!=name:continue
  label=args.engine+'-'+name;mobile=name!='desktop';c=b.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,device_scale_factor=1,reduced_motion='reduce')
  p=c.new_page();p.set_default_timeout(12000);errors=[];external=[];mutating=[];bad=[];failed=[];console=[];requests=[];taking_screenshot=[False];screenshot_csp=[]
  def guard(r):
   req=r.request
   if req.method not in ('GET','HEAD'):mutating.append([req.method,req.url]);r.abort()
   elif not req.url.startswith(base) and not req.url.startswith('data:'):external.append(req.url);r.abort()
   else:requests.append(req.url);r.continue_()
  c.route('**/*',guard);p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:bad.append([r.status,r.url]) if r.status>=400 else None);p.on('requestfailed',lambda r:failed.append([r.url,r.failure]))
  def on_console(msg):
   if msg.type!='error':return
   if args.engine=='webkit' and taking_screenshot[0] and msg.location.get('lineNumber',0)==0 and msg.text.startswith('Refused to apply a stylesheet because its hash, its nonce, or'):
    screenshot_csp.append(msg.text)
   else:console.append(msg.text)
  p.on('console',on_console)
  def tap(loc):
   if mobile:
    loc.evaluate("(e)=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})")
    loc.tap()
   else:loc.click()
  def shot(n,loc=None):
   if loc is not None:loc.scroll_into_view_if_needed()
   assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(label,n,p.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})'))
   taking_screenshot[0]=True
   try:p.screenshot(path=str(OUT/f'{label}-{n}.png'))
   finally:taking_screenshot[0]=False
  def get(key):return p.evaluate('(k)=>JSON.parse(localStorage.getItem(k)||"null")',key)
  def nav(title):
   if p.locator('.shelf-return').is_visible():tap(p.locator('.shelf-return'))
   home_titles={'Leaving Cert practice':'Leaving Cert Higher Level','World capitals':'World capitals','Language starters':'Language starters','Mental development':'Take Back the Next 10 Minutes','Cardistry & speedcubing':'Foundation motor practice','Scheduled Recall':'Scheduled Recall'}
   tap(p.locator('.book-choice').filter(has=p.get_by_text(home_titles[title],exact=True)))
   expect(p.locator('#reader .book-cover')).to_be_visible()
  def review(link,prefix,count):
   tap(link);expect(p.get_by_label('Choose Recall deck')).to_be_visible();state=get(KEY);assert len(state['cards'])==231 and len({x['id'] for x in state['cards']})==231
   assert len([x for x in state['cards'] if x['id'].startswith(prefix)])==count
   help=p.locator('.recall-tutorial');expect(help.locator('summary')).to_be_visible();assert not help.locator('p').is_visible()
   tap(help.locator('summary'));expect(help.locator('p')).to_contain_text('it is not a verified test');assert help.locator('p').is_visible() and get(KEY)==state
   shot('recall-tutorial-'+prefix.split('.')[1],help);tap(help.locator('summary'))
   tap(p.get_by_role('button',name=re.compile('Start review')));assert p.locator('.recall-answer').count()==0 and p.locator('[data-rating]').count()==0 and p.locator('#recall-rating-mode').count()==0 and help.count()==0;assert p.locator('.recall-card p').count()==0
   tap(p.get_by_role('button',name='Show answer'));assert p.locator('[data-rating]').evaluate_all('(xs)=>xs.map(x=>x.dataset.rating)')==['1','3'] and p.locator('.recall-card p').count()==0 and help.count()==0;tap(p.locator('[data-rating="1"]'))
   st=get(KEY);log=st['logs'][-1];assert log['cardId'].startswith(prefix) and log['rating']==1
   due=next(x for x in st['cards'] if x['id']==log['cardId'])['schedule']['dueAt'];p.reload();expect(p.get_by_label('Choose Recall deck')).to_be_visible();assert get(KEY)['logs'][-1]==log;assert next(x for x in get(KEY)['cards'] if x['id']==log['cardId'])['schedule']['dueAt']==due;shot('recall-'+prefix.split('.')[1])
   return log
  p.goto(base+'index.html');expect(p.get_by_role('heading',name='Choose a book')).to_be_visible()
  assert p.locator('.back').get_attribute('href')=='../index.html#library'
  assert p.locator('.book-choice').count()==6 and not p.locator('#shelf').is_visible()
  assert p.locator('.book-choice small').first.evaluate('(e)=>getComputedStyle(e).fontFamily').startswith('Epic')
  # Synthetic old keys across prior original study and private review state must remain byte identical.
  sentinel={'uc-study-v1':'old-study-fixture','uc-master-academics-v1':'old-legacy-acad-fixture','uc-master-recall-v1':'old-recall-fixture','uc.library.atlas.v1':'old-atlas-fixture','uc.library.cardistry.foundation.v1':'old-skill-fixture'}
  p.evaluate('(o)=>Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v))',sentinel);shot('home')
  full=name in ('desktop','mobile')
  nav('World capitals');a=p.locator('.pathway-panel');p.locator('#atlas-region').select_option('Oceania');tap(a.get_by_text('Open regional reference'));expect(a.locator('.atlas-row')).to_have_count(14);assert a.locator('img').count()==0;shot('atlas-reference',a)
  if full:
   assert p.locator('body').get_attribute('data-mode')=='book'
   tap(a.get_by_role('button',name='Independent typed test'))
   for i in range(14):
    if i<2:
     state=get('uc.learning.public.atlas.v1');code=state['order'][len(state['answers'])];p.locator('#atlas-answer').fill(known[code]);tap(a.get_by_role('button',name='Submit'))
    else:tap(a.get_by_role('button',name='Pass',exact=True))
    if i==3:
     tap(p.locator('.bottom-shelf-return'));expect(p.get_by_role('link',name='Resume: World capitals')).to_be_visible();tap(p.get_by_role('link',name='Resume: World capitals'));expect(a.locator('.pathway-progress')).to_contain_text('5 / 14')
     p.reload();expect(a.locator('.pathway-progress')).to_contain_text('5 / 14')
   expect(a).to_contain_text('2/14 first-attempt correct');shot('atlas-result',a)
   logs=[review(a.get_by_role('link',name='Schedule capital reviews in Recall'),'atlas.capital.v1.',195)]
  else:logs=[]
  nav('Language starters');expect(p.locator('.book-choice')).to_have_count(12)
  for lang,title,heading,link,prefix,count in [
   ('Japanese','Japanese','First meeting · introductory starter','Schedule these 8 prompts in Recall','lang.ja.intro.v1.',8),
   ('Irish','Irish','Ag bualadh le daoine · meeting people','Schedule these 8 Irish prompts in Recall','lang.ga.intro.v1.',8),
   ('Filipino','Filipino','Kumusta? · first meeting and repair','Schedule these 10 Filipino prompts in Recall','lang.fil.intro.v1.',10)]:
   if not full and lang!='Filipino':continue
   nav('Language starters');tap(p.locator('.book-choice').filter(has=p.get_by_text(title,exact=True)));expect(p.get_by_role('heading',name=heading)).to_be_visible()
   d=p.locator('.pathway-check').first;assert not d.locator('p').is_visible();tap(d.locator('summary'));assert d.locator('p').is_visible();shot(lang+'-retrieval',d)
   if lang=='Filipino':
    old=p.locator('.fil-cue').inner_text();tap(p.get_by_role('button',name='Draw a different scenario'));new=p.locator('.fil-cue').inner_text();assert new!=old;p.reload();assert p.locator('.fil-cue').inner_text()==new
   if full:logs.append(review(p.get_by_role('link',name=link),prefix,count))
  nav('Language starters');tap(p.locator('.book-choice').filter(has=p.get_by_text('American Sign Language (ASL)',exact=True)));expect(p.get_by_role('heading',name='Watch authentic signing')).to_be_visible();p.locator('.pathway-log input').first.check();p.reload();assert p.locator('.pathway-log input').first.is_checked();shot('asl',p.get_by_role('heading',name='Watch authentic signing'))
  nav('Mental development');assert all(p.locator(i).evaluate('(e)=>getComputedStyle(e).fontFamily').startswith('Epic') for i in ('#md-build','#md-clear'));p.locator('#md-action').select_option('school');assert p.locator('#md-action option:checked').inner_text()=='School / study';assert all(p.locator(i).evaluate('(e)=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.colorScheme==="light"&&s.color==="rgb(38, 34, 27)"&&s.backgroundColor==="rgb(253, 248, 237)"&&s.fontFamily.startsWith("system-ui")&&s.appearance==="none"&&r.height>=44&&r.width>0}') for i in ('#md-action','#md-boundary'));p.locator('#md-cue').fill('Synthetic fixture not stored');tap(p.locator('#md-build'));expect(p.locator('#md-plan')).to_contain_text('Synthetic fixture not stored');assert 'Synthetic fixture not stored' not in p.evaluate('JSON.stringify(localStorage)');shot('mental',p.locator('#md-plan'))
  if full:logs.append(review(p.get_by_role('link',name='Schedule these 4 prompts in Recall'),'knowledge.psychology.next-ten',4))
  nav('Cardistry & speedcubing');tap(p.locator('.book-choice').filter(has=p.get_by_text('Cardistry',exact=True)));expect(p.get_by_role('heading',name='Foundation practice · first two cuts')).to_be_visible()
  for i,out in enumerate(['clean','drop','clean','clean','mess'],1):p.locator(f'#cardistry-attempt-{i}').select_option(out)
  tap(p.locator('#cardistry-save'));expect(p.locator('#cardistry-result')).to_contain_text('3/5 clean');cardistry=get('uc.learning.public.cardistry.foundation.v1');shot('cardistry',p.locator('#cardistry-result'))
  nav('Cardistry & speedcubing');tap(p.locator('.book-choice').filter(has=p.get_by_text('3×3 speedcubing',exact=True)));expect(p.get_by_role('heading',name='Foundation practice · fix slow F2L')).to_be_visible();expect(p.locator('.f2l-sticker')).to_have_count(54)
  tap(p.get_by_role('button',name='Reveal target pieces'))
  for x in ["Show turn R","Show turn U'","Show turn R'"]:tap(p.get_by_role('button',name=x,exact=True))
  expect(p.get_by_text('Target slot solved · Cross correct · Other slots correct',exact=False)).to_be_visible();shot('f2l',p.locator('.f2l-model'))
  for i,out in enumerate(['clean','search','pairing','broken','incomplete'],1):p.locator(f'#f2l-attempt-{i}').select_option(out)
  tap(p.locator('#f2l-save'));expect(p.locator('#f2l-result')).to_contain_text('3/5 finished');f2l=get('uc.learning.public.f2l.foundation.v1');p.reload();assert get('uc.learning.public.f2l.foundation.v1')==f2l and get('uc.learning.public.cardistry.foundation.v1')==cardistry
  for lesson in lessons:
   if not full and lesson['subject']!='physics':continue
   nav('Leaving Cert practice');tap(p.locator('.book-choice').filter(has=p.get_by_text(lesson['title'],exact=True)));expect(p.locator('[data-vp-action=independent]')).to_be_visible();tap(p.locator('[data-vp-action=independent]'))
   topic=lesson['id']
   def q():return p.evaluate("(id)=>{const M=window.UCValidatedPractice,c=JSON.parse(localStorage.getItem('uc.learning.public.v1.'+M.key));return M.banks[id].independent[c.topics[id].next.independent-1]}",topic)
   def fill(question,wrong=False):
    for i,f in enumerate(question['fields']):
     p.locator(f'#vp-value-{i}').fill(str(f['value']+10 if wrong and i==0 else p.evaluate('(x)=>window.UCValidatedPractice.display(x)',f['value'])))
     if f.get('unit'):p.locator(f'#vp-unit-{i}').select_option(f['unit'])
    p.locator(f"[name=vp-concept][value='{question['concept']['correct']}']").check()
   first=q();fill(first,True);tap(p.locator('#ac-vp-answer button[type=submit]'));expect(p.locator('#vp-feedback')).to_contain_text('Review your answer')
   tap(p.locator('[data-vp-action=retry]'));second=q();assert second['id']!=first['id'];fill(second);tap(p.locator('#ac-vp-answer button[type=submit]'));expect(p.locator('#vp-feedback h4').first).to_have_text('Correct');shot('acad-'+lesson['subject'],p.locator('#vp-feedback'))
  nav('Scheduled Recall');expect(p.get_by_label('Choose Recall deck')).to_be_visible();assert len(get(KEY)['cards'])==231
  assert p.evaluate('(o)=>Object.entries(o).every(([k,v])=>localStorage.getItem(k)===v)',sentinel)
  if full:
   assert get(KEY)['logs']==logs
   # Default simple ratings and optional advanced ratings must retain exact FSRS enum mapping.
   p.get_by_label('Choose Recall deck').select_option('universal:atlas-capitals-v1')
   p.get_by_label('Choose Recall deck').select_option('universal:ga-starter-v1')
   tap(p.locator('.bottom-shelf-return'));tap(p.get_by_role('link',name='Resume: Scheduled Recall'));expect(p.get_by_label('Choose Recall deck')).to_have_value('universal:ga-starter-v1')
   assert get(KEY)['logs']==logs
   p.get_by_label('Choose Recall deck').select_option('universal:atlas-capitals-v1')
   def rate_set():return p.locator('[data-rating]').evaluate_all('(xs)=>xs.map(x=>x.dataset.rating)')
   def reveal():
    tap(p.get_by_role('button',name=re.compile('Start review')));assert p.locator('[data-rating]').count()==0
    assert p.locator('.recall-tutorial').count()==0 and p.locator('.recall-card p').count()==0
    tap(p.get_by_role('button',name='Show answer'));assert p.locator('.recall-tutorial').count()==0 and p.locator('.recall-card p').count()==0
   def submit(r):
    n=len(get(KEY)['logs']);tap(p.locator(f'[data-rating="{r}"]'));st=get(KEY);assert len(st['logs'])==n+1 and st['logs'][-1]['rating']==r
    log=st['logs'][-1];assert next(x for x in st['cards'] if x['id']==log['cardId'])['schedule']['dueAt']==log['dueAt']
   reveal();assert rate_set()==['1','3'];shot('recall-simple',p.locator('#recall-ratings'))
   submit(3);reveal();before=get(KEY);toggle=p.locator('#recall-rating-mode');assert toggle.get_attribute('aria-expanded')=='false'
   if mobile:tap(toggle)
   else:toggle.focus();toggle.press('Enter')
   assert toggle.get_attribute('aria-expanded')=='true' and rate_set()==['1','2','3','4'] and get(KEY)==before
   assert toggle.evaluate('(e)=>document.activeElement===e') and toggle.evaluate('(e)=>getComputedStyle(e).fontFamily').startswith('Epic')
   shot('recall-advanced',p.locator('#recall-ratings'));submit(2)
   p.reload();expect(p.get_by_label('Choose Recall deck')).to_be_visible();reveal();assert rate_set()==['1','2','3','4'];submit(4)
   reveal();tap(p.locator('#recall-rating-mode'));assert rate_set()==['1','3'];submit(1)
   assert [x['rating'] for x in get(KEY)['logs'][-4:]]==[3,2,4,1] and get(KEY)['logs'][:len(logs)]==logs
  assert not errors,errors;assert not external,external;assert not mutating,mutating;assert not bad,bad;assert not console,console
  unexpected=[x for x in failed if not(x[1] and any(k in x[1] for k in ('ERR_ABORTED','cancelled','Frame load interrupted')))]
  assert not unexpected,unexpected
  results.append({'engine':args.engine,'viewport':name,'sameOriginGets':len(requests),'js':errors,'console':console,'screenshotCspInjectionWarnings':screenshot_csp,'external':external,'mutations':mutating,'http':bad,'failedNavigation':failed,'cards':len(get(KEY)['cards']),'priorKeys':'byte-identical','full':full,'physical_iPhone':False})
  print('PASS',label,'real dedicated route, original representative Academy, Atlas, languages, mental, Cardistry/F2L, actual local FSRS, protected existing keys',flush=True)
  c.close()
 b.close()
(OUT/(args.engine+'-'+str(args.only)+'-report.json')).write_text(json.dumps(results,indent=2))
