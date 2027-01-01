"""Actual main page, local source and render. All fixtures synthetic by default. Optional observed snapshot is passed out-of-band and never archived. No external requests or writes."""
import argparse,copy,json,os,re,threading,io,subprocess,sys,signal,faulthandler
from PIL import Image
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
VIEWPORTS=[('desktop',1440,900),('mobile',390,844),('360',360,800),('320',320,640)]
ap=argparse.ArgumentParser();ap.add_argument('--screenshots',required=True);ap.add_argument('--baseline',action='store_true');ap.add_argument('--viewport',choices=[v[0] for v in VIEWPORTS],help=argparse.SUPPRESS);a=ap.parse_args();out=Path(a.screenshots).resolve();out.mkdir(parents=True,exist_ok=True)
def phase(*parts):print('[collection]',*parts,flush=True)
def terminate_viewport(child):
 # Playwright launches Chromium in its own POSIX session. Capture only the
 # timed-out child's descendant groups before terminating the driver, so an
 # orphaned headless_shell/renderer cannot outlive this failed fixture.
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
   # Account for any descendant in a group not created by this fixture.
   for pid in descendants:
    if pid in processes and processes[pid][1] not in groups:
     try:os.kill(pid,sig)
     except ProcessLookupError:pass
  signal_tree(signal.SIGTERM)
  try:child.wait(timeout=5)
  except subprocess.TimeoutExpired:pass
  # The parent can exit first; ensure independently-sessioned browser groups
  # also receive a terminating signal, whether the parent exited or not.
  signal_tree(signal.SIGKILL);child.wait(timeout=5)
 else:
  child.terminate()
  try:child.wait(timeout=5)
  except subprocess.TimeoutExpired:child.kill();child.wait(timeout=5)
# Each viewport has its own Playwright driver and Chromium process. The previous
# shared process could stop responding between mobile close and 360 startup;
# a hung viewport is a hard failure, never an omitted case or automatic retry.
if a.viewport is None:
 # GitHub cancellation also requests SIGTERM; route it through the same cleanup.
 def interrupt(signum,frame):raise KeyboardInterrupt
 signal.signal(signal.SIGTERM,interrupt)
 (out/'collection-results.json').unlink(missing_ok=True)
 collected=[];selected=[v[0] for v in VIEWPORTS if not a.baseline or v[0] in ('desktop','mobile')]
 for dev in selected:
  result=out/f'collection-results-{dev}.json';result.unlink(missing_ok=True)
  cmd=[sys.executable,'-u',str(Path(__file__).resolve()),'--screenshots',str(out),'--viewport',dev]+(['--baseline'] if a.baseline else [])
  phase(dev,'start isolated viewport');child=subprocess.Popen(cmd,start_new_session=os.name=='posix')
  try:
   code=child.wait(timeout=150)
  except (subprocess.TimeoutExpired,KeyboardInterrupt):
   phase(dev,'viewport deadline/interruption; terminate browser process group')
   terminate_viewport(child)
   raise SystemExit(f'Collection viewport {dev} did not complete successfully')
  if code!=0:raise SystemExit(f'Collection viewport {dev} failed (exit {code})')
  single=json.loads(result.read_text());assert len(single)==1 and single[0]['viewport']==dev,(dev,single);collected.extend(single)
 assert [v['viewport'] for v in collected]==selected
 (out/'collection-results.json').write_text(json.dumps(collected,indent=2));phase('all selected viewports complete:',','.join(selected));raise SystemExit(0)
# The supervisor enforces the deadline even if a driver command cannot return;
# this traceback identifies which Python/Playwright operation was outstanding.
faulthandler.enable();faulthandler.dump_traceback_later(120,repeat=False)

class H(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
cat=json.loads((ROOT/'achievement-data-v2.js').read_text().splitlines()[0][len('const ucCatalogue='):-1]);canonical=[x for x in cat['achievements'] if x['counts'] and x['kind']!='final' and not x.get('retired')];
full_id=lambda x:x['domain']+'/'+x['id'];domains=['physical','mental','intellectual','creative','technical','practical','communication','convergence'];
entry=lambda x,date='2026-12-20':{'value':1,'date':date};replay_keys=['physical/p-run1','physical/p-run5','physical/p-run10','physical/p-half'];replay_entries={x:entry(x) for x in replay_keys};
base_member={'id':'fixture-four','player_id':12,'name':'Four-earned fixture','reason':'Verified synthetic fixture', 'founder':False,'bio':'','appearance':{'region':'','frame':'None'},'posts':[],'progress':{'entries':replay_entries,'today':'2026-12-31','records':{}},'verified':[]}
replay_date=base_member['progress']['entries'][replay_keys[0]]['date'];replay_date_text=__import__('datetime').datetime.strptime(replay_date,'%Y-%m-%d').strftime('%d %B %Y').lstrip('0')
synthetic={**copy.deepcopy(base_member),'id':'fixture-developed','player_id':42,'name':'Collection test','reason':'Verified synthetic fixture'}
# Deterministic developed player; includes at least one Legendary and one Convergence, and undated current completion.
selected=[]
for d in domains:
 group=[x for x in canonical if x['domain']==d];selected+=group[:max(1,len(group)//2)]
legendary=next(x for x in canonical if x['tier']=='L');selected_ids={full_id(x) for x in selected};selected_ids.add(full_id(legendary));synthetic['progress']['entries']={x:entry(x) for x in selected_ids};synthetic['progress']['entries'][full_id(legendary)]={'value':1};synthetic['progress']['entries']['physical/old-unknown']={'value':1,'date':'2026-12-26'}
empty={**copy.deepcopy(base_member),'id':'fixture-empty','name':'Empty fixture','player_id':5};empty['progress']['entries']={};empty['reason']=None
unknown={**copy.deepcopy(empty),'id':'fixture-unavailable','name':'Unavailable fixture'};unknown['progress'].pop('entries')
results=[]
with sync_playwright() as pw:
 kw={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio']}
 if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 phase(a.viewport,'launch browser');browser=pw.chromium.launch(**kw);phase(a.viewport,'browser ready')
 for dev,w,h in VIEWPORTS:
  if dev!=a.viewport:continue
  phase(dev,'create browser context')
  c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();phase(dev,'page ready');err=[];outside=[];p.on('pageerror',lambda e:err.append(str(e)));p.on('dialog',lambda d:d.accept())
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET':r.continue_()
   elif u.startswith(('data:','blob:')):r.continue_()
   else:outside.append(u);r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')");phase(dev,'navigate');p.goto(base,wait_until='domcontentloaded',timeout=30000);p.wait_for_function('!!window.UC&&!!window.openProfile',timeout=30000);phase(dev,'await document.fonts.ready');p.wait_for_function('()=>document.fonts.ready.then(()=>document.fonts.status==="loaded")',timeout=15000);phase(dev,'app and fonts ready')
  def show(m):
   phase(dev,'show',m['id']);p.evaluate('m=>showMemberProfile(m)',m);p.locator('#profile[aria-hidden=false]').wait_for();primary=p.get_by_role('tab',name='Completionist',exact=True);primary.tap() if w<500 else primary.click();p.wait_for_function('()=>document.fonts.ready.then(()=>document.fonts.status==="loaded")',timeout=15000);phase(dev,'show ready',m['id'])
  def shot(k,loc=None):
   phase(dev,'capture',k);p.mouse.move(1,1);(loc or p).screenshot(path=str(out/f'{dev}-{k}.png'));phase(dev,'captured',k)
  show(base_member)
  if a.baseline:
   p.locator('#pContent .radar').scroll_into_view_if_needed();shot('overview-before');
   p.get_by_role('button',name='Hall of Fame',exact=True).click();p.locator('#pContent').scroll_into_view_if_needed();shot('before',p.locator('#pContent'));results.append({'viewport':dev});continue
  assert p.locator('#pTabs button').first.evaluate('e=>getComputedStyle(e).webkitTapHighlightColor')=='rgba(0, 0, 0, 0)';
  if w<500:
   nav=p.locator('#pTabs'); label=p.get_by_role('tab',name='Completionist',exact=True).locator('.v5Label');nr=nav.bounding_box();lr=label.bounding_box();pixels=Image.open(io.BytesIO(nav.screenshot())).convert('RGB');crop=pixels.crop((max(0,round(lr['x']-nr['x'])),max(0,round(lr['y']-nr['y'])),min(pixels.width,round(lr['x']-nr['x']+lr['width'])),min(pixels.height,round(lr['y']-nr['y']+lr['height']))));colors=crop.getcolors(crop.width*crop.height);total=crop.width*crop.height;neutral=sum(n for n,v in colors if v==(194,194,194));dark=sum(n for n,v in colors if max(v)<45);assert neutral/total>.15 and dark/total>.04,(dev,neutral/total,dark/total);crop.save(out/f'{dev}-selected-label-pixels.png')
  assert p.locator('#pTabs .v5Label').all_text_contents()==['Main','Completionist','Activity'];assert p.locator('.profileCompletionNav button').all_text_contents()==['Overview','Achievements'];assert p.locator('#pContent').get_attribute('role')=='tabpanel';assert p.locator('#pContent').get_attribute('aria-labelledby')==p.get_by_role('tab',name='Completionist',exact=True).get_attribute('id')
  p.evaluate("window.headerPieces=[document.querySelector('#identity'),document.querySelector('.v12Stats'),document.querySelector('.profileFaceMask'),document.querySelector('.v12Country'),document.querySelector('.ucCheck')]")
  second=p.get_by_role('tab',name='Achievements',exact=True);second.click();p.locator('.ucCollection').wait_for();assert p.locator('.ucCollectionTotal').inner_text()=='4 / 263 earned';assert p.locator('.ucCollectionCount').all_text_contents()==['4 / 71','0 / 21','0 / 41','0 / 34','0 / 29','0 / 30','0 / 24'];assert p.locator('.ucCollectionFrame').count()==4;assert p.locator('.ucCollectionFrame').evaluate_all('(xs)=>xs.map(e=>e.dataset.achievement)')==replay_keys
  assert p.locator('#ucCompletionPanel').get_attribute('aria-labelledby')==second.get_attribute('id');assert p.locator('#pContent').get_attribute('aria-labelledby')==p.get_by_role('tab',name='Completionist',exact=True).get_attribute('id')
  assert p.evaluate("headerPieces.every((x,i)=>x===[document.querySelector('#identity'),document.querySelector('.v12Stats'),document.querySelector('.profileFaceMask'),document.querySelector('.v12Country'),document.querySelector('.ucCheck')][i])")
  p.locator('.ucCollection').scroll_into_view_if_needed();shot('recorded-replay',p.locator('.ucCollection'));shot('replay-viewport');tile=p.locator('.ucCollectionFrame').first;tile.scroll_into_view_if_needed()
  if w<500:tile.tap()
  else:tile.hover()
  tip=p.locator('.ucCollectionTooltip');tip.wait_for();assert 'First Steps' in tip.inner_text() and ('Recorded completion '+replay_date_text) in tip.inner_text();r=tip.bounding_box();assert r['x']>=0 and r['x']+r['width']<=w+1 and r['y']>=0 and r['y']+r['height']<=h+1,r;shot('tooltip') if w<500 else p.screenshot(path=str(out/f'{dev}-tooltip.png'))
  tile.focus();tile.press('Escape');assert tip.is_hidden();assert p.locator('#profile[aria-hidden=false]').is_visible();second.focus();second.press('ArrowLeft');assert p.get_by_role('tab',name='Overview',exact=True).get_attribute('aria-selected')=='true';assert p.locator('.ucOverview').is_visible();assert p.evaluate("headerPieces[1]===document.querySelector('.v12Stats')");p.get_by_role('tab',name='Overview',exact=True).press('ArrowRight');assert second.get_attribute('aria-selected')=='true'
  show(synthetic);second.click();p.locator('.ucCollectionFrame').first.wait_for();assert p.locator('.ucCollectionFrame').count()==len(selected_ids);assert p.locator('.ucCollectionTotal').inner_text()==f'{len(selected_ids)} / 263 earned';assert p.locator('[data-domain="convergence"] .ucCollectionFrame').count()==sum(x.startswith('convergence/') for x in selected_ids)
  frames=p.locator('.ucCollectionFrame');assert frames.evaluate_all('(xs)=>xs.every(e=>e.getBoundingClientRect().width===52 && e.getBoundingClientRect().height===52 && !!e.querySelector("img,svg"))')
  assert p.locator('.ucCollectionFrame[data-legendary=true]').count()==sum(x['tier']=='L' and full_id(x) in selected_ids for x in canonical)
  assert 'standard.png' in p.locator('.ucCollectionFrame[data-frame=standard] .ucCollectionNativeFrame').first.evaluate('(e)=>getComputedStyle(e).backgroundImage');assert 'challenge.png' in p.locator('.ucCollectionFrame[data-frame=legendary] .ucCollectionNativeFrame').first.evaluate('(e)=>getComputedStyle(e).backgroundImage')
  p.locator('.ucCollectionHead').scroll_into_view_if_needed();shot('developed-viewport');p.locator('.ucCollectionFrame[data-achievement="'+full_id(legendary)+'"]').scroll_into_view_if_needed();p.locator('.ucCollectionFrame[data-achievement="'+full_id(legendary)+'"]').click();tip.wait_for();assert 'Legendary' in tip.inner_text() and 'Completion date unavailable' in tip.inner_text();p.screenshot(path=str(out/f'{dev}-legendary.png'))
  assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1');assert p.locator('.ucCollection').evaluate('e=>e.scrollWidth<=e.clientWidth+1');assert p.locator('.ucCollectionFrame').evaluate_all('(xs)=>xs.every(e=>{let r=e.getBoundingClientRect(),g=e.closest(".ucCollectionGroup").getBoundingClientRect();return r.left>=g.left-1&&r.right<=g.right+1})')
  show(empty);second.click();assert p.locator('.ucCollectionTotal').inner_text()=='0 / 263 earned';assert p.locator('.ucCollectionFrame').count()==0;assert p.locator('.ucCollectionSurface').count()==0;p.locator('.ucCollection').scroll_into_view_if_needed();shot('empty',p.locator('.ucCollection'))
  show(unknown);second.click();assert p.locator('.ucCollectionTotal').inner_text()=='— / 263 earned';assert p.locator('.ucCollectionNote').inner_text()=='Recorded achievement data unavailable.';assert p.locator('.ucCollectionFrame').count()==0
  p.get_by_role('tab',name='Main',exact=True).click();assert p.locator('#pContent').get_attribute('role')=='tabpanel';assert p.locator('#pContent').get_attribute('aria-labelledby')==p.get_by_role('tab',name='Main',exact=True).get_attribute('id');assert p.locator('.ucCollectionTooltip').count()==0
  if dev in ('desktop','mobile'):
   owner=copy.deepcopy(base_member);owner.update(id='fixture-owner',name='Owner fixture',player_id=6)
   p.evaluate('''m=>{const actual=UC;window.UC={...actual,uid:m.id,self:{role:'Member',profile:m,titles:[]},publishProgress:async()=>true};localStorage.setItem('uc-profile-v1:'+m.id,JSON.stringify({slots:['physical/p-run1',null,null,null,null,null]}));localStorage.setItem('uc-quests-v1:'+m.id,JSON.stringify({history:{},custom:{},records:{existing:{metric:0,value:1234,date:'2026-12-26'}}}));questStore.select('uc-quests-v1:'+m.id);questStore.setReady();applyMember(UC.self);showMemberProfile(m)}''',owner)
   def management(name):
    p.locator('#identity .v12Edit').click()
    editor=p.locator('.ucDefEditor[data-editor-page=menu]');editor.wait_for()
    editor.get_by_role('button',name=name,exact=True).click()
    host=p.locator('.ucLegacyManagement');host.wait_for()
    return host
   def done():
    p.get_by_role('button',name='Done',exact=True).click();p.locator('.wardrobe[open]').wait_for(state='hidden')
   def records():
    return p.evaluate("JSON.parse(localStorage.getItem('uc-quests-v1:'+UC.uid)).records")
   def slots():
    return p.evaluate("JSON.parse(localStorage.getItem('uc-profile-v1:'+UC.uid)).slots")
   original={'metric':0,'value':1234,'date':'2026-12-26'}
   # Native dialog close dispatch is asynchronous. Deliberately accelerate the former
   # zero-delay legacy handoff timer to force worst-case ordering. The old code
   # opened the new panel before the previous close event and lost its redraw callback.
   p.evaluate('''()=>{const panel=document.querySelector('.wardrobe'),timer=window.setTimeout;window.fixtureLegacyClose=[];panel.addEventListener('close',()=>fixtureLegacyClose.push(!!panel.querySelector('.ucLegacyManagement')));window.fixtureRestoreLegacyTimer=()=>{window.setTimeout=timer};window.setTimeout=(fn,ms,...a)=>{if(ms===0&&String(fn).includes('openLegacyManagement')){fn(...a);return 0}return timer(fn,ms,...a)}}''')
   host=management('Personal records');p.evaluate('fixtureRestoreLegacyTimer()');assert p.evaluate('fixtureLegacyClose[0]===false'), 'previous editor close must finish before the next panel opens';assert p.locator('.wardrobe[open].ucDefEditor').count()==0
   host.get_by_role('button',name='Performance',exact=True).click()
   assert '1234 Elo' in host.inner_text() and records()['existing']==original
   host.get_by_role('button',name='Record result',exact=True).click();p.locator('#pEdit input').first.fill('1300');p.locator('#pEdit input[type=date]').fill('2026-12-30');p.locator('#pEdit').get_by_role('button',name='Save result').click()
   saved=records();assert len(saved)==2 and saved['existing']==original and {'metric':0,'value':1300,'date':'2026-12-30'} in saved.values();assert p.evaluate('questStore.snapshot().records')==saved
   assert '1300 Elo' in host.inner_text();shot('saved-personal-record');done()
   # Re-select the account's genuine local storage and reopen through the actual grouped editor.
   p.evaluate('()=>{questStore.select(questStore.key);questStore.setReady();applyMember(UC.self)}')
   assert p.evaluate('questStore.snapshot().records')==saved
   host=management('Personal records');host.get_by_role('button',name='Performance',exact=True).click();assert '1300 Elo' in host.inner_text();done()
   initial=['physical/p-run1',None,None,None,None,None]
   host=management('Hall of Fame trophies');shelf=host.locator('.shelf');shelf.wait_for();assert shelf.locator('button').count()==6;assert 'First Steps' in shelf.locator('button').first.inner_text();assert slots()==initial;shot('saved-six-slot-hall-of-fame')
   shelf.locator('button').nth(1).click();p.locator('.wardrobe[open] .shelf').get_by_role('button',name='Finish Line Physical',exact=True).click();p.locator('.wardrobe[open]').wait_for(state='hidden')
   changed=['physical/p-run1','physical/p-run5',None,None,None,None];assert slots()==changed
   p.evaluate('()=>applyMember(UC.self)')
   host=management('Hall of Fame trophies');shelf=host.locator('.shelf');assert shelf.locator('button').count()==6;assert 'First Steps' in shelf.locator('button').first.inner_text();assert 'Finish Line' in shelf.locator('button').nth(1).inner_text();assert slots()==changed;shot('added-trophy-retained')
   shelf.locator('button').nth(1).click();p.get_by_role('button',name='Remove Finish Line',exact=True).click();p.locator('.wardrobe[open]').wait_for(state='hidden');assert slots()==initial
   host=management('Hall of Fame trophies');shelf=host.locator('.shelf');assert shelf.locator('button').count()==6;assert 'First Steps' in shelf.locator('button').first.inner_text();assert 'Add trophy' in shelf.locator('button').nth(1).inner_text();assert records()==saved;done()
  assert not err and not outside,(dev,err,outside);results.append({'viewport':dev,'recordedReplay':4,'catalogue':263,'developed':len(selected_ids),'zero':True,'unavailable':True,'headerIdentity':True,'keyboard':True,'touch':w<500,'legendary':True,'undated':True,'convergence':True,'primaryAria':True,'secondaryAria':True,'legacyManagementPersistence':dev in ('desktop','mobile'),'errors':err,'external':outside});phase(dev,'assertions passed; shutting down isolated browser')
 # The viewport uses a dedicated browser, so closing the browser disposes its
 # context directly. Keep request interception active through browser shutdown.
 phase(a.viewport,'browser close start');browser.close();phase(a.viewport,'browser close complete')
phase(a.viewport,'HTTP shutdown start');s.shutdown();phase(a.viewport,'HTTP shutdown complete')
assert len(results)==1 and results[0]['viewport']==a.viewport
(out/f'collection-results-{a.viewport}.json').write_text(json.dumps(results,indent=2));faulthandler.cancel_dump_traceback_later();print(a.viewport,'PASS',flush=True)

