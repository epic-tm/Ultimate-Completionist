"""Real profile browser with synthetic account-extension snapshots; no network to link destinations."""
import argparse,json,os,re,threading,xml.etree.ElementTree as ET
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('--root',default=str(Path(__file__).resolve().parents[1]));parser.add_argument('--out',required=True);parser.add_argument('--baseline',action='store_true');args=parser.parse_args();ROOT=Path(args.root);OUT=Path(args.out);OUT.mkdir(parents=True,exist_ok=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/Ultimate-Completionist/'):self.path=self.path[len('/Ultimate-Completionist'):]
  return super().do_GET()
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/Ultimate-Completionist/'
links=[{'platform':'Discord','url':'https://discord.com/users/123456789012345678'},{'platform':'AniList','url':'https://anilist.co/user/fixture/'},{'platform':'Spotify','url':'https://open.spotify.com/user/fixture'},{'platform':'GitHub','url':'https://github.com/fixture'},{'platform':'YouTube','url':'https://www.youtube.com/@fixture'},{'platform':'stats.fm','url':'https://stats.fm/fixture'},{'platform':'Other','url':'https://example.com/fixture'}]
brand_slugs={'Discord':'discord','Spotify':'spotify','GitHub':'github'}
paths={label:ET.parse(ROOT/'assets/profile-social-icons'/f'{slug}.svg').getroot().find('{http://www.w3.org/2000/svg}path').attrib['d'] for label,slug in brand_slugs.items()} if not args.baseline else {}
inject="""()=>{window.socialFixtures={};window.UCProfileDefinitiveAdapter={capabilities:async()=>({version:2,account:false,media:false}),load:async id=>structuredClone(socialFixtures[id])};window.socialShow=(m,ls)=>{socialFixtures[m.id]={id:m.id,revision:'1',name:m.name,bio:'',status:m.status,titleId:null,appearance:m.appearance,appearanceV2:{socialLinks:ls,accent:'#C2C2C2'},favourites:[],spotlight:{mode:'recent',items:[]}};showMemberProfile(m)}}"""
results=[]
with sync_playwright() as pw:
 kw={'args':['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--mute-audio']};
 if os.environ.get('CHROMIUM_PATH'):kw['executable_path']=os.environ['CHROMIUM_PATH']
 browser=pw.chromium.launch(**kw)
 for dev,w,h in [('desktop',1440,900),('mobile',390,844),('360',360,800),('320',320,640)]:
  if args.baseline and dev not in ('desktop','mobile'):continue
  if os.environ.get('UC_SOCIAL_DEVICES') and dev not in os.environ['UC_SOCIAL_DEVICES'].split(','):continue
  errors=[];outside=[];c=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<500,is_mobile=w<500,reduced_motion='reduce');p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
  def route(r):
   u=r.request.url
   if u.startswith(base) and r.request.method=='GET' and not re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.continue_()
   elif u.startswith(('data:','blob:')):r.continue_()
   elif re.search(r'\.(mp3|ogg|wav)(?:\?|$)',u):r.abort()
   else:outside.append(u);r.abort()
  c.route('**/*',route);p.add_init_script("localStorage.setItem('uc-audio','off')");p.goto(base,wait_until='domcontentloaded');p.wait_for_function('!!(window.UC&&window.questStore&&window.openProfile)');p.evaluate(inject);p.evaluate('document.fonts.ready')
  n=0
  def show(items,name='Fixture Player'):
   global n
   n+=1;uid=f'00000000-0000-4000-8000-{n:012}'
   m={'id':uid,'player_id':42,'name':name,'reason':'Verified synthetic fixture','founder':False,'bio':'','status':'Fixture','appearance':{'region':'','frame':'None'},'posts':[],'progress':{'entries':{},'daily':{},'records':{}},'verified':[]}
   p.evaluate('([m,ls])=>socialShow(m,ls)',[m,items]);p.locator('#profile[aria-hidden=false]').wait_for();p.wait_for_function('id=>!!UCProfileDefinitive.getViewedState(id)',arg=uid);p.locator('.v12Footer').scroll_into_view_if_needed();p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');return uid
  def shot(label,full=False):
   p.mouse.move(1,1);(p if full else p.locator('#identity')).screenshot(path=str(OUT/f'{dev}-{label}.png'))
  def rail():
   return p.evaluate('''()=>{const foot=document.querySelector('.v12Footer'),links=foot.querySelector('.v12Socials'),meta=foot.querySelector('.v12Metadata'),b=foot.querySelector('.v12Barcode').getBoundingClientRect(),mr=meta.getBoundingClientRect(),lr=links.getBoundingClientRect(),rs=[...meta.children].filter(e=>!e.hidden&&e.getClientRects().length).map(e=>e.getBoundingClientRect()),center=r=>r.y+r.height/2,natural=[...meta.children].filter(e=>!e.hidden&&e.getClientRects().length).reduce((sum,e)=>{const cs=getComputedStyle(e);return sum+Math.max(e.scrollWidth,e.getBoundingClientRect().width)+(parseFloat(cs.marginLeft)||0)+(parseFloat(cs.marginRight)||0)},0)+Math.max(0,rs.length-1)*(parseFloat(getComputedStyle(meta).columnGap)||0),gap=parseFloat(getComputedStyle(foot).columnGap)||0,contentWidth=foot.clientWidth-(parseFloat(getComputedStyle(foot).paddingLeft)||0)-(parseFloat(getComputedStyle(foot).paddingRight)||0),optical=[...links.querySelectorAll(':scope > a svg')].map(e=>{const bb=e.querySelector('path').getBBox(),pt=new DOMPoint(bb.x+bb.width/2,bb.y+bb.height/2).matrixTransform(e.getScreenCTM());return Math.abs(pt.y-center(b))});return {width:contentWidth,linksWidth:lr.width,metadataWidth:natural,gap,room:lr.width+natural+gap<=contentWidth+1,centerDelta:Math.abs(center(lr)-center(b)),metadataDelta:Math.max(...rs.map(r=>Math.abs(center(r)-center(b)))),opticalDelta:Math.max(0,...optical),sameRail:Math.abs(center(lr)-center(b))<=2.5,linksRight:lr.right,metaLeft:mr.left}}''')
  show(links);socials=p.locator('.v12Socials');direct=socials.locator(':scope > a').count();assert 1<=direct<=4 and socials.locator('a').count()==7;seven_rail=rail();shot('seven-links',True)
  more=socials.locator('summary');more.tap() if w<500 else more.click();menu=socials.locator('.v12SocialMenu');menu.wait_for();p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');shot('overflow',True)
  if args.baseline:show(links[:3]);shot('three-links',True);c.close();continue
  assert socials.get_attribute('aria-label')=='Social links';assert socials.get_attribute('role')=='group';assert menu.locator('a').count()==7-direct;assert menu.locator('a span').first.evaluate('e=>getComputedStyle(e).fontFamily.includes("UC UI Body")')
  if seven_rail['room']:assert seven_rail['sameRail'] and seven_rail['metadataDelta']<=2.5 and seven_rail['opticalDelta']<=3.0 and seven_rail['linksRight']<=seven_rail['metaLeft']+1,(dev,seven_rail)
  if w>=360:assert seven_rail['sameRail'],(dev,seven_rail)
  if w==390:assert direct>=2,(dev,direct,seven_rail)
  for row in menu.locator('a').all():
   row.scroll_into_view_if_needed();assert row.evaluate('(a)=>[a,a.querySelector("svg"),a.querySelector("span")].every(node=>{const r=node.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return hit&&a.contains(hit)})'), 'overflow glyphs and labels must be hit-testable above header'
  menu.evaluate('e=>e.scrollTop=0')
  for entry in links:
   el=socials.locator('[data-platform="'+entry['platform']+'"]');assert el.count()==1;assert el.get_attribute('href')==entry['url'];assert el.get_attribute('target')=='_blank';assert el.get_attribute('rel')=='noopener noreferrer';expected_label='Other (external link to example.com)' if entry['platform']=='Other' else entry['platform'];assert el.get_attribute('aria-label')==expected_label;assert el.get_attribute('title')==expected_label;assert el.locator('svg').get_attribute('aria-hidden')=='true';assert el.locator('svg').get_attribute('focusable')=='false';assert el.locator('svg').get_attribute('viewBox')=='0 0 24 24';assert el.get_attribute('data-brand')==str(entry['platform'] in brand_slugs).lower()
   if entry['platform'] in paths:assert el.locator('path').get_attribute('d')==paths[entry['platform']]
   b=el.locator('svg').bounding_box();assert 21<=b['width']<=25.1 and abs(b['width']-b['height'])<.1,(dev,entry,b)
  # Spotify's white icon is laid out with a 21+px optical face and at least 11px clear space between adjacent glyphs.
  face=socials.locator('[data-platform=Spotify] svg').bounding_box();assert face['width']>=21;adjacent=[socials.locator('[data-platform='+x+'] svg').bounding_box() for x in ('AniList','GitHub')];
  for near in adjacent:
   if abs((face['y']+face['height']/2)-(near['y']+near['height']/2))<2:assert max(face['x']-(near['x']+near['width']),near['x']-(face['x']+face['width']))>=11,(face,near)
  b=menu.bounding_box();assert b['x']>=-1 and b['x']+b['width']<=w+1,(dev,b);assert p.locator('#identity').evaluate('e=>e.scrollWidth<=e.clientWidth+1');assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.evaluate("window.socialNode=document.querySelector('.v12Socials>a');updateProfile()");assert p.evaluate("socialNode===document.querySelector('.v12Socials>a')");assert socials.locator('details').get_attribute('open') is not None
  more.focus();more.press('Escape');assert menu.is_hidden();assert p.evaluate('document.activeElement===document.querySelector(".v12SocialOverflow summary")');more.press('Shift+Tab');assert p.evaluate('document.activeElement.matches(".v12SocialIcon:focus-visible")&&getComputedStyle(document.activeElement).outlineStyle!=="none"')
  show(links[:3]);assert socials.locator('a').count()==3;three_rail=rail();shot('three-links',True);
  if three_rail['room']:assert three_rail['sameRail'] and three_rail['metadataDelta']<=2.5 and three_rail['opticalDelta']<=3.0 and three_rail['linksRight']<=three_rail['metaLeft']+1,(dev,three_rail)
  if w>=360:assert three_rail['sameRail'],(dev,three_rail)
  if w==390:assert socials.locator(':scope > a').count()==3,(dev,three_rail)
  show(links[:1]);assert socials.locator('a').count()==1;assert socials.locator('details').count()==0;shot('single',True)
  show([]);assert socials.is_hidden();assert socials.locator('a').count()==0;shot('empty',True)
  bad=[dict(links[0],url='https://discord.com.example.org/a'),dict(links[1],url='https://user:pass@anilist.co/'),dict(links[2],url='javascript:alert(1)'),dict(links[3],url='https://a-very-long-ordinary-hostname-not-github.example.org/a'),dict(links[4],url='https://youtube.com.evil.example/a'),links[5],links[6]]
  show(bad,'A remarkably long fixture display name to exercise layout');assert socials.locator('a').count()==5;assert socials.locator('[data-platform="AniList"], [data-platform="Spotify"]').count()==0
  for label,host in [('Discord','discord.com.example.org'),('GitHub','a-very-long-ordinary-hostname-not-github.example.org'),('YouTube','youtube.com.evil.example')]:
   a=socials.locator('[data-platform="'+label+'"]');assert a.get_attribute('data-brand')=='false';assert host in a.get_attribute('aria-label');assert a.locator('path').get_attribute('d')==socials.locator('[data-platform="Other"] path').get_attribute('d')
  assert p.locator('#profile').evaluate('e=>e.scrollWidth<=e.clientWidth+1');shot('invalid-filter-and-long-name',True)
  assert not errors and not outside,(errors,outside);results.append({'viewport':dev,'brandPathsExact':True,'validHostOnly':True,'neutralFallback':True,'invalidFiltered':True,'savedURLsExact':True,'overflowKeyboard':True,'stableOnRefresh':True,'noHorizontalOverflow':True,'noExternalRequests':True,'sevenLinksRail':seven_rail,'threeLinksRail':three_rail});print(dev,'PASS',flush=True);c.close()
 browser.close()
(OUT/'results.json').write_text(json.dumps(results,indent=2));s.shutdown()
