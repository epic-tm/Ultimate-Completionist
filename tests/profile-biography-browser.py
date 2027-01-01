"""Biography candidate: actual app with isolated synthetic account and media routes."""
import argparse,json,threading,os,io,time
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
ROOT=Path(os.environ.get('UC_BIO_TEST_ROOT',Path(__file__).resolve().parents[1]))
ap=argparse.ArgumentParser();ap.add_argument('--screenshots',required=True);ap.add_argument('--baseline',action='store_true');a=ap.parse_args();out=Path(a.screenshots);out.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
# Original non-AI procedural test patterns, not player artwork.
png=Image.new('RGBA',(120,64),(0,0,0,0));d=ImageDraw.Draw(png);d.rectangle((20,16,100,48),fill=(83,182,214,255));d.ellipse((45,7,75,37),fill=(255,209,111,255));pbuf=io.BytesIO();png.save(pbuf,format='PNG')
frames=[]
for x in [9,56]:
 fr=Image.new('RGBA',(96,48),(0,0,0,0));ImageDraw.Draw(fr).rectangle((x,12,x+24,36),fill=(225,152,213,255));frames.append(fr)
g=io.BytesIO();frames[0].save(g,'GIF',save_all=True,append_images=frames[1:],duration=[260,260],loop=0,disposal=2,transparency=0)
fixture_source='__Legacy underline__ and **bold**\nimg80%(https://fixture.invalid/transparent.png)\n\n'+('Long personal biography. '*55)
results=[]
with sync_playwright() as pw:
 kw={'args':['--no-sandbox','--disable-dev-shm-usage','--mute-audio','--enable-unsafe-swiftshader']}
 if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**kw)
 for name,w,h in [('desktop',1440,900),('mobile',390,844),('narrow',320,640),('landscape',844,390)]:
  c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();err=[];external=[];p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET':r.continue_()
   elif u=='https://fixture.invalid/transparent.png':r.fulfill(body=pbuf.getvalue(),content_type='image/png')
   elif u=='https://fixture.invalid/animated.gif':r.fulfill(body=g.getvalue(),content_type='image/gif')
   else:external.append(u);r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')");p.goto(base,wait_until='domcontentloaded');p.wait_for_function('!!window.UC')
  p.evaluate('''async source=>{const m={id:'fixture-user',player_id:42,name:'Fixture player',reason:'Verified fixture',bio:source,status:'Synthetic status',appearance:{region:'IE',frame:'None'},posts:[{id:'one',author:'fixture-user',body:'Legacy **bold** and __underline__',pinned:false,created:'2026-12-30T12:00:00Z'}],progress:{entries:{},daily:{},records:{},presentation:{profilePresentation:{accent:'#8AB7FB'}}},verified:[]};window.bioFixture={m,calls:[]};const db={rpc:async(_,q)=>{bioFixture.calls.push(q);if(q.op==='self')return {data:{profile:structuredClone(m),role:'Member',titles:[]}};if(q.op==='directory')return {data:[]};if(q.op==='publishProgress')return {data:true};if(q.op==='save'){Object.assign(m,{name:q.p.value,status:q.p.status,bio:q.p.bio,appearance:q.p.appearance});return {data:true}};throw Error(q.op)},from:()=>({select:()=>({order:async()=>({data:[]})})})};questStore.select('uc-quests-v1:'+m.id);questStore.setReady();await UC.session(db,{id:m.id});openProfile()}''',fixture_source)
  p.locator('#profile[aria-hidden=false]').wait_for()
  bio=p.locator('.profileCorrectionBio');bio.wait_for();assert bio.locator('u').inner_text()=='Legacy underline'
  before=bio.bounding_box();bio.evaluate('e=>e.scrollTop=e.scrollHeight');assert bio.evaluate('e=>e.scrollTop')>0;bio.evaluate('e=>e.scrollTop=0')
  def snap(k,loc=None):
   if name in ['desktop','mobile']:
    p.mouse.move(1,1);(loc or p).screenshot(path=str(out/f'{name}-{k}.png'))
  snap('before-public')
  p.locator('#identity .v12Edit').click();p.get_by_role('button',name='Bio' if a.baseline else 'Biography',exact=True).click()
  snap('before-editor' if a.baseline else 'editor')
  if a.baseline:
   results.append({'viewport':name,'geometry':before});c.close();continue
  ed=p.locator('.ucBiographyEditor');ed.wait_for();area=ed.get_by_label('Public bio')
  assert area.input_value()==fixture_source
  # Cancel preserves raw row and no save RPC; re-open, unchanged Save is no-op.
  p.get_by_role('button',name='Cancel',exact=True).click();p.get_by_role('button',name='Close Edit Profile').click();assert p.evaluate('bioFixture.m.bio')==fixture_source
  p.locator('#identity .v12Edit').click();p.get_by_role('button',name='Biography',exact=True).click();assert p.locator('.ucDefApply').is_disabled();p.get_by_role('button',name='Cancel',exact=True).click();p.get_by_role('button',name='Close Edit Profile').click();assert p.evaluate('bioFixture.calls.filter(x=>x.op==="save").length')==0
  p.locator('#identity .v12Edit').click();p.get_by_role('button',name='Biography',exact=True).click();ed=p.locator('.ucBiographyEditor');area=ed.get_by_label('Public bio')
  # Failed extension at persisted length must remain unchanged.
  area.fill('x'*2000);area.evaluate('(e)=>{e.setSelectionRange(0,2000);e.dispatchEvent(new Event("select"))}');ed.get_by_role('button',name='Profile Accent',exact=True).click();assert area.input_value()=='x'*2000
  assert area.get_attribute('maxlength')=='2000'
  area.fill('Accent text');area.evaluate('(e)=>{e.setSelectionRange(0,e.value.length);e.dispatchEvent(new Event("select"))}')
  ed.get_by_role('button',name='Profile Accent',exact=True).click();assert ed.locator('.ucBiographyPreview .ucBioProfileAccent').inner_text()=='Accent text'
  accent=ed.locator('.ucBiographyPreview .ucBioProfileAccent');assert accent.evaluate('e=>getComputedStyle(e).color')=='rgb(138, 183, 251)'
  ed.get_by_role('button',name='Text size',exact=True).click();ed.get_by_role('combobox',name='Text size',exact=True).select_option('large');ed.get_by_role('button',name='Apply',exact=True).click();assert ed.locator('.ucBiographyPreview .ucBioProfileAccent [data-bio-size=large]').inner_text()=='Accent text'
  # Full source: static colour, underline, native transparent media, dividers and spacing.
  full=area.input_value()+'\n\n<span data-uc-bio-color="#E9B48C">Warm text</span>\n\n<span data-uc-bio-underline="1">Underlined</span>\n\n<div align="center">**Bold** and *italic* and ~~strike~~</div>\n\n---\n\n<span data-uc-bio-space="medium">&nbsp;</span>\n<img src="https://fixture.invalid/transparent.png" width="70%" data-uc-bio-height="" data-uc-bio-align="center" alt="Transparent test pattern">\n<img src="https://fixture.invalid/animated.gif" width="96px" data-uc-bio-height="" data-uc-bio-align="right" alt="Animation test pattern">\n[Link](https://example.com)'
  area.fill(full);assert ed.locator('.ucBiographyPreview .ucBioUnderline').inner_text()=='Underlined';assert ed.locator('.ucBiographyPreview strong').inner_text()=='Bold';assert ed.locator('.ucBiographyPreview em').inner_text()=='italic';assert ed.locator('.ucBiographyPreview del').inner_text()=='strike'
  assert ed.locator('.ucBiographyPreview hr').count()==1;assert ed.locator('.ucBiographyPreview [data-bio-space=medium]').count()==1
  assert ed.locator('.ucBiographyPreview a').get_attribute('href')=='https://example.com/'
  imgs=ed.locator('.ucBiographyPreview img.ucAFMImage')
  assert imgs.count()==2
  p.wait_for_function("Array.from(document.querySelectorAll('.ucBiographyPreview img.ucAFMImage')).every(e=>e.complete&&e.naturalWidth>0)")
  assert imgs.first.evaluate('e=>[e.naturalWidth,e.naturalHeight,e.style.width,e.dataset.bioAlign]')==[120,64,'70%','center']
  assert imgs.last.evaluate('e=>[e.naturalWidth,e.naturalHeight,e.style.width,e.dataset.bioAlign]')==[96,48,'96px','right']
  # Actual alignment: inline margins must win over the older AFM margin rule.
  alignment=imgs.evaluate_all('(xs)=>xs.map(e=>{const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return {left:r.left-p.left,right:p.right-r.right}})')
  assert abs(alignment[0]['left']-alignment[0]['right'])<2,alignment
  assert abs(alignment[1]['right'])<2 and alignment[1]['left']>0,alignment
  # Actual image toolbox validation and dimensions on selected range.
  area.evaluate('(e)=>{e.setSelectionRange(e.value.length,e.value.length);e.dispatchEvent(new Event("select"))}')
  ed.get_by_role('button',name='Image',exact=True).click();ed.get_by_label('Image URL').fill('javascript:alert(1)');ed.get_by_role('button',name='Apply',exact=True).click();assert ed.locator('.ucBiographyError').inner_text()
  ed.get_by_label('Image URL').fill('https://fixture.invalid/transparent.png');ed.get_by_label('Image width (px or %)').fill('40%');ed.get_by_label('Image height (px, optional)').fill('48');ed.get_by_label('Image alignment').select_option('left');ed.get_by_label('Image description').fill('Sized image');ed.get_by_role('button',name='Apply',exact=True).click();assert ed.locator('.ucBiographyPreview img[alt="Sized image"]').evaluate('e=>[e.style.width,e.style.height,e.dataset.bioAlign]')==['40%','48px','left']
  area.fill(full)
  ed.locator('.ucBiographyPreview').scroll_into_view_if_needed();snap('editor-preview')
  # Actual screenshot pixels: native alpha and animated frames.
  pngloc=ed.locator('.ucBiographyPreview img[alt="Transparent test pattern"]');pngloc.scroll_into_view_if_needed()
  rgba=Image.open(io.BytesIO(pngloc.screenshot())).convert('RGB');pw,ph=rgba.size
  corner=rgba.getpixel((1,1));centre=rgba.getpixel((pw//2,ph//2));assert corner== (20,20,20),corner;assert centre!=corner
  gifloc=ed.locator('.ucBiographyPreview img[alt="Animation test pattern"]');gifloc.scroll_into_view_if_needed()
  first=gifloc.screenshot();animated=False
  for _ in range(5):
   p.wait_for_timeout(170)
   if gifloc.screenshot()!=first:animated=True;break
  assert animated
  snap('editor-media')
  # Existing accent is retained; new account-backed accent changes are gated.
  assert area.input_value()==full;assert accent.evaluate('e=>getComputedStyle(e).color')=='rgb(138, 183, 251)'
  p.locator('.ucDefApply').click();p.locator('.ucDefEditor[data-editor-page=menu]').wait_for();p.get_by_role('button',name='Close Edit Profile').click();p.wait_for_function("bioFixture.m.bio.startsWith('<!--uc-bio:v1:legacy-->')")
  assert bio.locator('.ucBioProfileAccent').inner_text()=='Accent text';assert bio.locator('.ucBioProfileAccent').evaluate('e=>getComputedStyle(e).color')=='rgb(138, 183, 251)'
  assert bio.locator('img.ucAFMImage').count()==2
  rects=bio.locator('img.ucAFMImage').evaluate_all('(xs)=>xs.map(e=>{const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return {left:r.left-p.left,right:p.right-r.right}})')
  assert abs(rects[0]['left']-rects[0]['right'])<2 and abs(rects[1]['right'])<2,rects
  snap('rendered-public')
  after=bio.bounding_box()
  if w>=760:assert abs(after['width']-before['width'])<1 and abs(after['height']-before['height'])<1,(before,after)
  assert bio.locator('.ucAFM').evaluate('e=>getComputedStyle(e).fontFamily').startswith('"UC UI Body"')
  # Existing persisted semantic source responds to later accent changes without another bio save.
  public=p.evaluate('bioFixture.m.bio')
  p.evaluate("()=>{const k='uc-profile-v1:'+UC.uid;const v=JSON.parse(localStorage.getItem(k)||'{}');v.profilePresentation={...(v.profilePresentation||{}),accent:'#F49AB4'};localStorage.setItem(k,JSON.stringify(v));applyMember(UC.self)}")
  assert bio.locator('.ucBioProfileAccent').evaluate('e=>getComputedStyle(e).color')=='rgb(244, 154, 180)';assert p.evaluate('bioFixture.m.bio')==public
  # No rewrite of existing extension; re-open persisted source.
  p.locator('#identity .v12Edit').click();p.get_by_role('button',name='Biography',exact=True).click();assert p.locator('.ucBiographyEditor textarea').input_value()==full;p.get_by_role('button',name='Cancel',exact=True).click();p.get_by_role('button',name='Close Edit Profile').click()
  # Secure direct parser adversarial fixtures, Activity raw extension remains neutral.
  security=p.evaluate('''()=>{const p=document.createElement('div');document.body.append(p);const raw='<span data-uc-bio-color="url(javascript:alert(1))" style="position:fixed" onclick="alert(1)">bad</span><span data-uc-bio-size="999" data-uc-bio-color="accent">safe</span><img src="data:image/svg+xml,bad" onerror="alert(1)"><script>alert(1)</script><a href="javascript:alert(1)">x</a><img src="file:///secret"><iframe src="https://example.com"></iframe>';ucBiography.render(p,ucBiography.encode(raw,'afm',true));const o={scripts:p.querySelectorAll('script,iframe,[onclick],[onerror]').length,unsafeImages:p.querySelectorAll('img').length,badStyle:p.querySelector('span').getAttribute('style'),badSize:p.querySelector('[data-bio-size]')?.dataset.bioSize||null,accent:p.querySelectorAll('.ucBioProfileAccent').length,unsafeLinks:p.querySelectorAll('a').length};p.replaceChildren();ucAFM.render(p,raw,{mode:'afm'});o.activityAccent=p.querySelectorAll('.ucBioProfileAccent').length;p.remove();return o}''')
  assert security=={'scripts':0,'unsafeImages':0,'badStyle':None,'badSize':None,'accent':1,'unsafeLinks':0,'activityAccent':0},security
  # Routine activity/progress refresh must keep the actual existing canvas DOM,
  # including its scroll position and image animation state.
  assert p.evaluate("""()=>{const b=document.querySelector('.profileCorrectionBio');b.scrollTop=b.scrollHeight;const top=b.scrollTop;window.updateProfile();return b===document.querySelector('.profileCorrectionBio')&&b.scrollTop===top}""")
  # Legacy Activity still has underline.
  # Navigation names contain visible numbering but accessible label exact.
  p.get_by_role('tab',name='Activity',exact=True).click();assert p.locator('.ucCard u').inner_text()=='underline'
  # Visitor uses displayed member's accent, never the active viewer's local rose.
  p.evaluate('''()=>{const v=structuredClone(bioFixture.m);v.id='visitor-fixture';v.player_id=77;v.progress.presentation.profilePresentation.accent='#E9B48C';showMemberProfile(v)}''')
  assert bio.locator('.ucBioProfileAccent').evaluate('e=>getComputedStyle(e).color')=='rgb(233, 180, 140)'
  assert not err,err
  assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  results.append({'viewport':name,'legacyExact':True,'publicBeforeGeometry':before,'persistenceFixture':True,'dynamicAccent':True,'safety':security,'pngGifNativeDecode':True,'errors':err})
  print(name,'PASS',flush=True);c.close()
 browser.close()
(out/'results.json').write_text(json.dumps(results,indent=2));s.shutdown()
