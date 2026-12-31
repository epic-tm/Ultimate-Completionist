"""Actual profile entry point + real social adapter; synthetic account RPC only.
Test same tools, tap targets, saved source and legacy posts; no production requests."""
import argparse,json,threading,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser();ap.add_argument('--engine',choices=['chromium','webkit'],default='chromium');ap.add_argument('--screenshots',default='/tmp/uc-rich-editor');a=ap.parse_args();out=Path(a.screenshots);out.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
results=[]
with sync_playwright() as pw:
 kw={}
 if a.engine=='chromium':
  kw['args']=['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--enable-unsafe-swiftshader']
  if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 b=getattr(pw,a.engine).launch(**kw)
 for name,w,h in [('mobile',390,844),('desktop',1440,900),('narrow',320,640),('landscape',844,390)]:
  c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();err=[];external=[];p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET':r.continue_()
   elif u.startswith('https://fixture.invalid/image.svg'):r.fulfill(body='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"><rect width="120" height="80" fill="#667788"/></svg>',content_type='image/svg+xml')
   else:external.append(u);r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')");p.goto(base,wait_until='domcontentloaded');p.wait_for_function('!!window.UC');
  p.evaluate('''async()=>{const m={id:'fixture-user',player_id:42,name:'Fixture player',reason:'Verified fixture',bio:'',status:'Synthetic status',appearance:{region:'IE',frame:'None'},posts:[{id:'one',author:'fixture-user',body:'Legacy **bold** and __underline__',pinned:false,created:'2026-12-30T12:00:00Z'}],progress:{entries:{},daily:{},records:{}},verified:[]};window.richFixture={m,calls:[]};const db={rpc:async(_,q)=>{richFixture.calls.push(q);if(q.op==='self')return {data:{profile:structuredClone(m),role:'Member',titles:[]}};if(q.op==='directory')return {data:[]};if(q.op==='publishProgress')return {data:true};if(q.op==='save'){Object.assign(m,{name:q.p.value,status:q.p.status,bio:q.p.bio,appearance:q.p.appearance});return {data:true}};if(q.op==='post'){m.posts.unshift({id:'new-post',author:m.id,body:q.p.value,pinned:false,created:'2026-12-30T12:01:00Z'});return {data:true}};if(q.op==='pin'){m.posts.find(x=>x.id===q.p.id).pinned=!m.posts.find(x=>x.id===q.p.id).pinned;return {data:true}};throw Error(q.op)},from:()=>({select:()=>({order:async()=>({data:[]})})})};questStore.select('uc-quests-v1:'+m.id);questStore.setReady();await UC.session(db,{id:m.id});openProfile()}''')
  p.locator('#profile[aria-hidden=false]').wait_for();p.get_by_role('button',name='Activity',exact=True).click();activity=p.locator('#pContent .ucRichEditor');activity.wait_for();
  def tools(scope):return scope.locator('.ucRichTool:visible').evaluate_all('(xs)=>xs.map(x=>({label:x.getAttribute("aria-label"),w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height,icon:x.querySelector("svg").getBoundingClientRect().width}))')
  before_tools=tools(activity);assert len(before_tools)==15 and all(39<=x['w']<=42 and 39<=x['h']<=42 and 17<=x['icon']<=19 for x in before_tools),before_tools
  assert p.locator('#titleBadge>img.ucItemSprite').evaluate('(e)=>e.getBoundingClientRect().width')<=21
  assert activity.locator('.ucPublish').evaluate('(e)=>e.nextElementSibling.classList.contains("ucRichPreview")')
  assert p.locator('.ucCard u').inner_text()=='underline';assert p.get_by_role('button',name='Pin',exact=True).is_visible();assert p.get_by_role('button',name='Delete',exact=True).is_visible()
  def snap(k):
   if name in ['desktop','mobile']:p.mouse.move(1,1);p.screenshot(path=str(out/f'{name}-{k}.png'))
  activity.scroll_into_view_if_needed();snap('activity-empty');area=activity.get_by_label('Public post');area.fill('Selected');area.evaluate('(e)=>e.setSelectionRange(0,8)');bold=activity.get_by_role('button',name='Bold',exact=True);bold.tap() if w<500 else bold.click();assert area.input_value()=='**Selected**';assert activity.locator('.ucAFM strong').inner_text()=='Selected'
  draft='~~~__Centered__~~~\nimg47%(https://fixture.invalid/image.svg)\nNew line\n~!Hidden ![hidden](https://fixture.invalid/hidden.svg)!~';area.fill(draft);assert activity.locator('.ucAFM strong').inner_text()=='Centered';assert activity.locator('.ucAFM img.ucAFMImage').count()==1;assert not any('hidden.svg' in u for u in external);snap('activity-preview');p.get_by_role('button',name='Publish',exact=True).click();p.wait_for_function("richFixture.m.posts.some(x=>x.id==='new-post')");assert p.evaluate('richFixture.m.posts[0].body')==p.evaluate('s=>ucAFM.encode(s,"afm",4000)',draft);p.locator('#pContent article .ucAFM strong').first.wait_for();assert p.locator('#pContent article .ucAFM strong').first.inner_text()=='Centered';assert p.locator('#pContent article .ucAFM img.ucAFMImage').count()==1
  p.locator('#pContent article').first.get_by_role('button',name='Pin',exact=True).click();p.wait_for_function('richFixture.m.posts[0].pinned');p.get_by_role('button',name='Main',exact=True).click();assert p.locator('#pContent .ucCard').count()==0;p.get_by_role('button',name='Activity',exact=True).click();assert p.locator('.profileTimeline .ucAFM strong').first.inner_text()=='Centered';assert 'Pinned' in p.locator('.profileTimeline article').first.inner_text();snap('activity-pinned');p.get_by_role('button',name='Main',exact=True).click();
  p.locator('#identity > .profileEditAction').click();p.get_by_role('button',name='Bio',exact=True).click();bio=p.locator('.profileEditorPage:visible .ucRichEditor');bio.wait_for();bio_tools=tools(bio);assert bio_tools==before_tools,(name,bio_tools,before_tools);assert bio.get_by_label('Bio formatting').input_value()=='afm';bio.get_by_label('Public bio').fill(draft);assert bio.locator('.ucAFM strong').inner_text()=='Centered';assert bio.locator('.ucAFM img.ucAFMImage').count()==1;assert not any('hidden.svg' in u for u in external);snap('bio-preview');p.locator('.profileEditorFooter button').filter(has_text='Save').click();p.locator('.profileBio .ucAFM strong').wait_for();assert p.locator('.profileBio .ucAFM strong').inner_text()=='Centered';assert p.evaluate('richFixture.m.bio')==p.evaluate('s=>ucAFM.encode(s,"afm",2000)',draft);assert not err,err;assert not any('hidden.svg' in u for u in external),external
  assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1');results.append({'viewport':name,'same_tools':True,'40px_targets_18px_icons':True,'legacy_post_unchanged':True,'publish_and_pin_rpc_fixture':True,'owner_bio_rpc_fixture':True,'no_hidden_image_request':True,'errors':err});print(name,'PASS',flush=True);c.close()
 b.close()
(out/'results.json').write_text(json.dumps(results,indent=2));s.shutdown()
