"""Real grouped editor, fixture-only trusted media adapter. No hosted writes."""
import io,json,os,re,hashlib,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1];OUT=Path(os.environ.get('UC_BIO_MEDIA_OUT',str(ROOT.parent/'bio-media-evidence')));OUT.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
uid='00000000-0000-4000-8000-000000000001';asset='10000000-0000-4000-8000-000000000001';second='10000000-0000-4000-8000-000000000002';m={'id':uid,'player_id':42,'name':'Fixture member','bio':'Original biography','status':'Fixture','appearance':{'region':'','avatar':'','banner':'','frame':'None'},'posts':[],'progress':{'entries':{},'daily':{},'records':{}},'verified':[]}
png=Image.new('RGBA',(72,48),(0,0,0,0));ImageDraw.Draw(png).rectangle((9,9,63,39),fill=(160,122,197,255));buf=io.BytesIO();png.save(buf,format='PNG');data=buf.getvalue()
with sync_playwright() as pw:
 kwargs={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio']}
 if os.environ.get('CHROMIUM_PATH'):kwargs['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**kwargs)
 for device,w,h in [('desktop',1440,900),('mobile',390,844)]:
  c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();err=[];outside=[];p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET' and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
   elif u.startswith('https://fixture.invalid/original/'):r.fulfill(body=data,content_type='image/png')
   elif u.startswith(('data:','blob:')):r.continue_()
   else:outside.append(u);r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off');window.confirm=()=>true");p.goto(base,wait_until='domcontentloaded');p.wait_for_function("!!(window.UC&&window.questStore&&window.openProfile)",timeout=10000)
  p.evaluate('''({m,asset,second})=>{const actual=UC;window.mediaLog={uploads:[],discards:[],saves:[],resolves:[]};let state={id:m.id,revision:'1',name:m.name,status:m.status,bio:m.bio,titleId:null,appearance:m.appearance,appearanceV2:{accent:'#C2C2C2',socialLinks:[]},favourites:[],spotlight:{mode:'recent',items:[]},decorationSaved:[]};window.accountState=()=>state;window.UC={...actual,uid:m.id,self:{role:'Member',profile:m,titles:[]},publishProgress:async()=>true,saveProfile:async()=>{throw Error('Legacy media save forbidden')}};window.UCProfileDefinitiveAdapter={capabilities:async()=>({version:2,account:true,media:true,mediaCleanup:true}),load:async id=>structuredClone(state),save:async(uid,changes,rev)=>{if(uid!==m.id||rev!==state.revision)throw Error('wrong account or stale revision');mediaLog.saves.push(changes);await new Promise(r=>setTimeout(r,450));state={...state,...changes,revision:String(+rev+1)};return structuredClone(state)},resolveAsset:async id=>{mediaLog.resolves.push(id);return 'https://fixture.invalid/original/'+id+'.png'},uploadOriginal:async(file,{uid,kind})=>{if(uid!==m.id||kind!=='biography')throw Error('Wrong media actor');mediaLog.uploads.push(Array.from(new Uint8Array(await file.arrayBuffer())));return {type:'asset',assetId:mediaLog.uploads.length===1?asset:second}},discardOriginal:async(id,{uid})=>{if(uid!==m.id)throw Error('Wrong discard actor');mediaLog.discards.push(id);return true}};questStore.select('uc-quests-v1:'+m.id);questStore.setReady();applyMember(UC.self);openProfile()}''',{'m':m,'asset':asset,'second':second})
  p.locator('#profile[aria-hidden=false]').wait_for();p.wait_for_function("UCProfileDefinitive.getViewedState(UC.uid)?.favourites!==undefined");p.locator('#identity .v12Edit').click();p.locator('[data-setting=biography]').click()
  def upload():
   ed=p.locator('.ucBiographyEditor');ed.get_by_label('Public bio').evaluate('(e)=>{e.setSelectionRange(e.value.length,e.value.length);e.dispatchEvent(new Event("select"))}');ed.get_by_role('button',name='Image',exact=True).click();ed.get_by_label('Or upload original image').set_input_files({'name':'transparent-original.png','mimeType':'image/png','buffer':data});ed.get_by_label('Image width (px or %)').fill('40%');ed.get_by_label('Image description').fill('Original transparent fixture');ed.get_by_role('button',name='Apply',exact=True).click();p.wait_for_function("document.querySelector('.ucBiographyEditor textarea').value.includes('data-uc-bio-asset')");p.wait_for_function("Array.from(document.querySelectorAll('.ucBiographyPreview img')).some(i=>i.complete&&i.naturalWidth===72)");return ed
  ed=upload();source=ed.get_by_label('Public bio').input_value();assert asset in source and 'https://' not in source;assert bytes(p.evaluate('mediaLog.uploads[0]'))==data;p.screenshot(path=str(OUT/f'{device}-draft-original.png'));p.locator('.ucDefApply').click();p.wait_for_function("document.querySelector('.ucDefContent').inert&&document.querySelector('.ucDefClose').disabled");p.locator('.ucDefEditor[data-editor-page=menu]').wait_for();p.locator('.ucDefClose').click();assert asset in p.evaluate('accountState().bio') and 'https://' not in p.evaluate('accountState().bio');assert p.evaluate('mediaLog.discards.length')==0;p.wait_for_function("Array.from(document.querySelectorAll('.profileBio img')).some(i=>i.complete&&i.naturalWidth===72)");p.screenshot(path=str(OUT/f'{device}-public-original.png'))
  p.locator('#identity .v12Edit').click();p.locator('[data-setting=biography]').click();ed=upload();p.wait_for_function(f"document.querySelector('.ucBiographyEditor textarea').value.includes('{second}')");p.locator('.ucDefCancel').click();p.wait_for_function(f"mediaLog.discards.includes('{second}')");assert p.evaluate('mediaLog.saves.length')==1 and second not in p.evaluate('accountState().bio');p.locator('.ucDefClose').click();p.evaluate("UCProfileDefinitiveAdapter.capabilities=async()=>({version:2,account:true,media:true,mediaCleanup:false});UCProfileDefinitive.refresh(UC.uid)");p.wait_for_function("UCProfileDefinitive.getViewedState(UC.uid)!==undefined");p.locator('#identity .v12Edit').click();p.locator('[data-setting=biography]').click();p.locator('.ucBiographyEditor').get_by_role('button',name='Image',exact=True).click();assert p.get_by_label('Or upload original image').count()==0;p.locator('.ucDefCancel').click();p.locator('.ucDefClose').click();assert not err,err;print(device,'PASS semantic original file, exact bytes, account save and cancellation; no JS errors',len(outside),'intercepted external',flush=True);c.close()
 browser.close()
s.shutdown()
