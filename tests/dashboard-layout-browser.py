"""Approved Dashboard layout and functional regression; real local app. Synthetic guest records; no production requests.
Usage: python tests/dashboard-layout-browser.py [--screenshots DIR] [--engine chromium|webkit]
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
for i in range(2,120):
    d=(datetime.date.fromisoformat(now)-datetime.timedelta(days=i)).isoformat()
    fixture['plans'][d]={'Schedule':['Study','Running','Dailies'],'Dailies':['Wordle','Chess puzzles','RNGdle']}
    fixture['history'][d]=['study','wordle','chess puzzles'] if i%7 else ['wordle','chess puzzles','rngdle']
planner={'todos':[{'id':'p3','text':'Read history','done':False,'priority':True,'due':''},{'id':'p4','text':'Practise cardistry','done':False,'priority':True,'due':''},{'id':'p5','text':'Review chemistry','done':False,'priority':False,'due':''},{'id':'p1','text':'Review the seven-domain catalogue','done':False,'priority':True,'due':now},{'id':'p2','text':'Practise piano technique','done':False,'priority':False,'due':''}], 'notice':'Remember to take breaks.'}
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
            ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1 if w>=1000 else 3,has_touch=w<1000,is_mobile=w<1000,reduced_motion='reduce')
            page=ctx.new_page();page.set_default_timeout(120000);page.add_init_script(boots);page.clock.install(time=datetime.datetime(2026,12,29,9,30,tzinfo=datetime.timezone.utc));blocked=[];errors=[]
            def route(r):
                if r.request.url.startswith(url):r.continue_()
                else:blocked.append(r.request.url);r.abort()
            page.route('http*://**/*',route);page.on('pageerror',lambda e:errors.append(str(e)))
            # The shell preloads the public catalogue iframe during startup. Wait
            # for local assets and fonts before the real user click so entry
            # actionability is not racing that initial load. Navigation and
            # all existing assertions remain unchanged.
            page.goto(url,wait_until='load',timeout=120000);page.evaluate('document.fonts.ready');page.locator('a[href="#dashboard"]').click();page.locator('#quests[aria-hidden="false"]').wait_for();page.wait_for_timeout(200)
            mobile=w<1000
            assert page.locator('#dNextTitle').inner_text()=='Study'
            assert page.locator('#dXP').get_attribute('aria-label')=='0 of 263 counted achievements, 0.00 percent'
            # Directly seed synthetic local progress for one counted Core achievement;
            # never contact or change an actual account. Verify derived final excluded.
            result=page.evaluate("""()=>{const n=trees.convergence.find(n=>n.counts&&n.kind!=='final');localStorage.setItem(achievementProgress.key('convergence'),JSON.stringify({[n.id]:{value:1,date:'2026-12-29'}}));refreshAccountDashboard();return document.getElementById('dXP').getAttribute('aria-label')}""")
            assert result=='1 of 263 counted achievements, 0.38 percent',result
            assert page.locator('#dStreak').inner_text()=='1 day'
            screenshot(page,'today-'+name)
            page.locator('#dNextAction').click();page.locator('#study[aria-hidden=false]').wait_for();assert page.locator('#sTopicHeader').is_visible();page.locator('#sBack').click();page.locator('#quests[aria-hidden=false]').wait_for()
            page.locator('#qList .task[data-task-key=study]').click();assert page.locator('#dNextTitle').inner_text()=='Running';page.locator('#dNextAction').click();assert page.locator('#qList .task[data-task-key=running]').evaluate('e=>document.activeElement===e')
            # Schedule completion changes the checklist, never historical streak.
            assert page.locator('#dStreak').inner_text()=='1 day'
            (page.locator('[data-dashboard-section=plan]').tap() if mobile else page.locator('[data-dashboard-section=plan]').click())
            screenshot(page,'plan-'+name)
            assert page.locator('#dPriorityCount').inner_text()=='3 / 3'
            for label in ('Read history','Practise cardistry','Review the seven-domain catalogue'):
                page.locator('#dTodoList').get_by_role('checkbox',name='Complete: '+label,exact=True).click()
            assert page.locator('#dPriorityCount').inner_text()=='0 / 3'
            for label in ('Practise piano technique','Review chemistry'):
                page.locator('#dTodoList').get_by_role('button',name='Prioritise: '+label,exact=True).click()
            page.locator('#dTodoInput').fill('Prepare tomorrow');page.locator('#dTodoForm button').click()
            page.locator('#dTodoList').get_by_role('button',name='Prioritise: Prepare tomorrow',exact=True).click()
            assert page.locator('#dPriorityCount').inner_text()=='3 / 3'
            page.locator('#dTodoList').get_by_role('checkbox',name='Mark incomplete: Read history',exact=True).click()
            assert 'reopened without a priority' in page.locator('#dPriorityHint').inner_text()
            assert page.locator('#dTodoList').get_by_role('button',name='Prioritise: Read history',exact=True).is_visible()
            # A completed old priority remains completed in stored history.
            stored=page.evaluate('k=>JSON.parse(localStorage.getItem(k+":dashboard-v1"))',key)
            assert next(t for t in stored['todos'] if t['id']=='p4')['done']
            page.locator('#dCalendar [data-date="2026-12-28"]').click()
            assert page.locator('#qList .task').first.is_disabled() and not page.locator('#dNextPanel').is_visible()
            assert page.locator('[data-dashboard-section=today]').get_attribute('aria-pressed')=='true'
            page.locator('#qToday').click();assert page.locator('#dNextTitle').inner_text()=='Running'
            (page.locator('[data-dashboard-section=activity]').tap() if mobile else page.locator('[data-dashboard-section=activity]').click());assert not page.locator('#dTodoForm').is_visible()
            page.locator('#dHeat [data-date="2026-12-28"]').scroll_into_view_if_needed()
            cell=page.locator('#dHeat [data-date="2026-12-28"]')
            (cell.tap() if mobile else cell.click())
            assert '2 / 2 recurring check-ins complete' in page.locator('#dHeatDay').inner_text()
            assert page.locator('#dHeatDate').input_value()==yesterday
            page.locator('#dHeatDate').fill(now)
            assert '1 / 3 recurring check-ins complete' in page.locator('#dHeatDay').inner_text()
            page.locator('#dHeatDate').blur()
            screenshot(page,'activity-'+name)
            assert page.evaluate('()=>document.querySelector("#dWorkspace").scrollWidth<=document.querySelector("#dWorkspace").clientWidth+1')
            if w<=650:
                page.locator('#dMenuOpen').tap();assert page.locator('#dDirectoryPanel').is_visible();screenshot(page,'menu-'+name)
                page.locator('#dDirectoryPanel [data-route=library]').tap();page.locator('#library[aria-hidden=false]').wait_for();page.locator('#libraryBack').click();page.locator('#quests[aria-hidden=false]').wait_for();assert not page.locator('#dDirectoryPanel').is_visible()
            assert not errors and not blocked,(errors,blocked)
            print(f'PASS {args.engine} {name}: next task, counted convergence, priority replacement/reopen, read-only dates, touch heatmap/date inspection, actual routes and no overflow or network',flush=True)
            ctx.close()
        b.close()
    server.shutdown()
