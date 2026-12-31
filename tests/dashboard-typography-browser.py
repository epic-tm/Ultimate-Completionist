"""Native-density approved Dashboard title/body spacing contract; synthetic local fixtures only."""
import argparse, base64, datetime, functools, hashlib, http.server, json, os, pathlib, re, tempfile, threading
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('--screenshots',type=pathlib.Path);parser.add_argument('--engine',choices=['chromium','webkit'],default='chromium');args=parser.parse_args()
root=pathlib.Path(__file__).resolve().parents[1]
# CSS alias J vs Epic must remain the same original native face.
for filename in ('index.html','achievements-v2.html'):
    source=(root/filename).read_text();face=re.search(r'@font-face\s*\{[^}]+src:url\(data:font/ttf;base64,([^\)]+)\)',source)
    assert face and hashlib.sha256(base64.b64decode(face.group(1))).hexdigest()=='3c03746df6598318995808b285c523ba5448214b6be65fa5eb0c07c9572e9891',filename
key='uc-quests-v1:guest';fixture={'history':{'2026-12-29':['wake up and hygiene','wordle']},'custom':{'Schedule':['Wake up and hygiene','Study','Running','Reading','Creative practice','Prepare for tomorrow'],'Dailies':['Wordle','Chess puzzles','RNGdle']},'settings':{'timezone':'Europe/Dublin'},'instructions':{'Schedule':{'Study':'Review Physics: acceleration.','Running':'Easy run or walk.','Creative practice':'Sketch a recognisable portrait.','Reading':'Read 10 pages.'}}};planner={'todos':[{'id':'p1','text':'Review the seven-domain catalogue','done':False,'priority':True,'due':'2026-12-29'},{'id':'p2','text':'Practise piano technique','done':False,'priority':False,'due':''}], 'notice':'Remember to take breaks.'}
boots=f'localStorage.setItem({json.dumps(key)},{json.dumps(json.dumps(fixture))});localStorage.setItem({json.dumps(key+":dashboard-v1")},{json.dumps(json.dumps(planner))});localStorage.setItem("uc-audio","off")'
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
probe='''()=>{const row=document.querySelector('#qList .task'),label=row.querySelector('.dash-task-label'),desc=label.querySelector('.detail'),rect=e=>e.getBoundingClientRect(),box=e=>{const b=rect(e),s=getComputedStyle(e);return {x:b.x,y:b.y,w:b.width,h:b.height,font:s.fontFamily,size:s.fontSize,line:s.lineHeight,spacing:s.letterSpacing,stretch:s.fontStretch,transform:s.transform,shadow:s.textShadow,scrollW:e.scrollWidth,clientW:e.clientWidth}},textRect=e=>{const a=document.createRange();a.selectNode(e.childNodes[0]);return a.getBoundingClientRect()},tr=textRect(label),dr=textRect(desc);return {dpr:devicePixelRatio,row:box(row),title:box(label),description:box(desc),titleWidth:tr.width,gap:dr.top-tr.bottom,workspace:{w:document.querySelector('#dWorkspace').clientWidth,scroll:document.querySelector('#dWorkspace').scrollWidth},tabs:[...document.querySelectorAll('[data-phase]')].map(e=>({h:rect(e).height,scroll:e.scrollWidth,client:e.clientWidth})),edit:box(document.querySelector('#qEdit')),tools:box(document.querySelector('#qWindows')),jump:box(document.querySelector('.dash-task-link'))}}'''
if args.screenshots:args.screenshots.mkdir(parents=True,exist_ok=True)
def close(a,b,tolerance=.03):return abs(float(a.removesuffix('px'))-b)<=tolerance
with tempfile.TemporaryDirectory() as mount:
    pathlib.Path(mount,'Ultimate-Completionist').symlink_to(root,target_is_directory=True);server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=mount));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
    with sync_playwright() as p:
        opts={'headless':True}
        if args.engine=='chromium':
            opts['args']=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']
            if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
        b=getattr(p,args.engine).launch(**opts)
        for name,w,h,dpr in [('desktop',1440,900,1),('phone-native',390,844,3),('narrow-native',320,640,3),('landscape-native',844,390,3)]:
            page=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=w<1000,is_mobile=w<1000,reduced_motion='reduce');page.add_init_script(boots);page.clock.install(time=datetime.datetime(2026,12,29,9,30,tzinfo=datetime.timezone.utc));blocked=[];errors=[]
            page.route('http*://**/*',lambda r:r.continue_() if r.request.url.startswith(url) else (blocked.append(r.request.url),r.abort()));page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url,wait_until='domcontentloaded');page.wait_for_function("!!window.questStore&&typeof window.openQuests==='function'&&typeof window.dashboardRender==='function'");page.locator('a[href="#dashboard"]').click();page.locator('#quests[aria-hidden="false"]').wait_for();page.locator('#qList .task .detail').first.wait_for();page.evaluate('document.fonts.ready');assert page.evaluate("[...document.fonts].some(f=>f.family==='Epic'&&f.status==='loaded')"),'Actual native Epic face must load before measurement';page.wait_for_timeout(100);page.mouse.move(0,0)
            vals=page.evaluate(probe);title,body=vals['title'],vals['description'];phone=dpr==3
            assert title['font'].startswith('Epic,') and body['font'].startswith('Epic,') and vals['dpr']==dpr,vals
            assert close(title['size'],16.666667 if phone else 20) and close(title['line'],20 if phone else 24),vals
            assert close(body['size'],13.333333 if phone else 16) and close(body['line'],19 if phone else 22),vals
            assert title['spacing'] in ('normal','0px') and title['transform']=='none' and body['transform']=='none' and body['stretch']=='100%',vals
            assert close(body['spacing'],.333333) if phone else body['spacing'] in ('normal','0px'),vals
            # Native engines can wrap at different glyph-advance rounding boundaries.
            # Keep the approved rhythm, but allow a real extra line rather than clipping.
            body_lines=max(1,round(body['h']/(19 if phone else 22)))
            expected_row=(49 if phone else 57)+(body_lines-1)*(19 if phone else 22)
            assert 3<=vals['gap']<=9 and abs(vals['row']['h']-expected_row)<=2,vals
            assert body['y']+body['h']<=vals['row']['y']+vals['row']['h']+1 and body['scrollW']<=body['clientW']+1,vals
            assert vals['workspace']['scroll']<=vals['workspace']['w']+1 and not errors and not blocked,vals
            if phone:assert all(t['h']>=44 and t['scroll']<=t['client']+1 for t in vals['tabs']) and min(vals[k]['h'] for k in ('row','jump','edit','tools'))>=44,vals
            if args.screenshots:
                page.screenshot(path=str(args.screenshots/f'{name}-dashboard.png'));page.locator('#qList').screenshot(path=str(args.screenshots/f'{name}-rows.png'))
            # Long text is a transient DOM fixture only, not a save operation.
            page.locator('#qList .task .detail').first.evaluate("e=>e.textContent='Review Physics acceleration using three exam-style questions, explain the difference between velocity and speed, then check every unit and correct the mistakes.'")
            wrapped=page.evaluate(probe);assert wrapped['description']['y']+wrapped['description']['h']<=wrapped['row']['y']+wrapped['row']['h']+1 and wrapped['description']['scrollW']<=wrapped['description']['clientW']+1,wrapped
            assert not errors and not blocked,(errors,blocked)
            print('PASS',args.engine,name,json.dumps({'titleSize':title['size'],'titleLine':title['line'],'bodySize':body['size'],'bodyLine':body['line'],'bodyTracking':body['spacing'],'gap':vals['gap'],'rowHeight':vals['row']['h'],'wrappedHeight':wrapped['row']['h']}),flush=True);page.close()
        b.close()
    server.shutdown()
