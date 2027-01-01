"""V12 real main entrypoint, header-only responsive/identity/material evidence. Synthetic identities only; deny every production request."""
import argparse,copy,datetime,json,os,re,threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser();ap.add_argument('--engine',choices=['chromium','webkit'],default='chromium');ap.add_argument('--video',action='store_true');ap.add_argument('--desktop-only',action='store_true');ap.add_argument('--screenshots',default='/tmp/uc-v12-header-evidence');a=ap.parse_args();OUT=Path(a.screenshots);OUT.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
face='<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224"><rect width="224" height="224" fill="#a1b9c9"/><text x="112" y="151" text-anchor="middle" fill="white" font-family="Arial" font-weight="bold" font-size="110">e</text></svg>'
banner='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1360 272"><defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="#33465a"/><stop offset="1" stop-color="#a2b7c5"/></linearGradient></defs><rect width="1360" height="272" fill="url(#b)"/><path fill="#a5b2bf" opacity=".23" d="M0 271 406 35 690 271 989 61 1360 271z"/></svg>'
deco='<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224"><circle cx="112" cy="112" r="106" stroke="#b6c4df" stroke-width="6" fill="none"/></svg>'
today=datetime.date(2026,12,31)
def daily(n):return {(today-datetime.timedelta(days=i)).isoformat():[1,1] for i in range(n)}
fixture={'id':'fixture-v12-user','player_id':42,'name':'Fixture','reason':'Verified fixture','founder':False,'bio':':: __Original underline__','status':'SYNTHETIC STATUS','appearance':{'region':'','avatar':'https://fixture.invalid/avatar.svg','banner':'https://fixture.invalid/banner.svg','frame':'None'},'title':{'id':'award-a','name':'Fixture title','detail':'Example earned title','color':'#c3a778'},'posts':[],'progress':{'entries':{},'daily':daily(6),'today':today.isoformat(),'records':{}},'verified':[]}
links={name:f'https://fixture.invalid/social/{i}' for i,name in enumerate(['Discord','YouTube','AniList','Spotify','stats.fm','GitHub','Other'])}
results=[]

from time import monotonic
from PIL import Image
M="""() => {let t=document.querySelector('#pTabs'), b=[...t.querySelectorAll('button')], r=e=>{let a=e.getBoundingClientRect();return [a.x,a.y,a.width,a.height]}, st=e=>getComputedStyle(e);return {active:t.dataset.active,tab:r(t),indicator:r(t.querySelector('.v5Indicator')),plate:st(t.querySelector('.v5Plate')).clipPath,transition:st(t.querySelector('.v5Plate')).transitionDuration,indicatorMotion:st(t.querySelector('.v5Indicator')).transitionDuration,buttons:b.map(e=>({name:e.getAttribute('aria-label'),pressed:e.getAttribute('aria-pressed'),selected:e.getAttribute('aria-selected'),tabIndex:e.tabIndex,rect:r(e),label:r(e.querySelector('.v5Label')),labelWidth:e.querySelector('.v5Label').scrollWidth,labelFont:st(e.querySelector('.v5Label')).fontFamily,labelWeight:st(e.querySelector('.v5Label')).fontWeight,labelStyle:st(e.querySelector('.v5Label')).fontStyle,numberStyle:st(e.querySelector('.v5Number')).fontStyle,labelColor:st(e).color,numberColor:st(e.querySelector('.v5Number')).color,numberOpacity:st(e.querySelector('.v5Number')).opacity,preview:st(e.querySelector('.v5Preview')).opacity,previewMotion:st(e.querySelector('.v5Preview')).transitionDuration,font:st(e).fontFamily,weight:st(e).fontWeight,stroke:st(e).webkitTextStrokeWidth,tapHighlight:st(e).webkitTapHighlightColor})),header:r(document.querySelector('#identity')),panelRole:document.querySelector('#pContent').getAttribute('role'),overflow:t.scrollWidth>t.clientWidth+1,fonts:[...document.fonts].filter(f=>f.family.includes('UC V12 Plex')&&f.weight==='700').map(f=>f.status)} }"""
with sync_playwright() as pw:
 kw={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio']}
 if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**kw)
 for device,w,h,touch,reduced in [('desktop',1440,900,False,False),('narrow',320,640,True,False),('small',360,800,True,False),('mobile',390,844,True,False),('landscape',844,390,True,False),('reduced',1440,900,False,True)]:
  if a.desktop_only and device!='desktop':continue
  options=dict(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=touch,is_mobile=touch,reduced_motion='reduce' if reduced else 'no-preference')
  
  c=browser.new_context(**options);p=c.new_page();err=[];outside=[]
  p.on('pageerror',lambda e:err.append(str(e)))
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET' and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
   elif u.startswith('https://fixture.invalid/avatar.svg'):r.fulfill(body=face,content_type='image/svg+xml')
   elif u.startswith('https://fixture.invalid/banner.svg'):r.fulfill(body=banner,content_type='image/svg+xml')
   elif u.startswith(('data:','blob:')):r.continue_()
   elif re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.abort()
   else:outside.append(u);r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')")
  p.goto(base,wait_until='domcontentloaded');p.wait_for_function("!!(window.UC&&window.questStore&&window.openProfile)",timeout=30000)
  p.evaluate('m=>showMemberProfile(m)',fixture);p.locator('#profile[aria-hidden=false]').wait_for();p.evaluate('document.fonts.ready')
  nav=p.locator('#pTabs');buttons=nav.get_by_role('tab');nav.scroll_into_view_if_needed();p.mouse.move(1,1);p.wait_for_timeout(250)
  def shot(name):
   nav.screenshot(path=str(OUT/f'{device}-{name}.png'),animations='allow')
  def check(i):
   g=p.evaluate(M)
   assert p.locator('.v5CompletionProgress').count()==1
   assert g['active']==str(i) and len(g['buttons'])==3 and g['buttons'][i]['selected']=='true',g
   assert g['fonts']==['loaded'] and not g['overflow'] and g['panelRole']=='tabpanel',g
   assert g['buttons'][1]['rect'][2]>g['buttons'][2]['rect'][2]>g['buttons'][0]['rect'][2],g
   assert all(b['label'][2]<=b['rect'][2] and b['stroke']=='0px' and b['tapHighlight']=='rgba(0, 0, 0, 0)' and b['weight']=='700' and b['numberOpacity']=='1' and 'UC V12 Barlow' in b['labelFont'] and b['labelWeight']=='800' and b['labelStyle']=='italic' and b['numberStyle']=='normal' for b in g['buttons']),g
   assert [b['selected'] for b in g['buttons']].count('true')==1 and [b['tabIndex'] for b in g['buttons']].count(0)==1,g
   assert g['buttons'][i]['labelColor']=='rgb(17, 17, 17)' and g['buttons'][i]['numberColor']=='rgb(79, 79, 79)',g
   assert all(b['labelColor']=='rgb(194, 194, 194)' for j,b in enumerate(g['buttons']) if i!=j),g
   assert all(b['numberColor']=='rgb(144, 144, 144)' for j,b in enumerate(g['buttons']) if i!=j),g
   return g
  states={}
  if a.video and device=='desktop':
   import base64,time
   raw=OUT/'frames';raw.mkdir(exist_ok=True)
   cdp=c.new_cdp_session(p);frames=[]
   def onframe(event):
    path=raw/f'{len(frames):05d}.png';path.write_bytes(base64.b64decode(event['data']));frames.append((path,event['metadata'].get('timestamp',time.time())))
    cdp.send('Page.screencastFrameAck',{'sessionId':event['sessionId']})
   cdp.on('Page.screencastFrame',onframe);cdp.send('Page.startScreencast',{'format':'png','maxWidth':1440,'maxHeight':900,'everyNthFrame':1})
   p.wait_for_timeout(500)
   # Record real transitions, deliberately hover before selecting and leave without selecting.
   for i in [1,2,0]:
    buttons.nth(i).hover();p.wait_for_timeout(550)
    if i==2:
     p.mouse.move(1,1);p.wait_for_timeout(500);buttons.nth(i).hover();p.wait_for_timeout(350)
    buttons.nth(i).click();p.wait_for_timeout(600);nav.scroll_into_view_if_needed();p.mouse.move(1,1);p.wait_for_timeout(200)
   cdp.send('Page.stopScreencast');finaltime=time.time();frames.sort(key=lambda f:f[1])
   assert len(frames)>=12,len(frames)
   lines=[]
   for idx,(path,ts) in enumerate(frames):
    lines += ["file '"+str(path.resolve())+"'",f'duration {max(.033,(frames[idx+1][1] if idx+1<len(frames) else finaltime)-ts):.4f}']
   lines += ["file '"+str(frames[-1][0].resolve())+"'"]
   (OUT/'recording.concat').write_text('\n'.join(lines)+'\n')
   (OUT/'recording-meta.json').write_text(json.dumps({'frames':len(frames),'seconds':finaltime-frames[0][1],'nav':p.evaluate(M)['tab']}))

  for i,name in enumerate(['main','completionist','activity']):
   if touch:buttons.nth(i).tap()
   else:buttons.nth(i).click()
   p.mouse.move(1,1);nav.scroll_into_view_if_needed();p.wait_for_function("document.querySelector('#pTabs').getAnimations({subtree:true}).every(a=>a.playState!=='running')",timeout=3000)
   states[name]=check(i);shot(name)
   b=states[name]['buttons'][i];t=states[name]['tab'];label=b['label'];im=Image.open(OUT/f'{device}-{name}.png').convert('RGB');crop=im.crop((int(label[0]-t[0]),int(label[1]-t[1]),int(label[0]-t[0]+label[2]),int(label[1]-t[1]+label[3]))); pixels=list(crop.getdata());assert sum(max(rgb)<45 for rgb in pixels)>max(6,len(pixels)*.04),(device,name,'dark selected lettering not visible');assert sum(rgb==(194,194,194) for rgb in pixels)>max(6,len(pixels)*.15),(device,name,'neutral selected plate recoloured by native tap tint')
   if i==1:assert p.locator('.ucOverviewRow').count()==7 and p.locator('.ucOverviewRadar').count()==1 and not p.locator('.v5CompletionProgress').is_visible() and p.locator('.ucOverviewBig').inner_text()=='0.00%'
   else:assert not p.locator('.v5CompletionProgress').is_visible()
   if i==0:assert p.locator('.profileBio').count()==1
   
  assert max(states[n]['tab'][1]-states[n]['header'][1] for n in ('main','completionist','activity'))-min(states[n]['tab'][1]-states[n]['header'][1] for n in ('main','completionist','activity'))<=1,states
  if device in ('desktop','reduced'):assert max(states[n]['tab'][1] for n in ('main','completionist','activity'))-min(states[n]['tab'][1] for n in ('main','completionist','activity'))<=1,states
  if not touch:
   buttons.nth(0).click();p.mouse.move(1,1);p.wait_for_function("document.querySelector('#pTabs').getAnimations({subtree:true}).every(a=>a.playState!=='running')",timeout=3000);old=check(0)
   buttons.nth(1).hover();p.wait_for_function("getComputedStyle(document.querySelectorAll('#pTabs .v5Preview')[1]).opacity==='0.5' && getComputedStyle(document.querySelectorAll('#pTabs button')[1]).color==='rgb(255, 255, 255)'",timeout=3000);hover=p.evaluate(M)
   assert hover['active']=='0' and hover['indicator']==old['indicator'] and hover['plate']==old['plate'],hover
   assert float(hover['buttons'][1]['preview'])==.5 and hover['buttons'][1]['labelColor']=='rgb(255, 255, 255)' and hover['buttons'][1]['numberColor']=='rgb(255, 255, 255)',hover
   assert hover['buttons'][1]['previewMotion']==('0s' if reduced else '0.12s'),hover
   shot('hover');states['hover']=hover
   
   p.mouse.move(1,1);p.wait_for_timeout(140)
   buttons.nth(0).focus();p.keyboard.press('ArrowRight');p.wait_for_timeout(220);assert buttons.nth(1).evaluate('(e)=>e===document.activeElement');old=check(1)
   p.keyboard.press('End');p.wait_for_timeout(220);check(2);p.keyboard.press('Home');p.wait_for_timeout(220);check(0)
   p.keyboard.press('ArrowLeft');p.wait_for_timeout(220);check(2);p.keyboard.press('Enter');check(2);p.keyboard.press('Space');check(2)
   shot('keyboard-focus');states['keyboard']=p.evaluate(M)
   p.keyboard.press('Tab');assert not p.evaluate("document.activeElement.closest('#pTabs')!==null")
  else:
   assert all(float(b['preview'])==0 for b in states['activity']['buttons'])
  assert states['main']['transition']==('0s' if reduced else '0.19s')
  assert states['main']['indicatorMotion']==('0s' if reduced else '0.19s, 0.19s')
  assert not err and not outside,(device,err,outside)
  p.locator('#pScroll').evaluate('(e)=>e.scrollTop=0');p.screenshot(path=str(OUT/f'{device}-page.png'))
  results.append(dict(device=device,width=w,height=h,states=states,errors=err,outside=outside))
  c.close()
 browser.close()
(OUT/'nav-results.json').write_text(json.dumps(results,indent=2));print('PASS',len(results),'viewports; all selected/hover/keyboard/touch/reduced cases')
s.shutdown()
