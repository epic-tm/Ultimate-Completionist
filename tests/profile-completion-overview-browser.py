"""Exact profile entrypoint, synthetic fixtures only. Optional observed read-only replay is separate."""
import copy,json,os,re,threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,TimeoutError as PlaywrightTimeoutError
ROOT=Path(__file__).resolve().parents[1];OUT=Path(os.environ.get('UC_OVERVIEW_OUT','/tmp/uc-profile-overview'));OUT.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
uid='fixture-owner';member='fixture-member';ids=['physical/p-run1','physical/p-run5','physical/p-run10','physical/p-half'];today='2026-12-31'
catalogue=json.loads((ROOT/'catalogue-v2.json').read_text())['achievements']
counted=[a for a in catalogue if a.get('counts') is True and not a.get('retired') and a.get('kind')!='final']
def profile(n,developed=False,undated=False,unknown=False):
 m={'id':member,'player_id':42,'name':'Synthetic overview fixture','bio':'Fixture bio','appearance':{'region':'','avatar':'','banner':'','frame':'None','profilePresentation':{'accent':'#b19bde'}},'posts':[],'progress':{'entries':{},'daily':{},'today':today,'records':{}},'verified':[]}
 if developed:
  for i,a in enumerate(counted[:167]):m['progress']['entries'][a['domain']+'/'+a['id']]={'value':1,'date':['2026-02-05','2026-04-04','2026-06-08','2026-09-10','2026-12-14'][i%5]}
  m['progress']['daily']={'2026-12-26':[2,2],'2026-12-27':[1,1],'2026-12-28':[1,2],'2026-12-29':[2,2],'2026-12-30':[2,2],'2026-12-31':[0,2]}
 else:
  m['progress']['entries']={k:{'value':1,'date':None if undated else '2026-12-26'} for k in ids[:n]}
  m['progress']['entries']['physical/run5']={'value':1,'date':'2026-12-25'}
 if unknown:del m['progress']['entries'];del m['verified'];del m['progress']['daily']
 return m
inject="""({m,viewer})=>{const actual=UC;window.UC={...actual,uid:viewer,self:null,publishProgress:async()=>{throw Error('fixture write prohibited')},saveProfile:async()=>{throw Error('fixture write prohibited')}};questStore.select('uc-quests-v1:'+viewer);questStore.setReady();showMemberProfile(m)}"""
results=[]
with sync_playwright() as pw:
 kw={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio']}
 if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**kw)
 for device,w,h,touch,reduced in [('desktop',1440,900,False,False),('desktop1280',1280,800,False,False),('narrow',320,640,True,False),('small',360,800,True,False),('mobile',390,844,True,False),('reduced',1440,900,False,True)]:
  if os.environ.get('UC_OVERVIEW_DEVICES') and device not in os.environ['UC_OVERVIEW_DEVICES'].split(','):continue
  c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=touch,is_mobile=touch,reduced_motion='reduce' if reduced else 'no-preference')
  p=c.new_page();err=[];outside=[];load_failures=[];p.on('pageerror',lambda e:err.append(str(e)))
  p.on('requestfailed',lambda req:load_failures.append({'url':req.url,'failure':req.failure}) if req.url.startswith(base) and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',req.url) else None)
  p.on('response',lambda res:load_failures.append({'url':res.url,'httpStatus':res.status}) if res.url.startswith(base) and res.status>=400 else None)
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET' and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
   elif u.startswith(('data:','blob:')):r.continue_()
   elif re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.abort()
   elif u.startswith(('https://','http://')):outside.append(u);r.abort()
   else:r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')")
  p.goto(base,wait_until='domcontentloaded')
  # A loaded HTML document is not the same as loaded application modules.
  # Keep the readiness predicate exact, give slower hosted loopback startup a bounded budget.
  try:
   p.wait_for_function("!!(window.UC&&window.questStore&&window.openProfile&&window.UCCompletionOverview)",timeout=30000)
  except PlaywrightTimeoutError:
   print('OVERVIEW APP READY TIMEOUT',device,json.dumps({'localFailures':load_failures,'pageErrors':err,'externalRequestsBlocked':outside}),flush=True)
   try:
    print('OVERVIEW DOCUMENT',p.evaluate("()=>({readyState:document.readyState,globals:Object.fromEntries(['UC','questStore','openProfile','UCCompletionOverview'].map(k=>[k,typeof window[k]]))})"),flush=True)
    p.screenshot(path=str(OUT/f'overview-{device}-startup-timeout.png'),timeout=3000)
   except Exception as diagnostic_error:print('OVERVIEW STARTUP DIAGNOSTIC',type(diagnostic_error).__name__,str(diagnostic_error),flush=True)
   raise
  def show(m):
   p.evaluate(inject,{'m':m,'viewer':uid});p.locator('#pTabs button').nth(1).click();p.locator('.ucOverview').wait_for();p.evaluate('document.fonts.ready')
  show(profile(4));ov=p.locator('.ucOverview');assert ov.locator('.ucOverviewBig').inner_text()=='1.52%';assert ov.locator('.ucOverviewRow').first.locator('.ucOvPercent').inner_text()=='5.63%';assert ov.locator('.ucOverviewRow').count()==7;assert '4 / 263' in ov.locator('.ucOvTotalCount').inner_text();assert 'Convergence' in ov.locator('.ucOverviewTotal').inner_text()
  assert ov.locator('.ucOvReadout').inner_text()=='2026-12-31 · 4 achievements as of date'
  ov.get_by_role('combobox',name='History measurement').select_option('percentage');assert '1.52%' in ov.locator('.ucOvReadout').inner_text();ov.get_by_role('combobox',name='History time range').select_option('3');assert '1.52%' in ov.locator('.ucOvReadout').inner_text();ov.get_by_role('combobox',name='History measurement').select_option('count')
  rng=ov.get_by_role('slider');rng.focus();rng.press('Home');assert 'No dated record yet' in ov.locator('.ucOvReadout').inner_text();rng.press('End');assert '4 achievements' in ov.locator('.ucOvReadout').inner_text()
  assert ov.evaluate('e=>e.scrollWidth<=e.clientWidth+1'); assert ov.locator('.ucOverviewBig').evaluate('e=>getComputedStyle(e).fontFamily.includes("UC V12 Barlow")&&document.fonts.check("italic 800 24px UC V12 Barlow")')
  rects=ov.evaluate('e=>[...e.querySelectorAll(".ucOverviewRow,.ucOverviewPanel,.ucOvHistoryControls")].map(x=>[x.scrollWidth,x.clientWidth])'); assert all(a<=b+1 for a,b in rects),(device,rects)
  if w>540:ov.screenshot(path=str(OUT/f'overview-{device}-four.png'))
  else:
   for panel in ['Domain','Total','History','Daily']:ov.locator('.ucOverview'+panel).screenshot(path=str(OUT/f'overview-{device}-four-{panel}.png'))
  show(profile(0));assert ov.locator('.ucOverviewBig').inner_text()=='0.00%';assert 'No dated completions' in ov.locator('.ucOvGraph').inner_text();assert '—' in ov.locator('.ucOverviewDaily').inner_text()
  show(profile(4,undated=True));assert ov.locator('.ucOverviewBig').inner_text()=='1.52%' and '4 earned without' in ov.locator('.ucOverviewHistory').inner_text()
  show(profile(0,unknown=True));assert ov.locator('.ucOverviewBig').inner_text()=='—' and 'History unavailable' in ov.locator('.ucOvGraph').inner_text();assert ov.locator('.ucOvPolygon').count()==0
  show(profile(167,developed=True));assert ov.locator('.ucOverviewBig').inner_text()=='63.50%';assert '167 / 263' in ov.locator('.ucOvTotalCount').inner_text();assert [x.inner_text() for x in ov.locator('.ucOvDailyCell strong').all()]==['2','2','73%','4']
  if w>540:ov.screenshot(path=str(OUT/f'overview-{device}-developed.png'))
  else:
   for panel in ['Domain','Total','History','Daily']:ov.locator('.ucOverview'+panel).screenshot(path=str(OUT/f'overview-{device}-developed-{panel}.png'))
  # Ensure secondary switch doesn't detach the shared primary header.
  p.evaluate("window.__overviewHeader=document.querySelector('#identity')");p.locator('.profileCompletionNav').get_by_role('tab',name=re.compile('Achievements',re.I)).click();assert p.evaluate("__overviewHeader===document.querySelector('#identity')");p.locator('.profileCompletionNav').get_by_role('tab',name='Overview',exact=True).click();assert p.evaluate("__overviewHeader===document.querySelector('#identity')")
  assert not err,(device,err);results.append({'device':device,'counts':True,'history':True,'unknown':True,'undated':True,'dailies':True,'headerPreserved':True,'errors':err,'externalRequestsBlocked':len(outside)});print('PASS',device,flush=True);c.close()
 browser.close()
(OUT/'overview-results.json').write_text(json.dumps(results,indent=2));s.shutdown()
print('PASS',len(results),'viewports: Overview exact source, date-only history, controls, unavailable data, daily calculation and responsive geometry.')
