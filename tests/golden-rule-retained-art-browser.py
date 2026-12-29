import json,functools,threading,tempfile,os,argparse
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];pa=argparse.ArgumentParser();pa.add_argument('--engine',choices=['chromium','webkit'],default='chromium');pa.add_argument('--screenshots',type=Path,required=True);args=pa.parse_args();out=args.screenshots;out.mkdir(parents=True,exist_ok=True)
P=json.loads((root/'docs/review/golden-rule/proposal.json').read_text());pack=json.loads((root/'review/golden-rule-art/draft-assets/manifest.json').read_text());nodes={n['id']:n for n in P['activeRecords']};approved=set(pack['approvedItems']);drafts=pack['entries'];pending=pack['pending'];hidden={n['id'] for n in nodes.values() if n['hidden']};assert len(hidden)==9 and len(drafts)==354 and len(approved)==10 and len(pending)==107
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
with tempfile.TemporaryDirectory() as tmp:
 (Path(tmp)/'Ultimate-Completionist').symlink_to(root,target_is_directory=True);server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=tmp));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 try:
  with sync_playwright() as pw:
   opts={'args':['--no-sandbox','--disable-dev-shm-usage']};
   if os.getenv('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
   browser=pw.chromium.launch(**opts) if args.engine=='chromium' else pw.webkit.launch();records=[]
   for device,w,h in [('desktop',1440,900),('mobile',390,844)]:
    c=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500,reduced_motion='reduce');err=[];bad=[];ext=[];writes=[];reqs=[]
    def route(r):
     q=r.request;reqs.append(q.url)
     if not q.url.startswith((url,'data:','about:','blob:')):ext.append(q.url);r.abort();return
     if q.method!='GET':writes.append(q.url);r.abort();return
     r.continue_()
    c.route('**/*',route);p=c.new_page();p.on('pageerror',lambda x:err.append(str(x)));p.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    p.goto(url+'review/golden-rule-art/',wait_until='domcontentloaded',timeout=120000);f=p.frame_locator('iframe');f.locator('#tab-physical').wait_for(timeout=120000);frame=p.frames[1]
    assert p.locator('iframe').get_attribute('sandbox')=='allow-scripts';assert '354 retained drafts' in p.locator('header').inner_text();assert frame.evaluate('totals().total===470 && achievementProgress.canTrack()===false && achievementProgress.set("physical",{},1)===false');assert frame.evaluate("()=>{try{parent.document.body;return false}catch(e){return e.name==='SecurityError'}}")
    # Check every actual rendered node, decode each visible item, and verify exact stable-ID URL and status.
    data=frame.evaluate("""async()=>{const out=[];for(const e of document.querySelectorAll('.node[data-id]')){const id=e.dataset.id,img=e.querySelector('img');if(img)await img.decode();out.push({id,cls:img?.className||'',src:img?.getAttribute('src')||'',w:img?.naturalWidth||0,h:img?.naturalHeight||0,secret:!!e.querySelector('.secretIcon')})}return out}""");assert len(data)==471
    for r in data:
     i=r['id']
     if i in hidden:assert r['secret'] and not r['src'],r
     elif i in approved:assert 'ucAchievementSprite' in r['cls'] and '/items/'+i+'.png' in r['src'] and r['w']==r['h']==16,r
     elif i in drafts:assert 'ucRetainedDraft' in r['cls'] and r['src']==drafts[i]['src']+'?v='+drafts[i]['sha256'][:16] and r['w']==r['h']==16,r
     else:assert i in pending and 'ucArtPending' in r['cls'] and r['src'].startswith(pack['pendingMarker']['src']+'?v=') and r['w']==r['h']==16,r
    for domain in ['overview','physical','mental','intellectual','creative','technical','practical','communication']:
     frame.evaluate('(d)=>select(d)',domain);count=f.locator('.node[data-id]').count();assert count==(471 if domain=='overview' else P['metrics']['domains'][domain]);assert f.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1');frame.evaluate("async()=>{await Promise.all([...document.querySelectorAll('.node img')].map(e=>e.decode()))}")
     p.screenshot(path=str(out/f'{device}-{domain}.png'))
    examples={'p-run1':'Owner-approved calibrated artwork','p-dance':'identity refinement required','m-calendar':'depth refinement required','m-pi100':'owner approval pending','m-multiblind-cubes':'artwork pending','x-final':'Derived title artwork pending','p-faro':'Hidden artwork concealed'}
    frame.evaluate("select('overview')")
    for i,expected in examples.items():
     frame.evaluate('(i)=>show(i)',i);assert expected in f.locator('.reviewArtwork').inner_text(),(i,f.locator('.reviewArtwork').inner_text());assert not f.locator('#action').is_visible();
     if i in ['p-dance','m-pi100','m-multiblind-cubes','p-faro']:p.screenshot(path=str(out/f'{device}-{i}-detail.png'))
    frame.evaluate("document.querySelector('#detail').close()")
    assert not any('/items/'+i+'.png' in q for q in reqs for i in hidden),[q for q in reqs if any('/items/'+i+'.png' in q for i in hidden)];assert not err and not bad and not ext and not writes,(err,bad,ext,writes)
    records.append({'device':device,'counted':470,'nodes':471,'retainedApproved':10,'retainedV2':354,'hiddenMasked':9,'pendingChangedOrNew':106,'derivedPending':1,'details':7,'errors':err,'external':ext,'writes':writes});print(args.engine,device,'PASS',records[-1],flush=True);c.close()
   browser.close();(out/'results.json').write_text(json.dumps(records,indent=2))
 finally:server.shutdown();server.server_close()
