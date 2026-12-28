#!/usr/bin/env python3
"""Silent, actual browser interaction recordings. All frames come from the isolated gallery."""
from pathlib import Path
import tempfile,threading,functools,os,time,subprocess,json
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get("UC_RECORDINGS",str(ROOT/"docs/design-foundation/recordings")));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with tempfile.TemporaryDirectory() as mount,tempfile.TemporaryDirectory() as frame_dir:
 Path(mount,"Ultimate-Completionist").symlink_to(ROOT,target_is_directory=True)
 srv=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=mount))
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 base=f"http://127.0.0.1:{srv.server_port}/Ultimate-Completionist/review/design-foundation/index.html"
 stats=[]
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),args=["--no-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
  for key,w,h,touch in [("desktop",1280,720,False),("mobile",390,844,True)]:
   ctx=br.new_context(viewport={"width":w,"height":h},device_scale_factor=1,has_touch=touch,is_mobile=touch,reduced_motion="no-preference")
   page=ctx.new_page();n=0;fps=6;folder=Path(frame_dir,key);folder.mkdir();errors=[];blocked=[]
   page.on("pageerror",lambda e:errors.append(str(e)))
   def route(r):
    if r.request.url.startswith(base.split("/Ultimate-Completionist/")[0]+"/"):r.continue_()
    else:blocked.append(r.request.url);r.abort()
   ctx.route("**/*",route)
   def hold(seconds):
    global n
    for _ in range(round(seconds*fps)):
     t=time.monotonic();page.screenshot(path=str(folder/f"f{n:04d}.png"));n+=1
     time.sleep(max(0,1/fps-(time.monotonic()-t)))
   def click(s):
    page.locator(s).click();page.wait_for_timeout(60)
   page.goto(base,wait_until="domcontentloaded");page.locator(".df-menu").wait_for();page.evaluate("document.fonts.ready")
   motion=page.evaluate("({gateway:!!window.gateway,hidden:document.getElementById('portal').hidden,preference:matchMedia('(prefers-reduced-motion: reduce)').matches})")
   hold(1.7)
   click('[data-nav="advancements"]');page.locator(".df-adv-viewport").wait_for();hold(1.0)
   click('[data-domain="overview"]');click('[data-action="fit"]');hold(1.7)
   click('#df-back');click('[data-nav="library"]');page.locator(".df-library").wait_for();hold(.9)
   click('[data-testid="df-lib-resume"]');page.get_by_test_id("df-lib-reader").wait_for();hold(1.4)
   click('[data-testid="df-lib-page-next"]');hold(1.0)
   click('[data-testid="df-lib-reader-recall"]');click('[data-testid="df-lib-recall-show"]');hold(1.2)
   click('#df-back');click('[data-nav="profile"]');page.locator(".df-profile").wait_for();hold(1.6)
   page.locator('.dfp-radar-target[data-domain=mental]').scroll_into_view_if_needed();hold(.4);click('.dfp-radar-target[data-domain=mental]');hold(1.1)
   click('[data-profile-tab="Hall of Fame"]');hold(1.5)
   assert not errors and not blocked,(key,errors,blocked)
   target=OUT/f"stage1-{key}-walkthrough.mp4"
   subprocess.run(["ffmpeg","-v","error","-y","-framerate",str(fps),"-i",str(folder/"f%04d.png"),"-vf","pad=ceil(iw/2)*2:ceil(ih/2)*2","-c:v","libx264","-crf","23","-pix_fmt","yuv420p","-movflags","+faststart","-an",str(target)],check=True)
   stats.append({"viewport":key,"recording":target.name,"frames":n,"fps":fps,"gateway":motion,"js_errors":errors,"external_requests":blocked})
   ctx.close()
  br.close()
 srv.shutdown()
(OUT/"recording-results.json").write_text(json.dumps(stats,indent=2))
print(json.dumps(stats,indent=2))
