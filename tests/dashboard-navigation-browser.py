"""Real Dashboard navigation and settings focus regression. Loopback-only synthetic guest records.
Use --output DIR and optionally --engine chromium|webkit.
"""
import argparse, datetime, functools, http.server, json, os, pathlib, tempfile, threading
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--root',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parents[1]);p.add_argument('--output',type=pathlib.Path,required=True);p.add_argument('--baseline-v2',action='store_true');p.add_argument('--engine',choices=['chromium','webkit'],default='chromium');args=p.parse_args();root=args.root.resolve();args.output.mkdir(parents=True,exist_ok=True)
source=(root/'tests/dashboard-layout-browser.py').read_text();exec(source[source.index("now='2026-12-29'"):source.index('if args.screenshots:')]);vs=[('desktop',1440,900),('phone',390,844),('narrow',320,640),('landscape',844,390)]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  try:super().do_GET()
  except (BrokenPipeError,ConnectionResetError):pass
with tempfile.TemporaryDirectory() as mount:
 pathlib.Path(mount,'Ultimate-Completionist').symlink_to(root,target_is_directory=True);server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=mount));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 with sync_playwright() as pw:
  opts={'headless':True};
  executable=os.environ.get('CHROMIUM_PATH' if args.engine=='chromium' else 'WEBKIT_PATH')
  if executable:opts['executable_path']=executable
  if args.engine=='chromium':opts['args']=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']
  b=getattr(pw,args.engine).launch(**opts);res=[]
  for name,w,h in vs:
   ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1 if w>=1000 else 3,has_touch=w<1000,is_mobile=w<1000,reduced_motion='reduce');page=ctx.new_page();page.set_default_timeout(20000);page.add_init_script(boots);page.clock.set_fixed_time(datetime.datetime(2026,12,29,9,30,tzinfo=datetime.timezone.utc));blocked=[];errors=[];http_errors=[]
   page.route('http*://**/*',lambda r:r.continue_() if r.request.url.startswith(url) and r.request.method in ('GET','HEAD') else (blocked.append(r.request.url),r.abort()));page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:http_errors.append([r.status,r.url]) if r.status>=400 else None)
   page.goto(url,wait_until='load');page.evaluate('document.fonts.ready');page.locator('a[href="#dashboard"]').click();page.locator('#quests[aria-hidden=false]').wait_for();page.wait_for_timeout(100)
   phase=lambda:page.locator('[data-phase][aria-pressed=true]').get_attribute('data-phase');tab=lambda:page.locator('.dash-shell').get_attribute('data-dashboard-view');scroll=lambda:page.locator('#dWorkspace').evaluate('e=>e.scrollTop');history=lambda:page.evaluate('questStore.snapshot().history')
   def route_button(route):
    if w<=650:page.locator('#dMenuOpen').tap()
    page.locator('#dDirectoryPanel [data-route='+route+']').click()
   from playwright.sync_api import expect
   snap=lambda n:page.screenshot(path=str(args.output/(name+'-'+n+'.png')))
   initial=history();snap('today')
   opener=page.locator('#dMenuOpen');settings=page.get_by_role('button',name='Settings',exact=True).and_(page.locator('#qSync'))
   def menu():
    if w<=650:
     opener.focus();opener.press('Enter');expect(opener).to_have_attribute('aria-expanded','true')
   menu()
   assert page.locator('#dDirectoryPanel [data-route=study]').count()==(1 if args.baseline_v2 else 0)
   assert page.locator('#dDirectoryPanel [data-route=library]').count()==1
   assert settings.locator('svg').count()==(0 if args.baseline_v2 else 1);snap('navigation')
   settings.focus();settings.press('Enter');expect(page.locator('#cloud')).to_be_visible();snap('settings')
   page.locator('#dismiss').focus();page.locator('#dismiss').press('Enter');expect(page.locator('#cloud')).to_be_hidden()
   if not args.baseline_v2:expect(opener if w<=650 else settings).to_be_focused()
   actual=page.evaluate('document.activeElement.id');print('SETTING FOCUS',name,actual,flush=True)
   if w<=650 and page.locator('#dDirectoryPanel').is_visible():opener.press('Enter')
   page.locator('[data-dashboard-section=plan]').click();menu();library=page.locator('#dDirectoryPanel [data-route=library]');library.focus();library.press('Enter');page.locator('#library[aria-hidden=false]').wait_for()
   snap('library');academy=page.get_by_role('button',name='Learning Hall' if args.baseline_v2 else 'Academics',exact=True);academy.focus();academy.press('Enter');page.locator('#study[aria-hidden=false]').wait_for();assert page.locator('#sTopicHeader').is_visible();snap('academics')
   page.locator('#sBack').press('Enter');page.locator('#library[aria-hidden=false]').wait_for();page.locator('#libraryBack').press('Enter');page.locator('#quests[aria-hidden=false]').wait_for();assert tab()=='plan'
   # Separate fresh route and actual browser history, rather than only click Back buttons.
   menu();library.focus();library.press('Enter');page.locator('#library[aria-hidden=false]').wait_for();academy.click();page.locator('#study[aria-hidden=false]').wait_for();page.go_back();page.locator('#library[aria-hidden=false]').wait_for();page.go_back();page.locator('#quests[aria-hidden=false]').wait_for();assert tab()=='plan'
   page.locator('[data-dashboard-section=today]').click();page.locator('[data-phase=all]').click();study=page.get_by_role('button',name='Open Learning Hall for Study',exact=True);study.focus();study.press('Enter');page.locator('#study[aria-hidden=false]').wait_for();page.locator('#sBack').press('Enter');page.locator('#quests[aria-hidden=false]').wait_for();assert phase()=='all' and tab()=='today';assert history()==initial
   assert page.evaluate('!UC.uid && !ucAchievementRelease.canConnect(location)')
   assert not blocked and not errors and not http_errors,(blocked,errors,http_errors)
   page.evaluate('document.querySelector("#dWorkspace").scrollTop=0');assert page.evaluate('document.scrollingElement.scrollWidth===innerWidth && document.querySelector("#dWorkspace").scrollWidth===document.querySelector("#dWorkspace").clientWidth')
   res.append({'viewport':name,'engine':args.engine,'settingsFocus':actual,'libraryToAcademics':True,'browserBack':True,'directStudy':True,'historyUnchanged':True});(args.output/'report.json').write_text(json.dumps(res,indent=2));ctx.close();print('PASS',name,'navigation, Academics, settings',flush=True)
  b.close()
 server.shutdown()
