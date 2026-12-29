"""Loopback-only real-main Dashboard regression. Synthetic guest records; no production requests.
Usage: python tests/dashboard-browser.py [--screenshots DIR] [--engine chromium|webkit]
Set CHROMIUM_PATH for a non-default Chromium executable, or use installed Playwright browsers.
"""
import argparse, datetime, functools, http.server, json, os, pathlib, tempfile, threading
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser();parser.add_argument('--screenshots',type=pathlib.Path);parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium');parser.add_argument('--viewport',choices=['desktop','portrait','narrow','landscape']);args=parser.parse_args()
root=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
now='2026-12-29'; yesterday='2026-12-28'; key='uc-quests-v1:guest'
fixture={'history':{now:['wake up and hygiene','wordle'],yesterday:['wake up and hygiene','stretching','study','running','prepare for tomorrow','wordle','chess puzzles']},'custom':{'Schedule':['Wake up and hygiene','Stretching','Study','Running','Reading','Creative practice','Prepare for tomorrow'],'Dailies':['Wordle','Chess puzzles','RNGdle']},'plans':{yesterday:{'Schedule':['Wake up and hygiene','Stretching','Study','Running','Prepare for tomorrow','Dailies'],'Dailies':['Wordle','Chess puzzles']}},'settings':{'timezone':'Europe/Dublin'},'instructions':{'Schedule':{'Study':'Review Physics: acceleration.','Running':'Easy run or walk.','Creative practice':'Sketch a recognisable portrait.','Reading':'Read 10 pages.'}}}
planner={'todos':[{'id':'p1','text':'Review the seven-domain catalogue','done':False,'priority':True,'due':now},{'id':'p2','text':'Practise piano technique','done':False,'priority':False,'due':''}], 'notice':'Remember to take breaks.'}
boots=f'''if(!sessionStorage.getItem('dashboard-fixture')){{sessionStorage.setItem('dashboard-fixture','1');localStorage.setItem({json.dumps(key)},{json.dumps(json.dumps(fixture))});localStorage.setItem({json.dumps(key+':dashboard-v1')},{json.dumps(json.dumps(planner))});localStorage.setItem('uc-audio','off');}}'''
vs=[('desktop',1440,900),('portrait',390,844),('narrow',320,640),('landscape',844,390)]
if args.screenshots:args.screenshots.mkdir(parents=True,exist_ok=True)
def screenshot(page,name):
    if args.screenshots:page.mouse.move(0,0);page.screenshot(path=str(args.screenshots/f'{name}.png'))
with tempfile.TemporaryDirectory() as mount:
    pathlib.Path(mount,'Ultimate-Completionist').symlink_to(root,target_is_directory=True)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=mount));threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
    with sync_playwright() as p:
        opts={'headless':True}
        if args.engine=='chromium':
            opts['args']=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']
            if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
        b=getattr(p,args.engine).launch(**opts)
        for name,w,h in vs:
            if args.viewport and name!=args.viewport:continue
            ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<1000,is_mobile=w<1000,reduced_motion='reduce')
            page=ctx.new_page();page.set_default_timeout(120000);page.add_init_script(boots);page.clock.install(time=datetime.datetime(2026,12,29,9,30,tzinfo=datetime.timezone.utc));blocked=[];errors=[]
            def route(r):
                if r.request.url.startswith(url):r.continue_()
                else:blocked.append(r.request.url);r.abort()
            page.route('http*://**/*',route);page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(url,wait_until='domcontentloaded',timeout=120000);page.locator('a[href="#dashboard"]').click();page.locator('#quests[aria-hidden="false"]').wait_for();page.wait_for_timeout(200)
            assert page.locator('[data-phase=daytime]').get_attribute('aria-pressed')=='true';assert page.locator('#qList .task').count()==4
            assert page.evaluate('()=>document.fonts.check("16px Epic")&&getComputedStyle(document.querySelector("#qCount")).fontFamily==="Epic, monospace"')
            assert page.evaluate('()=>Array.from(document.querySelectorAll("[data-phase]")).every(e=>e.getBoundingClientRect().height>=40)')
            assert page.evaluate('()=>document.querySelector("#dWorkspace").scrollWidth<=document.querySelector("#dWorkspace").clientWidth+1')
            screenshot(page,'after-'+name)
            (page.locator('[data-phase=morning]').tap() if w<1000 else page.locator('[data-phase=morning]').click());assert page.locator('#qList .task').count()==2
            (page.locator('[data-phase=streaks]').tap() if w<1000 else page.locator('[data-phase=streaks]').click());assert page.locator('#qDailyList .task').count()==3
            screenshot(page,'streaks-'+name);assert not page.locator('#qSchedulePanel').is_visible()
            page.locator('[data-phase=all]').click();assert page.locator('#qList .task').count()==8
            assert page.locator('#qList .task').first.get_attribute('aria-checked')=='true'
            page.locator('#qNow').click();page.locator('#qList .task').first.click();assert page.locator('#qList .task').first.get_attribute('aria-checked')=='true'
            page.locator('#qEdit').click();page.locator('#qCustom details').first.locator('summary').click();page.locator('#qCustom details').first.locator('select').first.select_option('night');page.locator('#qCustom details').first.get_by_role('button',name='Save',exact=True).click();page.locator('#qClose').click();page.locator('[data-phase=night]').click();assert page.locator('#qList .task').count()==2
            page.locator('#qWindows').click();page.locator('#qMorningStart').fill('06:00');page.locator('#qDaytimeStart').fill('05:00');page.locator('#qNightStart').fill('21:00');page.get_by_role('button',name='Save times',exact=True).click();assert page.locator('#qWindowsError').is_visible()
            page.locator('#qDaytimeStart').fill('10:00');page.get_by_role('button',name='Save times',exact=True).click();assert page.locator('[data-phase=morning]').get_attribute('aria-pressed')=='true'
            page.locator('[data-phase=all]').click();page.get_by_role('button',name='Open Learning Hall for Study',exact=True).click();page.locator('#study[aria-hidden="false"]').wait_for();assert page.locator('#sTopicHeader').is_visible();page.locator('#sBack').click();page.locator('#quests[aria-hidden="false"]').wait_for()
            page.locator('#qCalendar').fill(yesterday);assert page.locator('[data-phase=all]').get_attribute('aria-pressed')=='true';assert page.locator('#qList .task').first.is_disabled();assert page.locator('#qList .task').first.get_attribute('aria-checked')=='true';page.locator('#qToday').click();assert page.locator('[data-phase=morning]').get_attribute('aria-pressed')=='true'
            if w<1000:page.locator('[data-dashboard-section=plan]').click()
            page.locator('#dTodoInput').fill('New planning task');page.locator('#dTodoForm button').click();assert page.get_by_text('New planning task',exact=True).is_visible()
            stored=page.evaluate('key=>JSON.parse(localStorage.getItem(key))',key);assert 'study' in stored['history'][now];assert 'wake up and hygiene' in stored['history'][yesterday];assert stored['plans'][yesterday]==fixture['plans'][yesterday]
            # Local account-key switch rehearses state isolation without auth or remote saves.
            page.evaluate("()=>{questStore.select('uc-quests-v1:member-fixture');questStore.setReady()}");assert page.locator('#qList .task').count()==0;assert not page.get_by_text('New planning task',exact=True).is_visible();assert page.locator('[data-phase=daytime]').get_attribute('aria-pressed')=='true'
            page.evaluate('k=>questStore.select(k)',key);assert page.locator('[data-phase=morning]').get_attribute('aria-pressed')=='true';assert page.get_by_text('New planning task',exact=True).is_visible()
            if w<1000:page.locator('[data-dashboard-section=today]').click()
            # Auto phase moves during the day; history survives midnight, including offline.
            page.clock.set_system_time(datetime.datetime(2026,12,29,10,1,tzinfo=datetime.timezone.utc));page.clock.fast_forward(11000);assert page.locator('[data-phase=daytime]').get_attribute('aria-pressed')=='true'
            page.clock.set_system_time(datetime.datetime(2026,12,30,0,1,tzinfo=datetime.timezone.utc));page.clock.fast_forward(11000);assert page.locator('[data-phase=night]').get_attribute('aria-pressed')=='true';assert page.locator('#qCalendar').input_value()=='2026-12-30'
            assert page.evaluate('k=>JSON.parse(localStorage.getItem(k)).history["2026-12-29"].includes("study")',key)
            assert not errors and not blocked,(errors,blocked)
            print(f'PASS {args.engine} {name}: original font, real navigation, phase windows, Streaks, editing, date history, to-do, account isolation, midnight, no overflow/external requests.',flush=True)
            ctx.close()
        b.close()
    server.shutdown()
