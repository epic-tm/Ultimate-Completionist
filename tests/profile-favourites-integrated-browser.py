"""Independent integrated grouped editor QA. Real application entrypoint; synthetic RPC/accounts/media adapter, no hosted writes."""
import os,re,json,threading,io,hashlib
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=Path(os.environ.get('UC_FAV_ROOT') or Path(__file__).resolve().parents[1]); OUT=Path(os.environ.get('UC_FAV_OUT') or str(ROOT.parent/'integrated-evidence')); OUT.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
uid='00000000-0000-4000-8000-000000000001';target='00000000-0000-4000-8000-000000000002'
def id(n):return f'10000000-0000-4000-8000-{n:012}'
colors=['#557b8c','#9e8386','#625571','#a99055','#6c8a7d','#9c5575','#56678e','#98795e','#667578']
def cover(i):
 im=Image.new('RGBA',(170,230),colors[i%len(colors)]);d=ImageDraw.Draw(im);rgb=im.getpixel((0,0));light=tuple(min(255,v+30) for v in rgb[:3])+(255,);dark=tuple(max(0,v-30) for v in rgb[:3])+(255,);d.polygon([(0,230),(135,25),(170,85),(170,230)],fill=dark);d.ellipse((35,35,135,135),fill=light);d.polygon([(0,185),(60,110),(170,230),(0,230)],fill=light);b=io.BytesIO();im.save(b,format='PNG');return b.getvalue()
def e(i,name=None):return {'id':id(i),'name':name or f'Fixture cover {i:02}','cover':{'type':'url','url':f'https://art.example.com/{i}.png'},'link':'https://example.com/' if i in (1,18) else ''}
cats=[{'id':id(1000),'name':'Fixture Anime','entries':[e(i) for i in range(1,11)]},{'id':id(1001),'name':'Fixture Characters','entries':[e(i) for i in range(11,26)]},{'id':id(1002),'name':'Fixture Games','entries':[e(i) for i in range(26,31)]}]
def profile(i,name):return {'id':i,'player_id':42,'name':name,'reason':'','founder':False,'bio':'Synthetic review fixture only.','status':'SYNTHETIC FIXTURE','appearance':{'region':'','avatar':'','banner':'','frame':'None'},'posts':[],'progress':{'entries':{},'daily':{},'today':'2027-01-01','records':{}},'verified':[]}
member=profile(uid,'Fixture Owner');visitor=profile(target,'Fixture Visitor Profile')
def state(p,favs):return {'id':p['id'],'revision':'0','name':p['name'],'status':p['status'],'bio':p['bio'],'titleId':None,'appearance':p['appearance'],'appearanceV2':{'accent':'#C2C2C2','socialLinks':[]},'favourites':favs,'spotlight':{'mode':'recent','items':[]},'decorationSaved':[]}
db={uid:state(member,cats),target:state(visitor,[{'id':id(2000),'name':'Different profile','entries':[e(1)]}])}
fixture='''({member,db,target,media})=>{const actual=UC;window.fixtureDB=structuredClone(db);window.fixtureLog=[];window.rejectSave=false;window.assetBytes=[];window.UC={...actual,uid:member.id,self:{role:'Member',profile:member,titles:[]},publishProgress:async()=>true,saveProfile:async()=>{throw Error('unexpected legacy save')}};window.UCProfileDefinitiveAdapter=UCProfilePersistence.create({rpc:async(_,q)=>{const {op,p}=q;if(op==='capabilities')return {version:2,account:true,media};if(op==='get'){fixtureLog.push(['read',p.id]);return structuredClone(fixtureDB[p.id]||null)}if(op==='save'){if(rejectSave)throw Error('Fixture save rejected');if(p.id!==UC.uid||p.expectedActor!==UC.uid||p.expectedRevision!==fixtureDB[p.id].revision)throw Error('Wrong actor or stale revision');fixtureLog.push(['save',p.id,p.expectedRevision]);const next=structuredClone(p.changes);for(const c of next.favourites||[])for(const e of c.entries)if(e.cover.type==='asset'&&e.cover.url)throw Error('Transient URL leaked into save');fixtureDB[p.id]={...fixtureDB[p.id],...next,revision:String(+p.expectedRevision+1)};return structuredClone(fixtureDB[p.id])}throw Error('Unexpected operation')},sessionGuard:async actor=>actor===UC.uid,resolveAsset:async asset=>`https://art.example.com/upload-${asset}.png`,uploadOriginal:async(file,{kind,uid})=>{if(uid!==UC.uid||kind!=='favourite')throw Error('Upload actor mismatch');assetBytes.push(Array.from(new Uint8Array(await file.arrayBuffer())));return {type:'asset',assetId:'10000000-0000-4000-8000-000000999999'}}});questStore.select('uc-quests-v1:'+member.id);questStore.setReady();applyMember(UC.self);openProfile();}'''
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio'])
 for device,w,h,touch in [('desktop',1440,900,False),('mobile',390,844,True)]:
  if os.environ.get('UC_FAV_TEST_DEVICES') and device not in os.environ['UC_FAV_TEST_DEVICES'].split(','):continue
  outside=[];errors=[]
  def context(viewport=(w,h),data=db,who=member):
   c=browser.new_context(viewport={'width':viewport[0],'height':viewport[1]},device_scale_factor=1,has_touch=viewport[0]<500,is_mobile=viewport[0]<500);p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
   def route(r):
    u=r.request.url
    if u.startswith(base) and r.request.method=='GET' and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
    elif u.startswith('https://art.example.com/'):
     n=u.rsplit('/',1)[1].split('.')[0]
     if n=='missing':r.fulfill(status=404,body='missing')
     else:r.fulfill(status=200,content_type='image/png',body=cover(4 if n.startswith('upload-') else int(n)))
    elif u=='https://example.com/':r.fulfill(status=200,content_type='text/html',body='<p>Intercepted example link test</p>')
    elif u.startswith(('data:','blob:')):r.continue_()
    elif re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.abort()
    else:outside.append(u);r.abort()
   c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')");p.goto(base,wait_until='domcontentloaded');p.wait_for_function('!!(window.UC&&window.questStore&&window.openProfile&&window.UCProfilePersistence)',timeout=10000);p.evaluate(fixture,{'member':who,'db':data,'target':target,'media':True});p.locator('#profile[aria-hidden=false]').wait_for();p.wait_for_function('Array.isArray(window.UCProfileDefinitive.getViewedState(UC.uid)?.favourites)',timeout=10000);p.evaluate('document.fonts.ready');return c,p
  c,p=context();tabs=p.locator('#pTabs').get_by_role('tab');assert tabs.count()==4;assert p.locator('.profileMainPin').count()==0;assert p.locator('.profileCorrectionFavourites .ucFavTile').count()==25
  def show_editor():
   p.locator('#identity .v12Edit').click();p.locator('.ucDefEditor[open][data-editor-page=menu]').wait_for();p.locator('.ucDefRow[data-setting=favourites]').click();p.locator('.ucDefEditor[data-editor-page=favourites] .ucFavEditor').wait_for();assert p.locator('.ucDefEditor').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  show_editor();p.screenshot(path=str(OUT/f'{device}-favourites-editor.png'));p.get_by_role('button',name='Reorder',exact=True).click();p.locator('[data-drag-kind=category]').nth(1).focus();p.keyboard.press('ArrowUp');p.get_by_role('button',name='Select category 1').click();p.locator('[data-drag-kind=entry]').nth(10).focus();p.keyboard.press('ArrowUp');assert p.locator('.ucFavEntryName').nth(9).inner_text()=='Fixture cover 21';p.screenshot(path=str(OUT/f'{device}-reorder.png'));p.get_by_role('button',name='Done reordering').click();p.get_by_role('button',name='Edit entry 10',exact=True).click();p.get_by_label('Entry name').fill('Reordered fixture 21');p.locator('.ucDefApply').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for();assert p.evaluate('fixtureDB[UC.uid].revision')=='1';p.locator('.ucDefClose').click();assert p.locator('.profileCorrectionFavourites .ucFavCard').nth(9).get_attribute('aria-label')=='Reordered fixture 21'
  # Failed save remains in dedicated editor without success, then cancellation discards draft.
  show_editor();p.get_by_role('button',name='Edit entry 1',exact=True).click();p.get_by_label('Entry name').fill('Uncommitted fixture');p.evaluate('rejectSave=true');p.locator('.ucDefApply').click();p.get_by_text('Fixture save rejected',exact=True).wait_for();assert p.locator('.ucDefEditor[data-editor-page=favourites]').count()==1;p.evaluate('rejectSave=false');p.locator('.ucDefCancel').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for();p.locator('.ucDefClose').click();assert p.evaluate('fixtureDB[UC.uid].revision')=='1'
  # Actual shared file upload, crop metadata, owner CAS through integrated persistence adapter.
  show_editor();p.get_by_role('button',name='+ Category').click();p.get_by_label('Category name').fill('Uploaded art fixture');p.get_by_role('button',name='+ Entry').click();p.get_by_label('Entry name').fill('Original PNG');png=cover(4);p.locator('.ucImageFile').set_input_files({'name':'original.png','mimeType':'image/png','buffer':png});p.get_by_text('PNG · 170 × 230 · Original file retained',exact=True).wait_for();p.get_by_role('slider',name='Zoom',exact=True).fill('200');p.locator('.ucImageCropControls').scroll_into_view_if_needed();p.screenshot(path=str(OUT/f'{device}-original-crop.png'));p.locator('.ucDefApply').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for();assert p.evaluate('fixtureDB[UC.uid].revision')=='2';assert p.evaluate('assetBytes[0]')==list(png);saved=p.evaluate('fixtureDB[UC.uid].favourites.at(-1).entries[0]');assert saved['cover']=={'type':'asset','assetId':'10000000-0000-4000-8000-000000999999'} and saved['crop']['zoom']==2;p.locator('.ucDefClose').click();assert p.locator('.profileCorrectionFavourites .ucFavTile').count()==26
  main=p.locator('.profileCorrectionFavourites');main.scroll_into_view_if_needed();p.screenshot(path=str(OUT/f'{device}-main.png'));main.get_by_role('button',name='View all favourites').click();assert p.locator('#pContent .ucFavTile').count()==31;p.screenshot(path=str(OUT/f'{device}-full.png'))
  # Both profiles use independent account data; no editing affordance for visitor.
  p.evaluate('m=>showMemberProfile(m)',visitor);p.wait_for_function('!!window.UCProfileDefinitive.getViewedState("'+target+'")');assert p.locator('.profileCorrectionFavourites .ucFavTile').count()==1;assert p.locator('#identity .v12Edit').text_content()=='Copy Profile Link';assert p.evaluate('async id=>{try{await UCProfileDefinitiveAdapter.save(id,{favourites:[]},"0");return false}catch{return true}}',target);assert p.evaluate('fixtureDB["'+target+'"].revision')=='0'
  store=p.evaluate('fixtureDB');assert len(store[uid]['favourites'])==4;assert p.evaluate('fixtureLog.filter(x=>x[0]==="save").length')==2
  # Fresh browser context and opposite screen size: the same simulated server snapshot, no local data import.
  c.close();c2,p2=context((390,844) if not touch else (1440,900),store);assert p2.locator('.profileCorrectionFavourites .ucFavTile').count()==26;assert p2.locator('.profileCorrectionFavourites .ucFavCard').nth(9).get_attribute('aria-label')=='Reordered fixture 21';p2.locator('.profileCorrectionFavourites').get_by_role('button',name='View all favourites').click();assert p2.locator('#pContent .ucFavTile').count()==31;assert p2.locator('#pContent .ucFavCard').last.get_attribute('aria-label')=='Original PNG';assert p2.locator('#pContent .ucFavArt img').last.evaluate('e=>getComputedStyle(e).transform.includes("2")');p2.screenshot(path=str(OUT/f'{device}-fresh-context.png'));c2.close()
  assert not errors,(device,errors);assert not outside,(device,outside);results.append({'viewport':device,'real_grouped_editor':True,'mock_rpc':True,'original_bytes_sha256':hashlib.sha256(png).hexdigest(),'asset_id_only_save':True,'fresh_context_same_snapshot':True,'owner_only':True,'no_production_requests':True,'errors':errors});print('PASS integrated',device,flush=True)
 browser.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2));s.shutdown()
