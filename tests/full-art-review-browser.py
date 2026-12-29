"""Actual full-art sandbox atlas, safe contact gallery, unchanged surfaces; local HTTP only."""
import argparse,functools,json,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
P=json.loads((ROOT/'docs/review/catalogue-balance.json').read_text());C=json.loads((ROOT/'catalogue-v2.json').read_text())
N={n['id']:n for n in C['achievements']+P['additions']}
A=json.loads((ROOT/'assets/achievement-icons/manifest.json').read_text());approved={n['id']:n for n in A['entries']};roots={n['domain']:n for n in A['roots']}
D=json.loads((ROOT/'review/full-sprite-remaster/draft-assets/manifest.json').read_text());draft=D['entries']
p=argparse.ArgumentParser();p.add_argument('--engine',choices=['chromium','webkit'],default='chromium');p.add_argument('--screenshots',type=Path,required=True);a=p.parse_args();a.screenshots.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,source,output):
  try:super().copyfile(source,output)
  except (BrokenPipeError,ConnectionResetError):pass # browser closes pending lazy image requests after successful assertions
with TemporaryDirectory() as mount:
 (Path(mount)/'Ultimate-Completionist').symlink_to(ROOT,target_is_directory=True)
 server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=mount));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/Ultimate-Completionist/'
 try:
  with sync_playwright() as pw:
   opts={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']}
   if os.getenv('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
   browser=pw.chromium.launch(**opts) if a.engine=='chromium' else pw.webkit.launch();results=[]
   for device,w,h in [('desktop',1440,900),('mobile',390,844)]:
    ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500,reduced_motion='reduce')
    ctx.add_init_script("if(self===top){localStorage.setItem('uc-audio','off');localStorage.setItem('uc-core-v1:physical','art-review-sentinel')}")
    external=[];writes=[];errors=[];bad=[];requests=[]
    def route(r):
     req=r.request;requests.append(req.url)
     if not req.url.startswith((base,'data:','about:','blob:')):external.append(req.url);r.abort();return
     if req.method!='GET':writes.append(req.url);r.abort();return
     r.continue_()
    ctx.route('**/*',route);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    # Draft code/assets must not load in normal main or approved17 review. The
    # local user sentinel is left untouched, and normal main remains 263 counted.
    page.goto(base+'index.html');page.locator('a[href^="achievements-v2.html"]').click();f=page.frame_locator('#chart');f.locator('#tab-physical').click()
    assert f.locator('.node[data-id]').count()==71
    assert not f.locator('.ucDraftSprite').count();assert not any('/full-sprite-remaster/' in u for u in requests)
    page.goto(base+'review/catalogue-balance/');f=page.frame_locator('iframe');f.locator('#tab-physical').click();assert f.locator('.node[data-id]').count()==90;assert not f.locator('.ucDraftSprite').count()
    assert not any('/full-sprite-remaster/' in u for u in requests)
    storage_before=page.evaluate("Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))");assert storage_before.get('uc-core-v1:physical')=='art-review-sentinel'
    # Now actual full-art sandbox, same approved renderer and exact draft mapping.
    page.goto(base+'review/full-sprite-remaster/');assert page.locator('iframe').get_attribute('sandbox')=='allow-scripts';assert '531 UNAPPROVED DRAFT' in page.locator('header').inner_text()
    f=page.frame_locator('iframe');f.locator('#tab-physical').wait_for();frame=page.frames[1]
    assert frame.evaluate("()=>{try{localStorage.getItem('uc-audio');return false}catch(e){return e.name==='SecurityError'}}")
    assert frame.evaluate("()=>{try{parent.document.body;return false}catch(e){return e.name==='SecurityError'}}")
    assert frame.evaluate("achievementProgress.canTrack()===false && achievementProgress.set('physical',{},1)===false && typeof UC==='undefined'")
    assert f.locator('.node[data-id]').count()==541
    # Decode and check all actual visible sprites in a single DOM pass.
    actual=f.locator('.node[data-id] img.ucDraftSprite,.node[data-id] img.ucAchievementSprite').evaluate_all("""async nodes=>Promise.all(nodes.map(async img=>{await img.decode();return {id:img.closest('[data-id]').dataset.id,src:img.getAttribute('src'),w:img.naturalWidth,h:img.naturalHeight,render:getComputedStyle(img).imageRendering,draft:img.classList.contains('ucDraftSprite')}}))""")
    expected={id for id,n in N.items() if not n['hidden']}
    assert {x['id'] for x in actual}==expected and len(actual)==532
    for x in actual:
     id=x['id'];r=approved.get(id) or draft[id];src=('assets/achievement-icons/'+r['file']) if id in approved else r['src']
     assert (x['w'],x['h'],x['render'],x['src'],x['draft'])==(16,16,'pixelated',src+'?v='+r['sha256'][:16],id not in approved),(id,x)
    for id,n in N.items():
     if n['hidden']:assert f.locator('.node[data-id="'+id+'"] .secretIcon').count()==1 and not f.locator('.node[data-id="'+id+'"] img').count()
    for domain,r in roots.items():
     for loc in [f.locator('#tab-'+domain+' img.ucAchievementRootSprite'),f.locator('.ucBranchRoot[data-branch="@'+domain+'"] img.ucAchievementRootSprite')]:
      assert loc.evaluate('async e=>{await e.decode();return [e.naturalWidth,e.naturalHeight,e.getAttribute("src")]}')==[16,16,'assets/achievement-icons/'+r['file']+'?v='+r['sha256'][:16]]
    assert not f.locator('#tab-overview .ucAchievementRootSprite').count()
    page.screenshot(path=str(a.screenshots/f'{device}-tree-overview.png'))
    for domain in roots:
     f.locator('#tab-'+domain).click();assert f.locator('.node[data-id]').count()==P['metrics']['proposed'][domain]['count']
     assert f.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1');page.screenshot(path=str(a.screenshots/f'{device}-tree-{domain}.png'))
    for id in ['p-run1','c-stopmotion','m-blind-chess','x-final']:
     n=N[id];f.locator('#tab-'+('overview' if n['domain']=='convergence' else n['domain'])).click();f.locator('#searchToggle').click();f.locator('#findAchievement').fill(n['title']);f.locator('.listItem').first.click()
     assert f.locator('#milestoneTitle').inner_text()==n['title'];assert f.locator('#requirement').inner_text()==n['requirement'];assert not f.locator('#action').is_visible()
     label=f.locator('.reviewArtwork').inner_text();assert label==('Calibrated native artwork' if id in approved else 'DRAFT ultimate-title artwork · pending approval' if id=='x-final' else 'DRAFT native artwork · unapproved'),label
     page.screenshot(path=str(a.screenshots/f'{device}-{id}-detail.png'));f.locator('#close').click()
    hidden=next(n for n in N.values() if n['hidden']);f.locator('#tab-'+hidden['domain']).click();f.locator('#searchToggle').click();f.locator('#findAchievement').fill('Hidden achievement');f.locator('.listItem').first.click();assert f.locator('#milestoneTitle').inner_text()=='Hidden achievement';assert f.locator('#requirement').inner_text()=='This discovery remains concealed.';assert f.locator('#verification').inner_text()=='Not displayed in the public review.';assert f.locator('.reviewArtwork').inner_text()=='Hidden artwork concealed';assert f.locator('#guideBtn').is_hidden();assert not f.locator('#detailIcon img').count();f.locator('#close').click()
    # Full gallery includes hidden rows but never shows their name/criteria/art.
    page.locator('.galleryLink').click();page.locator('#cards .spriteCard').first.wait_for()
    assert '541 definitions' in page.locator('#results').inner_text();assert page.locator('.spriteCard').count()==60
    assert page.locator('#roots img').count()==7
    page.screenshot(path=str(a.screenshots/f'{device}-gallery-first.png'))
    page.locator('#query').fill('Frame by Frame');assert page.locator('.spriteCard').count()==1
    row=page.locator('.spriteCard');assert 'DRAFT native item' in row.inner_text();row.scroll_into_view_if_needed()
    samples=row.locator('.sample img').evaluate_all('async imgs=>Promise.all(imgs.map(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight,i.offsetWidth,i.offsetHeight,getComputedStyle(i).imageRendering]}))')
    assert samples==[[16,16,32,32,'pixelated'],[16,16,32,32,'pixelated'],[16,16,16,16,'pixelated'],[16,16,64,64,'pixelated']],samples
    assert 'standard.png' in row.locator('.frame').first.evaluate('e=>getComputedStyle(e).backgroundImage')
    assert 'standard-earned.png' in row.locator('.frame.gold').evaluate('e=>getComputedStyle(e).backgroundImage')
    page.screenshot(path=str(a.screenshots/f'{device}-gallery-draft.png'))
    page.locator('#query').fill('First Steps');assert page.locator('.spriteCard').count()==1 and 'APPROVED native item' in page.locator('.spriteCard').inner_text()
    page.screenshot(path=str(a.screenshots/f'{device}-gallery-approved.png'))
    page.locator('#query').fill('The One Who Remained Human');assert page.locator('.spriteCard').count()==1 and 'pending approval' in page.locator('.spriteCard').inner_text()
    assert 'challenge.png' in page.locator('.frame').first.evaluate('e=>getComputedStyle(e).backgroundImage')
    page.locator('#query').fill('');page.locator('#domain').select_option('creative');page.locator('#skill').select_option('Photography & Film')
    assert str(sum(n['domain']=='creative' and n['skill']=='Photography & Film' for n in N.values()))+' definitions' in page.locator('#results').inner_text()
    page.locator('#domain').select_option('');page.locator('#skill').select_option('');page.locator('#status').select_option('hidden');assert page.locator('.spriteCard').count()==9 and not page.locator('.spriteCard img').count()
    assert page.locator('.spriteCard h3').all_inner_texts()==['Hidden achievement']*9
    page.locator('#query').fill(next(n['title'] for n in N.values() if n['hidden']));assert page.locator('.spriteCard').count()==0
    page.locator('#query').fill('');page.locator('#status').select_option('');page.locator('#pageSize').select_option('541');assert page.locator('.spriteCard').count()==541;assert page.locator('html').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    page.locator('#pageSize').select_option('60');page.locator('#next').click();assert '61–120 of 541' in page.locator('#results').inner_text()
    # Hidden draft PNGs were never requested by actual UI or contact gallery.
    assert not any('/draft-assets/items/'+id+'.png' in u for id,n in N.items() if n['hidden'] for u in requests)
    assert page.evaluate("Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")==storage_before
    assert not external and not writes and not errors and not bad,(external,writes,errors,bad)
    results.append({'device':device,'visibleDecoded':len(actual),'hiddenConcealed':9,'galleryRows':541,'approvedItems':10,'draftItems':531,'primaryRoots':7,'errors':errors,'external':external,'writes':writes})
    print(a.engine,device,'PASS 532 visible decoded + 9 concealed, all 541 gallery rows, actual renderer, no draft loaded on prior surfaces, no external traffic/writes/errors',flush=True);ctx.close()
   browser.close();(a.screenshots/'results.json').write_text(json.dumps(results,indent=2))
 finally:server.shutdown();server.server_close()
