"""Actual Pages root -> approved release routes -> root, no account/network writes."""
import argparse, functools, http.server, os, pathlib, tempfile, threading, json
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
P=argparse.ArgumentParser()
P.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
P.add_argument('--screenshots',type=pathlib.Path,required=True)
P.add_argument('--viewport',choices=['desktop','phone','narrow','landscape'])
args=P.parse_args(); args.screenshots.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
views=[('desktop',1440,900),('phone',390,844),('narrow',320,640),('landscape',844,390)]
results=[]
with tempfile.TemporaryDirectory() as mount:
    pathlib.Path(mount,'Ultimate-Completionist').symlink_to(ROOT,target_is_directory=True)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=mount))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
    with sync_playwright() as pw:
        opts={}
        if args.engine=='chromium':
            opts['args']=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']
            if os.environ.get('CHROMIUM_PATH'): opts['executable_path']=os.environ['CHROMIUM_PATH']
        browser=getattr(pw,args.engine).launch(**opts)
        for label,w,h in views:
            if args.viewport and args.viewport!=label:continue
            ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000,reduced_motion='reduce')
            errors=[];blocked=[];bad=[];nonget=[]
            def route(r):
                u=r.request.url
                if u.startswith(base) or u.startswith(('data:','blob:')):
                    if r.request.method!='GET':nonget.append(r.request.method+' '+u);r.abort()
                    else:r.continue_()
                else:blocked.append(u.split('?')[0]);r.abort()
            ctx.route('**/*',route)
            page=ctx.new_page()
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('response', lambda r: bad.append(r.url) if r.status>=400 else None)
            page.set_default_timeout(120000)
            page.add_init_script("if (!sessionStorage.getItem('uc-hub-fixture')) {sessionStorage.setItem('uc-hub-fixture','1');localStorage.setItem('uc-audio','off');localStorage.setItem('uc-release-sentinel','unchanged')}")
            def activate(locator):
                (locator.tap() if w<1000 else locator.click())
            def check_overflow():
                assert page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth+1'),(label,page.url,'horizontal overflow')
            def snap(name):page.screenshot(path=str(args.screenshots/f'{label}-{name}.png'))
            page.goto(base+'index.html',wait_until='load');page.evaluate('document.fonts.ready')
            page.locator('#menuScene nav a[href="#library"]').wait_for()
            activate(page.locator('#menuScene nav a[href="#library"]'))
            page.locator('#library[aria-hidden=false]').wait_for()
            assert page.locator('#library [data-founder-lock]').is_disabled()
            assert page.locator("#library button[onclick='openStudy()']").is_visible()
            assert page.locator('#learningReleaseOpen').is_visible()
            activate(page.locator('#libraryBack'))
            page.locator('#menuScene nav a[href="#minigames"]').wait_for(state='visible')
            for hash_,root_id,route_path,back_key in [('#minigames','#trainingReleaseOpen','training/index.html','minigames')]:
                if page.url.endswith(hash_):
                    if not page.locator(root_id).is_visible():page.reload(wait_until='domcontentloaded')
                else:
                    activate(page.locator('#menuScene nav a[href="'+hash_+'"]'))
                page.locator(root_id).wait_for(state='visible')
                assert page.locator(root_id).evaluate("e=>e.getBoundingClientRect().height>=44")
                snap('hub-'+back_key)
                with page.expect_navigation(wait_until='domcontentloaded'):
                    activate(page.locator(root_id))
                assert page.url==base+route_path,(label,page.url)
                assert page.locator('h1').first.is_visible()
                check_overflow()
                snap('page-'+back_key)
                back=page.locator(f'a[href="../index.html#{back_key}"]').first
                assert back.is_visible(),(label,'no explicit hub return')
                with page.expect_navigation(wait_until='domcontentloaded'):
                    activate(back)
                assert page.url==base+'index.html'+hash_
                page.locator(root_id).wait_for(state='visible')
                assert page.evaluate("localStorage.getItem('uc-release-sentinel')")=='unchanged'
                assert not page.evaluate("Object.keys(localStorage).some(k=>k.startsWith('uc-core-v1:'))")
                activate(page.locator('#libraryBack' if back_key=='library' else '#gamesBack'))
                page.locator('#menuScene nav a[href="#library"]').wait_for(state='visible')
            assert not errors and not blocked and not bad and not nonget,(label,errors,blocked,bad,nonget)
            results.append({'view':label,'engine':args.engine,'pages':['Training'],'errors':errors,'external':blocked,'http_errors':bad,'nonget':nonget})
            print('PASS',args.engine,label,'actual Training navigation/return, local sentinel, preserved old Library, zero external/nonGET/JS/HTTP',flush=True)
            ctx.close()
        browser.close()
    server.shutdown()
(args.screenshots/'results.json').write_text(json.dumps(results,indent=2))
