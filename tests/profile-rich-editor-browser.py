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
  p.evaluate('''async()=>{const m={id:'fixture-user',player_id:42,name:'Fixture player',reason:'Verified fixture',bio:'',status:'Synthetic status',appearance:{region:'IE',frame:'None'},posts:[{id:'one',author:'fixture-user',body:'Legacy **bold** and __underline__',pinned:false,created:'2026-12-30T12:00:00Z'}],progress:{entries:{},daily:{},records:{}},verified:[]};window.richFixture={m,calls:[],headers:[],sessionUid:m.id,role:'Member',other:{id:'visitor-profile',name:'Other fixture',posts:[{id:'public',author:'visitor-profile',body:'Other post',created:'2026-12-30T01:00:00Z'}],progress:{entries:{},daily:{},records:{}},verified:[],appearance:{}}};const db={auth:{getSession:async()=>({data:{session:{user:{id:richFixture.sessionUid},access_token:'synthetic-fixture-token'}}})},rpc:(_,q)=>{const run=async(token)=>{richFixture.calls.push(q);if(['post','remove','pin'].includes(q.op)&&token!=='Bearer synthetic-fixture-token')throw Error('missing bound fixture token');if(q.op==='self')return {data:{profile:structuredClone(m),role:richFixture.role,titles:[]}};if(q.op==='directory')return {data:[]};if(q.op==='profile')return {data:structuredClone(q.p.id===richFixture.other.id?richFixture.other:m)};if(q.op==='publishProgress')return {data:true};if(q.op==='save'){Object.assign(m,{name:q.p.value,status:q.p.status,bio:q.p.bio,appearance:q.p.appearance});return {data:true}};if(q.op==='post'){m.posts.unshift({id:'new-post',author:m.id,body:q.p.value,pinned:false,created:'2026-12-31T12:01:00Z'});return {data:true}};if(q.op==='pin'){m.posts.find(x=>x.id===q.p.id).pinned=!m.posts.find(x=>x.id===q.p.id).pinned;return {data:true}};if(q.op==='remove'){if(m.posts.some(x=>x.id===q.p.id))m.posts=m.posts.filter(x=>x.id!==q.p.id);else if(richFixture.role==='Admin')richFixture.other.posts=richFixture.other.posts.filter(x=>x.id!==q.p.id);else return {error:{message:'Denied'}};return {data:true}};throw Error(q.op)};return {then:(...args)=>run(null).then(...args),setHeader:(name,value)=>{richFixture.headers.push({name,value});return run(value)}}},from:()=>({select:()=>({order:async()=>({data:[]})})})};questStore.select('uc-quests-v1:'+m.id);questStore.setReady();await UC.session(db,{id:m.id});openProfile()}''')
  p.locator('#profile[aria-hidden=false]').wait_for();p.get_by_role('tab',name='Activity',exact=True).click();activity=p.locator('#pContent .ucPostEditor');activity.wait_for()
  def bounds(scope):return scope.locator('.ucBiographyTool:visible').evaluate_all('(xs)=>xs.map(x=>({label:x.getAttribute("aria-label"),w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height}))')
  before_tools=bounds(activity);assert len(before_tools)==13 and all(x['w']>=38 and 39<=x['h']<=44 for x in before_tools),before_tools
  assert p.locator('#titleBadge>img.ucItemSprite').evaluate('(e)=>e.getBoundingClientRect().width')<=21
  assert p.locator('.ucCard u').inner_text()=='underline';assert p.get_by_role('button',name='Publish',exact=True).is_disabled();assert p.get_by_role('button',name='More actions for post').count()==0 or p.locator('.ucActivityMenu summary').count()==1
  def snap(k):
   if name in ['desktop','mobile']:p.mouse.move(1,1);p.screenshot(path=str(out/f'{name}-{k}.png'))
  activity.scroll_into_view_if_needed();snap('activity-empty');area=activity.get_by_label('Public post');area.fill('Selected');area.evaluate('(e)=>e.setSelectionRange(0,8)');bold=activity.get_by_role('button',name='Bold',exact=True);bold.tap() if w<500 else bold.click();assert area.input_value()=='**Selected**';activity.get_by_role('button',name='Preview',exact=True).click();assert activity.locator('.ucAFM strong').inner_text()=='Selected'
  draft='~~~__Centered__~~~\nimg47%(https://fixture.invalid/image.svg)\nNew line\n~!Hidden ![hidden](https://fixture.invalid/hidden.svg)!~\nAccent sample';area.fill(draft);area.evaluate('(e)=>e.setSelectionRange(e.value.length-13,e.value.length)');activity.get_by_role('button',name='Profile Accent',exact=True).click();assert activity.locator('.ucAFM strong').inner_text()=='Centered';assert activity.locator('.ucAFM img.ucAFMImage').count()==1;assert not any('hidden.svg' in u for u in external);snap('activity-preview');expected=p.evaluate('v=>ucBiography.encode(v,"afm",true,"post")',area.input_value());p.get_by_role('button',name='Publish',exact=True).click();p.wait_for_function("richFixture.m.posts.some(x=>x.id==='new-post')");assert p.evaluate('richFixture.m.posts[0].body')==expected;assert expected.startswith('<!--uc-post:v1:afm-->');p.locator('#pContent article .ucAFM strong').first.wait_for();assert p.locator('#pContent article .ucAFM strong').first.inner_text()=='Centered';assert p.locator('#pContent article .ucAFM img.ucAFMImage').count()==1
  new=p.locator('#pContent article.ucActivity-post').first;new.locator('.ucActivityMenu summary').click();new.get_by_role('button',name='Pin',exact=True).click();p.wait_for_function('richFixture.m.posts[0].pinned');p.locator('#pContent article .ucAFM strong').first.wait_for();assert p.locator('#pContent article .ucAFM strong').first.inner_text()=='Centered';p.locator('#pContent article.ucActivity-post').first.locator('.ucActivityMenu summary').click();assert p.locator('#pContent article.ucActivity-post').first.get_by_role('button',name='Unpin',exact=True).is_visible();snap('activity-pinned');p.get_by_role('tab',name='Main',exact=True).click();assert p.locator('.profileMainPin .ucAFM strong').inner_text()=='Centered';assert p.locator('.profileMainPin .ucAFM img.ucAFMImage').count()==1
  assert p.evaluate("richFixture.headers.every(h=>h.name==='Authorization'&&h.value==='Bearer synthetic-fixture-token')&&richFixture.headers.length===2")
  # Historical date is selected through the actual heatmap, not a component trick.
  cell=p.locator('#profile .ucHeatCell[data-date="2026-12-30"]')
  if cell.count():
   cell.press('Enter');p.wait_for_function("document.querySelector('#pContent')?.dataset.selectedActivityDay==='2026-12-30'");assert p.locator('.ucActivity-post').count()==1;assert p.locator('.ucActivityComposer').is_hidden();p.get_by_role('button',name='All activity').click();assert p.locator('.ucActivity-post').count()==2
  else:p.get_by_role('tab',name='Activity',exact=True).click()
  # Deny account mismatch before mutation; then delete the actual saved post through owner menu.
  p.evaluate("async()=>{richFixture.sessionUid='other-member';try{await UC.activityLegacyTransport('create',{profile:richFixture.m.id,body:'Raced account'},richFixture.m.id);throw Error('unexpected success')}catch(e){if(!String(e.message).includes('Sign in again'))throw e}finally{richFixture.sessionUid=richFixture.m.id}}")
  assert not p.evaluate("richFixture.m.posts.some(x=>x.body==='Raced account')")
  new=p.locator('#pContent article.ucActivity-post').first;new.locator('.ucActivityMenu summary').click();p.once('dialog',lambda d:d.accept());new.get_by_role('button',name='Delete',exact=True).click();p.wait_for_function("!richFixture.m.posts.some(x=>x.id==='new-post')");assert p.locator('#pContent article.ucActivity-post').count()==1
  p.get_by_role('tab',name='Main',exact=True).click();assert p.locator('.profileMainPin').count()==0
  # Visitor cannot write or see unsupported public-message/edit tools.
  p.evaluate("()=>showMemberProfile(structuredClone(richFixture.other))");p.get_by_role('tab',name='Activity',exact=True).click();assert p.locator('.ucActivityComposer').is_hidden();assert p.locator('.ucActivityMenu').count()==0;assert p.locator('.ucActivity-post').count()==1
  p.evaluate("async()=>{try{await UC.activityLegacyTransport('delete',{profile:richFixture.other.id,id:'public'},UC.uid);throw Error('unexpected success')}catch(e){if(!String(e.message).includes('action unavailable'))throw e}}");assert p.evaluate('richFixture.other.posts.length===1')
  p.evaluate("async()=>{richFixture.role='Admin';await UC.saveProfile({status:'Verified staff fixture'},UC.uid);showMemberProfile(structuredClone(richFixture.other))}");p.get_by_role('tab',name='Activity',exact=True).click();assert p.locator('.ucActivityComposer').is_hidden();p.locator('.ucActivityMenu summary').click();assert p.get_by_role('button',name='Delete',exact=True).is_visible();assert p.get_by_role('button',name='Pin',exact=True).count()==0;p.once('dialog',lambda d:d.accept());p.get_by_role('button',name='Delete',exact=True).click();p.wait_for_function('richFixture.other.posts.length===0');p.locator('.ucActivityEmpty').wait_for();assert p.locator('.ucActivity-post').count()==0
  p.evaluate("()=>showMemberProfile(UC.self.profile)");
  draft='~~~__Centered__~~~\nimg47%(https://fixture.invalid/image.svg)\nNew line\n~!Hidden ![hidden](https://fixture.invalid/hidden.svg)!~'
  p.locator('#identity .v12Edit').click();p.get_by_role('button',name='Biography',exact=True).click();bio=p.locator('.profileEditorPage:visible .ucBiographyEditor');bio.wait_for();assert bio.locator('.ucBiographyTool').count()==13;assert bio.get_by_label('Bio formatting').input_value()=='afm';bio.get_by_label('Public bio').fill(draft);assert bio.locator('.ucAFM strong').inner_text()=='Centered';assert bio.locator('.ucAFM img.ucAFMImage').count()==1;assert not any('hidden.svg' in u for u in external);snap('bio-preview');p.locator('.profileEditorFooter button').filter(has_text='Save').click();p.locator('.profileBio .ucAFM strong').wait_for();assert p.locator('.profileBio .ucAFM strong').inner_text()=='Centered';assert p.evaluate('richFixture.m.bio')==p.evaluate('s=>ucAFM.encode(s,"afm",2000)',draft);assert not err,err;assert not any('hidden.svg' in u for u in external),external
  assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1');results.append({'viewport':name,'shared_activity_biography_tools':True,'compact_touch_targets':True,'token_bound_legacy_mutations':True,'owner_and_visitor_controls':True,'legacy_post_unchanged':True,'publish_and_pin_rpc_fixture':True,'owner_bio_rpc_fixture':True,'no_hidden_image_request':True,'errors':err});print(name,'PASS',flush=True);c.close()
 b.close()
(out/'results.json').write_text(json.dumps(results,indent=2));s.shutdown()
