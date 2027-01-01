"""Exact safe Main integration. Synthetic public profile fixture only, no live writes."""
import argparse,copy,json,os,re,threading,subprocess,sys,signal,faulthandler
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];OUT=Path(os.environ.get('UC_SAFE_PROGRESS_OUT',str(ROOT.parent/'evidence'/'safe-main-progression'))).resolve();OUT.mkdir(exist_ok=True,parents=True)
VIEWPORTS=[('desktop',1440,900,False,False),('narrow',320,640,True,False),('mobile',390,844,True,False),('reduced',1440,900,False,True)]
ap=argparse.ArgumentParser();ap.add_argument('--viewport',choices=[v[0] for v in VIEWPORTS],help=argparse.SUPPRESS);a=ap.parse_args()
def phase(*parts):print('[safe-main]',*parts,flush=True)
def terminate_viewport(child):
 # Chromium may start a separate POSIX session. Capture only this timed-out
 # fixture's descendants and process groups before terminating its driver.
 if os.name=='posix':
  rows=subprocess.run(['ps','-eo','pid=,ppid=,pgid='],capture_output=True,text=True,check=True,timeout=5).stdout
  processes={int(p):(int(pp),int(g)) for p,pp,g in (row.split() for row in rows.splitlines() if row.strip())}
  descendants={child.pid}
  while True:
   expanded=descendants|{p for p,(pp,g) in processes.items() if pp in descendants}
   if expanded==descendants:break
   descendants=expanded
  groups={child.pid}|{g for p,(pp,g) in processes.items() if p in descendants and p==g}
  phase('terminate isolated descendant groups',len(groups),'processes',len(descendants))
  def signal_tree(sig):
   for group in groups:
    try:os.killpg(group,sig)
    except ProcessLookupError:pass
   for pid in descendants:
    if pid in processes and processes[pid][1] not in groups:
     try:os.kill(pid,sig)
     except ProcessLookupError:pass
  signal_tree(signal.SIGTERM)
  try:child.wait(timeout=5)
  except subprocess.TimeoutExpired:pass
  signal_tree(signal.SIGKILL);child.wait(timeout=5)
 else:
  child.terminate()
  try:child.wait(timeout=5)
  except subprocess.TimeoutExpired:child.kill();child.wait(timeout=5)
# Each mandatory viewport has a fresh driver and browser process. The former
# shared process stopped responding after narrow PASS. A hung viewport is a
# hard failure, never an omitted case or automatic retry.
if a.viewport is None:
 def interrupt(signum,frame):raise KeyboardInterrupt
 signal.signal(signal.SIGTERM,interrupt)
 selected=[v[0] for v in VIEWPORTS if not os.environ.get('UC_SAFE_PROGRESS_DEVICES') or v[0] in os.environ['UC_SAFE_PROGRESS_DEVICES'].split(',')]
 assert selected,'No safe Main viewport selected'
 (OUT/'safe-main-results.json').unlink(missing_ok=True)
 collected=[]
 for dev in selected:
  result=OUT/f'safe-main-results-{dev}.json';result.unlink(missing_ok=True)
  cmd=[sys.executable,'-u',str(Path(__file__).resolve()),'--viewport',dev]
  phase(dev,'start isolated viewport');child=subprocess.Popen(cmd,start_new_session=os.name=='posix')
  try:code=child.wait(timeout=150)
  except (subprocess.TimeoutExpired,KeyboardInterrupt):
   phase(dev,'viewport deadline/interruption; terminate browser process group');terminate_viewport(child)
   raise SystemExit(f'Safe Main viewport {dev} did not complete successfully')
  if code!=0:raise SystemExit(f'Safe Main viewport {dev} failed (exit {code})')
  single=json.loads(result.read_text());assert len(single)==1 and single[0]['device']==dev,(dev,single);collected.extend(single)
 assert [v['device'] for v in collected]==selected
 (OUT/'safe-main-results.json').write_text(json.dumps(collected,indent=2))
 print('PASS',len(collected),'viewports: safe Main recorded Spotlight, canonical Heatmap, date selection, crisp frame and retention.',flush=True);raise SystemExit(0)
# The supervisor enforces the deadline even if a driver command cannot return;
# this traceback identifies which Python/Playwright operation was outstanding.
faulthandler.enable();faulthandler.dump_traceback_later(120,repeat=False)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
uid='fixture-owner';mid='fixture-member';ids=['physical/p-run1','physical/p-run5','physical/p-run10','physical/p-half','physical/p-marathon','physical/p-ultra','physical/p-sub30','physical/p-sub20','physical/p-sub17','physical/p-marathon3','physical/p-swim1','physical/p-strokes']
titles=['First Steps','Finish Line','Double Trouble','Halfway There']
fixture={'id':mid,'player_id':42,'name':'Synthetic progression fixture','bio':'Fixture bio','appearance':{'region':'','avatar':'','banner':'','frame':'None','profilePresentation':{'accent':'#8AB7FB'}},'posts':[],'progress':{'entries':{},'daily':{'2026-12-26':[3,3]},'today':'2026-12-31','records':{},'presentation':{'slots':['legacy/keep']}},'verified':[]}
def profile(n,member=mid):
 m=copy.deepcopy(fixture);m['id']=member;m['progress']['entries']={k:{'value':1,'date':'2026-12-26'} for k in ids[:n]}
 m['progress']['entries'].update({'physical/run5':{'value':1,'date':'2026-12-25'},'practical/r-research':{'value':1,'date':'2026-12-31'},'convergence/x-final':{'value':1,'date':'2026-12-31'},'physical/p-ocean':{'value':1,'date':'2027-01-01'}})
 return m
inject="""({m,viewer})=>{const actual=UC;window.UC={...actual,uid:viewer,self:null,publishProgress:async()=>{throw Error('fixture write prohibited')},saveProfile:async()=>{throw Error('fixture write prohibited')}};questStore.select('uc-quests-v1:'+viewer);questStore.setReady();showMemberProfile(m)}"""
results=[]
with sync_playwright() as pw:
 kw={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio']}
 if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 phase(a.viewport,'launch browser');browser=pw.chromium.launch(**kw);phase(a.viewport,'browser ready')
 for device,w,h,touch,reduced in VIEWPORTS:
  if device!=a.viewport:continue
  phase(device,'create browser context');c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=touch,is_mobile=touch,reduced_motion='reduce' if reduced else 'no-preference')
  p=c.new_page();phase(device,'page ready');err=[];outside=[];writes=[];p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
   u=r.request.url
   if r.request.method not in ('GET','HEAD'):writes.append([r.request.method,u]);r.abort()
   elif u.startswith(base) and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
   elif u.startswith(('data:','blob:')):r.continue_()
   elif re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.abort()
   elif u.startswith(('https://','http://')):outside.append(u);r.abort()
   else:r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off');window.heatAnimStarts=0;document.addEventListener('animationstart',e=>{if(e.animationName==='ucHeatSweep')window.heatAnimStarts++})")
  phase(device,'navigate');p.goto(base,wait_until='domcontentloaded',timeout=30000);p.wait_for_function("!!(window.UC&&window.questStore&&window.openProfile&&window.UCRecordedDisplay)",timeout=10000)
  phase(device,'initial Main fixture');p.evaluate(inject,{'m':profile(0),'viewer':uid});spot=p.locator('.ucSpotlight');heat=p.locator('.ucHeatmap');spot.wait_for();heat.wait_for();phase(device,'await document.fonts.ready');p.wait_for_function('()=>document.fonts.ready.then(()=>document.fonts.status==="loaded")',timeout=15000);phase(device,'Main and fonts ready')
  assert spot.locator('.ucSpotlightCounter').inner_text()=='00 / 00' and 'No dated recorded achievements' in spot.locator('.ucSpotlightEmpty').inner_text()
  assert heat.locator('.ucHeatSummary').inner_text()=='Annual activity · 0 recorded completions'
  unknown=profile(0);del unknown['progress']['entries'];unknown['verified']=[{'domain':'physical','item':'p-run1','date':'2026-12-29T12:00:00Z','by':'independent-reviewer'}]
  p.evaluate('m=>showMemberProfile(m)',unknown);assert 'source unavailable' in spot.locator('.ucSpotlightEmpty').inner_text();assert 'data unavailable' in heat.locator('.ucHeatSummary').inner_text();assert heat.locator('.ucHeatCell[data-level=unknown]').count()==365
  p.evaluate('m=>showMemberProfile(m)',profile(1));assert spot.locator('.ucSpotlightCounter').inner_text()=='01 / 01';assert spot.locator('.ucSpotlightStep:visible').count()==0;assert spot.locator('.ucSpotlightSlide[aria-hidden=false] time').text_content()=='Recorded 2026-12-26'
  mixed=profile(4);mixed['verified']=[{'domain':'physical','item':'p-run1','date':'2026-12-29T12:00:00Z','by':'reviewer'},{'domain':'physical','item':'p-marathon','date':'2026-12-29T12:00:00Z','by':'reviewer'}]
  p.evaluate('m=>showMemberProfile(m)',mixed);assert spot.locator('.ucSpotlightCounter').inner_text()=='01 / 04';assert [b.split(': ',1)[1] for b in spot.locator('.ucSpotlightMarker').evaluate_all("es=>es.map(e=>e.getAttribute('aria-label'))")]==titles
  assert spot.locator('.ucSpotlightSlide[aria-hidden=false] .ucSpotlightTrust').inner_text()=='Verified';assert spot.locator('.ucSpotlightSlide[aria-hidden=false] time').text_content()=='Recorded 2026-12-26'
  assert heat.locator('.ucHeatCell[data-date="2026-12-26"]').get_attribute('data-count')=='4' and heat.locator('.ucHeatCell[data-date="2026-12-25"]').get_attribute('data-count')=='0' and heat.locator('.ucHeatCell[data-date="2026-12-29"]').get_attribute('data-count')=='0'
  assert heat.locator('.ucHeatSummary').inner_text()=='Annual activity · 4 recorded completions';assert heat.locator('.ucHeatCell').count()==365
  assert '4 recorded completions' in heat.locator('.ucHeatCell[data-date="2026-12-26"]').get_attribute('aria-label');assert heat.locator('.ucHeatLegendChip').last.get_attribute('title')=='4+ recorded completions'
  heat.get_by_label('Activity year').select_option('2024');assert heat.locator('.ucHeatCell').count()==366;heat.get_by_label('Activity year').select_option('2026');assert heat.locator('.ucHeatCell').count()==365
  face=spot.locator('.ucSpotlightSlide[aria-hidden=false] .ucSpotlightFrame')
  pixel=face.evaluate('e=>{const c=e.closest(".ucSpotlightCollectible"),f=getComputedStyle(e),d=getComputedStyle(c,"::before"),i=e.querySelector("img"),b=e.getBoundingClientRect(),p=e.closest(".ucSpotlightExhibit").querySelector(".ucSpotlightPedestal").getBoundingClientRect();return {width:e.offsetWidth,icon:i.offsetWidth,filter:f.filter,faceZ:f.zIndex,depthZ:d.zIndex,depthTransform:d.transform,oldPseudo:getComputedStyle(e,"::before").content,rendering:f.imageRendering,bg:f.backgroundImage,gap:p.y-b.bottom}}')
  assert pixel['width'] in (26,52,78) and pixel['icon']==pixel['width']*8//13 and pixel['filter']=='none' and pixel['faceZ']=='1' and pixel['depthZ']=='0' and pixel['depthTransform']=='matrix(1, 0, 0, 1, 2, 2)' and pixel['oldPseudo']=='none' and pixel['rendering']=='pixelated' and 'ui-frames/standard.png' in pixel['bg'] and '-earned.png' not in pixel['bg'] and pixel['gap']>0,(device,pixel)
  assert spot.evaluate('e=>e.scrollWidth<=e.clientWidth+1') and heat.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  # Routine refresh retains the connected carousel and heatmap; no independent restart.
  p.evaluate("window.__oldSpot=document.querySelector('.ucSpotlight');window.__oldTrack=document.querySelector('.ucSpotlightTrack');window.__oldHeat=document.querySelector('.ucHeatmap');updateProfile()")
  assert p.evaluate("__oldSpot===document.querySelector('.ucSpotlight')&&__oldTrack===document.querySelector('.ucSpotlightTrack')&&__oldHeat===document.querySelector('.ucHeatmap')")
  phase(device,'capture Spotlight and Heatmap');spot.scroll_into_view_if_needed();p.mouse.move(1,1);spot.screenshot(path=str(OUT/f'{device}-spotlight-four.png'));heat.scroll_into_view_if_needed();p.wait_for_timeout(700);heat.screenshot(path=str(OUT/f'{device}-heatmap-four.png'));phase(device,'captured Spotlight and Heatmap')
  # Four date-only events become exact Activity date selection. Verify mobile
  # first tap reveals date, desktop keyboard Enter selects, and normal tab resets.
  if not os.environ.get('UC_SAFE_PROGRESS_SKIP_ROUTE'):
   phase(device,'select Heatmap day and Activity route');day=heat.locator('.ucHeatCell[data-date="2026-12-26"]');day.scroll_into_view_if_needed()
   if touch:day.tap();assert p.locator('#pTabs').get_attribute('data-active')=='0';heat.get_by_role('button',name='View day ›').click()
   else:day.focus();p.keyboard.press('Enter')
   assert p.locator('#pTabs').get_attribute('data-active')=='2'
   assert p.locator('#pContent').get_attribute('data-selected-activity-day')=='2026-12-26'
   act=p.locator('.ucActivityRoot');assert act.locator('.ucActivity-achievement').count()==4;assert set(act.locator('.ucActivity-achievement .ucActivityAccent').all_text_contents())==set(titles);assert all(t=='2026-12-26' for t in act.locator('.ucActivity-achievement time').evaluate_all("es=>es.map(e=>e.getAttribute('datetime'))"));assert 'Verified achievement' not in act.locator('.ucActivityFeed').inner_text()
   p.locator('#pContent').screenshot(path=str(OUT/f'{device}-selected-day.png'))
   act.get_by_role('button',name='All activity').click();assert p.locator('#pContent').get_attribute('data-selected-activity-day') is None;assert act.locator('.ucActivity-achievement').count()==5;assert 'Verified achievement' in act.locator('.ucActivityFeed').inner_text()
   p.locator('#pContent').screenshot(path=str(OUT/f'{device}-all-activity.png'));phase(device,'captured selected and all Activity')
   p.locator('#pTabs button').nth(0).click();heat.wait_for();p.locator('#pTabs button').nth(2).click();assert p.locator('#pContent').get_attribute('data-selected-activity-day') is None
  # Carousel max10 and manual wrap, reduced motion, genuine challenge white frame.
  phase(device,'carousel max ten and manual wrap');p.evaluate('m=>showMemberProfile(m)',profile(12));spot.scroll_into_view_if_needed();assert spot.locator('.ucSpotlightCounter').inner_text()=='01 / 10' and spot.locator('.ucSpotlightMarker').count()==10
  assert not spot.evaluate("e=>e.classList.contains('ucSpotlightSingle')")
  spot.get_by_role('button',name='Previous achievement').click();p.wait_for_timeout(520);assert spot.locator('.ucSpotlightCounter').inner_text()=='10 / 10';challenge=spot.locator('.ucSpotlightSlide[aria-hidden=false] .ucSpotlightFrame');assert 'ui-frames/challenge.png' in challenge.evaluate('e=>getComputedStyle(e).backgroundImage')
  spot.get_by_role('button',name='Next achievement').click();p.wait_for_timeout(520);assert spot.locator('.ucSpotlightCounter').inner_text()=='01 / 10'
  if reduced:assert spot.get_by_role('button',name='Animation disabled by reduced motion').is_disabled()
  assert heat.locator('.ucHeatCell[data-date="2026-12-26"]').get_attribute('data-count')=='12'
  # No staged preference import, no fake management controls, no new local selection write.
  assert not p.evaluate("!!window.UCSpotlightData"),'staged spotlight adapter loaded'
  assert p.evaluate("!document.querySelector('.ucSpotlightEditOptions')")
  assert not err and not writes,(device,err,writes)
  results.append({'device':device,'geometry':pixel,'validZeroOneFourTen':True,'recordedDateOnly':True,'verifiedReviewNotCounted':True,'selectedDay':not bool(os.environ.get('UC_SAFE_PROGRESS_SKIP_ROUTE')),'retainedConnectedNodes':True,'blockedExternal':len(outside),'blockedWrites':writes,'errors':err});phase(device,'assertions passed; shutting down isolated browser')
 # Dedicated browser closes its sole context. Keep request interception active
 # through shutdown; print PASS only after browser and HTTP server have closed.
 phase(a.viewport,'browser close start');browser.close();phase(a.viewport,'browser close complete')
phase(a.viewport,'HTTP shutdown start');s.shutdown();phase(a.viewport,'HTTP shutdown complete')
assert len(results)==1 and results[0]['device']==a.viewport
(OUT/f'safe-main-results-{a.viewport}.json').write_text(json.dumps(results,indent=2));faulthandler.cancel_dump_traceback_later();print('PASS',a.viewport,flush=True)
