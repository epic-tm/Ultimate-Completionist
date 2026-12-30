"""Dashboard accessible Planner hitboxes and native-density heatmap labels; real local app. Synthetic guest records; no production requests.
Usage: python tests/dashboard-accessibility-browser.py [--screenshots DIR] [--engine chromium|webkit]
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
            page=ctx.new_page();page.set_default_timeout(120000);page.add_init_script(boots);page.clock.set_fixed_time(datetime.datetime(2026,12,29,9,30,tzinfo=datetime.timezone.utc));blocked=[];errors=[]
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
            (page.locator('[data-dashboard-section=plan]').tap() if mobile else page.locator('[data-dashboard-section=plan]').click())
            row=page.locator('#dTodoList [data-todo-id=p3]')
            checkbox=row.get_by_role('checkbox',name='Complete: Read history')
            assert checkbox.locator('.dash-todo-text').inner_text()=='Read history'
            bounds=row.locator('button').evaluate_all("""els=>els.map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,height:r.height,width:r.width}})""")
            assert all(a['right']<=b['left']+0.5 for a,b in zip(bounds,bounds[1:])),bounds
            if mobile:assert all(min(t['width'],t['height'])>=44 for t in bounds),bounds
            screenshot(page,'planner-'+name)
            # Clicking the visible label completes, while the independent star
            # never completes/deletes the task. Reopen using keyboard Space.
            label=checkbox.locator('.dash-todo-text')
            (label.tap() if mobile else label.click())
            checkbox=row.get_by_role('checkbox',name='Mark incomplete: Read history')
            assert checkbox.get_attribute('aria-checked')=='true'
            checkbox.focus();checkbox.press('Space')
            checkbox=row.get_by_role('checkbox',name='Complete: Read history')
            assert checkbox.get_attribute('aria-checked')=='false'
            assert checkbox.evaluate('e=>document.activeElement===e')
            pin=row.get_by_role('button',name='Remove priority: Read history')
            (pin.tap() if mobile else pin.click())
            assert row.get_by_role('checkbox',name='Complete: Read history').get_attribute('aria-checked')=='false'
            assert row.get_by_role('button',name='Prioritise: Read history').is_visible()
            (page.locator('[data-dashboard-section=activity]').tap() if mobile else page.locator('[data-dashboard-section=activity]').click())
            page.locator('#dHeatScroll').scroll_into_view_if_needed()
            page.locator('#dHeatScroll').evaluate('e=>e.scrollLeft=e.scrollWidth')
            labels=page.locator('#dHeatMonths').evaluate("""e=>{const r=e.getBoundingClientRect(),labels=[...e.children].map(c=>{const range=document.createRange();range.selectNodeContents(c);const b=range.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom}});return {top:r.top,bottom:r.bottom,labels}}""")
            assert all(t['top']>=labels['top']-1 and t['bottom']<=labels['bottom']+1 for t in labels['labels']),labels
            assert all(a['right']<=b['left']+1 for a,b in zip(labels['labels'],labels['labels'][1:])),labels
            screenshot(page,'heatmap-'+name)
            assert not errors and not blocked,(errors,blocked)
            print(f'PASS {args.engine} {name}: text toggles, keyboard focus retained, independent stars, nonoverlapping touch zones, month labels inside bounds, no JS/network errors',flush=True)
            ctx.close()
        b.close()
    server.shutdown()
