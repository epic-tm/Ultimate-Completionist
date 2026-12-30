"""Actual main Library -> WIP -> three previews -> WIP -> main Library. Synthetic local only."""
import argparse,functools,http.server,os,pathlib,tempfile,threading,json,re
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[1]
P=argparse.ArgumentParser()
P.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
P.add_argument('--screenshots',type=pathlib.Path,required=True)
P.add_argument('--viewport',choices=['desktop','phone','narrow','landscape'])
args=P.parse_args();args.screenshots.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
views=[('desktop',1440,900),('phone',390,844),('narrow',320,640),('landscape',844,390)]
results=[]
# Representative sentinel keys, including exact public Recall namespace. Never use real accounts.
sentinels={'uc-audio':'off','uc-release-sentinel':'unchanged','uc.learning.public.v1.uc-master-recall-v1':'PREVIEW-MUST-NOT-READ-OR-REPLACE','uc.learning.public.v1.lastBook':'PREVIEW-MUST-NOT-CHANGE','uc.learning.public.atlas.v1':'PREVIEW-MUST-NOT-CHANGE','uc-core-v1:sentinel':'PREVIEW-MUST-NOT-CHANGE','uc.research.motor-lab.1':'PREVIEW-MUST-NOT-CHANGE'}
with tempfile.TemporaryDirectory() as mount:
 pathlib.Path(mount,'Ultimate-Completionist').symlink_to(ROOT,target_is_directory=True)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=mount))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 with sync_playwright() as pw:
  opts={}
  if args.engine=='chromium':
   opts['args']=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']
   if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
  browser=getattr(pw,args.engine).launch(**opts)
  for label,w,h in views:
   if args.viewport and args.viewport!=label:continue
   ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000,reduced_motion='reduce')
   errors=[];blocked=[];bad=[];nonget=[];wiprequests=[]
   def route(r):
    u=r.request.url
    if u.startswith(base) or u.startswith(('data:','blob:')):
     if r.request.method!='GET':nonget.append(r.request.method+' '+u);r.abort()
     else:
      if u.startswith(base+'wip/'):wiprequests.append(u.split('?')[0])
      r.continue_()
    else:blocked.append(u.split('?')[0]);r.abort()
   ctx.route('**/*',route);page=ctx.new_page()
   page.on('pageerror',lambda e: errors.append(str(e)))
   page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
   page.set_default_timeout(120000)
   page.add_init_script("if (!sessionStorage.getItem('uc-wip-fixture')) {sessionStorage.setItem('uc-wip-fixture','1');Object.entries("+json.dumps(sentinels)+").forEach(([k,v])=>localStorage.setItem(k,v))}")
   page.add_init_script("""if (location.pathname.includes('/wip/')) {
     const get = Storage.prototype.getItem;
     window.__nativeStorageRead = key => get.call(localStorage,key);
     window.__wipStorageAccess = [];
     for (const method of ['getItem','setItem','removeItem','clear']) {
       const native = Storage.prototype[method];
       Storage.prototype[method] = function(key,...args) {
         if (this === localStorage) {
           window.__wipStorageAccess.push([method,String(key)]);
           if (method === 'clear' || !String(key).startsWith('uc.learning.wip.'))
             throw new Error('WIP attempted access to non-preview storage: '+method+' '+key);
         }
         return native.call(this,key,...args);
       };
     }
   }""")
   def click(locator):
    # Locator actions automatically scroll and retry on transient motor rest DOM updates.
    (locator.tap() if w<1000 else locator.click())
   def snap(name):page.screenshot(path=str(args.screenshots/f'{label}-{name}.png'))
   def navigate(locator,url):
    with page.expect_navigation(wait_until='domcontentloaded'):click(locator)
    assert page.url==base+url,(page.url,url)
    page.evaluate('document.fonts.ready')
    assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth+1'),(label,page.url,'horizontal overflow')
   def preserved():
    assert page.evaluate("(o)=>Object.entries(o).every(([k,v])=>(window.__nativeStorageRead?window.__nativeStorageRead(k):localStorage.getItem(k))===v)",sentinels)
   page.goto(base+'index.html',wait_until='load');page.evaluate('document.fonts.ready')
   click(page.locator('#menuScene nav a[href="#library"]'))
   page.locator('#wipOpen').wait_for(state='visible')
   assert page.locator('#library [data-founder-lock]').is_disabled()
   assert page.locator('#learningReleaseOpen').is_visible() and page.locator("#library button[onclick='openStudy()']").is_visible()
   assert page.locator('#wipOpen').evaluate('e=>e.getBoundingClientRect().height>=44')
   snap('library-new-entry');preserved()
   # All WIP requests must stay in the WIP directory; no profile/canonical runtime/account endpoints.
   start_wip=len(wiprequests)
   navigate(page.locator('#wipOpen'),'wip/index.html')
   expect(page.get_by_role('heading',name='Work in Progress')).to_be_visible();snap('wip-hub');preserved()
   navigate(page.locator('a[href="recall/index.html?view=recall"]'),'wip/recall/index.html?view=recall')
   expect(page.get_by_label('Choose Recall deck')).to_be_visible();page.get_by_label('Choose Recall deck').select_option('universal:atlas-capitals-v1');preserved();snap('recall-overview')
   before=page.evaluate("JSON.parse(localStorage.getItem('uc.learning.wip.recall.v1.uc-master-recall-v1')).logs.length")
   click(page.get_by_role('button',name='Start review ›'));expect(page.locator('#recall-question')).to_be_visible();snap('recall-question')
   click(page.get_by_role('button',name='Show answer'));expect(page.locator('#recall-answer')).to_be_visible();snap('recall-answer')
   click(page.get_by_role('button',name='Remembered'));expect(page.locator('#recall-question')).to_be_visible()
   assert page.evaluate("JSON.parse(localStorage.getItem('uc.learning.wip.recall.v1.uc-master-recall-v1')).logs.length")==before+1
   click(page.get_by_role('button',name='End review'));preserved()
   navigate(page.locator('header a[href="../index.html"]'),'wip/index.html')
   navigate(page.locator('a[href="inequalities/index.html"]'),'wip/inequalities/index.html');expect(page.get_by_role('heading',name=re.compile('At x = 7'))).to_be_visible();snap('inequality-probe')
   click(page.get_by_role('button',name='14'));expect(page.get_by_role('heading',name=re.compile('At x = 4'))).to_be_visible();snap('inequality-correction')
   click(page.get_by_role('button',name='Yes',exact=True));expect(page.get_by_role('heading',name=re.compile('Solve'))).to_be_visible();snap('inequality-worked')
   click(page.get_by_role('button',name='Try a new problem'));page.get_by_label('Your solution').fill('(-7,8)')
   click(page.get_by_role('button',name='Check answer'));expect(page.get_by_role('heading',name='Solution accepted')).to_be_visible();snap('inequality-practice-check');preserved()
   navigate(page.locator('a[href="../index.html"]'),'wip/index.html')
   navigate(page.locator('a[href="motor/index.html"]'),'wip/motor/index.html');expect(page.get_by_role('heading',name='Motor sequence preview')).to_be_visible();snap('motor-setup')
   assert page.locator('#start').is_disabled();page.locator('#mode').select_option('touch');click(page.locator('#consent'));click(page.locator('#start'))
   click(page.locator('#begin'));expect(page.get_by_role('heading',name='Enter this sequence')).to_be_visible();snap('motor-active')
   chars=page.locator('.symbol').all_text_contents()
   for k in chars:click(page.locator(f'[data-key="{k}"]'))
   expect(page.get_by_role('heading',name='Rest')).to_be_visible()
   state=page.evaluate("JSON.parse(localStorage.getItem('uc.learning.wip.motor.v1.session'))")
   assert len(state['events'])==1 and state['events'][0]['correct'] and state['events'][0]['pressed']==''.join(chars)
   click(page.locator('#pause'));snap('motor-paused');preserved()
   navigate(page.locator('a[href="../index.html"]'),'wip/index.html')
   navigate(page.locator('a[href="../index.html#library"]'),'index.html#library')
   expect(page.locator('#wipOpen')).to_be_visible();assert page.locator('#library [data-founder-lock]').is_disabled();preserved()
   assert len(wiprequests)>start_wip and not errors and not blocked and not bad and not nonget,(label,errors,blocked,bad,nonget)
   print('PASS',args.engine,label,'main→WIP→3 actual previews→main, independent WIP practice writes only; original public and prior research sentinels untouched; non-preview storage access forbidden; no external/nonGET/JS/HTTP',flush=True)
   results.append({'view':label,'engine':args.engine,'pages':['Focused Recall','Adaptive inequalities','Motor sequence lab'],'errors':errors,'external':blocked,'http_errors':bad,'nonget':nonget,'wip_requests':len(wiprequests)})
   ctx.close()
  browser.close()
 server.shutdown()
(args.screenshots/'results.json').write_text(json.dumps(results,indent=2))
