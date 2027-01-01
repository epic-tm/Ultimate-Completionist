"""Private review: real app entrypoint, explicit synthetic accounts and account adapter.
No external requests or production writes. Baseline screenshots captured separately."""
import argparse,json,os,re
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('--root',default=str(Path(__file__).resolve().parents[1]));parser.add_argument('--out',required=True);parser.add_argument('--baseline',action='store_true');parser.add_argument('--desktop-only',action='store_true');args=parser.parse_args();ROOT=Path(args.root).resolve();OUT=Path(args.out);OUT.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
face='<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224"><rect width="224" height="224" fill="#766a89"/><text x="112" y="151" text-anchor="middle" fill="white" font-family="Arial" font-weight="bold" font-size="110">e</text></svg>'
banner='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1360 272"><rect width="1360" height="272" fill="#443f53"/><path fill="#302d3b" d="M0 271 406 35 690 271 989 61 1360 271z"/><circle cx="1100" cy="78" r="39" fill="#ded6c0"/></svg>'
member={'id':'fixture-editor-member','player_id':42,'name':'Fixture player','reason':'Verified fixture','founder':False,'bio':':: __Original underline__','status':'Synthetic status','appearance':{'region':'IE','avatar':'https://fixture.invalid/avatar.svg','banner':'https://fixture.invalid/banner.svg','frame':'None'},'title':{'id':'award-a','name':'Fixture title','detail':'Example earned title','color':'#c3a778'},'posts':[],'progress':{'entries':{},'daily':{},'records':{}},'verified':[]}
with sync_playwright() as pw:
 kw={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio']};
 if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**kw)
 for device,w,h in [('desktop',1440,900),('mobile',390,844),('narrow',320,640),('tablet',820,1024)]:
  if args.desktop_only and device!='desktop':continue
  c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();err=[];outside=[];p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET' and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
   elif u.startswith('https://fixture.invalid/avatar.svg'):r.fulfill(body=face,content_type='image/svg+xml')
   elif u.startswith('https://fixture.invalid/banner.svg'):r.fulfill(body=banner,content_type='image/svg+xml')
   elif u.startswith(('data:','blob:')):r.continue_()
   else:outside.append(u);r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off');window.confirm=()=>true");p.goto(base,wait_until='domcontentloaded');p.wait_for_function("!!(window.UC&&window.questStore&&window.openProfile)",timeout=10000)
  p.evaluate("""m=>{const actual=UC;window.profileFixtureCalls=[];window.UC={...actual,uid:m.id,self:{role:'Member',profile:m,titles:[m.title,{id:'award-b',name:'Another title',detail:'Second owned title',color:'#9cf2c5'}]},publishProgress:async()=>true,saveProfile:async(change,uid)=>{if(uid!==m.id)throw Error('wrong account');profileFixtureCalls.push(change);Object.assign(m,change.name!==undefined?{name:change.name}:{},change.status!==undefined?{status:change.status}:{},change.bio!==undefined?{bio:change.bio}:{});Object.assign(m.appearance,change.appearance||{});if('titleId' in change)m.title=UC.self.titles.find(x=>x.id===change.titleId)||null;applyMember(UC.self);return true}};questStore.select('uc-quests-v1:'+m.id);questStore.setReady();if(!window.UCDefinitiveEditor){}else{let stored={id:m.id,revision:'1',name:m.name,status:m.status,bio:m.bio,titleId:m.title.id,appearance:{...m.appearance},appearanceV2:{accent:'#C2C2C2',socialLinks:[],avatarCrop:{zoom:1,x:50,y:50},bannerCrop:{zoom:1,x:50,y:25}},favourites:[],spotlight:{mode:'recent',items:[]},decorationSaved:[]};window.accountFixture=()=>stored;window.UCProfileDefinitiveAdapter={capabilities:async()=>({version:2,account:true,media:false}),load:async id=>structuredClone(stored),save:async(uid,change,rev)=>{if(uid!==m.id||rev!==stored.revision)throw Error('wrong account or stale revision');profileFixtureCalls.push(change);stored={...stored,...change,revision:String(+rev+1),appearance:{...stored.appearance,...change.appearance},appearanceV2:{...stored.appearanceV2,...change.appearanceV2}};Object.assign(m,{name:stored.name,status:stored.status,bio:stored.bio,appearance:stored.appearance,title:UC.self.titles.find(t=>t.id===stored.titleId)||null});return structuredClone(stored)}}};applyMember(UC.self);openProfile()}""",member)
  p.locator('#profile[aria-hidden=false]').wait_for();p.evaluate('document.fonts.ready');p.mouse.move(1,1)
  def shot(label):p.screenshot(path=str(OUT/f'{device}-{label}.png'))
  shot('public');p.locator('#identity .v12Edit').click()
  if args.baseline:p.locator('.profileEditorPanel[open]').wait_for();shot('editor-before');p.locator('.profileEditorClose').click();c.close();continue
  p.locator('.ucDefEditor[open]').wait_for();assert p.locator('.ucDefRow').count()==14;assert p.locator('#pTabs .v5Label').all_text_contents()==['Main','Completionist','Favourites','Activity'];shot('editor-menu');assert p.locator('.ucDefRow[data-setting=name]').evaluate('(e)=>{const a=e.getBoundingClientRect(),b=e.closest(".ucDefContent").getBoundingClientRect();return a.bottom<=b.bottom&&a.top>=b.top}');p.locator('.ucDefContent').evaluate('(e)=>e.scrollTop=e.scrollHeight');shot('editor-menu-bottom');p.locator('.ucDefContent').evaluate('(e)=>e.scrollTop=0')
  def reopen(key):p.locator(f'.ucDefRow[data-setting={key}]').click();p.locator(f'.ucDefEditor[data-editor-page={key}]').wait_for();shot(key);print(device,key,'errors',err,flush=True);assert p.locator('.ucDefEditor').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1'),(key,device)
  for key in ['name','nameStyle','title','status','country','avatar','decoration','banner','background','accent','biography','socials','favourites','spotlight']:
   reopen(key)
   if key=='name':p.get_by_role('textbox',name='Display Name',exact=True).fill('Discard this');p.locator('.ucDefCancel').click();assert p.evaluate('profileFixtureCalls.length')==0;continue
   if key=='country':p.get_by_label('Search countries or regions').fill('Japan');p.locator('.ucDefOption').filter(has_text='Japan').first.click();p.locator('.ucDefApply').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for();assert p.evaluate('accountFixture().appearance.region')=='JP';continue
   if key=='accent':p.get_by_role('button',name='Lavender',exact=True).click();p.locator('.ucDefApply').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for();assert p.evaluate('accountFixture().appearanceV2.accent')=='#B49AE8';continue
   if key=='title':p.get_by_label('Search available titles').fill('Another');p.locator('.ucDefOption').first.click();p.locator('.ucDefApply').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for();assert p.evaluate('accountFixture().titleId')=='award-b';continue
   p.locator('.ucDefCancel').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for()
  p.locator('.ucDefClose').click();assert p.locator('.profileMainPin').count()==0;assert p.locator('#identity').inner_text().find('Japan')>=0;assert p.locator('#titleBadge').inner_text().find('Another title')>=0;assert not err,err;print(device,'PASS every dedicated editor, three account mutations, cancellation; intercepted external',len(outside),flush=True);c.close()
 browser.close()
s.shutdown()
