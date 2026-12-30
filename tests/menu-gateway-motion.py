"""Original menu gateway motion smoke and relative software-browser frame cadence."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import argparse,functools,json,os,psutil
from PIL import Image,ImageChops
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with TemporaryDirectory() as mount:
 (Path(mount)/'Ultimate-Completionist').symlink_to(a.root.resolve(),target_is_directory=True);server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=mount));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 results=[]
 def cpu_snapshot():
  sample={}
  for proc in psutil.Process().children(recursive=True):
   try:
    t=proc.cpu_times();sample[proc.pid]=t.user+t.system
   except (psutil.NoSuchProcess,psutil.AccessDenied):pass
  return sample
 try:
  with sync_playwright() as pw:
   launch={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']}
   if os.getenv('CHROMIUM_PATH'):launch['executable_path']=os.environ['CHROMIUM_PATH']
   browser=pw.chromium.launch(**launch) if a.engine=='chromium' else pw.webkit.launch()
   for name,w,h,dpr in [('desktop',1440,900,1),('phone',390,844,3)]:
    c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,is_mobile=w<500,has_touch=w<500,reduced_motion='no-preference');c.route('**/*',lambda r:r.continue_() if r.request.url.startswith((base,'data:','blob:')) else r.abort());c.add_init_script('''Math.random=()=>0.0;window.__ucMenuDrawFrames=0;const clear=WebGLRenderingContext.prototype.clear;WebGLRenderingContext.prototype.clear=function(...args){if(this.canvas.id==='portal')window.__ucMenuDrawFrames++;return clear.apply(this,args)};''');page=c.new_page();page.goto(base+'index.html');page.evaluate('document.fonts.ready');page.wait_for_timeout(500)
    cdp=c.new_cdp_session(page) if a.engine=='chromium' else None
    if cdp:cdp.send('Performance.enable');before={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    cpu_before=cpu_snapshot()
    cadence=page.evaluate('''()=>new Promise(resolve=>{let start=performance.now(),last=start,times=[],draws=window.__ucMenuDrawFrames;const update=t=>{times.push(t-last);last=t;if(t-start<2500)requestAnimationFrame(update);else{times.sort((a,b)=>a-b);resolve({frames:times.length,draw_frames:window.__ucMenuDrawFrames-draws,median_ms:times[Math.floor(times.length/2)],p95_ms:times[Math.floor(times.length*.95)],elapsed:t-start,canvas:[portal.width,portal.height],hidden:portal.hidden})}};requestAnimationFrame(update)})''')
    cpu_after=cpu_snapshot();cadence['browser_tree_cpu_s']=round(sum(max(0,t-cpu_before.get(pid,t)) for pid,t in cpu_after.items()),3);cadence['renderer_cpu_per_draw_ms']=None
    if cadence['draw_frames']:cadence['browser_tree_cpu_per_draw_ms']=round(cadence['browser_tree_cpu_s']*1000/cadence['draw_frames'],1)
    if cdp:
     after={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']};cadence['renderer_task_cpu_s']=after.get('TaskDuration',0)-before.get('TaskDuration',0)
     if cadence['draw_frames']:cadence['renderer_cpu_per_draw_ms']=round(1000*cadence['renderer_task_cpu_s']/cadence['draw_frames'],1)
    for i in range(3):
     page.screenshot(path=str(a.out/f'{name}-motion-{i}.png'),scale='css');page.wait_for_timeout(400)
    first,last=[Image.open(a.out/f'{name}-motion-{i}.png').convert('RGB').crop((0,0,w,64)) for i in (0,2)];change=ImageChops.difference(first,last);cadence['motion_changed']=bool(change.getbbox());cadence['top_luminance']=first.convert('L').getextrema();assert cadence['motion_changed'] and cadence['top_luminance'][1]>10,(name,cadence);results.append({'name':name,**cadence});print(name,cadence,flush=True);c.close()
   browser.close()
 finally:server.shutdown();server.server_close()
(a.out/'results.json').write_text(json.dumps(results,indent=2))
