"""Cross-surface integrated review; synthetic local fixture only. No account or network."""
import argparse,datetime,functools,http.server,json,os,pathlib,tempfile,threading
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
parser.add_argument('--screenshots',type=pathlib.Path,required=True)
parser.add_argument('--viewport',choices=['desktop','portrait','narrow','landscape'])
a=parser.parse_args();a.screenshots.mkdir(parents=True,exist_ok=True)
key='uc-quests-v1:guest'
fixture={'history':{'2026-12-29':['wake up and hygiene','wordle'],'2026-12-28':['wordle','chess puzzles']},'custom':{'Schedule':['Wake up and hygiene','Study','Running','Reading','Creative practice','Prepare for tomorrow'],'Dailies':['Wordle','Chess puzzles','RNGdle']},'plans':{'2026-12-28':{'Schedule':['Study','Dailies'],'Dailies':['Wordle','Chess puzzles']}},'settings':{'timezone':'Europe/Dublin'},'instructions':{'Schedule':{'Study':'Review Physics: acceleration.','Running':'Easy run or walk.'}}}
planner={'todos':[{'id':'p1','text':'Review the catalogue','done':False,'priority':True,'due':''}],'notice':'Synthetic review fixture'}
legacy={'push-forward':{'value':25,'date':'2026-12-01'}}
bootstrap=f'''if(self===top&&!sessionStorage.getItem('integrated-fixture')){{sessionStorage.setItem('integrated-fixture','1');localStorage.setItem('uc-audio','off');localStorage.setItem({json.dumps(key)},{json.dumps(json.dumps(fixture))});localStorage.setItem({json.dumps(key+':dashboard-v1')},{json.dumps(json.dumps(planner))});localStorage.setItem('uc-core-v1:physical',{json.dumps(json.dumps(legacy))});}}'''
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with tempfile.TemporaryDirectory() as mount:
 pathlib.Path(mount,'Ultimate-Completionist').symlink_to(ROOT,target_is_directory=True)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=mount))
 threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 try:
  with sync_playwright() as pw:
   opts={}
   if a.engine=='chromium':
    opts={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']}
    if os.getenv('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
   results=[]
   for name,w,h,dpr in [('desktop',1440,900,1),('portrait',390,844,3),('narrow',320,640,3),('landscape',844,390,3)]:
    if a.viewport and name!=a.viewport:continue
    # Fresh browser per viewport isolates engine start/load resource fluctuations.
    browser=getattr(pw,a.engine).launch(**opts)
    ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=w<1000,is_mobile=w<1000,reduced_motion='reduce')
    ctx.add_init_script(bootstrap);external=[];writes=[];errors=[];bad=[]
    def route(r):
     q=r.request
     if not q.url.startswith((url,'data:','about:','blob:')):external.append(q.url);r.abort();return
     if q.method!='GET':writes.append(q.url);r.abort();return
     r.continue_()
    ctx.route('**/*',route);page=ctx.new_page();page.set_default_timeout(120000)
    page.clock.set_fixed_time(datetime.datetime(2026,12,29,9,30,tzinfo=datetime.timezone.utc))
    page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    def capture(label):page.screenshot(path=str(a.screenshots/f'{name}-{label}.png'))
    def directory(route):
     if w<=650:page.locator('#dMenuOpen').click()
     page.locator('#dDirectoryPanel [data-route='+route+']').click()
    def visible(id):page.locator('#'+id+'[aria-hidden=false]').wait_for()
    def assert_snapshot(before):
     assert page.evaluate("Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")==before
    page.goto(url,wait_until='domcontentloaded',timeout=120000);page.locator('a[href="#dashboard"]').click();visible('quests')
    assert page.locator('#dNextTitle').inner_text()=='Study'
    assert page.locator('#dXP').get_attribute('aria-label')=='0 of 263 counted achievements, 0.00 percent'
    capture('dashboard')
    page.locator('#dNextAction').click();visible('study');assert page.locator('#sTopicHeader').is_visible();page.locator('#sBack').click();visible('quests')
    if w<1000:page.locator('[data-dashboard-section=plan]').tap()
    row=page.locator('#dTodoList [data-todo-id=p1]');row.locator('.dash-todo-text').click()
    assert row.get_by_role('checkbox').get_attribute('aria-checked')=='true';assert page.locator('#dPriorityCount').inner_text()=='0 / 3'
    capture('planner');print(a.engine,name,'Dashboard actions passed',flush=True)
    if w<1000:page.locator('[data-dashboard-section=today]').click()
    directory('chart');visible('chart');frame=page.frame_locator('#chart');frame.locator('#tab-physical').wait_for()
    assert page.frames[1].evaluate('totals().total===263 && achievementProgress.canTrack()===false')
    for domain in ('physical','communication','overview'):
     frame.locator('#tab-'+domain).click();assert frame.locator('#stage').evaluate("e=>getComputedStyle(e).backgroundImage.includes('epic-stone.jpg')")
     assert frame.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
     capture('canonical-'+domain)
    frame.locator('#tab-physical').click();frame.locator('#searchToggle').click();frame.locator('#findAchievement').fill('First Steps');frame.locator('.listItem').first.click()
    assert frame.locator('#milestoneTitle').inner_text()=='First Steps' and not frame.locator('#action').is_visible()
    frame.locator('#close').click();frame.locator('#return').click();visible('quests')
    print(a.engine,name,'canonical 263 browsing passed',flush=True);directory('profile');visible('profile');assert page.locator('#pBack').is_visible();page.locator('#pBack').click();visible('menuScene')
    # Existing main Profile intentionally returns to the main menu. Preserve
    # that behavior; the owner's profile redesign is not part of this branch.
    page.locator('a[href="#dashboard"]').click();visible('quests')
    directory('library');visible('library');page.locator('#libraryBack').click();visible('quests')
    before=page.evaluate("Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")
    assert json.loads(before[key+':dashboard-v1'])['todos'][0]['done']
    assert json.loads(before['uc-core-v1:physical'])==legacy
    for route_name,count in [('catalogue-balance',540),('golden-rule-rework',470),('golden-rule-art',470),('golden-rule-complete-art',470)]:
     page.goto(url+'review/'+route_name+'/',wait_until='domcontentloaded',timeout=120000)
     assert page.locator('iframe').get_attribute('sandbox')=='allow-scripts'
     f=page.frame_locator('iframe');f.locator('#tab-physical').wait_for();frame_handle=page.frames[1]
     assert frame_handle.evaluate(f'totals().total==={count} && !achievementProgress.canTrack() && achievementProgress.set("physical",{{}},1)===false')
     assert frame_handle.evaluate("()=>{try{localStorage.getItem('uc-audio');return false}catch(e){return e.name==='SecurityError'}}")
     assert frame_handle.evaluate("()=>{try{parent.document.body;return false}catch(e){return e.name==='SecurityError'}}")
     f.locator('#tab-physical').click();assert f.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
     capture(route_name+'-physical')
     f.locator('#tab-overview').click();capture(route_name+'-overview')
     assert_snapshot(before);print(a.engine,name,route_name,'sandbox preserved device records',flush=True)
    # Back to real app; previews have not activated candidates or changed records.
    page.goto(url+'#dashboard',wait_until='domcontentloaded',timeout=120000);visible('quests')
    assert page.locator('#dXP').get_attribute('aria-label')=='0 of 263 counted achievements, 0.00 percent'
    if w<1000:page.locator('[data-dashboard-section=plan]').click()
    assert page.locator('#dTodoList [data-todo-id=p1] [role=checkbox]').get_attribute('aria-checked')=='true'
    assert json.loads(page.evaluate("localStorage.getItem('uc-core-v1:physical')"))==legacy
    assert not external and not writes and not errors and not bad,(external,writes,errors,bad)
    results.append({'viewport':name,'canonical':263,'proposals':[540,470,470,470],'productionRequests':len(external),'writes':len(writes),'errors':errors,'localProgressPreserved':True})
    print('PASS',a.engine,name,results[-1],flush=True);ctx.close();browser.close()
   (a.screenshots/'results.json').write_text(json.dumps(results,indent=2))
 finally:server.shutdown();server.server_close()
